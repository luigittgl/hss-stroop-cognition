"""
Analyse des données de l'expérience Stroop.

Usage (depuis la racine du dépôt) :
    python analyse/analyse.py                 # lit data/*.csv
    python analyse/analyse.py --data autre/   # autre dossier
    python analyse/analyse.py --no-readme     # ne modifie pas README.md

Produit :
    figures/*.png                 figures
    resultats/moyennes_par_participant.csv
    resultats/participants.csv
    resultats/resultats.md        texte des résultats (aussi inséré dans README.md)
"""

from __future__ import annotations

import argparse
import glob
import os
import re
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402
from scipy import stats  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------------------
# Paramètres d'analyse (fixés AVANT de regarder les données)
# ---------------------------------------------------------------------------
RT_MIN_MS = 200          # réponses anticipées
RT_MAX_MS = 3000         # = délai maximal de l'expérience
Z_OUTLIER = 2.5          # essais à plus de 2,5 écarts-types (par participant × cellule)
MIN_ACCURACY = 0.80      # participants sous 80 % de bonnes réponses exclus
EXCLURE_DALTONIENS = True
EXCLURE_NON_FRANCOPHONES = False  # rapporté, mais non exclu par défaut

TASKS = ["couleur", "lecture"]
CONDS = ["controle", "incongruent"]
TASK_LABEL = {"couleur": "Dénomination de la couleur", "lecture": "Lecture du mot"}
COND_LABEL = {"controle": "Contrôle", "incongruent": "Incongruent"}
STROOP_CODE = {("lecture", "controle"): "RCNb", ("lecture", "incongruent"): "RCNd",
               ("couleur", "controle"): "NC", ("couleur", "incongruent"): "NCWd"}

# Palette (validée pour le daltonisme) : bleu = contrôle / tâche couleur,
# orange = incongruent / tâche lecture. Le texte reste en gris neutre.
BLUE, ORANGE = "#257de0", "#f47230"
INK, MUTED, GRID = "#1d1d1f", "#6b6b70", "#e6e6e9"

plt.rcParams.update({
    "figure.dpi": 110, "savefig.dpi": 160, "savefig.bbox": "tight",
    "font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK,
    "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False,
    "axes.spines.right": False, "axes.grid": True, "axes.grid.axis": "y",
    "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "legend.frameon": False,
})


# ---------------------------------------------------------------------------
# Chargement
# ---------------------------------------------------------------------------
def _to_num(s: pd.Series) -> pd.Series:
    """Convertit en nombre, y compris « 523,4 » (export Google Sheets en français)."""
    if s.dtype == object:
        s = s.astype(str).str.strip().str.replace(" ", "", regex=False)
        s = s.str.replace(",", ".", regex=False).replace({"": np.nan, "nan": np.nan})
    return pd.to_numeric(s, errors="coerce")


def load_data(data_dir: str) -> pd.DataFrame:
    files = sorted(glob.glob(os.path.join(data_dir, "**", "*.csv"), recursive=True))
    if not files:
        sys.exit(f"Aucun fichier CSV trouvé dans {data_dir}/")
    frames = []
    for f in files:
        df = pd.read_csv(f, dtype=str, sep=None, engine="python")
        df["fichier_source"] = os.path.relpath(f, data_dir)
        frames.append(df)
    df = pd.concat(frames, ignore_index=True)
    df.columns = [c.strip() for c in df.columns]

    for col in ["age", "bloc", "repetition_tache", "essai", "correct", "tr_ms", "trop_lent"]:
        df[col] = _to_num(df[col])
    for col in ["phase", "tache", "condition", "daltonisme", "francais_langue_maternelle", "modalite"]:
        df[col] = df[col].fillna("").astype(str).str.strip()

    # Un même participant peut figurer deux fois (CSV téléchargé + Google Sheet)
    key = ["participant_id", "phase", "bloc", "tache", "essai"]
    n_before = len(df)
    df = df.drop_duplicates(subset=key, keep="first").reset_index(drop=True)
    if len(df) < n_before:
        print(f"  {n_before - len(df)} lignes en double supprimées")
    print(f"  {len(files)} fichier(s), {df.participant_id.nunique()} participant(s), {len(df)} essais")
    return df


# ---------------------------------------------------------------------------
# Exclusions et moyennes
# ---------------------------------------------------------------------------
def participants_table(df: pd.DataFrame) -> pd.DataFrame:
    test = df[df.phase == "test"]
    g = test.groupby("participant_id")
    info = g.agg(
        age=("age", "first"), genre=("genre", "first"), ordre=("ordre", "first"),
        francais=("francais_langue_maternelle", "first"), daltonisme=("daltonisme", "first"),
        modalite=("modalite", lambda s: s[s != ""].mode().iat[0] if (s != "").any() else ""),
        n_essais=("essai", "size"), n_blocs=("bloc", "nunique"), precision=("correct", "mean"),
        trop_lents=("trop_lent", "sum"),
    ).reset_index()

    reasons = []
    for _, r in info.iterrows():
        why = []
        if r.n_blocs < 4:
            why.append("expérience incomplète")
        if r.precision < MIN_ACCURACY:
            why.append(f"précision < {MIN_ACCURACY:.0%}")
        if EXCLURE_DALTONIENS and r.daltonisme == "oui":
            why.append("daltonisme déclaré")
        if EXCLURE_NON_FRANCOPHONES and r.francais == "non":
            why.append("français non maternel")
        reasons.append("; ".join(why))
    info["exclusion"] = reasons
    info["inclus"] = info.exclusion == ""
    return info


def clean_trials(df: pd.DataFrame, included: list[str]) -> tuple[pd.DataFrame, dict]:
    test = df[(df.phase == "test") & df.participant_id.isin(included)].copy()
    n0 = len(test)
    ok = test[(test.correct == 1) & (test.trop_lent == 0)]
    n_err = n0 - len(ok)
    ok = ok[(ok.tr_ms >= RT_MIN_MS) & (ok.tr_ms <= RT_MAX_MS)]
    n_range = n0 - n_err - len(ok)

    grp = ok.groupby(["participant_id", "tache", "condition"]).tr_ms
    z = (ok.tr_ms - grp.transform("mean")) / grp.transform("std")
    clean = ok[~(z.abs() > Z_OUTLIER)].reset_index(drop=True)
    n_z = n0 - n_err - n_range - len(clean)
    report = {"n_total": n0, "n_erreurs": n_err, "n_hors_bornes": n_range,
              "n_extremes": n_z, "n_gardes": len(clean)}
    return clean, report


def cell_means(clean: pd.DataFrame, test: pd.DataFrame) -> pd.DataFrame:
    rt = (clean.groupby(["participant_id", "tache", "condition"]).tr_ms.mean()
               .rename("tr_moyen").reset_index())
    acc = (test.groupby(["participant_id", "tache", "condition"]).correct.mean()
               .rename("precision").reset_index())
    m = rt.merge(acc, on=["participant_id", "tache", "condition"])
    m["code_stroop"] = [STROOP_CODE[(t, c)] for t, c in zip(m.tache, m.condition)]
    return m


# ---------------------------------------------------------------------------
# Statistiques
# ---------------------------------------------------------------------------
def paired(a: np.ndarray, b: np.ndarray) -> dict:
    """Test t apparié de b - a, d de Cohen (dz), IC 95 %, Wilcoxon."""
    d = b - a
    n = len(d)
    t, p = stats.ttest_rel(b, a)
    se = d.std(ddof=1) / np.sqrt(n)
    half = stats.t.ppf(0.975, n - 1) * se
    try:
        w_p = stats.wilcoxon(d).pvalue
    except ValueError:
        w_p = np.nan
    return {"n": n, "diff": d.mean(), "ci_low": d.mean() - half, "ci_high": d.mean() + half,
            "t": t, "df": n - 1, "p": p, "dz": d.mean() / d.std(ddof=1), "wilcoxon_p": w_p,
            "pct": 100 * d.mean() / a.mean()}


def anova_rm(means: pd.DataFrame, value: str = "tr_moyen"):
    try:
        from statsmodels.stats.anova import AnovaRM
    except ImportError:
        return None
    res = AnovaRM(means, depvar=value, subject="participant_id",
                  within=["tache", "condition"]).fit()
    return res.anova_table


def fmt_p(p: float) -> str:
    if np.isnan(p):
        return "n.d."
    return "p < 0,001" if p < 0.001 else f"p = {p:.3f}".replace(".", ",")


def fr(x: float, nd: int = 0) -> str:
    return f"{x:.{nd}f}".replace(".", ",")


# ---------------------------------------------------------------------------
# Figures
# ---------------------------------------------------------------------------
def fig_participants(means: pd.DataFrame, path: str):
    """Les 4 moyennes de chaque participant (une ligne par participant)."""
    fig, axes = plt.subplots(1, 2, figsize=(8.2, 4.2), sharey=True)
    for ax, task in zip(axes, TASKS):
        w = means[means.tache == task].pivot(index="participant_id", columns="condition",
                                             values="tr_moyen")[CONDS]
        x = np.array([0, 1])
        for _, row in w.iterrows():
            ax.plot(x, row.values, color="#b9b9bf", lw=1, marker="o", ms=4, zorder=1)
        m = w.mean().values
        sem = w.sem().values
        ax.errorbar(x, m, yerr=sem, color=INK, lw=2.2, marker="o", ms=8, capsize=4,
                    zorder=3, label="Moyenne ± erreur-type")
        for xi, mi in zip(x, m):
            ax.annotate(f"{mi:.0f} ms", (xi, mi), textcoords="offset points",
                        xytext=(12 if xi else -12, 0), ha="left" if xi else "right",
                        va="center", color=INK, fontsize=9, fontweight="bold")
        ax.set_xticks(x, [COND_LABEL[c] for c in CONDS])
        ax.set_xlim(-0.5, 1.5)
        ax.set_title(TASK_LABEL[task], color=INK, fontsize=11)
    axes[0].set_ylabel("Temps de réaction moyen (ms)")
    axes[1].legend(loc="upper left", fontsize=9)
    fig.suptitle("Temps de réaction par participant (gris) et moyenne du groupe (noir)",
                 color=INK, fontsize=11, y=1.01)
    fig.savefig(path)
    plt.close(fig)


def fig_interference(means: pd.DataFrame, path: str):
    """Effet d'interférence (incongruent - contrôle) de chaque participant, par tâche."""
    w = means.pivot_table(index="participant_id", columns=["tache", "condition"], values="tr_moyen")
    fig, ax = plt.subplots(figsize=(6.2, 4.2))
    rng = np.random.default_rng(1)
    for i, task in enumerate(["couleur", "lecture"]):
        eff = (w[(task, "incongruent")] - w[(task, "controle")]).values
        jitter = rng.uniform(-0.12, 0.12, len(eff))
        ax.scatter(i + jitter, eff, s=42, color="#9a9aa1", edgecolor="white", linewidth=1.5,
                   zorder=2, label="Un participant" if i == 0 else None)
        n = len(eff)
        half = stats.t.ppf(0.975, n - 1) * eff.std(ddof=1) / np.sqrt(n) if n > 1 else 0
        ax.errorbar(i + 0.32, eff.mean(), yerr=half, color=INK, marker="D", ms=6,
                    capsize=4, lw=1.8, zorder=3)
        ax.annotate(f"{eff.mean():+.0f} ms", (i + 0.32, eff.mean()), textcoords="offset points",
                    xytext=(10, 0), va="center", fontsize=9, color=INK, fontweight="bold")
    ax.axhline(0, color=MUTED, lw=1)
    ax.set_xticks([0, 1], [TASK_LABEL[t] for t in ["couleur", "lecture"]])
    ax.set_xlim(-0.5, 1.8)
    ax.set_ylabel("Interférence : incongruent − contrôle (ms)")
    ax.set_title("Effet d'interférence par participant (losange : moyenne ± IC 95 %)",
                 color=INK, fontsize=11)
    ax.legend(loc="upper right", fontsize=9)
    fig.savefig(path)
    plt.close(fig)


def fig_distributions(clean: pd.DataFrame, path: str):
    """Distribution des TR (tous essais) - équivalent de la figure 1 de Stroop."""
    fig, axes = plt.subplots(1, 2, figsize=(8.2, 3.8), sharey=True)
    bins = np.arange(RT_MIN_MS, 1800 + 40, 40)
    for ax, task in zip(axes, TASKS):
        sub = clean[clean.tache == task]
        txt = []
        for cond, color in [("controle", BLUE), ("incongruent", ORANGE)]:
            v = sub[sub.condition == cond].tr_ms
            ax.hist(v, bins=bins, density=True, histtype="step", color=color, linewidth=2,
                    label=COND_LABEL[cond] if task == TASKS[0] else None)
            ax.axvline(v.median(), color=color, lw=1.2, ls=(0, (3, 2)))
            txt.append(f"médiane {COND_LABEL[cond].lower()} : {v.median():.0f} ms")
        ax.text(0.98, 0.96, "\n".join(txt), transform=ax.transAxes, ha="right", va="top",
                fontsize=8.5, color=INK)
        ax.set_title(TASK_LABEL[task], color=INK, fontsize=11)
        ax.set_xlabel("Temps de réaction (ms)")
        ax.set_yticks([])
    axes[0].set_ylabel("Densité")
    fig.legend(loc="upper center", ncol=2, bbox_to_anchor=(0.5, 1.07), fontsize=9.5)
    fig.savefig(path)
    plt.close(fig)


# ---------------------------------------------------------------------------
# Rapport markdown
# ---------------------------------------------------------------------------
def build_report(info, means, rep, tests, aov, practice, fig_dir_rel) -> str:
    inc = info[info.inclus]
    n = len(inc)
    L = []
    L.append(f"*Résultats générés automatiquement par `analyse/analyse.py` "
             f"le {pd.Timestamp.now():%d/%m/%Y}.*\n")

    # Participants
    L.append("### Participants\n")
    excl = info[~info.inclus]
    genres = inc.genre.value_counts().to_dict()
    gtxt = ", ".join(f"{v} {({'F': 'femme(s)', 'H': 'homme(s)', 'autre': 'autre(s)', 'nr': 'non renseigné(s)'}).get(k, k)}" for k, v in genres.items())
    L.append(f"{len(info)} personnes ont passé l'expérience ; **{n} sont incluses** dans l'analyse "
             f"(âge moyen {fr(inc.age.mean(), 1)} ans, de {inc.age.min():.0f} à {inc.age.max():.0f} ; {gtxt}). "
             f"{(inc.francais == 'oui').sum()} ont le français pour langue maternelle. "
             f"Ordre des blocs : {(inc.ordre == 'A').sum()} en ordre A, {(inc.ordre == 'B').sum()} en ordre B.")
    if len(excl):
        L.append("\nExclusions : " + "; ".join(f"`{r.participant_id}` ({r.exclusion})"
                                                  for _, r in excl.iterrows()) + ".")
    L.append(f"\nSur {rep['n_total']} essais de test des participants inclus, on a retiré "
             f"{rep['n_erreurs']} erreurs ou réponses trop lentes "
             f"({fr(100 * rep['n_erreurs'] / rep['n_total'], 1)} %), {rep['n_hors_bornes']} réponses "
             f"< {RT_MIN_MS} ms et {rep['n_extremes']} valeurs extrêmes (> {fr(Z_OUTLIER, 1)} écarts-types) ; "
             f"{rep['n_gardes']} essais sont analysés.\n")

    # Tableau descriptif
    L.append("### Statistiques descriptives\n")
    L.append("| Tâche | Condition | Code Stroop | TR moyen (ms) | Écart-type | % de réponses justes |")
    L.append("|---|---|---|---:|---:|---:|")
    for task in TASKS:
        for cond in CONDS:
            s = means[(means.tache == task) & (means.condition == cond)]
            L.append(f"| {TASK_LABEL[task]} | {COND_LABEL[cond]} | {STROOP_CODE[(task, cond)]} | "
                     f"{fr(s.tr_moyen.mean())} | {fr(s.tr_moyen.std(ddof=1))} | "
                     f"{fr(100 * s.precision.mean(), 1)} |")
    L.append("\n*Moyennes des moyennes individuelles (réponses justes uniquement).*\n")
    L.append(f"![Moyennes par participant]({fig_dir_rel}/fig1_moyennes_participants.png)\n")

    # Tests
    L.append("### Tests statistiques\n")
    c, l, x = tests["couleur"], tests["lecture"], tests["interaction"]
    L.append(f"- **Effet Stroop (dénomination de couleur)** : les mots incongruents ralentissent la "
             f"réponse de **{fr(c['diff'])} ms** en moyenne (+{fr(c['pct'])} %), "
             f"IC 95 % [{fr(c['ci_low'])} ; {fr(c['ci_high'])}], t({c['df']}) = {fr(c['t'], 2)}, "
             f"{fmt_p(c['p'])}, d<sub>z</sub> = {fr(c['dz'], 2)} (Wilcoxon : {fmt_p(c['wilcoxon_p'])}).")
    L.append(f"- **Effet Stroop inverse (lecture)** : la couleur de l'encre change le temps de lecture de "
             f"**{fr(l['diff'])} ms** ({'+' if l['pct'] >= 0 else ''}{fr(l['pct'])} %), "
             f"IC 95 % [{fr(l['ci_low'])} ; {fr(l['ci_high'])}], t({l['df']}) = {fr(l['t'], 2)}, "
             f"{fmt_p(l['p'])}, d<sub>z</sub> = {fr(l['dz'], 2)} (Wilcoxon : {fmt_p(l['wilcoxon_p'])}).")
    L.append(f"- **Asymétrie (interaction tâche × condition)** : l'interférence est plus forte de "
             f"**{fr(x['diff'])} ms** en dénomination de couleur qu'en lecture, "
             f"t({x['df']}) = {fr(x['t'], 2)}, {fmt_p(x['p'])}.")
    if aov is not None:
        L.append("\nANOVA à mesures répétées 2 (tâche) × 2 (condition) sur les TR moyens :\n")
        L.append("| Effet | F | ddl | p |")
        L.append("|---|---:|---|---|")
        names = {"tache": "Tâche", "condition": "Condition", "tache:condition": "Tâche × condition"}
        for eff, r in aov.iterrows():
            L.append(f"| {names.get(eff, eff)} | {fr(r['F Value'], 2)} | "
                     f"({r['Num DF']:.0f}, {r['Den DF']:.0f}) | {fmt_p(r['Pr > F'])} |")
    L.append(f"\n![Interférence par participant]({fig_dir_rel}/fig2_interference.png)\n")
    L.append(f"![Distribution des temps de réaction]({fig_dir_rel}/fig3_distributions.png)\n")

    # Effet de la pratique
    if practice is not None and len(practice):
        L.append("### Effet de la répétition (plan ABBA)\n")
        L.append("Interférence moyenne lors du 1er et du 2e bloc de chaque tâche :\n")
        L.append("| Tâche | 1er bloc | 2e bloc |")
        L.append("|---|---:|---:|")
        for task in TASKS:
            r = practice[practice.tache == task]
            vals = {int(k): v for k, v in zip(r.repetition_tache, r.interference)}
            L.append(f"| {TASK_LABEL[task]} | {fr(vals.get(1, np.nan))} ms | {fr(vals.get(2, np.nan))} ms |")
        L.append("")

    # Comparaison avec Stroop
    L.append("### Comparaison avec Stroop (1935)\n")
    L.append("| | Stroop 1935 (réponse orale, 100 items) | Cette réplication (touche, par essai) |")
    L.append("|---|---|---|")
    L.append(f"| Interférence en dénomination de couleur (NCWd vs NC) | +74 % (63,3 s → 110,3 s), très fiable | "
             f"+{fr(c['pct'])} % ({fr(c['diff'])} ms), {fmt_p(c['p'])} |")
    L.append(f"| Interférence en lecture (RCNd vs RCNb) | +5,6 % (41,0 s → 43,3 s), non fiable | "
             f"{'+' if l['pct'] >= 0 else ''}{fr(l['pct'])} % ({fr(l['diff'])} ms), {fmt_p(l['p'])} |")
    return "\n".join(L) + "\n"


def update_readme(readme: str, report: str):
    with open(readme, encoding="utf-8") as f:
        txt = f.read()
    start, end = "<!-- RESULTATS:DEBUT -->", "<!-- RESULTATS:FIN -->"
    if start not in txt or end not in txt:
        print("  (marqueurs absents de README.md : non modifié)")
        return
    new = re.sub(re.escape(start) + r".*?" + re.escape(end),
                 lambda _: f"{start}\n{report}\n{end}", txt, flags=re.S)
    with open(readme, "w", encoding="utf-8") as f:
        f.write(new)
    print("  README.md mis à jour")


# ---------------------------------------------------------------------------
def run(data_dir: str, out_dir: str, fig_dir: str, readme: str | None):
    print("Chargement…")
    df = load_data(data_dir)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(fig_dir, exist_ok=True)

    info = participants_table(df)
    info.to_csv(os.path.join(out_dir, "participants.csv"), index=False)
    included = info.loc[info.inclus, "participant_id"].tolist()
    if len(included) < 3:
        sys.exit(f"Seulement {len(included)} participant(s) inclus : pas assez pour les statistiques.")

    test = df[(df.phase == "test") & df.participant_id.isin(included)]
    clean, rep = clean_trials(df, included)
    means = cell_means(clean, test)
    means.to_csv(os.path.join(out_dir, "moyennes_par_participant.csv"), index=False)

    w = means.pivot_table(index="participant_id", columns=["tache", "condition"], values="tr_moyen")
    tests = {t: paired(w[(t, "controle")].values, w[(t, "incongruent")].values) for t in TASKS}
    eff_c = (w[("couleur", "incongruent")] - w[("couleur", "controle")]).values
    eff_l = (w[("lecture", "incongruent")] - w[("lecture", "controle")]).values
    tests["interaction"] = paired(eff_l, eff_c)
    aov = anova_rm(means)

    pr = (clean.groupby(["participant_id", "tache", "repetition_tache", "condition"]).tr_ms.mean()
               .unstack("condition"))
    pr["interference"] = pr["incongruent"] - pr["controle"]
    practice = pr.groupby(["tache", "repetition_tache"]).interference.mean().reset_index()

    fig_participants(means, os.path.join(fig_dir, "fig1_moyennes_participants.png"))
    fig_interference(means, os.path.join(fig_dir, "fig2_interference.png"))
    fig_distributions(clean, os.path.join(fig_dir, "fig3_distributions.png"))

    fig_rel = os.path.relpath(fig_dir, os.path.dirname(readme) if readme else ROOT).replace(os.sep, "/")
    report = build_report(info, means, rep, tests, aov, practice, fig_rel)
    with open(os.path.join(out_dir, "resultats.md"), "w", encoding="utf-8") as f:
        f.write(report)
    print(report)
    if readme:
        update_readme(readme, report)
    return {"info": info, "means": means, "clean": clean, "tests": tests, "anova": aov,
            "practice": practice, "report": report}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", default=os.path.join(ROOT, "data"))
    ap.add_argument("--out", default=os.path.join(ROOT, "resultats"))
    ap.add_argument("--figures", default=os.path.join(ROOT, "figures"))
    ap.add_argument("--no-readme", action="store_true", help="ne pas modifier README.md")
    a = ap.parse_args()
    run(a.data, a.out, a.figures, None if a.no_readme else os.path.join(ROOT, "README.md"))


if __name__ == "__main__":
    main()

"""
Génère des données FICTIVES au format exact de l'expérience, pour tester
la chaîne d'analyse avant d'avoir de vrais participants.

    python analyse/simuler_donnees.py               # 12 participants -> data_simulees/
    python analyse/analyse.py --data data_simulees --out /tmp/res --figures /tmp/fig --no-readme

Ne mettez JAMAIS ces fichiers dans data/ : ce ne sont pas des résultats.
"""

import argparse
import os
import random

import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLORS = [("ROUGE", "d"), ("VERT", "f"), ("BLEU", "j"), ("MARRON", "k")]
CODES = {("lecture", "controle"): "RCNb", ("lecture", "incongruent"): "RCNd",
         ("couleur", "controle"): "NC", ("couleur", "incongruent"): "NCWd"}


def block_trials(task):
    trials = []
    for _ in range(6):
        for name, _k in COLORS:
            trials.append((task, "controle", name if task == "lecture" else "NEUTRE",
                           "NOIR" if task == "lecture" else name))
    for _ in range(2):
        for w, _ in COLORS:
            for ink, _ in COLORS:
                if w != ink:
                    trials.append((task, "incongruent", w, ink))
    random.shuffle(trials)
    return trials


def simulate(pid, rng):
    ordre = rng.choice(["A", "B"])
    order = ["lecture", "couleur", "couleur", "lecture"] if ordre == "A" else \
            ["couleur", "lecture", "lecture", "couleur"]
    base = rng.normal(560, 60)
    stroop = max(20, rng.normal(110, 40))      # interférence en dénomination
    reverse = rng.normal(12, 15)               # interférence en lecture (faible)
    color_cost = rng.normal(70, 25)            # nommer une couleur est plus lent que lire
    info = dict(participant_id=pid, date="2026-12-01T10:00:00Z", ordre=ordre,
                age=int(rng.integers(19, 30)), genre=rng.choice(["F", "H"]),
                francais_langue_maternelle="oui", daltonisme="non",
                ecran_largeur=1920, ecran_hauteur=1080, pointeur_tactile=0, navigateur="simulation")
    rows, seen = [], {}
    for b, task in enumerate(order, start=1):
        seen[task] = seen.get(task, 0) + 1
        for i, (t, cond, mot, encre) in enumerate(block_trials(task), start=1):
            target = mot if t == "lecture" else encre
            key = dict(COLORS)[target]
            mu = base + (color_cost if t == "couleur" else 0)
            if cond == "incongruent":
                mu += (stroop if t == "couleur" else reverse) * (0.85 if seen[task] == 2 else 1)
            rt = rng.lognormal(np.log(mu - 150), 0.3) + 150
            p_err = 0.02 + (0.05 if (t == "couleur" and cond == "incongruent") else 0)
            correct = rng.random() > p_err and rt < 3000
            resp = target if correct else rng.choice([c for c, _ in COLORS if c != target])
            rows.append({**info, "phase": "test", "bloc": b, "repetition_tache": seen[task],
                         "essai": i, "tache": t, "condition": cond, "code_stroop": CODES[(t, cond)],
                         "mot": mot, "encre": encre, "reponse_correcte": target,
                         "touche_correcte": key, "reponse": resp, "touche": dict(COLORS)[resp],
                         "modalite": "clavier", "correct": int(correct),
                         "tr_ms": round(min(rt, 2999), 1), "trop_lent": 0})
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-n", type=int, default=12)
    ap.add_argument("--out", default=os.path.join(ROOT, "data_simulees"))
    ap.add_argument("--seed", type=int, default=2026)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)
    random.seed(a.seed)
    os.makedirs(a.out, exist_ok=True)
    for k in range(a.n):
        pid = f"SIM-{k + 1:02d}"
        pd.DataFrame(simulate(pid, rng)).to_csv(os.path.join(a.out, f"stroop_{pid}.csv"), index=False)
    print(f"{a.n} participants fictifs écrits dans {a.out}/")


if __name__ == "__main__":
    main()

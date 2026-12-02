// =====================================================================
//  Déroulement de l'expérience
// =====================================================================

const app = document.getElementById("app");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TASK_LABEL = {
  lecture: "Lire le mot",
  couleur: "Couleur de l'encre",
};

// ---------------------------------------------------------------------
//  Utilitaires d'affichage
// ---------------------------------------------------------------------

function render(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

function keyLabel(c) {
  return c.key.toUpperCase();
}

function keymapHTML() {
  return `<div class="keymap">${CONFIG.COLORS.map((c) =>
    `<button type="button" class="k" data-key="${c.key}"><kbd>${keyLabel(c)}</kbd><span>${c.name}</span></button>`
  ).join("")}</div>`;
}

function exampleHTML(text, inkHex, answerColor) {
  return `<div class="example">
      <div class="stim-mini" style="color:${inkHex}">${text}</div>
      <div class="ans">→ ${answerColor.name} (<kbd>${keyLabel(answerColor)}</kbd>)</div>
    </div>`;
}

// Attend ESPACE / Entrée ou un clic sur le bouton [data-continue].
function waitForContinue(minDelay = 400) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const btn = app.querySelector("[data-continue]");
    const done = () => {
      document.removeEventListener("keydown", onKey);
      if (btn) btn.removeEventListener("click", onClick);
      resolve();
    };
    const onKey = (e) => {
      if ((e.key === " " || e.key === "Enter") && performance.now() - t0 > minDelay) {
        e.preventDefault();
        done();
      }
    };
    const onClick = () => { if (!btn.disabled) done(); };
    document.addEventListener("keydown", onKey);
    if (btn) btn.addEventListener("click", onClick);
  });
}

function makeParticipantId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let id = "";
  const rnd = new Uint32Array(6);
  (window.crypto || window.msCrypto).getRandomValues(rnd);
  for (const v of rnd) id += alphabet[v % alphabet.length];
  return `P-${id}`;
}

function isTouchOnly() {
  return window.matchMedia && window.matchMedia("(pointer: coarse)").matches
    && !window.matchMedia("(any-pointer: fine)").matches;
}

// ---------------------------------------------------------------------
//  Écrans d'introduction
// ---------------------------------------------------------------------

async function welcomeScreen() {
  render(`
    <section class="page">
      <h1>Couleurs et mots</h1>
      <p>Merci de participer à cette petite expérience de psychologie cognitive,
      réalisée dans le cadre d'un projet de cours de sciences cognitives.</p>
      <p>Des mots de couleur vont s'afficher à l'écran. Selon les moments, vous devrez
      soit <strong>lire le mot</strong>, soit <strong>indiquer la couleur de l'encre</strong>,
      en appuyant sur une touche du clavier, le plus vite possible.</p>
      <ul>
        <li>Durée : environ <strong>8 minutes</strong>.</li>
        <li>Installez-vous au calme, sur un <strong>ordinateur avec clavier</strong>.</li>
        <li>Si vous portez des lunettes ou des lentilles, gardez-les.</li>
      </ul>
      ${isTouchOnly() ? `<div class="notice warn">Vous semblez être sur un téléphone ou une tablette.
        L'expérience fonctionne en touchant les boutons, mais un ordinateur avec clavier
        donne des mesures bien plus précises.</div>` : ""}
      <h2>Consentement</h2>
      <p class="small">La participation est volontaire et anonyme : aucun nom ni adresse
      n'est demandé. Sont enregistrés vos réponses, vos temps de réaction et quelques
      informations générales (âge, genre, langue maternelle, vision des couleurs).
      Les données sont utilisées uniquement pour ce projet et peuvent être publiées
      sous forme anonyme. Vous pouvez arrêter à tout moment en fermant la page.</p>
      <label class="consent"><input type="checkbox" id="consent">
        <span>J'ai lu ces informations et j'accepte de participer.</span></label>
      <div class="actions"><button class="btn" id="start" data-continue disabled>Commencer</button></div>
    </section>`);
  const box = document.getElementById("consent");
  const btn = document.getElementById("start");
  box.addEventListener("change", () => { btn.disabled = !box.checked; });
  await new Promise((resolve) => btn.addEventListener("click", () => { if (box.checked) resolve(); }));
  // Plein écran (facultatif, ignoré si le navigateur refuse)
  try { await document.documentElement.requestFullscreen?.(); } catch (e) { /* ignoré */ }
}

async function questionnaireScreen() {
  const radio = (name, options) => `<div class="choices">${options.map(([v, l]) =>
    `<label><input type="radio" name="${name}" value="${v}" required> ${l}</label>`).join("")}</div>`;
  render(`
    <section class="page">
      <div class="step">Quelques questions</div>
      <h1>À propos de vous</h1>
      <form id="q" novalidate>
        <div class="field"><label class="q" for="age">Âge</label>
          <input type="number" id="age" name="age" min="10" max="99" required></div>
        <div class="field"><label class="q">Genre</label>
          ${radio("genre", [["F", "Femme"], ["H", "Homme"], ["autre", "Autre"], ["nr", "Je préfère ne pas répondre"]])}</div>
        <div class="field"><label class="q">Le français est-il votre langue maternelle ?</label>
          ${radio("francais", [["oui", "Oui"], ["non", "Non"]])}</div>
        <div class="field"><label class="q">Avez-vous un trouble connu de la vision des couleurs (daltonisme) ?</label>
          ${radio("daltonisme", [["non", "Non"], ["oui", "Oui"], ["ne_sait_pas", "Je ne sais pas"]])}</div>
        <p class="small" id="err" style="color:var(--bad)"></p>
        <div class="actions"><button class="btn" type="submit">Continuer</button></div>
      </form>
    </section>`);
  const form = document.getElementById("q");
  return new Promise((resolve) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const age = parseInt(fd.get("age"), 10);
      if (!(age >= 10 && age <= 99) || !fd.get("genre") || !fd.get("francais") || !fd.get("daltonisme")) {
        document.getElementById("err").textContent = "Merci de répondre à toutes les questions.";
        return;
      }
      resolve({
        age,
        genre: fd.get("genre"),
        francais_langue_maternelle: fd.get("francais"),
        daltonisme: fd.get("daltonisme"),
      });
    });
  });
}

async function keysScreen() {
  render(`
    <section class="page">
      <div class="step">Les touches</div>
      <h1>Placez vos doigts</h1>
      <p>Vous répondrez avec ces quatre touches :</p>
      ${keymapHTML()}
      <p>Main gauche : majeur sur <kbd>D</kbd>, index sur <kbd>F</kbd>.<br>
      Main droite : index sur <kbd>J</kbd>, majeur sur <kbd>K</kbd>.</p>
      <p>Gardez les doigts sur ces touches pendant toute l'expérience.
      Le rappel des touches restera affiché en bas de l'écran.</p>
      <div class="actions"><button class="btn" data-continue>Continuer</button></div>
      <p class="hint">ou appuyez sur <kbd>Espace</kbd></p>
    </section>`);
  await waitForContinue();
}

function instructionsHTML(task) {
  const [r, v, b, m] = CONFIG.COLORS;
  if (task === "lecture") {
    return `
      <h1>Tâche : lire le mot</h1>
      <p>Un mot de couleur va s'afficher. Répondez selon <strong>ce que le mot veut dire</strong>,
      sans tenir compte de la couleur de l'encre.</p>
      <div class="examples">
        ${exampleHTML(r.name, CONFIG.NEUTRAL_INK, r)}
        ${exampleHTML(v.name, b.hex, v)}
        ${exampleHTML(m.name, r.hex, m)}
      </div>`;
  }
  return `
    <h1>Tâche : couleur de l'encre</h1>
    <p>Répondez selon <strong>la couleur de l'encre</strong> de ce qui s'affiche,
    sans tenir compte de ce que le mot veut dire.</p>
    <div class="examples">
      ${exampleHTML(CONFIG.NEUTRAL_STRING, r.hex, r)}
      ${exampleHTML(b.name, v.hex, v)}
      ${exampleHTML(r.name, m.hex, m)}
    </div>`;
}

async function taskInstructionsScreen(task, blockNumber, repetition) {
  render(`
    <section class="page">
      <div class="step">Partie ${blockNumber} sur 4</div>
      ${instructionsHTML(task)}
      ${keymapHTML()}
      <p>Répondez <strong>le plus vite possible</strong>, en essayant de ne pas faire d'erreur.</p>
      <p>${repetition === 1
        ? `Vous commencerez par ${CONFIG.PRACTICE_TRIALS} essais d'entraînement.`
        : "Vous avez déjà fait cette tâche : pas d'entraînement cette fois."}</p>
      <div class="actions"><button class="btn" data-continue>${repetition === 1 ? "Commencer l'entraînement" : "Commencer"}</button></div>
      <p class="hint">ou appuyez sur <kbd>Espace</kbd></p>
    </section>`);
  await waitForContinue();
}

async function practiceDoneScreen(task) {
  render(`
    <section class="page">
      <div class="step">${TASK_LABEL[task]}</div>
      <h1>Entraînement terminé</h1>
      <p>La partie qui compte commence maintenant. Même consigne :
      ${task === "lecture" ? "répondez selon <strong>le mot</strong>." : "répondez selon <strong>la couleur de l'encre</strong>."}</p>
      <p>Il n'y aura plus de message quand vous répondez juste, seulement en cas d'erreur.</p>
      <div class="actions"><button class="btn" data-continue>C'est parti</button></div>
      <p class="hint">ou appuyez sur <kbd>Espace</kbd></p>
    </section>`);
  await waitForContinue();
}

async function pauseScreen(done) {
  render(`
    <section class="page">
      <div class="step">Pause</div>
      <h1>Partie ${done} sur 4 terminée</h1>
      <p>Vous pouvez faire une courte pause. Continuez quand vous êtes prêt·e.</p>
      <div class="actions"><button class="btn" data-continue>Continuer</button></div>
      <p class="hint">ou appuyez sur <kbd>Espace</kbd></p>
    </section>`);
  await waitForContinue(800);
}

// ---------------------------------------------------------------------
//  Essais
// ---------------------------------------------------------------------

function eventTime(e) {
  // event.timeStamp utilise la même horloge que performance.now()
  // dans les navigateurs récents ; sinon on se rabat sur performance.now().
  const now = performance.now();
  const ts = e.timeStamp;
  return ts > 0 && ts <= now + 1 && now - ts < 1000 ? ts : now;
}

function presentStimulus(trial, stim, keymapEl) {
  return new Promise((resolve) => {
    let onset = null;
    let done = false;
    let timer = null;

    const cleanup = () => {
      document.removeEventListener("keydown", onKey);
      keymapEl.removeEventListener("pointerdown", onPointer);
      clearTimeout(timer);
    };
    const finish = (key, modality, t) => {
      if (done || onset === null) return;
      done = true;
      cleanup();
      resolve({ key, modality, rt: t - onset, timeout: false });
    };
    const onKey = (e) => {
      if (e.repeat) return;
      const k = (e.key || "").toLowerCase();
      if (!CONFIG.COLORS.some((c) => c.key === k)) return;
      e.preventDefault();
      finish(k, "clavier", eventTime(e));
    };
    const onPointer = (e) => {
      const btn = e.target.closest("[data-key]");
      if (!btn) return;
      e.preventDefault();
      finish(btn.dataset.key, e.pointerType === "touch" ? "tactile" : "souris", eventTime(e));
    };

    document.addEventListener("keydown", onKey);
    keymapEl.addEventListener("pointerdown", onPointer);

    // Le stimulus est dessiné au prochain rafraîchissement d'écran ;
    // le début du chronomètre est pris à l'image suivante (stimulus visible).
    requestAnimationFrame(() => {
      stim.className = "";
      stim.style.color = trial.ink_hex;
      stim.textContent = trial.text;
      requestAnimationFrame(() => {
        onset = performance.now();
        timer = setTimeout(() => {
          if (done) return;
          done = true;
          cleanup();
          resolve({ key: null, modality: null, rt: null, timeout: true });
        }, CONFIG.MAX_RT_MS);
      });
    });
  });
}

async function showFeedback(stim, html, cls, ms) {
  stim.className = `feedback ${cls}`;
  stim.style.color = "";
  stim.innerHTML = html;
  await sleep(ms);
}

async function runSequence(trials, meta, participant) {
  const header = meta.phase === "entrainement"
    ? `${TASK_LABEL[meta.task]} · entraînement`
    : `${TASK_LABEL[meta.task]} · partie ${meta.bloc} sur 4`;
  render(`
    <section class="trial-screen">
      <div class="trial-top">${header}</div>
      <div class="stage"><div id="stimulus"></div></div>
      ${keymapHTML()}
    </section>`);
  const stim = document.getElementById("stimulus");
  const keymapEl = app.querySelector(".keymap");
  const rows = [];

  await sleep(600);
  for (let i = 0; i < trials.length; i++) {
    const t = trials[i];

    stim.className = "fixation";
    stim.style.color = "";
    stim.textContent = "+";
    await sleep(CONFIG.FIXATION_MS);

    const resp = await presentStimulus(t, stim, keymapEl);
    const respColor = resp.key ? CONFIG.COLORS.find((c) => c.key === resp.key) : null;
    const correct = !resp.timeout && resp.key === t.correct_key;

    rows.push({
      ...participant,
      phase: meta.phase,
      bloc: meta.bloc,
      repetition_tache: meta.repetition,
      essai: i + 1,
      tache: t.task,
      condition: t.condition,
      code_stroop: t.stroop_code,
      mot: t.word,
      encre: t.ink,
      reponse_correcte: t.target,
      touche_correcte: t.correct_key,
      reponse: respColor ? respColor.name : "",
      touche: resp.key || "",
      modalite: resp.modality || "",
      correct: correct ? 1 : 0,
      tr_ms: resp.rt === null ? "" : Math.round(resp.rt * 10) / 10,
      trop_lent: resp.timeout ? 1 : 0,
    });

    const target = colorByName(t.target);
    if (resp.timeout) {
      await showFeedback(stim, "Trop lent&nbsp;!", "bad", CONFIG.FEEDBACK_MS + 300);
    } else if (!correct) {
      const hint = meta.phase === "entrainement"
        ? `<br><span style="font-size:0.7em;color:var(--muted)">Bonne réponse : ${target.name} (${keyLabel(target)})</span>`
        : "";
      await showFeedback(stim, `✗ Erreur${hint}`, "bad", CONFIG.FEEDBACK_MS + (hint ? 900 : 0));
    } else if (meta.phase === "entrainement") {
      await showFeedback(stim, "✓", "ok", 350);
    }

    stim.className = "";
    stim.textContent = "";
    await sleep(CONFIG.ITI_MS);
  }
  return rows;
}

// ---------------------------------------------------------------------
//  Fin : résultats personnels et envoi des données
// ---------------------------------------------------------------------

function mean(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN; }

function personalSummary(rows) {
  const test = rows.filter((r) => r.phase === "test");
  const cell = (task, cond) => {
    const sub = test.filter((r) => r.tache === task && r.condition === cond);
    const ok = sub.filter((r) => r.correct === 1);
    return { rt: mean(ok.map((r) => r.tr_ms)), acc: sub.length ? ok.length / sub.length : NaN };
  };
  return {
    lecture: { controle: cell("lecture", "controle"), incongruent: cell("lecture", "incongruent") },
    couleur: { controle: cell("couleur", "controle"), incongruent: cell("couleur", "incongruent") },
  };
}

function fmtMs(x) { return isNaN(x) ? "–" : `${Math.round(x)} ms`; }
function fmtPct(x) { return isNaN(x) ? "–" : `${Math.round(x * 100)} %`; }

async function finalScreen(participant, rows) {
  try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* ignoré */ }
  backupLocally(participant.participant_id, rows);

  const s = personalSummary(rows);
  const effCouleur = s.couleur.incongruent.rt - s.couleur.controle.rt;
  const effLecture = s.lecture.incongruent.rt - s.lecture.controle.rt;
  const filename = `stroop_${participant.participant_id}.csv`;

  render(`
    <section class="page">
      <div class="step">Terminé</div>
      <h1>Merci pour votre participation !</h1>
      <p id="send-status" class="status">Envoi des données…</p>

      <h2>Vos résultats</h2>
      <table class="results-table">
        <thead><tr><th>Tâche</th><th class="num">Sans conflit</th><th class="num">Mot en conflit</th><th class="num">Différence</th></tr></thead>
        <tbody>
          <tr><td>Couleur de l'encre</td><td class="num">${fmtMs(s.couleur.controle.rt)}</td><td class="num">${fmtMs(s.couleur.incongruent.rt)}</td><td class="num"><strong>${isNaN(effCouleur) ? "–" : (effCouleur >= 0 ? "+" : "") + Math.round(effCouleur) + " ms"}</strong></td></tr>
          <tr><td>Lire le mot</td><td class="num">${fmtMs(s.lecture.controle.rt)}</td><td class="num">${fmtMs(s.lecture.incongruent.rt)}</td><td class="num"><strong>${isNaN(effLecture) ? "–" : (effLecture >= 0 ? "+" : "") + Math.round(effLecture) + " ms"}</strong></td></tr>
        </tbody>
      </table>
      <p class="small">Temps de réaction moyen sur les réponses justes.
      Réponses justes : ${fmtPct(mean([s.couleur.controle.acc, s.couleur.incongruent.acc, s.lecture.controle.acc, s.lecture.incongruent.acc]))}.</p>

      <h2>Ce que mesurait l'expérience</h2>
      <p>C'est l'<strong>effet Stroop</strong> (J. R. Stroop, 1935). Lire est un automatisme si fort
      qu'on ne peut pas s'empêcher de lire le mot, même quand on doit seulement nommer la couleur
      de l'encre : le mot <span style="color:${CONFIG.COLORS[2].hex};font-weight:700">ROUGE</span>
      écrit en bleu ralentit la réponse « bleu ». À l'inverse, la couleur de l'encre gêne très peu
      la lecture du mot. Stroop observait un ralentissement de 74 % pour nommer les couleurs,
      contre un effet quasi nul pour la lecture.</p>

      <p class="small">Identifiant anonyme de votre session : <code class="id">${participant.participant_id}</code></p>
      <div id="download-zone" class="actions">
        <button class="btn secondary" id="dl">Télécharger mes données (CSV)</button>
      </div>
    </section>`);

  document.getElementById("dl").addEventListener("click", () => downloadCSV(rows, filename));

  const status = document.getElementById("send-status");
  const result = await sendData(participant.participant_id, rows);
  if (result.sent) {
    status.className = "status ok";
    status.textContent = "✓ Vos données ont bien été envoyées. Vous pouvez fermer cette page.";
  } else {
    status.className = "status bad";
    const mail = CONFIG.CONTACT_EMAIL
      ? ` et envoyez le fichier à <a href="mailto:${CONFIG.CONTACT_EMAIL}?subject=Données Stroop ${participant.participant_id}">${CONFIG.CONTACT_EMAIL}</a>`
      : " et transmettez le fichier à la personne qui vous a proposé l'expérience";
    status.innerHTML = `Les données n'ont pas été envoyées automatiquement.
      Cliquez sur « Télécharger mes données »${mail}. Merci !`;
  }
}

// ---------------------------------------------------------------------
//  Programme principal
// ---------------------------------------------------------------------

function leaveGuard(e) {
  e.preventDefault();
  e.returnValue = "";
}

async function main() {
  const participant = {
    participant_id: makeParticipantId(),
    date: new Date().toISOString(),
    ordre: Math.random() < 0.5 ? "A" : "B",
    ecran_largeur: window.screen.width,
    ecran_hauteur: window.screen.height,
    pointeur_tactile: isTouchOnly() ? 1 : 0,
    navigateur: navigator.userAgent,
  };

  await welcomeScreen();
  Object.assign(participant, await questionnaireScreen());
  await keysScreen();

  window.addEventListener("beforeunload", leaveGuard);
  const rows = [];
  const order = blockOrder(participant.ordre);
  const seen = {};

  for (let b = 0; b < order.length; b++) {
    const task = order[b];
    seen[task] = (seen[task] || 0) + 1;
    const repetition = seen[task];

    await taskInstructionsScreen(task, b + 1, repetition);
    if (repetition === 1) {
      rows.push(...await runSequence(buildPractice(task),
        { phase: "entrainement", bloc: 0, repetition: 0, task }, participant));
      await practiceDoneScreen(task);
    }
    rows.push(...await runSequence(buildBlock(task),
      { phase: "test", bloc: b + 1, repetition, task }, participant));
    if (b < order.length - 1) await pauseScreen(b + 1);
  }

  window.removeEventListener("beforeunload", leaveGuard);
  await finalScreen(participant, rows);
}

main();

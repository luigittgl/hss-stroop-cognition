// =====================================================================
//  Construction des listes d'essais
// =====================================================================
//
//  Deux tâches (comme les expériences 1 et 2 de Stroop, 1935) :
//    - "lecture" : répondre au MOT écrit, ignorer la couleur de l'encre
//    - "couleur" : répondre à la COULEUR de l'encre, ignorer le mot
//  Deux conditions dans chaque tâche :
//    - "controle"    : pas de conflit
//                      lecture -> mot en noir            (RCNb chez Stroop)
//                      couleur -> ■■■■ en couleur        (NC)
//    - "incongruent" : mot de couleur écrit dans une autre couleur
//                      lecture -> on répond au mot       (RCNd)
//                      couleur -> on répond à l'encre    (NCWd)

const STROOP_CODES = {
  "lecture/controle": "RCNb",
  "lecture/incongruent": "RCNd",
  "couleur/controle": "NC",
  "couleur/incongruent": "NCWd",
};

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function colorByName(name) {
  return CONFIG.COLORS.find((c) => c.name === name);
}

// Un essai = ce qu'on affiche (texte + encre) et la bonne réponse.
function makeTrial(task, condition, wordColor, inkColor) {
  // wordColor : couleur nommée par le mot (null si ■■■■)
  // inkColor  : couleur de l'encre (null si encre noire)
  const target = task === "lecture" ? wordColor : inkColor;
  return {
    task,
    condition,
    stroop_code: STROOP_CODES[`${task}/${condition}`],
    text: wordColor ? wordColor.name : CONFIG.NEUTRAL_STRING,
    word: wordColor ? wordColor.name : "NEUTRE",
    ink: inkColor ? inkColor.name : "NOIR",
    ink_hex: inkColor ? inkColor.hex : CONFIG.NEUTRAL_INK,
    target: target.name,
    correct_key: target.key,
  };
}

function controlTrials(task, reps) {
  const out = [];
  for (let r = 0; r < reps; r++) {
    for (const c of CONFIG.COLORS) {
      out.push(task === "lecture"
        ? makeTrial(task, "controle", c, null)    // mot en noir
        : makeTrial(task, "controle", null, c));  // ■■■■ en couleur
    }
  }
  return out;
}

function incongruentTrials(task, reps) {
  // Chaque mot apparaît autant de fois dans chacune des autres encres
  // (même contrainte que Stroop : jamais un mot dans sa propre couleur).
  const out = [];
  for (let r = 0; r < reps; r++) {
    for (const w of CONFIG.COLORS) {
      for (const ink of CONFIG.COLORS) {
        if (w.name !== ink.name) out.push(makeTrial(task, "incongruent", w, ink));
      }
    }
  }
  return out;
}

// Deux essais consécutifs ne doivent pas avoir la même réponse correcte,
// ni le même mot, ni la même encre (contrainte de Stroop : « aucune
// couleur ne se succède à elle-même »).
function compatible(prev, next) {
  if (!prev) return true;
  if (prev.target === next.target) return false;
  if (prev.word !== "NEUTRE" && prev.word === next.word) return false;
  if (prev.ink !== "NOIR" && prev.ink === next.ink) return false;
  return true;
}

function constrainedShuffle(items, maxAttempts = 500) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const pool = shuffle(items);
    const seq = [];
    let ok = true;
    while (pool.length) {
      const prev = seq[seq.length - 1];
      const candidates = pool.filter((t) => compatible(prev, t));
      if (!candidates.length) { ok = false; break; }
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pool.splice(pool.indexOf(pick), 1);
      seq.push(pick);
    }
    if (ok) return seq;
  }
  return shuffle(items); // repli (n'arrive pratiquement jamais)
}

function buildBlock(task) {
  return constrainedShuffle([
    ...controlTrials(task, CONFIG.REPS_CONTROL),
    ...incongruentTrials(task, CONFIG.REPS_INCONGRUENT),
  ]);
}

// Entraînement : chaque couleur est une fois la bonne réponse en contrôle
// et une fois en incongruent (8 essais pour 4 couleurs).
function buildPractice(task) {
  const items = [];
  const reps = Math.max(1, Math.round(CONFIG.PRACTICE_TRIALS / (2 * CONFIG.COLORS.length)));
  for (let r = 0; r < reps; r++) {
    items.push(...controlTrials(task, 1));
    for (const target of CONFIG.COLORS) {
      const others = CONFIG.COLORS.filter((c) => c.name !== target.name);
      const other = others[Math.floor(Math.random() * others.length)];
      items.push(task === "lecture"
        ? makeTrial(task, "incongruent", target, other)   // mot = cible, encre = autre
        : makeTrial(task, "incongruent", other, target)); // encre = cible, mot = autre
    }
  }
  return constrainedShuffle(items);
}

// Ordre des blocs contrebalancé en ABBA, comme chez Stroop :
//   ordre A : lecture, couleur, couleur, lecture
//   ordre B : couleur, lecture, lecture, couleur
function blockOrder(order) {
  return order === "A"
    ? ["lecture", "couleur", "couleur", "lecture"]
    : ["couleur", "lecture", "lecture", "couleur"];
}

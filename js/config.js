// =====================================================================
//  Paramètres de l'expérience — modifiez ce fichier, pas les autres.
// =====================================================================

const CONFIG = {
  // URL de l'application Web Google Apps Script qui enregistre les données
  // dans une Google Sheet (voir collecte/google_apps_script.gs et le README).
  // Laisser vide ("") : les données sont seulement proposées au
  // téléchargement en CSV à la fin de l'expérience.
  DATA_ENDPOINT: "https://script.google.com/macros/s/AKfycbx-7JdcSLRyTH4DgMFR_sBvCrh0-W5_bWR-CZPXV7pn6yAtXvugLrg41stVdGsQmZve/exec",

  // Adresse à laquelle les participants peuvent envoyer leur fichier CSV
  // si l'envoi automatique échoue (affichée à la fin). Laisser "" pour masquer.
  CONTACT_EMAIL: "luigi.tintinaglia@polytechnique.edu",

  // Couleurs : 4 des 5 couleurs de Stroop (1935) : rouge, bleu, vert, marron.
  // (le violet est retiré pour garder 4 touches, voir README).
  COLORS: [
    { name: "ROUGE",  hex: "#d01c1c", key: "d" },
    { name: "VERT",   hex: "#11823b", key: "f" },
    { name: "BLEU",   hex: "#1f3fd1", key: "j" },
    { name: "MARRON", hex: "#7a4519", key: "k" },
  ],

  // Stimulus « neutre » de la tâche de dénomination de couleur
  // (rectangles pleins, comme dans l'expérience 2 de Stroop).
  NEUTRAL_STRING: "■■■■",

  // Encre « neutre » de la tâche de lecture (mots imprimés en noir, exp. 1).
  NEUTRAL_INK: "#000000",

  // Nombre de répétitions de chaque combinaison par bloc.
  //  - contrôle : 4 items × REPS_CONTROL
  //  - incongruent : 12 combinaisons (4 mots × 3 encres) × REPS_INCONGRUENT
  REPS_CONTROL: 6,       // 24 essais contrôle par bloc
  REPS_INCONGRUENT: 2,   // 24 essais incongruents par bloc

  PRACTICE_TRIALS: 8,    // essais d'entraînement par tâche (avec retour)

  // Chronométrage (ms)
  FIXATION_MS: 500,
  MAX_RT_MS: 3000,       // au-delà : essai « trop lent »
  ITI_MS: 400,           // intervalle entre essais
  FEEDBACK_MS: 600,      // durée du message d'erreur
};

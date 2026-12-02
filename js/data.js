// =====================================================================
//  Données : format CSV, téléchargement, envoi au serveur
// =====================================================================

const DATA_COLUMNS = [
  "participant_id", "date", "ordre", "age", "genre", "francais_langue_maternelle",
  "daltonisme", "phase", "bloc", "repetition_tache", "essai", "tache", "condition",
  "code_stroop", "mot", "encre", "reponse_correcte", "touche_correcte",
  "reponse", "touche", "modalite", "correct", "tr_ms", "trop_lent",
  "ecran_largeur", "ecran_hauteur", "pointeur_tactile", "navigateur",
];

function csvEscape(value) {
  if (value === null || value === undefined) return "";
  const s = String(value);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCSV(rows) {
  const lines = [DATA_COLUMNS.join(",")];
  for (const r of rows) lines.push(DATA_COLUMNS.map((c) => csvEscape(r[c])).join(","));
  return lines.join("\n") + "\n";
}

function downloadCSV(rows, filename) {
  const blob = new Blob([toCSV(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Copie de secours dans le navigateur du participant (au cas où l'envoi échoue).
function backupLocally(participantId, rows) {
  try { localStorage.setItem(`stroop_${participantId}`, toCSV(rows)); } catch (e) { /* ignoré */ }
}

// Envoi à l'application Web Google Apps Script (voir collecte/).
// mode "no-cors" + text/plain : évite la requête CORS préalable que
// Apps Script ne sait pas traiter. La réponse est alors illisible : on
// considère l'envoi réussi si la requête réseau n'a pas échoué.
async function sendData(participantId, rows) {
  if (!CONFIG.DATA_ENDPOINT) return { sent: false, reason: "non configuré" };
  try {
    await fetch(CONFIG.DATA_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ participant_id: participantId, columns: DATA_COLUMNS, rows }),
    });
    return { sent: true };
  } catch (e) {
    return { sent: false, reason: String(e) };
  }
}

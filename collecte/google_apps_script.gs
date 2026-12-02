/**
 * Réception des données de l'expérience Stroop dans une Google Sheet.
 *
 * Installation (5 minutes, une seule fois) :
 *  1. Créez une Google Sheet vide (sheets.new).
 *  2. Menu Extensions > Apps Script. Remplacez le code par ce fichier. Enregistrez.
 *  3. Bouton « Déployer » > « Nouveau déploiement » > type « Application Web ».
 *       - Exécuter en tant que : Moi
 *       - Qui a accès : Tout le monde
 *     Autorisez l'accès quand Google le demande.
 *  4. Copiez l'URL qui se termine par /exec et collez-la dans js/config.js
 *     (CONFIG.DATA_ENDPOINT), puis poussez sur GitHub.
 *
 * Chaque essai devient une ligne de l'onglet « donnees ».
 * Pour l'analyse : Fichier > Télécharger > CSV, et placez le fichier dans data/.
 */

const SHEET_NAME = "donnees";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const payload = JSON.parse(e.postData.contents);
    const columns = payload.columns;
    const rows = payload.rows || [];

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(columns.concat(["recu_le"]));
      sheet.setFrozenRows(1);
    }

    const receivedAt = new Date().toISOString();
    const values = rows.map(function (r) {
      return columns.map(function (c) {
        const v = r[c];
        return v === undefined || v === null ? "" : v;
      }).concat([receivedAt]);
    });

    if (values.length) {
      sheet
        .getRange(sheet.getLastRow() + 1, 1, values.length, values[0].length)
        .setValues(values);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, n: values.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Permet de vérifier dans le navigateur que le déploiement fonctionne.
function doGet() {
  return ContentService.createTextOutput("Collecte Stroop : OK");
}

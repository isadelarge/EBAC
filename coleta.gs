// Coleta automática dos resultados numa Planilha Google (opcional).
// Como usar: veja a seção "Coleta automática" no LEIA-ME.md.

function doPost(e) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var r = JSON.parse(e.postData.contents);
  sh.appendRow([new Date(), r.nome, r.susScore, e.postData.contents]);
  return ContentService.createTextOutput('ok');
}

function doGet() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var rows = sh.getDataRange().getValues();
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    try { out.push(JSON.parse(rows[i][3])); } catch (err) {}
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

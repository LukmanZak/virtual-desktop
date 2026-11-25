// Rapor otomatis: Sheets -> Docs -> PDF
const FOLDER_ID = 'ID_FOLDER_DRIVE';
const TEMPLATE_ID = 'ID_TEMPLATE_DOCS';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Rapor')
    .addItem('Buat semua rapor (PDF)',
             'buatSemuaRapor')
    .addToUi();
}

function ganti(body, kunci, nilai) {
  const pola = '\\{\\{' + kunci + '\\}\\}';
  body.replaceText(pola, nilai);
}

function buatSemuaRapor() {
  const sheet = SpreadsheetApp.getActive()
    .getSheetByName('Nilai');
  const data = sheet.getDataRange()
    .getDisplayValues();
  const header = data.shift();
  const folder = DriveApp
    .getFolderById(FOLDER_ID);
  const template = DriveApp
    .getFileById(TEMPLATE_ID);
  let jumlah = 0;

  data.forEach(function (baris) {
    const nama = baris[1];
    if (!nama) return;

    const salinan = template.makeCopy(
      'Rapor - ' + nama, folder);
    const doc = DocumentApp
      .openById(salinan.getId());
    const body = doc.getBody();
    header.forEach(function (kolom, i) {
      ganti(body, kolom, baris[i]);
    });
    doc.saveAndClose();

    const pdf = salinan.getAs(MimeType.PDF);
    folder.createFile(pdf)
      .setName('Rapor - ' + nama + '.pdf');
    salinan.setTrashed(true);
    jumlah++;
  });

  SpreadsheetApp.getUi().alert(
    jumlah + ' rapor berhasil dibuat.');
}

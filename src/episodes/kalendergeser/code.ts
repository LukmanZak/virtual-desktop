// Isi Code.gs yang tampil di editor Apps Script DAN dijalankan uji tiruan Node (satu sumber).
// Setiap baris <= 46 karakter supaya terbaca saat kamera memperbesar di portrait.
export const CODE = String.raw`function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Jadwal')
    .addItem('Perbarui agenda', 'perbarui')
    .addToUi();
}

function waktu(tgl, jam) {
  var z = ':00+07:00';
  return new Date(tgl + 'T' + jam + z);
}

function geser(sh, rows, i, cal) {
  var r = rows[i];
  var ev = cal.getEventById(r[6]);
  if (!ev) return 0;
  var mulai = waktu(r[1], r[2]);
  var selesai = waktu(r[1], r[3]);
  if (ev.getStartTime().getTime() ===
      mulai.getTime() &&
      ev.getLocation() === r[4]) return 0;
  ev.setTime(mulai, selesai);
  ev.setLocation(r[4]);
  return 1;
}

function perbarui() {
  var sh = SpreadsheetApp.getActiveSheet();
  var rows = sh.getDataRange()
    .getDisplayValues();
  var cal = CalendarApp
    .getCalendarsByName('Kelas Sheets')[0];
  var n = 0;
  for (var i = 1; i < rows.length; i++) {
    n += geser(sh, rows, i, cal);
  }
  SpreadsheetApp.getUi()
    .alert(n + ' agenda diperbarui');
}

function saatDiedit(e) {
  var sh = e.range.getSheet();
  var rows = sh.getDataRange()
    .getDisplayValues();
  var cal = CalendarApp
    .getCalendarsByName('Kelas Sheets')[0];
  geser(sh, rows, e.range.getRow() - 1, cal);
}

function pasangTrigger() {
  ScriptApp.newTrigger('saatDiedit')
    .forSpreadsheet(
      SpreadsheetApp.getActive())
    .onEdit()
    .create();
}
`;

export const barisDari = (potongan: string): number => {
  const i = CODE.split('\n').findIndex((l) => l.includes(potongan));
  if (i < 0) throw new Error(`potongan kode tidak ditemukan: ${potongan}`);
  return i + 1;
};
export const fnRange = (nama: string): readonly [number, number] => {
  const a = barisDari(`function ${nama}(`);
  const b = CODE.split('\n').findIndex((l, i) => i >= a && l === '}') + 1;
  return [a, b] as const;
};
export const BLOK = {
  menu: fnRange('onOpen'),
  geser: fnRange('geser'),
  perbarui: fnRange('perbarui'),
  edit: fnRange('saatDiedit'),
  trigger: fnRange('pasangTrigger'),
  total: CODE.split('\n').length - 1,
};

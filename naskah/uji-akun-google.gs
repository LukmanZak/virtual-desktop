// Uji kecil untuk akun Google ANDA sebelum video "Dashboard terkirim tiap Senin" dibuat.
// Memastikan empat hal yang belum bisa saya pastikan dari dokumentasi saja.
//
// Cara pakai (±5 menit):
// 1. Buka spreadsheet APA PUN yang sudah punya minimal satu grafik (boleh spreadsheet percobaan).
// 2. Extensions > Apps Script, tempel seluruh isi berkas ini, simpan.
// 3. Jalankan fungsi tes1, tes1b, tes2, tes3 satu per satu (pilih di dropdown lalu Run).
//    Pertama kali Google meminta izin akses: itu normal, setujui. (Tampilan dialog itu ingin saya lihat.)
// 4. Lihat hasilnya di "Execution log" dan, untuk tes2, di inbox Anda.
// 5. Setelah selesai, hapus pemicu uji: ikon jam (Triggers) > hapus pemicu "halo".

// Tes 1: apakah grafik di sheet bisa diubah menjadi gambar PNG?
function tes1_grafikJadiGambar() {
  const grafik = SpreadsheetApp.getActiveSheet().getCharts();
  Logger.log('jumlah grafik di sheet ini: ' + grafik.length);
  const gambar = grafik[0].getAs('image/png');
  Logger.log('jenis: ' + gambar.getContentType() + ', ukuran: ' + gambar.getBytes().length + ' byte');
}

// Tes 1b: video memilih grafik lewat judulnya: c.getOptions().get('title'). Apakah judul grafik terbaca?
// (Beri judul pada grafik uji Anda lebih dulu: klik grafik > Edit chart > Customize > Chart & axis titles.)
function tes1b_judulGrafik() {
  SpreadsheetApp.getActiveSheet().getCharts().forEach(function (c, i) {
    Logger.log(i + ': judul = ' + c.getOptions().get('title'));
  });
}

// Tes 2: email ke diri sendiri dengan gambar grafik di badan email + lampiran PDF.
// (PDF di sini mengekspor SELURUH spreadsheet, hanya untuk menguji lampiran; video memakai PDF dari template Docs.)
function tes2_emailGambarDanPdf() {
  const saya = Session.getEffectiveUser().getEmail();
  const gambar = SpreadsheetApp.getActiveSheet().getCharts()[0].getAs('image/png').setName('grafik');
  const pdf = SpreadsheetApp.getActive().getAs(MimeType.PDF);
  MailApp.sendEmail({
    to: saya,
    subject: 'Uji dashboard',
    htmlBody: '<p>Tes gambar grafik:</p><img src="cid:grafik">',
    inlineImages: {grafik: gambar},
    attachments: [pdf],
  });
  Logger.log('terkirim ke ' + saya + ' (cek inbox: gambar tampil di badan email? PDF terlampir?)');
}

// Tes 3: pemicu mingguan (Senin jam 8) tanpa .everyWeeks(1).
function tes3_jadwalSenin() {
  const t = ScriptApp.newTrigger('halo').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  Logger.log('pemicu dibuat: ' + t.getUniqueId());
}

// Tes 3b: jalankan HANYA bila tes3 menghasilkan galat tentang everyDays/everyWeeks.
function tes3b_jadwalSeninEveryWeeks() {
  const t = ScriptApp.newTrigger('halo').timeBased().everyWeeks(1).onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
  Logger.log('pemicu dibuat: ' + t.getUniqueId());
}

function halo() {
  Logger.log('halo');
}

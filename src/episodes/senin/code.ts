// Isi Code.gs yang tampil di editor Apps Script DAN dijalankan oleh uji tiruan (satu sumber).
// Aturan tampilan: setiap baris <= 46 karakter supaya terbaca saat kamera memperbesar di portrait.
// Tanpa template literal di dalam kode (tidak ada tanda dolar-kurung). Di String.raw, tulis garis miring persis seperti di berkas.
export const CODE = String.raw`// Dashboard terkirim otomatis tiap Senin
const PENERIMA = 'andi@kopisenja.example,'
  + 'sari@kopisenja.example,'
  + 'dewi@kopisenja.example';
const TEMPLATE_ID = 'ID_TEMPLATE_LAPORAN';

function ambilAngka() {
  const sh = SpreadsheetApp.getActive()
    .getSheetByName('Dashboard');
  const v = (ref) => sh.getRange(ref)
    .getDisplayValue();
  return {
    minggu: v('C3'),
    jangkauan: v('Q5'),
    interaksi: v('Q6'),
    tingkat: v('Q7'),
    top5: sh.getRange('K5:N9')
      .getDisplayValues(),
    grafik: cariGrafik(sh, 'Jangkauan naik'),
  };
}

function cariGrafik(sh, judul) {
  const g = sh.getCharts().filter((c) =>
    String(c.getOptions().get('title'))
      .indexOf(judul) === 0)[0];
  return g.getAs('image/png');
}

function ganti(body, kunci, nilai) {
  const pola = '\\{\\{' + kunci + '\\}\\}';
  body.replaceText(pola, nilai);
}

function buatLaporan(a) {
  const salinan = DriveApp
    .getFileById(TEMPLATE_ID)
    .makeCopy('Laporan minggu ' + a.minggu);
  const doc = DocumentApp
    .openById(salinan.getId());
  const body = doc.getBody();
  ganti(body, 'Minggu', a.minggu);
  ganti(body, 'Jangkauan', a.jangkauan);
  ganti(body, 'Interaksi', a.interaksi);
  ganti(body, 'Tingkat', a.tingkat);
  body.appendImage(a.grafik);
  body.appendTable(a.top5);
  doc.saveAndClose();
  const pdf = salinan.getAs(MimeType.PDF);
  salinan.setTrashed(true);
  return pdf;
}

function kirimDashboard() {
  const a = ambilAngka();
  const pdf = buatLaporan(a);
  const html = '<h3>Minggu ' + a.minggu
    + '</h3><p>Jangkauan ' + a.jangkauan
    + '<br>Interaksi ' + a.interaksi
    + '<br>Tingkat ' + a.tingkat
    + '</p><img src="cid:grafik">';
  MailApp.sendEmail({
    to: PENERIMA,
    subject: 'Dashboard konten minggu '
      + a.minggu,
    htmlBody: html,
    inlineImages: {grafik: a.grafik},
    attachments: [pdf],
  });
}

function pasangJadwal() {
  ScriptApp.newTrigger('kirimDashboard')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(8)
    .create();
}
`;

/** Nomor baris (1-based) tempat sebuah potongan teks pertama kali muncul, untuk menyorot blok di video. */
export const barisDari = (potongan: string): number => {
  const i = CODE.split('\n').findIndex((l) => l.includes(potongan));
  if (i < 0) throw new Error(`potongan kode tidak ditemukan: ${potongan}`);
  return i + 1;
};

/** Rentang [awal, akhir] (1-based) sebuah fungsi top-level: dari 'function nama(' sampai '}' di awal baris. */
export const fnRange = (nama: string): readonly [number, number] => {
  const a = barisDari(`function ${nama}(`);
  const b = CODE.split('\n').findIndex((l, i) => i >= a && l === '}') + 1;
  return [a, b] as const;
};

/** Blok yang disorot di video: [awal, akhir] (1-based). */
export const BLOK = {
  penerima: [barisDari('const PENERIMA'), barisDari('const TEMPLATE_ID') - 1] as const,
  angka: fnRange('ambilAngka'),
  grafik: fnRange('cariGrafik'),
  ganti: fnRange('ganti'),
  laporan: fnRange('buatLaporan'),
  kirim: fnRange('kirimDashboard'),
  jadwal: fnRange('pasangJadwal'),
  total: CODE.split('\n').length - 1, // baris terakhir kosong
};

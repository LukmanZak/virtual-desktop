# Naskah Reels: "Dashboard terkirim otomatis tiap Senin" (Apps Script)

Status: **video sudah dibuat** (25 Nov 2026) dari draf 2: episode `Senin` (`src/episodes/senin/`), `out/senin-9x16.mp4`. Perbedaan dari draf: isi email di video memakai HTML polos yang benar-benar dihasilkan kodenya (judul "Minggu 12" + tiga baris angka + gambar grafik; tanpa kartu pastel dan tanda ▲▼ karena kode tidak membuatnya), dan kode final ada di `src/episodes/senin/code.ts` (78 baris, diuji dengan tiruan Node). Draf 1 disimpan di `arsip/dashboard-senin-v1.md`. Lanjutan seri dari "Dashboard untuk tim konten" (CTA video itu menjanjikan episode ini).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), pembuka tipografi kinetik + subtitle per ucapan, seperti episode Dashboard |
| Durasi | ±1:10 (153 kata; 59–77 dtk pada 2,0–2,6 kata/dtk) |
| Suara | **Achird**, bahasa Indonesia (belum pernah didengar; lihat catatan suara) |
| Tim dan data | Tim Konten "Kopi Senja" dan dashboard yang sama (data fiktif) |
| Aplikasi di layar | Chrome dengan tab Google Sheets (dashboard, dipakai ulang), Google Docs (template laporan), Apps Script, dan **Gmail (app baru)** |
| Struktur | Hook → Tunda → Langkah 1–3 → Rehook → Langkah 4 → Izin → Catatan → Jawaban → CTA |

**Keputusan yang sudah Anda ambil:** email berisi **gambar grafik di badan email dan lampiran PDF** (PDF dibuka dan terlihat laporannya); adegan catatan batas kirim **tetap ada**; **penerima boleh beberapa**; hook disetujui.

**Ide besar:** dashboard yang rapi tidak berguna kalau tidak ada yang membukanya. Biarkan dashboard yang datang ke tim: tiap Senin pagi ringkasan masuk ke inbox, lengkap dengan laporan PDF. Empat langkah yang bisa **didemokan langsung**: (1) ambil angka dan grafik dari sheet Dashboard, (2) susun laporan PDF dari template Docs, (3) kirim lewat satu fungsi, (4) pasang jadwal mingguan. Ditambah satu jebakan nyata yang sering terlewat: **izin akses harus diberikan lebih dulu**, karena jadwal tidak bisa meminta izin sendiri.

**Cara membuat PDF (usulan saya):** template Docs "Laporan Konten Mingguan" diisi lewat `replaceText`, ditambah gambar grafik dan tabel lima teratas, lalu dikonversi ke PDF dan dilampirkan. Ini pola yang sama dengan episode Rapor dan dengan [contoh resmi Google "Generate & send PDFs from Google Sheets"](https://developers.google.com/apps-script/samples/automations/generate-pdfs), jadi laporannya rapi dan tidak ikut membawa tab Data yang panjang.

## Adegan

Waktu perkiraan (2,3 kata/dtk + jeda kecil). Teks layar memakai gaya yang sama dengan episode Dashboard (kartu pastel, judul langkah polos, subtitle kapsul).

| # | Waktu | Tahap | Suara (VO) | Teks layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:06 | HOOK | Senin pagi, dashboard sudah ada di inbox timmu. Dan tidak ada yang mengirimnya. | Tipografi kinetik besar: **SENIN PAGI,** / **DASHBOARD SUDAH DI INBOX.** (penanda pastel pada "inbox") | Pembuka kinetik penuh layar, lalu terbuka ke Gmail: kotak masuk hari Senin, satu email baru "Dashboard konten minggu 12" muncul di paling atas dengan huruf tebal (belum dibaca) dan ikon klip lampiran. |
| 2 | 0:06–0:11 | TUNDA | Bukan sulap. Ini cuma Apps Script, dan caranya empat langkah saja. | kartu **Apps Script · 4 langkah** | Pindah tab ke editor Apps Script dengan proyek kosong. |
| 3 | 0:11–0:17 | LANGKAH 1 | Satu: ambil angkanya dari dashboard. Jangkauan, interaksi, tingkat interaksi, plus grafik tren. | judul langkah **Ambil angka + grafik** | Sheets Dashboard: sel angka (Q5:Q7) dan grafik tren disorot satu per satu; di editor muncul `ambilAngka()` dengan `getDisplayValue()` dan `getCharts()` yang membaca persis sel dan grafik itu. |
| 4 | 0:17–0:24 | LANGKAH 2 | Dua: susun laporan PDF dari template Docs. Angka, grafik, dan lima postingan teratas masuk otomatis. | judul langkah **Susun laporan PDF** | Tab Docs: template "Laporan Konten Mingguan" berisi `{{Minggu}}`, `{{Jangkauan}}` … di editor `buatLaporan()` memakai `makeCopy`, `replaceText`, `appendImage`, `appendTable`, `getAs(MimeType.PDF)`; halaman laporan terisi (angka pastel, grafik, tabel lima teratas). |
| 5 | 0:24–0:34 | LANGKAH 3 | Tiga: kirim lewat satu fungsi, kirim dashboard. Ringkasan dan grafik ada di badan email, laporan PDF di lampiran. Coba kirim ke dirimu sendiri dulu. | judul langkah **Kirim lewat satu fungsi** | Editor: `kirimDashboard()` dengan `MailApp.sendEmail({... attachments: [pdf]})`; Run, Execution log "Execution completed"; di Gmail email uji masuk dan dibuka: tiga angka pastel (▲▲▼), grafik di badan email, chip lampiran "Laporan-Konten-Minggu-12.pdf"; klik chip: PDF terbuka memperlihatkan **laporannya** (kartu angka, grafik, tabel lima teratas). |
| 6 | 0:34–0:37 | REHOOK | Tapi ini masih harus ditekan manual. | **MASIH MANUAL?** (judul, goyang kamera ringan) | Kursor melayang di tombol Run, lalu potong cepat ke editor. |
| 7 | 0:37–0:43 | LANGKAH 4 | Empat: pasang jadwal. Tiap Senin, sekitar jam delapan pagi. Cukup sekali, sesudahnya jalan sendiri. | judul langkah **Pasang jadwal** | `pasangJadwal()` dengan `ScriptApp.newTrigger(...).timeBased().onWeekDay(...).atHour(8)` dijalankan sekali; panel Triggers (ikon jam) memperlihatkan satu pemicu berjadwal mingguan. |
| 8 | 0:43–0:52 | IZIN | Satu hal yang sering terlewat: jalankan fungsinya sekali secara manual untuk memberi izin. Jadwal tidak bisa meminta izin sendiri. | kartu **Izin dulu, baru jadwal** | Dialog izin akses saat menjalankan pertama kali, "Allow" diklik; Execution log selesai tanpa galat. |
| 9 | 0:52–1:00 | CATATAN | Satu catatan: penerima boleh beberapa, pisahkan dengan koma. Tapi akun Gmail biasa dibatasi seratus penerima per hari. | kartu **Banyak penerima · Gmail biasa 100/hari** | Editor menyorot baris `PENERIMA = 'andi@…, sari@…, dewi@…'` (alamat fiktif); kartu info kecil di atasnya. |
| 10 | 1:00–1:06 | JAWABAN | Dashboard terbaik bukan yang paling sering dibuka. Tapi yang sampai ke orang yang butuh. | **YANG SAMPAI KE ORANG YANG BUTUH** | Gmail: email dibuka penuh, kamera pelan menyusuri tiga angka, grafik, dan lampiran; jam menunjuk "Sen 08.12" (contoh). |
| 11 | 1:06–1:10 | CTA | Follow untuk tips Sheets dan Apps Script berikutnya. | **Follow** · sub: Sheets + Apps Script | Layar penutup krem terang seperti episode Dashboard. |

Jika melewati ±1:15 setelah TTS: buang adegan 6 (Rehook), lalu ringkas adegan 5. Jika terlalu pendek: tambahkan satu kalimat tentang pesan uji ke diri sendiri di adegan 5.

## Cek fakta

Dicek ke dokumentasi resmi Google (25 Nov 2026) lewat pencarian; **tidak diuji di akun Anda**. Prinsip desain adalah pendapat.

| Klaim di naskah | Status | Catatan |
|---|---|---|
| Jadwal mingguan lewat kode: `ScriptApp.newTrigger('kirimDashboard').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create()` | ✅ / 🟡 | Rangkaian yang sama dipakai pada [contoh resmi Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable) (Senin jam 9). Referensi [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder) menyebut `everyDays(n)` diperlukan bersama `atHour()`, padahal contoh Senin tidak memakainya. **Perlu uji** apakah butuh `.everyWeeks(1)`. |
| "Sekitar jam delapan" (bukan jam 8 tepat) | ✅ | Pemicu waktu berjalan di dalam jam yang dipilih (antara 8 dan 9), bukan tepat pada menitnya ([catatan rilis](https://developers.google.com/apps-script/release-notes)). Karena itu naskah memakai kata "sekitar". |
| Laporan PDF dari template Docs (`makeCopy`, `replaceText`, `getAs(MimeType.PDF)`) | ✅ | Pola [Generate & send PDFs from Google Sheets](https://developers.google.com/apps-script/samples/automations/generate-pdfs) dan [File.getAs](https://developers.google.com/apps-script/reference/drive/file) (nama berkas mendapat ekstensi `.pdf`). |
| Gambar dan tabel ditambahkan ke dokumen (`appendImage`, `appendTable`) | ✅ | [Body](https://developers.google.com/apps-script/reference/document/body): `appendImage(blob)` membuat gambar sebaris dalam paragraf baru; `appendTable(cells)` menerima larik dua dimensi dan menambah paragraf kosong setelah tabel. |
| Gambar grafik dari sheet: `getCharts()[0].getAs('image/png')` | 🟡 | `EmbeddedChart.getAs()` mendukung `image/png` ([dokumentasi](https://developers.google.com/apps-script/reference/spreadsheet/embedded-chart)), tetapi **saya tidak menemukan contoh resmi pada grafik di sheet**. Perlu uji: apakah kartu skor ikut menjadi gambar dan urutan `getCharts()`. |
| Email berisi gambar di badan email dan lampiran PDF | ✅ | `MailApp.sendEmail` menerima `htmlBody`, `inlineImages` (rujukan `cid:`), dan `attachments` (larik blob) ([MailApp](https://developers.google.com/apps-script/reference/mail/mail-app)). |
| Penerima boleh beberapa, dipisah koma | ✅ | Kolom `to` menerima satu alamat atau daftar dipisah koma ([MailApp](https://developers.google.com/apps-script/reference/mail/mail-app)). Batas per pesan 50 penerima, 25 MB lampiran. |
| Batas 100 penerima per hari untuk akun Gmail biasa | ✅ / 🟡 | Halaman [Quotas](https://developers.google.com/apps-script/guides/services/quotas): 100/hari konsumen, 1.500/hari Workspace. Beberapa angka bertanda bintang di halaman itu; baca versi lengkapnya sebelum menyebut angka lain. |
| Jadwal tidak bisa meminta izin; jalankan fungsi sekali secara manual dulu | ✅ | Pemicu berjalan di latar belakang dan tidak bisa meminta izin yang belum diberikan sehingga gagal dengan galat otorisasi; solusinya menjalankan fungsi manual dari editor ([Authorization](https://developers.google.com/apps-script/guides/services/authorization), [Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable)). |
| Pemicu berjalan atas nama pembuatnya | ✅ | "Installable triggers always run under the account of the person who created them." Email dikirim dari akun itu. |
| Tampilan Gmail, panel Triggers, dialog izin, dan pratinjau PDF | 🟡 | Dibuat ulang dengan kode. Tulisan di panel Triggers dan dialog izin akan dicocokkan dengan tampilan asli di akun Anda sebelum final; sementara memakai teks sederhana yang paling aman. |
| "Dashboard terbaik bukan yang paling sering dibuka…" | Pendapat | Pandangan desain, bukan klaim fakta. |

## Kebutuhan produksi (bila naskah disetujui)

- **App baru: Gmail** (kotak masuk dengan email tak terbaca + ikon lampiran, tampilan email HTML dengan angka pastel + gambar grafik + chip lampiran PDF, pratinjau PDF saat chip diklik, jam "Sen 08.12"). Logo resmi Gmail diambil dari Wikimedia Commons seperti logo lain (merek dagang; dicatat di `ASSETS.md`).
- **Halaman laporan PDF** (satu halaman A4: judul minggu, tiga kartu angka pastel, grafik tren, tabel lima teratas): komponen baru yang dipakai di Docs (template), email (lampiran), dan pratinjau PDF.
- **Apps Script**: kode baru (`ambilAngka`, `buatLaporan`, `kirimDashboard`, `pasangJadwal`) di `episodes/senin/code.ts`, panel **Triggers**, dialog izin akses, log eksekusi. Editor, penyorot sintaks, dan log sudah ada.
- **Sheets Dashboard** dan **Docs**: dipakai ulang dari episode Dashboard dan Rapor.
- **Uji**: tiruan `MailApp`, `ScriptApp`, `SpreadsheetApp`, `DriveApp`, `DocumentApp` di Node (seperti uji rapor): isi email memuat angka yang sama dengan sel, PDF terlampir, penerima banyak terkirim, jadwal menyebut Senin. **Bukan** uji di akun Google.
- Perkiraan: app Gmail + halaman laporan + Triggers (paling lama) + episode + uji + gambar diam + render, mengikuti pola episode Dashboard. Lebih panjang dari episode Dashboard karena app baru.

## Catatan suara (Achird)

- Bahasa Indonesia untuk Achird sudah dipakai di episode Dashboard, tetapi **belum didengar** oleh saya. Dengarkan video Dashboard dulu; jika logat atau tempo kurang pas, putuskan suara ini sebelum membuat episode lanjutan.
- Kata rawan salah baca: **Apps Script**, **inbox**, **kirim dashboard** (nama fungsi dibaca dua kata), **Gmail**, **Docs**, **Follow**. Tulis fonetik di naskah TTS bila perlu; tulisan layar tetap asli.

## Draf kode (akan diuji dengan tiruan Node; baris dibatasi ≤ 46 karakter saat produksi)

```javascript
const PENERIMA = 'andi@kopisenja.example, sari@kopisenja.example';
const TEMPLATE_ID = 'ID_TEMPLATE_LAPORAN';

function ambilAngka() {
  const sh = SpreadsheetApp.getActive().getSheetByName('Dashboard');
  const v = (ref) => sh.getRange(ref).getDisplayValue();
  return {
    minggu: v('C3'), jangkauan: v('Q5'),
    interaksi: v('Q6'), tingkat: v('Q7'),
    top5: sh.getRange('K5:N9').getDisplayValues(),
    grafik: sh.getCharts()[0].getAs('image/png'),
  };
}

function buatLaporan(a) {
  const salinan = DriveApp.getFileById(TEMPLATE_ID).makeCopy('Laporan minggu ' + a.minggu);
  const doc = DocumentApp.openById(salinan.getId());
  const body = doc.getBody();
  body.replaceText('\\{\\{Minggu\\}\\}', a.minggu);
  // ... {{Jangkauan}}, {{Interaksi}}, {{Tingkat}} dengan cara yang sama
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
  MailApp.sendEmail({
    to: PENERIMA,
    subject: 'Dashboard konten minggu ' + a.minggu,
    htmlBody: '<b>Jangkauan</b> ' + a.jangkauan + ' ... <img src="cid:grafik">',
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
```

## Caption Instagram (draf)

Senin pagi, dashboard sudah di inbox timmu, lengkap dengan laporan PDF, tanpa ada yang kirim manual. Empat langkah Apps Script: ambil angka dan grafik, susun laporan dari template Docs, kirim lewat satu fungsi, pasang jadwal tiap Senin. Jangan lupa: jalankan sekali manual untuk memberi izin. Data di video fiktif. Follow untuk tips Sheets + Apps Script berikutnya.
#googlesheets #appsscript #dashboard #timkonten #otomatisasi

## Yang perlu Anda putuskan saat review draf 2

1. **Laporan PDF**: satu halaman (tiga angka, grafik tren, tabel lima teratas) sudah cukup, atau mau dua halaman (mis. tambah grafik per format)?
2. **Empat langkah** membuat video ±1:10, lebih panjang dari episode Dashboard (±1:22 dengan suara). Cukup, atau mau dipangkas (mis. gabung langkah 1 dan 2)?
3. **Uji kode di akun Anda dulu** (lihat penjelasan di balasan): mau Anda coba skrip uji kecil dulu sebelum video dibuat, atau lanjut dan video memuat peringatan "kode belum diuji di akun"?

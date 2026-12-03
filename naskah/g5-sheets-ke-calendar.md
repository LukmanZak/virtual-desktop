# Naskah Reels G5: "Jadwal masih di tabel? Masukkan ke Google Calendar"

Status: **draf 1, belum ada kode episode, suara, atau render** (3 Des 2026). Reels pertama jalur **G. Jalur lanjutan Spreadsheet dan alat lain** di [path-belajar-sheets.md](path-belajar-sheets.md). Episode usulan: `Kalender` (`src/episodes/kalender/`), portrait saja.

| | |
|---|---|
| Format | **9:16 portrait** saja (`formats: ['9x16']`), `layoutCheck: true` dan `frameCheck: true`, judul layar Label pastel atas/bawah, tanpa lencana bernomor |
| Durasi | **±1:25** (153 kata narasi ≈ 67 dtk pada ±2,3 kata/dtk ala Achird di episode StokGudang, ditambah jeda klik/izin ±17 dtk). Target user ±1 menit, batas 2 menit; batas Reels CLAUDE.md 1:30 aman. Versi pangkas ±1:05 (lihat bawah) |
| Suara | **Achird**, model **`gemini-4-live`** (ada di akun, metode `bidiGenerateContent`, dicek 3 Des 2026). Santai ("ngga", "aja", "kalo"). Satu fase gaya per adegan lewat `voice.json` |
| Meme | Tidak ada |
| Kasus | Komunitas **Kelas Sheets**: jadwal 100 sesi kelas malam sudah rapi di tabel, tapi belum ada di kalender anggota. Satu klik menu membuat semuanya jadi agenda |
| Aplikasi di layar | Chrome: Google Sheets (tab `Jadwal`), Apps Script, Google Calendar (kalender uji `Kelas Sheets`). Dock disembunyikan |
| Struktur | Hook hasil akhir → masalah (tabel 100 baris) → kode dua fungsi → dua hal penting dalam kode → menu + izin → 100 agenda dibuat → cek satu agenda → klik lagi, nol agenda baru → CTA |

**Ide besar:** jadwal yang sudah rapi di tabel tidak perlu diketik ulang. Satu klik di menu Sheets membuat **seratus agenda** di kalender, dan kolom **Status** mencegah agenda dobel kalau menunya diklik lagi. Penonton pulang dengan dua kebiasaan: kalender khusus yang gampang dihapus kalau salah, dan jam yang ditulis lengkap dengan zona waktunya.

Penyesuaian dari path-belajar: tabel G5 menyebut "satu agenda baru"; dengan data seratus baris, hasil di layar menjadi **100 agenda dari satu klik**, satu agenda dibuka sebagai bukti isinya benar.

## Data di layar

Baru, khusus G5 (`src/episodes/kalender/data.ts`, ditulis satu kali dan dipakai video, uji, serta berkas ekspor; acak dengan `rng(seed)`).

Tab `Jadwal`, **100 baris** data (baris 2–101), satu sesi per hari kerja, **Senin 4 Januari 2027 sampai Jumat 21 Mei 2027** (20 minggu):

| Kolom | Isi | Contoh |
|---|---|---|
| A Judul | `Kelas <topik> (Batch <n>)` | `Kelas Pivot Table (Batch 1)` |
| B Tanggal | teks `yyyy-mm-dd` | `2027-01-15` |
| C Mulai | teks `hh:mm` | `19:00` |
| D Selesai | teks `hh:mm` | `20:30` |
| E Lokasi | `Zoom`, atau `Ruang Melati` pada Selasa dan Kamis | `Zoom` |
| F Status | kosong; skrip mengisi `Sudah dibuat` | |

- Topik berputar 20 (Pengenalan Sheets, Rumus Dasar, Format Angka, Format Bersyarat, Dropdown dan Validasi, COUNTIF dan SUMIF, XLOOKUP, FILTER dan SORT, QUERY, Pivot Table, Grafik, Dashboard, Tanggal dan Waktu, Teks Berantakan, IMPORTRANGE, Proteksi dan Berbagi, Apps Script Dasar, Form ke Sheets, Template Laporan, Proyek Akhir), lima batch → 100 judul unik.
- **Baris bukti: baris 11**, `Kelas Pivot Table (Batch 1)`, **Jumat 15 Januari 2027**, 19.00–20.30, Zoom.
- Tanggal dan jam sengaja **teks** supaya yang dibaca skrip persis yang terlihat di layar (`getDisplayValues`), bebas dari format tanggal akun penonton.
- Syarat: zona waktu Sheet, proyek Apps Script, dan kalender uji sama (**Asia/Jakarta**); kalender `Kelas Sheets` sudah dibuat sebelumnya.
- Diuji di `test/kalender.test.ts`: 100 baris, 100 judul unik, tanggal hanya hari kerja, baris 11 sesuai di atas, `Status` kosong di awal, setelah klik pertama 100 agenda, setelah klik kedua 0.

## Draf kode (akan diuji dengan tiruan Node di `test/kalender-mock.test.ts`)

Setiap baris ≤ 46 karakter. Draf sudah dijalankan di Node dengan tiruan `SpreadsheetApp`/`CalendarApp`: klik pertama membuat **100** agenda (baris 11 → 15 Jan 2027 19.00 WIB, lokasi Zoom), klik kedua **0**. Ini menguji alurnya, **bukan** API Google yang asli.

```js
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Jadwal')
    .addItem('Buat agenda', 'buatAgenda')
    .addToUi();
}

function waktu(tgl, jam) {
  var z = ':00+07:00';
  return new Date(tgl + 'T' + jam + z);
}

function buatAgenda() {
  var sh = SpreadsheetApp.getActiveSheet();
  var rows = sh.getDataRange()
    .getDisplayValues();
  var nama = 'Kelas Sheets';
  var cal = CalendarApp
    .getCalendarsByName(nama)[0];
  var baru = 0;
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[5] === 'Sudah dibuat') continue;
    var mulai = waktu(r[1], r[2]);
    var selesai = waktu(r[1], r[3]);
    cal.createEvent(r[0], mulai, selesai,
      {location: r[4]});
    sh.getRange(i + 1, 6)
      .setValue('Sudah dibuat');
    baru++;
  }
  var ui = SpreadsheetApp.getUi();
  ui.alert(baru + ' agenda dibuat');
}
```

Bagian yang disorot kamera kode (`script.mark`): `.createMenu('Jadwal')` (menu), `var z = ':00+07:00'` (zona waktu), `if (r[5] === 'Sudah dibuat') continue;` (lewati yang sudah ada), `cal.createEvent(...)` (membuat agenda).

## Adegan

Waktu perkiraan (dihitung dari jumlah kata); waktu final dari `vo.json`. Angka ditulis sebagai kata di narasi, subtitle menggabungkannya jadi digit (`subWords`). Judul layar = teks polos di atas bayangan lembut (`StepTitle`), **bukan** lencana.

| Waktu | Kunci | Narasi (Achird) | Judul di layar | Visual (portrait) |
|---|---|---|---|---|
| 0:00 | `h1` | Seratus jadwal kelas masuk ke Google Calendar. Cuma satu klik. | **100 agenda, 1 klik** | Detik 0: Calendar tampilan bulan Januari 2027, tiap hari kerja ada satu agenda "Kelas …" (hasil akhir); kamera pelan mundur ke bulan Februari; Lottie centang kecil (satu aksen) |
| 0:05 | `s1` | Awalnya jadwalnya cuma tabel di Sheets. Judul, tanggal, jam, lokasi. Nyalin satu-satu ke kalender? Seratus kali? Ngga usah. | **Jadwal masih di tabel** | Tab `Jadwal` Sheets, gulir cepat baris 2 sampai 101 (sorot kolom A:E), angka **100 baris** muncul di sudut; sorot kosong di kolom F |
| 0:15 | `s2` | Satu tips dulu: bikin kalender baru, namanya Kelas Sheets. Kalo ada yang salah, tinggal hapus kalendernya. | **Kalender khusus** | Calendar: *Other calendars → Create new calendar*, nama `Kelas Sheets` (satu sorot nama kalender di bilah kiri) |
| 0:23 | `s3` | Buka Extensions, Apps Script. Kodenya cuma dua fungsi. Satu bikin menu Jadwal, satu bikin agendanya. | **Extensions → Apps Script** | Kembali ke Sheets: `sheet.menu {Extensions, Apps Script}` → editor; `script.reveal` kode (dua fungsi), `script.mark` menu lalu `createEvent`; kamera mengikuti baris (`BLOK` per fungsi) |
| 0:31 | `s4` | Dua hal penting. Jamnya ditulis lengkap sama zona waktunya, biar agenda ngga geser. Dan baris yang udah Sudah dibuat, dilewatin. | **Zona waktu + lewati yang sudah ada** | `script.mark` `var z = ':00+07:00'` (chip *WIB*), lalu `continue` (chip *dilewati*); judul bawah supaya baris kode tidak tertutup |
| 0:41 | `s5` | Simpan, balik ke Sheets, klik menu Jadwal, Buat agenda. Pertama kali, Google minta izin ke kalendermu. Allow. | **Menu Jadwal → Buat agenda** | Sheets: menu **Jadwal** muncul di bilah menu; klik *Buat agenda*; `script.auth` *Review permissions → Allow* (satu dialog) |
| 0:52 | `s6` | Tunggu sebentar. Seratus agenda dibuat. | **100 agenda dibuat** | Dialog `sheet.dialog` "100 agenda dibuat"; kolom F terisi *Sudah dibuat* (isi cepat, tanda *dipercepat* di sudut) |
| 0:56 | `s7` | Buka Calendar. Semuanya udah masuk. Cek satu: Kelas Pivot Table, Jumat lima belas Januari, jam tujuh malam. Persis kayak di tabel. | **Cocok dengan tabel** | Calendar bulan Januari, klik agenda 15 Jan → kartu detail (judul, 19.00–20.30, Zoom); `sheet.mark` baris 11 di inset kecil sebagai pembanding |
| 1:08 | `s8` | Klik menunya lagi? Nol agenda baru. Statusnya yang nahan. | **Klik lagi: 0 agenda baru** | Sheets: menu Jadwal → dialog "0 agenda dibuat"; kolom F penuh; kalender tetap 100 |
| 1:13 | `c1` | Jadwal kamu masih di tabel yang mana? Tulis di komentar. Kalo jadwalnya berubah, geser agenda yang udah ada, ada di video berikutnya. | **Jadwalmu di mana?** | Kartu pertanyaan (hero) + Lottie lonceng; teaser G6 satu baris |

Hitungan kata narasi (angka sebagai kata): h1 10, s1 18, s2 16, s3 15, s4 20, s5 17, s6 5, s7 21, s8 9, c1 22 = **153 kata**. Pada ±2,3 kata/dtk (laju Achird di StokGudang) itu ±67 dtk narasi, ditambah jeda (klik, izin, isi kolom, kartu) ±17 dtk = **±1:25**. Waktu di kolom pertama sudah disesuaikan ke angka ini dan akan bergeser ±10% setelah TTS; ukur ulang dari `vo.json`.

**Versi pangkas ±1:05** (bila terasa panjang): (1) buang `s2` (tip kalender khusus, 16 kata), (2) `s4` hanya zona waktu, (3) `c1` tanpa teaser G6. Hasil ±119 kata.

## Layar dan kamera (portrait)

- Zona aman: konten y 300–1400, judul atas 236 atau bawah 1150, subtitle y≈1496. Kamera memakai `safeP: ZONE_P[pos]`, `zminP: 1.9`.
- Judul **bawah** untuk: baris kode (`s3`, `s4`), bilah menu (`s5`). Judul **atas** untuk: tabel penuh (`s1`), kalender penuh (`h1`, `s7`).
- Kode di layar portrait: ≤ 46 karakter, zoom hingga baris terbaca; `s3` memakai dua bidikan (onOpen, lalu buatAgenda).
- Kalender bulan: tiap sel hari ±180 px lebar di zoom 1,9; judul agenda dipotong `…` agar tetap satu baris. Bidikan tunggal pada agenda 15 Januari lewat target `calendar:event:11`.

## Riset dan cek fakta

- `CalendarApp.getCalendarsByName(nama)` mengembalikan daftar kalender; `createEvent(title, startTime, endTime, options)` menerima `options` dengan `location` dan `description`. Menu kustom harus dibuat di dalam `onOpen()` pada skrip yang **terikat** ke Sheet ([panduan menu](https://developers.google.com/apps-script/guides/menus), [contoh Sheets ke Calendar](https://www.freecodecamp.org/news/google-sheets-automatically-post-events-to-google-calendar-with-apps-script/), [sampel Google](https://developers.google.com/apps-script/samples/automations/calendar-timesheet)).
- **Belum diperiksa di akun asli (wajib sebelum render, pola `naskah/uji-akun-google.gs`):**
  1. Waktu eksekusi untuk 100 `createEvent` + 100 `setValue` (batas satu eksekusi dan kuota pembuatan agenda per hari berbeda untuk akun biasa dan Workspace; cek halaman *Quotas for Google Services*). Bila lambat, tulis status sekali lewat `setValues` setelah perulangan. Layar memberi tanda *dipercepat*.
  2. Tampilan **Google Calendar web terbaru** (bilah kiri *Other calendars*, kartu detail agenda) dan teks dialog izin/layar *Google hasn't verified this app* untuk akun tanpa verifikasi. Pencarian web tidak menemukan acuan tampilan Calendar 2026, jadi bentuk layar di-*screenshot* dari akun uji sebelum membuat komponen.
  3. Apakah `new Date('2027-01-15T19:00:00+07:00')` dibaca benar di proyek yang zona waktunya Asia/Jakarta (tiruan Node sudah benar: 12.00 UTC).
- Tidak ada klaim "anti-dobel 100%": status hanya mencegah dobel **dari menu ini**; menghapus agenda di Calendar tidak mengosongkan kolom Status. Narasi `s8` hanya menyebut klik ulang, tidak menyebut perubahan jadwal (itu G6).
- Semua data fiktif.

## Kebutuhan produksi (bila naskah disetujui)

- **App baru `src/apps/calendar/`** (tidak ada Calendar di `src/apps`): `Calendar.tsx` (tampilan bulan, bilah kiri daftar kalender, kartu detail), `state.ts` (kejadian `calendar.add {n, from}`, `calendar.open {id}`, `calendar.view`), `layout.ts`, penyelesai target di `resolve.ts` (`calendar:event:<n>`, `calendar:sidebar`), tambah `'calendar'` ke `AppType` dan `registry.tsx`. Pola: `src/apps/gmail/`.
- Logo `public/logos/calendar.svg` + baris sumber di `ASSETS.md` (merek dagang). Ikon tab Chrome dan Lottie centang/lonceng dari berkas yang ada.
- `src/episodes/kalender/{data,code,script}.ts`, `voice.json`, `vo.json`; daftarkan `{slug: 'Kalender', ep}` di `src/episodes/index.ts`. Template: **Rapor** (menu kustom), **Senin** (run, izin), **StokP1/StokP2** (aturan Reels terbaru).
- Kejadian Sheets yang dipakai ulang: `SheetCfg.customMenu` + `sheet.menu`, `sheet.dialog`, `sheet.set`/`sheet.fill` (kolom F), `sheet.mark`, `sheet.scroll`. Kejadian Script: `script.reveal`, `script.mark`, `script.scroll`, `script.auth`, `script.toast`.
- `scripts/tts.mjs`: **jalur ffmpeg masih hardcode Windows**; samakan dengan `render.mjs` (Linux bila bukan win32). Pasang `GEMINI_LIVE_MODEL=gemini-4-live` (atau ubah default), suara Achird. Kunci tetap di `.env.local`, tidak ditulis ke berkas lain.
- Uji: `test/kalender.test.ts` (data), `test/kalender-mock.test.ts` (kode lewat `node:vm`), `test/layout.test.ts` (portrait, `layoutCheck`/`frameCheck`), `test/geometry.test.ts`.
- Render: `node scripts/render.mjs Kalender 9x16`; gambar diam dulu: `node scripts/stills.mjs Kalender-9x16 12,30 --scale 0.5`. Reels ±1:15 cukup satu potongan.

## Catatan suara (Achird, `gemini-4-live`)

- `phases`: `hook` (cepat, yakin), `masalah` (agak mengeluh pada "Seratus kali? Ngga usah."), `kode` (tenang, jelas, jeda kecil sebelum nama fungsi), `hasil` (naik pada "Seratus agenda dibuat"), `cta` (ramah).
- Kata Inggris/teknis dibaca apa adanya: *Calendar*, *Apps Script*, *Extensions*, *Allow*. Nama kalender "Kelas Sheets" dibaca "kelas sheets".
- Ukur dengan `scripts/voice-metrics.py`, ulang adegan yang nadanya menyimpang. Jangan mengaku "ekspresif" tanpa telinga manusia.
- Musik: milik user, tidak ikut Git; render cloud tanpa musik.

## Caption Instagram

Seratus jadwal di tabel, kamu masukin ke Google Calendar satu-satu? 😅

Cukup satu klik. Di video ini aku tunjukin cara bikin menu "Jadwal" di Google Sheets lewat Apps Script, lalu seratus agenda langsung masuk ke kalender. Ada satu trik biar agendanya ngga dobel kalo menunya kepencet dua kali.

Simpan buat nanti, dan bagikan ke temen yang masih nyalin jadwal manual 🙌

Jadwalmu masih di tabel yang mana? Tulis di komentar!

#GoogleSheets #AppsScript #GoogleCalendar #BelajarSpreadsheet #TipsProduktif

## Yang perlu diputuskan saat review

1. **Durasi:** naskah penuh ±1:25; mau dipangkas ke ±1:05 (tanpa tip kalender khusus dan teaser G6) atau dipertahankan?
2. **Kalender khusus `Kelas Sheets`** (lebih aman, tapi menambah ±8 detik) atau langsung kalender utama (lebih singkat, tapi susah dibersihkan)?
3. **App Calendar baru** dibuat dari nol (±1 sesi kerja) atau memakai kartu notifikasi macOS sebagai hasil (lebih cepat, tapi kurang meyakinkan untuk "100 agenda masuk")?
4. Bila G6 (geser agenda) direncanakan, **kolom ID agenda** ditambahkan di G6, bukan G5 (G5 cukup kolom Status).

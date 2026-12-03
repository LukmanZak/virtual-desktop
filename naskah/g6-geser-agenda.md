# Naskah Reels G6: "Jadwal berubah? Geser agenda yang sudah ada"

Status: **draf 1, belum ada kode episode, suara, atau render** (3 Des 2026). Reels kedua jalur **G. Jalur lanjutan Spreadsheet dan alat lain**, lanjutan G5 ([g5-sheets-ke-calendar.md](g5-sheets-ke-calendar.md)). Data dan kalender uji **dipakai ulang dari G5** (atas persetujuan user). Episode usulan: `KalenderGeser` (`src/episodes/kalendergeser/`), portrait saja.

| | |
|---|---|
| Format | **9:16 portrait** saja (`formats: ['9x16']`), `layoutCheck` dan `frameCheck`, judul layar Label pastel atas/bawah, tanpa lencana bernomor |
| Durasi | **±1:19** (140 kata narasi ≈ 61 dtk pada ±2,3 kata/dtk laju Achird, ditambah jeda ±20 dtk). Di bawah batas Reels 1:30 |
| Suara | **Achird**, model **`gemini-4-live`** (ada di akun, dicek 3 Des 2026). Santai ("ngga", "kalo") |
| Meme | Tidak ada |
| Kasus | Komunitas **Kelas Sheets**: tiga kelas pindah jam, tabel diubah, agenda yang sudah ada **bergeser** (tidak membuat agenda baru), lalu dibuat otomatis lewat trigger saat sheet diedit |
| Aplikasi di layar | Chrome: Google Sheets (tab `Jadwal`), Apps Script (editor dan halaman Triggers), Google Calendar (kalender `Kelas Sheets`) |
| Struktur | Hook hasil akhir → situasi → ID agenda → ubah jam → kode → klik menu → bukti di Calendar → otomatis → dua catatan → CTA |

**Ide besar:** agenda yang sudah dibuat **jangan dibuat ulang**; simpan **ID agenda** di tabel, lalu cari agenda itu lagi dan ubah jamnya. Hasilnya jumlah agenda tetap seratus. Satu langkah tambahan membuatnya otomatis: trigger saat sheet diedit. Menjawab pertanyaan user ("kalo ubah spreadsheet otomatis ubah kalender juga?"): bisa, satu arah **Sheets → Calendar**.

## Data di layar

Sama dengan G5 (`src/episodes/kalender/data.ts`, diimpor, tidak disalin): tab `Jadwal`, **100 baris** (baris 2–101), Senin 4 Januari 2027 sampai Jumat 21 Mei 2027, kolom A Judul, B Tanggal, C Mulai, D Selesai, E Lokasi, F Status. **Tambahan G6: kolom G `ID agenda`** (diisi G5 lewat `createEvent(...).getId()`; di video diisi data tiruan berbentuk `abc123…@google.com`, dipotong `…`). Saat G6 mulai, semua baris **sudah** `Sudah dibuat` dan kalender sudah berisi 100 agenda.

| Perubahan | Baris | Dari | Jadi |
|---|---|---|---|
| Tiga kelas pindah jam (menu) | 11 Pivot Table (Jum 15 Jan), 12 Grafik (Sen 18 Jan), 13 Dashboard (Sel 19 Jan, Ruang Melati) | 19.00–20.30 | **20.00–21.30** |
| Satu kelas (trigger otomatis) | 14 Tanggal dan Waktu (Rab 20 Jan, Zoom) | 19.00–20.30 | **20.00–21.30** |

Diuji di `test/kalendergeser.test.ts`: 100 baris, ID unik, tiga baris berubah → `perbarui` melaporkan 3, dijalankan lagi → 0, jumlah agenda tetap 100, trigger menggeser tepat satu agenda.

## Draf kode (akan diuji dengan tiruan Node `test/kalendergeser-mock.test.ts`)

Setiap baris ≤ 46 karakter. Draf sudah dijalankan di Node dengan tiruan `SpreadsheetApp`/`CalendarApp`/`ScriptApp`: `perbarui()` awal **0**, setelah tiga baris diubah **3**, diulang **0**, `saatDiedit` pada baris 14 menggeser tepat satu agenda, jumlah agenda tetap 100. Ini menguji alurnya, **bukan** API Google yang asli.

```js
function onOpen() {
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
```

Bagian yang disorot kamera kode: `cal.getEventById(r[6])` (ambil lewat ID), `if (ev.getStartTime()... ) return 0;` (lewati yang sama), `ev.setTime(mulai, selesai)` (geser), dan di bagian trigger `.onEdit()`.

## Adegan

Waktu perkiraan (kata ÷ 2,3 + jeda); waktu final dari `vo.json`. Angka ditulis sebagai kata di narasi, subtitle menggabungkannya jadi digit. Judul layar = teks polos di atas bayangan lembut, **bukan** lencana.

| Waktu | Kunci | Narasi (Achird) | Judul di layar | Visual (portrait) |
|---|---|---|---|---|
| 0:00 | `h1` | Jadwal berubah? Agendanya geser sendiri, ngga dobel. | **Jadwal berubah, agenda ikut** | Detik 0: Calendar bulan Januari 2027, agenda **Kelas Pivot Table** Jumat 15 Jan bergeser dari 19.00 ke 20.00 (animasi geser satu kali), chip *tetap 100 agenda*; Lottie centang kecil (satu aksen) |
| 0:04 | `s1` | Kemarin seratus agenda udah masuk kalender. Sekarang tiga kelas, mulai Jumat lima belas Januari, pindah jadi jam delapan malam. | **3 kelas pindah jam** | Tab `Jadwal` Sheets (kolom A:G), baris 11–13 disorot (`sheet.mark`), chip *19.00 → 20.00*; kolom F semua *Sudah dibuat* |
| 0:14 | `s2` | Triknya, tiap agenda disimpan ID-nya di kolom G. ID itu kayak KTP-nya agenda, jadi kodenya bisa nemuin agenda yang sama. | **ID agenda di kolom G** | Kamera ke kolom G (ID panjang dipotong `…`), `sheet.mark` kolom G, chip *KTP agenda*; dua ID disorot bergantian |
| 0:24 | `s3` | Ubah jam di tabel. Tiga baris, dari jam tujuh jadi jam delapan. | **Ubah jam di tabel** | Baris 11: C `19:00` → `20:00` dan D `20:30` → `21:30` diketik, lalu baris 12 dan 13 disalin (`sheet.type`, `sheet.fill`); sel yang berubah berkedip |
| 0:31 | `s4` | Kodenya ngambil agenda lewat ID, terus bandingin jamnya. Kalo beda, setTime. Bukan bikin baru, makanya ngga dobel. | **Ambil lewat ID, bukan bikin baru** | Editor Apps Script: `script.reveal` fungsi `geser`, `script.mark` `getEventById`, lalu `if (...) return 0`, lalu `setTime`; judul bawah supaya baris kode tidak tertutup |
| 0:40 | `s5` | Klik menu Jadwal, Perbarui agenda. Tiga agenda diperbarui. | **Jadwal → Perbarui agenda** | Sheets: menu **Jadwal** → *Perbarui agenda* (izin sudah ada dari G5); `sheet.dialog` "3 agenda diperbarui" |
| 0:47 | `s6` | Buka Calendar. Agenda Jumat itu pindah ke jam delapan malam, dan jumlahnya tetap seratus. | **Pindah, bukan dobel** | Calendar: agenda 15 Jan dibuka, kartu detail *20.00–21.30*, `Zoom`; bilah kiri chip *100 agenda* tidak berubah; inset kecil baris 11 di Sheets |
| 0:55 | `s7` | Mau otomatis? Pasang trigger saat sheet diedit. Ubah satu jam di tabel, agendanya geser sendiri. | **Otomatis saat diedit** | Apps Script halaman *Triggers* (`script.view`, `script.trigger {fn:saatDiedit, desc:From spreadsheet - On edit}`); kembali ke Sheets, baris 14 diubah 19.00 → 20.00; Calendar: agenda 20 Jan bergeser sendiri |
| 1:04 | `s8` | Catatan, trigger cuma jalan buat edit manual. Dan agenda yang kamu hapus di kalender ngga muncul lagi sendiri. | **Dua catatan** | Dua kartu pastel bertumpuk (*edit manual saja* · *agenda terhapus tidak kembali*); kamera diam di tabel |
| 1:14 | `c1` | Jadwal apa di tabelmu yang sering berubah? Tulis di komentar. | **Jadwal apa yang sering berubah?** | Kartu pertanyaan (hero) + Lottie lonceng |

Hitungan kata narasi: 7 + 19 + 20 + 12 + 17 + 8 + 14 + 15 + 18 + 10 = **140 kata**. Bila terasa panjang setelah TTS, pangkas berurutan: (1) `s8` jadi satu catatan, (2) `s2` satu kalimat.

## Layar dan kamera (portrait)

- Zona aman: konten y 300–1400, judul atas 236 atau bawah 1150, subtitle y≈1496. Kamera `safeP: ZONE_P[pos]`, `zminP: 1.9`.
- Judul **bawah** untuk: baris kode (`s4`), bilah menu (`s5`), halaman Triggers (`s7`). Judul **atas** untuk: tabel (`s1`–`s3`), kalender (`h1`, `s6`).
- Portrait melihat irisan ±607 px dunia: bidik kolom C:D saat jam diubah (`s3`) dan kolom G sendiri (`s2`), bukan seluruh baris.
- `s7` memakai dua bidikan (Triggers lalu Calendar); Calendar harus menampilkan agenda 20 Januari bergeser **tanpa** kartu detail yang menutupi, sorot lewat `calendar:event:<n>`.

## Riset dan cek fakta

- Draf memakai `getEventById(iCalId)` pada **objek kalender** (`getCalendarsByName(...)[0]`), serta `CalendarEvent.setTime(startTime, endTime)`, `setLocation`, `setTitle`, `getId()`, `getStartTime()`. **Dari ingatan, belum dicek ke dokumentasi** (nama metode dan perilaku bila ID tidak ditemukan): [CalendarApp](https://developers.google.com/apps-script/reference/calendar/calendar-app), [CalendarEvent](https://developers.google.com/apps-script/reference/calendar/calendar-event).
- Trigger yang dipasang (`ScriptApp.newTrigger(...).forSpreadsheet(...).onEdit().create()`) diperlukan untuk memakai `CalendarApp`; fungsi `onEdit` sederhana tidak boleh memanggil layanan yang butuh izin. Objek peristiwa `e.range` menunjuk sel yang diedit. Dicek di dokumentasi *Triggers* sebelum render.
- **Belum diperiksa di akun asli (wajib sebelum render, pola `naskah/uji-akun-google.gs`):**
  1. Format ID dari `createEvent(...).getId()` (berakhir `@google.com`) dan bahwa `getEventById` menemukannya di kalender yang sama.
  2. Waktu eksekusi `perbarui()` untuk 100 baris (hanya 3 yang berubah, tapi 100 `getEventById` tetap dipanggil); bila lambat, bandingkan lewat satu `getEvents(rentang)` lebih dulu.
  3. Teks halaman *Triggers*/pilihan *From spreadsheet, On edit* di tampilan terbaru, dan dialog izin tambahan bila ada.
  4. Perilaku bila agenda dihapus di Calendar: `getEventById` mengembalikan `null`; kode melewatinya (return 0) dan agenda **tidak** dibuat ulang otomatis. Narasi `s8` sudah menyebutnya.
- Tidak ada klaim "sinkron dua arah": mengubah agenda langsung di Calendar tidak mengubah tabel.
- Semua data fiktif.

## Kebutuhan produksi (bila naskah disetujui)

- Bergantung pada **app `calendar` dari G5** (`src/apps/calendar/`, kejadian `calendar.add`); G6 menambah kejadian **`calendar.move {n, to}`** (animasi agenda bergeser dalam sel/kolom jam) dan target `calendar:event:<n>`.
- Apps Script: halaman Triggers sudah ada (`script.view`, `script.trigger`); tambah jenis deskripsi *From spreadsheet - On edit*. `script.reveal/mark/scroll`, `sheet.menu` (menu kustom `Jadwal`), `sheet.dialog`, `sheet.type`, `sheet.fill`, `sheet.mark` dipakai ulang.
- `src/episodes/kalendergeser/{script,code}.ts`, `voice.json`, `vo.json`; data diimpor dari `src/episodes/kalender/data.ts` + kolom ID. Daftarkan `{slug: 'KalenderGeser', ep}`. Template: Senin (run, trigger), Rapor (menu kustom), StokP1/StokP2 (aturan Reels terbaru).
- `scripts/tts.mjs` memakai jalur ffmpeg Windows; samakan dengan `render.mjs` untuk Linux. Model `gemini-4-live` lewat `GEMINI_LIVE_MODEL`. Kunci hanya di `.env.local`.
- Uji: `test/kalendergeser.test.ts`, `test/kalendergeser-mock.test.ts`, `layout`, `geometry`. Render: `node scripts/render.mjs KalenderGeser 9x16`; gambar diam dulu `node scripts/stills.mjs KalenderGeser-9x16 12,30 --scale 0.5`.

## Catatan suara (Achird, `gemini-4-live`)

- `phases`: `hook` (cepat, yakin), `situasi` (santai), `kode` (tenang, jelas; "setTime" dibaca "set time"), `hasil` (naik pada "Pindah, bukan dobel"), `otomatis` (antusias ringan), `catatan` (datar, jelas), `cta` (ramah).
- Istilah Inggris dibaca apa adanya: *Calendar*, *trigger*, *ID*. Ukur dengan `scripts/voice-metrics.py`; jangan mengaku "ekspresif" tanpa telinga manusia.
- Musik: milik user, tidak ikut Git.

## Caption Instagram

Jadwal berubah, dan kamu harus ngubah seratus agenda satu-satu di kalender? 😮‍💨

Di video ini aku tunjukin cara bikin agenda di Google Calendar *ikut bergeser* waktu jadwal di Google Sheets diubah. Bukan bikin agenda baru, jadi jumlahnya tetap sama dan ngga dobel. Bonusnya: bisa otomatis tiap kamu edit tabel.

Simpan biar ngga lupa, dan kirim ke temen yang sering ngatur jadwal 🙌

Jadwal apa di tabelmu yang sering berubah? Tulis di komentar!

#GoogleSheets #AppsScript #GoogleCalendar #BelajarSpreadsheet #TipsProduktif

## Yang perlu diputuskan saat review

1. **Otomatis (`s7`/`s8`)** dipertahankan di G6 atau dipisah jadi Reels sendiri (G6 hanya lewat menu, ±1:00)?
2. G5 sudah user bahas lebih dulu: perlu **kolom ID** ditambahkan ke kode G5 (`getId()` disimpan di kolom G) supaya G6 nyambung. Nama file G5 saya buat dengan data yang sama; sesuaikan bila versi G5 user berbeda.
3. Sinkron **dua arah** (ubah di Calendar, tabel ikut) sengaja tidak dibahas; mau dibuat Reels lanjutan?

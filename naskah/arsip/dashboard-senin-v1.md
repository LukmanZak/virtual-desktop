# Naskah Reels: "Dashboard terkirim otomatis tiap Senin" (Apps Script)

Status: **draf 1 untuk direview** (25 Nov 2026). Belum ada produksi (belum ada TTS, kode episode, atau render). Lanjutan seri dari "Dashboard untuk tim konten" (CTA video itu menjanjikan episode ini).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), pembuka tipografi kinetik + subtitle per ucapan, seperti episode Dashboard |
| Durasi | ±1:02 (135 kata; 52–68 dtk pada 2,0–2,6 kata/dtk) |
| Suara | **Achird**, bahasa Indonesia (belum pernah didengar; lihat catatan suara) |
| Tim dan data | Tim Konten "Kopi Senja" dan dashboard yang sama (data fiktif) |
| Aplikasi di layar | Chrome dengan tiga tab: Google Sheets (dashboard, dipakai ulang), Apps Script, dan **Gmail (app baru)** |
| Struktur | Hook → Tunda → Langkah 1–2 → Rehook → Langkah 3 → Izin → Catatan batas → Jawaban → CTA |

**Ide besar:** dashboard yang rapi tidak berguna kalau tidak ada yang membukanya. Biarkan dashboard yang datang ke tim: tiap Senin pagi, ringkasan (tiga angka + satu grafik) masuk ke inbox. Tiga langkah yang bisa **didemokan langsung**: (1) ambil angka dan gambar grafik dari sheet Dashboard, (2) kirim lewat satu fungsi Apps Script, (3) pasang jadwal mingguan. Ditambah satu jebakan nyata yang sering terlewat: **izin akses harus diberikan lebih dulu**, karena jadwal tidak bisa meminta izin sendiri.

**Keputusan saya (bisa dikoreksi):** isi email berupa angka + gambar grafik di badan email, bukan lampiran PDF. Alasannya: mengekspor satu tab sebagai PDF memerlukan trik tambahan (URL ekspor + token), dan ekspor seluruh spreadsheet ikut membawa tab Data yang panjang. Gambar grafik lewat `getAs('image/png')` jauh lebih singkat untuk ditunjukkan di layar.

## Adegan

Waktu perkiraan (2,3 kata/dtk + jeda kecil). Teks layar memakai gaya yang sama dengan episode Dashboard (kartu pastel, judul langkah polos, subtitle kapsul).

| # | Waktu | Tahap | Suara (VO) | Teks layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:06 | HOOK | Senin pagi, dashboard sudah ada di inbox timmu. Dan tidak ada yang mengirimnya. | Tipografi kinetik besar: **SENIN PAGI,** / **DASHBOARD SUDAH DI INBOX.** (penanda pastel pada "inbox") | Pembuka kinetik penuh layar, lalu terbuka ke Gmail: kotak masuk hari Senin, satu email baru "Dashboard konten minggu 12" muncul di paling atas dengan huruf tebal (belum dibaca). |
| 2 | 0:06–0:11 | TUNDA | Bukan sulap. Ini cuma Apps Script, dan caranya tiga langkah saja. | kartu **Apps Script · 3 langkah** | Pindah tab ke editor Apps Script dengan proyek kosong. |
| 3 | 0:11–0:18 | LANGKAH 1 | Satu: ambil angkanya dari dashboard. Jangkauan, interaksi, tingkat interaksi, plus grafik tren, disusun jadi isi email. | judul langkah **Ambil angka + grafik** | Sheets Dashboard: sel angka (Q5:Q7) dan grafik tren disorot satu per satu; di editor muncul baris `getRange(...).getDisplayValue()` dan `getCharts()` yang membaca persis sel dan grafik itu. |
| 4 | 0:18–0:27 | LANGKAH 2 | Dua: kirim lewat satu fungsi, kirim dashboard. Isinya ringkas: tiga angka dan satu grafik. Coba kirim ke dirimu sendiri dulu. | judul langkah **Kirim lewat satu fungsi** | Editor menampilkan `kirimDashboard()` dengan `MailApp.sendEmail({...})`; tombol Run ditekan, Execution log "Execution completed"; di Gmail email uji masuk, dibuka: tiga angka pastel (▲▲▼) dan grafik garis di badan email. |
| 5 | 0:27–0:30 | REHOOK | Tapi ini masih harus ditekan manual. | **MASIH MANUAL?** (judul, goyang kamera ringan) | Kursor melayang di tombol Run, lalu potong cepat ke editor. |
| 6 | 0:30–0:36 | LANGKAH 3 | Tiga: pasang jadwal. Tiap Senin, sekitar jam delapan pagi. Cukup sekali, sesudahnya jalan sendiri. | judul langkah **Pasang jadwal** | Fungsi `pasangJadwal()` dengan `ScriptApp.newTrigger(...).timeBased().onWeekDay(...).atHour(8)` dijalankan sekali; panel Triggers (ikon jam) memperlihatkan satu pemicu berjadwal mingguan. |
| 7 | 0:36–0:45 | IZIN | Satu hal yang sering terlewat: jalankan fungsinya sekali secara manual untuk memberi izin. Jadwal tidak bisa meminta izin sendiri. | kartu **Izin dulu, baru jadwal** | Dialog izin akses saat menjalankan pertama kali, "Allow" diklik; Execution log selesai tanpa galat. |
| 8 | 0:45–0:51 | CATATAN | Satu catatan: akun Gmail biasa dibatasi seratus penerima per hari. Cukup untuk satu tim. | kartu **Gmail biasa: 100 penerima/hari** | Kartu info kecil di atas editor; kursor menunjuk baris `PENERIMA` (satu alamat tim, fiktif). |
| 9 | 0:51–0:57 | JAWABAN | Dashboard terbaik bukan yang paling sering dibuka. Tapi yang sampai ke orang yang butuh. | **YANG SAMPAI KE ORANG YANG BUTUH** | Gmail: email dibuka penuh, kamera pelan menyusuri tiga angka dan grafik; jam menunjuk "Sen 08.12" (contoh). |
| 10 | 0:57–1:01 | CTA | Follow untuk tips Sheets dan Apps Script berikutnya. | **Follow** · sub: Sheets + Apps Script | Layar penutup krem terang seperti episode Dashboard. |

Jika melewati ±1:08 setelah TTS: buang adegan 8 (Catatan) lebih dulu, lalu adegan 5 (Rehook). Jika terlalu pendek: tambahkan satu kalimat tentang menguji kirim ke diri sendiri di adegan 4.

## Cek fakta

Dicek ke dokumentasi resmi Google (25 Nov 2026) lewat pencarian; **tidak diuji di akun Anda**. Prinsip desain adalah pendapat.

| Klaim di naskah | Status | Catatan |
|---|---|---|
| Jadwal mingguan lewat kode: `ScriptApp.newTrigger('kirimDashboard').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create()` | ✅ / 🟡 | Rangkaian yang sama dipakai pada [contoh resmi Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable) (Senin jam 9). Referensi [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder) menyebut `everyDays(n)` diperlukan bersama `atHour()`, padahal contoh Senin tidak memakainya. **Uji** apakah perlu `.everyWeeks(1)`. |
| "Sekitar jam delapan" (bukan jam 8 tepat) | ✅ | Pemicu waktu berjalan di dalam jam yang dipilih (antara 8 dan 9), bukan tepat pada menitnya ([catatan rilis](https://developers.google.com/apps-script/release-notes)). Karena itu naskah memakai kata "sekitar". |
| Email berisi gambar grafik di badan email | ✅ / 🟡 | `MailApp.sendEmail` menerima `htmlBody` dan `inlineImages` (referensi gambar `cid:`), [dokumentasi MailApp](https://developers.google.com/apps-script/reference/mail/mail-app). `EmbeddedChart.getAs('image/png')` ada di [dokumentasi](https://developers.google.com/apps-script/reference/spreadsheet/embedded-chart), tetapi **saya tidak menemukan contoh resmi yang memakainya pada grafik di sheet**; uji, termasuk apakah kartu skor ikut menjadi gambar dan urutan `getCharts()`. |
| Jadwal tidak bisa meminta izin; jalankan fungsi sekali secara manual dulu | ✅ | Pemicu berjalan di latar belakang dan tidak bisa meminta izin yang belum diberikan, sehingga gagal dengan galat otorisasi; solusinya menjalankan fungsi manual dari editor ([Authorization](https://developers.google.com/apps-script/guides/services/authorization), [Installable Triggers](https://developers.google.com/apps-script/guides/triggers/installable)). |
| Pemicu berjalan atas nama pembuatnya | ✅ | "Installable triggers always run under the account of the person who created them." Email dikirim dari akun itu. |
| Batas 100 penerima per hari untuk akun Gmail biasa | ✅ / 🟡 | Halaman [Quotas](https://developers.google.com/apps-script/guides/services/quotas): 100/hari konsumen, 1.500/hari Workspace, 50 per pesan. Beberapa angka bertanda bintang di halaman itu; baca versi lengkapnya sebelum menyebut angka lain. |
| Tampilan Gmail, panel Triggers, dan dialog izin | 🟡 | Dibuat ulang dengan kode. Tulisan di panel Triggers dan dialog izin akan dicocokkan dengan tampilan asli di akun Anda sebelum final; sementara memakai teks sederhana yang paling aman. |
| "Dashboard terbaik bukan yang paling sering dibuka…" | Pendapat | Pandangan desain, bukan klaim fakta. |

## Kebutuhan produksi (bila naskah disetujui)

- **App baru: Gmail** (kotak masuk dengan email tak terbaca, tampilan email HTML dengan angka pastel + gambar grafik, jam "Sen 08.12"). Logo resmi Gmail diambil dari Wikimedia Commons seperti logo lain (merek dagang; dicatat di `ASSETS.md`).
- **Apps Script**: kode baru (`kirimDashboard`, `pasangJadwal`) di `episodes/senin/code.ts`, panel **Triggers**, dialog izin akses, log eksekusi. Sebagian besar editor, penyorot sintaks, dan log sudah ada.
- **Sheets Dashboard**: dipakai ulang dari episode Dashboard (data dan konfigurasi yang sama), tanpa data baru.
- **Uji**: tiruan `MailApp`, `ScriptApp`, `SpreadsheetApp` di Node (seperti uji rapor) untuk memastikan isi email berisi angka yang sama dengan sel dan jadwalnya menyebut Senin; **bukan** uji di akun Google.
- Perkiraan: app Gmail + Triggers (paling lama) + episode + uji + gambar diam + render, mengikuti pola episode Dashboard.

## Catatan suara (Achird)

- Bahasa Indonesia untuk Achird sudah dipakai di episode Dashboard, tetapi **belum didengar** oleh saya. Dengarkan video Dashboard dulu; jika logat atau tempo kurang pas, putuskan suara ini sebelum membuat episode lanjutan.
- Kata rawan salah baca: **Apps Script**, **inbox**, **kirim dashboard** (nama fungsi dibaca dua kata), **Gmail**, **Follow**. Tulis fonetik di naskah TTS bila perlu; tulisan layar tetap asli.

## Draf kode (akan diuji dengan tiruan Node; baris dibatasi ≤ 46 karakter saat produksi)

```javascript
const PENERIMA = 'tim@kopisenja.example'; // fiktif

function kirimDashboard() {
  const sh = SpreadsheetApp.getActive()
    .getSheetByName('Dashboard');
  const minggu = sh.getRange('C3').getValue();
  const jangkauan = sh.getRange('Q5').getDisplayValue();
  const interaksi = sh.getRange('Q6').getDisplayValue();
  const tingkat = sh.getRange('Q7').getDisplayValue();
  const grafik = sh.getCharts()[0].getAs('image/png');
  MailApp.sendEmail({
    to: PENERIMA,
    subject: 'Dashboard konten minggu ' + minggu,
    htmlBody: '<b>Jangkauan</b> ' + jangkauan + ' ... <img src="cid:grafik">',
    inlineImages: {grafik: grafik},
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

Senin pagi, dashboard sudah di inbox timmu, tanpa ada yang kirim manual. Tiga langkah Apps Script: ambil angka dan grafik, kirim lewat satu fungsi, pasang jadwal tiap Senin. Jangan lupa: jalankan sekali manual untuk memberi izin. Data di video fiktif. Follow untuk tips Sheets + Apps Script berikutnya.
#googlesheets #appsscript #dashboard #timkonten #otomatisasi

## Alternatif hook (pilih satu bila hook di atas kurang kuat)

- "Dashboard-nya sudah rapi. Tapi tiap Senin, siapa yang kirim?"
- "Satu fungsi, satu jadwal. Dashboard datang sendiri ke inbox."

## Yang perlu Anda putuskan saat review

1. **Isi email**: gambar grafik di badan email (usulan saya) atau lampiran PDF? PDF lebih "resmi" tetapi menambah satu adegan untuk trik ekspor.
2. **Adegan Catatan** (batas 100 penerima/hari): tetap ada, atau dibuang agar ±1:00?
3. **Satu alamat tim** sebagai penerima (usulan) atau beberapa penerima?
4. **Hook** "Senin pagi, dashboard sudah ada di inbox timmu" sudah cukup kuat, atau pakai salah satu alternatif?
5. **Jalur kode**: `getAs('image/png')` pada grafik sheet dan kebutuhan `everyWeeks(1)` baru bisa dipastikan lewat uji di akun Anda. Mau Anda coba dulu sebelum saya membuat videonya?

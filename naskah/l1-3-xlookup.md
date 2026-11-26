# Naskah Reels L1-3: "Berhenti pakai VLOOKUP"

Status: **disetujui, diproduksi** (26 Nov 2026). Episode `Xlookup` (`src/episodes/xlookup/`), portrait saja, suara Achird (9 adegan, kecocokan transkrip 96–100%), video ±98 dtk. Keputusan review dipakai bawaan: hook "anjlok lebih dari separuh", adegan "ke kiri" **dipertahankan**, INDEX + MATCH hanya di caption, CTA ke L1-4 Pivot. Belum ada musik (sama seperti L1-1 dan L1-2).

**Episode pertama dengan aturan tata letak baru** (lihat `CLAUDE.md`, `src/core/layout.ts`, `test/layout.test.ts`): judul layar berpindah atas/bawah mengikuti aksi supaya data yang ditunjuk tidak tertutup, dan empat aksen Lottie (kaca pembesar, panah ke kolom ke-2, peringatan #N/A, centang berhasil).

**Judul layar yang dipakai di video** (posisi dalam kurung): Ngga ada error / tapi salah (bawah) · Penjualan normal / omzet anjlok (atas) → Duitnya / ke mana? (bawah) · Latte / Rp11.000? (bawah) → Kolom ke-2 / sekarang HPP (bawah) · Bukan nomor / tapi nama kolom (bawah) → Tetap harga (atas) · Nama di kiri? (bawah) → Tetap / ketemu (atas) · Satu kode baru (atas) → Total ikut / rusak (bawah) · Satu #N/A / semua ikut error (atas) → Kalau ngga ketemu / kasih jawaban (bawah) · Total balik! (atas) → Menu bertambah (bawah) → Baris ikut / terisi sendiri (atas) → Tunjuk kolomnya / bukan nomornya (bawah) · Ribuan baris / 10 detik? → Follow / next: rekap kilat (atas).

**Beda dari rencana adegan di bawah:** sel Omzet hari ini ada di F1 (di atas tabel, supaya seluruh tabel muat di irisan portrait); nilai di video X = 11.451.000, versi HPP 4.373.000 (38%), akhir 11.739.000. Penanda "ke-1/ke-2" adalah sel catatan di baris 1 tab Menu. Di adegan jawaban hanya nama Cold Brew yang diketik; kode, HPP, dan harga langsung terisi supaya sempat.

Modul ketiga Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md), menyambung langsung CTA L1-2 ("Kode → nama, harga / isi sendiri?", kursor mengetik `LT01`). Reels terakhir sebelum **Long 1 "Sheet input anti-salah"** (L1-1 → L1-3).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | ±1:21 (176 kata; 68–88 dtk pada 2,0–2,6 kata/dtk; L1-2 dengan 180 kata jadi ±101 dtk, jadi siapkan pangkasan di bawah) |
| Suara | **Achird**, bahasa Indonesia santai, gaya `voice.json` sama dengan `DataRapi`/`Validasi` |
| Kasus | Sheet input penjualan harian Kopi Senja, satu hari (Senin 23 Nov 2026), tiga cabang. Harga diambil dari tab `Menu` pakai VLOOKUP. Pagi itu admin gudang **menyisipkan kolom HPP** di tab Menu. Tidak ada error, tetapi VLOOKUP diam-diam mengambil HPP, bukan harga, dan omzet anjlok lebih dari separuh |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook → Tanya/tunda → Bongkar (nomor kolom bergeser) → Bongkar (XLOOKUP, ambil ke kiri) → Rehook (kode baru, total error) → Bongkar (nilai bawaan bila tidak ketemu) → Jawaban → CTA |
| Beda dengan episode lain | L1-1 membahas **bentuk** tabel, L1-2 **isi sel** yang diketik. Episode ini membahas **isian otomatis** dari tabel lain. INDEX + MATCH tidak diucapkan (cukup di caption); disimpan untuk Long 1 |

**Ide besar:** VLOOKUP menunjuk kolom pakai **nomor**, jadi kalau ada kolom baru, nomornya menunjuk kolom yang salah tanpa protes. XLOOKUP menunjuk **kolomnya langsung**. Satu sel menjadi benang merah, yaitu **Omzet hari ini**:

**X → ±0,4X → X → #N/A → X → X + cold brew**

Alurnya mengalir tanpa nomor:
- omzet anjlok padahal penjualan normal → kolom ke-2 VLOOKUP sekarang HPP → XLOOKUP menunjuk kolom Harga langsung;
- bonus: nama ada di kiri kode, XLOOKUP tetap bisa mengambilnya;
- satu kode baru membuat total jadi #N/A → isi nilai bawaan bila tidak ketemu → tambahkan menu, baris terisi sendiri.

## Data di layar (sketsa, untuk direview)

Tab `Menu` (tabel bernama `Menu`). Urutan kolomnya **Nama | Kode | Harga** dan memang disengaja: nama ada di **kiri** kode, jadi bisa dipakai untuk adegan "ambil ke kiri".

```
Sebelum (kemarin)                 Sesudah (pagi ini, kolom HPP disisipkan)
Nama          Kode   Harga        Nama          Kode   HPP      Harga
Latte         LT01   28.000       Latte         LT01   11.000   28.000
Kopi Susu     KS01   25.000       Kopi Susu     KS01    9.500   25.000
Americano     AM01   22.000       Americano     AM01    7.000   22.000
Matcha Latte  MT01   30.000       Matcha Latte  MT01   12.500   30.000
Cokelat       CK01   26.000       Cokelat       CK01   10.000   26.000
                                  Cold Brew     CB01   12.000   32.000   ← ditambah di adegan 8
```

Tab `Input Harian` (tabel bernama `Harian`), ±15 baris (3 cabang × 5 produk) + 1 baris Cold Brew Bandung yang diketik di adegan 6:

```
Omzet hari ini   [ =SUM(Harian[Omzet]) ]

Cabang      Kode   Nama          Harga    Jumlah   Omzet
Bandung     LT01   Latte         28.000     41     =Harga×Jumlah
Bandung     KS01   Kopi Susu     25.000     36
...
Bandung     CB01   (adegan 6)
```

Rumus yang tampil:

| Saat | Kolom Harga | Kolom Nama |
|---|---|---|
| Awal (kemarin) | `=VLOOKUP(B3;Menu!B:C;2;FALSE)` | diketik manual |
| Setelah HPP disisipkan | sama, tetapi rentang otomatis melebar jadi `Menu!B:D`; indeks **2** sekarang menunjuk HPP | |
| Setelah adegan 4–5 | `=XLOOKUP(B3;Menu[Kode];Menu[Harga])` | `=XLOOKUP(B3;Menu[Kode];Menu[Nama])` |
| Setelah adegan 7 | `=XLOOKUP(B3;Menu[Kode];Menu[Harga];0)` | `=XLOOKUP(B3;Menu[Kode];Menu[Nama];"Belum di menu")` |

Angka yang muncul di layar (semua dihitung mesin rumus, bukan diketik; jumlah per baris ditentukan di `data.ts`):

| Saat | Omzet hari ini | Kenapa |
|---|---|---|
| Awal | **X** | VLOOKUP mengambil Harga |
| Setelah HPP disisipkan | **±0,4X** | Kolom ke-2 rentang `B:D` adalah HPP. HPP semua produk 32–42% dari harga, jadi apa pun jumlahnya rasionya selalu < 0,5 dan kalimat "lebih dari separuh" tetap jujur |
| Setelah XLOOKUP | **X** | Menunjuk `Menu[Harga]` langsung |
| Kode CB01 diketik | **#N/A** | CB01 belum ada di Menu; satu #N/A membuat SUM ikut #N/A |
| Nilai bawaan diisi | **X** | Harga CB01 = 0, Nama = "Belum di menu" |
| Cold Brew ditambah ke Menu | **X + 32.000 × jumlah CB01** | Baris CB01 terisi sendiri |

Angka asli ditulis satu kali di `src/episodes/<slug>/data.ts` dan dipakai video serta uji. Uji wajib: rasio omzet versi HPP terhadap X < 0,5.

## Adegan

Waktu perkiraan (2,2 kata/dtk + jeda kecil). Judul layar gaya **Label pastel** (`ttl` variant 1, top ±1150) dan **sengaja berbeda dari subtitle**. Tanpa judul langkah bernomor.

| # | Waktu | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:07 | HOOK | Ngga ada error. Ngga ada tanda merah. Tapi omzet hari ini... anjlok lebih dari separuh! | Ngga ada error / tapi salah | Langsung di tab `Input Harian` (tanpa layar pembuka). Kamera dekat ke sel **Omzet hari ini**, nilainya **X**. Pada "anjlok", angkanya bergulir turun ke **±0,4X** dan sel berdenyut merah muda. Tidak ada segitiga merah di mana pun. |
| 2 | 0:07–0:15 | TANYA / TUNDA | Padahal jualannya normal, kasirnya juga ngga salah input. Kemarin dicek, aman. Hari ini dibuka, anjlok. Duitnya ke mana? | Penjualan normal / omzet anjlok | Kamera menyapu kolom Jumlah (angka wajar, rata kanan, tanpa teks aneh: nyambung ke L1-2), lalu kembali ke sel total. Penyebabnya belum dijelaskan. |
| 3 | 0:15–0:28 | BONGKAR | Cek kolom harga. Latte kok cuma sebelas ribu? Rumusnya VLOOKUP, ambil kolom nomor dua. Masalahnya, tadi pagi admin gudang nyisipin kolom HPP. Kolom nomor dua sekarang... ya HPP. | Latte / Rp11.000? → Kolom ke-2 / sekarang HPP | Zoom ke sel Harga latte (**11.000**). Bilah rumus menampilkan `=VLOOKUP(B3;Menu!B:D;2;FALSE)` dengan angka **2** disorot. Klik tab `Menu`: kolom HPP disorot (peach), penanda "ke-2" di atas kolom bergeser dari Harga ke HPP. |
| 4 | 0:28–0:40 | BONGKAR | Jadi berhenti ngasih nomor kolom. Pakai XLOOKUP: cari kodenya di kolom kode, ambil dari kolom harga. Mau disisipin kolom sebanyak apa pun, yang diambil tetap harga. | Bukan nomor / tapi nama kolom | Kembali ke `Input Harian`. Kursor mengetik `=XLOOKUP(B3;Menu[Kode];Menu[Harga])` di Harga baris pertama; `Menu[Kode]` (lavender) dan `Menu[Harga]` (mint) disorot berbeda di bilah rumus. Isi-seret ke bawah: semua harga kembali benar, total **±0,4X → X**. |
| 5 | 0:40–0:47 | BONGKAR | Bonusnya, nama produk ada di kiri kode. VLOOKUP nyerah. XLOOKUP? Tinggal nengok ke kiri. | Nama di kiri? / tetap ketemu | Tab `Menu`: panah melengkung dari kolom Kode ke kolom Nama di kirinya. Kembali ke input: kolom Nama diisi `=XLOOKUP(B3;Menu[Kode];Menu[Nama])`, isi-seret, semua nama terisi. |
| 6 | 0:47–0:53 | REHOOK | Udah aman? Belum. Bandung nyoba menu baru... dan total omzetnya langsung error. | Satu kode baru / total rusak | Baris baru di bawah tabel: kursor mengetik `Bandung`, `CB01`, jumlah. Nama dan Harga jadi **#N/A** (segitiga merah), Omzet ikut error, kamera naik ke sel total yang berubah jadi **#N/A**. |
| 7 | 0:53–1:05 | BONGKAR | Kodenya belum ada di menu, jadi muncul N/A. Satu error, totalnya ikut rusak. Tambahin satu isian lagi: kalau ngga ketemu, tulis belum di menu, harganya nol dulu. | Satu #N/A / semua ikut error → Kalau ngga ketemu / kasih jawaban | Kursor di keterangan segitiga merah ("Did not find value 'CB01'..."). Lalu bilah rumus: argumen keempat diketik, `;"Belum di menu"` di Nama dan `;0` di Harga, dan diisi-seret ulang. Nama CB01 jadi **Belum di menu**, total kembali jadi **X**. |
| 8 | 1:05–1:16 | JAWABAN | Totalnya balik, kode barunya juga ketahuan. Tambahin cold brew ke menu, barisnya keisi sendiri. Jadi, jangan suruh rumus ngitung kolom. Suruh dia nunjuk kolomnya langsung. | Menu bertambah / baris ikut terisi → Tunjuk kolomnya / bukan nomornya | Tab `Menu`: baris `Cold Brew · CB01 · 12.000 · 32.000` diketik. Kembali ke input: Nama dan Harga CB01 terisi sendiri, total **X → X + cold brew**. Kamera lebar: tabel rapi, bilah rumus memperlihatkan XLOOKUP. |
| 9 | 1:16–1:21 | CTA | Next: lima ribu baris, diringkas dalam sepuluh detik. Follow, biar ngga ketinggalan! | Follow / next: rekap kilat | Tabel panjang bergulir cepat ke bawah (pengantar L1-4 Pivot). |

Jika melewati ±1:30 setelah TTS, pangkas dengan urutan ini:
1. Buang adegan 5 (ambil ke kiri) dan pindahkan ke caption. Kolom Nama diisi diam-diam di adegan 4. Hemat ±14 kata.
2. Singkat adegan 2 jadi "Jualannya normal. Duitnya ke mana?"
3. Buang "Masalahnya," dan "tadi pagi" di adegan 3.

Jika terlalu pendek, tambahkan di adegan 4: "Kolomnya pindah? Dia ikut pindah."

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum merekam.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| XLOOKUP ada di Google Sheets, sintaks `XLOOKUP(search_key; lookup_range; result_range; missing_value; match_mode; search_mode)` | ✅ | Dirilis untuk Sheets pada 2022. Argumen ke-4 `missing_value` adalah nilai bila tidak ketemu |
| Menyisipkan kolom di dalam rentang VLOOKUP melebarkan rentang (`B:C` → `B:D`), indeks tetap 2 | ✅ | Kelemahan klasik VLOOKUP. 🟡 Uji sekali bahwa kolom yang disisipkan **di antara** Kode dan Harga memang melebarkan rentang |
| VLOOKUP tidak bisa mengambil kolom di kiri kolom kunci | ✅ | Kolom kunci harus kolom pertama rentang |
| Kode yang tidak ada memberi #N/A, dan `SUM` atas rentang berisi #N/A ikut #N/A | ✅ | |
| Pencocokan kode tidak membedakan huruf besar-kecil (`cb01` = `CB01`) | ✅ | Tidak dipakai di video, tapi cegah anggapan sebaliknya di komentar |
| Rujukan tabel `Menu[Kode]` dipakai di XLOOKUP | 🟡 | Gaya sama dengan L1-1 (`Penjualan[...]`) dan L1-2 (`Harian[...]`). Uji di Sheets |
| Menyisipkan kolom di dalam tabel Sheets (Insert 1 column left/right) | 🟡 | Cek nama menu dan apakah rujukan tabel ikut menyesuaikan |
| Baris baru di tabel otomatis mendapat rumus kolom, atau harus isi-seret | 🟡 | Menentukan apakah adegan 6 dan 8 perlu isi-seret di layar. Naskah aman untuk dua-duanya |
| Teks keterangan #N/A ("Did not find value 'CB01' in XLOOKUP evaluation.") | 🟡 | Salin persis dari Sheets supaya tiruan tooltip mirip |
| Harga bawaan 0 | ⚠️ jujur | Angka 0 **menyembunyikan** omzet CB01. Karena itu Nama harus menandai "Belum di menu" dan di adegan 8 menu langsung ditambah. Jangan menyarankan 0 tanpa penanda |
| INDEX + MATCH sebagai cadangan (Excel lama) | ✅ | Tidak diucapkan; masuk caption. Dibahas di Long 1 |

## Kebutuhan produksi (bila naskah disetujui)

- **Mesin rumus (`src/engine/formula.ts`):** tambahkan **VLOOKUP** (is_sorted FALSE/exact) dan **XLOOKUP** (argumen 1–4, pencocokan persis, rentang dari tabel bernama). Uji deret X → ±0,4X → X → #N/A → X → X + CB dan rasio < 0,5. INDEX/MATCH menyusul untuk Long 1.
- **Sisip kolom:** kejadian Sheets baru (mis. `sheet.insertcol`) yang menggeser sel dan melebarkan rentang rumus, **atau** rumus sebelum dan sesudah ditulis eksplisit di `data.ts` (lebih murah, tetap dievaluasi mesin). Pilih saat produksi.
- **Tampilan Sheets baru:**
  - sel error `#N/A` dengan segitiga merah dan keterangan saat kursor di atasnya (segitiga merah L1-2 bisa dipakai ulang);
  - format Rupiah (`28.000`) di sel;
  - sorotan warna per argumen rumus di bilah rumus;
  - penanda "ke-2" di atas kolom tab Menu dan panah melengkung (overlay, bukan bagian Sheets).
- **Sudah ada dan bisa dipakai ulang:** `sheet.table`/`sheet.tablename` + rujukan tabel, `sheet.type`, `sheet.fill`, `sheet.pulse`, `sheet.tab`, judul `ttl` variant 1, subtitle kata-aktif.
- **Slug episode:** usul `Xlookup` (tanpa garis bawah), portrait saja.
- **Portrait:** tabel 6 kolom lebih lebar dari irisan ±607 px; adegan kolom Kode/Nama/Harga dan sel total memakai target sempit (`targetP`).

## Catatan suara (Achird)

- Pakai `style` dari `src/episodes/datarapi/voice.json`, `delivery` per adegan.
- Kata yang rawan salah baca: **VLOOKUP** (fonetik "vi-lukap" di naskah TTS saja), **XLOOKUP** ("eks-lukap"), **HPP** ("ha-pe-pe"), **N/A** ("en-a"), **cold brew**, **Next**, **Follow**.
- Angka diucapkan sebagai kata ("sebelas ribu", "lima ribu", "sepuluh").
- Nada per adegan:
  - adegan 1: tenang dan datar, lalu jeda dan tajam di "anjlok lebih dari separuh!";
  - adegan 2: heran, naik di "Duitnya ke mana?";
  - adegan 3: curiga di "Latte kok cuma sebelas ribu?", lalu datar menahan tawa di "ya HPP.";
  - adegan 4: yakin, seperti memberi aturan baru;
  - adegan 5: ringan, sedikit pamer di "Tinggal nengok ke kiri.";
  - adegan 6: "Belum." tegas, lalu tegang;
  - adegan 8: lega di "Totalnya balik", lalu tenang di pelajaran penutup.

## Caption Instagram (draf)

Ngga ada error, tapi omzetnya anjlok separuh. Ternyata cuma gara-gara ada yang nyisipin satu kolom 😅

VLOOKUP nunjuk kolom pakai nomor. Kolom geser, nomornya nunjuk yang salah, dan dia ngga protes. XLOOKUP nunjuk kolomnya langsung, bisa ambil ke kiri, dan bisa dikasih jawaban kalau kodenya ngga ketemu.

Masih pakai Excel lama tanpa XLOOKUP? Pakai INDEX + MATCH, idenya sama.

Seri Fondasi Kerja Google Sheets, eps 3. Data di video fiktif.

#googlesheets #spreadsheet #tipskerja #xlookup #vlookup

## Alternatif hook

- "Sisipin satu kolom... omzet hilang separuh."
- "VLOOKUP-mu baik-baik aja. Sampai ada yang nambah kolom."

## Yang perlu Anda putuskan saat review

1. **Hook** "omzet anjlok lebih dari separuh" dengan deret X → ±0,4X sudah cukup memancing, atau pakai salah satu alternatif?
2. **Adegan 5** (ambil ke kiri) dipertahankan supaya modul lengkap, atau dibuang supaya durasi ±1:15?
3. **INDEX + MATCH** cukup di caption (dan Long 1), atau perlu satu kalimat di video?
4. **CTA** mengarah ke L1-4 Pivot ("lima ribu baris, sepuluh detik") sesuai urutan. Setuju?

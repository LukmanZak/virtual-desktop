# Naskah Reels L1-4: "Ringkas 5.000 baris dalam 10 detik"

Status: **versi suara Achird, tanpa wajah** (27 Nov 2026, `out/pivot-9x16.mp4`, ±105 dtk, tanpa musik). Versi rekaman sendiri (26 Nov) dihentikan karena kualitas audio rekaman; berkas olahannya (transkrip, potongan, face-track) dihapus dari `src/episodes/pivot` dan tetap ada di riwayat Git. Kolom VO di bawah tetap ucapan versi rekaman dan dipakai apa adanya sebagai narasi TTS (`src/episodes/pivot/voice.json`); angka ditulis sebagai kata untuk TTS ("lima ribu", "tiga puluh tiga", "sebelas", "tiga ratus"), subtitle menampilkannya lagi sebagai digit.

Modul keempat Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md), menyambung langsung CTA L1-3 ("Ribuan baris / 10 detik?", tabel panjang bergulir cepat). Reels pertama dari sisi **laporan** (L1-4 → L1-6), bahan Long 2 "Dari data ke laporan".

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | 97,4 dtk suara Achird (216 kata) + jeda visual antar-adegan → ±1:45 |
| Suara | **Gemini Achird** (`node scripts/tts.mjs pivot`), tanpa wajah. Bos tampil sebagai ilustrasi (`illus` + Lottie `ilus-bos`, tata letak portrait) di hook dan saat menambah syarat promo |
| Kasus | Tabel `Penjualan` Kopi Senja, **5.025 baris** (Des 2025 – Okt 2026, tiga cabang, lima produk per hari). Bos minta rekap omzet **per bulan per cabang** sebelum rapat, dan ingin tahu **bulan apa, cabang mana yang paling sepi** |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook → Tanya/tunda (33 rumus SUMIFS) → Bongkar (buat pivot, susun baris/kolom/nilai) → Rehook (kok 335 baris?) → Bongkar (kelompok tanggal per bulan) → Bongkar (filter promo) → Jawaban → CTA |
| Beda dengan episode lain | L1-1 sampai L1-3 membahas **sisi input**. Episode ini mulai sisi **laporan**: meringkas tanpa rumus. "Laporan yang berubah sendiri saat data bertambah" **tidak** dijual di sini karena itu janji L1-5 QUERY. Mewarnai sel terendah milik L1-6, jadi di sini cukup dilingkari |

**Ide besar:** rekap bulanan biasanya dibuat satu sel satu rumus. Pivot table menyusunnya cukup dengan menaruh kolom ke tempatnya: tanggal ke baris, cabang ke kolom, omzet ke nilai. Benang merahnya **panjang rekap**:

**5.025 baris data → 335 baris (per hari) → 11 baris (per bulan) → satu sel jawaban**

Alurnya mengalir tanpa nomor:
- bos minta rekap, cara biasa butuh 33 rumus → Insert, Pivot table, susun baris, kolom, nilai;
- hasilnya malah 335 baris karena tanggal dihitung per hari → kelompokkan per tahun-bulan, jadi 11 baris;
- bos menambah syarat "yang tanpa promo" → filter Promo, rekap menyesuaikan, dan sel paling sepi kelihatan.

## Data di layar (sketsa, untuk direview)

Tab `Data`, tabel bernama `Penjualan`, kolom sama seperti Long 1: **Tanggal | Cabang | Kode | Nama | Harga | Jumlah | Promo | Omzet**.

- 1 Des 2025 – 31 Okt 2026 = 335 hari × 3 cabang × 5 produk = **5.025 baris** (nomor baris terakhir 5.026 dengan kepala tabel). Data berhenti di akhir Oktober supaya tidak ada bulan setengah jalan yang terlihat "sepi" palsu.
- Produk dan harga dari tab `Menu` L1-3 (Latte, Kopi Susu, Americano, Matcha Latte, Cokelat). Cold Brew belum ikut supaya angka sederhana.
- **Promo** berupa checkbox (lanjutan L1-2), nilainya TRUE/FALSE. ±1 dari 5 hari promo.
- Omzet = Harga × Jumlah (kolom rumus tabel).
- Jumlah per baris dibangkitkan deterministik dengan `rng(seed)` di `data.ts`, bukan diketik.

Syarat data (diuji, karena jawaban di adegan 8 bergantung padanya):

| Syarat | Kenapa |
|---|---|
| Sel terendah pivot (setelah filter Promo = FALSE) adalah **Jakarta · Feb 2026** | Jawaban yang diucapkan |
| Sel terendah tanpa filter juga Jakarta · Feb 2026 | Supaya penonton tidak bingung jawabannya berubah karena filter |
| Omzet Jakarta Feb ≥ 35% di bawah rata-rata bulanan Jakarta | Februari hanya 28 hari (±10% lebih pendek). Penurunan harus jelas lebih besar dari itu, supaya "paling sepi" jujur. Cerita fiktif di `data.ts`: cabang renovasi dua minggu (tidak diucapkan) |
| Yogyakarta tetap cabang terkecil (seperti L1-1), tetapi bulan terendahnya masih di atas Jakarta Feb | Konsisten dengan dunia Kopi Senja |

Pivot di tab baru `Pivot Table 1` (setelah adegan 6):

```
                 Cabang
Tanggal (Year-Month)  Bandung   Jakarta   Yogyakarta   Grand Total
Dec 2025               ...       ...        ...          ...
Jan 2026
Feb 2026                         [paling kecil]
...
Oct 2026
Grand Total
```

Angka di layar memakai format juta (`162,3 jt`) supaya lima kolom muat di irisan portrait ±607 px. Format ini diatur lewat format angka sel, bukan dibulatkan manual (lihat *Cek fakta*).

## Adegan

Waktu perkiraan (2,2 kata/dtk + jeda kecil). Judul layar gaya **Label pastel** (`ttl` variant 1) dan **sengaja berbeda dari subtitle**. Posisi judul (atas/bawah) mengikuti aturan tata letak di `CLAUDE.md`: klik di bilah menu, kepala tabel, atau panel → judul **bawah**; tampilan seluruh tabel atau baris bawah tabel → judul **atas**. Tanpa judul langkah bernomor.

| # | Durasi | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 8.0 dtk | HOOK | Data kalian ada 5.000 baris, tapi atasan kalian minta direkapin per bulan lalu per cabang, padahal rapatnya tinggal 10 menit lagi. | 5.025 baris / 10 menit lagi (bawah) | Detik 0 langsung di tab `Data`: tabel digulir kilat sampai baris terakhir, nomor baris **5.026** tersorot + `panah-lengkung`. Pada "atasan": ilustrasi bos dengan balon *Rekap per bulan, per cabang ya!*. Pada "padahal": kembali ke 5.026 baris, judul *10 menit lagi!* + Lottie `jam`. |
| 2 | 13.1 dtk | TANYA / TUNDA | Sebenarnya bos itu cuma pengen tahu bulan apa sama cabang mana yang paling sepi. Nah, biasanya kan kalian pakai rumus SUMIFS. Kalau misalnya seperti ini, maka 11 bulan akan ada tiga cabang, maka jadi 33 rumus. Ya keburu kelar rapatnya. | Bulan apa? / cabang mana? → 33 rumus? / keburu bubar (atas) | Tab `Rekap` berisi kisi kosong Bulan × Cabang. Kursor mengetik `=SUMIFS(` di sel pertama, lalu sel-sel lain terisi pelan satu per satu (dipercepat). Pada "keburu bubar", pengisian berhenti di tengah. Jawaban belum diberikan. |
| 3 | 9.0 dtk | BONGKAR | Padahal enggak usah pakai rumus kayak gitu, cukup satu kali klik aja. Kalian klik Insert, kemudian Pivot table, nanti muncul tab baru lengkap sama panel-panelnya. | Ngga pake / rumus (bawah) | Kembali ke tab `Data`, klik satu sel tabel. Menu **Insert → Pivot table**. Dialog *Create pivot table*: Data range `Penjualan`, *Insert to: New sheet* → Create. Tab `Pivot Table 1` muncul, panel *Pivot table editor* terbuka di kanan (kamera `sheets:panelhead`). |
| 4 | 8.2 dtk | BONGKAR | Sisanya tinggal nyusun aja, taruh di baris, kemudian cabang ada di kolom, omzet di nilai, dijumlahin, selesai, beres. | Baris · kolom · nilai (bawah) | Di panel: Rows → Add → `Tanggal`; Columns → Add → `Cabang`; Values → Add → `Omzet` (*Summarize by: SUM*). Tiap kali ditambah, tabel pivot di kiri ikut tersusun (kamera bergantian panel ↔ tabel). |
| 5 | 7.8 dtk | REHOOK | Eh, bentar, tapi kok panjang banget ya? Kok sampai 300 baris? Nah, kalau misalnya seperti ini, berarti ini rekapnya per hari bukan per bulan. | Kok 335 baris? (atas) → Lho, per hari? (atas) | Tabel pivot digulir cepat ke bawah: 1 Des 2025, 2 Des 2025, ... baris **Grand Total** di baris 337. Kamera kembali ke atas. |
| 6 | 7.1 dtk | BONGKAR | Caranya klik kanan aja, kemudian kalian kelompokin per bulan. Nah, dari 300 tadi sekarang sudah jadi 11 deh. | Kelompokin / per bulan (bawah) → 335 → 11 baris (atas) | Klik kanan sel tanggal pertama di pivot → menu konteks → *Create pivot date group* → *Year-Month*. Pivot menyusut jadi 11 baris (Dec 2025 – Oct 2026) + Grand Total; seluruh tabel terlihat. |
| 7 | 9.2 dtk | BONGKAR | Eh, tapi bos nambah lagi. Yang enggak promo aja deh, gampang! Kasih filter di kolomnya. Kalian tinggal centang, kemudian angkanya langsung ikut berubah. | Yang ngga / promo aja (bawah) → Angkanya / ikut berubah (atas) | Bos muncul lagi (≤2,6 dtk) dengan balon *Yang ngga promo aja deh!*. Lalu panel: Filters → Add → `Promo` → *Filter by values*: TRUE tidak dicentang, FALSE dicentang → OK. Angka di tabel pivot bergulir turun ke nilai baru. |
| 8 | 13.7 dtk | JAWABAN | Nah, ketahuan kan Jakarta yang bulan Februari itu yang paling sepi, enggak pakai rumus sama sekali. Jadi kalau mau ngerekap, enggak usah nulis rumus satu-satu, cukup sekalian susun pivot-nya biar sheet-nya langsung ngitungin. | Jakarta · Feb / paling sepi (atas) → Susun aja / ngga usah rumus (atas) | Lottie `lingkar` melingkari sel Jakarta · Feb 2026. Kamera lebar: tabel pivot utuh 11 bulan × 3 cabang, panel editor memperlihatkan Rows/Columns/Values/Filters. Lottie `berhasil` sekali. |
| 9 | 7.0 dtk | CTA | Oke, next-nya adalah satu rumus yang bisa gantiin filter, sort, sampai rekap. Follow biar enggak ketinggalan. | Follow / next: satu rumus (atas) | Latar krem: judul *Next: satu rumus*, kartu rumus `=QUERY(` (next episode), kata *filter · sort · rekap* saat diucapkan, lalu judul *Follow* + Lottie `lonceng`. |

Jika melewati ±1:30 setelah TTS, pangkas dengan urutan ini:
1. Buang adegan 7 (filter) dan pindahkan ke caption. Jawaban adegan 8 tetap benar karena sel terendah tanpa filter juga Jakarta Feb. Hemat ±20 kata.
2. Singkat adegan 2: buang "Yang ada rapatnya keburu bubar."
3. Buang "Nanti muncul tab baru, lengkap sama panelnya." di adegan 3.

Jika terlalu pendek, tambahkan di adegan 4: "Mau dibalik? Tuker aja, cabang taro di baris."

**Nama menu tidak dibaca utuh** (sama seperti L1-1–L1-3): *Create pivot date group*, *Year-Month*, *Filter by values*, dan TRUE/FALSE cukup tampil di layar. Suaranya tetap bahasa ngobrol ("kelompokin per bulan", "buang yang dicentang").

## Lottie (aksen, 3 momen saja)

| Saat | Lottie (sudah ada di `public/lottie/`) | Fungsi |
|---|---|---|
| Adegan 1, nomor baris 5.026 | `panah-lengkung` | Menunjuk nomor baris terakhir |
| Adegan 8, sel Jakarta · Feb | `lingkar` | Melingkari jawaban |
| Adegan 8, kamera lebar | `berhasil` | Hasil jadi |

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum merekam.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Insert → Pivot table membuka dialog *Create pivot table* (Data range, Insert to New sheet / Existing sheet) | ✅ | Tab baru bernama `Pivot Table 1` |
| Panel *Pivot table editor* berisi Rows, Columns, Values, Filters dengan tombol Add | ✅ | |
| Kolom angka di Values otomatis *Summarize by: SUM* | ✅ | Kolom teks default COUNTA |
| Pivot dari tabel bernama memakai rujukan `Penjualan` sebagai Data range | 🟡 | Cek apakah dialog menampilkan nama tabel atau `Data!A1:H5026` |
| Tanggal di Rows ditampilkan per hari (335 baris + Grand Total) | ✅ | Asal kolom Tanggal berisi tanggal asli, bukan teks |
| Klik kanan sel tanggal di pivot → *Create pivot date group* → *Year-Month* | 🟡 | Fiturnya ada; cek nama persis menu dan label hasil (`Dec 2025`? `2025-Dec`?) supaya tiruan mirip |
| *Create pivot date group* hanya muncul bila tanggalnya tanggal asli | 🟡 | Cocok untuk balasan komentar ("opsinya ngga muncul?") dan tautan ke L1-1/L1-7. Tidak diucapkan |
| Filter checkbox di pivot memperlihatkan nilai TRUE/FALSE | 🟡 | Cek tampilannya. VO "buang yang dicentang" berlaku untuk checkbox (TRUE = dicentang). Bila kolom Promo diganti Ya/Tidak (gaya L1-1), VO jadi "buang yang Ya" |
| Grand Total baris dan kolom tampil bawaan | ✅ | Bisa dimatikan lewat *Show totals*; dibiarkan tampil |
| Format angka juta (`162,3 jt`) lewat format kustom | 🟡 | Uji pola format kustom di locale Indonesia (pemisah koma/titik). Bila ribet, pakai Jumlah (cup) sebagai nilai, angkanya lebih pendek, dan VO "omzet" diganti "penjualan" |
| Klaim kecepatan | ⚠️ jujur | Aksi di layar ±45 dtk. Janji "10 detik" di judul modul dan CTA L1-3 hanya berlaku untuk membuat pivot pertama (adegan 3–4), jadi naskah sengaja tidak mengucapkan angka detik |
| Pivot ikut berubah saat data sumber berubah | ✅ | **Tidak diucapkan**: data bertambah adalah janji L1-5 QUERY. Disimpan untuk Long 2 |

## Kebutuhan produksi (bila naskah disetujui)

- **Data (`src/episodes/<slug>/data.ts`):** 5.025 baris dari `rng(seed)`; fungsi `pivot(rows, {rows, cols, value, filter, dateGroup})` yang menghasilkan sel pivot. Uji: total pivot = `SUMIFS` per sel (dari mesin rumus), sel terendah = Jakarta Feb dengan dan tanpa filter, penurunan ≥ 35%.
- **Tampilan Sheets baru:**
  - tabel pivot (kepala baris/kolom abu-abu, Grand Total tebal) yang tersusun bertahap;
  - panel *Pivot table editor* (Rows, Columns, Values, Filters, tombol Add, kartu per field). Bisa memakai kerangka `sheet.panel`;
  - dialog *Create pivot table*;
  - menu konteks klik kanan dengan *Create pivot date group* dan submenu;
  - popover *Filter by values* dengan daftar centang;
  - tab sheet baru muncul (`Pivot Table 1`);
  - lompatan Ctrl+↓ ke baris 5.026. Sheet harus menggambar baris yang terlihat saja (cek kinerja dengan 5.025 baris).
- **Mesin rumus:** tidak perlu fungsi baru; `SUMIFS` dipakai untuk uji dan adegan 2.
- **Sudah ada dan bisa dipakai ulang:** `sheet.table`/rujukan tabel, `sheet.menu` + submenu, `sheet.dialog`, `sheet.panel`, `sheet.tab`, `sheet.type`, judul `ttl` variant 1, kejadian `lottie`, subtitle kata-aktif, `goTab`.
- **Slug episode:** usul `Pivot` (tanpa garis bawah), portrait saja, `layoutCheck: true`.
- **Portrait:** panel editor dan tabel pivot tidak muat bersamaan di irisan ±607 px, jadi kamera bergantian (`sheets:panelhead` ↔ target sempit tabel). Pivot 5 kolom memakai format juta supaya muat.

## Catatan suara (Achird)

- Pakai `style` dari `src/episodes/datarapi/voice.json`, `delivery` per adegan.
- Kata yang rawan salah baca: **SUMIFS** ("sam-ifs" di naskah TTS saja), **Pivot table** ("pivot tébel"), **Insert**, **Next**, **Follow**.
- Angka diucapkan sebagai kata ("lima ribu", "tiga puluh tiga", "sebelas").
- Kutipan bos ("rekapin per bulan per cabang ya", "yang ngga promo aja") dibaca seperti menirukan bos, sedikit dibuat-buat.
- Nada per adegan:
  - adegan 1: datar, menirukan bos di "rekapin... ya", lalu panik di "sepuluh menit lagi!";
  - adegan 2: pasrah dan lelah di "tiga puluh tiga rumus", bercanda di "Yang ada rapatnya keburu bubar.";
  - adegan 3: yakin, seperti membuka rahasia, "lho" ringan;
  - adegan 4: cepat dan ringan, menggantung di "Beres deh...";
  - adegan 5: "Eh, bentar." kaget, lalu "Yah" kecewa sambil menahan tawa;
  - adegan 6: "Tenang" menenangkan, puas di "tinggal sebelas";
  - adegan 7: "Eh" agak capek karena bos nambah lagi, lalu santai di "Gampang";
  - adegan 8: puas di "Jakarta, Februari, paling sepi.", tenang di pelajaran penutup.

## Caption Instagram (draf)

Lima ribu baris, rapat sepuluh menit lagi, dan bos minta rekap per bulan per cabang 😅

Ngga usah nulis 33 rumus SUMIFS. Insert → Pivot table, tanggal ke baris, cabang ke kolom, omzet ke nilai. Kalau jadinya per hari, klik kanan tanggal → Create pivot date group → Year-Month.

Opsi date group ngga muncul? Cek dulu kolom tanggalnya, jangan-jangan isinya teks.

Seri Fondasi Kerja Google Sheets, eps 4. Data di video fiktif.

#googlesheets #spreadsheet #tipskerja #pivottable

## Alternatif hook

- "Tiga puluh tiga rumus SUMIFS... atau empat klik."
- "Bos minta rekap setahun. Kamu punya sepuluh menit."

## Yang perlu Anda putuskan saat review

1. **Hook** "lima ribu baris, rapat sepuluh menit lagi" sudah cukup memancing, atau pakai salah satu alternatif?
2. **Cabang, bukan kategori.** Rencana modul menulis "per bulan per kategori", tetapi tabel `Penjualan` tidak punya kolom Kategori. Naskah memakai Cabang supaya tabelnya sama dengan Long 1. Setuju, atau tambah kolom Kategori (Kopi/Non-kopi)?
3. **Adegan 7 (filter)** dipertahankan supaya modul lengkap (baris, kolom, nilai, filter, kelompok tanggal), atau dibuang supaya durasi ±1:10?
4. **Promo checkbox (TRUE/FALSE)** seperti L1-2, atau Ya/Tidak seperti L1-1? VO "buang yang dicentang" cocok untuk checkbox; Ya/Tidak mengubah tiga kata di adegan 7.
5. **Nilai pivot Omzet (format juta)** atau **Jumlah (cup)**? Omzet lebih penting buat bos, Jumlah lebih mudah muat di portrait.
6. **CTA** mengarah ke L1-5 QUERY ("satu rumus pengganti filter, sort, sama rekap") sesuai urutan. Setuju?

# Naskah Long 1 (YouTube): "Bikin Sheet Input Penjualan yang Anti-Salah"

Status: **diproduksi** (26 Nov 2026): episode `Antisalah` (`src/episodes/antisalah/`), suara Achird 47 adegan, render `out/antisalah-16x9.mp4` (tanpa musik). Lihat *Catatan produksi* di bawah. Long pertama Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md) (bagian *Versi long Level 1*): satu cerita utuh dari materi Reels L1-1 [Data rapi](l1-1-data-rapi.md), L1-2 [Validasi](l1-2-validasi-data.md), dan L1-3 [XLOOKUP](l1-3-xlookup.md).

| | |
|---|---|
| Format | **16:9 landscape** (1920×1080) saja, YouTube. Pola episode `Otomatis`: hook visual, peta langkah, kartu bab krem, subtitle ≤ 6 kata per baris, bab di deskripsi |
| Durasi | ±9–10 menit video (1.051 kata narasi di 47 adegan ≈ 8–9 menit suara, ditambah kartu bab dan jeda visual; sebagai pembanding, `Otomatis` 1.089 kata = ±9 menit suara) |
| Suara | **Achird**, santai seperti ngobrol dengan teman ("ngga", "aja", "kalo"), `delivery` per adegan |
| Penonton | Admin atau staf yang sudah bisa rumus dasar. **Tidak teknis:** rumus tetap tampil di layar, tapi narasi menjelaskan *maksudnya* dengan bahasa sehari-hari ("cari apa, cari di mana, ambil dari mana"), bukan nama argumen |
| Kasus | File penjualan mingguan Kopi Senja yang cantik tapi tidak bisa dihitung, lalu diubah jadi **sheet input harian** yang diisi tiga admin cabang dan omzetnya selalu benar |
| Aplikasi | Chrome + Google Sheets saja |
| Hasil akhir | Satu file: tab `Penjualan` (tabel input), tab `Menu` (daftar produk dan harga), tab `Daftar` (cabang), tab `Laporan` (tampilan). Cabang dan kode lewat dropdown, jumlah harus angka, promo checkbox, nama dan harga terisi sendiri |

**Ide besar:** file yang aman dipakai banyak orang dibangun dalam tiga lapis. Tiap lapis menutup satu jenis kesalahan:
1. **Data Formatting:** rumus bisa membaca datanya.
2. **Data Validation:** orang tidak bisa mengetik sembarangan.
3. **XLOOKUP:** yang bisa diambil dari tempat lain tidak perlu diketik lagi.

Judul bab sengaja memakai istilah teknis (nama menu atau rumus di Sheets) supaya mudah diingat dan dicari. Narasinya tetap santai.

Di akhir video, penonton melihat satu baris diisi dari nol tanpa ada rumus yang disentuh.

**Beda dengan Reels:** tidak ada hook dan CTA per bagian. Setiap bagian lebih pelan dan memberi alasan ("kenapa begini"), ada langkah menu yang lengkap, ada kesalahan umum, dan ada beberapa bonus yang tidak muat di Reels:
- batas tanggal;
- dropdown kode dari Menu (menyambungkan bab 2 dan bab 3);
- laporan cantik tetap boleh ada di tab lain;
- uji coba isi satu baris dari nol.

## Bab (perkiraan, untuk deskripsi YouTube)

```
0:00 Hook
0:20 Peta jalan: 3 langkah
0:40 Data Formatting: file cantik yang ngga bisa dihitung
3:30 Data Validation: dropdown, aturan angka, checkbox
6:30 XLOOKUP: tab Menu, nama dan harga terisi sendiri
9:30 Uji coba: isi satu baris dari nol
10:15 Rangkuman
```

Waktu final dibuat dari `vo.json` setelah suara jadi (seperti `scripts/chapters-otomatis.ts`).

## Data di layar (satu dunia, sketsa)

Semua fiktif, ditulis satu kali di `src/episodes/<slug>/data.ts`. Data Reels yang cocok diimpor ulang.

- **Tab `Laporan` (awal, "file cantik")**, minggu 9–15 Nov 2026:
  - judul gabung "PENJUALAN MINGGU INI · KOPI SENJA";
  - tiga kotak berdampingan (Bandung, Jakarta, Yogyakarta), masing-masing berisi baris produk × kolom Sen–Min, plus baris TOTAL tebal;
  - beberapa sel kuning dengan keterangan "kuning = promo".
- **Tab `Penjualan` (tabel bernama `Penjualan`):** Tanggal | Cabang | Kode | Nama | Harga | Jumlah | Promo | Omzet.
  - Minggu lalu (hasil tumpukan dari `Laporan`) **105 baris** (7 hari × 3 cabang × 5 produk).
  - Minggu ini (16–22 Nov) diisi admin. Baris latte Jakarta memakai isian berantakan dari L1-2: `jkt`, `DKI Jakarta`, `"Jakarta "`, `40 cup`, `iya/y/YA`.
- **Tab `Menu`:** Nama | Kode | Harga untuk 5 produk dari L1-3 (Latte LT01 28.000, Kopi Susu KS01 25.000, Americano AM01 22.000, Matcha Latte MT01 30.000, Cokelat CK01 26.000). Kolom HPP disisipkan di bab 3, dan Cold Brew CB01 32.000 ditambahkan kemudian.
- **Tab `Daftar`:** Bandung, Jakarta, Yogyakarta.

**Benang merah angka** (semua dihitung mesin rumus):

| Bab | Pertanyaan bos | Angka |
|---|---|---|
| 1 | "Minggu lalu Jakarta jual berapa latte?" | Tidak bisa dijawab satu rumus → satu `SUMIFS` setelah tabel rapi |
| 2 | Pertanyaan yang sama untuk minggu ini | **97 → 260 → 300** seperti L1-2 (rumus tidak diubah) |
| 3 | "Omzet minggu ini berapa?" | Benar → **anjlok lebih dari separuh** (HPP tersisip) → benar → **#N/A** (kode baru) → benar → bertambah cold brew |
| 4 | Satu baris baru | Total omzet naik tepat sebesar baris itu |

## Lottie (aksen, bukan hiasan di setiap adegan)

User minta lebih banyak **panah**, tapi tetap tidak berlebihan: ±12 momen dalam ±10 menit, kira-kira satu per 50 detik. Semuanya menunjuk sesuatu yang sedang dibicarakan, dan ditaruh di sisi yang tidak menutupi data. Aturan tata letak `layoutCheck` dari episode Xlookup diperluas ke landscape.

| Nama berkas (usul) | LottieFiles | Dipakai untuk | Status |
|---|---|---|---|
| `panah-lengkung.json` | Curved arrow #60282 (merah, melingkar lalu turun) | Menunjuk dari atas ke satu sel atau baris: baris TOTAL, sel 11.000, kolom HPP | baru, unduh saat produksi |
| `panah-loop.json` | arrow right #67449 (toska, coretan tangan) | Menunjuk dari samping ke kolom baru (Promo, Kode); diputar (`rot`) bila perlu ke kiri | baru |
| `lingkar.json` | Circle Highlight #83219 (lingkaran coretan merah) | Melingkari isian salah: `jkt`, `40 cup` | baru |
| `panah.json` | arrow down #1045628 (chevron toska) | Menunjuk tombol atau panah dropdown | sudah ada |
| `peringatan.json` | warning #112559 | Total #N/A | sudah ada |
| `berhasil.json` | success check #1509401 | Penutup bab 1, bab 3, dan uji coba; ikon kartu `Uji coba` | sudah ada |
| `kuas.json` | kandidat: Animated Brush Stroke #1508986 (512×512, warnanya diganti pastel lewat kode) | Sapuan kuas di belakang judul kartu bab (4×, warna beda tiap bab) | baru |
| `ikon-tabel.json` | kandidat: lucide file-spreadsheet #1500040 (ikon garis, warnanya diganti) | Ikon kartu **Data Formatting** | baru |
| `ikon-perisai.json` | kandidat: check shield #83003 (biru pastel) | Ikon kartu **Data Validation** | baru |
| `ikon-cari.json` | kandidat: magnifier #113046 (toska-ungu) atau `cari.json` yang sudah ada | Ikon kartu **XLOOKUP** | baru / sudah ada |

Lottie kartu bab menambah 4 momen, jadi totalnya ±16. Jumlah ini masih wajar karena semuanya berkumpul di jeda antarbab, bukan saat data sedang dibahas. Kandidat kartu bab baru diperiksa lewat metadata (ukuran, durasi, warna, tanpa gambar eksternal). Pilihan final ditentukan dari gambar diam saat produksi.

Lottie baru dicatat di `ASSETS.md` (judul, pembuat, halaman, Lottie Simple License) saat diunduh.

## Adegan

Kolom **Teks layar** hanya untuk momen penting (judul Label pastel, posisinya menyesuaikan aksi). Selebihnya cukup subtitle. Kartu bab = kartu krem `kinbg` + `kin` (satu-dua kata) yang menutup perpindahan tab.

### Kartu bab (transisi ganti judul)

Kartu bab dibuat terasa seperti **pergantian bagian**, bukan sekadar teks yang muncul. Durasinya ±2,5 dtk, tanpa narasi, tanpa nomor bab (sesuai aturan tanpa lencana bernomor).

| Waktu | Yang terjadi |
|---|---|
| 0,0–0,4 dtk | Kartu krem menyapu masuk dari kanan, menutupi layar lama. |
| 0,3–1,0 dtk | **Lottie sapuan kuas** pastel melukis dari kiri ke kanan di tengah kartu. Warnanya beda tiap bab: mint, lavender, peach, butter. |
| 0,5–0,9 dtk | Judul bab muncul di atas sapuan kuas (skala 0,9 → 1 dengan pantulan kecil). Satu baris kecil keterangan muncul di bawahnya. |
| 0,6–2,0 dtk | **Ikon Lottie** bab diputar sekali di atas judul. |
| 2,0–2,5 dtk | Kartu menyapu keluar ke kiri dan tab baru sudah terbuka di baliknya. |

| Kartu | Judul | Keterangan kecil | Ikon Lottie | Sapuan kuas |
|---|---|---|---|---|
| `b1kartu` | **Data Formatting** | rapikan bentuk tabel | tabel atau spreadsheet | mint |
| `b2kartu` | **Data Validation** | kunci isian | perisai centang | lavender |
| `b3kartu` | **XLOOKUP** | nama & harga terisi sendiri | kaca pembesar | peach |
| `b4kartu` | **Uji coba** | isi satu baris dari nol | `berhasil` (sudah ada) | butter |

Kartu `r1` (rangkuman) tidak memakai transisi ini. Kartu itu langsung menampilkan tiga kartu pastel yang menyala satu per satu.

### Hook dan peta (±40 dtk)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `hook` | Tiga admin ngisi satu file. Yang satu nulis "jkt". Yang satu lagi nulis "empat puluh cup". Latte Jakarta minggu ini kejual tiga ratus... tapi rumusnya bilang sembilan puluh tujuh. | Langsung di tab `Penjualan` minggu ini (tanpa layar pembuka). Kamera dekat ke baris berantakan: `jkt` dilingkari, lalu `40 cup` dilingkari. Potong ke sel `SUMIFS`: hasil **97**, sel berdenyut merah muda. | **lingkar** di `jkt` lalu `40 cup`; teks: **Harusnya 300** |
| `hook2` | Di video ini, kita bikin sheet yang nolak isian kayak gitu. Jumlah wajib jadi angka. Ketik kode, nama sama harganya otomatis keisi sendiri. | Hasil akhir, dipotong cepat mengikuti tiap kalimat: `40 cup` diketik lalu dialog penolakan → `LT01` diketik lalu nama dan harga muncul. | Teks: **Anti-salah** |
| `peta` | Kita mulai dari file berantakan ini. Caranya tiga langkah. Pertama, data formatting: rapikan bentuk tabelnya. Kedua, data validation: kunci isiannya, biar ngga ada yang ngetik sembarangan. Ketiga, XLOOKUP: bikin nama sama harga keisi sendiri. Yuk! | Kamera menyapu tab `Laporan` yang penuh warna dan sel gabung, lalu peta jalan (`roadmap`) tiga kartu pastel: Data Formatting · Data Validation · XLOOKUP. Tiap kartu menyala saat namanya disebut. | — |

### Bab 1: Data Formatting (±2:50)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `b1kartu` | (tanpa narasi) | Kartu bab: **Data Formatting** | — |
| `b1a` | Ini file penjualan Kopi Senja minggu lalu. Jujur, cantik. Ada judul besar, tiap cabang punya kotaknya sendiri, ada total, sampai warna kuning buat nandain promo. | Kamera menyapu tab `Laporan` dari kiri ke kanan: judul gabung, tiga kotak cabang, baris TOTAL, sel kuning. | — |
| `b1b` | Terus bos nanya simpel: minggu lalu, Jakarta jual berapa latte? Datanya ada kok. Coba kita suruh rumus yang jawab... | Kursor melompat ke kotak Jakarta, baris Latte, menyapu Sen–Min. Di sel kosong diketik `=SUMIFS(`, lalu kursor teks berkedip ragu. | Teks: **Latte · Jakarta · minggu lalu?** |
| `b1c` | ...dan di sini mulai bingung. Angkanya kepisah di tiga kotak, ada baris total nyelip di tengah, dan kuningnya ngga bisa dibaca rumus. File ini enak dilihat, tapi susah dihitung. | Tiga masalah disorot bergantian (kotak terpisah, baris TOTAL, sel kuning). | Teks: **Enak dilihat / susah dihitung** |
| `b1d` | Kuncinya cuma satu: rapikan data! Satu baris itu satu penjualan. Tanggal berapa, cabang mana, produk apa, laku berapa. | Tab baru `Penjualan`, kepala kolom diketik satu per satu: Tanggal, Cabang, Produk, Jumlah. Satu baris contoh diisi pelan. | Teks: **Rapikan data!** lalu **1 baris = 1 penjualan** |
| `b1e` | Jadi kotak-kotak tadi kita tumpuk ke bawah. Nama cabang yang tadinya jadi judul kotak, sekarang jadi isi kolom cabang. Hari juga, jadi kolom tanggal. | Animasi tumpuk (pola `sheet.paste` DataRapi): tiga kotak meluncur ke bawah jadi satu tabel panjang 105 baris; kamera turun mengikuti. | — |
| `b1f` | Baris total? Dibuang dari data. Kenapa? Karena kalo kolomnya dijumlah, totalnya ikut kehitung. Hasilnya dobel, dan biasanya ngga ada yang sadar. | Kembali sebentar ke `Laporan`: `=SUM` satu kolom yang memuat baris TOTAL memberi angka **dua kali lipat**; baris TOTAL disorot merah muda. | **panah-lengkung** menunjuk baris TOTAL |
| `b1g` | Terus warna kuning. Buat kita jelas, itu promo. Buat rumus? Itu cuma warna. Jadi bikin kolom promo, isinya ya atau tidak. Sekarang promo jadi data, bukan hiasan. | Di `Penjualan` muncul kolom **Promo**; baris yang tadi kuning terisi "Ya", sisanya "Tidak". | **panah-loop** dari kanan ke kepala kolom Promo |
| `b1h` | Sel yang digabung juga dilepas. Kelihatannya rapi, tapi bikin repot pas disortir atau difilter. | Sel judul gabung di `Laporan` dilepas jadi sel biasa (sebelum/sesudah). | — |
| `b1i` | Terakhir, jadiin tabel. Klik Format, terus Convert to table. Kasih nama, misalnya Penjualan. Sekarang kepalanya rapi, ada filter, dan tabelnya punya nama yang bisa dipanggil rumus. | Format → Convert to table; tampilan tabel berubah (kepala berwarna, baris selang-seling); nama tabel diketik `Penjualan`. | — |
| `b1j` | Balik ke pertanyaan bos. Satu rumus: jumlahin kolom jumlah, yang cabangnya Jakarta, dan produknya latte. Enter... ketemu! | `=SUMIFS(Penjualan[Jumlah];Penjualan[Cabang];"Jakarta";Penjualan[Produk];"Latte")` diketik, hasil muncul. Tiga bagian rumus disorot pastel bergantian saat disebut. | **berhasil** di samping hasil |
| `b1k` | Terus laporan cantiknya gimana? Tetap boleh ada. Tapi taruh di tab lain, dan isinya ngambil dari tabel ini. Data di satu tempat, tampilan di tempat lain. | Tab `Laporan` versi baru: angka-angkanya sekarang rumus yang membaca `Penjualan` (bilah rumus memperlihatkan `SUMIFS`). | Teks: **Data ≠ laporan** |

### Bab 2: Data Validation (±3:00)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `b2kartu` | (tanpa narasi) | Kartu bab: **Data Validation** | — |
| `b2a` | File udah rapi. Minggu ini, tiga admin cabang mulai ngisi langsung tiap hari. Hari Minggu kita cek lagi latte Jakarta... kok cuma sembilan puluh tujuh? Kasirnya yakin tiga ratusan. | Tabel `Penjualan` bertambah baris minggu ini (diisi bergantian, dipercepat). Rumus yang sama dengan bab 1 (minggu ini) menunjukkan **97**; sel berdenyut merah muda. | Teks: **Rumus: 97 / Kasir: ±300** |
| `b2b` | Coba lihat kolom cabang. Ada Jakarta, jkt, DKI Jakarta, sampe Jakarta pakai spasi di belakang. Buat kita sama aja. Buat rumus? Itu empat cabang yang beda. | Zoom ke kolom Cabang, empat variasi disorot pastel berbeda; kursor teks berkedip setelah spasi di `"Jakarta "`. | **lingkar** melingkari `jkt` |
| `b2c` | Ngebersihin belakangan itu capek, dan pasti ada yang kelewat. Mending dicegah dari awal. Jangan kasih kesempatan buat ngetik bebas. | Kamera lebar: tabel panjang, beberapa isian aneh berkedip sekilas di sana-sini. | Teks: **Cegah / bukan bersihin** |
| `b2d` | Caranya: pilih kolom cabang, buka menu Data, terus Data validation. Pilih dropdown dari daftar, arahkan ke daftar cabang di tab Daftar. Mau lebih enak dilihat, kasih warna beda tiap cabang. | Data → Data validation → panel kanan: *Dropdown (from a range)* `Daftar!A2:A4`, chip pastel per cabang, Done. | **panah** (chevron) menunjuk menu Data, lalu tombol Done |
| `b2e` | Sekarang admin tinggal pilih. Dan lihat, isian lama yang salah langsung dikasih segitiga merah. Tinggal dibenerin satu-satu lewat dropdown. Angkanya naik jadi dua ratus enam puluh. | Kolom jadi chip berwarna; sel salah mendapat segitiga merah dan dibetulkan lewat popup. Hasil **97 → 260**. | — |
| `b2f` | Tapi kok masih kurang empat puluh? Nah, ini dia. Ada yang nulis empat puluh cup. Kelihatannya angka, padahal teks. Dan rumus jumlah ngelewatin teks gitu aja. | Kamera menyisir kolom Jumlah, berhenti di `40 cup` (rata kiri, beda dengan angka lain yang rata kanan). | **lingkar** melingkari `40 cup` |
| `b2g` | Jadi kolom jumlah dikasih aturan: harus angka, minimal nol. Terus pilih tolak isian, dan tulis pesan bantuan, misalnya: isi angka aja, tanpa satuan. | Panel Data validation: *Greater than or equal to* `0`, *Reject the input*, teks bantuan. `40 cup` diganti 40, hasil **260 → 300**. | — |
| `b2h` | Coba ketik lagi, tiga puluh lima cup... ditolak! Admin langsung tau salahnya di mana, sebelum datanya sempat masuk. | `35 cup` diketik, dialog penolakan muncul dengan pesan bantuan. | Teks: **Ditolak / sebelum masuk** |
| `b2i` | Kolom promo juga sama. Ada yang nulis iya, y, YA. Ganti checkbox aja. Tinggal centang, ngga mungkin salah tulis. | Kolom Promo disorot, Insert → Checkbox, baris promo tercentang. | — |
| `b2j` | Bonus: kolom tanggal juga bisa dikunci, harus tanggal yang valid. Jadi ngga ada lagi yang nulis kemarin, atau Senin doang. | Data validation kolom Tanggal: *Is valid date*. Ketik `kemarin` → ditolak; klik dua kali sel → kalender kecil muncul. | — |
| `b2k` | Sekarang cek lagi latte Jakarta. Rumusnya sama persis, ngga diubah sedikit pun. Tapi angkanya udah tiga ratus, cocok sama kasir. Rumus yang bener butuh isian yang seragam. | Bilah rumus memperlihatkan rumus yang sama; hasil **300** berkedip hijau. Kamera lebar: chip cabang, angka rata kanan, checkbox. | Teks: **Rumus sama / 97 → 300** |

### Bab 3: XLOOKUP (±3:00)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `b3kartu` | (tanpa narasi) | Kartu bab: **XLOOKUP** | — |
| `b3a` | Sekarang soal harga. Selama ini admin ngetik nama produk sama harganya sendiri. Capek, dan rawan. Harga latte ada yang nulis dua puluh delapan ribu, ada yang dua puluh tujuh ribu. | Kolom Nama dan Harga diisi manual (dipercepat); dua harga latte berbeda disorot. | — |
| `b3b` | Jadi kita bikin satu tab khusus: Menu. Isinya nama produk, kode, sama harga. Cuma di sini harga ditulis. Kalo harga naik, cukup ganti di satu tempat. | Tab baru `Menu` diisi lima produk, dijadikan tabel bernama `Menu`. | Teks: **Harga cuma / di satu tempat** |
| `b3c` | Di tabel penjualan, admin cukup isi kodenya. Nama sama harga, biar rumus yang ngambil dari Menu. | Kolom Kode disisipkan di `Penjualan`, isi kode per baris; kolom Nama dan Harga dikosongkan (garis putus-putus). | **panah-loop** ke kepala kolom Kode |
| `b3d` | Banyak orang pakai rumus lama namanya VLOOKUP. Dia nyari kode, terus ngambil kolom nomor sekian di sebelah kanannya. Kedengarannya oke... | `=VLOOKUP(C3;Menu!B:C;2;FALSE)` diketik dan diisi ke bawah; harga terisi, omzet benar. Angka **2** disorot. | — |
| `b3e` | ...sampai suatu pagi, admin gudang nyisipin kolom HPP di tab Menu. Ngga ada error, ngga ada tanda merah. Tapi omzet tiba-tiba anjlok lebih dari separuh. | Potong ke `Menu`: kolom HPP muncul di antara Kode dan Harga. Kembali: total omzet bergulir turun, harga latte jadi **11.000**. | **panah-lengkung** menunjuk sel 11.000 |
| `b3f` | Kenapa? Karena VLOOKUP disuruh ambil kolom nomor dua. Dan kolom nomor dua sekarang... ya HPP, bukan harga. Rumusnya ngga salah. Dia cuma nurut nomor. | Tab `Menu`: label "ke-1, ke-2" di atas kolom, "ke-2" sekarang tepat di atas HPP (peach). | **panah** (chevron) di atas label "ke-2" |
| `b3g` | Makanya kita pakai XLOOKUP. Cara bacanya gampang, kayak nanya tiga hal: cari apa, cari di mana, ambil dari mana. | Teks besar tiga baris muncul bergantian. | Teks: **Cari apa? · Cari di mana? · Ambil dari mana?** |
| `b3h` | Cari apa? Kode di baris ini. Cari di mana? Kolom kode di Menu. Ambil dari mana? Kolom harga di Menu. Udah, ngga ada nomor kolom sama sekali. | `=XLOOKUP(C3;Menu[Kode];Menu[Harga])` diketik pelan; tiap bagian disorot pastel saat disebut, dan sel atau kolom yang dimaksud ikut disorot warna yang sama. | **panah-loop** menunjuk berurutan: sel kode, kolom Kode di Menu, kolom Harga di Menu |
| `b3i` | Tarik ke bawah, dan semua harga balik bener. Mau disisipin kolom apa aja di Menu, dia tetap ngambil harga. Karena yang dia tunjuk, kolomnya langsung. | Isi-seret ke bawah; total kembali benar dan berkedip hijau. | — |
| `b3j` | Buat nama produk, caranya sama. Bedanya cuma ambil dari kolom nama. Dan walaupun kolom nama ada di kiri kode, XLOOKUP santai aja. VLOOKUP? Ngga bisa begini. | Kolom Nama diisi XLOOKUP; di `Menu`, Nama memang di kiri Kode. | — |
| `b3k` | Satu lagi. Bandung nyoba menu baru, cold brew, tapi belum dimasukin ke Menu. Hasilnya N/A. Dan satu error ini bikin total omzet ikut rusak. | Baris baru `CB01`: Nama/Harga **#N/A**, total ikut **#N/A**. Keterangan error muncul saat kursor di atas sel. | **peringatan** di samping total |
| `b3l` | Tambahin isian keempat: kalau ngga ketemu, tulis belum di menu, harganya nol dulu. Total balik normal, dan kode yang belum terdaftar langsung keliatan. | Argumen keempat diketik di Nama (`"Belum di menu"`) dan Harga (`0`), diisi ke bawah; total kembali angka. | — |
| `b3m` | Begitu cold brew dimasukin ke Menu, barisnya keisi sendiri. Ngga perlu ngedit rumus sama sekali. | `Menu` ditambah Cold Brew CB01 32.000; kembali, baris CB01 terisi, total bertambah. | **berhasil** di bawah baris CB01 |
| `b3n` | Biar makin anti-salah, kolom kode juga kita kasih dropdown, ambil dari kolom kode di Menu. Jadi admin cuma bisa milih kode yang memang ada. | Data validation kolom Kode: *Dropdown (from a range)* dari kolom Kode di `Menu`. Ketik `XX99` → segitiga merah. | **panah** (chevron) menunjuk panah dropdown di sel Kode |

### Bab 4: Uji coba (±45 dtk)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `b4kartu` | (tanpa narasi) | Kartu bab: **Uji coba** | — |
| `b4a` | Oke, sekarang anggap kita admin Yogyakarta yang baru masuk kerja. Isi satu baris dari nol. | Baris kosong di bawah tabel. | — |
| `b4b` | Tanggal, pilih dari kalender. Cabang, tinggal pilih. Kode, pilih matcha latte. Nama sama harganya, muncul sendiri. | Kalender → 22 Nov; dropdown Cabang → Yogyakarta; dropdown Kode → MT01; Nama dan Harga terisi. | **panah-lengkung** menunjuk Nama dan Harga yang terisi sendiri |
| `b4c` | Jumlah, iseng ketik dua belas gelas... ditolak. Oke, dua belas aja. Promo? Ngga. Omzetnya kehitung, dan totalnya ikut naik. | `12 gelas` → dialog tolak; `12` → Omzet 360.000; total naik tepat 360.000. | — |
| `b4d` | Semua itu tanpa ada satu rumus pun yang disentuh admin. Itu dia, sheet input yang anti-salah. | Kamera lebar seluruh tabel; total berkedip hijau. | **berhasil**; teks: **Anti-salah** |

### Rangkuman (±45 dtk)

| Kunci | Narasi | Visual | Lottie / teks |
|---|---|---|---|
| `r1` | Jadi, rangkumannya tiga. Satu, data formatting. Satu baris satu penjualan, dan data dipisah dari laporan. | Kartu krem: tiga kartu pastel, kartu pertama menyala. | — |
| `r2` | Dua, data validation. Dropdown, aturan angka, checkbox. Tiga, XLOOKUP. Satu tab Menu, terus rumusnya nunjuk kolomnya langsung. | Kartu kedua lalu ketiga menyala. | — |
| `r3` | Kalo kamu masih pakai Excel lama yang belum ada XLOOKUP-nya, ada pasangan INDEX sama MATCH. Idenya sama, cuma nulisnya lebih panjang. | Dua rumus berdampingan kecil di kartu (tidak dibahas). | — |
| `cta` | Datanya udah rapi dan bener. Next, kita bikin datanya ngomong: rekap seminggu dalam sepuluh detik, laporan yang update sendiri, sama warna yang langsung nunjukin masalah. Subscribe, biar ngga ketinggalan. Sampai jumpa! | Pratinjau cepat Long 2: tabel pivot, sel merah/hijau. | Teks: **Next: dari data ke laporan** |

**Urutan pangkas** bila video lebih dari ±10 menit:
1. Buang `r3` (INDEX + MATCH), pindahkan ke deskripsi.
2. Buang `b1h` (sel gabung); penjelasannya sudah tersirat di `b1c`.
3. Buang `b2j` (batas tanggal) dan ganti tanggal di `b4b` dengan diketik biasa.
4. Singkat `b3a` jadi "Selama ini admin ngetik harga sendiri. Capek, dan rawan."

## Cek fakta

Ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum merekam. Klaim yang sudah dicek di Reels L1-1 sampai L1-3 tidak diulang di sini (lihat naskah masing-masing).

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Data validation *Is valid date* menolak teks seperti "kemarin" | ✅ / 🟡 | Kriteria tanggal valid ada di validasi data. Cek apakah klik dua kali sel bertanggal memang membuka pemilih tanggal di Sheets Anda |
| Dropdown dari rentang kolom tabel lain (`Menu` kolom Kode) | 🟡 | *Dropdown (from a range)* dengan rentang `Menu!B3:B`. Rujukan tabel `Menu[Kode]` di kotak rentang mungkin tidak diterima; pakai rentang biasa |
| Laporan di tab lain membaca tabel lewat `SUMIFS(Penjualan[...])` | ✅ / 🟡 | Rujukan tabel lintas tab diuji sekali |
| `SUM` atas kolom yang memuat baris TOTAL jadi dua kali lipat | ✅ | Hanya bila rentang memuat isi dan satu baris TOTAL yang menjumlah isi itu (dari L1-1) |
| "VLOOKUP ngga bisa ambil ke kiri" | ✅ | Kolom kunci harus kolom pertama rentang |
| INDEX + MATCH sebagai cadangan Excel lama | ✅ | Hanya disebut, tidak diajarkan |
| Chip warna per pilihan dropdown dari rentang | 🟡 | Sama dengan L1-2 |
| Harga bawaan 0 menyembunyikan omzet | ⚠️ jujur | Diucapkan "nol dulu", kolom Nama menandai "Belum di menu", dan cold brew langsung ditambahkan (sama dengan L1-3) |

## Kebutuhan produksi (bila naskah disetujui)

- **Slug** usul `Antisalah` (tanpa garis bawah), `formats: ['16x9']` saja; pola dan helper dari `src/episodes/otomatis/script.ts` (`T(adegan, kata)`, `PAD`, kartu bab `kinbg` + `kin`, `roadmap`, musik loop).
- **Sudah ada:** semua rumus (SUMIFS, VLOOKUP, XLOOKUP, rujukan tabel), dropdown chip + segitiga merah, aturan angka + dialog tolak, checkbox, `sheet.tip`, `sheet.table`/`tablename`, `sheet.paste` (tumpuk tabel ala DataRapi), Lottie + `lottieCenter`.
- **Baru di Sheets:**
  - sel gabung + lepas gabung untuk tab `Laporan` (atau gambar sebelum/sesudah lewat `sheet.set` bila lebih murah);
  - validasi tanggal + pemilih tanggal kecil;
  - menyisipkan kolom di tabel `Penjualan` (Kode) yang terlihat di layar;
  - sorotan warna per bagian rumus di bilah rumus (dipakai di `b1j` dan `b3h`; di Reels belum ada).
- **Kartu bab bertransisi:** komponen kartu krem dengan sapuan masuk/keluar, Lottie `kuas` di belakang judul, ikon Lottie, dan keterangan kecil (lihat *Kartu bab*). Perlu fungsi kecil `recolor(json, hex)` supaya satu berkas `kuas` bisa dipakai dengan empat warna pastel.
- **Lottie baru:** `panah-lengkung` (#60282), `panah-loop` (#67449), `lingkar` (#83219), serta `kuas`, `ikon-tabel`, `ikon-perisai`, `ikon-cari` untuk kartu bab. Unduh lewat GraphQL publik LottieFiles seperti episode Xlookup, cek tanpa gambar eksternal, lalu catat di `ASSETS.md`.
- **Tata letak landscape:** perluas `test/layout.test.ts` ke 16:9 dengan pita subtitle bawah, kotak judul, dan kartu krem. Lottie dan judul tidak boleh menutupi sel yang sedang dibahas. Target kamera tetap di atas y≈930.
- **Render panjang:** `node scripts/render.mjs Antisalah 16x9 --chunks 8`, jangan mengubah `src/`/`public/` selama render.

## Catatan suara (Achird)

- `style` sama dengan Reels (santai, ngobrol dengan teman), ditambah `medium` "YouTube tutorial, relaxed and unhurried" supaya tempo sedikit lebih pelan dari Reels.
- Kata yang rawan salah baca (fonetik di `delivery`, bukan di narasi):
  - VLOOKUP "vee-lookup";
  - XLOOKUP "eks-lookup";
  - HPP "ha-pe-pe";
  - N/A "en-a";
  - jkt "je-ka-te";
  - DKI "de-ka-i";
  - Data formatting, Convert to table, Data validation, cold brew, INDEX, MATCH (diucapkan bahasa Inggris).
- Angka diucapkan sebagai kata.
- Nada:
  - hook: cepat dan lugas seperti melapor masalah, jeda singkat sebelum "tapi rumusnya bilang", lalu "sembilan puluh tujuh" diucapkan heran; `hook2` yakin dan berirama (dua kalimat pendek setelah kalimat pembuka);
  - `b1c` dan `b3e`: heran;
  - `b3f`: datar menahan tawa di "ya HPP";
  - `b2h` dan `b4c`: main-main di "ditolak!";
  - `b4d` dan rangkuman: tenang dan puas.

## Judul dan deskripsi YouTube (draf)

**Judul:** Bikin Sheet Input yang Anti-Salah di Google Sheets (Dropdown, Validasi, XLOOKUP)

**Deskripsi:**

> File penjualanmu cantik, tapi rumusnya ngga bisa jawab? Admin salah ketik terus? Harga diketik manual?
>
> Di video ini kita ubah file berantakan jadi sheet input yang aman diisi banyak orang, dalam tiga langkah: Data Formatting (rapikan bentuk tabel), Data Validation (dropdown, aturan angka, checkbox), dan XLOOKUP (nama serta harga terisi sendiri dari kode).
>
> (bab di sini)
>
> Pakai Excel lama tanpa XLOOKUP? Coba INDEX + MATCH, idenya sama.
>
> Seri Fondasi Kerja Google Sheets. Semua data di video fiktif.

## Yang perlu Anda putuskan saat review

1. **Durasi ±9–10 menit** sudah pas, atau mau dipangkas ke ±8 menit (urutan pangkas di atas)?
2. **Bonus** batas tanggal (`b2j`) dan dropdown kode (`b3n`) dipertahankan? Keduanya belum ada di Reels, jadi jadi nilai tambah untuk penonton YouTube.
3. **INDEX + MATCH** disebut sekilas di rangkuman (`r3`), atau cukup di deskripsi?
4. **Lottie panah** ±12 momen dengan tiga animasi baru (panah lengkung merah, panah loop toska, lingkaran coretan merah): sudah pas, atau mau warna lain (misalnya semua toska/pastel)?
5. **Slug** `Antisalah` setuju?

## Catatan produksi (26 Nov 2026)

Keputusan review dipakai bawaannya, karena belum dijawab: durasi ±10 menit tanpa dipangkas, bonus `b2j` dan `b3n` tetap ada, INDEX + MATCH disebut di `r3`, warna panah merah/toska, slug `Antisalah`.

**Beda dari naskah di atas:**
- **Tab `Laporan`:** tiga kotak cabang ditumpuk ke bawah, tidak berdampingan, supaya muat di satu layar (25 baris). Judul gabung `A1:H1` dilepas lewat Format → Merge cells → Unmerge.
- **Hook:** kilas maju di jendela terpisah. Isinya file minggu ini yang berantakan, lalu file yang sudah jadi.
- **Kartu bab:** sapuan kuasnya dibuat dengan SVG, bukan Lottie, karena kandidat Lottie kuas ternyata berbentuk zig-zag. Ikon Lottie-nya:
  - tabel: `ikon-tabel` (diwarnai ungu);
  - perisai: `ikon-perisai`;
  - kaca pembesar: `ikon-cari`;
  - Uji coba: `berhasil`.
- **Dropdown dari tab Daftar:** cukup ditunjukkan di panel (`Daftar!A2:A4`). Kamera tidak pindah ke tab Daftar.
- **`b3g`:** tiga pertanyaan XLOOKUP tampil sebagai tiga kartu pastel bertumpuk.
- **`b3h`:** bagian rumus diberi sorotan pastel di bilah rumus (`sheet.fxmark`), bukan sorotan di tab Menu.
- **CTA:** tidak ada pratinjau Long 2 (pivot). Cukup kartu "Subscribe · Next: dari data ke laporan".

**Angka di layar** (dari mesin rumus, dicek di `test/antisalah.test.ts`):

| Bagian | Angka |
|---|---|
| Latte Jakarta minggu lalu | 354 |
| Contoh SUM yang dobel | 216 = 2 × 108 |
| Latte Jakarta minggu ini | 97 → 260 → 300 |
| Omzet minggu ini | 27.790.000 |
| Omzet setelah HPP tersisip | 10.823.000 |
| Dengan cold brew | 28.078.000 |
| Setelah uji coba | 28.438.000 (+360.000) |

**Bab YouTube** (dari `vo.json`):

```
0:00 Hook
0:23 Peta jalan: 3 langkah
0:43 Data Formatting: file cantik yang ngga bisa dihitung
2:59 Data Validation: dropdown, aturan angka, checkbox
5:26 XLOOKUP: nama dan harga terisi sendiri
8:15 Uji coba: isi satu baris dari nol
8:57 Rangkuman
```

**Revisi 1 (permintaan user, 26 Nov 2026):**
- **Suara:** tiap fase punya ekspresi sendiri lewat `phases` di `voice.json`:
  - hook: tajam;
  - intro: guru yang upbeat;
  - cerita: pendongeng ekspresif;
  - bab 1–3: penjelas yang jernih dan bersemangat, nuansa beda per bab;
  - uji coba: demo yang lincah;
  - rangkuman: tenang dan puas;
  - CTA: hangat.
- **Ilustrasi Lottie** di delapan momen cerita, masing-masing dengan balon ucapan atau keterangan:
  - tiga admin (hook dan `b2a`);
  - bos bertanya (`b1b`);
  - bingung (`b1c`);
  - bersih-bersih (`b2c`);
  - admin mengetik (`b3a`, `b4a`);
  - admin gudang (`b3e`).
- **Badge sesi** di kiri atas: Data Formatting, Data Validation, XLOOKUP, Uji coba, Rangkuman.
- **Rumus di rangkuman** dipindah ke kartu rumus (monospace, berwarna) supaya tidak keluar dari kartu.

**Belum:**
- musik (belum ada berkas musik YouTube di `public/audio`);
- suara belum didengar telinga manusia;
- klaim 🟡 di *Cek fakta* belum diuji di Sheets asli.


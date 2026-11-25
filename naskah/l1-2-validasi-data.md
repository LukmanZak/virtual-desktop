# Naskah Reels L1-2: "Cegah salah ketik sebelum terjadi"

Status: **disetujui, diproduksi** (25 Nov 2026). Episode `Validasi` (`src/episodes/validasi/`), portrait saja, suara Achird (10 adegan, kecocokan transkrip 92–100%; yang 92% karena "jkt" dibaca "je-ka-te" dan "tiga ratus" ditranskrip "300"), video ±101 dtk. Keputusan review dipakai bawaan: hook "angkanya... bohong!", adegan checkbox **dipertahankan**, batas tanggal **tidak** masuk naskah, CTA ke L1-3 XLOOKUP. Belum ada musik (sama seperti L1-1).

**Judul layar yang dipakai di video** (gaya Label pastel, berbeda dari subtitle): Rumus benar / angka meleset · Latte · Jakarta / minggu ini → Rumus: 97 / Kasir: ±300 · Satu kota / empat tulisan · Ngga usah ngetik / tinggal pilih → Yang salah / ketandai merah · 260 / masih bolong 40 → Ada yang / ngumpet · "40 cup" / bukan angka → Teks / ngga dijumlah · Harus angka / ≥ 0 → Ditolak / sebelum masuk · Iya? Y? YA? → Cukup / centang · Rumus sama / 97 → 300 → Cegah salahnya / sebelum diketik · Kode → nama, harga / isi sendiri? → Follow / next: isi otomatis.

Modul kedua Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md), lanjutan langsung dari CTA L1-1 ("jkt? Jakarta? DKI Jakarta?").

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | ±1:20 (180 kata; 69–90 dtk pada 2,0–2,6 kata/dtk; L1-1 dengan 172 kata jadi ±85 dtk) |
| Suara | **Achird**, bahasa Indonesia santai, gaya `voice.json` sama dengan `DataRapi` |
| Kasus | Admin tiga cabang Kopi Senja mengisi **satu sheet penjualan harian bersama**. Bos menanyakan penjualan latte Jakarta minggu ini; rumusnya benar, tapi angkanya jauh di bawah kenyataan karena **isiannya tidak seragam** |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook → Tanya/tunda → Bongkar (tulisan cabang beda-beda → dropdown) → Rehook (masih kurang 40) → Bongkar (angka yang ternyata teks → aturan angka + tolak isian; promo → checkbox) → Jawaban → CTA |
| Beda dengan episode lain | L1-1 membahas **bentuk** tabel. Episode ini membahas **isi sel** saat diketik banyak orang. Membersihkan teks lama dengan rumus (TRIM, PROPER) milik L1-8; di sini data lama cukup dibetulkan lewat dropdown |

**Ide besar:** rumus yang benar tetap memberi jawaban salah kalau orang bebas mengetik apa saja. Jadi jangan bersihkan belakangan, cegah salahnya sejak diketik. Satu angka di layar menjadi benang merah: **97 → 260 → 300**, dan rumusnya tidak diubah sama sekali.

Alurnya mengalir tanpa nomor:
- satu kota ditulis empat cara, jadi rumus menganggapnya empat cabang → dropdown dari daftar cabang, isian lama yang salah langsung ditandai;
- sudah rapi, tapi masih kurang 40 → ada "40 cup" yang ternyata teks → aturan "harus angka, ≥ 0" dan tolak isian dengan pesan;
- kolom Promo berisi iya/y/YA → checkbox.

## Data di layar (sketsa, untuk direview)

Tab `Input Harian`, tabel bernama `Harian`, satu minggu (Senin 16 – Minggu 22 Nov 2026), diisi admin Bandung, Jakarta, dan Yogyakarta. Baris latte Jakarta (yang menjadi kasus):

```
Tanggal   Cabang          Produk   Jumlah    Promo
16 Nov    Jakarta         Latte        52    Tidak
17 Nov    jkt             Latte        48    iya
18 Nov    Jakarta         Latte        45    Tidak
19 Nov    DKI Jakarta     Latte        41    tdk
20 Nov    "Jakarta "      Latte        38    y
21 Nov    Jakarta         Latte    40 cup    YA
22 Nov    Jkt             Latte        36    Tidak
```

Ditambah baris Bandung dan Yogyakarta (latte, kopi susu, americano) supaya sheet terlihat ramai dan nyata. Tab `Daftar` berisi tiga nama cabang resmi: Bandung, Jakarta, Yogyakarta.

Angka yang muncul di layar (semua dihitung mesin rumus, bukan diketik):

| Saat | Hasil `SUMIFS` latte Jakarta | Kenapa |
|---|---|---|
| Awal | **97** | Hanya 16 dan 18 Nov yang cocok persis "Jakarta" dan berisi angka |
| Setelah dropdown | **260** | Semua cabang sudah "Jakarta", tetapi "40 cup" masih teks |
| Setelah aturan angka | **300** | "40 cup" diganti 40 |

Angka asli ditulis satu kali di `src/episodes/<slug>/data.ts` dan dipakai video serta uji.

## Adegan

Waktu perkiraan (2,2 kata/dtk + jeda kecil). Judul layar gaya **Label pastel** (`ttl` variant 1, top ±1150) dan **sengaja berbeda dari subtitle**. Tanpa judul langkah bernomor.

| # | Waktu | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:05 | HOOK | Rumus ini ngga salah. Datanya juga lengkap. Tapi angkanya... bohong! | Rumus benar / angka meleset | Langsung di tab `Input Harian` (tanpa layar pembuka). Kamera dekat ke sel hasil di atas tabel: rumus `SUMIFS` terlihat di bilah rumus, hasil **97**. Pada "bohong!" sel hasil berdenyut merah muda. |
| 2 | 0:05–0:16 | TANYA / TUNDA | Bos nanya, minggu ini Jakarta jual berapa latte? Rumus bilang sembilan puluh tujuh. Padahal kasirnya yakin, tiga ratusan. Dua ratus cup ilang ke mana? | Latte · Jakarta · minggu ini → Rumus: 97 / Kasir: ±300 | Kamera turun menyapu tabel. Kursor menunjuk baris latte Jakarta satu per satu; baris yang **tidak** ikut terhitung memudar sedikit. Tidak dijelaskan dulu kenapa. |
| 3 | 0:16–0:27 | BONGKAR | Coba lihat kolom cabang. Ada Jakarta, jkt, DKI Jakarta, sampe Jakarta pakai spasi di belakang. Buat kita sama aja. Buat rumus? Itu empat cabang beda. | Satu kota / empat tulisan | Zoom ke kolom Cabang. Empat variasi tulisan disorot bergantian (pastel berbeda per variasi). Pada "Jakarta pakai spasi", kursor teks berkedip **setelah** spasi supaya spasinya kelihatan. |
| 4 | 0:27–0:35 | BONGKAR | Jadi jangan kasih kesempatan ngetik. Kasih dropdown aja. Isian lama yang salah langsung ketandai, tinggal benerin. | Ngga usah ngetik / tinggal pilih | Blok kolom Cabang → Data → Data validation → panel kanan: *Dropdown (from a range)* `Daftar!A2:A4`, warna chip pastel per cabang. Klik Done: sel berubah jadi chip berwarna; sel jkt/DKI Jakarta/"Jakarta "/Jkt mendapat **segitiga merah** di pojok. Kursor membetulkan keempatnya lewat dropdown. Sel hasil berubah **97 → 260**. |
| 5 | 0:35–0:41 | REHOOK | Udah beres semua... kok masih kurang empat puluh? Berarti ada satu lagi yang ngumpet. | 260 / masih bolong 40 | Kamera kembali ke sel hasil 260, angka "300" dari kasir muncul samar di sebelahnya, lalu kamera pelan menyisir kolom Jumlah. |
| 6 | 0:41–0:49 | BONGKAR | Nah, ketemu. Ada yang nulis empat puluh cup. Kelihatannya angka, padahal teks. Dan rumus nyuekin teks. | "40 cup" / dibaca teks | Zoom ke sel `40 cup` (rata kiri, beda dengan angka lain yang rata kanan). Bilah rumus menampilkan isinya. Sel disorot. |
| 7 | 0:49–0:59 | BONGKAR | Jadi kolom jumlah dikasih aturan: harus angka, ngga boleh minus. Terus pilih tolak isian. Ada yang ngetik cup lagi? Langsung ditolak. | Harus angka / ≥ 0 → Ditolak / sebelum masuk | Panel Data validation untuk kolom Jumlah: *Greater than or equal to* `0`, *Advanced options → Reject the input*, teks bantuan "Isi angka saja, tanpa satuan". Sel `40 cup` diganti 40 → hasil **260 → 300**. Lalu kursor mengetik `35 cup` di baris baru → dialog penolakan muncul. |
| 8 | 0:59–1:05 | BONGKAR | Kolom promo juga sama, ada iya, y, YA. Ganti checkbox aja, tinggal centang. | Iya? Y? YA? → Cukup / centang | Kolom Promo disorot (iya, y, YA, tdk). Insert → Checkbox; kolom berubah jadi kotak centang, baris promo tercentang. |
| 9 | 1:05–1:15 | JAWABAN | Sekarang lihat rumusnya. Ngga diubah sama sekali, tapi angkanya jadi tiga ratus! Jadi, rumus yang bener butuh isian yang seragam. Caranya? Jangan biarin orang ngetik bebas. | Rumus sama / 97 → 300 → Cegah salahnya / sebelum diketik | Kamera ke sel hasil: bilah rumus memperlihatkan `=SUMIFS(Harian[Jumlah]; Harian[Cabang]; "Jakarta"; Harian[Produk]; "Latte")` persis seperti di adegan 1; hasil **300**. Kamera lebar: tabel dengan chip cabang berwarna, angka rata kanan, checkbox. |
| 10 | 1:15–1:21 | CTA | Next, nama sama harga produk keisi sendiri, cukup dari kodenya. Follow, biar ngga ketinggalan! | Follow / next: isi otomatis | Kursor mengetik kode `LT01` di kolom baru; kolom Nama dan Harga di sebelahnya masih kosong dengan garis putus-putus (pengantar L1-3 XLOOKUP). |

Jika melewati ±1:25 setelah TTS, pangkas dengan urutan ini:
1. Buang adegan 8 (checkbox) dan pindahkan checkbox ke caption Instagram. Hemat ±13 kata.
2. Buang "Dua ratus cup ilang ke mana?" di adegan 2, ganti "Kok bisa?".
3. Buang "Buat kita sama aja." di adegan 3.

Jika terlalu pendek, tambahkan di adegan 4: "Warnanya juga bisa beda per cabang, sekali lirik langsung kebaca."

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum merekam.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| "jkt", "DKI Jakarta", "Jakarta " (spasi di belakang) tidak cocok dengan kriteria "Jakarta" di `SUMIFS` | ✅ / 🟡 | `SUMIFS` mencocokkan seluruh isi sel. **Huruf besar-kecil tidak dibedakan**, jadi "jakarta" kecil justru **ikut terhitung**; karena itu contoh di layar tidak memakai "jakarta". Spasi di belakang: uji sekali di Sheets. |
| "Rumus nyuekin teks" ("40 cup" tidak ikut dijumlah) | ✅ | `SUM`/`SUMIFS` melewati sel berisi teks di rentang jumlah. |
| Data validation → *Dropdown (from a range)* | ✅ | [Dokumentasi validasi data](https://support.google.com/docs/answer/186103). |
| Warna chip per pilihan dropdown | 🟡 | Ada untuk dropdown baru; cek apakah warna juga bisa diatur untuk *from a range* di Sheets Anda. Bila tidak, pakai *Dropdown* biasa (daftar diketik) dan naskah tetap sama. |
| "Isian lama yang salah langsung ketandai" (segitiga merah) | ✅ | Sheets menandai sel yang melanggar aturan dengan segitiga merah di pojok dan keterangan saat diarahkan kursor. |
| Aturan *Greater than or equal to 0* menolak "40 cup" | ✅ / 🟡 | Teks bukan angka, jadi melanggar aturan. Uji juga apakah angka desimal (mis. 2,5) perlu diizinkan; untuk cup biasanya tidak. |
| *Reject the input* + teks bantuan sebagai pesan penolakan | 🟡 | Pilihan *Reject the input* ada di *Advanced options*. Isi dialog penolakan (apakah menampilkan teks bantuan kustom) dicek dulu supaya tiruan dialog di video mirip. |
| Insert → Checkbox, nilai TRUE/FALSE | ✅ | Sel berisi teks lama ("iya", "y") tidak otomatis jadi centang; di video kolom diganti bersih. Langkah nyatanya: hapus isi lama, sisipkan checkbox, centang yang promo. |
| Validasi bisa dilewati dengan tempel (Ctrl+V) dari tempat lain | 🟡 | Tempel biasa bisa ikut menyalin aturan sumber dan menimpa aturan di sel tujuan. **Tidak diucapkan** di video; cocok untuk balasan komentar atau L1-8 (proteksi). |
| `Harian[Jumlah]` (rujukan tabel) | ✅ | Gaya yang sama dengan L1-1 (`Penjualan[...]`). Tab hanya berisi satu minggu, jadi rumus tidak butuh syarat tanggal. |

## Kebutuhan produksi (bila naskah disetujui)

- **Sudah ada dan bisa dipakai ulang:** panel samping `sheet.panel` ("Data validation rules", dari episode Otomatis), dropdown sel `sheet.dropdown` (Dashboard), `sheet.table` + rujukan tabel (DataRapi), `sheet.menu` dengan submenu, `sheet.dialog`, judul `ttl` variant 1, subtitle kata-aktif.
- **Tampilan Sheets baru:**
  - chip dropdown berwarna di dalam sel (bukan hanya popup);
  - **segitiga merah** penanda isian tidak valid + keterangan saat kursor di atasnya;
  - dialog penolakan validasi ("There was a problem" + pesan);
  - **checkbox di sel** (juga dibutuhkan E1, C1);
  - perataan sel: teks rata kiri, angka rata kanan (supaya "40 cup" terlihat beda). Cek dulu apakah sudah ada.
- **Mesin rumus:** pastikan `SUMIFS` **tidak memangkas spasi** isi sel saat mencocokkan (di `formula.ts` ada beberapa `trim()`), tetap tidak membedakan huruf besar-kecil, dan melewati teks di rentang jumlah. Tambah uji untuk ketiganya, termasuk deret 97 → 260 → 300.
- **Slug episode:** usul `Validasi` (tanpa garis bawah), portrait saja.
- **Portrait:** tabel 5 kolom lebih lebar dari irisan ±607 px; adegan kolom Cabang/Jumlah/Promo memakai target sempit per kolom (`targetP`), panel kanan memakai `sheets:panelhead`.

## Catatan suara (Achird)

- Pakai `style` dari `src/episodes/datarapi/voice.json` (santai, ngobrol dengan teman), `delivery` per adegan.
- Kata yang rawan salah baca: **jkt** (tulis fonetik "je-ka-te" di naskah TTS saja), **DKI**, **dropdown**, **checkbox**, **Next**, **Follow**, **cup**.
- Angka diucapkan sebagai kata ("sembilan puluh tujuh", "tiga ratus") supaya TTS tidak membaca "97" aneh.
- Nada per adegan:
  - adegan 1: tenang, lalu jeda dan tajam di "bohong!";
  - adegan 2: penasaran, nada heran di "Dua ratus cup ilang ke mana?";
  - adegan 3: menahan tawa di "Buat rumus? Itu empat cabang beda.";
  - adegan 5: pelan, curiga, seperti detektif;
  - adegan 6: "Nah, ketemu." puas;
  - adegan 9: lega di "tiga ratus!", lalu tenang di pelajaran penutup.

## Caption Instagram (dipakai, versi singkat)

Bos nanya Jakarta jual berapa latte, rumusnya jawab 97. Padahal aslinya 300 😅

Ternyata bukan rumusnya yang salah, tapi isiannya: jkt, DKI Jakarta, "40 cup"... Pakai dropdown, aturan angka, sama checkbox biar ngga ada yang bisa ngetik bebas lagi.

Simpan buat nanti, dan follow buat episode berikutnya!

#googlesheets #spreadsheet #tipskerja #validasidata

### Caption draf awal

Rumusnya bener, tapi angkanya kok kecil banget? Bisa jadi bukan rumusnya yang salah, tapi isiannya: Jakarta, jkt, DKI Jakarta, "40 cup"...

Jangan bersihin belakangan. Cegah dari awal pakai dropdown, aturan angka, dan checkbox.

Seri Fondasi Kerja Google Sheets, eps 2. Data di video fiktif.

#googlesheets #spreadsheet #tipskerja #admin #validasidata

## Alternatif hook

- "Tiga admin, satu sheet, dan Jakarta ditulis empat cara."
- "Rumusnya udah bener. Yang bikin salah... orang yang ngetik."

## Yang perlu Anda putuskan saat review

1. **Hook** "angkanya... bohong!" dengan deret 97 → 300 sudah cukup memancing, atau pakai salah satu alternatif?
2. **Adegan checkbox** (8) dipertahankan (modul jadi lengkap: dropdown, angka, checkbox) atau dibuang supaya durasi ±1:10?
3. **Batas tanggal** (mis. tanggal tidak boleh di masa depan) ada di rencana modul tapi tidak masuk naskah supaya tidak terlalu panjang. Cukup disebut di caption, atau perlu satu kalimat di adegan 7?
4. **CTA** mengarah ke L1-3 XLOOKUP sesuai urutan. Setuju?

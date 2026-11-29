# Naskah Reels L1-8: "Rapiin teks hasil copy-paste"

Status: **diproduksi** (28 Nov 2026): episode `Teks` (`src/episodes/teks/`), suara Achird, 3 meme, tanpa musik, durasi nyata **2:08** (`out/teks-9x16.mp4`). Revisi dari draf: meme Minion dan *75 Years Later* dibuang, Ron pindah ke setelah adegan 1b, *Who are you?* (Kazoo Kid) setelah rehook 5a, narasi 3–4 disusun ulang, pembuka desktop + notifikasi chat bos, tab wa.me diganti **tiruan WhatsApp Web**. Beberapa judul layar diganti supaya tidak sama dengan subtitle (mis. *Satu-satu?*, *Pakai rumus?*, *Nama beres*, *Error hilang*, *Semua 628…*, *Satu klik*); label bonus di F2/F3, angka di G2/G3.

Ini modul kedelapan (terakhir) Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md). Episode ini menyambung CTA L1-7 ("rapiin teks hasil copy-paste yang berantakan"), yang menampilkan sel `  budi SANTOSO ` dan `0812-3456 7890` bergoyang. Modul ini prasyarat F1 (bersih-bersih data marketplace) dan dipakai A1 (database karyawan).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920). Kamera zoom ke bagian virtual desktop yang sedang dipakai |
| Durasi | 187 kata. Dengan kecepatan Achird di L1-7 (±1,9 kata/dtk), narasinya ±98 dtk. Ditambah 3 meme (±11 dtk) dan jeda visual (notifikasi di pembuka ±1 dtk, CTA enam kartu jalur ±2 dtk lebih), totalnya **±2:01**, lebih panjang dari L1-7 (1:51). Urutan pangkas ada di bawah tabel adegan |
| Suara | **Achird** (TTS Gemini), tanpa wajah, gaya `voice.json` sama dengan `HariKerja`. Saat meme tampil, narasi **berhenti** dan yang terdengar suara asli meme |
| Meme | **3 sisipan** dari `naskah/meme/`, semuanya **belum pernah dipakai** di seri Sheets: frustrasi melihat data berantakan (akhir hook, setelah adegan 1b), heran melihat error yang tiba-tiba muncul (rehook, setelah adegan 5a), dan takjub chat langsung kebuka (jawaban). Detailnya di bagian *Meme* |
| Kasus | Kopi Senja punya grup WA member. Bos minta promo dikirim ke semua member lewat WA. Daftar member di sheet adalah **hasil copy-paste dari grup**: spasi nyasar, huruf besar-kecil campur, nomor HP ditulis dengan strip, titik, kurung, spasi, awalan 62, dan dua nomor yang **nol depannya hilang** karena dianggap angka oleh Sheets |
| Aplikasi di layar | Desktop macOS + notifikasi chat bos (pembuka), lalu Chrome + Google Sheets, dan tab **WhatsApp Web** (tiruan kode, tanpa logo resmi) setelah tautan wa.me diklik |
| Struktur | Hook (data berantakan + meme *Ron buang komputer*) → Tanya/tunda (diketik ulang?) → Bongkar (nama: TRIM + PROPER) → Bongkar (HP: REGEXREPLACE) → Rehook (dua baris #VALUE! + meme *Who are you?*) → Bongkar (nol hilang, `&""`) → Bongkar (awalan 62) → Jawaban (HYPERLINK wa.me, diklik, chat kebuka + meme *Kung Fu Panda*) → Bonus (UNIQUE: 8 member ternyata 7) → Pelajaran → CTA (Level 1 tamat, penonton memilih jalur kerja lewat komentar) |
| Beda dengan episode lain | L1-5 sampai L1-7 mengolah angka dan tanggal. Episode ini mengolah **teks**. Jebakannya kebalikan L1-7: di L1-7 teks dibaca sebagai tanggal (bagus), di sini nomor HP dibaca sebagai angka (nol depannya hilang) |

**Ide besar:** data berantakan tidak perlu diketik ulang. Satu rumus merapikan satu kolom, ditarik ke bawah. Benang merahnya adalah **nomor HP Budi**:

**`0812-0000 1001` dan `81200001001` (dua tulisan, satu orang) → `6281200001001` (seragam) → link *Chat* yang membuka WA → UNIQUE: Budi ternyata terdaftar dua kali**

Alurnya mengalir tanpa nomor:
- bos minta promo lewat WA, datanya hasil copy-paste → ngetik ulang tiga ratus baris itu lama;
- nama dirapikan TRIM + PROPER → nomor dirapikan REGEXREPLACE, tapi dua baris error karena nol depannya hilang dan Sheets menganggapnya angka → `&""` mengubahnya jadi teks → awalan diseragamkan ke 62;
- HYPERLINK ke wa.me → klik, chat kebuka → bonus UNIQUE: setelah rapi, data dobel ketahuan.

## Data di layar

**Tab `Member`**, rentang A1:E9. Kolomnya **Nama (A, mentah) | HP (B, mentah) | Nama rapi (C) | WA (D) | Chat (E)**. Kolom A dan B adalah hasil tempel dari grup; C, D, E diisi rumus.

| Baris | Nama (mentah) | HP (mentah) | Jenis isi B | Nama rapi `PROPER(TRIM())` | WA (rumus akhir) |
|---|---|---|---|---|---|
| 2 | `␣␣budi SANTOSO␣` | `0812-0000 1001` | teks | Budi Santoso | `6281200001001` |
| 3 | `SITI rahma` | `62 813 0000 2002` | teks | Siti Rahma | `6281300002002` |
| 4 | `dewi␣␣lestari` | `85600003003` | **angka** (diketik `085600003003`) | Dewi Lestari | `6285600003003` |
| 5 | `andi wijaya` | `0857.0000.4004` | teks | Andi Wijaya | `6285700004004` |
| 6 | `RINA` | `(0821) 0000 5005` | teks | Rina | `6282100005005` |
| 7 | `Budi Santoso` | `81200001001` | **angka** (diketik `081200001001`) | Budi Santoso | `6281200001001` |
| 8 | `␣␣agus␣␣` | `0878 0000 6006` | teks | Agus | `6287800006006` |
| 9 | `maya sari PUTRI` | `0896-0000-7007` | teks | Maya Sari Putri | `6289600007007` |

`␣` = spasi. Nomor contoh sengaja berpola `0000` supaya kecil kemungkinan milik orang nyata; video tidak pernah menampilkan isi chat. Baris 2 dan 7 adalah orang yang sama (nomor sama setelah dirapikan). Baris 4 dan 7 tampil rata kanan di kolom B (ciri angka), baris lain rata kiri.

Rumus akhir (diketik di baris 2 lalu ditarik ke bawah):

```
C2  =PROPER(TRIM(A2))
D2  =REGEXREPLACE(B2; "\D"; "")                                  ← adegan 4: baris 4 dan 7 jadi #VALUE!
D2  =REGEXREPLACE(B2&""; "\D"; "")                               ← adegan 5b: semua baris angka saja
D2  =REGEXREPLACE(REGEXREPLACE(B2&""; "\D"; ""); "^(62|0)?"; "62")   ← adegan 6: seragam 62
E2  =HYPERLINK("https://wa.me/"&D2; "Chat")
G2  =COUNTA(UNIQUE(B2:B9))  → 8      G3  =COUNTA(UNIQUE(D2:D9))  → 7   ← bonus
```

Rumus D2 diketik bertahap (hanya bagian yang berubah, `sheet.type {from}` seperti episode Query). Rumus terpanjang 64 karakter, jadi di kartu rumus besar ditulis dua baris (`REGEXREPLACE(` dalam / luar).

Syarat data (akan diuji):

| Syarat | Kenapa |
|---|---|
| Kolom C, D, E dan angka 8 → 7 dihitung mesin rumus, sama dengan tabel di atas | Hasil di layar dihitung, bukan diketik |
| Tepat dua baris (4 dan 7) #VALUE! di adegan 4, dan keduanya angka di kolom B | Penonton melihat penyebabnya memang "nol hilang, jadi angka" |
| Setelah `&""` semua baris berisi angka saja; setelah awalan 62 semua baris diawali `628` | Tiga bentuk awalan (0, 62, tanpa awalan) semuanya terwakili dan seragam |
| `COUNTA(UNIQUE(B2:B9))` = 8, `COUNTA(UNIQUE(D2:D9))` = 7 | Duplikat hanya ketahuan setelah data dirapikan |
| Nama rapi tidak ada yang berspasi ganda atau berspasi di ujung | TRIM bekerja seperti Sheets (ujung + spasi berulang) |

## Adegan

Waktu perkiraan dari kecepatan Achird di L1-7 (±1,9 kata/dtk) ditambah jeda kecil. Judul layar memakai gaya **Label pastel** (`ttl` variant 1) dan **sengaja berbeda dari subtitle**. Posisi judul mengikuti aturan tata letak `CLAUDE.md`: mengetik di sel/bilah rumus → judul **bawah**; tampilan seluruh tabel → judul **atas**. Rumus ditampilkan di **kartu rumus besar** di bawah tabel (`fxparts`, bagian menyala sesuai kata VO), seperti L1-7. Nama fungsi dan nama menu Inggris tampil di layar; VO hanya menyebut nama fungsi. Baris **M1–M3** adalah sisipan meme: narasi diam, layar polos (latar hitam, klip di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi atau SFX), dan suara asli meme terdengar.

| # | Durasi | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1a | 7 dtk | HOOK | Bos nge-chat: kirim promo ke semua member lewat WA. Dibuka... datanya begini. | Pesan dari bos (bawah) → Daftar member (atas) | Detik 0: **desktop macOS** biasa (wallpaper, jam `Jum 10.05`, dua-tiga ikon file di kanan seperti *Menu baru.pdf*, *Foto promo.png*), kursor diam. Detik ±0,4: **notifikasi chat masuk** dari kanan atas dengan bunyi *ding* (kejadian `notif`, ikon `chat.svg`): judul *Pak Bos*, baris 1 *Promo akhir bulan kirim ke semua member WA ya*, baris 2 *Datanya di sheet Member Kopi Senja*. Kamera portrait menyorot notifikasi supaya teksnya terbaca. Di kata "Dibuka", kursor ke notifikasi dan **klik** → notifikasi menghilang, Chrome terbuka langsung di tab `Member`. Di "datanya begini", kamera seluruh tabel: kolom A dan B mentah |
| 1b | 8 dtk | HOOK | Spasinya nyasar, hurufnya campur aduk. Nomornya ada strip, titik, kurung... ada yang nol depannya ilang. | Hasil copy-paste (atas) | Sorotan bergiliran sesuai kata: spasi di A2/A8 (titik-titik koral kecil menandai spasi), huruf campur A3/A9, lalu B2 (strip), B5 (titik), B6 (kurung), terakhir B4 dan B7 (angka rata kanan) dengan pil *nol hilang* |
| M1 | 3,0 dtk | MEME (frustrasi) | — *(suara meme: komputer dibanting ke tong sampah)* | — | **Parks and Recreation, Ron buang komputer** (`vlipsy-parks-and-recreation-ron-throws-computer-in-the-trash`), potongan detik ±1,4–4,4. Tayang **detik ±13** |
| 2a | 6 dtk | TANYA / TUNDA | Delapan baris sih masih bisa diketik ulang. Kalo member-nya tiga ratus? | Diketik ulang? (atas) | Kursor mengetik ulang A2 satu huruf demi satu huruf, pelan. Lalu baris tabel bertambah cepat ke bawah (gulir) sampai angka baris 300 di kepala baris |
| 2b | 7 dtk | TANYA / TUNDA | Gimana kalo rumus yang ngerapiin, semuanya seragam, dan nomornya tinggal diklik buat chat? | Rumus yang ngerapiin? (atas) | Kembali ke 8 baris. Kolom C, D, E masih kosong, kepala kolomnya disorot lavender. Jawaban belum diberikan |
| 3 | 9 dtk | BONGKAR | Kita mulai dari namanya. TRIM buang spasi yang kelebihan, PROPER benerin huruf besar-kecilnya. Tarik ke bawah... rapi. | TRIM + PROPER (bawah) | C2 diketik `=PROPER(TRIM(A2))`; kartu rumus menyalakan `TRIM(` lalu `PROPER(`. Isi-seret C2 → C9; nama rapi muncul, spasi di A2/A8 tidak ikut |
| 4 | 8 dtk | BONGKAR | Sekarang bagian yang paling ribet, nomornya. REGEXREPLACE buang semua yang bukan angka. Tarik ke bawah... | REGEXREPLACE (bawah) | D2 diketik `=REGEXREPLACE(B2; "\D"; "")`; kartu rumus: `"\D"` disorot dengan label kecil *bukan angka*. Isi-seret D2 → D9 |
| 5a | 2 dtk | REHOOK | Lho, dua baris error? | #VALUE! (atas) | D4 dan D7 berisi `#VALUE!` dengan segitiga merah; kursor diam di atas D4, keterangan galat Sheets muncul (`sheet.tip`) |
| M2 | 3,9 dtk | MEME (heran) | — *(suara meme: "Wait a minute... who are you?")* | — | **Kazoo Kid, *Wait a minute... who are you?*** (`vlipsy-you-on-kazoo-who-are-you`), potongan detik ±1,6–5,5: awal klip (anak berjalan, hening) dibuang, mulai tepat sebelum "Wait a minute" |
| 5b | 12 dtk | BONGKAR | Dua nomor ini diketik tanpa strip, jadi Sheets nganggep angka, nol depannya dibuang. REGEX cuma mau teks. Tambahin dan kutip kutip di belakangnya, beres. | Nol hilang = angka (atas) → `&""` = jadi teks (bawah) | B4 dan B7 disorot (rata kanan, pil *angka*). Kursor ke D2, bagian `B2&""` disisipkan (`sheet.type {from}`); kartu rumus menyalakan `&""` butter. Isi-seret ulang → D4, D7 terisi `85600003003`, `81200001001` |
| 6 | 8 dtk | BONGKAR | Terakhir awalannya. Nol di depan, enam dua, atau kosong, semuanya jadi enam dua. Sekarang seragam. | Semua jadi 62 (bawah) → Seragam (atas) | D2 disunting lagi: dibungkus `REGEXREPLACE(…; "^(62|0)?"; "62")`. Kartu rumus menyalakan `^(62|0)?` dengan label *0 · 62 · kosong*. Isi-seret; kolom D seragam `628…`, angka bergulir dari isi lama |
| 7 | 6 dtk | JAWABAN | Tinggal HYPERLINK ke wa.me plus nomornya. Klik... chat-nya langsung kebuka. | Klik = chat (atas) | E2 diketik `=HYPERLINK("https://wa.me/"&D2; "Chat")`, isi-seret; kolom E berisi tautan biru *Chat*. Kursor klik E2 → kotak pratinjau tautan Sheets → klik URL → tab Chrome baru **WhatsApp Web** (`web.whatsapp.com/send?phone=6281200001001`): chat dengan `+62 812-0000-1001` terbuka, pemberitahuan enkripsi, kolom *Type a message* berkedip (tiruan, tanpa logo resmi) |
| M3 | 4,1 dtk | MEME (takjub) | — *(suara meme: Po teriak, lalu "I think I just peed a little")* | — | **Kung Fu Panda 3, *I think I just peed a little*** (`vlipsy-kung-fu-panda-3-think-i-just-peed-a-little`), klip utuh 4,1 dtk |
| 8 | 9 dtk | BONUS | Bonus: UNIQUE. Sebelum dirapiin, nomor Budi kehitung dua. Sesudah rapi, ketauan dobel. Delapan member, ternyata tujuh. | 8 → 7 member (atas) | Kembali ke tab `Member`. G2 `=COUNTA(UNIQUE(B2:B9))` → **8**, lalu G3 `=COUNTA(UNIQUE(D2:D9))` → **7**. Baris 2 dan 7 disorot butter, garis penghubung di antara D2 dan D7 |
| 9 | 6 dtk | PELAJARAN | Jadi data berantakan ngga usah diketik ulang. Biar rumus yang ngerapiin. | Rumus yang ngerapiin (atas) | Latar krem (`kinbg`). Dua kartu bertumpuk: kiri `␣␣budi SANTOSO␣ · 0812-0000 1001`, panah, kanan `Budi Santoso · 6281200001001` |
| 10 | 13 dtk | CTA | Level satu tamat! Next, pilih jalur kerjanya: HR, keuangan, sales, gudang, guru, atau data analyst? Komen mau yang mana. Yang paling banyak, dibikin duluan! | Level 1 tamat (atas) → Pilih jalurmu (atas) → Komen di bawah (atas) | Latar krem. Delapan kartu kecil modul Level 1 menyala sekilas lalu menyatu jadi satu kartu *Fondasi Kerja ✓*. Dari situ bercabang **enam kartu jalur** sesuai [path belajar](path-belajar-sheets.md), muncul bergiliran sesuai kata VO (tanpa nomor lencana; ikon + nama): *HR & Admin*, *Accounting & Finance*, *Sales & Marketing*, *Gudang & Operasional*, *Guru*, *Data Analyst*. Tiap kartu memuat satu contoh hasil akhirnya dalam huruf kecil (mis. *slip gaji otomatis*, *laporan laba rugi*, *komisi bertingkat*, *titik pesan ulang*, *rapor & remedial*, *data mentah → siap analisis*). Di akhir, ikon gelembung komentar + judul *Follow* kecil, Lottie `lonceng` |

**Hitungan kata:** 12 + 15 + 11 + 13 + 17 + 15 + 4 + 24 + 15 + 10 + 16 + 11 + 24 = **187 kata**, ditambah ±11 dtk meme.

Bila durasinya lewat ±2:00 setelah TTS, pangkas dengan urutan ini:
1. Buang adegan 2a; adegan 2b langsung menyusul meme M1. Hemat ±6 dtk.
2. Potong M3 (*Kung Fu Panda*) ke bagian teriakannya saja (±1,5 dtk) bila kalimat Po ternyata di awal klip. Hemat ±2,5 dtk.
3. Adegan 9 dibuang; CTA langsung menyusul bonus. Hemat 11 kata.

**Nama fungsi dibaca seperti tulisannya.** VO menyebut *TRIM*, *PROPER*, *REGEXREPLACE* (*REGEX* di adegan 5b), *HYPERLINK*, dan *UNIQUE*. Pola `"\D"`, `"^(62|0)?"`, dan `&""` cukup tampil di layar; VO menjelaskan artinya ("semua yang bukan angka", "nol di depan, enam dua, atau kosong", "dan kutip kutip").

## Meme

Ada tiga sisipan: satu menutup hook (detik ±13, setelah daftar masalah), satu di rehook, satu di jawaban. Tidak ada meme di 5 detik pertama (keputusan review 28 Nov). Semuanya klip yang **belum pernah dipakai** di seri Sheets (L1-5: *No God please no*, tepuk jidat, *A Few Moments Later*, *Oh my God wow*; L1-6: *Explosion*, *Emotional Damage*, *Oh my God wow*; L1-7: tepuk jidat, He-he boy, *A Few Moments Later*, *Minions cheer*).

| # | Saat | Klip (`naskah/meme/`) | Durasi dipakai | Suasana |
|---|---|---|---|---|
| M1 | Akhir hook, setelah "ada yang nol depannya ilang." | `vlipsy-parks-and-recreation-ron-throws-computer-in-the-trash-HQ8wdfjM.mp4` | 3,0 dtk (potongan ±1,4–4,4) | Frustrasi: datanya berantakan semua |
| M2 | Rehook, setelah "Lho, dua baris error?" | `vlipsy-you-on-kazoo-who-are-you-kPRpOFg5.mp4` | 3,9 dtk (potongan ±1,6–5,5) | Heran: rumusnya sama, kok dua baris ini error? |
| M3 | Jawaban, setelah "chat-nya langsung kebuka." | `vlipsy-kung-fu-panda-3-think-i-just-peed-a-little-csmzBG9Z.mp4` | 4,1 dtk (utuh) | Takjub: satu klik langsung chat |

Titik potong M1 diambil dari tingkat suara klip (diukur 28 Nov): detik 0–1,4 hening (Ron di meja kerja), bunyi bantingan paling keras di detik ±2,6–3,4. Titik potong M2 juga dari tingkat suara (diukur 28 Nov): detik 0–1,7 hening (anak berjalan lalu menoleh), "Wait a minute" ±1,8–2,8, jeda, "who are you?" ±3,6–5,3. Klip ini 854×480 dengan pita hitam kiri-kanan (gambar aslinya 4:3), jadi pita hitamnya dipangkas dulu dan tampil ±1080×810 di tengah. Kalimat Po di M3 belum ditranskrip; klip dipakai utuh supaya kalimatnya tidak terpotong.

Tampilan meme sama dengan episode Query: latar hitam, klip landscape 1080×541 di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi dan SFX, watermark Vlipsy dipangkas, dan suaranya 1 dB di bawah narasi lalu ikut masterisasi −14 LUFS. Ketiga klip perlu ditambahkan ke `scripts/meme.mjs` (usul nama keluaran: `ron`, `whoru`, `panda`).

## Sorotan dan ilustrasi

| Saat | Sorotan / aset | Fungsi |
|---|---|---|
| Adegan 1a | desktop + notifikasi chat *Pak Bos* (kejadian `notif`, pola episode Laporan), diklik untuk membuka sheet | Siapa yang minta dan kenapa (promo lewat WA), terasa seperti kejadian nyata di laptop |
| Adegan 1b | koral di sel-sel berantakan, pil *nol hilang* di B4/B7 | Daftar masalah, sesuai urutan kata VO |
| Adegan 3, 4, 5b, 6 | kartu rumus `fxparts`, bagian menyala | Arti tiap bagian rumus |
| Adegan 5a | `#VALUE!` + keterangan galat `sheet.tip` | Rehook |
| Adegan 8 | butter di baris 2 dan 7, garis penghubung | Duplikat yang baru ketahuan |

Lottie `lonceng` (CTA) mengikuti pola episode sebelumnya. Tidak ada Lottie lain.

## Riset dan cek fakta

Perilaku di bawah dicek dari dokumentasi (28 Nov 2026). Yang bertanda 🟡 **belum diuji di akun Google Anda**; semuanya bisa dicek di satu sheet uji dalam ±5 menit.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| TRIM membuang spasi di ujung **dan spasi berulang** di tengah | ✅ | [Dokumentasi TRIM Google](https://support.google.com/docs/answer/3094140): "Removes leading, trailing, and repeated spaces in text" |
| TRIM **tidak** membuang spasi tak-putus (non-breaking space, CHAR(160)) | ✅ catatan | [Dokumentasi TRIM](https://support.google.com/docs/answer/3094140); solusinya `TRIM(SUBSTITUTE(A2; CHAR(160); " "))` ([OWOX](https://www.owox.com/blog/articles/trim-clean-t-functions-google-sheets.md)). Teks dari WA Web kadang membawa spasi ini. **Tidak dibahas di video**; cocok untuk balasan komentar "kok TRIM-nya nggak ngefek?" |
| PROPER membesarkan huruf pertama tiap kata dan mengecilkan sisanya | ✅ | `budi SANTOSO` → `Budi Santoso`. Catatan: singkatan jadi aneh (`PT ABC` → `Pt Abc`); data contoh tidak memuat singkatan |
| REGEXREPLACE hanya menerima teks; angka memberi `#VALUE!` | ✅ | [Dokumentasi REGEXREPLACE](https://support.google.com/docs/answer/3098245) dan [Ben Collins](https://www.benlcollins.com/spreadsheets/google-sheets-regex-formulas/). Solusi `B2&""` (tanpa format) atau `TO_TEXT(B2)` ([regular-expressions.info](https://www.regular-expressions.info/googlesheets.html)); dipilih `&""` karena tidak membawa format sel |
| Teks keterangan galat persis ("Function REGEXREPLACE parameter 1 expects text values…") | 🟡 | Kata-kata persisnya tidak ditemukan di dokumentasi; video menirukan perkiraannya. Cek sekali di akun Anda |
| `085600003003` yang diketik/ditempel tanpa pemisah menjadi angka `85600003003` (nol depan hilang, rata kanan) | 🟡 | Perilaku umum Sheets untuk isian angka; cek sekali untuk hasil **tempel** dari WA (bukan ketik) |
| `0812-0000 1001`, `0857.0000.4004`, `(0821) 0000 5005`, `62 813 0000 2002` tetap teks | 🟡 | Ada pemisah/spasi, jadi tidak terbaca angka. `(0821)` dalam kurung kadang dibaca angka negatif bila tanpa spasi; di contoh ada spasi. Awalan `+62` sengaja tidak dipakai karena isian berawalan `+` bisa dibaca sebagai rumus/angka |
| `\D` (bukan digit) dan `^(62|0)?` didukung RE2 di Sheets | ✅ | Sheets memakai RE2 ([Dokumentasi REGEXREPLACE](https://support.google.com/docs/answer/3098245)); `\D` dan grup opsional termasuk sintaks RE2 |
| Link chat WA: `wa.me/` + nomor format internasional **tanpa** `+`, nol depan, kurung, strip | ✅ | [FAQ WhatsApp "click to chat"](https://whatsapp.com/faq/en/general/26000030); contoh dan galat umum di [Sinch](https://sinch.com/blog/whatsapp-link-generator/) dan [Dotdigital](https://marketing.help.dotdigital.com/en/articles/11331301-click-to-chat-for-whatsapp). Nomor harus terdaftar di WA |
| UNIQUE di Google Sheets **peka huruf besar-kecil** ("Budi" ≠ "budi") | ✅ | [Dokumentasi UNIQUE](https://support.google.com/docs/answer/10522653) dan [Info Inspired](https://infoinspired.com/google-docs/spreadsheet/case-insensitive-unique-in-google-sheets/). Karena itu bonus menghitung UNIQUE dari **nomor**, bukan nama: nomor yang sudah dirapikan pasti sama |
| HYPERLINK(url; label) menampilkan label sebagai tautan; klik di Sheets memunculkan pratinjau tautan dulu | ✅ / 🟡 | Fungsinya ✅; tampilan kotak pratinjau di video adalah tiruan perkiraan |
| Proteksi range (Data → Protect sheets and ranges): mode peringatan vs batasi editor; pemilik tidak bisa dikunci | ✅ | [Zapier](https://zapier.com/blog/how-to-lock-cells-google-sheets), [Stony Brook IT](https://it.stonybrook.edu/help/kb/protecting-information-in-google-sheets). **Tidak masuk Reels ini** (lihat keputusan no. 2) |
| Pemisah argumen `;` di locale Indonesia | ✅ | Sama dengan episode sebelumnya |

## Kebutuhan produksi (bila naskah disetujui)

- **Mesin rumus: fungsi teks** `TRIM` (ujung + spasi berulang, bukan CHAR(160)), `PROPER`, `REGEXREPLACE` (RE2 → RegExp JS untuk pola yang dipakai; angka → `#VALUE!` dengan pesan galat), `HYPERLINK` (nilai = label, simpan URL untuk pratinjau), `UNIQUE` (spill, peka huruf), `COUNTA`. Operator `&` sudah ada.
- **Isian angka vs teks di sel**: konstanta `85600003003` dibaca angka (rata kanan), `0812-0000 1001` teks (rata kiri). Cek perataan bawaan sudah begitu.
- **Tampilan galat** `#VALUE!` dengan segitiga merah + `sheet.tip` (sudah ada dari episode XLOOKUP/Query).
- **Tautan di sel**: teks biru bergaris bawah untuk sel HYPERLINK; kotak pratinjau tautan saat diklik (kejadian baru `sheet.linkpop`); tab Chrome baru berisi tiruan WhatsApp Web (aplikasi baru `web` dengan `kind: 'whatsapp'`, `src/apps/web/WaWeb.tsx`). **Sudah dibuat.**
- **Pembuka desktop + notifikasi** (adegan 1a): ikon file desktop (`desk`), notifikasi `notif {title: 'Pak Bos', icon: 'chat.svg'}` + SFX `ding`, sudah ada dari episode Laporan. Yang baru: notifikasi **bisa diklik**. Perlu sasaran kursor `notif:0` di `resolve.ts`, notifikasi keluar saat diklik, lalu `open('chrome')` langsung ke tab `Member`. Kamera portrait ke pojok kanan atas (notifikasi selebar 430 px, muat di irisan ±607 px); judul layar di **bawah** selama notifikasi supaya tidak menutupinya. Tes tata letak: kursor diam dan titik klik di notifikasi tidak tertutup judul/subtitle.
- **Penanda spasi** di adegan 1b: titik koral kecil di posisi spasi berlebih (bisa sebagai varian `sheet.mark` atau overlay kecil).
- **Kartu rumus dua baris** untuk rumus D2 terpanjang (`fxparts` perlu dukungan baris baru).
- **Kartu CTA** (overlay baru): 8 kartu modul Level 1 yang menyatu jadi *Fondasi Kerja ✓*, lalu 6 kartu jalur A–F dengan ikon (`public/logos` atau ikon garis sederhana) dan contoh hasil, muncul sesuai kata VO; ikon gelembung komentar. Tanpa nomor/lencana.
- **Uji (`test/teks.test.ts`)**: hasil C/D/E sama dengan tabel data; tepat baris 4 dan 7 `#VALUE!` sebelum `&""`; semua D diawali `628` setelah langkah awalan; 8 → 7; TRIM tidak menyisakan spasi ganda; meme polos.
- **Data**: `src/episodes/<slug>/data.ts` berisi `MEMBER` (nama + HP mentah + jenis isi) ditulis sekali.
- **Meme**: tambahkan `ron` (1,4–4,4), `whoru` (1,6–5,5, pita hitam dipangkas ke 4:3), dan `panda` (utuh) ke `scripts/meme.mjs`.
- **Slug episode**: usul `Teks`, portrait saja, `layoutCheck: true`, `hideDock: true`, `clock: 'Jum 10.05'`.

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/harikerja/voice.json`, `delivery` per adegan.
- Pelafalan: **TRIM** "trim", **PROPER** "pro-per", **REGEXREPLACE** "re-jeks ri-pleis", **REGEX** "re-jeks", **HYPERLINK** "hai-per-link", **UNIQUE** "yu-nik", **wa.me** "we-a titik mi", **WA** "we-a", **next**, **follow**, **member**. "dan kutip kutip" dibaca pelan supaya terdengar sebagai simbol.
- Angka sebagai kata ("enam dua", "tiga ratus", "empat puluh").
- Nada per adegan:
  - 1a: santai bercerita di "Bos nge-chat", jeda kecil di "Dibuka...", lalu pasrah di "datanya begini.";
  - 1b: cepat seperti mengabsen masalah, makin kesal sampai "nol depannya ilang" (meme M1 menyambung);
  - 2a: santai lalu panik kecil di "tiga ratus?";
  - 2b: penasaran dan menggoda;
  - 3: santai mengajak di "Kita mulai dari namanya", puas pendek di "rapi";
  - 4: sedikit menghela di "yang paling ribet", lalu yakin;
  - 5a: kaget pendek, nada bingung (meme M2 menyambung);
  - 5b: tenang menjelaskan, sedikit puas di "beres";
  - 6: cepat, puas di "seragam";
  - 7: pelan di "Klik...", lalu antusias (meme M3 menyambung);
  - 8: cepat, kaget kecil di "ternyata tujuh";
  - 9: tenang;
  - 10: ceria, bangga di "Level satu tamat!"; daftar jalur dibaca berirama dengan jeda kecil di tiap koma; mengajak dan akrab di "Komen mau yang mana".

## Caption Instagram

```
Data member dari grup WA? Jangan diketik ulang 👇

Nama:  =PROPER(TRIM(A2))
HP:    =REGEXREPLACE(REGEXREPLACE(B2&""; "\D"; ""); "^(62|0)?"; "62")
Chat:  =HYPERLINK("https://wa.me/"&D2; "Chat")

Kenapa ada &""? Nomor yang diketik tanpa strip dibaca Sheets sebagai angka, nol depannya hilang, dan REGEX cuma mau teks.
TRIM nggak ngefek? Mungkin itu spasi "tak-putus" dari WA Web: =TRIM(SUBSTITUTE(A2; CHAR(160); " "))

Simpan buat broadcast promo berikutnya.

Level 1 Fondasi Kerja TAMAT 🎉 Lanjut ke jalur kerja yang mana? Komen hurufnya:
A · HR & Admin (absensi, cuti, gaji)
B · Accounting & Finance (jurnal, laba rugi, rekonsiliasi bank)
C · Sales & Marketing (target, komisi, funnel)
D · Gudang & Operasional (stok, titik pesan ulang)
E · Guru (nilai, remedial, rapor)
F · Data Analyst (bersih-bersih data, kohort, dashboard)
Yang paling banyak dipilih, dibikin duluan.

Seri Fondasi Kerja Google Sheets, eps 8 · data dan nomor fiktif
Meme: Parks and Recreation (NBC), Kazoo Kid (You on Kazoo), Kung Fu Panda 3 (DreamWorks) · via Vlipsy

#googlesheets #spreadsheet #tipskerja #adminolshop #whatsappbisnis
```

## Alternatif hook

- "Satu rumus ini bikin nomor HP bisa diklik langsung buat chat WA." (hook hasil akhir dulu, cocok untuk penonton yang belum kenal seri)
- "Delapan member di sheet ini... ternyata cuma tujuh orang." (hook dari bonus UNIQUE)

## Yang perlu Anda putuskan saat review

1. **Fokus teks dan WA.** Path belajar menaruh TRIM, PROPER, SPLIT, TEXTJOIN, REGEXEXTRACT, UNIQUE, IMPORTRANGE, proteksi, dan izin berbagi di L1-8. Itu terlalu banyak untuk satu Reels ±1:50, jadi naskah ini memilih TRIM, PROPER, REGEXREPLACE, HYPERLINK, dan UNIQUE (satu cerita: promo lewat WA). SPLIT, TEXTJOIN, dan REGEXEXTRACT tidak dipakai. Setuju?
2. **Berbagi dan proteksi** (izin lihat/komentar/edit, protected range, IMPORTRANGE) tidak masuk Reels ini. Usul: jadi bagian Long 3 ("Tanggal, teks, dan kerja tim"), atau Reels pendek tersendiri. Atau mau disisipkan satu adegan 6 dtk di sini ("kunci kolom rumusnya biar tim cuma bisa nambah data"), dengan durasi jadi ±1:56?
3. **Tab WhatsApp Web di adegan 7** (diputuskan 28 Nov): link wa.me membuka tab tiruan WhatsApp Web tema terang: kepala chat berisi nomor `+62 812-0000-1001` (nomor belum disimpan), pemberitahuan enkripsi, wallpaper krem bermotif, kolom *Type a message*; daftar chat di kiri berisi kontak fiktif Kopi Senja. Logo resmi tidak dipakai, ikon tab = balon hijau generik (`public/logos/wa-web.svg`).
4. **Meme:** *Ron buang komputer* setelah adegan 1b, *Wait a minute... who are you?* setelah rehook 5a, *Kung Fu Panda* di jawaban. Durasi jadi ±2:01; bila mau di bawah 2 menit, pakai urutan pangkas no. 1 (buang adegan 2a).
5. **CTA = polling jalur lewat komentar.** VO menyebut enam jalur sesuai path (HR, keuangan, sales, gudang, guru, data analyst) dan mengajak komentar; caption memberi huruf A–F supaya komentar gampang dihitung. Jalur pemenang dibuka dengan episode unggulannya dari gelombang 3 (A4 gaji, B6 rekonsiliasi bank, C3 komisi, D4 titik pesan ulang, E4 remedial, F1 bersih-bersih data). Perlu ditentukan juga: berapa lama polling dibuka sebelum episode berikutnya dibuat (usul: 3 hari), dan apakah VO menyebut nama Inggris *Accounting & Finance* atau cukup "keuangan" (naskah memakai "keuangan", kartu di layar tetap nama path).
6. **Nomor contoh** berpola `0000` (mis. `0812-0000 1001`) supaya kecil kemungkinan milik orang nyata. Cukup, atau mau pola lain?

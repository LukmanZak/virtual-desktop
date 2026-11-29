# Naskah Reels L1-7: "Hitung hari kerja tanpa kalender"

Status: **disetujui user, diproduksi** (28 Nov 2026). Episode `HariKerja` (`src/episodes/harikerja/`), portrait saja, suara Achird (13 potongan suara, narasi 91,5 dtk), video **±1:51** (110,6 dtk), tanpa musik. Meme: tepuk jidat, He-he boy, A Few Moments Later, Minions cheer.

Catatan produksi (beda dengan rancangan di bawah):
- Mesin rumus kini punya tanggal (angka seri seperti Sheets) dan `DATE`, `TODAY`, `WORKDAY`, `WORKDAY.INTL`, `NETWORKDAYS(.INTL)`, `EOMONTH`, `EDATE`, `DATEDIF`; diaktifkan per sheet lewat `dates: {today}` (`test/harikerja.test.ts`).
- Hook memakai kalender besar di atas layar (`hkcal`), bukan kalender kecil di sel, supaya titik hitungan dan tanggal merah terbaca di HP. Adegan 2a tetap memakai kalender kecil di sel D2–D4.
- Rumus WORKDAY, WORKDAY.INTL, dan NETWORKDAYS tampil di kartu rumus besar di bawah tabel (`fxparts`), bagiannya menyala sesuai kata VO.
- Aturan format bersyarat adegan 6 diganti `=$E2=1`: dengan `=$E2<=1` sel Sisa yang masih kosong dihitung 0, jadi semua baris akan koral sejak awal video.
- Chip *kalau masuk Sabtu* dan *hari ini* tidak dipakai (terpotong tepi layar / menimpa G2); judul layar sudah memuat infonya.

Ini modul ketujuh Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md). Episode ini menyambung CTA L1-6 ("ngitung hari kerja tanpa buka kalender, libur Natal ikut dihitung"), yang menampilkan kalender Desember 2026 dengan tanggal 24 dan 25 bertanda merah. Modul ini menjadi prasyarat banyak modul jalur job: A1 masa kerja, A3 cuti, A7 kontrak, B8 umur piutang, D6 Gantt.

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920). Kamera zoom ke bagian virtual desktop yang sedang dipakai |
| Durasi | 182 kata. Dengan kecepatan Achird di L1-5 (±1,9 kata/dtk), narasinya ±96 dtk. Ditambah 4 meme (±7,4 dtk) dan jeda visual, totalnya **±1:48**. Ini sedikit lebih panjang dari L1-5 (1:47); urutan pangkas ada di bawah tabel adegan |
| Suara | **Achird** (TTS Gemini), tanpa wajah, gaya `voice.json` sama dengan `Query`. Gudang tutup tampil sebagai ilustrasi `ilus-gudang` (tata letak portrait). Saat meme tampil, narasi **berhenti** dan yang terdengar suara asli meme |
| Meme | **4 sisipan** dari `naskah/meme/`, dipilih dari suasana adegan: tepuk jidat karena janji jatuh di hari libur (hook), senyum licik karena ada cara yang lebih gampang (tunda), kode aneh dibiarkan menggantung sebentar (rehook), dan sorak karena semuanya beres (pelajaran). Detailnya di bagian *Meme* |
| Kasus | Kopi Senja menjual biji kopi ke kafe pelanggan. Gudangnya kerja **Senin–Jumat** dan ikut libur nasional serta cuti bersama. Janji ke pelanggan: **dikirim N hari kerja setelah pesan**. Hari ini **Kamis, 17 Desember 2026**. Kafe Teras pesan hari ini dengan janji 5 hari kerja. Admin menghitung di kalender dan menulis **24 Desember**, padahal 24 Des cuti bersama dan 25 Des Natal. Tanggal yang benar **28 Desember** |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook (janji 24 Des, ternyata cuti bersama + meme *tepuk jidat*) → Tanya/tunda (+ meme *He-he boy*) → Bongkar (tab Libur) → Bongkar (WORKDAY, salah satu lagi ketahuan) → Rehook (kantor masuk Sabtu, kode `0000001` + meme *A Few Moments Later*) → Bongkar (NETWORKDAYS, sisa hari) → Bonus (EOMONTH, EDATE, DATEDIF) → Pelajaran (+ meme *Minions cheer*) → CTA |
| Beda dengan episode lain | Episode sebelumnya mengolah **angka**. Episode ini mengolah **tanggal**: tanggal adalah angka yang dihitung per hari, jadi Sheets bisa melompati akhir pekan dan tanggal merah. Pelajaran `$` dari L1-6 dipakai lagi untuk mengunci rentang libur saat rumus ditarik ke bawah |

**Ide besar:** hari kerja tidak dihitung pakai jari di kalender. Tanggal merah cukup diketik **sekali** di tab `Libur`, lalu WORKDAY menghitung tanggal kirim dan NETWORKDAYS menghitung sisa hari. Benang merahnya adalah **tanggal kirim Kafe Teras**:

**24 Des (hitung jari, jatuh di cuti bersama) → 28 Des (WORKDAY + tab Libur) → 23 Des (kalau kantor masuk Sabtu, WORKDAY.INTL) → sisa 6 hari kerja (NETWORKDAYS)**

Alurnya mengalir tanpa nomor:
- janji 24 Des ternyata cuti bersama dan sehari sebelum Natal → menghitung di kalender itu lama dan gampang lupa tanggal merah;
- tab `Libur` (25 tanggal dari SKB 2026) → `WORKDAY` di kolom Kirim, ditarik ke bawah → Kafe Teras jadi 28 Des, dan Warung Lima ketahuan dijanjikan tepat di hari Natal;
- kantor yang masuk Sabtu memakai `WORKDAY.INTL` dengan kode tujuh angka → sisa hari kerja dengan `NETWORKDAYS` → bonus tiga rumus tanggal lain.

## Data di layar

**Tab `Pesanan`**, rentang A1:E5. Kolomnya **Pelanggan (A) | Tgl pesan (B) | Hari kerja (C) | Kirim (D) | Sisa (E)**. Format tanggal `dd/mm/yyyy` (locale Indonesia). Di awal video kolom D berisi tanggal yang **diketik admin** dari kalender; sesudah adegan 4 kolom itu diganti rumus.

| Pelanggan | Tgl pesan | Hari kerja | Kirim versi admin (diketik) | Kirim `WORKDAY` | Sisa `NETWORKDAYS` | Kalau masuk Sabtu (`WORKDAY.INTL`) |
|---|---|---|---|---|---|---|
| Rumah Seduh | Kam 10/12/2026 | 5 | 17/12/2026 ✅ | Kam 17/12/2026 | 1 | Rab 16/12/2026 |
| Kedai Pagi | Sel 15/12/2026 | 6 | 23/12/2026 ✅ | Rab 23/12/2026 | 5 | Sel 22/12/2026 |
| **Warung Lima** | Rab 16/12/2026 | 7 | **25/12/2026** ❌ (Natal) | **Sel 29/12/2026** | 7 | Sab 26/12/2026 |
| **Kafe Teras** | Kam 17/12/2026 | 5 | **24/12/2026** ❌ (cuti bersama) | **Sen 28/12/2026** | 6 | Rab 23/12/2026 |

Semua tanggal dihitung skrip (27 Nov 2026) dengan aturan WORKDAY/NETWORKDAYS: akhir pekan Sabtu–Minggu dan 25 tanggal di tab `Libur`. Versi admin adalah hasil menghitung hari kerja **tanpa** tanggal merah. Kolom terakhir hanya tampil di adegan 5 (satu sel contoh, bukan kolom tabel).

Rumus akhir (di sel D2 lalu ditarik ke bawah; E2 sama):

```
D2  =WORKDAY(B2; C2; Libur!$A$2:$A$26)
E2  =NETWORKDAYS(TODAY(); D2; Libur!$A$2:$A$26)
G2  =WORKDAY.INTL(B5; C5; "0000001"; Libur!$A$2:$A$26)   ← adegan 5, contoh Kafe Teras
```

`TODAY()` di video dibekukan pada **Kamis 17/12/2026** (animasi harus fungsi dari nomor frame). Jam bilah menu: *Kam 09.15*.

**Tab `Libur`**, A1 `Tanggal`, B1 `Keterangan`, A2:A26 = **25 tanggal**: 17 hari libur nasional + 8 hari cuti bersama 2026, menurut [SKB 3 Menteri di setneg.go.id](https://www.setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2026):

```
Libur nasional (17): 01/01 Tahun Baru · 16/01 Isra Mikraj · 17/02 Imlek · 19/03 Nyepi
  21–22/03 Idulfitri · 03/04 Wafat Yesus Kristus · 05/04 Paskah · 01/05 Hari Buruh
  14/05 Kenaikan Yesus Kristus · 27/05 Iduladha · 31/05 Waisak · 01/06 Pancasila
  16/06 Tahun Baru Islam · 17/08 Kemerdekaan · 25/08 Maulid Nabi · 25/12 Natal
Cuti bersama (8): 16/02 Imlek · 18/03 Nyepi · 20, 23, 24/03 Idulfitri
  15/05 Kenaikan Yesus Kristus · 28/05 Iduladha · 24/12 Natal
```

Di layar cukup terlihat ±12 baris teratas, lalu digulir cepat ke dua baris terakhir (24/12 dan 25/12) yang disorot.

Syarat data (diuji):

| Syarat | Kenapa |
|---|---|
| Kolom D dan E dihitung mesin rumus (WORKDAY/NETWORKDAYS), sama dengan tabel di atas | Tanggal di layar dihitung, bukan diketik |
| Versi admin = WORKDAY **tanpa** daftar libur | Kesalahan admin jujur: dia menghitung hari kerja dengan benar, hanya lupa tanggal merah |
| Tepat dua baris yang berubah saat rumus ditarik (Warung Lima, Kafe Teras); dua baris lain tetap | Rumus tidak "mengoreksi" yang sudah benar; penonton melihat kesalahannya memang karena libur |
| Tiga jawaban Kafe Teras berbeda: 24 / 28 / 23 | Penonton tidak bingung "jadi yang benar yang mana" |
| Tidak ada hasil yang melewati 31/12/2026 | Tab `Libur` 2027 tidak dibutuhkan (1 Jan 2027 tidak ikut dihitung) |

## Adegan

Waktu perkiraan dari kecepatan Achird di L1-5 (±1,9 kata/dtk) ditambah jeda kecil. Judul layar memakai gaya **Label pastel** (`ttl` variant 1) dan **sengaja berbeda dari subtitle**. Posisi judul mengikuti aturan tata letak `CLAUDE.md`: mengetik di sel/bilah rumus → judul **bawah**; tampilan seluruh tabel → judul **atas**. Angka dan tanggal di VO ditulis sebagai kata supaya dibaca TTS; subtitle menampilkannya sebagai digit ("24", "2026", "0000001"). Baris **M1–M4** adalah sisipan meme: narasi diam, layar polos (latar hitam, klip di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi atau SFX), dan suara asli meme terdengar.

| # | Durasi | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1a | 5 dtk | HOOK | Pelanggan pesan hari ini. Kamu janji: lima hari kerja, sampai tanggal dua puluh empat. | 5 hari kerja (atas) | Detik 0 langsung di tab `Pesanan`, baris Kafe Teras baru diketik. Kalender kecil Desember 2026 terbuka di sel D5 (`sheet.datepick`); kursor melompat 18 → 21 → 22 → 23 → 24 (tiap tanggal diberi titik lavender, Sabtu-Minggu dilewati), lalu `24/12/2026` masuk ke D5 |
| 1b | 5 dtk | HOOK | Masalahnya, dua puluh empat itu cuti bersama. Dua puluh lima, Natal. Gudang tutup. | Cuti bersama · Natal (atas) | Kalender muncul lagi di atas tabel: 24 dan 25 berubah merah dengan label kecil *cuti bersama* dan *Natal*. Ilustrasi `ilus-gudang` (±2 dtk) dengan balon *Tutup s/d 27 Des* |
| M1 | 2,0 dtk | MEME (tepuk jidat) | — *(suara meme: tepukan jidat)* | — | **Naked Gun 33⅓, tepuk jidat** (`facepalm.mp4` dari episode Query, klip utuh 2,0 dtk). Tayang **detik ±10** |
| 2a | 7 dtk | TANYA / TUNDA | Pesanan sebulan ada puluhan. Ngitung satu-satu di kalender, lompatin Sabtu Minggu, lompatin tanggal merah… | Satu-satu… (atas) | Montase cepat: kalender kecil terbuka di beberapa baris berbeda, kursor melompat-lompat tanggal, makin lama makin lambat |
| 2b | 4 dtk | TANYA / TUNDA | Gimana kalau sheet yang ngitung, tanggal merahnya sekalian? | Sheet yang ngitung? (atas) | Tabel diam; kolom Kirim disorot lavender. Jawaban belum diberikan |
| M2 | 1,0 dtk | MEME (senyum licik) | — *(suara meme: "He he, boy!")* | — | **He-he boy** (`vlipsy-he-he-boy-meme`), klip utuh 1,0 dtk. Tanda "ada cara yang lebih gampang" sebelum bongkar |
| 3 | 8 dtk | BONGKAR | Bikin dulu tab Libur. Isi tanggal merah dan cuti bersama dua ribu dua puluh enam, dari SKB tiga menteri. | Tab Libur · SKB 2026 (atas) | Tab `Libur` muncul (`sheet.addtab`), 25 tanggal ditempel (`sheet.paste`) beserta keterangannya. Gulir cepat ke bawah; baris 24/12 dan 25/12 disorot koral. Cip kecil sumber *setneg.go.id* di bawah tabel |
| 4a | 10 dtk | BONGKAR | Di kolom Kirim, tulis WORKDAY: tanggal pesan, jumlah hari kerja, terus daftar libur, dikunci pakai dolar. Tarik ke bawah. | WORKDAY (bawah) → $ dikunci (bawah) | Kembali ke `Pesanan` (`goTab`). Di D2 diketik `=WORKDAY(B2; C2; Libur!$A$2:$A$26)`; kartu rumus (cap style `code`) menyalakan tiga bagian sesuai kata VO; `$` disorot butter (pengingat L1-6). Isi-seret D2 → D5 |
| 4b | 6 dtk | BONGKAR | Kafe Teras: dua puluh delapan. Warung Lima ternyata juga salah, janjinya pas hari Natal. | 24 → 28 · 25 → 29 (atas) | Seluruh tabel: D4 25/12 → **29/12**, D5 24/12 → **28/12**, angka berganti dengan animasi gulir; sorotan koral di dua sel itu dengan pil *Natal* dan *cuti bersama* di versi lamanya. D2 dan D3 tidak berubah |
| 5a | 6 dtk | REHOOK | Kalau kantormu masuk Sabtu? Pakai WORKDAY titik INTL, terus tulis nol nol nol nol nol nol satu. | Masuk Sabtu? (bawah) | Di sel G2 (di luar tabel) diketik `=WORKDAY.INTL(B5; C5; "0000001"; Libur!$A$2:$A$26)`. Kamera zoom ke `"0000001"` di bilah rumus |
| M3 | 1,9 dtk | MEME (menggantung) | — *(suara meme: "A few moments later")* | — | **SpongeBob, *A Few Moments Later*** (`moments.mp4` dari episode Query, klip utuh 1,86 dtk). Kode dibiarkan menggantung sebentar, lalu dijelaskan |
| 5b | 7 dtk | REHOOK | Tujuh angka itu Senin sampai Minggu. Angka satu artinya libur. Jadi yang libur cuma Minggu. | Sen … Min (bawah) | Kartu rumus besar: tujuh digit `0 0 0 0 0 0 1`, di bawah tiap digit label *Sen Sel Rab Kam Jum Sab Min*; digit `1` dan *Min* disorot koral. Enter → G2 = **23/12/2026**, pil kecil *kalau masuk Sabtu* |
| 6 | 9 dtk | BONGKAR | Sisa waktunya? NETWORKDAYS, dari hari ini sampai tanggal kirim. Rumah Seduh tinggal satu: kirim hari ini. | Sisa hari kerja (atas) | E2 diketik `=NETWORKDAYS(TODAY(); D2; Libur!$A$2:$A$26)`, isi-seret → 1, 5, 7, 6. Baris Rumah Seduh menyala koral sendiri karena aturan format bersyarat `=$E2=1` sudah ada (tanpa VO, pengingat L1-6). Sorotan di E2 dengan pil *hari ini* |
| 7 | 8 dtk | BONUS | Bonus: akhir bulan pakai EOMONTH, tambah bulan pakai EDATE, masa kerja pakai DATEDIF. | Bonus (atas) | Latar krem (`kinbg`). Tiga kartu rumus (cap style `code`) muncul bergantian, masing-masing dengan hasilnya: `=EOMONTH(TODAY(); 0)` → **31/12/2026** (*gajian*); `=EDATE(B5; 3)` → **17/03/2027** (*kontrak 3 bulan*); `=DATEDIF(DATE(2023; 3; 2); TODAY(); "Y")` → **3** (*tahun kerja*) |
| 8 | 5 dtk | PELAJARAN | Tanggal merah cukup diketik sekali. Sisanya, sheet yang ngitung. | Ketik sekali (atas) | Tab `Pesanan` penuh dengan kolom Kirim dan Sisa terisi rumus; tab `Libur` berkedip sebentar di bilah tab |
| M4 | 2,5 dtk | MEME (sorak) | — *(suara meme: minion bersorak)* | — | **Despicable Me, *Minions cheer*** (`vlipsy-despicable-me-minions-cheer`), potongan detik 0–2,5 dari klip 5,0 dtk |
| 9 | 7 dtk | CTA | Next: rapiin teks hasil copy-paste yang berantakan. Follow biar nggak ketinggalan! | Next: teks berantakan (atas) → Follow (atas) | Sel berisi `  budi SANTOSO ` dan `0812-3456 7890` bergoyang sebentar (pengantar L1-8, belum dijelaskan caranya). Lalu latar krem, judul *Follow*, Lottie `lonceng` |

**Hitungan kata:** 14 + 13 + 14 + 8 + 19 + 19 + 14 + 17 + 15 + 16 + 13 + 9 + 11 = **182 kata**, ditambah ±7,4 dtk meme.

Bila durasinya lewat ±1:45 setelah TTS, pangkas dengan urutan ini:
1. Buang adegan 2a; adegan 2b langsung menyusul M1. Hemat ±7 dtk.
2. Adegan 8 dibuang; meme M4 (*Minions cheer*) pindah ke sesudah bonus, lalu CTA. Hemat 9 kata.
3. Adegan 7 (bonus) dipendekkan menjadi "Bonus: EOMONTH, EDATE, DATEDIF. Contekannya di caption." Hemat 6 kata.

**Nama fungsi dibaca seperti tulisannya.** VO menyebut *WORKDAY*, *WORKDAY titik INTL*, *NETWORKDAYS*, *EOMONTH*, *EDATE*, dan *DATEDIF*. Argumen, tanda kutip, dan `$A$2:$A$26` cukup tampil di layar.

## Meme

Ada empat sisipan, kira-kira satu tiap 25 detik. Pilihannya mengikuti suasana adegan, bukan sekadar lucu:

| Suasana | Meme |
|---|---|
| tepuk jidat, janji jatuh di hari libur | Naked Gun 33⅓, tepuk jidat |
| senyum licik, ada cara lebih gampang | He-he boy |
| kode menggantung, dijelaskan sebentar lagi | SpongeBob *A Few Moments Later* |
| sorak, semuanya beres | Despicable Me *Minions cheer* |

| # | Saat | Klip (`naskah/meme/`) | Durasi dipakai | Suasana |
|---|---|---|---|---|
| M1 | Hook, detik ±10, setelah "Gudang tutup." | `vlipsy-naked-gun-33-13-forehead-slap-aI8nvyjk.mp4` | 2,0 dtk (utuh, pakai ulang `facepalm.mp4`) | Tepuk jidat: janji ke pelanggan jatuh tepat di hari libur, kok bisa lupa |
| M2 | Tunda, setelah "Gimana kalau sheet yang ngitung, tanggal merahnya sekalian?" | `vlipsy-he-he-boy-meme-ysoXCR1t.mp4` | 1,0 dtk (utuh) | Senyum licik: ada cara yang lebih gampang, jawabannya menyusul |
| M3 | Rehook, setelah "nol nol nol nol nol nol satu" | `vlipsy-spongebob-squarepants-a-few-moments-later-YvbfprNp.mp4` | 1,86 dtk (utuh, pakai ulang `moments.mp4`) | Menggantung: kode tujuh angka dibiarkan sebentar sebelum dijelaskan |
| M4 | Pelajaran, setelah "Sisanya, sheet yang ngitung." | `vlipsy-despicable-me-minions-cheer-Ox7XRguT.mp4` | 2,5 dtk (potongan 0–2,5) | Sorak: tanggal merah cukup diketik sekali, semuanya beres |

M2 dan M4 adalah klip baru yang belum pernah dipakai di seri ini. M1 (tepuk jidat) dan M3 (*A Few Moments Later*) sudah tampil di L1-5 dan sengaja dipakai lagi. *Emotional Damage* yang ada di draf 1 dibuang karena sudah tampil di L1-6. Meme pertama tayang di detik ±10, bukan di 5 detik pertama, karena kejutan hook-nya ("24 itu cuti bersama") baru selesai diucapkan di sana. Bila ingin meme lebih awal, pindahkan M1 ke sesudah 1a, tapi tepuk jidatnya jadi belum terasa alasannya.

Suara sorak di M4 rata sepanjang klip (tanpa jeda), jadi potongan 0–2,5 dtk cukup; bunyinya tidak terputus di tengah kata.

Tampilan meme sama dengan episode Query: latar hitam, klip landscape 1080×541 di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi dan SFX, watermark Vlipsy dipangkas, dan suaranya 1 dB di bawah narasi lalu ikut masterisasi −14 LUFS. *He-he boy* berbingkai hitam kiri-kanan dari sumbernya; tetap ditampilkan apa adanya. M2 dan M4 perlu ditambahkan ke `scripts/meme.mjs` (usul nama keluaran: `hehe`, `cheer`); M1 dan M3 memakai ulang `facepalm.mp4` dan `moments.mp4`.

## Sorotan dan ilustrasi

| Saat | Sorotan / aset | Fungsi |
|---|---|---|
| Adegan 1a | titik lavender di tanggal kalender yang dihitung | Cara admin menghitung (hari kerja benar, libur terlupa) |
| Adegan 1b | `ilus-gudang` (kejadian `illus`, portrait) + 24/25 merah di kalender | Akibatnya: gudang tutup |
| Adegan 3 | koral di baris 24/12 dan 25/12 tab `Libur` | Dua tanggal yang membuat janji meleset |
| Adegan 4b | koral di D4 dan D5 dengan pil *Natal* / *cuti bersama* | Dua janji yang dikoreksi rumus |
| Adegan 5b | koral di digit `1` dan label *Min* | Arti kode weekend |
| Adegan 6 | format bersyarat `=$E2=1` di baris Rumah Seduh | Pengingat L1-6, tanpa diucapkan |

Lottie `lonceng` (CTA) mengikuti pola episode sebelumnya. Tidak ada Lottie lain.

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum produksi. Semuanya bisa dicek di satu sheet uji dalam ±5 menit.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| 24 Des 2026 (Kamis) cuti bersama Natal, 25 Des 2026 (Jumat) libur nasional Natal | ✅ | [SKB 3 Menteri 2026, setneg.go.id](https://www.setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2026): 17 libur nasional, 8 cuti bersama |
| Cuti bersama untuk karyawan swasta | ⚠️ jujur | Untuk swasta, cuti bersama mengikuti kebijakan perusahaan dan biasanya memotong cuti tahunan. Kopi Senja (fiktif) ikut cuti bersama. VO menyebut "cuti bersama", tidak menyebut "wajib libur". Cocok juga untuk balasan komentar: "kalau kantormu tidak ikut cuti bersama, hapus 24/12 dari tab Libur" |
| `WORKDAY(mulai; hari; libur)` tidak menghitung hari mulai, melewati Sabtu–Minggu dan tanggal di daftar libur | ✅ | 17/12 + 5 hari kerja = 28/12 bila 24 dan 25 libur |
| `NETWORKDAYS(mulai; akhir; libur)` menghitung **kedua ujung** (inklusif) | ✅ | Karena itu Rumah Seduh (kirim hari ini) = 1, bukan 0. VO "tinggal satu: kirim hari ini" sesuai perilaku ini |
| `WORKDAY.INTL` kode weekend teks 7 digit, Senin → Minggu, `1` = libur; `"0000001"` = hanya Minggu libur | ✅ | Kode angka `11` juga berarti hanya Minggu; tidak dipakai supaya penjelasannya terlihat |
| Daftar libur berupa tanggal asli (bukan teks) di rentang `$A$2:$A$26` | 🟡 | Bila tanggal ditempel sebagai teks, cek apakah Sheets mengabaikannya atau memberi galat. Di video tanggalnya diketik sebagai tanggal asli |
| Hasil `WORKDAY`, `EOMONTH`, `EDATE` tampil sebagai tanggal, bukan angka seri | 🟡 | Sheets biasanya memberi format tanggal otomatis untuk WORKDAY; untuk EOMONTH/EDATE kadang tampil angka seri (mis. 46387). Bila begitu, video memperlihatkan sel sudah berformat tanggal, dan caption menyebut "Format → Number → Date" |
| `DATEDIF(awal; akhir; "Y")` ada di Google Sheets; dari 02/03/2023 ke 17/12/2026 = 3 tahun | ✅ | Unit `"YM"` untuk sisa bulan tidak dibahas |
| Tanggal awal DATEDIF ditulis `DATE(2023; 3; 2)`, bukan teks `"02/03/2023"` | ✅ | Teks tanggal bergantung locale; `DATE` aman di semua locale |
| `EDATE(17/12/2026; 3)` = 17/03/2027 | ✅ | |
| Pemisah argumen `;` di locale Indonesia | ✅ | Sama dengan episode sebelumnya |
| Idulfitri dan Iduladha di SKB bisa bergeser lewat keputusan Menteri Agama | ✅ | Sudah lewat dan tidak dipakai di contoh; disebut di caption sebagai pengingat untuk 2027 |

## Kebutuhan produksi (bila naskah disetujui)

- **Mesin rumus: tanggal sebagai angka seri** (1 = 31/12/1899 seperti Sheets) dan fungsi `DATE`, `TODAY` (dibekukan per episode), `WORKDAY`, `WORKDAY.INTL`, `NETWORKDAYS`, `EOMONTH`, `EDATE`, `DATEDIF`. Format tampilan `dd/mm/yyyy`. Ini sudah tercatat di lampiran path belajar (kelompok "Tanggal") dan dipakai ulang A1–A3, A7, B8, D6.
- **Isi-seret rumus** dengan rujukan relatif dan `$` (sudah ada sejak episode Rapor; pastikan `Libur!$A$2:$A$26` tidak bergeser).
- **Kalender kecil** (`sheet.datepick`, dari Antisalah) dipakai untuk hook: perlu kemampuan baru menandai beberapa tanggal (titik lavender) dan mewarnai tanggal merah.
- **Kartu kode weekend** (adegan 5b): tujuh digit dengan label hari, bisa memakai cap style `code` + label pastel.
- **Uji (`test/hari-kerja.test.ts`):** hasil WORKDAY/NETWORKDAYS/WORKDAY.INTL sama dengan tabel data; versi admin = WORKDAY tanpa libur; hanya D4 dan D5 berubah; tiga jawaban Kafe Teras berbeda; EOMONTH/EDATE/DATEDIF sesuai kartu bonus; tab `Libur` berisi 25 tanggal unik di 2026.
- **Data:** `src/episodes/<slug>/data.ts` berisi `LIBUR_2026` (tanggal + keterangan, ditulis sekali) dan `PESANAN`.
- **Meme:** tambahkan `hehe` (*He-he boy*, utuh 0–1,02) dan `cheer` (*Minions cheer*, 0–2,5) ke `scripts/meme.mjs`; pakai ulang `facepalm.mp4` dan `moments.mp4`.
- **Slug episode:** usul `HariKerja`, portrait saja, `layoutCheck: true`, `hideDock: true`, `clock: 'Kam 09.15'`.

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/query/voice.json`, `delivery` per adegan.
- Pelafalan: **WORKDAY** "werk-dei", **WORKDAY titik INTL** "werk-dei titik in-tel", **NETWORKDAYS** "net-werk-deis", **EOMONTH** "i-o-mans", **EDATE** "i-deit", **DATEDIF** "deit-dif", **SKB** "es-ka-be", **next**, **follow**. Kode `0000001` dibaca "nol nol nol nol nol nol satu", pelan dan berirama.
- Angka dan tanggal sebagai kata ("dua puluh empat", "dua ribu dua puluh enam").
- Nada per adegan:
  - 1a: santai dan percaya diri, seperti urusan beres;
  - 1b: pelan dan berat di "Masalahnya…", jeda sebelum "Gudang tutup." (meme M1 menyambung);
  - 2a: makin capek dan lambat di tiap "lompatin";
  - 2b: penasaran dan menggoda (meme M2 menyambung);
  - 3: yakin, praktis;
  - 4a: seperti mendikte, tiap argumen satu ketukan; tekanan di "dolar";
  - 4b: puas di "dua puluh delapan", lalu kaget kecil di "ternyata juga salah";
  - 5a: bertanya ringan, lalu ragu-ragu membaca kode (meme M3 menyambung);
  - 5b: tenang menjelaskan, menghitung jari;
  - 6: cepat, sedikit mendesak di "kirim hari ini";
  - 7: cepat seperti daftar belanja;
  - 8: tenang dan puas (meme M4 menyambung);
  - 9: ceria dan mengundang.

## Caption Instagram

Caption ditulis terpisah dari narasi. Video sudah menunjukkan caranya; caption memberi alasan untuk menyimpan dan berkomentar.

```
Kantormu libur hari apa aja? Tinggal ganti 7 angka ini 👇

WORKDAY.INTL(tgl; hari; "kode"; libur)
"0000011" → libur Sabtu & Minggu
"0000001" → libur Minggu aja
"1000001" → libur Senin & Minggu (kafe banget ☕)
Urutannya Senin → Minggu, angka 1 = libur.

Tab Libur: tanggal merah + cuti bersama 2026 dari SKB 3 Menteri. Kantormu nggak ikut cuti bersama? Hapus aja tanggalnya.

Simpan buat hitung deadline akhir tahun. Kantormu masuk Sabtu nggak? 👀

Seri Fondasi Kerja Google Sheets, eps 7 · data fiktif
Meme: The Naked Gun 33⅓ (Paramount), Ainsley Harriott (BBC), SpongeBob SquarePants (Nickelodeon), Despicable Me (Illumination) · via Vlipsy

#googlesheets #spreadsheet #tipskerja #harikerja #adminkantor
```

## Alternatif hook

- "Lima hari kerja dari hari ini itu tanggal berapa? Kalau jawabanmu dua puluh empat, kamu kena." (hook berupa tebakan; dipakai bila video diunggah sebelum 17 Des 2026)
- "Satu rumus ini tahu kapan Natal, cuti bersama, dan weekend."

## Yang perlu Anda putuskan saat review

1. **Tanggal "hari ini" Kamis 17 Des 2026.** Cerita paling kuat bila video tayang sebelum atau sekitar tanggal itu (deadline akhir tahun lagi terasa). Bila tayang sesudah Natal, ganti ke contoh lain di 2027 (perlu tab Libur 2027 dari SKB 2027).
2. **Bonus EOMONTH, EDATE, DATEDIF** dalam satu adegan cepat (8 dtk). Path belajar menaruhnya di L1-7. Tetap begini, atau dipindah ke caption/Long 3 supaya Reels ini lebih pendek?
3. **WORKDAY.INTL sebagai rehook** ("kalau kantormu masuk Sabtu") memakai sel contoh di luar tabel, karena gudang Kopi Senja tetap Senin–Jumat. Setuju, atau gudangnya dibuat masuk Sabtu sejak awal (alurnya jadi lebih panjang)?
4. **Meme (sudah diputuskan 28 Nov):** *tepuk jidat* di hook, *He-he boy* sesudah 2b, *A Few Moments Later* di kode `0000001`, *Minions cheer* sesudah pelajaran.
5. **Pengingat L1-6 tanpa diucapkan** (baris Rumah Seduh menyala koral sendiri di adegan 6). Setuju, atau tidak perlu?
6. **CTA** mengarah ke L1-8 ("rapiin teks hasil copy-paste"). Setuju?

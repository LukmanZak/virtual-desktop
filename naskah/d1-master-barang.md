# Naskah Reels D1: "Satu kode, satu barang"

Status: **video dibuat dari draf 3** (30 Nov 2026; lihat *Catatan produksi* di akhir). Revisi dari draf 2: **perbaikan duplikat juga lewat rumus** (kolom `Ke-` dan `Kode baru`, tempel sebagai nilai, 30 → 0), bukan dibetulkan satu-satunya. Draf 2: video dibuka langsung di spreadsheet, data 1.000 baris dengan 30 baris duplikat yang benar-benar ada, hanya satu meme (setelah adegan 2). Belum ada kode episode, suara, atau render.

Ini modul pertama jalur **D. Gudang & Operasional** di [path-belajar-sheets.md](path-belajar-sheets.md), dan prasyarat D2 (stok masuk/keluar), D3 (kartu stok), D4 (titik pesan ulang), D5 (purchase order). Prasyarat penonton: L1-1 (tabel rapi), L1-2 (dropdown dan *Reject the input*), L1-3 (XLOOKUP, dipakai sebagai pembuktian di layar).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian virtual desktop yang sedang dipakai |
| Durasi | 229 kata, perkiraan **±2:10** (±1,9 kata/dtk Achird ≈ 121 dtk, satu meme ±1 dtk, jeda visual untuk gulir 1.000 baris dan tempel nilai) |
| Suara | **Achird** (TTS Gemini), tanpa wajah, gaya `voice.json` sama dengan `Teks`/`HariKerja`. Saat meme tampil, narasi berhenti |
| Meme | **Satu saja, setelah adegan 2** (detik ±24). Tidak ada meme di bagian lain |
| Kasus | Gudang Kopi Senja. Master barang **1.000 baris** hasil gabungan tiga file milik tiga orang. Stok opname Desember 2026: bos mengetik kode tutup cup, yang muncul gelas cup, karena **dua barang berbagi satu kode**. Ternyata bukan cuma satu: ada **30 baris duplikat** di antara seribu baris |
| Aplikasi di layar | Chrome + Google Sheets saja. **Detik 0 sudah di sheet** `Master` (jendela setinggi layar, tanpa desktop, notifikasi, atau layar judul) |
| Struktur | Hook (kode dicari, barang salah) → Tanya/tunda (seribu baris, tiga puluh duplikat) + meme → Bongkar (COUNTIF, hitung duplikat = 30) → Bongkar (merah) → Bongkar (perbaiki semua lewat rumus: `Ke-` dan `Kode baru`, tempel nilai, duplikat 0, bos nemu) → Rehook (admin tambah barang, kode berspasi lolos) → Bongkar (validasi rumus kustom) → Jawaban (ditolak) → Dropdown singkat → Pelajaran → CTA ke D2 |
| Beda dengan episode lain | L1-2 mencegah isian salah **per sel** (dropdown, angka). D1 mencegah isian yang salah **karena sel lain** (kode sudah dipakai), jadi aturan validasinya berupa **rumus**. L1-6 sudah mengajarkan format bersyarat rumus kustom; di sini dipakai ulang sebagai penangkap |

**Ide besar:** master barang adalah fondasi gudang. Kalau satu kode dipakai dua barang, semua rumus turunannya (stok, kartu stok, PO) ikut salah, dan di seribu baris tidak mungkin ketemu dengan mata. Jadi kode harus **unik sejak diketik**. Benang merahnya kode **`PK-001`**:

**dipakai dua barang (baris 7 dan 641) → bos nyari, dapat barang salah → COUNTIF menghitung 30 baris duplikat → merah → diperbaiki lewat rumus, tutup cup jadi `PK-181`, duplikat 30 → 0 → admin mengetik `PK-181 ` (ada spasi) dan Cek bilang aman → validasi rumus menolak keduanya**

Alurnya mengalir tanpa nomor:
- **cek**: COUNTIF menghitung kode itu muncul berapa kali, dan satu rumus menghitung total baris duplikat (30);
- **tangkap**: format bersyarat mewarnai merah yang lebih dari satu (juga menangkap data tempelan);
- **betulkan**: kolom `Ke-` dan `Kode baru` memberi nomor baru ke setiap baris yang memakai ulang kode, lalu ditempel sebagai nilai (30 → 0);
- **cegah**: data validation *Custom formula is* menolak kode ganda **dan** kode berspasi sebelum masuk.

## Data di layar

**Tab `Master`**, tabel bernama `Barang`, **A1:E1001** (1 baris kepala + 1.000 barang). Kolom **Kode (A) | Nama (B) | Kategori (C) | Satuan (D) | Cek (E)**, lalu kolom bantu **Ke- (F)** dan **Kode baru (G)** yang muncul di adegan 5. Di kanan: kotak cari **I1 `Cari kode`, I2 kode yang diketik, I3 hasil XLOOKUP**, dan **I5 `Baris duplikat`, I6 hasil hitung**. **Tab `Kategori`** (A1:C9): **Awalan | Kategori | Nomor terakhir**, dirujuk rumus kode baru.

**Pembentukan data (deterministik, ditulis sekali di `src/episodes/master/data.ts`):** 8 kategori, tiap kategori punya awalan kode dan jumlah barang. Nama dibentuk dari daftar bahan + varian + ukuran (fiktif), urutan diacak dengan `rng(seed)` dari `src/core/ease.ts`, jadi video, uji, dan D2 melihat data yang sama.

| Kategori | Awalan | Kode unik (nomor terakhir) | Baris | Contoh nama | Satuan |
|---|---|---|---|---|---|
| Biji Kopi | BJ | 118 | 120 | Biji Arabika Gayo, Robusta Lampung, Liberika Jambi | Kg |
| Susu & Krimer | SU | 88 | 89 | Susu UHT Full Cream, Oat Milk, Krimer Nabati | Liter / Pak |
| Sirup & Saus | SR | 138 | 141 | Sirup Vanila, Saus Karamel | Botol |
| Pemanis | GL | 58 | 59 | Gula Aren Cair, Gula Pasir | Botol / Kg |
| Bubuk & Topping | BP | 108 | 110 | Matcha Bubuk, Cokelat Bubuk | Pak |
| Kemasan | PK | 180 | 181 | Gelas Cup 12 oz, Tutup Cup 12 oz, Sedotan Kertas | Pak |
| Alat | AL | 150 | 152 | Filter V60, Teko Leher Angsa | Pcs |
| Kebersihan | KB | 145 | 148 | Tisu Dapur, Sabun Cuci | Pak |

Jumlah = **1.000 baris** (985 kode unik + 15 baris yang memakai ulang kode: 1 di PK, 14 di awalan lain). Kode diberi nomor urut tiga digit per awalan (`BJ-001` … `BJ-118`, `PK-001` … `PK-180`), urutan barisnya diacak agar kode tersebar (seperti hasil gabungan tiga file). **Tab `Kategori`, kolom Nomor terakhir** = kolom "Kode unik" di tabel di atas.

**30 baris duplikat = 15 pasang kode** (satu baris pemilik kode + satu baris yang memakai ulang kodenya). Pasangan tersebar jauh (tidak berdekatan). Pasangan utama:

| Baris | Kode | Nama | Catatan |
|---|---|---|---|
| 7 | **PK-001** | Gelas Cup 12 oz | pemilik asli kode, dekat atas supaya tampil di hook |
| 641 | **PK-001** | Tutup Cup 12 oz | **duplikat**, diperbaiki rumus jadi `PK-181` di adegan 5b |

Empat belas pasang lain (28 baris) ada di awalan selain PK, tersebar di baris 8–1001, dan **semuanya ikut diperbaiki rumus** di adegan 5 (nomor terakhir kategorinya + 1, + 2, atau + 3 untuk yang berulang). Syarat: baris `PK-001` kedua (641) adalah satu-satunya duplikat awalan PK, jadi kode barunya pasti `PK-181`, dan `PK-182`/`PK-183` tetap bebas untuk adegan 6–8. Tidak ada kode berspasi di data awal.

Baris tambahan di adegan 6–8:

| Baris | Kode | Nama | Keterangan |
|---|---|---|---|
| 1002 | `PK-181␣` | Tutup Cup 16 oz | ditambah admin; **berspasi di belakang**, kembar dengan baris 641 yang baru dibetulkan |
| 1003 | (dicoba) | | uji ketik: `PK-181` ditolak, `PK-181␣` ditolak, `PK-182` diterima |

`␣` = spasi. Di adegan 8 baris 1002 dibetulkan jadi `PK-183` dan segitiga merahnya hilang.

Rumus (rentang `$A$2:$A$2000` supaya baris baru ikut terjaga):

```
E2    =COUNTIF($A$2:$A$2000; A2)                       ← adegan 3, ditarik ke E1001 (klik dua kali pegangan isi)
I6    =COUNTIF(E2:E1001; ">1")                         ← adegan 3 (hasil 30), adegan 5b (hasil 0)
CF    =COUNTIF($A$2:$A$2000; $A2)>1    (A2:E2000, merah muda)   ← adegan 4
F2    =COUNTIF($A$2:A2; A2)                            ← adegan 5a: kode ini muncul keberapa kali (1 = pertama)
G2    =IF(F2=1; A2; LEFT(A2;3)&TEXT(XLOOKUP(LEFT(A2;2); Kategori!A:A; Kategori!C:C)+COUNTIFS($A$2:A2; LEFT(A2;2)&"*"; $F$2:F2; ">1"); "000"))   ← adegan 5b
I3    =XLOOKUP(I2; A2:A2000; B2:B2000; "Tidak ada")    ← hook dan adegan 5b
DV    =AND(COUNTIF($A$2:$A$2000; A2)=1; A2=TRIM(A2))   (A2:A2000, Reject the input)   ← adegan 7
```

Cara membaca G2: baris yang kodenya baru muncul sekali (`F2=1`) dibiarkan. Baris yang kodenya muncul lagi mendapat **awalan 3 karakter** (`PK-`) + (**nomor terakhir kategori** dari tab `Kategori` + **berapa duplikat berawalan sama sampai baris ini**), diformat tiga digit. Tutup cup adalah satu-satunya duplikat awalan PK, jadi 180 + 1 = `PK-181`. Duplikat awalan lain mendapat nomor terakhir + 1, + 2, dst. Setelah kolom G ditempel sebagai nilai ke kolom A, rumus F dan G tetap benar (semua `F` = 1).


Syarat data (akan diuji `test/master.test.ts`):

| Syarat | Kenapa |
|---|---|
| `BARANG.length === 1000`: 985 kode unik + 15 baris pemakai ulang kode (15 pasang) | Angka seribu dan tiga puluh harus asli |
| `I6 = COUNTIF(E2:E1001; ">1")` = **30** sebelum perbaikan; **0** sesudah tempel nilai | Hitungan tampil di layar dihitung mesin |
| F641 = 2; G641 = `PK-181`; semua nilai di kolom G unik dan tidak bentrok dengan kode yang ada | Rumus kode baru benar untuk 15 baris |
| I3 untuk `PK-001` = "Gelas Cup 12 oz" sebelum dan sesudah tempel (baris 7 tetap pemilik kode); `PK-181` = "Tutup Cup 12 oz" sesudah | Pembuktian XLOOKUP |
| E1002 = 1 untuk `PK-181␣` dan E641 = 1 untuk `PK-181` | Spasi membuat COUNTIF menganggap keduanya berbeda, jadi Cek **lolos** (rehook) |
| Aturan DV: `PK-181`, `PK-181␣` ditolak; `PK-182` diterima; baris 1002 yang lama bertanda segitiga merah | Dua jebakan tertangkap, isian lama ikut ditandai |
| `PK-181`, `PK-182`, `PK-183` tidak ada di data awal; sesudah tempel hanya `PK-181` terpakai (PK punya satu duplikat) | `PK-182`/`PK-183` bebas untuk adegan 6–8 |
| Semua rumus dihitung mesin; waktu hitung COUNTIF 1.000×1.000 tetap cepat (uji batas waktu) | Aturan proyek dan keamanan render |

## Adegan

Judul layar memakai gaya **Label pastel** dan **sengaja berbeda dari subtitle**. Posisi judul mengikuti `CLAUDE.md`: klik/ketik di bilah rumus atau kepala tabel → judul **bawah**; tampilan seluruh tabel → judul **atas**. Kartu rumus besar (`fxparts`) di adegan 3, 4, 7. Nama fungsi dan nama menu Inggris tampil di layar; VO hanya menyebut nama fungsi. **M1** satu-satunya meme (layar hitam polos, klip di tengah, tanpa tulisan, subtitle, transisi, atau SFX). Tahun eksplisit: "Desember 2026" di VO dan layar.

| # | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|
| 1 | HOOK | Stok opname Desember dua ribu dua puluh enam. Seribu barang di master ini. Bos ngetik kode tutup cup, PK nol nol satu. Yang muncul... gelas cup? | Opname Desember 2026 (atas) → Kok gelas? (bawah) | **Detik 0 sudah di sheet** `Master`, kepala tabel dan baris atas terlihat, nomor baris sampai `1001` di bawah gulir (bilah gulir kecil menandakan tabel panjang). Kamera ke kotak cari: I2 diketik `PK-001`, I3 menampilkan **Gelas Cup 12 oz**, sel I3 berdenyut merah muda |
| 2 | TANYA / TUNDA | Soalnya kode itu dipakai dua barang. Dan di seribu baris ini, kembarannya ada tiga puluh. Mau dicari satu-satu? | Kembar di seribu baris (atas) | Tabel digulir cepat dari baris 1 sampai 1001 (angka baris di kepala baris berlari, tanpa motion blur berlebihan). Baris 7 dan 641 disorot bergantian (`sheet.mark`) dengan garis penghubung; kembar lain tidak ditandai dulu, supaya terasa "ngumpet" |
| M1 | MEME (bingung) | — *(suara meme)* | — | **Minion "what?"** (`vlipsy-despicable-me-minion-what`, terdaftar sebagai `what`, 1,0 dtk). Tayang setelah adegan 2 (detik ±24, sesudah "Mau dicari satu-satu?"). **Satu-satunya meme di video** |
| 3 | BONGKAR | Cari dulu duplikatnya. Kolom Cek, pakai COUNTIF. Hitung kode ini muncul berapa kali. Satu berarti unik. Lebih dari satu, duplikat. Tarik ke bawah, seribu baris langsung kehitung. Baris yang duplikat: tiga puluh. | COUNTIF (bawah) → Seribu / sekali tarik (atas) → 30 duplikat (atas) | E2 diketik `=COUNTIF($A$2:$A$2000; A2)`, kartu rumus menyalakan `$A$2:$A$2000` lalu `A2` (label *semua kode* / *kode ini*). **Klik dua kali pegangan isi**: kolom E terisi sampai E1001, angka 1 mendominasi, beberapa 2 sekilas lewat saat kamera menyapu. I5 `Baris duplikat` diketik, I6 `=COUNTIF(E2:E1001; ">1")` → **30** (angka berdenyut) |
| 4 | BONGKAR | Biar langsung kelihatan, kasih warna. Format bersyarat, rumus kustom. Kalo lebih dari satu, merah. | Merahkan yang kembar (bawah) | Panel *Conditional formatting rules*: *Custom formula is* `=COUNTIF($A$2:$A$2000; $A2)>1`, warna isi merah muda. Klik Done: gulir cepat ke bawah, baris-baris merah **muncul tersebar** (15 pasang), baris 7 dan 641 salah satunya |
| 5a | BONGKAR | Betulinnya juga pakai rumus. Kolom Ke berapa: kode itu muncul keberapa kali. | Betulin pakai rumus (bawah) → Muncul keberapa? (bawah) | Kamera ke kolom baru F, kepala `Ke-`. F2 diketik `=COUNTIF($A$2:A2; A2)`; kartu rumus menyalakan `$A$2:A2` dengan label *dari atas sampai sini* (rentangnya **membesar** ke bawah, beda dengan kolom Cek yang menghitung seluruh rentang). Klik dua kali pegangan isi: F terisi sampai F1001, **15 sel bernilai 2** disorot sekilas (F641 salah satunya), sisanya 1 |
| 5b | BONGKAR / JAWABAN | Yang muncul kedua kali dapat kode baru: nomor terakhir kategorinya, ditambah satu. Salin, tempel sebagai nilai. Duplikat jadi nol, dan bos nyari... ketemu. | Kode baru otomatis (bawah) → Tempel nilai (atas) → Duplikat nol (atas) | Tab `Kategori` muncul sekilas (8 baris, kolom *Nomor terakhir*, PK 180 disorot lavender), kembali ke `Master`. G1 `Kode baru`; G2 diketik bertahap (`sheet.type {from}`), kartu rumus 4–5 baris menyalakan: `IF(F2=1; A2;` *yang pertama dibiarkan*, `LEFT(A2;3)` *awalan PK-*, `XLOOKUP(… Kategori …)` *nomor terakhir*, `COUNTIFS(…)` *urutan duplikat*, `TEXT(…; "000")` *tiga digit*. Isi-seret G2 → G1001: G641 = **PK-181**. Salin G2:G1001, klik A2, Edit → Paste special → **Values only**: kolom A berganti, **semua merah hilang serentak**, F semua 1, I6 **30 → 0**. Kursor ke I2 `PK-181` → I3 **Tutup Cup 12 oz** |
| 6 | REHOOK | Besoknya admin nambah barang, ngetiknya ngebut. Kode PK satu delapan satu, ditambah spasi di belakang. Cek bilang satu. Aman? Padahal kembar. | Besoknya (atas) → Cek bilang aman (atas) → Spasi nyasar (bawah) | Kamera menuju ujung tabel: baris **1002** ditambah di bawah. A1002 diketik cepat `PK-181␣` (titik koral kecil menandai spasi, pola `Teks`); E1002 = **1**, tidak merah. Pil *Padahal kembar* di samping A641 dan A1002; kursor teks berkedip **setelah** spasi |
| 7 | BONGKAR | Makanya jaga dari awal. Data validation, custom formula. Kode harus muncul sekali, dan sama kayak versi TRIM-nya. Pilih tolak isian. | Cegah, bukan cek (bawah) → Reject (bawah) | Blok A2:A2000 → Data → Data validation → panel kanan: *Custom formula is* `=AND(COUNTIF($A$2:$A$2000; A2)=1; A2=TRIM(A2))`; kartu rumus dua baris menyalakan `COUNTIF(…)=1` (label *sekali saja*) dan `A2=TRIM(A2)` (label *tanpa spasi*). *Advanced options → Reject the input*. Done: A1002 mendapat **segitiga merah** |
| 8 | JAWABAN | Ketik PK satu delapan satu lagi. Ditolak. Pakai spasi? Ditolak juga. PK satu delapan dua, baru masuk. | Ditolak (atas) → Ditolak lagi → Masuk (atas) | Di A1003: ketik `PK-181` → dialog penolakan (pola `Validasi`); ketik `PK-181␣` → ditolak lagi. Di sela itu A1002 diganti `PK-183`, segitiga hilang. A1003 diisi `PK-182`, diterima |
| 9 | DROPDOWN | Kategori sama satuan tinggal dropdown, biar ngga ada kg, kilo, kilogram. | Pilih, jangan ketik (bawah) | Kolom C dan D diberi chip dropdown warna pastel (pola L1-2, tidak diulang penjelasannya); beberapa sel `Kilo`/`kg` bertanda segitiga merah lalu dibetulkan |
| 10 | PELAJARAN | Jadi satu kode, satu barang. Cek pakai COUNTIF, tandai merah, tolak dari awal. Tempelan masih bisa lolos validasi, makanya warna merahnya jangan dicopot. | Tiga lapis (atas) | Latar krem (`kinbg`): tiga kartu bertumpuk *Cek · Tandai · Tolak*; di kartu *Tandai* muncul catatan kecil *jaga tempelan* |
| 11 | CTA | Next, stok sekarang berapa? Jawab dalam satu detik. Follow, biar ngga ketinggalan! | Follow / next: stok sekarang | Latar krem. Dua tab: `Master` (kode terisi) dan `Transaksi` (kosong, garis putus-putus) sebagai pengantar D2; ikon Lottie `lonceng` |

**Hitungan kata VO:** adegan 1 (26) + 2 (18) + 3 (32) + 4 (14) + 5a (12) + 5b (23) + 6 (21) + 7 (20) + 8 (17) + 9 (11) + 10 (23) + 11 (12) = **229 kata** (dihitung dari kolom VO; angka dibaca sebagai kata; hitungan resmi diukur ulang dari `vo.json` setelah TTS). Itu ±121 dtk pada ±1,9 kata/dtk, ditambah meme ±1 dtk dan jeda gulir/tempel ±8 dtk: **±2:10**. Pangkas berurutan bila perlu:
1. Buang adegan 9 (dropdown); pindahkan ke caption. Hemat 11 kata.
2. Di adegan 3 buang "Tarik ke bawah, seribu baris langsung kehitung." Hemat 8 kata.
3. Di adegan 5a ringkas jadi "Betulinnya juga pakai rumus." Hemat 8 kata (kartu rumus tetap menjelaskan `Ke-`).
4. Di adegan 1 buang "Seribu barang di master ini." (angka seribu tetap tampil di layar). Hemat 5 kata.

**Pelafalan.** "PK nol nol satu" dibaca "pe-ka nol nol satu"; "PK satu delapan satu" dan "satu delapan dua" dibaca per angka. Tahun "dua ribu dua puluh enam". COUNTIF dibaca "kaunt-if". XLOOKUP tidak disebut di VO (cukup tampil di layar, sudah dibahas di L1-3).

## Meme

**Hanya satu, setelah adegan 2** (keputusan user 30 Nov 2026: mulanya di depan, dipindah ke setelah "Mau dicari satu-satu?"). Tidak ada meme di bagian tengah atau akhir, dan adegan pengantar meme kedua dibuang.

| # | Saat | Klip | Suasana | Kenapa cocok |
|---|---|---|---|---|
| M1 | Setelah adegan 2, detik ±24 | `what` (Minion bengong), 1,0 dtk | Bingung / kewalahan | Dua barang satu kode, kembarannya tiga puluh di seribu baris: "mau dicari satu-satu?" |

Klip `what` sudah terdaftar di `scripts/meme.mjs` dan belum dipakai episode mana pun (diperiksa di `src/episodes`). Tampilan sama dengan episode Query: latar hitam, klip di tengah, tanpa tulisan, subtitle, transisi, atau SFX, watermark Vlipsy dipangkas, suara 1 dB di bawah narasi. Tidak menertawakan korban, tidak memuji pelaku. Sumber ditulis di caption.

## Riset dan cek fakta

Yang bertanda 🟡 **belum diuji di akun Google Anda**; semuanya bisa dicek di satu sheet uji dalam ±5 menit.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Data validation → *Custom formula is* dengan `COUNTIF(rentang; sel)=1` mencegah duplikat; *Reject the input* di *Advanced options* | ✅ | [Automate Excel](https://automateexcel.com/how-to/prevent-duplicate-entries), [InfoInspired](https://infoinspired.com/google-docs/spreadsheet/how-not-to-allow-duplicates-in-google-sheets/) |
| Rumus validasi ditulis untuk sel kiri atas rentang dan bergeser relatif | ✅ / 🟡 | Perilaku umum; uji sekali di Sheets |
| Isian lama yang melanggar aturan baru tampil dengan segitiga merah | ✅ | Sama seperti L1-2 |
| Validasi **tidak menghentikan tempelan** (paste) | 🟡 | Hasil pencarian: [Bricks](https://www.thebricks.com/resources/guide-how-to-protect-data-validation-in-google-sheets), [Automate Excel](https://www.automateexcel.com/how-to/data-validation-not-working/). Bukan dokumentasi resmi Google; uji dengan menempel kode kembar |
| COUNTIF tidak membedakan huruf besar-kecil, jadi `pk-001` dan `PK-001` terhitung sama | 🟡 | Sumber: [OpenRights](https://openrights.netlify.app/tutorials/countif-trimming-whitespace-duplicates) (situsnya tidak terverifikasi). Uji sekali; contoh di layar tidak memakai huruf kecil |
| COUNTIF mencocokkan seluruh isi sel, jadi `PK-181␣` ≠ `PK-181` | ✅ / 🟡 | Sama seperti SUMIFS di L1-2 (spasi di belakang). Uji sekali |
| Klik dua kali pegangan isi menarik rumus ke bawah selama kolom di sebelahnya terisi | ✅ | Perilaku standar Sheets; kolom D terisi penuh sampai baris 1001, jadi E berhenti di E1001 |
| COUNTIF dengan 1.000 baris × 1.000 sel masih cepat di Sheets | 🟡 | Sekitar satu juta perbandingan; bukan masalah di Sheets, tetapi cek di sheet uji. Untuk puluhan ribu baris sebaiknya pakai kolom bantu atau UNIQUE |
| `TRIM` membuang spasi di ujung | ✅ | Sudah dicek di L1-8 ([dokumentasi TRIM](https://support.google.com/docs/answer/3094140)) |
| Spasi tak-putus (CHAR(160)) tidak dibuang TRIM | ✅ catatan | Tidak dibahas di video; bahan balasan komentar, solusi `SUBSTITUTE(A2; CHAR(160); " ")` |
| Karakter `*`, `?`, `~` di kriteria COUNTIF bisa dibaca sebagai wildcard | 🟡 | Dari pengetahuan, belum dicek ke dokumentasi COUNTIF. Kode contoh hanya huruf, angka, strip |
| XLOOKUP mengembalikan kecocokan **pertama** dari atas | 🟡 | Perilaku bawaan (mode cari pertama ke terakhir); cek sekali |
| Format bersyarat *Custom formula is* dengan referensi `$A2` per baris | ✅ | Sudah dipakai di L1-6 |
| `COUNTIF($A$2:A2; A2)` (rentang membesar) menghasilkan "kemunculan ke-n" dari atas | ✅ / 🟡 | Pola rentang membesar disebut di hasil riset yang sama dengan validasi duplikat ([Automate Excel](https://automateexcel.com/how-to/prevent-duplicate-entries)); uji sekali |
| Kriteria COUNTIFS `"PK*"` (wildcard `*`) mencocokkan semua kode berawalan PK | ✅ / 🟡 | Wildcard didukung kriteria COUNTIF(S) di Sheets; uji sekali. Kode contoh tidak memuat `*`, `?`, `~` |
| `TEXT(angka; "000")` memberi tiga digit (`181`); `LEFT(A2;3)` = `PK-` | ✅ / 🟡 | Format `"000"` standar; cek di locale Indonesia (pemisah `;`) |
| Edit → Paste special → **Values only** menempel hasil rumus sebagai nilai, menimpa kolom kode | ✅ | Menu bawaan Sheets (Ctrl+Shift+V) |
| Mengubah kode barang yang sudah dipakai di transaksi/PO lama memutus riwayat | catatan | Di episode ini master baru, jadi aman. Dicantumkan di caption supaya penonton mencatat kode lama dulu |
| Nomor terakhir di tab `Kategori` diketik tangan | catatan | Harus dinaikkan setiap kode baru dipakai; alternatif otomatis lihat keputusan no. 2 |

## Kebutuhan produksi (bila naskah disetujui)

- **Kemampuan baru yang wajib: aturan validasi rumus** (`ValidationRule.kind: 'custom'` di `src/apps/sheets/state.ts:62`). `invalidFor` sekarang hanya menilai satu nilai (`list`, `number`, `date`, `checkbox`), jadi perlu versi yang menerima konteks tab (data lain dalam rentang) dan mengevaluasi rumus lewat `src/engine/formula.ts`. Panel *Data validation rules* perlu baris *Custom formula is*; dialog penolakan memakai ulang pola episode `Validasi`. Penyelesai sasaran di `resolve.ts`.
- **Kemampuan baru: tabel 1.000 baris.** Perlu dicek: (a) kinerja render `Sheets.tsx` dan evaluasi rumus per frame untuk 1.001 baris × 5 kolom (hanya baris yang tampil yang digambar; COUNTIF 1.000 sel × 1.000 baris dihitung sekali dan di-cache, bukan tiap frame), (b) gulir cepat pada kamera (kejadian gulir/`sheet.scroll`; bila belum ada, tambahkan dan buat fungsi dari nomor frame), (c) **klik dua kali pegangan isi** (`sheet.fillhandle` ganda; pola isi-seret dari `fill.ts` sudah ada, tinggal panjang tarikan sampai baris 1001), (d) kepala baris berangka sampai 1002–1003 muat di jendela.
- **Rumus yang sudah ada dan cukup**: `COUNTIF`, `COUNTIFS`, `XLOOKUP` (termasuk lintas tab), `TRIM`, `AND`, `IF`; format bersyarat `Custom formula is` (`cf.ts`). **Perlu ditambah di `formula.ts`**: `LEFT`, `TEXT` (format `"000"`; sudah tercantum di lampiran path), wildcard `*` di kriteria COUNTIF(S), dan rentang membesar (`$A$2:A2`) di COUNTIF(S).
- **Kemampuan baru: tempel nilai.** Adegan 5b menyalin G2:G1001 lalu Edit → Paste special → **Values only** ke A2:A1001. Perlu kejadian salin/tempel nilai di Sheets (cek dulu apakah `pastes` bernama dan `sheet.set` di `state.ts` sudah cukup; bila belum, tambah `sheet.pastevalues`), menu *Paste special* di bilah menu, dan tab `Kategori` (8 baris) yang dirujuk rumus. Kartu rumus G2 sepanjang 4–5 baris dengan baris ≤ 46 karakter.
- **Dipakai ulang**: `sheet.mark`, `sheet.tip`, kartu rumus `fxparts`, penanda spasi koral dari episode `Teks`, chip dropdown, kartu CTA krem, Lottie `lonceng`.
- **Data**: `src/episodes/master/data.ts` berisi `BARANG` (1.000 baris, dibangkitkan deterministik dengan `rng(seed)`; 985 kode unik + 15 baris pemakai ulang kode; pasangan utama baris 7 dan 641; PK hanya punya satu duplikat) dan `KATEGORI` (awalan, nama, nomor terakhir) ditulis sekali, dipakai video, uji, dan nanti D2.
- **Uji `test/master.test.ts`**: panjang data 1.000 (985 kode unik + 15 baris pemakai ulang); I6 = 30 sebelum perbaikan dan **0 sesudah tempel nilai**; F641 = 2 dan G641 = `PK-181`; semua kode di kolom G unik dan tidak bentrok; sesudah tempel semua E = 1 dan tab `Kategori` tidak berubah; E1002 = 1 untuk kode berspasi; aturan DV menolak `PK-181` dan `PK-181␣`, menerima `PK-182`; `PK-182`/`PK-183` bebas di data; tepat satu meme, letaknya setelah adegan 2; layar meme polos; tata letak (`layoutCheck: true`); batas waktu evaluasi COUNTIF.
- **Meme**: `what` sudah terdaftar di `scripts/meme.mjs`; tidak ada klip baru yang perlu ditambahkan.
- **Slug episode**: usul `Master`, portrait saja, `hideDock: true`, `clock: 'Sel 08.30'`, **detik 0 langsung di tab `Master`** (tanpa desktop dan notifikasi).

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/teks/voice.json`, `delivery` per adegan.
- Nada: 1 bingung lalu heran di "gelas cup?"; 2 menjelaskan, sedikit panik di "tiga puluh", pasrah di "satu-satu?" (meme menyambung); 3 tenang menjelaskan, penekanan di "Satu berarti unik. Lebih dari satu, duplikat" dan puas di "tiga puluh"; 4 cepat; 5a tenang menjelaskan; 5b yakin, puas di "nol" dan lega di "ketemu"; 6 santai lalu kaget kecil di "Aman?" dan datar di "Padahal kembar."; 7 yakin dan mantap; 8 cepat, puas di "baru masuk."; 9 ringan; 10 tenang mengajak; 11 ceria.
- Angka sebagai kata. Jeda kecil sebelum "Ditolak." supaya dialog penolakan sempat tampil.

## Caption Instagram

Santai, bukan contekan rumus (rumusnya sudah di video). Hook sendiri, beda dari narasi; ajak simpan dan komen. Revisi 30 Nov 2026: versi pertama terlalu teknikal.

```
Stok gudang kamu bisa bohong, dan sering penyebabnya sepele banget: dua barang pakai satu kode 😬

Di video ini ketahuan ada 30 baris kembar di antara 1.000 barang. Mata biasa mana bakal nemu.

Bagusnya, nyarinya bisa otomatis, betulinnya juga, dan ke depannya kodenya ngga bisa dobel lagi.

Simpan dulu buat nanti pas ngerapiin data barang 📌
Rumusnya mau aku tuliskan? Komen "KODE" ya 👇

Pernah nemu kode barang kembar di gudang atau tokomu? Ceritain di komen 😅

Seri Gudang & Operasional Google Sheets · eps 1
Data fiktif. Meme: Despicable Me (Illumination) via Vlipsy

#googlesheets #spreadsheet #gudang #inventory #tipskerja
```

Catatan: kalau mengganti kode barang yang sudah dipakai di PO atau transaksi lama, riwayatnya ikut putus. Pesan ini sengaja dibuang dari caption; taruh di komentar pertama atau balasan komentar bila ada yang bertanya.

## Alternatif hook

- "Seribu barang di gudang ini. Tiga puluh barisnya punya kode kembar." (hook angka dulu)
- "Aku ketik kode tutup cup... yang muncul gelas." (hook layar seperti naskah, versi satu kalimat)

## Yang perlu Anda putuskan saat review

1. **Durasi ±2:10 sekarang.** Seribu baris, hitungan tiga puluh, dan perbaikan lewat rumus menambah kata (229). Lebih panjang dari L1-8 (2:08). Setuju, atau pangkas adegan dropdown (no. 9) lebih dulu? Urutan pangkas ada di bawah tabel adegan.
2. **Nomor terakhir per kategori di tab `Kategori` diketik tangan** (BJ 118, … PK 180). Sederhana dan bisa dijelaskan dalam 5 detik, tetapi angkanya harus dinaikkan tiap kode baru dipakai. Alternatif: dihitung otomatis (`MAXIFS` atas kolom bantu angka dari `VALUE(RIGHT(A2;3))`), lebih kuat tetapi tambah satu kolom dan rumus lebih panjang. Pilih yang mana?
3. **Rumus validasi yang agak panjang** (`AND(COUNTIF…; A2=TRIM(A2))`) ditampilkan di kartu rumus dua baris. Cukup, atau mau versi lebih sederhana (hanya COUNTIF) dan spasi dibahas di komentar?
4. **CTA ke D2** ("Stok sekarang berapa? Jawab dalam satu detik"), bukan polling seperti L1-8. Setuju?

## Catatan produksi (30 Nov 2026)

Episode `Master` (`src/episodes/master/`) dibuat dari draf 3. Yang berbeda dari naskah:

- **Adegan 5b dipecah dua adegan suara**: `baru` ("Yang muncul kedua kali dapat kode baru: nomor terakhir kategorinya, ditambah satu.") dan `tempel` ("Salin, tempel sebagai nilai. Duplikat jadi nol, dan bos nyari... ketemu."). Alasannya waktu: tab Kategori, ketik rumus G2, isi 1.000 baris, Paste special, dan cari kode tidak muat di 11,5 detik narasi. Teks suaranya sama persis, hanya diberi jeda visual di antaranya.
- **Durasi ±2:25**, bukan ±2:10: narasi 229 kata ditambah jeda visual (gulir 1.000 baris, tempel nilai, panel format bersyarat dan validasi).
- **Dropdown (adegan 9)** hanya menampilkan chip pastel kategori dan satuan; tidak ada sel `kilo`/`kg` yang dibetulkan, karena data episode tidak memuatnya.
- **Mesin**: ditambah `LEFT`, `TEXT("000")`, `AND`; `COUNTIF(rentang; sel_kosong)` kini tidak menghitung sel kosong (tanpa ini format bersyarat mewarnai ratusan baris kosong); aturan validasi `custom` (rumus); kejadian `sheet.pastevalues`. Nilai yang ditempel dihitung mesin rumus (`pasteValues()` di `data.ts`), bukan diketik.
- **Belum diuji di akun Google**: lihat tabel *Riset dan cek fakta* (status 🟡) di atas; video menampilkan perilaku yang ditiru mesin, bukan rekaman Sheets asli.
- **Intro seri (revisi 30 Nov 2026)**: sesudah meme ada layar krem ±3,4 detik tanpa narasi: ikon gudang, "Gudang & Operasional", judul episode **"Data Master untuk barang"**, dan lima chip modul jalur D (Data Master menyala; tanpa nomor). Komponen baru `seri` (`src/desktop/Seri.tsx`). Judul dokumen Sheets di video diganti "Data Master Barang". Durasi jadi ±2:28.
- Revisi lain: judul "Kok gelas?" dan hasil pencarian baru muncul saat kata "gelas"; kartu rumus validasi AND memakai `qcard` (label di kanan tiap baris) dan baris Formula di panel dibuang.

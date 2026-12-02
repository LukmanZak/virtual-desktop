# Naskah Reels D2P2: "Stok kok minus?" (Part 2)

Status: **video dibuat dari draf 1** (2 Des 2026, episode `StokP2`, `out/stokp2-9x16.mp4`, ±79 dtk, tanpa meme; CTA diubah jadi ajakan follow tips lainnya, intro seri satu chip). Lanjutan **Part 1** ([d2p1-stok-sekarang.md](d2p1-stok-sekarang.md)); data, lebar kolom, dan aturan bingkai sama dengan Part 1.

Jalur **D. Gudang & Operasional** di [path-belajar-sheets.md](path-belajar-sheets.md). Prasyarat penonton: Part 1 (SUMIFS stok), L1-6 (format bersyarat rumus kustom), D1 (kode tutup cup dipindah dari `PK-001` ke `PK-181`).

| | |
|---|---|
| Format | **9:16 portrait**, bingkai utuh seperti Part 1 |
| Durasi | **148 kata**, perkiraan **±1:27** (±78 dtk + intro seri 3,4 dtk + jeda visual ±6 dtk untuk panel format bersyarat dan saringan). Batas keras 1:30, jadi urutan pangkas no. 1 mungkin masih dipakai |
| Suara | **Achird**, `style` sama dengan Part 1 |
| Meme | **Tidak ada** |
| Kasus | Lanjutan Part 1, masih **15 Desember 2026**. Stok tutup cup **−64**. Penyebabnya surat jalan tutup cup tanggal 3 Des 2026 dicatat pakai **kode lama `PK-001`**, kode yang di D1 tinggal milik gelas cup. Akibatnya gelas cup kelebihan 100: stoknya bukan 162, tapi **62** |
| Aplikasi di layar | Chrome + Google Sheets. **Detik 0 di tab `Stok`**, baris `PK-181` |
| Struktur | Hook (minus, rumusnya benar) → Tanya (satu baris salah dari 1.500) → intro seri (Part 2) → alarm format bersyarat → baca baris minus (masuk cuma opname) → saring keterangan → kode lama → kenapa → betulkan (36 dan 62) → pelajaran → CTA ke D3 |

**Ide besar:** rumus cuma sejujur datanya. Kode yang sah tapi salah barang tidak ditolak siapa pun, tapi **kolom Nama** (XLOOKUP dari Part 1) sebenarnya sudah memberi tahu. Benang merah: **tutup cup −64 → alarm merah → masuknya cuma opname → saring "tutup" → surat jalan tutup cup bernama gelas cup → `PK-001` kode lama → `PK-181` → tutup 36, gelas 162 → 62**.

## Data di layar

Sama dengan Part 1 (tab `Transaksi`, `Stok`, `Master`, lebar kolom, `src/episodes/stok/data.ts`). Keadaan awal Part 2 = keadaan akhir Part 1 (baris 1502 Bandung sudah tercatat; `PK-001` = 162, `PK-181` = −64).

Yang baru di Part 2:

```
CF Stok        =$E2<0   (A2:E2000, merah muda)                         ← adegan 3
Saringan F     Filter by condition → Text contains "tutup"            ← adegan 5
Transaksi!B±1048   PK-001 → PK-181 (diketik)                          ← adegan 7
```

Saringan `tutup` menampilkan **3 baris** (surat jalan yang menyebut tutup cup); hanya satu yang kolom Namanya bukan tutup cup. Angka sesudah dibetulkan: `PK-181` Masuk 160, Keluar 124, **Stok 36**; `PK-001` Masuk 240, Keluar 178, **Stok 62**. Syarat uji ada di Part 1 (`test/stok.test.ts`).

## Adegan

Aturan bingkai sama dengan Part 1: yang ditunjuk/disebut harus utuh; bila tidak muat, zoom ke kolom yang disebut. Kode `D2P2` **tidak tampil di layar**; yang tampil "Part 2".

| # | Tahap | Suara (VO) | Judul di layar | Bingkai | Visual (portrait) |
|---|---|---|---|---|---|
| 1 | HOOK | Stok tutup cup: minus enam puluh empat. Rumus SUMIFS-nya bener. Berarti yang salah... datanya. | Minus 64 (atas) → Rumusnya bener (bawah) | baris `PK-181` A:E, lalu `C2` + bilah rumus | **Detik 0 di tab `Stok`**, baris `PK-181` utuh A:E, Stok **−64** disorot merah. Pada "Rumus SUMIFS-nya bener": klik C2, kamera ke bilah rumus (rumus terbaca utuh), centang hijau kecil |
| 2 | TANYA | Satu baris aja salah dari seribu lima ratus, ketemunya gimana? | Satu dari 1.500 (atas) | `A:E` tab `Transaksi` | Klik tab `Transaksi` (`goTab`), gulir cepat 1.500 baris di bingkai A:E |
| — | INTRO SERI | — *(tanpa narasi)* | — | layar penuh | Layar krem ±3,4 dtk: "Stok masuk & keluar" + **"Part 2"**. **Hanya satu chip**, "Stok masuk & keluar" (menyala); chip jalur lain tidak ditampilkan |
| 3 | BONGKAR (alarm) | Pertama, pasang alarm. Format bersyarat, rumus kustom: stok di bawah nol, merah. | Alarm minus (bawah) | panel kanan utuh, lalu `A:E` | Tab `Stok`, blok A2:E2000 → panel *Conditional formatting rules*: *Custom formula is* `=$E2<0`, isi merah muda. Kamera menampilkan **panel utuh** (kolom tabel di belakangnya boleh tertutup). Done: gulir cepat kolom E, **hanya satu** baris merah: `PK-181` |
| 4 | BONGKAR (baca) | Tutup cup: masuknya cuma enam puluh, dari opname. Keluarnya seratus dua puluh empat. Berarti ada barang masuk yang nyasar. | Masuk cuma opname (atas) | baris `PK-181` A:E | `sheet.mark` lavender di Masuk **60** (chip *opname*), peach di Keluar **124**. Pada "nyasar": tanda tanya koral di sel Masuk, tetap di dalam bingkai (tanpa panah ke luar layar) |
| 5 | BONGKAR (lacak) | Saring keterangan yang ada kata tutup. Ketemu: surat jalan tutup cup, tapi namanya gelas cup. Kodenya masih kode lama, PK nol nol satu. | Saring "tutup" (bawah) → Nama ngga cocok (atas) → Kode lama (atas) | menu saringan F utuh; lalu `B:F` 3 baris hasil | Tab `Transaksi`, ikon corong F1 → *Filter by condition → Text contains* `tutup` (menu saringan tampil utuh, kamera zoom ke menu). Tersisa 3 baris; bingkai `B:F` (72+170+74+52+230 = 598 px, pas di irisan portrait, tanpa kolom Tanggal). Baris 3 Des: Keterangan `SJ CV Kemas Jaya: tutup cup 12 oz` dan Nama **Gelas Cup 12 oz** disorot koral berpasangan (garis penghubung). Lalu Kode `PK-001` disorot, chip *kode lama* |
| 6 | KENAPA | Kode tutup cup udah pindah waktu master dibetulin, tapi yang nyatat masih hafal kode lama. | Kode lama nempel (atas) | tab `Master` baris 7 dan `PK-181` | Tab `Master` sekilas: baris 7 `PK-001` Gelas Cup 12 oz dan baris `PK-181` Tutup Cup 12 oz disorot bergantian (dua baris tidak berdekatan → kamera pindah, bukan zoom out sampai teks kecil) |
| 7 | JAWABAN | Ganti jadi PK satu delapan satu. Merahnya hilang. Tutup cup tiga puluh enam, dan gelas cup ternyata cuma enam puluh dua. Permintaan Bandung masih aman. | Tutup 36 (atas) → Gelas 62 (atas) | `B:C` baris 3 Des; lalu `A:E` dan `E:G` | Kembali ke `Transaksi` (masih tersaring), B diketik `PK-181`, Nama berganti **Tutup Cup 12 oz**. Saringan dilepas, tab `Stok`: baris merah hilang, `PK-181` = **36**. Kamera geser ke kotak cari `E:G`: G4 **162 → 62** (angka bergulir) |
| 8 | PELAJARAN | Jadi kolom Nama itu bukan hiasan. Tiap input, lirik namanya. Nama ngga cocok, kodenya salah. | Lirik kolom Nama (atas) | `B:C` baris contoh, lalu layar penuh | Satu baris input baru diketik di `Transaksi` (bingkai B:C): kode diketik, Nama muncul, kaca pembesar menyorot Nama. Lalu `aidim` + satu kartu pastel bergradasi (ikon kaca pembesar di atas sel Nama). Tanpa teks kecil |
| 9 | CTA | Mau tips Sheets dan teknologi lainnya? Follow, biar ngga ketinggalan! | Follow buat tips lainnya | layar penuh | `dim` + satu kartu `lcard` pastel. Lottie `lonceng`. Tanpa tab baru |

**Hitungan kata VO:** 1 (14) + 2 (10) + 3 (12) + 4 (19) + 5 (23) + 6 (15) + 7 (25) + 8 (15) + 9 (15) = **148 kata**. ±78 dtk + intro 3,4 + jeda ±6 = **±1:27**, masih dekat batas. Bila hasil TTS lewat 1:30, pangkas berurutan:
1. Adegan 7: buang "Permintaan Bandung masih aman." (−4)
2. Adegan 4: buang "Keluarnya seratus dua puluh empat." (−5; angka tetap disorot)
3. Adegan 6 dibuang (−14); "kode lama" di adegan 5 sudah cukup, tab `Master` tidak ditampilkan.
4. Intro seri dipendekkan jadi 2,5 dtk.

**Pelafalan.** "PK nol nol satu" = "pe-ka nol nol satu"; "PK satu delapan satu" per angka. "Minus enam puluh empat" dengan jeda kecil sebelum "minus".

## Riset dan cek fakta

🟡 = belum diuji di akun Google Anda.

| Klaim | Status | Catatan |
|---|---|---|
| Format bersyarat *Custom formula is* `=$E2<0` mewarnai seluruh baris | ✅ | Pola L1-6 |
| *Filter by condition → Text contains* di menu saringan kolom | ✅ | Menu bawaan Sheets |
| Kriteria *Text contains* tidak membedakan huruf besar-kecil (`tutup` cocok dengan `Tutup`) | 🟡 | Uji sekali |
| Mengganti kode di master tidak mengubah kode di transaksi lama | ✅ | Kode di `Transaksi` teks yang diketik, bukan tautan; menyambung catatan D1 |
| Sheets tidak melarang stok negatif dengan sendirinya | ✅ | Hasil rumus biasa; alarm dibuat dengan format bersyarat |
| Pencegahan lebih kuat (bahan balasan komentar) | catatan | Kolom cek di `Transaksi` yang membandingkan Nama dengan barang di surat jalan butuh data supplier terstruktur; di luar cakupan Reels |

## Kebutuhan produksi (bila naskah disetujui)

- **Episode `StokP2`**, portrait saja, `hideDock: true`, `clock: 'Sel 16.45'`, detik 0 di tab `Stok` baris `PK-181`; data dari `src/episodes/stok/data.ts` (keadaan akhir Part 1 dihitung mesin, bukan disalin).
- **Sheets**: saringan *Text contains* (`sheet.filter`, sama dengan kebutuhan Part 1); panel *Conditional formatting rules* sudah ada (`cf.ts`). Menu saringan kondisi (*Filter by condition → Text contains*) belum ada di mesin: dibangun baru (`sheet.condfilter`).
- **Uji bingkai** di `test/layout.test.ts` sama dengan Part 1; menu saringan dan panel format bersyarat harus utuh di layar saat ditunjuk.
- **Uji `test/stok.test.ts`**: angka Part 2 (36, 62, tidak ada stok negatif sesudah dibetulkan); tidak ada meme; durasi ≤ 90 dtk.

## Catatan suara (Achird)

- Nada: 1 serius dan curiga, jeda sebelum "datanya"; 2 menantang; 3 yakin; 4 seperti detektif, menekan "cuma enam puluh"; 5 pelan di "tapi namanya gelas cup", sadar dan sedikit geli di "kode lama"; 6 santai menjelaskan; 7 lega, kaget kecil di "ternyata cuma enam puluh dua", tenang di "masih aman"; 8 tegas di "kodenya salah"; 9 ceria.

## Caption Instagram

```
Stok minus itu bukan bug. Itu tanda ada barang yang "nyasar" ke kode lain 🕵️

Di Part 2 ini satu surat jalan salah kode bikin dua barang salah stok sekaligus: yang satu minus, yang satu kelihatan aman padahal tinggal sepertiganya.

Pelakunya? Kode lama yang masih nempel di kepala 🤦

Simpan buat pas stokmu mulai aneh 📌
Pernah ngalamin stok minus juga? Biasanya gara-gara apa? Cerita di komen 👇

Belum nonton Part 1? Cek postingan sebelumnya.

Gudang & Operasional Google Sheets · eps 2 · Part 2
Data fiktif.

#googlesheets #spreadsheet #stokbarang #gudang #tipskerja
```

## Yang perlu Anda putuskan saat review

1. **Adegan 6 (tab `Master`)** menjelaskan kenapa kode lama masih dipakai, tapi paling mudah dibuang bila durasi lewat. Pertahankan?

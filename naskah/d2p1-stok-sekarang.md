# Naskah Reels D2P1: "Stok sekarang berapa?" (Part 1)

Status: **video dibuat dari draf 1** (1 Des 2026, episode `StokP1`, `out/stokp1-9x16.mp4`, 88 dtk; lihat *Catatan produksi* di akhir). Menggantikan draf `d2-stok-masuk-keluar.md` (±2:13), yang dipecah jadi **Part 1** (berkas ini) dan **Part 2** ([d2p2-stok-minus.md](d2p2-stok-minus.md)) supaya tiap Reels **maks 1:30**.

Modul kedua jalur **D. Gudang & Operasional** di [path-belajar-sheets.md](path-belajar-sheets.md), lanjutan D1 ([d1-master-barang.md](d1-master-barang.md)): tab `Master` hasil D1 dipakai apa adanya. Prasyarat penonton: L1-2 (dropdown), L1-3 (XLOOKUP), D1.

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian yang sedang dipakai; **bingkai utuh** (lihat *Aturan bingkai*) |
| Durasi | **143 kata**, perkiraan **±1:27** (±1,9 kata/dtk Achird ≈ 76 dtk + meme 2,65 dtk + intro seri 3,4 dtk + jeda visual ±5 dtk). Batas keras 1:30 |
| Suara | **Achird** (TTS Gemini), tanpa wajah, `style` sama dengan `Master`. Saat meme tampil, narasi berhenti |
| Meme | **Satu, setelah adegan 2**: `office` (The Office "No, God, please no"), pilihan user |
| Kasus | Gudang Kopi Senja, **15 Desember 2026**. Cabang Bandung minta 20 pak gelas cup. Transaksi sejak opname 1 Desember sudah **1.500 baris**. SUMIFS menjawab 182, Bandung ambil 20 jadi 162. Di akhir: tutup cup **minus 64** (cliffhanger ke Part 2) |
| Aplikasi di layar | Chrome + Google Sheets. **Detik 0 sudah di tab `Transaksi`** |
| Struktur | Hook → Tanya/tunda + meme → intro seri (Part 1) → satu tabel + Jenis dropdown → Nama dari XLOOKUP → SUMIFS masuk/keluar → jawaban 182 → pembuktian 162 → pelajaran → cliffhanger minus + CTA Part 2 |

**Ide besar:** stok bukan angka yang diketik, tapi hasil hitung semua gerakan barang. Semua masuk dan keluar dicatat di satu tabel, stok tiap barang tinggal satu SUMIFS. Benang merah: **gelas cup `PK-001`: Bandung minta 20 → SUMIFS 182 → catat 20 keluar → 162 → tapi tutup cup −64?**

Catatan untuk Part 2: angka 182/162 sengaja memuat satu baris salah catat (surat jalan tutup cup tercatat `PK-001`). Part 1 tidak menyinggungnya sampai cliffhanger; Part 2 membetulkannya jadi 62.

## Data di layar

Data ini dipakai **kedua part** (Part 2 merujuk ke sini).

**Tab `Transaksi`** (detik 0), **A1:F1501** (1 baris kepala + 1.500 transaksi):

| Kolom | Isi | Lebar (px dunia) |
|---|---|---|
| A Tanggal | `1 Des 2026` … `15 Des 2026` | 88 |
| B Kode | kode master | 72 |
| C Nama | XLOOKUP dari `Master` | 170 |
| D Jenis | dropdown `Masuk` (chip mint) / `Keluar` (chip peach) | 74 |
| E Qty | angka | 52 |
| F Keterangan | `Opname 1 Des`, `SJ <supplier>: <barang>`, `Cabang Jakarta/Bandung/Yogyakarta` | 230 |

Seluruh A:F (±686 px + kepala baris) **lebih lebar** dari irisan portrait (±607 px), jadi tabel ini tidak pernah ditampilkan utuh untuk dibaca; tiap adegan memilih bingkai kolom.

**Tab `Stok`**, **A1:E1003** (1 baris kepala + 1.002 barang): **Kode (A, 72) | Nama (B, 170) | Masuk (C, 64) | Keluar (D, 64) | Stok (E, 60)**, kolom F sempit (20) sebagai jarak, lalu kotak cari **G (150): G1 `Cari kode`, G2 kode, G3 nama, G4 stok**. A:E = 430 px, E:G = 230 px.

**Tab `Master`** dari D1, tidak diubah: 1.002 barang (1.000 barang hasil perbaikan D1 + `PK-182`, `PK-183`), semua kode unik.

**Pembentukan data (`src/episodes/stok/data.ts`, dipakai `StokP1` dan `StokP2`):** mengimpor `BARANG`/`pasteValues()` dari `src/episodes/master/data.ts`, transaksi dibangkitkan dengan `rng(seed)`:

| Bagian | Baris | Tanggal | Jenis | Keterangan |
|---|---|---|---|---|
| Opname | 1.000 (satu per barang asli D1) | 1 Des 2026 | Masuk | `Opname 1 Des` |
| Penerimaan supplier | ±60 | 2–15 Des | Masuk | `SJ <supplier fiktif>: <barang>` |
| Kirim ke cabang | ±440 | 1–15 Des | Keluar | `Cabang Jakarta` / `Cabang Bandung` / `Cabang Yogyakarta` |

Jumlah **1.500 baris**, urut tanggal. Barang utama:

| Kode | Nama | Opname | Masuk lain | Keluar | Part 1 | Part 2 (dibetulkan) |
|---|---|---|---|---|---|---|
| `PK-001` | Gelas Cup 12 oz | 140 | 100 (5 Des) **+ 100 salah catat** (3 Des) | 158, lalu +20 Bandung | **182 → 162** | **62** |
| `PK-181` | Tutup Cup 12 oz | 60 | **0** (penerimaannya tercatat ke `PK-001`) | 124 | **−64** | **36** |

Baris salah catat (satu-satunya di data, dibahas di Part 2): ±baris 1.048 · 3 Des 2026 · **`PK-001`** · Gelas Cup 12 oz · Masuk · 100 · `SJ CV Kemas Jaya: tutup cup 12 oz`.

Baris tambahan adegan 7: **1502** · 15 Des 2026 · `PK-001` · Gelas Cup 12 oz · Keluar · 20 · `Cabang Bandung`.

Rumus:

```
Transaksi!C2  =XLOOKUP(B2; Master!A:A; Master!B:B; "Kode tidak ada")   ← adegan 4 (sudah terisi sampai C1501)
Stok!A2       =FILTER(Master!A2:B2000; Master!A2:A2000<>"")             ← sudah ada, tumpah ke A2:B1003
Stok!C2       =SUMIFS(Transaksi!E:E; Transaksi!B:B; A2; Transaksi!D:D; "Masuk")    ← adegan 5
Stok!D2       =SUMIFS(Transaksi!E:E; Transaksi!B:B; A2; Transaksi!D:D; "Keluar")   ← adegan 5
Stok!E2       =C2-D2                                                    ← adegan 5; C2:E2 ditarik ke baris 1003
Stok!G3       =XLOOKUP(G2; A2:A2000; B2:B2000; "Tidak ada")             ← adegan 6
Stok!G4       =XLOOKUP(G2; A2:A2000; E2:E2000; "-")                     ← adegan 6, 7
DV Transaksi  D2:D2000 dropdown Masuk, Keluar (Reject the input)        ← sudah terpasang, ditunjuk di adegan 3
```

Part 1 **tidak** memasang format bersyarat stok negatif; itu materi Part 2.

Kartu rumus SUMIFS (tiap baris ≤ 46 karakter):

```
=SUMIFS(Transaksi!E:E;      ← jumlahkan Qty
  Transaksi!B:B; A2;        ← kodenya ini
  Transaksi!D:D; "Masuk")   ← jenisnya Masuk
```

Syarat data (`test/stok.test.ts`, dipakai kedua part):

| Syarat | Kenapa |
|---|---|
| `TRANSAKSI.length === 1500`; 1.000 baris opname bertanggal 1 Des 2026 | Angka seribu lima ratus asli |
| Semua kode di `Transaksi` ada di `Master` (kolom C tidak pernah "Kode tidak ada") | Kode lama `PK-001` tetap kode sah, makanya lolos |
| Part 1: `PK-001` = **182**, sesudah baris 1502 = **162**; `PK-181` = **−64** dan satu-satunya stok negatif | Jawaban, pembuktian, cliffhanger |
| Part 2: sesudah baris salah dibetulkan `PK-001` = **62**, `PK-181` = **36**, tidak ada stok negatif | Jawaban Part 2 |
| Saldo berjalan `PK-001` dan `PK-181` (sesudah dibetulkan) tidak pernah di bawah 0 | Dipakai lagi di D3 kartu stok |
| Semua angka dihitung mesin; SUMIFS 1.002 × 1.500 × 2 dalam batas waktu | Aturan proyek |

## Aturan bingkai (tidak terpotong)

Keputusan user 1 Des 2026: **yang ditunjuk atau disebut narasi harus utuh di layar.** Kolom **Bingkai** di tabel adegan menyebut rentang yang wajib utuh (tepi kiri dan kanan sel terlihat, tidak tertutup judul atau subtitle). Bila rentang tidak muat, kamera **zoom ke kolom yang sedang disebut**, bukan menampilkan tabel lebar dengan kolom setengah. Kolom di luar bingkai boleh terlihat sebagian di tepi layar hanya bila tidak sedang dibicarakan. Gelembung komentar, chip, dan dropdown yang terbuka termasuk bingkai.

## Adegan

Judul layar Label pastel, berbeda dari subtitle; posisi mengikuti `CLAUDE.md` (bilah rumus/kepala tabel → bawah, seluruh tabel → atas). Tahun eksplisit "15 Desember 2026". Kode `D2P1` **tidak tampil di layar**; yang tampil "Part 1".

| # | Tahap | Suara (VO) | Judul di layar | Bingkai | Visual (portrait) |
|---|---|---|---|---|---|
| 1 | HOOK | Lima belas Desember dua ribu dua puluh enam. Cabang Bandung minta dua puluh pak gelas cup. Stoknya sisa berapa? Transaksinya... seribu lima ratus baris. | 15 Des 2026 (atas) → Sisa berapa? (bawah) | `A1490:E1501` + gelembung komentar | **Detik 0 di tab `Transaksi`**, baris akhir (14–15 Des). Gelembung komentar *Cabang Bandung* menempel di C1501 (di dalam bingkai): "Minta 20 pak gelas cup 12 oz ya". Pada "seribu lima ratus": gulir cepat ke atas, angka kepala baris berlari 1501 → 1, bingkai tetap A:E |
| 2 | TANYA / TUNDA | Biasanya disaring, terus dijumlahin pakai kalkulator. Masuk berapa, keluar berapa. Kelar-kelar, cabangnya udah nelpon tiga kali. | Cara lama (atas) | `B:E` saat menyaring; status bar *Sum* | Kolom Kode disaring `PK-001` (ikon corong di B1), ±20 baris tersisa. Sel Qty disorot satu per satu (`sheet.mark` pindah cepat). Kamera **zoom ke pojok kanan bawah** sekilas: status bar *Sum: …* berubah-ubah (angka harus terbaca, bukan teks kecil terpotong). "Tiga kali": tiga gelembung komentar bertumpuk ("?", "??", "Jadi ada?") di dalam bingkai |
| M1 | MEME (panik) | — | — | — | **`office`** (The Office "No, God, please no"), 2,65 dtk. Latar hitam, klip di tengah, tanpa tulisan, subtitle, transisi, atau SFX |
| — | INTRO SERI | — *(tanpa narasi)* | — | layar penuh | Layar krem ±3,4 dtk (`seri`, pola D1): ikon gudang, "Gudang & Operasional", judul **"Stok masuk & keluar"** + **"Part 1"**, chip modul jalur D (*Stok* menyala, tanpa nomor) |
| 3 | BONGKAR | Kuncinya, semua keluar-masuk barang dicatat di satu tabel. Jenisnya dropdown: masuk atau keluar. Opname jadi baris masuk pertama. | Satu tabel saja (atas) → Masuk / Keluar (bawah) | `A1:E12`, lalu `D` + dropdown terbuka, lalu `D:F` baris opname | Saringan dilepas. Kepala A–E disorot berurutan, lalu kamera **geser ke D:F** untuk Keterangan (bukan tabel penuh). Klik sel D: dropdown terbuka (chip *Masuk* mint, *Keluar* peach), daftar dropdown utuh di layar. Baris opname (`Opname 1 Des`, *Masuk*) disorot lavender |
| 4 | BONGKAR | Namanya diambil XLOOKUP dari master. | Nama otomatis (bawah) | `B2:C2` + bilah rumus | Klik C2: bilah rumus `=XLOOKUP(B2; Master!A:A; Master!B:B; "Kode tidak ada")`; kamera zoom ke bilah rumus supaya rumus terbaca utuh (bilah rumus digulir bila perlu, rumus tidak terpotong di tepi) |
| 5 | BONGKAR | Pindah ke tab Stok. Masuk: SUMIFS, jumlahkan Qty yang kodenya ini dan jenisnya Masuk. Keluar: rumus sama, ganti Keluar. Stok: masuk dikurangi keluar. | SUMIFS dua syarat (bawah) → Masuk − Keluar (bawah) | `A1:E3` + kartu rumus | Kamera mundur ke bilah tab, klik `Stok` (`goTab`), lalu zoom ke `A1:E3`. C2 diketik SUMIFS; kartu rumus tiga baris menyala per argumen. D2 hanya mengetik ulang `"Keluar"` (`sheet.type {from}`). E2 `=C2-D2` |
| 6 | JAWABAN | Tarik ke bawah. Seribu barang, stoknya keluar semua. Ketik kode gelas cup... seratus delapan puluh dua. | Seribu barang, sekali tarik (atas) → 182 (bawah) | `C:E` saat isi; `E:G` saat cari | Blok C2:E2, klik dua kali pegangan isi: terisi sampai baris 1003, kamera menyapu ke bawah di bingkai C:E. Kamera geser ke `E:G`: G2 `PK-001` → G3 Gelas Cup 12 oz, G4 **182** (berdenyut) |
| 7 | PEMBUKTIAN | Bandung ambil dua puluh. Catat satu baris keluar, stoknya langsung seratus enam puluh dua. | Catat, langsung berubah (atas) | `A1500:E1502`, lalu `E:G` | Tab `Transaksi`, baris 1502: 15 Des 2026 · `PK-001` (Nama terisi sendiri) · dropdown *Keluar* · 20 (bingkai A:E; Keterangan `Cabang Bandung` diketik saat kamera bergeser ke `C:F`). Tab `Stok`: G4 **182 → 162**. Gelembung komentar Bandung ditandai *Resolve* |
| 8 | PELAJARAN | Jadi stok ngga diketik. Satu tabel transaksi, satu SUMIFS. | Satu tabel, satu rumus (atas) | layar penuh | Sheets diredupkan + blur tipis (`aidim`), dua kartu pastel bergradasi: ikon tabel (*Satu tabel*) dan ikon Σ (*SUMIFS*). Tanpa teks kecil |
| 9 | CLIFFHANGER + CTA | Tapi... tutup cup minus enam puluh empat. Barang ngga mungkin minus. Kenapa? Part dua. Follow, biar ngga ketinggalan! | Minus? (atas) → Part 2 (atas) | `A:E` baris `PK-181` | Kembali ke `Stok`, gulir cepat kolom E, berhenti di `PK-181` Tutup Cup 12 oz: Masuk 60, Keluar 124, Stok **−64** (`sheet.mark` merah, satu baris utuh A:E). Kartu krem kecil "Part 2" + Lottie `lonceng` |

**Hitungan kata VO:** 1 (24) + 2 (16) + 3 (18) + 4 (5) + 5 (23) + 6 (16) + 7 (14) + 8 (9) + 9 (18) = **143 kata** (angka sebagai kata; hitungan resmi dari `vo.json` setelah TTS). ±76 dtk + meme 2,65 + intro 3,4 + jeda ±5 = **±1:27**. Bila hasil TTS lewat 1:30, pangkas berurutan:
1. Adegan 2: buang "Masuk berapa, keluar berapa." (−4)
2. Adegan 3: buang "Opname jadi baris masuk pertama." (−5; baris opname tetap disorot)
3. Adegan 6: buang "Seribu barang, stoknya keluar semua." (−5)
4. Intro seri dipendekkan jadi 2,5 dtk.

**Pelafalan.** "PK nol nol satu" = "pe-ka nol nol satu". SUMIFS "sam-ifs", XLOOKUP "eks-lukap". Tahun "dua ribu dua puluh enam". Jeda kecil setelah "Tapi...".

## Meme

| # | Saat | Klip | Suasana | Kenapa cocok |
|---|---|---|---|---|
| M1 | Setelah adegan 2, detik ±16 | `office` (The Office "No, God, please no"), 2,65 dtk | Panik | Masih menjumlah pakai kalkulator, cabang sudah menelpon tiga kali (pilihan user 1 Des 2026) |

Sudah terdaftar di `scripts/meme.mjs` (dipakai juga `Query`, `Laporan`). Tampilan sama dengan D1.

## Riset dan cek fakta

🟡 = belum diuji di akun Google Anda.

| Klaim | Status | Catatan |
|---|---|---|
| Urutan argumen SUMIFS: rentang jumlah, lalu pasangan rentang kriteria + kriteria | ✅ | [Dokumentasi SUMIFS](https://support.google.com/docs/answer/3238496); dipakai di `Dashboard` |
| Rujukan kolom penuh lintas tab (`Transaksi!E:E`) | ✅ | D1 sudah memakai `Kategori!A:A` |
| `Masuk␣` atau `Msk` tidak terhitung SUMIFS | ✅ / 🟡 | Kriteria mencocokkan seluruh isi sel (L1-2, D1). Alasan Jenis pakai dropdown |
| FILTER dua kolom menumpahkan Kode dan Nama | 🟡 | Uji sekali |
| Status bar menampilkan *Sum* untuk sel terpilih | ✅ | Fitur bawaan Sheets |
| Komentar Sheets bisa di-*Resolve* | ✅ | Tiruan sederhana di video |
| Kecepatan SUMIFS 1.002 × 1.500 × 2 | 🟡 | ±3 juta perbandingan; aman, cek di sheet uji. Untuk puluhan ribu baris, QUERY `group by`/pivot (bahan balasan komentar) |
| "Satu detik" | catatan | Maksudnya hasil langsung tampil setelah kode diketik, bukan waktu terukur |

## Kebutuhan produksi (bila naskah disetujui)

- **Episode `StokP1`**, portrait saja, `hideDock: true`, `clock: 'Sel 16.40'` (15 Des 2026 hari Selasa), detik 0 di tab `Transaksi`. Data bersama di `src/episodes/stok/data.ts`.
- **Mesin rumus**: SUMIFS, XLOOKUP, FILTER sudah ada. Cek FILTER dua kolom dan cache SUMIFS (sekali per keadaan data, bukan tiap frame).
- **Sheets, cek dulu, tambah bila belum ada**: saringan kolom (`sheet.filter`, ikon corong, baris tersembunyi); status bar *Sum*; gelembung komentar + *Resolve* (`sheet.tip` bila cukup); tabel 1.500 baris dengan gulir cepat (pola D1); intro `seri` dengan label **Part n** (`src/desktop/Seri.tsx`).
- **Uji bingkai baru di `test/layout.test.ts`** (berlaku untuk semua episode `layoutCheck`): sasaran kamera yang sudah diam dan rentang `sheet.mark` yang sedang tampil harus **utuh di dalam layar** (x 0–1080) dan tidak tertutup judul/subtitle; pakai ulang `toScreen`/`covers` di tes itu. Bila gagal, ubah kamera atau bingkai, jangan longgarkan tes.
- **Uji `test/stok.test.ts`**: syarat data di atas; tepat satu meme setelah adegan 2; durasi ≤ 90 dtk (2.700 frame).
- **Dipakai ulang**: `sheet.mark`, kartu rumus `fxparts`/`qcard`, kotak cari, klik dua kali pegangan isi, `goTab`, `aidim`, Lottie `lonceng`.

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/master/voice.json`, `delivery` per adegan.
- Nada: 1 sibuk, penekanan "seribu lima ratus baris"; 2 capek, makin panik sampai "tiga kali" (meme menyambung); 3 tenang, mantap di "satu tabel"; 4 ringan; 5 runtut, tekan "Masuk"/"Keluar"; 6 puas di "seratus delapan puluh dua"; 7 cepat dan puas; 8 tenang; 9 pelan dan curiga di "minus enam puluh empat", lalu ceria di "Follow".

## Caption Instagram

```
Kalau ditanya "stok sisa berapa?" kamu masih buka kalkulator, ini buat kamu 🫠

Cukup satu tabel catatan dan satu rumus per kolom. Stok seribu barang langsung keluar semua, dan ikut berubah begitu ada barang keluar.

Tapi di akhir video ada satu barang yang stoknya minus. Tebak dulu kenapa sebelum Part 2 👀

Simpan buat pas bikin catatan stok 📌
Mau file contohnya? Komen "STOK" 👇

Stok gudang/tokomu sekarang dicatat pakai apa?

Gudang & Operasional Google Sheets · eps 2 · Part 1
Data fiktif. Meme: The Office (NBC) via Vlipsy

#googlesheets #spreadsheet #stokbarang #gudang #tipskerja
```

## Yang perlu Anda putuskan saat review

1. **Cliffhanger**: Part 1 berakhir dengan angka 182/162 yang sebenarnya belum benar (dibetulkan di Part 2). Setuju, atau tambahkan kalimat "angka gelas cup juga belum tentu bener" di adegan 9 (+7 kata)?
2. **Slug** `StokP1`/`StokP2`. Setuju?

## Catatan produksi (1 Des 2026)

Episode `StokP1` (`src/episodes/stokp1/`, data bersama `src/episodes/stok/data.ts`). Suara Achird: narasi 76,5 dtk; total video **88,0 dtk**. Yang berbeda dari naskah:

- **Status bar *Sum*** tidak dibidik kamera. Kotaknya letaknya di pojok kanan bawah jendela, terlalu jauh dari kolom Qty untuk satu bingkai portrait, dan bidikan sekejap justru membingungkan. Cara manual cukup ditunjukkan lewat saringan, blok Qty yang membesar, dan sorotan baris masuk/keluar.
- **Komentar Cabang Bandung** tidak di-*Resolve* di adegan bukti; adegan itu sudah padat (catat baris + pindah tab).
- **Kartu rumus SUMIFS** memakai `qcard` (label di kanan tiap baris) karena label `fxparts` menimpa baris berikutnya pada rumus tiga baris.
- **Kamera saat mengetik rumus** membidik kotak ketik (yang melebar ke kanan), bukan tabel, supaya rumus tidak terpotong.
- **Jawaban 182 dan 162** dibingkai kolom B:G, jadi baris "Gelas Cup 12 oz · 340 · 158 · 182" ikut terlihat di samping kotak cari.
- **Intro seri** 3,0 dtk dengan label "Stok masuk & keluar · Part 1". **Pelajaran** dan **CTA**: layar diredupkan + kartu pastel berikon (komponen baru `dim`/`lcard`), bukan latar krem.
- **Kemampuan baru**: saringan baris `sheet.filterview` (ikon saringan di kepala, baris lain disembunyikan, nomor baris asli tetap), utas komentar `sheet.comment`, kotak *Sum* (`sumBar`), teks dipotong bila sel kanannya terisi (seperti Sheets), dan **uji bingkai** `frameCheck` di `test/layout.test.ts` (sasaran kamera dan sorotan harus utuh di layar).
- **Belum diuji di akun Google**: lihat tabel *Riset dan cek fakta* (status 🟡). Video menampilkan perilaku yang ditiru mesin, bukan rekaman Sheets asli.

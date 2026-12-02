# Naskah Long 4 (YouTube): "Stok Gudang Otomatis di Google Sheets"

Status: **episode `StokGudang` sudah dibuat** (kode, suara Achird, render 16:9; 2 Des 2026). Data dirancang ulang khusus episode ini (56 barang, 171 transaksi), jadi angka di bawah sudah disesuaikan; **bonus opname tidak dimasukkan** (dipangkas supaya tetap ±10 menit). Long pertama jalur **D. Gudang & Operasional** di [path-belajar-sheets.md](path-belajar-sheets.md). Isinya merangkum dan melanjutkan Reels D1 [Master barang](d1-master-barang.md), D2P1 [Stok sekarang](d2p1-stok-sekarang.md), D2P2 [Stok minus](d2p2-stok-minus.md), ditambah **kapan harus beli lagi** (D4 dan D6 di peta jalan) yang belum pernah dibahas. Episode: `StokGudang` (`src/episodes/stokgudang/`).

Ditulis mengikuti *Kriteria long YouTube* di path-belajar (to the point, tanpa meme, hasil akhir sebelum detik 30). **Bukan gabungan tiga Reels**: hook, urutan, dan penjelasannya ditulis ulang sebagai satu proyek, dengan satu file yang terus tumbuh.

| | |
|---|---|
| Format | **16:9 landscape** saja (`formats: ['16x9']`), pola `Otomatis`/`Laporan`/`ManualVsRumus`: kartu bab (`chapter`), badge bab kiri atas, kartu pastel atas/bawah (`layoutCheck`), subtitle ≤ 6 kata per baris, `T(adegan, kata)` untuk sinkron visual |
| Durasi | **10:07** (607 dtk, dari `vo.json` Achird + jeda visual). Tanpa bonus opname |
| Suara | **Achird**, santai ("ngga", "aja", "kalo"), satu narator. `phases`: hook, bab 1–4, cek hasil, rangkuman, CTA |
| Penonton | Admin gudang, admin toko, staf operasional yang bisa rumus dasar dan datang dari pencarian ("stok barang otomatis google sheets", "rumus stok masuk keluar", "kode barang ganda"). Tiap bab bisa ditonton sendiri lewat bab di deskripsi |
| Data | Fiktif, **khusus episode ini** (`src/episodes/stokgudang/data.ts`, dibuat dengan seed `rng(20261201)`; atas izin user): master **56 barang** (8 kategori, dua barang berkode sama `PK-001`: Gelas Cup 12 oz baris 7, Tutup Cup 12 oz baris 44), **171 transaksi** 1–15 Des 2026 (opname 1 Des + keluar harian + 3 surat jalan tutup cup), lead time per kategori, 2 baris transaksi 16 Des. Data episode dipakai video, uji, dan layar yang sama |
| Kasus | Gudang Kopi Senja, Selasa **15 Desember 2026**. Satu file: master barang → catatan masuk/keluar → stok → kapan beli lagi |
| Struktur | Hook (hasil akhir, ±27 dtk) → Bab 1 master → Bab 2 catat + stok → Bab 3 stok minus → Bab 4 beli lagi → Cek hasil → Rangkuman → CTA |
| Aplikasi | Chrome + Google Sheets saja (tab `Master`, `Kategori`, `Transaksi`, `Stok`, `Belanja`). Detik 0 sudah di Sheets, tanpa desktop pembuka |

**Ide besar:** stok bukan angka yang diketik. Stok adalah **hasil hitung semua kejadian**, jadi yang dijaga adalah kejadiannya: kodenya unik, jenisnya dari dropdown, kodenya harus ada di master. Kalau stok terlihat salah, **betulkan catatannya, jangan hasilnya**. Setelah stok benar, barulah stok bisa menjawab pertanyaan yang sebenarnya: *kapan harus beli lagi*.

**Judul dan thumbnail (usul):**
- Judul: **Stok Gudang Otomatis di Google Sheets (Masuk, Keluar, Beli Lagi)**. Alternatif: *Admin Gudang: Hitung Stok Otomatis Pakai Google Sheets*.
- Thumbnail: potongan tabel Stok dengan dua chip status pastel (*Aman* mint, *Beli Lagi* peach) dan tulisan 2–3 kata besar **STOK OTOMATIS**. Jangan ulang kata judul persis; thumbnail memperlihatkan hasilnya, judul menjelaskan isinya.

## Bab (perkiraan, untuk deskripsi YouTube)

```
0:00 Hasil akhir: file stok gudang
0:24 Master barang: satu kode, satu barang (COUNTIF, validasi)
2:58 Catat masuk dan keluar, stok otomatis (SUMIFS, XLOOKUP)
5:06 Stok minus: cara melacaknya (format bersyarat, saringan)
6:47 Kapan beli lagi (pemakaian harian, titik pesan, FILTER)
8:47 Cek hasil: data baru masuk
9:28 Rangkuman
```

Daftar bab di atas dihitung dari `CHAPTERS`/`chapterStart` di `script.ts` (mulai 0:00, ≥ 3 bab, tiap bab ≥ 10 detik); kartu bab muncul ±2,6 dtk sebelum narasi bab.

## Benang merah angka

Semua angka dihitung mesin rumus (`src/engine/formula.ts`); angka Reels sudah diuji di `test/master.test.ts` dan `test/stok.test.ts`. Baris **baru** harus diuji di `test/stokgudang.test.ts`.

| Bab | Angka di layar |
|---|---|
| Hook | 57 barang di tab `Stok` (status *Beli Lagi*), daftar `Belanja`, kode ganda ditolak |
| 1 Master | `PK-001` dipakai dua barang (baris 7 Gelas Cup 12 oz, baris 44 Tutup Cup 12 oz) → duplikat **10** → perbaikan lewat rumus → duplikat **0**, tutup cup jadi **`PK-008`** → `PK-008` dan `PK-008␣` ditolak, `PK-009` (Tutup Cup 22 oz) diterima |
| 2 Stok | 171 transaksi → gelas cup Masuk 340, Keluar 158, **Stok 182** → Bandung keluar 20 → **162**; tutup cup **−64** (Masuk 60, Keluar 124) |
| 3 Minus | alarm → hanya `PK-008` merah → surat jalan 3 Des (100 pak) tercatat `PK-001` → ganti `PK-008` → tutup cup **36**, gelas cup **162 → 62** |
| 4 Beli lagi | Hari berjalan **15** (1–15 Des). Gelas cup: Keluar 178 → **11,9/hari** → sisa **5,2 hari** → lead time kemasan 7 hari → titik pesan **84** → stok 62 → **Beli Lagi**. Tutup cup: Keluar 124 → **8,3/hari** → sisa **4,4 hari** → titik pesan **58** → stok 36 → **Beli Lagi**. Daftar `Belanja` **6 barang** (Tisu Dapur, Tutup Cup 12 oz, Sirup Vanila, Gelas Cup, Biji Arabika Gayo, Kertas Filter V60) |
| Cek hasil | 16 Des: masuk 200 gelas cup + 150 tutup cup → gelas **262**, tutup **186**, hari berjalan 16, keduanya **Aman**; `Belanja` **6 → 4** barang |
| Bonus | *(opname dipangkas dari video ini; bisa jadi Reels sendiri)* |

Lead time per kategori (fiksi, diberi label *contoh* di layar), kolom baru **D** di tab `Kategori` (A1:D9):

| Awalan | BJ | SU | SR | GL | BP | PK | AL | KB |
|---|---|---|---|---|---|---|---|---|
| Lead time (hari) | 10 | 3 | 7 | 7 | 7 | **7** | 21 | 5 |

## Data di layar

Tab dan rumus (locale Indonesia, pemisah `;`):

```
Master!E2     =COUNTIF($A$2:$A$500; A2)                       ← bab 1 (cek ganda), I6 =COUNTIF(E2:E57; ">1") → 30
Master CF     =COUNTIF($A$2:$A$500; $A2)>1  (merah muda)      ← bab 1
Master!F2     =COUNTIF($A$2:A2; A2)                            ← bab 1 (muncul ke berapa)
Master!G2     =IF(F2=1; A2; LEFT(A2;3)&TEXT(XLOOKUP(LEFT(A2;2); Kategori!A:A; Kategori!C:C)+COUNTIFS($A$2:A2; LEFT(A2;2)&"*"; $F$2:F2; ">1"); "000"))
Master DV     =AND(COUNTIF($A$2:$A$500; A2)=1; A2=TRIM(A2))    ← bab 1 (Reject the input)
Transaksi!C2  =XLOOKUP(B2; Master!A:A; Master!B:B; "Kode tidak ada")   ← bab 2
Transaksi DV  B: =COUNTIF(Master!$A$2:$A$500; B2)=1 · D: dropdown Masuk/Keluar · E: angka > 0   ← bab 2
Stok!C2       =SUMIFS(Transaksi!E:E; Transaksi!B:B; A2; Transaksi!D:D; "Masuk")    ← bab 2
Stok!D2       =SUMIFS(Transaksi!E:E; Transaksi!B:B; A2; Transaksi!D:D; "Keluar")
Stok!E2       =C2-D2
Stok CF       =$E2<0  (A2:E58, merah muda)                     ← bab 3
Stok!L1       =MAX(Transaksi!A:A)-MIN(Transaksi!A:A)+1           ← bab 4, hari berjalan (15)
Stok!F2       =D2/$L$1                                           ← bab 4, pakai per hari
Stok!G2       =IF(F2=0; "-"; ROUND(E2/F2; 1))                    ← bab 4, sisa hari
Stok!H2       =ROUNDUP(F2*XLOOKUP(LEFT(A2;2); Kategori!A:A; Kategori!D:D; 7); 0)   ← bab 4, titik pesan ulang
Stok!I2       =IF(E2<0; "Cek data"; IF(E2<=H2; "Beli Lagi"; "Aman"))             ← bab 4
Belanja!A1    =SORT(FILTER(Stok!A2:I500; Stok!I2:I500="Beli Lagi"); 7; TRUE)    ← bab 4, urut sisa hari
```

Syarat data (diuji di `test/stokgudang.test.ts` dan `data.ts` yang berhenti dengan galat bila angka meleset):

| Syarat | Kenapa |
|---|---|
| Kolom Tanggal di `Transaksi` berisi teks `dd/mm/yyyy` yang dibaca sebagai tanggal (`SheetCfg.dates`) | `MAX`/`MIN` di `Stok!L1` hanya bekerja pada tanggal; tampil `01/12/2026` |
| `L1 = 15`; gelas cup `F` 11,9 (178/15), `G` 5,2, `H` 84; tutup cup `F` 8,3, `G` 4,4, `H` 58, keduanya `Beli Lagi` | Angka di layar dihitung mesin |
| Sesudah 2 baris 16 Des: `L1 = 16`, gelas 262 dan tutup 186 `Aman`, `Belanja` berkurang dua baris | Pembuktian |
| `Belanja` hanya berisi baris `Beli Lagi`, terurut sisa hari naik: **6** barang, lalu **4** sesudah 16 Des | Jumlah di layar dari data |
| Tidak ada baris `Cek data` sesudah bab 3; `PK-999` ditolak validasi `Transaksi!B` | Bab 3 dan cek hasil |
| `ROUNDUP` ditambahkan ke `formula.ts` (dibulatkan menjauhi nol, toleransi 1e-9) | Dipakai di titik pesan ulang; diuji di `test/stokgudang.test.ts` |

## Adegan

Aturan sama dengan Long 1–3: **tanpa meme**, tulisan layar berupa kartu pastel atas/bawah yang **berbeda dari subtitle**, rumus panjang di kartu `code`, nama menu Inggris cukup tampil di layar. Narasi menulis angka sebagai kata. Layar tidak diam lebih dari ±8 detik. Waktu di kolom pertama adalah **perkiraan**.

Kosa kata: *COUNTIF*, *SUMIFS*, *XLOOKUP*, *FILTER*, *SORT*, *IF*, *TRIM* disebut seperti itu di narasi (kata yang dicari penonton). "PK nol nol satu" dibaca "pe-ka nol nol satu".

### Hook (±27 dtk)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 0:00 | `h1` | Ini file stok gudang yang bakal kamu bikin. Stok semua barang kehitung sendiri dari catatan masuk dan keluar. Yang hampir habis ditandain Beli Lagi, dan masuk daftar belanja. Kode kembar? Ditolak sebelum masuk. | **Detik 0 di tab `Stok`** (file jadi), kolom Stok bergulir; chip *Beli Lagi* (peach) menyala di dua baris kemasan; kamera pindah ke tab `Belanja` (dua kartu), lalu ke `Master` tempat `PK-008` diketik ulang dan **ditolak** (segitiga merah) | **Stok otomatis** |
| 0:16 | `h2` | Kita mulai dari master barang. Soalnya kalo kodenya salah, semua angka di atasnya ikut salah. | Strip tiga kartu kecil menyala sesuai kata: *Master* → *Catat* → *Beli lagi*; kamera kembali ke `Master` baris atas | **Master → Catat → Beli lagi** |

### Bab 1: Master barang (±2:40)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 0:27 | `b1kartu` | *(tanpa narasi)* | Kartu bab **Master** · *satu kode, satu barang* (sapuan mint), tanpa kursor | — |
| 0:27 | `b1a` | Master barang itu daftar semua barang di gudang: kode, nama, kategori, satuan. Di sini lima puluh enam barang, hasil gabungan tiga file. Coba cari kode PK nol nol satu. | Tab `Master`, 56 baris; kotak cari I2 diketik `PK-001`, I3 = **Gelas Cup 12 oz** | **56 barang** |
| 0:42 | `b1b` | Muncul gelas cup. Padahal yang dicari tutup cup. Dua barang ternyata pake kode yang sama. Di gudang betulan barangnya ribuan, mata ngga bakal nemu. | Baris 7 dan 44 disorot bergantian (`sheet.mark`, garis penghubung); I3 berdenyut koral | **Satu kode, dua barang** |
| 0:55 | `b1c` | Cari pake COUNTIF di kolom Cek. Dia ngitung, kode ini muncul berapa kali. Satu berarti aman, lebih dari satu berarti kembar. Rentangnya dikunci pake dolar, biar ngga geser pas ditarik. Klik dua kali, semua baris kehitung sekali jalan. | E2 `=COUNTIF($A$2:$A$500; A2)` + kartu rumus `code` yang menyalakan `$A$2:$A$500` (*semua kode*) dan `A2` (*kode ini*); klik dua kali pegangan isi → E57 | **COUNTIF = berapa kali muncul** |
| 1:14 | `b1d` | Total baris kembar kita hitung juga. Hasilnya sepuluh. Biar langsung kelihatan, warnain merah pake format bersyarat, rumus kustom: kalo lebih dari satu, merah. | I6 `=COUNTIF(E2:E57; ">1")` → **10** (angka berdenyut); panel *Conditional formatting*: *Custom formula is* `=COUNTIF($A$2:$A$500; $A2)>1`; gulir: baris merah tersebar | **10 baris kembar** |
| 1:33 | `b1e` | Betulinnya juga pake rumus, jangan diketik satu-satu. Kolom Ke berapa ngitung kode itu muncul keberapa kali. Yang muncul kedua kali dapet kode baru: nomor terakhir kategorinya ditambah satu. Salin, tempel sebagai nilai. Kembarnya nol, dan tutup cup sekarang PK nol nol delapan. | F2 `=COUNTIF($A$2:A2; A2)` (rentang melebar, kartu *dari atas sampai sini*); tab `Kategori` sekilas (PK 7 disorot); G2 diketik bertahap, kartu rumus 4 bagian; G44 = `PK-008`; salin G → **Paste special → Values only** di A; semua merah hilang, I6 **10 → 0** | **Tempel sebagai nilai** · **10 → 0** |
| 2:02 | `b1f` | Terakhir, cegah dari awal. Data validation, custom formula: kode harus muncul sekali, dan sama kayak versi TRIM-nya, biar spasi di belakang ikut ketolak. Pilih Reject the input. | A2:A500 → *Data validation*: `=AND(COUNTIF($A$2:$A$500; A2)=1; A2=TRIM(A2))` di kartu `code` dengan dua bagian bertanda (*sekali saja* · *tanpa spasi*); *Reject the input* | **Cegah dari awal** |
| 2:21 | `b1g` | Ketik PK nol nol delapan lagi, ditolak. Pake spasi, ditolak juga. PK nol nol sembilan, baru masuk. | A58: `PK-008` → dialog tolak; `PK-008␣` → ditolak; `PK-009` → diterima | **Ditolak · Ditolak · Masuk** |
| 2:33 | `b1h` | Dua hal yang sering lolos. Rentang tanpa dolar jadi geser, dan hasilnya salah diem-diem. Sama data tempelan: validasi cuma jaga yang diketik, bukan yang di-paste. Makanya warna merahnya jangan dicopot. | Kilas: rumus tanpa `$` ditarik, rentang geser (`A3:A58`); lalu *paste* 3 baris kode kembar: validasi diam, **merah** menangkapnya | **Dua jebakan** |
| 2:50 | `b1i` | Master udah bersih. Sekarang, gimana nyatet barang masuk sama keluar tanpa bikin file jadi berantakan? | Kamera menjauh dari `Master`; tab `Transaksi` menyala di bilah tab (kosong, garis putus-putus) | — |

### Bab 2: Catat masuk dan keluar, stok otomatis (±2:08)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 3:08 | `b2kartu` | *(tanpa narasi)* | Kartu bab **Stok** · *satu tabel, satu rumus* (sapuan lavender) | — |
| 3:01 | `b2a` | Bos nanya, gelas cup sisa berapa. Kalo jawabnya harus buka catatan satu-satu, udah telat. | Adegan `illus` (±6 dtk): admin di depan tumpukan nota, balon bos *"Gelas cup sisa berapa?"*, balon admin *"Bentar, Pak…"* | — |
| 3:09 | `b2b` | Triknya, jangan pisahin tab masuk sama tab keluar. Semua gerakan barang dicatat di satu tabel: tanggal, kode, nama, jenis, jumlah, keterangan. Satu baris, satu kejadian. | Tab `Transaksi` 171 baris, kolom A:F disorot satu per satu mengikuti daftar kata | **Satu baris = satu kejadian** |
| 3:26 | `b2c` | Jenisnya dropdown, Masuk atau Keluar. Jadi ngga ada yang ngetik "masuk" pake spasi, yang nanti ngga kehitung. Jumlahnya dibatasi, harus angka lebih dari nol. | D: *Data validation → Dropdown* chip mint *Masuk* / peach *Keluar*; ketik `masuk␣` kena segitiga; E: validasi angka > 0, ketik `0` ditolak | **Dropdown · angka > 0** |
| 3:41 | `b2d` | Kodenya juga dijaga: harus ada di master. Namanya ngga diketik, ditarik pake XLOOKUP. Kalo kode salah ketik, langsung kelihatan: Kode tidak ada. | B: validasi `=COUNTIF(Master!$A$2:$A$500; B2)=1`; C2 `=XLOOKUP(B2; Master!A:A; Master!B:B; "Kode tidak ada")` (kartu rumus, bagian *kalo ngga ketemu* menyala); ketik kode ngawur → merah | **Kode harus ada di master** |
| 3:56 | `b2e` | Sekarang tab Stok. Barangnya udah ada lima puluh tujuh. Masuk pake SUMIFS: jumlahin Qty, di baris yang kodenya sama, dan jenisnya Masuk. Keluar, sama, jenisnya Keluar. Stok, masuk dikurang keluar. | Tab `Stok`; C2 `=SUMIFS(Transaksi!E:E; Transaksi!B:B; A2; Transaksi!D:D; "Masuk")`, kartu rumus menyala tiga bagian (*yang dijumlahkan · kode ini · jenisnya*); D2 disalin dengan `"Keluar"`; E2 `=C2-D2` | **SUMIFS = jumlah dengan syarat** |
| 4:20 | `b2f` | Yang sering bikin error: rentang jumlah sama rentang syaratnya beda panjang. Makanya pake satu kolom penuh, E titik dua E. Satu lagi, jenis harus dari dropdown, bukan ketikan. | Kilas: `E2:E172` vs `B2:B160` → `#VALUE!` merah; versi `E:E` benar; centang hijau kecil | **Rentang harus sama panjang** |
| 4:33 | `b2g` | Tarik ke bawah. Gelas cup: masuk tiga ratus empat puluh, keluar seratus lima puluh delapan, sisa seratus delapan puluh dua. | Isi-seret C2:E2 → baris 58; gelas cup disorot: 340 · 158 · **182** (angka bergulir) | **182** |
| 4:44 | `b2h` | Cabang Bandung ambil dua puluh. Catat satu baris, Keluar. Stok langsung turun jadi seratus enam puluh dua. Ngga ada yang dihitung ulang. | `Transaksi` baris 173: `PK-001`, Keluar, 20, *Cabang Bandung* (dropdown); kamera ke `Stok`: **182 → 162** (kotak cari `G` memperlihatkan angka) | **182 → 162** |
| 4:57 | `b2i` | Tapi lihat tutup cup di bawahnya: minus enam puluh empat. Barang kok bisa minus? Kita lacak. | Gulir `Stok` ke baris `PK-008`: **−64** (angka merah muda berdenyut); kamera berhenti di sel | **Minus 64?** |

### Bab 3: Stok minus, cara melacaknya (±1:45)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 5:22 | `b3kartu` | *(tanpa narasi)* | Kartu bab **Stok minus** · *rumusnya bener, datanya?* (sapuan peach) | — |
| 5:09 | `b3a` | Rumus SUMIFS-nya bener, jadi yang salah datanya. Satu baris di antara seratus tujuh puluh lebih. Pertama, pasang alarm: format bersyarat, rumus kustom, stok di bawah nol, merah. | Klik C2 (rumus terbaca utuh, centang kecil); panel *Conditional formatting*: `=$E2<0` pada A2:E58, isi merah muda; gulir: hanya `PK-008` yang merah | **Pasang alarm** |
| 5:29 | `b3b` | Tutup cup: masuknya cuma enam puluh, itu pun dari opname. Keluarnya seratus dua puluh empat. Berarti ada barang masuk yang nyasar. | `sheet.mark` lavender di Masuk 60 (chip *opname*), peach di Keluar 124, tanda tanya koral | **Masuk cuma opname** |
| 5:38 | `b3c` | Di Transaksi, saring kolom keterangan yang ada kata tutup. Ketemu surat jalan tutup cup, tanggal tiga Desember, seratus pak. Tapi kolom namanya gelas cup. Kodenya masih kode lama, PK nol nol satu. | Tab `Transaksi`, *Filter by condition → Text contains* `tutup` → 3 baris; Keterangan `SJ CV Kemas Jaya: tutup cup 12 oz` dan Nama **Gelas Cup 12 oz** disorot berpasangan; Kode `PK-001` bertanda *kode lama* | **Nama ngga cocok** |
| 6:04 | `b3d` | Kode tutup cup udah pindah waktu master dibetulin, tapi yang nyatet masih hafal kode lama. Ganti jadi PK nol nol delapan. Merahnya hilang. Tutup cup tiga puluh enam, dan gelas cup ternyata cuma enam puluh dua. | `PK-008` diketik, Nama jadi **Tutup Cup 12 oz**; saringan dilepas; `Stok`: baris merah hilang, tutup **36**; gelas **162 → 62** (angka bergulir) | **36 · 62** |
| 6:21 | `b3e` | Perhatiin, yang dibetulin itu catatannya, bukan tab Stok. Kalo angkanya kamu ketik langsung di Stok, rumusnya ketimpa, dan bulan depan salah lagi. Dan tiap input, lirik kolom Nama. Nama ngga cocok, berarti kodenya salah. | Kilas: ketik `36` di sel `E` → rumusnya hilang (segitiga *rumus ketimpa*), dibatalkan (`⌘ Z`); kaca pembesar di kolom Nama | **Betulin catatan, bukan hasil** |
| 6:39 | `b3f` | Stok udah bener. Sekarang pertanyaan admin gudang yang paling penting: kapan harus beli lagi? | Kamera menjauh ke `Stok` penuh; tab `Kategori` menyala | — |

### Bab 4: Kapan beli lagi (±2:15)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 7:05 | `b4kartu` | *(tanpa narasi)* | Kartu bab **Beli lagi** · *kapan harus pesan?* (sapuan butter) | — |
| 6:50 | `b4a` | Stok sisa enam puluh dua itu aman atau ngga? Tergantung dipake berapa sehari. Jadi kita butuh tiga angka: pemakaian per hari, sisa berapa hari, dan titik pesan ulang. | Tab `Stok`, baris gelas cup; tiga kolom baru F, G, H diberi kepala (*Pakai/hari*, *Sisa hari*, *Titik pesan*), kartu tiga chip pastel | **3 angka** |
| 7:04 | `b4b` | Pemakaian per hari: total keluar dibagi jumlah hari yang udah lewat. Jumlah harinya dihitung dari tanggal di Transaksi, jadi tiap ada data baru, ikut nambah sendiri. Gelas cup, sebelas koma sembilan per hari. | L1 `=MAX(Transaksi!A:A)-MIN(Transaksi!A:A)+1` → **15**; F2 `=D2/$L$1` (dolar disorot butter); gelas cup **11,9** | **Pakai/hari = keluar ÷ hari** |
| 7:22 | `b4c` | Sisa hari: stok dibagi pemakaian. Gelas cup lima koma dua hari. Tutup cup empat koma empat. | G2 `=IF(F2=0; "-"; ROUND(E2/F2; 1))`; kartu: `62 ÷ 11,9 = 5,2`; tutup **4,4** | **Sisa 5,2 hari** |
| 7:32 | `b4d` | Tapi barang dipesan hari ini, nyampenya ngga hari ini. Tiap kategori punya lead time, waktu tunggu dari supplier. Kemasan tujuh hari. Kita catat di tab Kategori. | Tab `Kategori`, kolom D *Lead time (hari)* diisi (BJ 10 … PK 7 … KB 5); cip kecil *contoh* | **Lead time = waktu tunggu** |
| 7:46 | `b4e` | Titik pesan ulang: pemakaian sehari dikali lead time, dibulatin ke atas. Ngambil lead time-nya pake XLOOKUP dari dua huruf pertama kode. Gelas cup delapan puluh empat. Stoknya enam puluh dua, udah di bawah itu, berarti harus pesan. | H2 `=ROUNDUP(F2*XLOOKUP(LEFT(A2;2); Kategori!A:A; Kategori!D:D; 7); 0)` di kartu `code` empat bagian (*pakai/hari · lead time · dibulatin ke atas · kalo ngga ketemu 7*); H gelas cup **84** | **Titik pesan = pakai × lead time** |
| 8:04 | `b4f` | Statusnya pake IF. Stok minus, Cek data. Stok sama atau di bawah titik pesan, Beli Lagi. Selain itu, Aman. Kasih warna pastel biar kelihatan dari jauh. | I2 `=IF(E2<0; "Cek data"; IF(E2<=H2; "Beli Lagi"; "Aman"))`; format bersyarat tiga chip: *Aman* mint, *Beli Lagi* peach, *Cek data* butter; gulir kolom I | **Aman · Beli Lagi · Cek data** |
| 8:20 | `b4g` | Terakhir, tab Belanja. FILTER ngambil baris yang statusnya Beli Lagi, SORT ngurutin dari yang paling cepet habis. Ngga ada yang disalin manual, dan daftarnya hidup. | Tab `Belanja`, `=SORT(FILTER(Stok!A2:I500; Stok!I2:I500="Beli Lagi"); 7; TRUE)` di kartu `code`; tumpah, tutup cup paling atas (4,4 hari) disusul gelas cup (5,2 hari) | **Daftar belanja otomatis** |
| 8:37 | `b4h` | Satu catatan: angka ini perkiraan dari pemakaian dua minggu, jadi barang musiman bisa melenceng. Boleh ditambah stok pengaman, misalnya dua hari. | Kilas kecil: `+2` hari pada kartu lead time; cip *pengaman* | **Perkiraan, bukan ramalan** |

### Cek hasil: data baru masuk (±40 dtk)

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 8:50 | `c1` | Sekarang buktiin. Tanggal enam belas Desember, surat jalan dateng: dua ratus gelas cup, seratus lima puluh tutup cup. Catat dua baris Masuk. | `Transaksi` baris 174–175 (*16 Des 2026*, Masuk, `SJ CV Kemas Jaya`) dengan dropdown; kamera ke `Stok`: gelas **62 → 262**, tutup **36 → 186**; status *Beli Lagi* berubah *Aman* | **Dua baris, semua berubah** |
| 9:04 | `c2` | Dua-duanya Aman, dan hilang dari daftar belanja. Pemakaian per hari ikut nyesuaikan, soalnya jumlah harinya nambah jadi enam belas. | `Belanja`: dua baris menghilang; L1 **15 → 16**, F gelas cup 11,9 → 11,1 | **15 → 16 hari** |
| 9:17 | `c3` | Kasir salah ketik kode, PK sembilan sembilan sembilan. Ditolak, kode itu ngga ada di master. Kode kembar juga tetep ditolak. | `Transaksi` B176 `PK-999` → dialog tolak; sekilas `Master` `PK-008` → ditolak | **Ditolak sebelum masuk** |

### Bonus: opname (tidak dimasukkan)

Dipangkas dari video (urutan pangkas no. 1) supaya durasi tetap ±10 menit. Bahan `o1`/`o2` bisa dipakai untuk Reels sendiri.

### Penutup

| Waktu | Kunci | Narasi | Visual | Teks layar |
|---|---|---|---|---|
| 9:28 | `r1` | Rangkumannya. Satu, kode harus unik: COUNTIF, merah, tolak. Dua, semua gerakan di satu tabel, stok dari SUMIFS. Tiga, stok minus itu alarm: betulin catatannya, bukan hasilnya. Empat, pemakaian per hari sama lead time ngasih tau kapan beli lagi. | Latar krem (`kinbg`), empat kartu pastel bertumpuk satu per satu; di akhir tab `Stok` penuh dengan status | **4 hal** |
| 9:52 | `r2` | Barang apa di gudangmu yang paling sering salah catat? Tulis di komentar. Video berikutnya, kartu stok per barang sama bikin PO otomatis, ada di layar. | Dua kartu video berikut (area *end screen*): *Kartu stok per barang* dan *PO otomatis*; pertanyaan komentar di kartu bawah | **Barang apa yang sering salah catat?** |

## Umpan bagian berikutnya

- **b1i** (±2:58): "Gimana nyatet barang masuk sama keluar tanpa bikin file berantakan?"
- **b2i** (±5:11): tutup cup minus enam puluh empat, belum dijawab.
- **b3f** (±6:55): "Kapan harus beli lagi?"
- Sepanjang bab 2–4, cip kecil *Bab 2/3/4* **tidak** dipakai (tanpa lencana bernomor); cukup kartu bab dan badge bab kiri atas.

## Hitungan kata dan durasi

Hasil jadi: 39 adegan bersuara Achird (≈ 6:45 menit narasi, `vo.json`), ditambah jeda visual (gulir, tempel nilai, isi-seret, kartu bab 2,6 dtk × 6, adegan `illus`) = **10:07** (607,5 dtk). Hook selesai di 0:24 (hasil akhir tampil sebelum detik 30). Bab 3 ±1:41, sedikit di bawah patokan 2–4 menit.

Kandidat tambahan bila ingin lebih panjang: (1) bab 3 lewat `FILTER` kartu stok satu kode (jembatan ke video berikutnya), (2) contoh `Keluar` tercatat `Masuk`, (3) contoh barang berlead time panjang (Alat, 21 hari), (4) bonus opname.

## Cek fakta dan kejujuran

- Semua data fiktif (label *data contoh* di sudut layar saat tabel pertama kali tampil). Lead time per kategori adalah contoh, dengan cip *contoh*, bukan angka supplier nyata.
- Fungsi `COUNTIF`, `COUNTIFS`, `SUMIFS`, `XLOOKUP`, `FILTER`, `SORT`, `IF`, `ROUND`, `ROUNDUP`, `TRIM`, `LEFT`, `TEXT`, `MAX`, `MIN`, *Custom formula is*, dan *Reject the input* adalah fitur Google Sheets standar; **belum diperiksa ulang ke dokumentasi Google** untuk naskah ini, jadi periksa sintaks di akun asli sebelum render (uji juga `test/uji-akun-google.gs` bila relevan).
- "Titik pesan ulang = pemakaian harian × lead time" adalah rumus dasar yang disederhanakan (tanpa stok pengaman dan variasi permintaan). Narasi menyebutnya *perkiraan*, bukan jaminan (`b4h`).
- Validasi data tidak menangkap data **tempelan**; ini dikatakan di `b1h`. Tidak ada klaim "anti-salah 100%".
- Waktu yang tampil sebagai pembanding (bila ada) diberi label *ilustrasi*.

## Catatan produksi (rencana)

- **Kode (selesai):** `src/episodes/stokgudang/` (`script.ts`, `vo.json`, `voice.json`, `data.ts` mandiri), terdaftar `formats: ['16x9']` di `src/episodes/index.ts`. Komponen desktop tidak diubah; `formula.ts` mendapat `ROUNDUP`.
- **Mesin rumus:** `ROUNDUP` ditambahkan; `SORT(FILTER(...); 7; TRUE)` dan `MAX`/`MIN` di kolom tanggal diuji lewat data episode.
- **Kejadian Sheets yang dipakai ulang:** `sheet.validate` (custom, list, number), `sheet.cfpanel`, `sheet.condfilter`, `sheet.pastevalues`, `sheet.filterview`, `sheet.mark`, `sheet.addtab`, `sheet.fxmark`, kartu rumus `fxparts` dan cap style `code`. Adegan `illus` untuk `b2a` (Lottie `ilus-*`).
- **Sinkron:** `T(adegan, kata)` untuk visual; `PAD` untuk gulir, tempel nilai, dan isi-seret.
- **Suara:** `voice.json` dengan `phases` (hook, bab 1–4, cek hasil, rangkuman, CTA); ukur `scripts/voice-metrics.py`, ulang adegan yang register nadanya menyimpang. Jangan mengaku "ekspresif" tanpa telinga manusia.
- **Musik:** milik user, tidak ikut Git. Render di sesi cloud **tanpa musik** (hanya suara + efek); tambah `music` bila dirender ulang di desktop.
- **Render:** `node scripts/render.mjs StokGudang 16x9 --chunks 8` (sesi cloud memakai Chromium bawaan dan ffmpeg Linux; skrip render/stills/master/measure sudah portabel). Jangan ubah `src/` atau `public/` selama render.
- **Uji:** `npm test` termasuk `test/layout.test.ts` (`layoutCheck: true`, landscape) dan `test/stokgudang.test.ts` (angka di tabel *Benang merah angka*).
- **Deskripsi YouTube:** daftar bab (skrip `chapters-stokgudang.ts`), tautan file contoh bila ada, dan catatan bahwa data fiktif.
- **Cek setelah tayang (7 dan 28 hari):** CTR, sumber trafik (*YouTube search*), retensi 30 detik pertama, dan menit penurunan tajam; bandingkan dengan Long 3 (intro ±26 dtk).

## Daftar periksa naskah long

- [x] Judul + thumbnail berisi kata pencarian (*stok gudang otomatis*, *Google Sheets*)
- [x] Hasil akhir tampil di 30 detik pertama (hook 0:24)
- [x] Materi mulai ≤ 30 detik (bab 1 di 0:24)
- [ ] Bab 2–4 menit dengan judul kata pencarian (bab 3 ±1:41, lihat *Hitungan kata*)
- [x] Umpan tiap ±2–3 menit (`b1i`, `b2i`, `b3f`)
- [x] Kesalahan umum + cara cek di tiap bab (`b1h`, `b2f`, `b3e`, `b4h`)
- [x] Tanpa meme, tanpa intro panjang, tanpa lencana bernomor
- [x] Pembuktian dengan data baru (`c1`–`c3`)
- [x] CTA satu pertanyaan + video berikutnya, daftar bab di deskripsi
- [x] Durasi 10:07, di dalam 8–15 menit

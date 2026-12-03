Setiap episode berangkat dari satu masalah di rumah, saat bikin acara, atau di pekerjaan sehari-hari. Mulai dari masalah yang terlihat di layar, pakai rumus atau fitur yang menyelesaikannya, lalu ubah satu isian untuk membuktikan hasilnya.

| | |
| - | - |
| Penonton | Pengguna Google Sheets dari pemula sampai yang sudah terbiasa dengan rumus dasar |
| Reels | 9:16, maksimal 3:00. Durasi boleh lebih dari 1 menit jika demonya perlu waktu. Satu hasil per episode dan bisa ditonton sendiri. Untuk beberapa bagian, gunakan kode `<modul>P<n>` di naskah dan beri konteks singkat di awal tiap bagian. Pastikan bagian yang ditunjuk narasi terlihat utuh dan zoom jika perlu. |
| YouTube | 16:9, satu proyek utuh dengan satu file yang bisa dipakai penonton |
| Data | Fiktif. Pakai ulang dataset kalau cocok dengan kasusnya. |
| Bahasa rumus | Locale Indonesia, pemisah argumen `;` dan desimal koma |

## Mulai dari sini

1. **B1** · Hitung berapa orang yang belum bayar iuran dengan `COUNTIF`.

2. **F1** · Rapikan nomor HP hasil salin-tempel dengan `REGEXREPLACE`.

3. **A4** · Tandai tugas yang sudah lewat tenggat dengan format bersyarat.

## Kasus sehari-hari

Judul Reels langsung menyebut masalah yang penonton kenali atau hasil yang bisa mereka lihat. Contoh di layar menunjukkan cara pakainya. Level 0–1 tersedia sebagai referensi untuk mendalami rumus atau fitur. Tandai status dengan `[x]` saat episode sudah dirender.

### A. Tugas dan tenggat

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [ ] | `A1` | Pembagian tugas tenggelam di chat? Bikin daftar siapa pegang apa | Pembagian tugas di chat susah dicari lagi | Dropdown nama | Setiap tugas punya penanggung jawab yang bisa dipilih |
| [ ] | `A2` | Centang selesai, tugas langsung hilang dari daftar aktif | Daftar masih bercampur dengan tugas yang sudah selesai | `FILTER` | Tugas hilang dari daftar terbuka setelah dicentang selesai |
| [ ] | `A3` | Deadline tinggal berapa hari kerja? | Bingung berapa hari kerja tersisa sebelum tugas dikumpulkan | `NETWORKDAYS` | Sisa hari kerja berubah saat tenggat digeser |
| [ ] | `A4` | Tugas lewat deadline? Bikin barisnya otomatis merah | Tugas yang sudah telat susah kelihatan | Format bersyarat, `TODAY`, `AND` | Baris tugas telat berubah merah dan kembali normal saat dicentang selesai |
| [ ] | `A5` | Urutkan tugas dari deadline yang paling mepet | Sulit melihat tugas mana yang waktunya paling mepet | `SORT` | Tenggat terdekat tampil di atas pada daftar terpisah |
| [ ] | `A6` | Siapa yang masih pegang paling banyak tugas? | Belum tahu siapa yang memegang paling banyak tugas terbuka | `COUNTIFS` | Jumlah tugas terbuka tampil di samping setiap nama |
| [ ] | `A7` | Tampilkan cuma tugas yang jatuh tempo minggu ini | Mau tahu tugas apa saja yang jatuh tempo minggu ini | `FILTER`, `TODAY` | Daftar hanya menampilkan tugas dengan tenggat pada minggu berjalan |

**Ide YouTube.** Tracker tugas bareng dengan pembagian tugas, daftar terbuka, dan penanda tenggat.

### B. Uang sehari-hari

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [ ] | `B1` | Tinggal berapa orang yang belum bayar iuran? | Belum tahu berapa orang yang belum bayar iuran | `COUNTIF` | Jumlah yang belum bayar turun ketika satu orang ditandai Lunas |
| [ ] | `B2` | Uang patungan sudah terkumpul berapa? | Uang iuran masuk sedikit-sedikit dan totalnya belum kelihatan | `SUM` | Total uang terkumpul bertambah saat pembayaran dicatat |
| [ ] | `B3` | Begitu iuran dibayar penuh, statusnya otomatis Lunas | Pembayaran sudah dicatat tapi status Lunas masih diketik manual | `IF` | Status berubah jadi Lunas saat pembayaran mencapai nominal iuran |
| [ ] | `B4` | Bagi bon makan tanpa selisih pembulatan | Tagihan makan dibagi rata tapi muncul selisih pembulatan | Pembagian, `ROUND` | Nominal tampil per orang dan bagian terakhir menyesuaikan agar jumlahnya pas |
| [x] | `B5` | Bulan ini habis berapa buat makan dan transport? | Mau tahu pengeluaran makan dan transport bulan ini | `SUMIFS` | Total per kategori berubah saat pilihan bulan diganti |
| [ ] | `B6` | Transaksi kelihatan kembar? Tandai dulu buat dicek | Transaksi dengan tanggal dan jumlah yang sama mungkin tercatat dua kali | `COUNTIFS`, format bersyarat | Baris yang perlu dicek disorot |
| [ ] | `B7` | Habis belanja, sisa budget tinggal berapa? | Sudah belanja beberapa kali dan lupa sisa anggaran | `SUM`, pengurangan | Sisa anggaran berkurang saat pengeluaran baru dimasukkan |
| [ ] | `B8` | Tagihan apa yang harus dibayar 7 hari ke depan? | Sulit mencari tagihan yang jatuh tempo dalam tujuh hari | `FILTER`, `TODAY` | Daftar menampilkan tagihan belum lunas yang segera jatuh tempo |
| [ ] | `B9` | Kemasan besar beneran lebih hemat? Bandingkan harga per 100 gram | Dua kemasan beda ukuran dan susah membandingkan harganya | Pembagian | Harga per 100 gram terlihat berdampingan |

Naskah B5 ada di `b5-rekap-pengeluaran-bulanan.md`.

**Ide YouTube.** Rekap pengeluaran bulanan dengan anggaran, kategori belanja, dan tagihan mendatang.

### C. Kebiasaan dan target pribadi

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [ ] | `C1` | Tinggal centang, langsung kelihatan berapa hari kamu konsisten | Lupa hari apa saja sudah melakukan kebiasaan harian | Checkbox, `COUNTIF` | Jumlah hari tercapai bertambah saat satu hari dicentang |
| [ ] | `C2` | Minggu ini sudah baca berapa halaman? | Belum tahu sudah baca berapa halaman minggu ini | `SUM` | Jumlah halaman bertambah setelah catatan harian masuk |
| [ ] | `C3` | Target langkah minggu ini sudah tercapai belum? | Bingung apakah jumlah langkah minggu ini sudah mencapai target | `SUM`, `IF` | Status berubah saat total mencapai target |
| [ ] | `C4` | Minggu ini rata-rata tidur berapa jam? | Mau tahu rata-rata jam tidur selama minggu berjalan | `AVERAGEIFS` | Rata-rata dihitung dari catatan minggu ini |
| [ ] | `C5` | Dari semua catatan lari, mana waktu tercepat dan terlama? | Banyak catatan lari dan sulit menemukan durasi tercepat dan terlama | `MIN`, `MAX` | Kedua durasi terlihat berdampingan |
| [ ] | `C6` | Bulan ini total belajar berapa lama? | Waktu belajar sudah dicatat per sesi tapi belum dirangkum per bulan | `QUERY` | Sesi baru menambah total pada baris bulannya |
| [ ] | `C7` | Isi tanggal terakhir, langsung tahu jadwal berikutnya | Lupa kapan kegiatan bulanan berikutnya | `EDATE` | Tanggal berikutnya muncul setelah tanggal terakhir dimasukkan |

**Ide YouTube.** Tracker kebiasaan yang merangkum aktivitas harian dan capaian mingguan.

### D. Barang, belanja, dan paket

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [x] | `D1` | Biar kode yang sama nggak bisa masuk dua kali | Daftar barang punya kode ganda | `COUNTIF`, validasi data | Isian kode ganda ditolak |
| [x] | `D2P1` | Barang masuk, barang keluar. Sekarang sisanya berapa? | Jumlah barang tersisa sulit dihitung dari daftar barang masuk dan keluar | `SUMIFS` | Stok saat ini tampil untuk tiap barang |
| [ ] | `D2P2` | Stok kok bisa minus? Begini cara nemuin sumbernya | Stok camilan minus karena satu transaksi salah pilih barang | Format bersyarat, filter, `XLOOKUP` | Baris minus disorot dan stok kembali benar setelah transaksi diperbaiki |
| [ ] | `D3` | Kapan terakhir beli ini? Cari tanpa bongkar semua nota | Mau lihat kapan terakhir beli satu barang tanpa menyisir semua nota | `FILTER` | Tanggal dan jumlah pembelian barang pilihan tampil |
| [ ] | `D4` | Barang mana yang perlu dibeli lagi sebelum habis? | Barang kebutuhan rutin baru ketahuan habis saat mau dipakai | `IF` | Barang yang menyentuh batas minimum diberi status Beli Lagi |
| [ ] | `D5` | Pilih barangnya, harga dan total belanja langsung muncul | Harga satuan mesti dicari dan diketik ulang saat bikin daftar belanja | `XLOOKUP`, `SUM` | Harga muncul dari katalog dan total berubah saat jumlah diganti |
| [ ] | `D6` | Persediaan di rumah masih cukup buat berapa hari? | Bingung persediaan kebutuhan rumah cukup untuk berapa hari | `AVERAGE`, pembagian | Perkiraan hari tersisa muncul dari pemakaian rata-rata |
| [ ] | `D7` | Paket mana yang belum sampai padahal sudah lewat estimasi? | Mau tahu paket mana yang belum sampai dan sudah lewat estimasi | `FILTER`, `TODAY` | Paket hilang dari daftar tertunda saat statusnya diubah menjadi Tiba |

**Ide YouTube.** Daftar belanja dan persediaan yang menandai kapan perlu beli lagi.

### E. Acara dan jadwal bareng

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [ ] | `E1` | Dari semua yang diundang, berapa yang sudah bilang datang? | Balasan terpencar dan belum tahu berapa yang bilang datang | Dropdown, `COUNTIF` | Total konfirmasi hadir berubah saat satu jawaban diganti |
| [ ] | `E2` | Banyak pilihan menu? Hitung porsi tiap menu otomatis | Perlu pesan jumlah porsi yang tepat untuk tiap pilihan menu | Dropdown, `COUNTIF` | Jumlah porsi tampil per pilihan menu |
| [ ] | `E3` | Kursinya cukup buat semua tamu? | Belum yakin ruangannya cukup untuk peserta dan tamu tambahan | `SUM`, `IF` | Jumlah kursi yang dibutuhkan dan status kapasitas terlihat |
| [ ] | `E4` | Mau kumpul bareng? Cari tanggal yang cocok buat paling banyak orang | Belum ketemu tanggal kumpul yang cocok untuk paling banyak orang | `COUNTIF`, `MAX`, format bersyarat | Semua tanggal dengan jumlah suara tertinggi disorot |
| [ ] | `E5` | Ada yang pilih jam dan tanggal yang sama? Tandai otomatis | Dua orang memilih slot waktu yang sama | `COUNTIFS`, format bersyarat | Kedua baris dengan tanggal dan jam yang sama disorot |
| [ ] | `E6` | Dua file beda? Tampilkan semua peserta di satu rekap | Daftar peserta tersimpan di dua file dan perlu dilihat bersama | `IMPORTRANGE` | Peserta baru dari file sumber muncul di rekap setelah akses diberikan |

**Ide YouTube.** Sheet persiapan acara dari konfirmasi hadir sampai jadwal dan jumlah konsumsi.

### F. Data berantakan hasil salin-tempel

| Render | Kode | Judul Reels | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
| - | - | - | - | - | - |
| [ ] | `F1` | Rapikan nomor HP dari chat tanpa kehilangan nol di depan | Nomor HP dari chat bercampur spasi, strip, dan kurung | `REGEXREPLACE` | Nomor lokal tampil sebagai teks digit saja dengan nol awal tetap ada |
| [ ] | `F2` | Nama hasil copy-paste berantakan? Rapikan sekaligus | Nama hasil salin-tempel punya spasi ganda dan huruf besar acak | `TRIM`, `PROPER` | Nama rapi di kolom baru |
| [ ] | `F3` | Ambil kode pesanan dari chat tanpa salin satu-satu | Kode pesanan terselip di tengah kalimat chat | `REGEXEXTRACT`, `IFERROR` | Kode masuk ke kolom sendiri dan baris tanpa kode tetap kosong |
| [ ] | `F4` | Nomor HP yang sama beda format? Bikin muncul sekali aja | Satu nomor kontak tercatat beberapa kali dengan tanda baca berbeda | `REGEXREPLACE`, `UNIQUE` | Nomor yang sudah dibersihkan tampil satu kali per nomor |
| [ ] | `F5` | Bandingkan dua daftar dan temukan siapa yang belum masuk | Punya dua daftar nama dan ingin tahu siapa yang belum tercatat | `XLOOKUP` | Nama yang tidak ditemukan di daftar pembanding ditandai |
| [ ] | `F6` | Bikin isian yang masih kosong langsung kelihatan | Kolom wajib masih kosong di beberapa baris dan susah dicari | Format bersyarat dengan rumus kustom | Sel kosong disorot dan warna hilang ketika diisi |
| [ ] | `F7` | Buka chat WhatsApp langsung dari Google Sheets | Harus menyalin nomor HP setiap mau buka chat | `HYPERLINK` | Tautan membuka chat ke nomor yang sudah berformat internasional |
| [ ] | `F8` | Kenapa Rp50.000 nggak ikut dijumlah? Ubah teksnya jadi angka | Nominal seperti Rp50.000 tersimpan sebagai teks dan tidak ikut dijumlah | `REGEXREPLACE`, konversi ke angka | Nominal rupiah bulat positif menjadi angka dan ikut masuk total |
| [ ] | `F9` | Bikin daftar kontak siap dibagikan, cukup nama dan nomor HP | Daftar kontak memuat kolom yang tidak perlu ikut dibagikan | `QUERY` | Tab ringkas hanya menampilkan nama dan nomor kontak |

**Ide YouTube.** Rapikan daftar kontak dari salin-tempel sampai siap dibagikan dengan nomor yang seragam.

## Jalur lanjutan Spreadsheet dan alat lain

Mulai dari masalah sehari-hari yang sama. Pakai Sheets untuk menyimpan atau mengecek data, lalu lanjutkan di alat yang membantu pekerjaan berikutnya. Reels tetap punya satu hasil yang terlihat dan durasi maksimal 3 menit.

| Render | Kode | Judul Reels | Kombinasi alat | Hasil di layar |
| - | - | - | - | - |
| [ ] | `G1` | Form baru diisi, daftar hadir langsung nambah | Google Forms + Google Sheets | Kirim satu respons uji dari HP dan tunjukkan baris baru di Sheets. |
| [ ] | `G2` | Acara tinggal sebentar. Sudah berapa yang daftar? | Google Sheets + Google Data Studio (sebelumnya Looker Studio) | Pilih satu sesi dan tampilkan jumlah pendaftar serta pilihan menu untuk sesi itu. |
| [ ] | `G3` | Banyak jawaban survei? Kelompokkan masukan yang mirip | Google Sheets + ChatGPT | Unggah CSV fiktif. ChatGPT mengusulkan tema per ID dan menandai jawaban yang perlu dicek. |
| [ ] | `G4` | Ringkasan dari AI akurat nggak? Cek dari jawaban aslinya | ChatGPT + Google Sheets + Google Docs | Cocokkan ID dan kutipan dengan data asal, koreksi satu tema, lalu masukkan temuan yang sudah dicek ke Docs. |
| [ ] | `G5` | Jadwal masih di tabel? Masukkan ke Google Calendar | Google Sheets + Apps Script + Google Calendar | Klik satu menu di Sheets: 100 jadwal masuk ke kalender uji, satu agenda dicek cocok dengan tabel, klik lagi tidak menambah agenda dobel. Naskah: [g5-sheets-ke-calendar.md](g5-sheets-ke-calendar.md). |
| [ ] | `G6` | Jadwal berubah? Geser agenda yang sudah ada | Google Sheets + Apps Script + Google Calendar | Ubah jam tiga baris di Sheets, jalankan pembaruan: agenda yang sama pindah jam dan jumlahnya tetap seratus; lalu otomatis lewat trigger saat sheet diedit. Naskah: [g6-geser-agenda.md](g6-geser-agenda.md). |
| [ ] | `G7` | Tanggal dan nominal berantakan? Rapikan sebelum bikin grafik | Google Sheets + Power Query di Power BI Desktop | Ubah tipe tanggal dan nominal, lalu cocokkan total impor dengan total acuan di Sheets. |
| [ ] | `G8` | Pengeluaran naik paling banyak di kategori apa? | Google Sheets + Power BI Desktop | Ganti filter bulan, bandingkan dengan bulan sebelumnya, lalu tambah satu transaksi di Sheets dan tekan Refresh. |

## Riwayat produksi

**Level 0: Dasar** (4/4)

- [x] Rapor (selesai)

- [x] Dashboard (selesai)

- [x] Senin (selesai)

- [x] Otomatis (selesai)

**Level 1: Fondasi Kerja** (8/8 Reels, 3/3 long)

- [x] L1-1 Data rapi: produksi, render pertama tanpa musik (episode `DataRapi`, `l1-1-data-rapi.md`)

- [x] L1-2 Validasi data dan dropdown: produksi, render pertama tanpa musik (episode `Validasi`, `l1-2-validasi-data.md`)

- [x] L1-3 XLOOKUP: produksi, render pertama tanpa musik (episode `Xlookup`, `l1-3-xlookup.md`)

- [x] **Long 1 (YouTube): Sheet input anti-salah** (L1-1 → L1-3): produksi, render pertama tanpa musik (episode Antisalah, `out/antisalah-16x9.mp4`, 9:47, revisi 1; `long-1-sheet-input-anti-salah.md`)

- [x] L1-4 Pivot table: produksi dari rekaman user (suara + wajah), render pertama tanpa musik (episode `Pivot`, `out/pivot-9x16.mp4`, 1:31, `l1-4-pivot.md`)

- [x] L1-5 QUERY: suara Achird + 4 meme, tanpa musik (episode `Query`, `out/query-9x16.mp4`, 1:47, `l1-5-query.md`)

- [x] L1-6 Format bersyarat: suara Achird + 3 meme, tanpa musik, sudah diunggah (episode `Warna`, `out/warna-9x16.mp4`, 1:41, `l1-6-format-bersyarat.md`)

- [x] **Long 2 (YouTube): Dari data ke laporan** (L1-4 → L1-6): episode `Laporan`, dirender 28 Nov 2026 (`out/laporan-16x9.mp4`, 15:26; bab di `out/laporan-chapters.txt`) (`long-2-dari-data-ke-laporan.md`)

- [x] L1-7 Tanggal dan hari kerja: suara Achird + 4 meme, tanpa musik, sudah diunggah (episode `HariKerja`, `out/harikerja-9x16.mp4`, 1:51, `l1-7-hari-kerja.md`)

- [x] L1-8 Teks rapi (TRIM, PROPER, REGEXREPLACE, HYPERLINK wa.me, UNIQUE): suara Achird + 3 meme, tanpa musik (episode `Teks`, `out/teks-9x16.mp4`, ±2:08, `l1-8-teks-berantakan.md`); berbagi & proteksi belum dibuat

- [x] **Long 3 (YouTube): Manual vs Rumus** (L1-7 → L1-8 + berbagi & proteksi), tutorial to the point dengan pembanding cara manual: dirender 29 Nov 2026, 11:01 (`long-3-manual-vs-rumus.md`, episode `ManualVsRumus`)

**D. Barang, belanja, dan paket**

D2 adalah kode induk untuk D2P1 dan D2P2.

- [x] D1 Master barang: video dirender, `Master` 9:16 ±2:25 (`d1-master-barang.md`)

- [x] D2P1 Stok masuk/keluar, Part 1 (stok sekarang berapa, SUMIFS): video dirender, `StokP1` 9:16 88 dtk (`d2p1-stok-sekarang.md`)

- [x] D2P2 Stok masuk/keluar, Part 2 (stok minus, kode lama): video dirender, `StokP2` 9:16 ±79 dtk (`d2p2-stok-minus.md`)

- [x] **Long 4 (YouTube): Stok gudang otomatis** (D1 → D2 + kapan beli lagi, D4/D6): episode `StokGudang` dibuat (10:07, suara Achird, data khusus episode ini; render 16:9 dari sesi cloud tanpa musik) (`long-4-stok-gudang-otomatis.md`)

## Level 0: Dasar (sudah dibuat)

Rujukan keterampilan dasar yang sudah diproduksi.

| Episode | Keterampilan yang sudah dibahas |
| - | - |
| `Rapor` | Rumus dasar (SUM, AVERAGE, RANK, IF), isi-seret, template Docs, Apps Script membuat PDF per siswa ke Drive |
| `Dashboard` | Pisahkan data dari tampilan, SUMIFS, kartu KPI dengan pembanding, dua grafik, top 5 (SORTN), dropdown, gridlines off, convert to table |
| `Senin` | Apps Script mengirim dashboard lewat Gmail, laporan PDF dari template Docs, pemicu mingguan, dialog izin |
| `Otomatis` | Dashboard dari nol sampai email terjadwal (versi panjang YouTube) |

---

## Level 1: Fondasi Kerja

Delapan Reels fondasi yang sudah diproduksi.

| Kode | Judul episode (hook) | Keterampilan / rumus | Hasil di layar |
| - | - | - | - |
| L1-1 | "Data susah difilter? Rapikan bentuk tabelnya dulu" | Satu baris = satu kejadian, satu kolom = satu jenis isi, tanpa sel gabung; convert to table | Tabel kotor berubah jadi tabel rapi bernama |
| L1-2 | "Bikin Google Sheets nolak isian yang salah" | Data validation: dropdown dari rentang, checkbox, batas tanggal/angka, pesan tolak | Sel menolak isian salah, dropdown berwarna |
| L1-3 | "Ketik kodenya, nama dan harga langsung muncul" | XLOOKUP (cari ke kiri, nilai bawaan bila tak ketemu), INDEX + MATCH sebagai cadangan | Nama dan harga terisi otomatis dari kode |
| L1-4 | "Ribuan baris data? Ringkas jadi rekap bulanan" | Pivot table: baris, kolom, nilai, filter, kelompok tanggal | Rekap per bulan per kategori |
| L1-5 | "Satu rumus buat pilih, urutkan, dan rekap data" | QUERY: `select`, `where`, `group by`, `order by`, `label` | Laporan yang berubah sendiri saat data bertambah |
| L1-6 | "Biar data penting otomatis kelihatan lewat warna" | Conditional formatting: aturan nilai, skala warna, rumus kustom per baris | Baris telat merah, target tercapai hijau |
| L1-7 | "Hitung jatuh tempo dan hari kerja tanpa buka kalender" | TODAY, EOMONTH, EDATE, DATEDIF, NETWORKDAYS(.INTL), WORKDAY dengan daftar libur | Umur, masa kerja, jatuh tempo |
| L1-8 | "Dari teks berantakan jadi daftar kontak siap pakai" | TRIM, PROPER, SPLIT, TEXTJOIN, REGEXEXTRACT, UNIQUE; IMPORTRANGE, protected range, izin lihat/komentar/edit | Nama dan nomor HP seragam; sheet tim yang aman |

### Versi long Level 1 (YouTube 16:9)

Level 1 tidak dijadikan satu video panjang: delapan modul bisa jadi 30 menit lebih, dan isinya tidak lagi satu cerita. Modul-modulnya dibagi ke dalam 2–3 long. Setiap long berisi **satu proyek utuh** yang hasilnya bisa dipakai penonton.

| Long | Modul | Judul kerja (proyek) | Hasil akhir di layar | Durasi | Dibuat setelah |
| - | - | - | - | - | - |
| 1 | L1-1, L1-2, L1-3 | **"Bikin sheet input penjualan yang anti-salah"** | Tabel bernama yang rapi, cabang dan produk lewat dropdown, angka ditolak bila salah, promo pakai checkbox, kode produk otomatis jadi nama dan harga (XLOOKUP), subtotal terhitung | ±10–12 mnt | Reels L1-3 selesai |
| 2 | L1-4, L1-5, L1-6 | **"Dari data ke laporan"** | Data dari long 1 diringkas pakai pivot per bulan dan kategori, laporan QUERY yang ikut berubah saat data bertambah, baris penting diberi warna | ±12–15 mnt | Reels L1-6 selesai |
| 3 (opsional) | L1-7, L1-8 | "Tanggal, teks, dan kerja tim" | Jatuh tempo dan hari kerja, teks hasil copy-paste dirapikan, sheet tim diberi proteksi | ±8–10 mnt | Reels L1-8 selesai |

Alasan long 1 berhenti di L1-3:

- Tiga modul pertama semuanya membahas **sisi input**: bentuk tabel (L1-1), isi sel (L1-2), lalu isian otomatis (L1-3). Ceritanya selesai di sana, dan penonton pulang membawa satu file yang bisa dipakai.

- XLOOKUP paling sering dicari di antara materi Level 1, jadi kuat untuk judul dan thumbnail. Long yang hanya berisi L1-1 dan L1-2 kurang menarik untuk YouTube.

- Produksinya murah: XLOOKUP, INDEX, dan MATCH memang harus ditambahkan ke mesin rumus untuk Reels L1-3. Pivot (panel editor) dan QUERY (parser bahasa query) jauh lebih berat, jadi dimasukkan ke long 2.

Aturan membuat long:

- **Long bukan gabungan Reels.** Setiap Reels punya hook, rehook, dan CTA sendiri, jadi kalau disambung terasa patah-patah. Long ditulis ulang sebagai satu cerita 16:9 mengikuti pola episode `Otomatis`: hook visual, peta langkah, bab dengan kartu krem, sinkron kata `T(adegan, kata)`, bab untuk deskripsi YouTube, dan composition `formats: ['16x9']` saja.

- **Satu dataset yang berkesinambungan.** Long 1 memakai dunia Kopi Senja dari L1-1 (penjualan per bulan) dan L1-2 (input harian tiga cabang). Long 2 melanjutkan data hasil long 1, supaya penonton melihat file yang sama terus tumbuh.

- Rumus dan data tetap ditulis satu kali di `data.ts`. Data Reels yang cocok boleh diimpor ulang, tidak perlu disalin.

- Di akhir setiap long, arahkan penonton ke langkah berikutnya: long 1 → long 2, long 2 → video dengan masalah yang berkaitan.

### Kriteria long YouTube yang berpeluang viral (berlaku mulai long berikutnya)

Disusun 29 Nov 2026 dari riset format Long 3 (sumber di `long-3-manual-vs-rumus.md`, bagian *Dasar riset format*) dan masukan user selama Long 1–3. Tutorial YouTube paling banyak ditonton orang yang datang dari **pencarian**. Mereka sudah tahu apa yang dicari, jadi long harus **to the point**, beda dengan Reels yang bercerita dulu. Sumber riset kebanyakan blog kreator, bukan data resmi YouTube, jadi kriteria ini dicek ulang dengan YouTube Studio setiap kali long tayang.

**Wajib ada**

- **Judul berisi kata yang dicari orang, ditambah hasil atau pertentangan.** Contoh: "Hitung hari kerja otomatis di Google Sheets (tanpa kalender)" atau "Manual vs Rumus". Thumbnail memperlihatkan hasil akhir dengan tulisan 2–4 kata yang besar. Judul dan thumbnail harus saling melengkapi, jangan sama persis.

- **Hasil akhir tampil di 30 detik pertama.** Hook menunjukkan file jadinya dan 2–3 hal yang akan dibuat, lalu **materi mulai paling lambat detik ±30**. YouTube menilai intro dari penonton yang bertahan setelah 30 detik.

- **Satu proyek, satu file yang terus tumbuh.** Penonton pulang membawa file yang bisa langsung dipakai. Angka yang sama muncul lagi di bab berikutnya, misalnya Kafe Teras 24 → 28 Des, lalu ketimpa, lalu dikunci.

- **Bab yang judulnya kata pencarian.** Tiap bab ±2–4 menit dan bisa ditonton sendiri. Deskripsi berisi daftar bab berstempel waktu: mulai 0:00, minimal 3 bab, masing-masing ≥ 10 detik (dibuat dengan skrip `scripts/chapters-<ep>.ts`).

- **Umpan bagian berikutnya tiap ±2–3 menit.** Satu kalimat atau satu visual yang menahan penonton, misalnya skor sementara, "tunggu dulu, file rumus paling sering rusak di sini", atau error yang belum dijawab.

- **Penjelasan detail, tidak dipangkas:** kenapa caranya begitu, kesalahan umum (contoh: tanggal masih teks, lupa `$`, `#VALUE!`), dan cara mengecek hasilnya. Ini yang membuat video disimpan dan dibagikan.

- **Layar selalu bergerak.** Tiap ±5–10 detik ada perubahan: kamera mendekat, sorotan sel, klik, atau kartu teks. Tidak ada layar diam lebih dari ±8 detik, dan subtitle maksimal 6 kata per baris.

- **Ada pembuktian di akhir:** data baru masuk, lalu semuanya terisi atau terkunci sendiri. Setelah itu rangkuman 3 poin dan CTA berupa **satu pertanyaan** untuk komentar, ditambah arahan ke video berikutnya (end screen).

**Tidak boleh ada**

- **Meme.** Klip film dan serial berisiko kena Content ID (monetisasi dialihkan atau suara dibisukan), dan bagi penonton dari pencarian meme memutus alur. Ritme diganti dengan papan skor atau timer, sorotan "salah → benar", SFX kecil, perpindahan kamera, dan adegan ilustrasi (`illus`). Long 1–3 masih memakai meme; mulai long berikutnya tidak.

- Intro panjang, logo atau bumper channel, "halo guys, balik lagi", cerita tokoh sebelum materi, dan peta jalan yang berdiri sendiri. Peta cukup diucapkan sekilas di hook.

- Bagian penambal durasi. Panjang video mengikuti isi (±8–15 menit); bonus yang paling lemah dipangkas lebih dulu.

- Layar hook yang penuh tulisan (user menolak). Hook harus visual.

- Angka atau klaim tanpa dasar. Waktu "manual vs rumus" diberi label *ilustrasi*, data diberi label fiktif, dan klaim fitur dicek di bagian cek fakta naskah.

**Cek setelah tayang (YouTube Studio, 7 dan 28 hari)**

- CTR thumbnail dan sumber trafik (*YouTube search* vs *Browse/Suggested*).

- Grafik retensi: berapa persen yang masih menonton setelah 30 detik, dan di menit berapa terjadi penurunan tajam. Bab yang bikin penonton pergi ditulis ulang atau dipangkas di long berikutnya.

- Rata-rata durasi tonton, dibandingkan antar-long (Long 2 intro 1:04 vs Long 3 intro ±26 detik).

- Komentar: pertanyaan penonton jadi bahan Reels atau long berikutnya.

**Daftar periksa naskah long sebelum produksi:** judul + thumbnail berisi kata pencarian · hasil akhir < 30 dtk · materi mulai ≤ 30 dtk · bab 2–4 mnt dengan judul kata pencarian · umpan tiap 2–3 mnt · kesalahan umum + cara cek di tiap bab · tanpa meme · pembuktian dengan data baru · CTA satu pertanyaan + video berikutnya · daftar bab di deskripsi.

## Proyek YouTube long lanjutan

Urutan produksi mulai dari **Long 5**, karena Long 1–4 sudah tercatat di riwayat. Setiap proyek memakai format 16:9, menampilkan hasil jadi dalam 30 detik pertama, dan punya bahan latihan fiktif yang bisa diikuti penonton.

### Long 5 Rekap pendaftaran acara dari Google Forms

**Judul YouTube** — Cara bikin rekap pendaftaran acara dengan Google Forms, Sheets, dan Data Studio

**Durasi dan Reels terkait** — ±10 menit · G1–G2

**Proyek** — Orang bisa daftar dari HP. Panitia bisa melihat berapa orang yang memilih tiap sesi dan berapa porsi yang perlu disiapkan.

- **0:00** — Kirim satu pendaftaran uji dari HP dan tampilkan dashboard jadinya.

- **0:25** — Buat form dengan pilihan sesi dan menu, lalu hubungkan ke Sheets.

- **3:00** — Siapkan tab laporan dengan satu baris per pendaftaran dan cek jumlah respons.

- **5:30** — Buat kartu jumlah pendaftar, grafik pilihan menu, dan filter sesi di Data Studio.

- **8:00** — Kirim respons kedua, refresh data laporan, dan cocokkan jumlahnya dengan Sheets.

**Bahan latihan** — Contoh pertanyaan, Sheet respons fiktif, dan contoh dashboard. [Hubungkan Forms ke Sheets](https://support.google.com/docs/answer/2917686) · [Hubungkan Sheets ke Data Studio](https://docs.cloud.google.com/data-studio/connect-to-google-sheets) · [Refresh data laporan](https://docs.cloud.google.com/data-studio/manage-data-freshness)

### Long 6 Ubah jawaban survei jadi daftar perbaikan

**Judul YouTube** — Cara merangkum jawaban survei dengan ChatGPT, Google Sheets, dan Docs

**Durasi dan Reels terkait** — ±11 menit · G3–G4

**Proyek** — Setelah acara Long 5, pakai contoh feedback tertulis dari peserta. Hasilnya satu halaman berisi tiga temuan, kutipan pendukung, dan usulan perbaikan.

- **0:00** — Tampilkan jawaban mentah dan dokumen satu halaman yang siap dibahas.

- **0:25** — Buat ID stabil untuk setiap jawaban. Ekspor kolom ID dan komentar fiktif sebagai CSV.

- **3:00** — Minta ChatGPT mengusulkan satu tema utama per jawaban, menyertakan ID dan kutipan asli, serta menandai jawaban yang ambigu.

- **5:45** — Cocokkan setiap kutipan yang akan dipakai dengan baris aslinya. Koreksi label yang meleset dan hitung jumlah per tema di Sheets.

- **8:30** — Tulis temuan dan tindakan di Docs. Tunjukkan bagaimana satu koreksi pada label mengubah rekap sebelum dokumennya dibagikan.

**Bahan latihan** — CSV feedback fiktif, prompt yang bisa disalin, Sheet untuk cek hasil, dan template Docs satu halaman. [Analisis spreadsheet dan CSV dengan ChatGPT](https://help.openai.com/en/articles/9213685-extracting-insights-with-chatgpt-data-analysis)

### Long 7 Masukkan jadwal dari Sheets ke Google Calendar

**Judul YouTube** — Cara memasukkan jadwal dari Google Sheets ke Google Calendar dengan Apps Script

**Durasi dan Reels terkait** — ±12 menit · G5–G6

**Proyek** — Jadwal kelas, rapat, atau kegiatan komunitas dikelola lewat satu Sheet. Pengguna memilih kapan agenda dibuat atau diperbarui lewat menu di Sheet.

- **0:00** — Geser jam satu agenda di Sheets dan perlihatkan agenda yang sama pindah jam di Calendar.

- **0:25** — Siapkan kolom judul, tanggal, jam mulai, jam selesai, dan ID agenda. Samakan zona waktu Sheet, skrip, dan kalender uji.

- **3:00** — Tambahkan menu Apps Script dan buat agenda pertama di kalender uji setelah memberi izin.

- **6:15** — Simpan ID agenda dari Calendar ke Sheets. Pakai ID itu untuk memperbarui agenda saat jadwal diganti.

- **9:30** — Coba satu jadwal baru dan satu perubahan jam. Jalankan ulang untuk memastikan tanggalnya benar dan jumlah agenda tetap sama.

**Bahan latihan** — Template jadwal, contoh Apps Script, dan tiga baris data uji. [Apps Script CalendarApp](https://developers.google.com/apps-script/reference/calendar/calendar-app) · [Apps Script CalendarEvent](https://developers.google.com/apps-script/reference/calendar/calendar-event)

### Long 8 Bandingkan pengeluaran bulanan di Power BI

**Judul YouTube** — Dashboard pengeluaran bulanan di Power BI dari Google Sheets

**Durasi dan Reels terkait** — ±14 menit · G7–G8

**Proyek** — Buat dashboard satu halaman untuk melihat total belanja dan kategori yang naik dibanding bulan sebelumnya. Angka dari Sheets jadi acuan pengecekan.

- **0:00** — Pilih bulan pada dashboard dan sorot kategori yang paling naik.

- **0:25** — Impor Sheet pengeluaran fiktif lewat konektor Google Sheets di Power BI Desktop.

- **3:00** — Rapikan tipe tanggal, kategori, dan nominal di Power Query. Cocokkan satu total bulanan dengan Sheets.

- **5:45** — Hubungkan tabel tanggal ke transaksi lalu buat ukuran untuk total bulan terpilih, total bulan sebelumnya, dan selisihnya.

- **8:30** — Susun filter bulan, kartu total, dan grafik kategori yang diurutkan dari kenaikan terbesar.

- **11:00** — Tambah satu transaksi di Sheets, klik Refresh di Power BI Desktop, lalu buktikan total dan grafik berubah sesuai nilainya.

**Bahan latihan** — Sheet pengeluaran fiktif dan contoh file Power BI. Demo memakai Power BI Desktop di Windows dengan konektor dalam mode impor. [Konektor Google Sheets di Power Query](https://learn.microsoft.com/en-us/power-query/connectors/google-sheets) · [Persyaratan Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop)

## Catatan produksi virtual desktop

- Mesin rumus sudah mendukung antara lain `COUNTIF`, `SUMIFS`, `FILTER`, `TODAY`, `TRIM`, `PROPER`, dan `REGEXREPLACE`. Pakai tanggal simulasi yang tetap per episode saat memakai `TODAY`.

- Uji rumus dengan dataset episode di Google Sheets dan virtual desktop sebelum render. F3 memerlukan dukungan `REGEXEXTRACT` dan E6 memerlukan simulasi `IMPORTRANGE` beserta pemberian akses antarfile saat masuk produksi.

- Untuk F1, simpan nomor HP sumber dan hasil sebagai teks supaya nol di depan bertahan. Untuk F8, pakai nominal rupiah bulat positif dan konversikan hasil pembersihan menjadi angka sebelum dijumlahkan.

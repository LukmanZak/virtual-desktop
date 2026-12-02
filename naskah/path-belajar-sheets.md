# Path Belajar Google Sheets untuk Sehari-hari

Setiap episode berangkat dari satu masalah di rumah, saat bikin acara, atau di pekerjaan sehari-hari. Mulai dari masalah yang terlihat di layar, pakai rumus atau fitur yang menyelesaikannya, lalu ubah satu isian untuk membuktikan hasilnya.

| | |
|---|---|
| Penonton | Pengguna Google Sheets dari pemula sampai yang sudah terbiasa dengan rumus dasar |
| Reels | 9:16, maksimal 1:30, satu hasil per episode dan bisa ditonton sendiri. Untuk beberapa bagian, gunakan kode `<modul>P<n>` di naskah dan beri konteks singkat di awal tiap bagian. Pastikan bagian yang ditunjuk narasi terlihat utuh dan zoom jika perlu. |
| YouTube | 16:9, satu proyek utuh dengan satu file yang bisa dipakai penonton |
| Data | Fiktif. Pakai ulang dataset kalau cocok dengan kasusnya. |
| Bahasa rumus | Locale Indonesia, pemisah argumen `;` dan desimal koma |
| Topik | Hanya masalah kehidupan sehari-hari yang dialami hampir semua orang: rumah, uang pribadi, kebiasaan, belanja, acara keluarga atau teman, chat dan kontak. Hindari kasus yang bergantung pada pekerjaan tertentu (laporan penjualan, absensi pegawai, stok toko, KPI tim) karena penonton dari profesi lain merasa itu bukan masalah mereka. Kalau satu rumus lazim di kantor, cari padanannya di rumah (mis. stok gudang menjadi stok dapur). |
| Cakupan alat | Google Sheets sebagai inti. Alat yang masih satu keluarga dengan spreadsheet boleh masuk: dashboard (Looker Studio, Power BI, Tableau Public), Apps Script, Google Form, dan Excel. Lihat bagian G dan H. |

## Mulai dari sini

1. **B1** · Hitung berapa orang yang belum bayar iuran dengan `COUNTIF`.
2. **F1** · Rapikan nomor HP hasil salin-tempel dengan `REGEXREPLACE`.
3. **A4** · Tandai urusan rumah yang sudah lewat tenggat dengan format bersyarat.
4. **G1** · Jumlahkan dan rata-ratakan struk belanja seminggu dengan `SUM` dan `AVERAGE`.
5. **H2** · Bikin dashboard keuangan rumah sendiri di Sheets.

## Kasus sehari-hari

Tulis judul video saat menyusun naskah. Level 0–1 tersedia sebagai referensi untuk mendalami rumus atau fitur. Tandai status dengan `[x]` saat episode sudah dirender.

### A. Urusan rumah dan janji

Tokoh: orang serumah atau sekos yang berbagi urusan (piket, bayar tagihan, urus surat).

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `A1` | Giliran piket dan jatah urusan rumah di chat susah dicari lagi | Dropdown nama | Setiap urusan punya penanggung jawab yang bisa dipilih |
| [ ] | `A2` | Daftar urusan rumah bercampur dengan yang sudah beres | Checkbox, `FILTER` | Urusan hilang dari daftar terbuka setelah dicentang selesai |
| [ ] | `A3` | Mau urus perpanjangan SIM atau pajak motor ke kantor layanan yang hanya buka hari kerja, bingung masih berapa hari | `NETWORKDAYS` | Sisa hari kerja berubah saat tenggat digeser |
| [ ] | `A4` | Urusan yang sudah lewat tanggalnya susah kelihatan | Format bersyarat, `TODAY`, `AND` | Baris urusan telat berubah merah dan kembali normal saat dicentang selesai |
| [ ] | `A5` | Sulit melihat urusan mana yang waktunya paling mepet | `SORT` | Tanggal terdekat tampil di atas pada daftar terpisah |
| [ ] | `A6` | Belum tahu siapa yang paling sering kebagian urusan | `COUNTIFS` | Jumlah urusan terbuka tampil di samping setiap nama |
| [ ] | `A7` | Mau tahu apa saja yang jatuh tempo minggu ini | `FILTER`, `TODAY` | Daftar hanya menampilkan urusan dengan tanggal pada minggu berjalan |
| [ ] | `A8` | Giliran piket dikocok tiap minggu dan sering dianggap tidak adil | `RANDARRAY`, `SORT`, `INDEX` | Urutan giliran acak baru muncul saat tombol hitung ulang ditekan |

**Ide YouTube.** Sheet urusan rumah bareng: pembagian giliran, daftar terbuka, dan penanda tanggal mepet.

### B. Uang sehari-hari

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `B1` | Belum tahu berapa orang yang belum bayar iuran | `COUNTIF` | Jumlah yang belum bayar turun ketika satu orang ditandai Lunas |
| [ ] | `B2` | Uang iuran masuk sedikit-sedikit dan totalnya belum kelihatan | `SUM` | Total uang terkumpul bertambah saat pembayaran dicatat |
| [ ] | `B3` | Pembayaran sudah dicatat tapi status Lunas masih diketik manual | `IF` | Status berubah jadi Lunas saat pembayaran mencapai nominal iuran |
| [ ] | `B4` | Tagihan makan dibagi rata tapi muncul selisih pembulatan | Pembagian, `ROUND` | Nominal tampil per orang dan bagian terakhir menyesuaikan agar jumlahnya pas |
| [x] | [`B5`](b5-rekap-pengeluaran-bulanan.md) | Mau tahu pengeluaran makan dan transport bulan ini | `SUMIFS` | Total per kategori berubah saat pilihan bulan diganti |
| [ ] | `B6` | Transaksi dengan tanggal dan jumlah yang sama mungkin tercatat dua kali | `COUNTIFS`, format bersyarat | Baris yang perlu dicek disorot |
| [ ] | `B7` | Sudah belanja beberapa kali dan lupa sisa anggaran | `SUM`, pengurangan | Sisa anggaran berkurang saat pengeluaran baru dimasukkan |
| [ ] | `B8` | Sulit mencari tagihan yang jatuh tempo dalam tujuh hari | `FILTER`, `TODAY` | Daftar menampilkan tagihan belum lunas yang segera jatuh tempo |
| [ ] | `B9` | Dua kemasan beda ukuran dan susah membandingkan harganya | Pembagian | Harga per 100 gram terlihat berdampingan |
| [ ] | `B10` | Mutasi rekening atau e-wallet hasil unduhan CSV susah dikelompokkan per kategori | `REGEXMATCH`, `IFS` | Kategori terisi otomatis dari kata kunci di keterangan transaksi |
| [ ] | `B11` | Mau menabung untuk target (liburan, HP baru) tapi tidak tahu sudah sampai mana | `SUM`, pembagian, format persen | Persentase tercapai naik saat setoran dicatat |
| [ ] | `B12` | Langganan streaming, musik, dan cloud menumpuk dan tidak terasa totalnya | `SUM`, `SUMIF` | Total langganan per bulan dan per tahun tampil |
| [ ] | `B13` | Cicilan HP atau motor: tidak tahu besar angsuran dari bunga dan tenor | `PMT` | Angsuran per bulan berubah saat tenor atau bunga diganti |
| [ ] | `B14` | Uang bulanan mau dibagi pos 50/30/20 tapi hitungnya manual | Persen, `$` | Setiap pos terisi dari satu sel pemasukan |
| [ ] | `B15` | Pengeluaran per hari naik turun dan sulit dibaca dari angka saja | `SPARKLINE` | Grafik mini per kategori tampil di samping totalnya |

**Ide YouTube.** Rekap pengeluaran bulanan dengan anggaran, kategori belanja, langganan, dan tagihan mendatang.

### C. Kebiasaan dan target pribadi

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `C1` | Lupa hari apa saja sudah melakukan kebiasaan harian | Checkbox, `COUNTIF` | Jumlah hari tercapai bertambah saat satu hari dicentang |
| [ ] | `C2` | Belum tahu sudah baca berapa halaman minggu ini | `SUM` | Jumlah halaman bertambah setelah catatan harian masuk |
| [ ] | `C3` | Bingung apakah jumlah langkah minggu ini sudah mencapai target | `SUM`, `IF` | Status berubah saat total mencapai target |
| [ ] | `C4` | Mau tahu rata-rata jam tidur selama minggu berjalan | `AVERAGEIFS` | Rata-rata dihitung dari catatan minggu ini |
| [ ] | `C5` | Banyak catatan lari dan sulit menemukan durasi tercepat dan terlama | `MIN`, `MAX` | Kedua durasi terlihat berdampingan |
| [ ] | `C6` | Waktu belajar sudah dicatat per sesi tapi belum dirangkum per bulan | `QUERY` | Sesi baru menambah total pada baris bulannya |
| [ ] | `C7` | Lupa kapan kegiatan bulanan berikutnya | `EDATE` | Tanggal berikutnya muncul setelah tanggal terakhir dimasukkan |
| [ ] | `C8` | Berat badan dicatat tiap pekan tapi tren naik atau turunnya tidak kelihatan | `SPARKLINE`, `MIN`, `MAX` | Garis mini tren muncul dan angka terendah ditandai |
| [ ] | `C9` | Mau tahu sudah berapa hari berturut-turut kebiasaan tidak putus | `IF`, `COUNTIF`, `ARRAYFORMULA` | Hitungan berurutan kembali ke nol saat satu hari kosong |
| [ ] | `C10` | Sudah berapa hari sejak terakhir ganti oli, cuci seprai, atau servis AC | `TODAY`, pengurangan tanggal | Jumlah hari bertambah tiap hari dan berubah saat tanggal terakhir diganti |

**Ide YouTube.** Tracker kebiasaan yang merangkum aktivitas harian dan capaian mingguan.

### D. Barang, belanja, dan paket

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [x] | `D1` | Daftar barang punya kode ganda | `COUNTIF`, validasi data | Isian kode ganda ditolak |
| [x] | `D2P1` | Jumlah barang tersisa sulit dihitung dari daftar barang masuk dan keluar | `SUMIFS` | Stok saat ini tampil untuk tiap barang |
| [ ] | `D2P2` | Stok camilan minus karena satu transaksi salah pilih barang | Format bersyarat, filter, `XLOOKUP` | Baris minus disorot dan stok kembali benar setelah transaksi diperbaiki |
| [ ] | `D3` | Mau lihat kapan terakhir beli satu barang tanpa menyisir semua nota | `FILTER` | Tanggal dan jumlah pembelian barang pilihan tampil |
| [ ] | `D4` | Barang kebutuhan rutin baru ketahuan habis saat mau dipakai | `IF` | Barang yang menyentuh batas minimum diberi status Beli Lagi |
| [ ] | `D5` | Harga satuan mesti dicari dan diketik ulang saat bikin daftar belanja | `XLOOKUP`, `SUM` | Harga muncul dari katalog dan total berubah saat jumlah diganti |
| [ ] | `D6` | Bingung persediaan kebutuhan rumah cukup untuk berapa hari | `AVERAGE`, pembagian | Perkiraan hari tersisa muncul dari pemakaian rata-rata |
| [ ] | `D7` | Mau tahu paket mana yang belum sampai dan sudah lewat estimasi | `FILTER`, `TODAY` | Paket hilang dari daftar tertunda saat statusnya diubah menjadi Tiba |

**Ide YouTube.** Daftar belanja dan persediaan yang menandai kapan perlu beli lagi.

### E. Acara dan jadwal bareng

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `E1` | Balasan terpencar dan belum tahu berapa yang bilang datang | Dropdown, `COUNTIF` | Total konfirmasi hadir berubah saat satu jawaban diganti |
| [ ] | `E2` | Perlu pesan jumlah porsi yang tepat untuk tiap pilihan menu | Dropdown, `COUNTIF` | Jumlah porsi tampil per pilihan menu |
| [ ] | `E3` | Belum yakin ruangannya cukup untuk peserta dan tamu tambahan | `SUM`, `IF` | Jumlah kursi yang dibutuhkan dan status kapasitas terlihat |
| [ ] | `E4` | Belum ketemu tanggal kumpul yang cocok untuk paling banyak orang | `COUNTIF`, `MAX`, format bersyarat | Semua tanggal dengan jumlah suara tertinggi disorot |
| [ ] | `E5` | Dua orang memilih slot waktu yang sama | `COUNTIFS`, format bersyarat | Kedua baris dengan tanggal dan jam yang sama disorot |
| [ ] | `E6` | Dua panitia kecil (mis. keluarga mempelai) mencatat daftar tamu di file berbeda dan perlu dilihat bersama | `IMPORTRANGE` | Tamu baru dari file sumber muncul di rekap setelah akses diberikan |
| [ ] | `E7` | Mau membagi anggota keluarga atau teman ke beberapa kelompok acak untuk permainan | `RANDARRAY`, `SORT`, `MOD` | Kelompok terbentuk acak dan seimbang setiap kali dihitung ulang |
| [ ] | `E8` | Pengeluaran liburan bareng harus dihitung siapa utang ke siapa | `SUMIF`, pengurangan | Saldo tiap orang tampil, yang minus berarti masih harus bayar |

**Ide YouTube.** Sheet persiapan acara dari konfirmasi hadir sampai jadwal dan jumlah konsumsi.

### F. Data berantakan hasil salin-tempel

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `F1` | Nomor HP dari chat bercampur spasi, strip, dan kurung | `REGEXREPLACE` | Nomor lokal tampil sebagai teks digit saja dengan nol awal tetap ada |
| [ ] | `F2` | Nama hasil salin-tempel punya spasi ganda dan huruf besar acak | `TRIM`, `PROPER` | Nama rapi di kolom baru |
| [ ] | `F3` | Nomor resi paket terselip di tengah kalimat chat penjual | `REGEXEXTRACT`, `IFERROR` | Nomor resi masuk ke kolom sendiri dan baris tanpa resi tetap kosong |
| [ ] | `F4` | Satu nomor kontak tercatat beberapa kali dengan tanda baca berbeda | `REGEXREPLACE`, `UNIQUE` | Nomor yang sudah dibersihkan tampil satu kali per nomor |
| [ ] | `F5` | Punya dua daftar nama dan ingin tahu siapa yang belum tercatat | `XLOOKUP` | Nama yang tidak ditemukan di daftar pembanding ditandai |
| [ ] | `F6` | Kolom wajib masih kosong di beberapa baris dan susah dicari | Format bersyarat dengan rumus kustom | Sel kosong disorot dan warna hilang ketika diisi |
| [ ] | `F7` | Harus menyalin nomor HP setiap mau buka chat | `HYPERLINK` | Tautan membuka chat ke nomor yang sudah berformat internasional |
| [ ] | `F8` | Nominal seperti Rp50.000 tersimpan sebagai teks dan tidak ikut dijumlah | `REGEXREPLACE`, konversi ke angka | Nominal rupiah bulat positif menjadi angka dan ikut masuk total |
| [ ] | `F9` | Daftar kontak keluarga memuat kolom yang tidak perlu ikut dibagikan | `QUERY` | Tab ringkas hanya menampilkan nama dan nomor kontak |

**Ide YouTube.** Rapikan daftar kontak dari salin-tempel sampai siap dibagikan dengan nomor yang seragam.

### G. Rumus dasar yang dipakai tiap hari

Satu rumus dasar per episode, selalu lewat kasus rumah. Urutan di bawah dari yang pertama dipelajari. Kalau penonton baru, mulai dari G1.

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `G1` | Struk belanja seminggu susah dijumlahkan dan dirata-ratakan | `SUM`, `AVERAGE`, isi-seret | Total dan rata-rata per hari muncul dan ikut berubah saat satu angka diganti |
| [ ] | `G2` | Kolom catatan olahraga sebagian kosong dan bingung menghitung yang sudah terisi | `COUNT`, `COUNTA` | Jumlah angka dan jumlah isian terlihat berbeda di dua sel |
| [ ] | `G3` | Harga barang yang sama di tiga toko online, mana yang termurah | `MIN`, `MAX`, `SMALL` | Harga termurah, termahal, dan tiga termurah tampil |
| [ ] | `G4` | Patungan hasilnya berkoma dan sulit ditransfer | `ROUND`, `ROUNDUP`, `ROUNDDOWN` | Nominal dibulatkan ke ribuan terdekat atau ke atas |
| [ ] | `G5` | Pengeluaran hari ini termasuk hemat, wajar, atau boros | `IF`, `IFS` | Label berubah saat angka melewati batas |
| [ ] | `G6` | Diskon hanya berlaku bila belanja minimal sekian dan di hari tertentu | `AND`, `OR`, `IF` | Status "berlaku" muncul hanya bila syaratnya terpenuhi |
| [ ] | `G7` | Harga diskon dan pajak dihitung satu per satu dengan kalkulator | Persen, referensi absolut `$` | Satu sel persentase dipakai semua baris dan rumus tidak bergeser saat disalin |
| [ ] | `G8` | Mau total pengeluaran satu kategori saja tanpa menyaring tabel | `SUMIF`, `AVERAGEIF` | Total dan rata-rata per kategori berubah saat kategori diganti |
| [ ] | `G9` | Kolom rumus penuh `#DIV/0!` karena baris belum diisi | `IFERROR` | Sel galat berubah jadi kosong atau tulisan ramah |
| [ ] | `G10` | Kode booking tiket berisi singkatan kota dan nomor yang mau dipisah | `LEFT`, `MID`, `RIGHT`, `LEN` | Kota, nomor, dan panjang kode terpisah ke kolom masing-masing |
| [ ] | `G11` | Pesan undangan atau ucapan diketik ulang untuk tiap nama | Operator `&`, `TEXTJOIN` | Kalimat lengkap muncul per baris dengan nama yang sesuai |
| [ ] | `G12` | Tanggal dan angka tampil mentah dan tidak enak dibaca | `TEXT` | Tanggal tampil "Senin, 4 Januari 2027" dan angka tampil dengan Rp |
| [ ] | `G13` | Ulang tahun keluarga tahun ini jatuh di hari apa | `DATE`, `DAY`, `MONTH`, `WEEKDAY` | Hari dalam seminggu muncul untuk tiap ulang tahun |
| [ ] | `G14` | Skor permainan keluarga mau diurutkan dan dicari juaranya | `RANK`, `LARGE` | Peringkat tampil dan juara berubah saat skor diganti |
| [ ] | `G15` | Daftar belanja dari chat tersambung satu baris dan susah dicentang | `SPLIT`, `TRANSPOSE` | Setiap barang turun ke baris sendiri |
| [ ] | `G16` | Menyalin rumus ke ratusan baris satu per satu | `ARRAYFORMULA` | Satu rumus di baris pertama mengisi seluruh kolom, termasuk baris baru |
| [ ] | `G17` | Tabel panjang dan judul kolom hilang saat digulir | Bekukan baris, filter, urutkan | Judul tetap tampil dan data bisa dipersempit dengan filter |
| [ ] | `G18` | Angka pengeluaran per kategori sulit dibayangkan | Grafik batang dan lingkaran | Grafik berubah saat data berubah dan siap ditempel di Docs |
| [ ] | `G19` | Mau jalan-jalan dan perlu daftar tanggal berurutan untuk itinerari | `SEQUENCE`, `TEXT` | Tanggal berurutan terisi dari satu rumus |

**Ide YouTube.** "Rumus dasar Google Sheets yang benar-benar dipakai di rumah": 10 rumus dalam satu file belanja bulanan, dari `SUM` sampai `ARRAYFORMULA`.

### H. Dashboard dan alat di sekitar spreadsheet

Datanya tetap kehidupan sehari-hari. Yang baru adalah alat penyajian dan otomatisasi. Alat selain Sheets belum ada di virtual desktop; lihat catatan produksi.

| Render | Kode | Masalah sehari-hari | Rumus atau fitur | Hasil di layar |
|---|---|---|---|---|
| [ ] | `H1` | Catatan pengeluaran penuh angka dan malas dibuka tiap kali ingin melihat ringkasnya | Looker Studio dengan sumber Sheets | Dashboard pengeluaran tampil dan berubah saat baris baru ditambahkan |
| [ ] | `H2` | Mau dashboard keuangan rumah sendiri tanpa alat tambahan | `SUMIFS`, `SPARKLINE`, grafik, dropdown bulan | Kartu total, grafik, dan top kategori berubah saat bulan dipilih |
| [ ] | `H3` | Data pengeluaran setahun mau dilihat dari banyak sudut dengan klik saja | Power BI Desktop dari CSV | Visual saling menyaring saat satu kategori diklik |
| [ ] | `H4` | Mau membuat visual tren olahraga yang enak dilihat dan dibagikan | Tableau Public | Grafik interaktif dengan filter bulan; catat bahwa karya yang dipublikasikan bersifat terbuka |
| [ ] | `H5` | Tagihan jatuh tempo sering terlewat walau sudah dicatat | Apps Script, pemicu harian, Gmail | Email pengingat terkirim untuk tagihan yang jatuh tempo dalam tiga hari |
| [ ] | `H6` | Tanggal acara keluarga di Sheets harus disalin satu-satu ke kalender | Apps Script, Google Calendar | Baris tanggal di Sheets menjadi acara di kalender |
| [ ] | `H7` | Konfirmasi hadir ulang tahun atau patungan dikumpulkan lewat chat satu-satu | Google Form tertaut ke Sheets | Jawaban masuk otomatis dan rekapnya terhitung |
| [ ] | `H8` | Daftar belanja atau giliran piket mingguan harus dicentang ulang dan dihapus manual | Apps Script, pemicu mingguan | Semua centang kembali kosong setiap Minggu pagi |
| [ ] | `H9` | Data harian dari Excel (mis. catatan lari dari file teman) mau dibuka dan dipakai ulang | Excel, impor ke Sheets | File `.xlsx` terbuka di Sheets dengan rumusnya tetap bekerja |

**Ide YouTube.** Dashboard keuangan rumah dari nol: catatan di Sheets, dashboard di Looker Studio, dan email pengingat tagihan otomatis lewat Apps Script. Versi pembanding: dashboard yang sama dibuat di Looker Studio, Power BI, dan Tableau Public, dengan catatan kapan memilih yang mana.

## Riwayat produksi

**Level 0: Dasar** (4/4)
- [x] Rapor (selesai)
- [x] Dashboard (selesai)
- [x] Senin (selesai)
- [x] Otomatis (selesai)

**Level 1: Fondasi Kerja** (8/8 Reels, 3/3 long)
- [x] L1-1 Data rapi: produksi, render pertama tanpa musik (episode `DataRapi`, [l1-1-data-rapi.md](l1-1-data-rapi.md))
- [x] L1-2 Validasi data dan dropdown: produksi, render pertama tanpa musik (episode `Validasi`, [l1-2-validasi-data.md](l1-2-validasi-data.md))
- [x] L1-3 XLOOKUP: produksi, render pertama tanpa musik (episode `Xlookup`, [l1-3-xlookup.md](l1-3-xlookup.md))
- [x] **Long 1 (YouTube): Sheet input anti-salah** (L1-1 → L1-3): produksi, render pertama tanpa musik (episode Antisalah, `out/antisalah-16x9.mp4`, 9:47, revisi 1; [naskah](long-1-sheet-input-anti-salah.md))
- [x] L1-4 Pivot table: produksi dari rekaman user (suara + wajah), render pertama tanpa musik (episode `Pivot`, `out/pivot-9x16.mp4`, 1:31, [l1-4-pivot.md](l1-4-pivot.md))
- [x] L1-5 QUERY: suara Achird + 4 meme, tanpa musik (episode `Query`, `out/query-9x16.mp4`, 1:47, [l1-5-query.md](l1-5-query.md))
- [x] L1-6 Format bersyarat: suara Achird + 3 meme, tanpa musik, sudah diunggah (episode `Warna`, `out/warna-9x16.mp4`, 1:41, [l1-6-format-bersyarat.md](l1-6-format-bersyarat.md))
- [x] **Long 2 (YouTube): Dari data ke laporan** (L1-4 → L1-6): episode `Laporan`, dirender 28 Nov 2026 (`out/laporan-16x9.mp4`, 15:26; bab di `out/laporan-chapters.txt`) ([long-2-dari-data-ke-laporan.md](long-2-dari-data-ke-laporan.md))
- [x] L1-7 Tanggal dan hari kerja: suara Achird + 4 meme, tanpa musik, sudah diunggah (episode `HariKerja`, `out/harikerja-9x16.mp4`, 1:51, [l1-7-hari-kerja.md](l1-7-hari-kerja.md))
- [x] L1-8 Teks rapi (TRIM, PROPER, REGEXREPLACE, HYPERLINK wa.me, UNIQUE): suara Achird + 3 meme, tanpa musik (episode `Teks`, `out/teks-9x16.mp4`, ±2:08, [l1-8-teks-berantakan.md](l1-8-teks-berantakan.md)); berbagi & proteksi belum dibuat
- [x] **Long 3 (YouTube): Manual vs Rumus** (L1-7 → L1-8 + berbagi & proteksi), tutorial to the point dengan pembanding cara manual: dirender 29 Nov 2026, 11:01 ([long-3-manual-vs-rumus.md](long-3-manual-vs-rumus.md), episode `ManualVsRumus`)

**D. Barang, belanja, dan paket**

D2 adalah kode induk untuk D2P1 dan D2P2.

- [x] D1 Master barang: video dirender, `Master` 9:16 ±2:25 ([d1-master-barang.md](d1-master-barang.md))
- [x] D2P1 Stok masuk/keluar, Part 1 (stok sekarang berapa, SUMIFS): video dirender, `StokP1` 9:16 88 dtk ([d2p1-stok-sekarang.md](d2p1-stok-sekarang.md))
- [x] D2P2 Stok masuk/keluar, Part 2 (stok minus, kode lama): video dirender, `StokP2` 9:16 ±79 dtk ([d2p2-stok-minus.md](d2p2-stok-minus.md))

## Level 0: Dasar (sudah dibuat)

Rujukan keterampilan dasar yang sudah diproduksi.

| Episode | Keterampilan yang sudah dibahas |
|---|---|
| `Rapor` | Rumus dasar (SUM, AVERAGE, RANK, IF), isi-seret, template Docs, Apps Script membuat PDF per siswa ke Drive |
| `Dashboard` | Pisahkan data dari tampilan, SUMIFS, kartu KPI dengan pembanding, dua grafik, top 5 (SORTN), dropdown, gridlines off, convert to table |
| `Senin` | Apps Script mengirim dashboard lewat Gmail, laporan PDF dari template Docs, pemicu mingguan, dialog izin |
| `Otomatis` | Dashboard dari nol sampai email terjadwal (versi panjang YouTube) |

---

## Level 1: Fondasi Kerja

Delapan Reels fondasi yang sudah diproduksi.

| Kode | Judul episode (hook) | Keterampilan / rumus | Hasil di layar |
|---|---|---|---|
| L1-1 | "Data kamu berantakan bukan karena rumusnya" | Satu baris = satu kejadian, satu kolom = satu jenis isi, tanpa sel gabung; convert to table | Tabel kotor berubah jadi tabel rapi bernama |
| L1-2 | "Cegah salah ketik sebelum terjadi" | Data validation: dropdown dari rentang, checkbox, batas tanggal/angka, pesan tolak | Sel menolak isian salah, dropdown berwarna |
| L1-3 | "Berhenti pakai VLOOKUP" | XLOOKUP (cari ke kiri, nilai bawaan bila tak ketemu), INDEX + MATCH sebagai cadangan | Nama dan harga terisi otomatis dari kode |
| L1-4 | "Ringkas 5.000 baris dalam 10 detik" | Pivot table: baris, kolom, nilai, filter, kelompok tanggal | Rekap per bulan per kategori |
| L1-5 | "Satu rumus pengganti filter, sort, dan rekap" | QUERY: `select`, `where`, `group by`, `order by`, `label` | Laporan yang berubah sendiri saat data bertambah |
| L1-6 | "Biar yang penting kelihatan duluan" | Conditional formatting: aturan nilai, skala warna, rumus kustom per baris | Baris telat merah, target tercapai hijau |
| L1-7 | "Hitung hari kerja tanpa kalender" | TODAY, EOMONTH, EDATE, DATEDIF, NETWORKDAYS(.INTL), WORKDAY dengan daftar libur | Umur, masa kerja, jatuh tempo |
| L1-8 | "Rapikan teks hasil copy-paste" + berbagi | TRIM, PROPER, SPLIT, TEXTJOIN, REGEXEXTRACT, UNIQUE; IMPORTRANGE, protected range, izin lihat/komentar/edit | Nama dan nomor HP seragam; sheet tim yang aman |

### Versi long Level 1 (YouTube 16:9)

Level 1 tidak dijadikan satu video panjang: delapan modul bisa jadi 30 menit lebih, dan isinya tidak lagi satu cerita. Modul-modulnya dibagi ke dalam 2–3 long. Setiap long berisi **satu proyek utuh** yang hasilnya bisa dipakai penonton.

| Long | Modul | Judul kerja (proyek) | Hasil akhir di layar | Durasi | Dibuat setelah |
|---|---|---|---|---|---|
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

Disusun 29 Nov 2026 dari riset format Long 3 (sumber di [long-3-manual-vs-rumus.md](long-3-manual-vs-rumus.md), bagian *Dasar riset format*) dan masukan user selama Long 1–3. Tutorial YouTube paling banyak ditonton orang yang datang dari **pencarian**. Mereka sudah tahu apa yang dicari, jadi long harus **to the point**, beda dengan Reels yang bercerita dulu. Sumber riset kebanyakan blog kreator, bukan data resmi YouTube, jadi kriteria ini dicek ulang dengan YouTube Studio setiap kali long tayang.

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

**Topik long berikutnya** diambil dari kehidupan sehari-hari (lihat bagian A–H di atas), bukan kasus bisnis seperti Kopi Senja. Kandidat: "Dashboard keuangan rumah" (H1, H2, H5) dan "Rumus dasar yang benar-benar dipakai di rumah" (G1–G19).

**Daftar periksa naskah long sebelum produksi:** judul + thumbnail berisi kata pencarian · hasil akhir < 30 dtk · materi mulai ≤ 30 dtk · bab 2–4 mnt dengan judul kata pencarian · umpan tiap 2–3 mnt · kesalahan umum + cara cek di tiap bab · tanpa meme · pembuktian dengan data baru · CTA satu pertanyaan + video berikutnya · daftar bab di deskripsi.

## Catatan produksi virtual desktop

- Mesin rumus sudah mendukung antara lain `COUNTIF`, `SUMIFS`, `FILTER`, `TODAY`, `TRIM`, `PROPER`, dan `REGEXREPLACE`. Pakai tanggal simulasi yang tetap per episode saat memakai `TODAY`.
- Uji rumus dengan dataset episode di Google Sheets dan virtual desktop sebelum render. F3 memerlukan dukungan `REGEXEXTRACT` dan E6 memerlukan simulasi `IMPORTRANGE` beserta pemberian akses antarfile saat masuk produksi.
- Rumus dasar bagian G yang belum didukung mesin rumus (mis. `IFS`, `RANK`, `SPARKLINE`, `PMT`, `ARRAYFORMULA`, `RANDARRAY`, `SEQUENCE`, `REGEXMATCH`, `TRANSPOSE`) ditambahkan ke `src/engine/formula.ts` saat episodenya masuk produksi, lalu diuji dulu di Google Sheets. Rumus acak (`RANDARRAY`, `RANDBETWEEN`) harus memakai `rng(seed)` supaya hasil render tetap sama.
- Bagian H: Sheets, Apps Script, Drive, dan Excel sudah ada di virtual desktop. Looker Studio, Power BI Desktop, dan Tableau Public belum ada, jadi pilihannya rekaman layar asli (bisa dikombinasikan dengan adegan desktop virtual) atau aplikasi tiruan baru bila benar-benar dibutuhkan. Fitur dan batasan alat (Power BI Desktop hanya untuk Windows, Tableau Public mempublikasikan karya secara terbuka, kuota pemicu Apps Script) dicek di dokumentasi resminya sebelum naskah ditulis.
- Untuk F1, simpan nomor HP sumber dan hasil sebagai teks supaya nol di depan bertahan. Untuk F8, pakai nominal rupiah bulat positif dan konversikan hasil pembersihan menjadi angka sebelum dijumlahkan.

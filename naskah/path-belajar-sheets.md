# Path Belajar Google Sheets per Job

Status: **draf 1 untuk direview** (25 Nov 2026). Ini kurikulum seri konten: setiap modul adalah calon satu episode di virtual desktop. Belum ada naskah adegan, kode episode, atau render.

| | |
|---|---|
| Aplikasi | **Google Sheets** (ditambah Forms, Gmail, Docs, Apps Script, Looker Studio bila kasusnya butuh) |
| Format | **Reels 9:16 maks 1:30** untuk satu keterampilan (mulai D2, keputusan user 1 Des 2026). Materi yang lebih panjang dipecah jadi beberapa Reels dengan kode `<modul>P<n>` (mis. `D2P1`, `D2P2`) dan judul "Part 1", "Part 2"; kode hanya di naskah, tidak tampil di layar. Yang ditunjuk narasi harus utuh di layar; bila tidak muat, kamera zoom ke area itu; **YouTube 16:9** panjang untuk 2–3 long Level 1 (lihat *Versi long Level 1*) dan proyek akhir tiap jalur |
| Penonton | Orang yang sudah bisa rumus dasar dan ingin memakai Sheets untuk pekerjaannya |
| Data | Semua fiktif. Satu "dunia" supaya penonton merasa melihat satu perusahaan tumbuh: **Kopi Senja** (HR, keuangan, sales, gudang, data) dan **SMP Nusantara Mandiri** (guru), keduanya sudah dipakai di episode lama |
| Bahasa rumus | Locale Indonesia: pemisah argumen `;`, desimal koma |

**Ide besar:** penonton tidak belajar "fitur Sheets", tetapi belajar menyelesaikan pekerjaan di jabatannya. Setiap episode dimulai dari masalah kerja nyata (hook), lalu rumus atau fitur yang menyelesaikannya, dan berakhir dengan hasil yang terlihat di layar.

---

## Progres

Centang (`- [x]`) bila **video episode sudah dirender**. Tahap terakhir ditulis di belakang tiap baris: *naskah draf*, *naskah disetujui*, *produksi*, atau *selesai*. Di VS Code, ganti `[ ]` menjadi `[x]`; pratinjau Markdown (Ctrl+Shift+V) dan GitHub menampilkannya sebagai kotak centang.

**Level 0: Dasar** (4/4)
- [x] Rapor (selesai)
- [x] Dashboard (selesai)
- [x] Senin (selesai)
- [x] Otomatis (selesai)

**Level 1: Fondasi Kerja** (3/8 Reels, 1/2 long)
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

**A. HR & Admin** (0/8)
- [ ] A1 Database karyawan
- [ ] A2 Absensi lewat Forms
- [ ] A3 Cuti dan sisa cuti
- [ ] A4 Payroll sederhana
- [ ] A5 Tracker rekrutmen
- [ ] A6 Headcount dan turnover
- [ ] A7 Pengingat kontrak habis
- [ ] Proyek akhir A: Dashboard HR (YouTube)

**B. Accounting & Finance** (0/10)
- [ ] B1 Jurnal umum
- [ ] B2 Buku besar
- [ ] B3 Neraca saldo
- [ ] B4 Laba rugi dan neraca
- [ ] B5 Arus kas
- [ ] B6 Rekonsiliasi bank
- [ ] B7 Anggaran vs realisasi
- [ ] B8 Umur piutang
- [ ] B9 Penyusutan aset
- [ ] Proyek akhir B: Dashboard keuangan (YouTube)

**C. Sales & Marketing** (0/8)
- [ ] C1 CRM sederhana
- [ ] C2 Target vs realisasi
- [ ] C3 Komisi bertingkat
- [ ] C4 Laporan kampanye
- [ ] C5 Funnel penjualan
- [ ] C6 Kohort pelanggan
- [ ] C7 Follow-up otomatis
- [ ] Proyek akhir C: Dashboard sales (YouTube)

**D. Gudang & Operasional** (2/9)
- [x] D1 Master barang: video dirender, `Master` 9:16 ±2:25 ([d1-master-barang.md](d1-master-barang.md))
- [x] D2P1 Stok masuk/keluar, Part 1 (stok sekarang berapa, SUMIFS): video dirender, `StokP1` 9:16 88 dtk ([d2p1-stok-sekarang.md](d2p1-stok-sekarang.md))
- [ ] D2P2 Stok masuk/keluar, Part 2 (stok minus, kode lama): naskah draf ([d2p2-stok-minus.md](d2p2-stok-minus.md))
- [ ] D3 Kartu stok
- [ ] D4 Titik pesan ulang
- [ ] D5 Purchase order
- [ ] D6 Gantt jadwal proyek
- [ ] D7 Ketepatan pengiriman
- [ ] Proyek akhir D: Dashboard gudang (YouTube)

**E. Guru** (0/7)
- [ ] E1 Absensi siswa
- [ ] E2 Kuis Forms otomatis
- [ ] E3 Analisis butir soal
- [ ] E4 Remedial dan ranking
- [ ] E5 Jadwal tanpa bentrok
- [ ] E6 Gabung nilai antar-guru
- [ ] Proyek akhir E: Dashboard wali kelas (YouTube)

**F. Data Analyst** (0/10)
- [ ] F1 Bersih-bersih data
- [ ] F2 QUERY seperti SQL
- [ ] F3 Statistik deskriptif
- [ ] F4 Kohort dan retensi
- [ ] F5 Uji A/B sederhana
- [ ] F6 Peramalan penjualan
- [ ] F7 LAMBDA dan named function
- [ ] F8 Dashboard Looker Studio
- [ ] F9 ETL Apps Script
- [ ] Proyek akhir F: Analisis toko online (YouTube)

---

## Peta path

```
LEVEL 0  Dasar (sudah dibuat)
         Rapor · Dashboard · Senin · Otomatis
            │
LEVEL 1  Fondasi Kerja (dipakai semua job, 8 modul)
         Data rapi · Dropdown · XLOOKUP · Pivot · QUERY
         Format bersyarat · Tanggal · Teks · Berbagi & proteksi
            │
            ├── A. HR & Admin
            ├── B. Accounting & Finance
            ├── C. Sales & Marketing
            ├── D. Gudang & Operasional
            ├── E. Guru
            └── F. Data Analyst
                  │
            tiap jalur: Pemula → Menengah → Mahir → Proyek akhir
                        (Proyek akhir = dashboard + otomasi, YouTube 16:9)
```

Cara memakai path ini:
- Penonton baru menonton Level 1 dulu, lalu memilih **satu** jalur sesuai pekerjaannya.
- Setiap modul jalur job mencantumkan prasyarat Level 1 (kode `L1-x`), jadi episode bisa merujuk "tonton dulu episode XLOOKUP".
- Data Analyst bisa diambil sesudah jalur lain, karena jalur ini memakai data dari jalur lain (penjualan, karyawan, stok).

---

## Level 0: Dasar (sudah dibuat)

Jangan diulang di episode baru; cukup dirujuk.

| Episode | Keterampilan yang sudah dibahas |
|---|---|
| `Rapor` | Rumus dasar (SUM, AVERAGE, RANK, IF), isi-seret, template Docs, Apps Script membuat PDF per siswa ke Drive |
| `Dashboard` | Pisahkan data dari tampilan, SUMIFS, kartu KPI dengan pembanding, dua grafik, top 5 (SORTN), dropdown, gridlines off, convert to table |
| `Senin` | Apps Script mengirim dashboard lewat Gmail, laporan PDF dari template Docs, pemicu mingguan, dialog izin |
| `Otomatis` | Dashboard dari nol sampai email terjadwal (versi panjang YouTube) |

---

## Level 1: Fondasi Kerja

Keterampilan yang dipakai di semua jalur job. Satu modul = satu Reels.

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
| 3 (opsional) | L1-7, L1-8 | "Tanggal, teks, dan kerja tim" | Jatuh tempo dan hari kerja, teks hasil copy-paste dirapikan, sheet tim diberi proteksi | ±8–10 mnt | Reels L1-8 selesai; bisa juga dilebur ke proyek akhir jalur job |

Alasan long 1 berhenti di L1-3:
- Tiga modul pertama semuanya membahas **sisi input**: bentuk tabel (L1-1), isi sel (L1-2), lalu isian otomatis (L1-3). Ceritanya selesai di sana, dan penonton pulang membawa satu file yang bisa dipakai.
- XLOOKUP paling sering dicari di antara materi Level 1, jadi kuat untuk judul dan thumbnail. Long yang hanya berisi L1-1 dan L1-2 kurang menarik untuk YouTube.
- Produksinya murah: XLOOKUP, INDEX, dan MATCH memang harus ditambahkan ke mesin rumus untuk Reels L1-3. Pivot (panel editor) dan QUERY (parser bahasa query) jauh lebih berat, jadi dimasukkan ke long 2.

Aturan membuat long:
- **Long bukan gabungan Reels.** Setiap Reels punya hook, rehook, dan CTA sendiri, jadi kalau disambung terasa patah-patah. Long ditulis ulang sebagai satu cerita 16:9 mengikuti pola episode `Otomatis`: hook visual, peta langkah, bab dengan kartu krem, sinkron kata `T(adegan, kata)`, bab untuk deskripsi YouTube, dan composition `formats: ['16x9']` saja.
- **Satu dataset yang berkesinambungan.** Long 1 memakai dunia Kopi Senja dari L1-1 (penjualan per bulan) dan L1-2 (input harian tiga cabang). Long 2 melanjutkan data hasil long 1, supaya penonton melihat file yang sama terus tumbuh.
- Rumus dan data tetap ditulis satu kali di `data.ts`. Data Reels yang cocok boleh diimpor ulang, tidak perlu disalin.
- Di akhir setiap long, arahkan penonton ke langkah berikutnya: long 1 → long 2, long 2 → pilih satu jalur job.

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

**Daftar periksa naskah long sebelum produksi:** judul + thumbnail berisi kata pencarian · hasil akhir < 30 dtk · materi mulai ≤ 30 dtk · bab 2–4 mnt dengan judul kata pencarian · umpan tiap 2–3 mnt · kesalahan umum + cara cek di tiap bab · tanpa meme · pembuktian dengan data baru · CTA satu pertanyaan + video berikutnya · daftar bab di deskripsi.

---

## A. HR & Admin

Kasus: HR Kopi Senja mengurus ±40 karyawan di 3 cabang.

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| A1 | "Satu file karyawan, bukan sepuluh" | Database karyawan tersebar di banyak file | Struktur master data, ID unik, dropdown jabatan/cabang, masa kerja (DATEDIF) | Master karyawan rapi dengan masa kerja otomatis | Sheets | Reels | L1-1, L1-2, L1-7 |
| A2 | "Absensi tanpa kertas" | Karyawan absen lewat form di HP | Google Forms ke Sheets, jam masuk vs jadwal, terlambat (IF + TIME), rekap COUNTIFS | Daftar terlambat per bulan | Forms (baru), Sheets | Reels | A1 |
| A3 | "Sisa cuti selalu ditanya? Biar sheet yang jawab" | Pengajuan cuti dan saldo cuti | NETWORKDAYS dengan libur nasional, SUMIFS saldo, format bersyarat saldo menipis | Kartu sisa cuti per orang | Sheets, Calendar (opsional) | Reels | L1-6, L1-7 |
| A4 | "Gaji 40 orang, satu rumus" | Payroll sederhana | XLOOKUP tunjangan per jabatan, lembur, potongan BPJS dan PPh 21 (tarif efektif, dari tabel), ROUND | Daftar gaji + slip gaji dari template Docs | Sheets, Docs | Reels | L1-3 |
| A5 | "Pelamar sudah sampai mana?" | Tracker rekrutmen | Tahap dropdown, COUNTIFS per tahap, lama proses (hari), format bersyarat | Pipeline pelamar ala kanban di sheet | Sheets | Reels | L1-2, L1-6 |
| A6 | "Berapa yang keluar tahun ini?" | Laporan headcount dan turnover | Pivot per cabang, rumus turnover, grafik tren headcount | Ringkasan HR per kuartal | Sheets | Reels | L1-4 |
| A7 | "Kontrak habis bulan depan, siapa saja?" | Pengingat kontrak PKWT | FILTER dengan EDATE, Apps Script kirim email pengingat | Email pengingat masuk ke Gmail | Sheets, Apps Script, Gmail | Reels | L1-7 |

**Proyek akhir A (YouTube):** Dashboard HR (headcount, turnover, keterlambatan, sisa cuti) dengan pengingat kontrak otomatis tiap Senin.

---

## B. Accounting & Finance

Kasus: bagian keuangan Kopi Senja mencatat transaksi harian tiga cabang.

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| B1 | "Debit kredit yang selalu seimbang" | Jurnal umum | Daftar akun (COA) sebagai dropdown, cek seimbang (SUM debit = kredit), format bersyarat bila selisih | Jurnal dengan lampu seimbang/tidak | Sheets | Reels | L1-1, L1-2 |
| B2 | "Buku besar tanpa salin-tempel" | Buku besar per akun | QUERY / SUMIFS per akun, saldo berjalan | Buku besar yang terisi sendiri dari jurnal | Sheets | Reels | B1, L1-5 |
| B3 | "Neraca saldo dalam satu tab" | Trial balance | SUMIFS per akun, cek total, pengelompokan jenis akun | Neraca saldo seimbang | Sheets | Reels | B2 |
| B4 | "Laba rugi dan neraca otomatis" | Laporan keuangan | Rujukan per kelompok akun, laba ditahan, persentase terhadap penjualan | Laporan L/R dan neraca bulanan | Sheets | Reels | B3 |
| B5 | "Uang masuk, uang keluar, uang sisa" | Arus kas | Kategori kas, SUMIFS per bulan, saldo awal-akhir, grafik air terjun | Laporan arus kas + grafik | Sheets | Reels | L1-4 |
| B6 | "Mutasi bank cocok dengan catatan?" | Rekonsiliasi bank | XLOOKUP/COUNTIFS pencocokan, toleransi tanggal, format bersyarat untuk yang belum cocok | Daftar selisih yang perlu dicek | Sheets | Reels | L1-3, L1-6 |
| B7 | "Anggaran vs realisasi, siapa yang boros?" | Budget control | Selisih dan persentase, format bersyarat, SPARKLINE | Tabel anggaran dengan peringatan | Sheets | Reels | L1-6 |
| B8 | "Piutang mana yang mulai macet?" | Umur piutang (aging) | Hari lewat jatuh tempo, IFS ke kelompok 0–30/31–60/61–90/>90, pivot | Tabel aging per pelanggan | Sheets | Reels | L1-4, L1-7 |
| B9 | "Penyusutan aset tanpa kalkulator" | Aset tetap | SLN, DDB, jadwal penyusutan per tahun | Tabel penyusutan per aset | Sheets | Reels | - |

**Proyek akhir B (YouTube):** Dashboard keuangan bulanan (pendapatan, laba, kas, piutang macet) dengan laporan PDF terkirim otomatis ke pemilik.

---

## C. Sales & Marketing

Kasus: tim sales B2B Kopi Senja (penjualan biji kopi ke kafe) dan tim marketing digitalnya.

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| C1 | "CRM gratis di Google Sheets" | Pipeline calon pelanggan | Tahap dropdown, nilai deal, probabilitas, nilai tertimbang, checkbox follow-up | Pipeline dengan total peluang | Sheets | Reels | L1-2 |
| C2 | "Siapa yang sudah capai target?" | Target vs realisasi per sales | SUMIFS per orang per bulan, persen capaian, format bersyarat, SPARKLINE | Papan capaian per sales | Sheets | Reels | L1-6 |
| C3 | "Komisi bertingkat tanpa debat" | Skema komisi | XLOOKUP pencocokan rentang (tabel tier), IFS | Komisi tiap sales terhitung otomatis | Sheets | Reels | L1-3 |
| C4 | "Iklan mana yang buang uang?" | Laporan kampanye | CTR, CPC, CPA, ROAS, IFERROR, ranking kampanye | Tabel kampanye dengan peringkat | Sheets | Reels | - |
| C5 | "Bocor di tahap mana?" | Funnel penjualan | COUNTIFS per tahap, konversi antar-tahap, grafik corong | Grafik funnel | Sheets | Reels | C1 |
| C6 | "Pelanggan yang datang lagi" | Kohort pelanggan | Bulan pertama beli (MINIFS), pivot kohort, format bersyarat skala warna | Tabel kohort berwarna | Sheets | Reels | L1-4, L1-6 |
| C7 | "Follow-up yang tidak pernah lupa" | Pengingat follow-up | FILTER yang jatuh tempo hari ini, Apps Script kirim email ringkas ke sales | Email daftar follow-up pagi | Sheets, Apps Script, Gmail | Reels | C1 |

**Proyek akhir C (YouTube):** Dashboard sales (pendapatan, capaian target, pipeline, funnel) dengan dropdown per sales dan ringkasan mingguan via email.

---

## D. Gudang & Operasional

Kasus: gudang biji kopi dan perlengkapan Kopi Senja yang memasok tiga cabang.

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| D1 | "Satu kode, satu barang" | Master barang | Kode unik, cek duplikat (COUNTIF), format bersyarat penangkap kembar, validasi rumus kustom (COUNTIF + TRIM, tolak isian), kategori/satuan dropdown singkat | Master barang tanpa duplikat | Sheets | Reels | L1-1, L1-2 |
| D2 | "Stok sekarang berapa? Jawab dalam 1 detik" | Stok masuk/keluar | Tabel transaksi, SUMIFS masuk − keluar, XLOOKUP nama barang | Stok akhir per barang | Sheets | Reels | D1, L1-3 |
| D3 | "Kartu stok tanpa buku" | Riwayat per barang | FILTER per barang, saldo berjalan | Kartu stok satu barang | Sheets | Reels | D2 |
| D4 | "Kapan harus pesan lagi?" | Titik pesan ulang (reorder point) | Rata-rata pemakaian harian, lead time, stok pengaman, format bersyarat | Daftar barang yang harus dipesan | Sheets | Reels | D2, L1-6 |
| D5 | "PO rapi dalam 3 klik" | Purchase order | Nomor PO otomatis, template Docs, Apps Script PDF ke Drive | PDF PO siap kirim | Sheets, Docs, Apps Script, Drive | Reels | D4 |
| D6 | "Jadwal proyek tanpa aplikasi mahal" | Pembukaan cabang baru | Gantt dengan format bersyarat / SPARKLINE, timeline view, NETWORKDAYS | Gantt berwarna per tugas | Sheets | Reels | L1-6, L1-7 |
| D7 | "Pengiriman telat di cabang mana?" | Logistik ke cabang | Tanggal janji vs tiba, persen tepat waktu per cabang, pivot | Rekap ketepatan pengiriman | Sheets | Reels | L1-4 |

**Proyek akhir D (YouTube):** Dashboard gudang (nilai stok, barang kritis, PO berjalan, ketepatan kirim) dengan email otomatis daftar barang yang harus dipesan.

---

## E. Guru

Kasus: wali kelas di SMP Nusantara Mandiri (sekolah dari episode `Rapor`).

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| E1 | "Absensi 32 siswa dalam 1 menit" | Absensi harian | Checkbox/dropdown H-S-I-A, COUNTIF per siswa, persen kehadiran, format bersyarat | Rekap kehadiran bulanan | Sheets | Reels | L1-2, L1-6 |
| E2 | "Kuis yang dikoreksi sendiri" | Ulangan harian | Google Forms mode kuis, nilai masuk Sheets, XLOOKUP ke daftar siswa | Nilai kuis langsung ada di daftar nilai | Forms (baru), Sheets | Reels | L1-3 |
| E3 | "Soal nomor berapa yang paling sulit?" | Analisis butir soal | Persen benar per soal, daya beda sederhana, format bersyarat | Peta soal mudah-sulit | Sheets | Reels | E2 |
| E4 | "Siapa yang perlu remedial?" | Remedial dan ranking | FILTER di bawah KKM, RANK, SORT | Daftar remedial dan peringkat kelas | Sheets | Reels | Level 0 `Rapor` |
| E5 | "Jadwal pelajaran tanpa bentrok" | Jadwal mengajar | COUNTIFS cek bentrok guru, format bersyarat | Jadwal dengan bentrok ditandai | Sheets | Reels | L1-6 |
| E6 | "Nilai dari 5 guru dalam satu rapor" | Gabung nilai antar-guru | IMPORTRANGE, proteksi per mapel | Satu rekap nilai kelas | Sheets | Reels | L1-8 |

**Proyek akhir E (YouTube):** Dashboard wali kelas (kehadiran, rata-rata per mapel, siswa perlu perhatian) yang menyambung ke rapor PDF otomatis dari episode `Rapor`.

---

## F. Data Analyst

Kasus: toko online Kopi Senja, data transaksi ±10.000 baris. Jalur ini paling teknis dan cocok diambil sesudah salah satu jalur lain.

| No | Judul episode (hook) | Kasus nyata | Keterampilan / rumus | Hasil di layar | Aplikasi | Format | Prasyarat |
|---|---|---|---|---|---|---|---|
| F1 | "80% kerja analis: bersih-bersih" | Data mentah ekspor marketplace | Hapus duplikat, TRIM/REGEX, standarisasi tanggal dan kategori, kolom bantu | Data mentah → data siap analisis | Sheets | Reels | L1-1, L1-8 |
| F2 | "QUERY seperti SQL" | Pertanyaan bisnis ad hoc | QUERY lanjutan: `pivot`, agregasi ganda, rujukan sel di kondisi | Jawaban 3 pertanyaan bisnis dalam 3 rumus | Sheets | Reels | L1-5 |
| F3 | "Rata-rata bisa menipu" | Statistik deskriptif | MEDIAN, PERCENTILE, STDEV, histogram, pencilan | Ringkasan statistik + histogram | Sheets | Reels | - |
| F4 | "Pelanggan bertahan berapa lama?" | Kohort dan retensi | Bulan kohort, pivot retensi, persen bertahan, skala warna | Tabel retensi kohort | Sheets | Reels | L1-4 |
| F5 | "Desain baru beneran lebih bagus?" | Uji A/B sederhana | Konversi per varian, selisih, T.TEST / interval kepercayaan sederhana | Kesimpulan uji dengan batas jujur | Sheets | Reels | F3 |
| F6 | "Tebak penjualan bulan depan" | Peramalan | FORECAST.LINEAR, TREND, rata-rata bergerak, grafik dengan garis prediksi | Grafik prediksi 3 bulan | Sheets | Reels | F3 |
| F7 | "Rumus yang bikin rumus sendiri" | Kalkulasi berulang | LAMBDA, named function, MAP, BYROW, LET | Satu fungsi kustom dipakai ulang | Sheets | Reels | - |
| F8 | "Dashboard yang bisa dibagikan ke bos" | Pelaporan | Sambungkan Sheets ke Looker Studio, scorecard, filter tanggal | Dashboard Looker Studio | Sheets, Looker Studio (baru) | Reels | Level 0 `Dashboard` |
| F9 | "Data baru masuk sendiri tiap pagi" | ETL sederhana | Apps Script ambil CSV/API, tempel ke tab, pemicu harian, log | Tab data yang bertambah otomatis | Apps Script, Sheets | Reels | Level 0 `Senin` |

**Proyek akhir F (YouTube):** Analisis lengkap toko online: data mentah → bersih → QUERY dan kohort → prediksi → dashboard Looker Studio yang diperbarui otomatis.

---

## Urutan produksi yang disarankan

Urutan ini mendahulukan episode yang hanya butuh Sheets (tanpa app baru) dan yang hook-nya paling kuat.

1. **Gelombang 1: tutup sisi input Level 1.** Reels L1-3 XLOOKUP, lalu **long 1** (L1-1 → L1-3).
2. **Gelombang 2: sisi laporan Level 1.** Reels L1-4 Pivot, L1-5 QUERY, L1-6 format bersyarat, lalu **long 2** (L1-4 → L1-6).
3. **Gelombang 3: satu episode unggulan per jalur** untuk menguji jalur mana yang paling diminati penonton: A4 gaji, B6 rekonsiliasi bank, C3 komisi, D4 titik pesan ulang, E4 remedial, F1 bersih-bersih data. Reels L1-7 dan L1-8 disisipkan di sini, karena keduanya prasyarat banyak modul jalur (A1–A3, B8, D6, F1).
4. **Gelombang 4:** jalur dengan respons terbaik dari gelombang 3, episode yang butuh app baru (Forms: A2, E2; Looker Studio: F8), dan proyek akhir YouTube. Long 3 opsional, tergantung respons.

---

## Lampiran: kebutuhan produksi virtual desktop

Catatan untuk tahap produksi. Tahap ini **belum mengubah** `src/` atau `public/`.

**Sudah bisa dipakai sekarang:** Sheets (multi-tab, dropdown, kartu, grafik garis/kolom, panel samping, tabel), Docs (template), Apps Script (editor, Run, log, Triggers, izin), Drive, Gmail. Mesin rumus (`src/engine/formula.ts`) mendukung SUM, AVERAGE, COUNT, MAX, MIN, ABS, ROUND, RANK, IF, IFS, IFERROR, SUMIF(S), COUNTIF(S), AVERAGEIFS, FILTER, SORT, SORTN.

**Rumus yang perlu ditambahkan ke mesin rumus** (rumus di video harus dievaluasi mesin, bukan diketik hasilnya):

| Kelompok | Fungsi | Dipakai di |
|---|---|---|
| Lookup | XLOOKUP, INDEX, MATCH | L1-3, A4, B6, C3, D2, E2 |
| Tanggal | TODAY (tetap/deterministik per episode), DATE, EOMONTH, EDATE, DATEDIF, NETWORKDAYS(.INTL), WORKDAY, TIME | L1-7, A1–A3, A7, B8, D6 |
| Teks | TRIM, PROPER, SPLIT, TEXTJOIN, REGEXEXTRACT, REGEXREPLACE, UNIQUE, TEXT | L1-8, F1 |
| Rekap | QUERY (subset bahasa query), MINIFS/MAXIFS | L1-5, B2, C6, F2 |
| Statistik | MEDIAN, PERCENTILE, STDEV, T.TEST, FORECAST.LINEAR, TREND | F3, F5, F6 |
| Keuangan | SLN, DDB | B9 |
| Lanjutan | LAMBDA, LET, MAP, BYROW, SPARKLINE (gambar mini di sel) | B7, C2, D6, F7 |

**Kemampuan Sheets baru:** panel *Pivot table editor* dan tabel pivot, panel *Conditional formatting rules* (warna per aturan dan skala warna), checkbox di sel, grafik corong/air terjun/histogram, tampilan Timeline (opsional untuk Gantt), panel *Protected sheets and ranges*.

**App baru (UI dan ikon mirip aslinya):**

| App | Untuk | Catatan |
|---|---|---|
| Google Forms | A2, E2 | Halaman form isi (tampilan HP) + tab Responses yang menautkan ke Sheets |
| Looker Studio | F8, proyek akhir F | Kanvas laporan dengan scorecard, grafik, kontrol tanggal |
| Google Calendar | A3 (opsional) | Hanya bila cuti ingin ditampilkan di kalender |

Ikon: logo resmi dari Wikimedia Commons seperti logo yang sudah ada di `public/logos/`, dicatat di `ASSETS.md` beserta halaman sumbernya (tetap merek dagang Google).

---

## Catatan jujur

- **Angka regulasi wajib dicek ulang ke sumber resmi saat episode diproduksi**, bukan diambil dari draf ini: tarif dan batas iuran BPJS Kesehatan/Ketenagakerjaan, tarif efektif PPh 21, UMR/UMK, dan hari libur nasional/cuti bersama. Episode A4 sebaiknya menyebut "contoh perhitungan" dan tahun aturannya.
- Rumus akuntansi (B1–B9) mengikuti praktik umum, bukan standar akuntansi lengkap. Untuk konten edukasi ini cukup, tetapi sebaiknya tidak disebut "siap audit".
- Uji A/B (F5) di spreadsheet hanya pengantar; batasnya (ukuran sampel, satu metrik) perlu diucapkan di episode.
- Nama fungsi dan perilaku Sheets ditulis dari pengetahuan, belum dicek satu per satu di Sheets asli. Cek saat menulis naskah per episode (terutama QUERY, NETWORKDAYS.INTL, dan fitur Timeline).
- Semua nama orang, perusahaan, dan angka fiktif.

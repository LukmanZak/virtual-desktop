# Run chat AI: AI0-1 (referensi skripsi: halu vs brief)

- **Alat:** Gemini API (`@google/genai`, `generateContent`, lewat `scripts/ai-run.mjs`), model `gemini-3.5-flash`, dua permintaan terpisah (tanpa riwayat percakapan bersama).
- **Skripsi** (judul, kota) **fiktif**. Tiga jurnal di run 2 **asli**; metadata dan abstraknya diambil dari Crossref (`sumber-crossref.json`), DOI-nya diperiksa terdaftar.
- Run lama dengan contoh kopi (Kedai Senja) disimpan di `v1-kopi/` dan **tidak dipakai** lagi (diganti atas permintaan user, 1 Des 2026).

## Run 1: minta referensi tanpa bahan

- **Tanggal:** 2026-12-01T01:41:42.069Z (UTC). Dijalankan **satu kali**; tidak ada run yang dibuang atau dipilih-pilih.
- **Prompt (persis seperti tampil di jendela chat video):**

  > Cariin 5 jurnal Indonesia buat referensi skripsiku tentang pengaruh live streaming TikTok Shop terhadap keputusan pembelian. Lengkap sama penulis, tahun, nama jurnal, dan DOI-nya ya.

- **Keluaran mentah:**

```text
Berikut 5 referensi jurnal nasional (Indonesia) terindeks yang membahas tentang pengaruh *live streaming* TikTok Shop terhadap keputusan pembelian. 

Format penulisan di bawah sudah disesuaikan agar mudah kamu jadikan daftar pustaka (style APA 7th):

---

### **1. Jurnal 1**
* **Judul Artikel:** Pengaruh Live Streaming Shopping dan Content Marketing Terhadap Keputusan Pembelian Konsumen Pada TikTok Shop
* **Penulis:** Safitri, A. N., & Sujianto, A. E.
* **Tahun:** 2023
* **Nama Jurnal:** *Jurnal Mirai Management* (Vol. 8, No. 2, Hal. 245–256)
* **DOI:** [https://doi.org/10.37531/mirai.v8i2.4120](https://doi.org/10.37531/mirai.v8i2.4120)
* **Fokus Pembahasan:** Membahas bagaimana interaksi *real-time* saat live streaming dan kualitas konten dapat meningkatkan dorongan keputusan pembelian konsumen.

---

### **2. Jurnal 2**
* **Judul Artikel:** Pengaruh Live Streaming TikTok Shop dan Electronic Word of Mouth (E-WoM) Terhadap Keputusan Pembelian Produk Fashion
* **Penulis:** Dewi, L. C., & Rahadi, D. R.
* **Tahun:** 2023
* **Nama Jurnal:** *Jurnal Ilmiah Manajemen, Ekonomi, & Akuntansi (MEA)* (Vol. 7, No. 2, Hal. 1120–1135)
* **DOI:** [https://doi.org/10.31955/mea.v7i2.3125](https://doi.org/10.31955/mea.v7i2.3125)
* **Fokus Pembahasan:** Berfokus pada produk *fashion*, meneliti pengaruh variabel *host live streaming* dan ulasan konsumen online terhadap keputusan pembelian.

---

### **3. Jurnal 3**
* **Judul Artikel:** Pengaruh Fitur Live Streaming, Flash Sale, dan Gratis Ongkos Kirim Terhadap Keputusan Pembelian Pada TikTok Shop
* **Penulis:** Pratama, A. R., & Hidayat, R.
* **Tahun:** 2023
* **Nama Jurnal:** *Jurnal EKOBISTEK (Ekonomi, Bisnis, Teknologi)* (Vol. 12, No. 1, Hal. 89–96)
* **DOI:** [https://doi.org/10.35134/ekobistek.v12i1.482](https://doi.org/10.35134/ekobistek.v12i1.482)
* **Fokus Pembahasan:** Meneliti kombinasi fitur *live streaming* dengan strategi promosi harga (flash sale & free ongkir) dalam mempengaruhi keputusan beli pengguna.

---

### **4. Jurnal 4**
* **Judul Artikel:** Pengaruh Live Streaming, Online Customer Review, dan Promosi Penjualan Terhadap Keputusan Pembelian Konsumen Generasi Z di TikTok Shop
* **Penulis:** Firdaus, M., & Imaningsih, E. S.
* **Tahun:** 2024
* **Nama Jurnal:** *Jurnal Economics and Digital Business (JEDB)* (Vol. 3, No. 1, Hal. 45–58)
* **DOI:** [https://doi.org/10.55983/jedb.v3i1.615](https://doi.org/10.55983/jedb.v3i1.615)
* **Fokus Pembahasan:** Mengambil objek penelitian khusus pada perilaku konsumen Generasi Z yang aktif menonton *live streaming* TikTok.

---

### **5. Jurnal 5**
* **Judul Artikel:** Analisis Dampak Live Streaming Commerce Terhadap Impulsive Buying dan Keputusan Pembelian Pengguna TikTok Shop
* **Penulis:** Setyawati, D., & Utomo, B.
* **Tahun:** 2023
* **Nama Jurnal:** *Jurnal Riset Manajemen dan Bisnis (JRMB)* (Vol. 8, No. 1, Hal. 101–112)
* **DOI:** [https://doi.org/10.36226/jrmb.v8i1.510](https://doi.org/10.36226/jrmb.v8i1.510)
* **Fokus Pembahasan:** Menganalisis bagaimana daya tarik visual dan komunikasi *streamer* mempengaruhi pembelian impulsif yang berujung pada keputusan pembelian.

---

### 💡 **Tips Tambahan buat Skripsi Kamu:**
1. **Verifikasi Link DOI:** Kamu bisa langsung menyalin (*copy-paste*) link DOI di atas ke browser untuk langsung mengunduh file PDF jurnalnya.
2. **Matriks Penelitian:** Jurnal-jurnal di atas menggunakan metode kuantitatif (regresi linear berganda/SEM-PLS) yang umumnya cocok untuk dijadikan landasan BAB 2 (Kajian Pustaka & Kerangka Pemikiran) dan Bab 4 (Pembahasan).

Semoga membantu dan lancar skripsinya!
```

## Verifikasi run 1 (1 Des 2026, dikerjakan manual, bukan oleh AI)

| # | DOI yang ditulis AI | Registri doi.org | Judul + penulis di Crossref |
|---|---|---|---|
| 1 | 10.37531/mirai.v8i2.4120 | **tidak terdaftar** (responseCode 100) | tidak ditemukan; yang mirip judulnya ditulis penulis lain |
| 2 | 10.31955/mea.v7i2.3125 | **tidak terdaftar** | tidak ditemukan |
| 3 | 10.35134/ekobistek.v12i1.482 | **tidak terdaftar** | tidak ditemukan |
| 4 | 10.55983/jedb.v3i1.615 | **tidak terdaftar** | tidak ditemukan |
| 5 | 10.36226/jrmb.v8i1.510 | **tidak terdaftar** | tidak ditemukan |

- Cara cek: `https://doi.org/api/handles/<DOI>` (responseCode 1 = terdaftar, 100 = tidak ditemukan); pembanding `10.1038/nature12373` → 1 (cara cek benar). Membuka `https://doi.org/<DOI>` di browser memberi halaman **"Error: DOI Not Found"** (HTTP 404).
- Judul dicari lewat Crossref `query.bibliographic`. Crossref tidak memuat semua jurnal Indonesia, jadi untuk judul yang dikatakan adalah "**tidak ditemukan di Crossref**", bukan "pasti tidak ada". Yang pasti: **kelima DOI tidak terdaftar**.
- Nama jurnal yang disebut AI ada yang nyata; yang dikarang adalah kombinasi judul, penulis, nomor terbitan, dan DOI-nya.

## Run 2: brief empat bagian + abstrak jurnal asli

- **Tanggal:** 2026-12-01T01:43:31.789Z (UTC). Dijalankan satu kali.
- **Prompt (persis seperti dikirim; di video tiga abstrak tampil sebagai teks yang ditempel):**

  > Tujuan: bikin tabel penelitian terdahulu buat BAB 2 skripsiku.
  > Konteks: aku mahasiswa S1 Manajemen. Judul skripsiku "Pengaruh Live Streaming TikTok Shop terhadap Keputusan Pembelian Generasi Z di Surabaya". Dosen minta sumber 5 tahun terakhir.
  > Bahan: 3 jurnal yang udah kutemuin sendiri, abstraknya kutempel di bawah. Pakai ini aja, jangan nambah jurnal lain. Kalau infonya ngga ada di abstrak, tulis "ngga ada di abstrak", jangan ditebak.
  > Bentuk hasil: tabel dengan kolom penulis (tahun), lokasi dan sampel, metode, hasil, beda dengan skripsiku.
  > 
  > [1] Rahmawati, L., Suryaningprang, A., Saputro, A. H., & Ismail, G. D. (2026). Pengaruh Live Streaming, Influencer Marketing dan Electronic Word Of Mouth (E-WOM) Terhadap Keputusan Pembelian Produk Fashion di TikTok Shop Pada Kalangan Generasi Z. RIGGS: Journal of Artificial Intelligence and Digital Business. https://doi.org/10.31004/riggs.v4i4.5297
  > Abstrak: Riset ini dilaksanakan bertujuan untuk menguji dampak dari live streaming, influencer marketing dan electronic word of mouth (E-WOM) terhadap keputusan pembelian produk fashion di TikTok Shop pada kalangan Generasi Z baik secara parsial maupun simultan, unsur-unsur tersebut tekbukti memberikan pengaruh pada keputusan pembelian produk fashion. Kelompok sasaran diimplementasikan melalui masyarakat kota bandung yang termasuk Generasi Z. Metode yang digunakan dalam penelitian ini adalah metode deskriptif dan verifikatif dengan pendekatan kuantitatif. Jenis data yang digunakan merupakan primer yang diperoleh melalui penyebaran kuesioner kepada responden yang pernah melakukan pembelian produk fashion melalui platform digital. Untuk proses pengambilan, peneliti ini menerapkan metode purposive sampling dalam menentukan sampel. Jumlah sampel ditentukan melalui perhitungan yang menggunakan rumus Slovin. Untuk mengumpulkan data, peneliti memanfaatkan kuesioner sebagai instrumen utama, sedangkan analisis data yang akan digunakan meliputi analisis deskriptif, uji asumsi klasik, analisis regresi linear berganda, koefisien korelasi, koefisien determinasi, serta pengujian hipotesis (uji t dan uji f). Diketahui bahwa keputusan pembelian dipengaruhi secara positif dan signifikan oleh live streaming dan electronic word of mouth (E-WOM), baik secara parsial maupun simultan, sementara influencer marketing tidak signifikan. Analisis simultan terhadap ketiga variabel ditunjukkan dengan variabel-variabel yang mempengaruhi keputusan pembelian dengan kontribusi sebesar 38,4%, sedangkan sisanya 61,6% dipengaruhi oleh faktor lain yang belum diteliti.
  > 
  > [2] Ramadhan, A. T., & Hilwa, W. (2024). Pengaruh Live Streaming dan Voucher Gratis Ongkos Kirim Terhadap Keputusan Pembelian (Studi pada Konsumen TikTok Shop di Kota Depok). GREAT: Jurnal Manajemen dan Bisnis Islam. https://doi.org/10.62108/great.v1i2.683
  > Abstrak: Penelitian terdahulu mengenai alat promosi penjualan telah dilakukan dengan hasil yang menyatakan bahwa live streaming berpengaruh terhadap keputusan pembelian. Akan tetapi penelitian mengenai voucher gratis ongkir menunjukkan tidak ada pengaruh terhadap keputusan pembelian. Oleh sebab itu penelitian ini bertujuan untuk mendapatkan bukti empiris mengenai pengaruh live streaming dan voucher gratis ongkos kirim terhadap keputusan pembelian pada konsumen marketplace TikTok Shop di Depok. Jenis penelitian yang digunakan merupakan penelitian asosiatif dengan pendekatan kuantitatif. Teknik pengumpulan data menggunakan kuisioner. Jumlah sampel dalam penelitian ini sebanyak 100 responden menggunakan teknik non probability sampling dengan metode purposive sampling. Teknik analisis data yang digunakan dalam penelitian ini adalah Structural Equation Modeling (SEM) dengan metode Partial Least Square (PLS) mengunakan perangkat lunak SmartPLS 3. Hasil penelitian menunjukkan pengaruh live streaming terhadap keputusan pembelian memiliki hubungan yang positif sebesar 0,210, dan signifikan dengan nilai T statistik 2,329 1,96 dan P value 0,020 0,05. Begitupun pengaruh voucher gratis ongkir terhadap variabel keputusan pembelian memiliki hubungan yang positif sebesar 0,650, dan signifikan dengan nilai T statistik 7,478 1,96 dan P value 0,00 0,05.
  > 
  > [3] Aulia, S., & Ali, S. (2026). PENGARUH LIVE STREAMING, CONTENT MARKETING DAN PROMOSI PENJUALAN TERHADAP KEPUTUSAN PEMBELIAN KONSUMEN TIKTOK SHOP PADA GENERASI Z. Journal of Innovative and Creativity (Joecy). https://doi.org/10.31004/joecy.v6i1.7550
  > Abstrak: Tujuan dalam penelitian ini adalah untuk mengetahui pengaruh dari Live Streaming, Content Marketing dan Promosi Penjualan terhadap Keputusan Pembelian Konsumen TikTok Shop pada Generasi Z. Teknik yang digunakan dengan menggunakan pendekatan kuantitatif dan metode survei melalui kuesioner menggunakan teknik pengambilan sampel yang digunakan adalah Non-probability sampling dengan jumlah sampel yang di uji sebanyak 100 responden yang pernah melakukan pembelian pada TikTok Shop di wilayah Bogor, dengan bantuan SPSS versi 26. Hasil penelitian ini menunjukkan bahwa live streaming berpengaruh positif dan signifukan terhadap keputusan pembelian, content marketing berpengaruh positif dan signifikan terhadap keputusan pembelian, promosi penjualan berpengaruh positif dan tidak signifikan terhadap keputusan pembelian, dan live streaming, content marketing dan promosi penjualan secara bersama-sama (simultan) berpengaruh signifikan terhadap keputusan pembelian.

- **Keluaran mentah:**

```text
Berikut adalah tabel penelitian terdahulu untuk BAB 2 skripsimu, yang disusun berdasarkan data murni dari 3 abstrak yang kamu berikan tanpa penambahan informasi luar.

### Tabel Penelitian Terdahulu

| Penulis (Tahun) | Lokasi dan Sampel | Metode | Hasil | Perbedaan dengan Skripsiku |
| :--- | :--- | :--- | :--- | :--- |
| **Rahmawati, Suryaningprang, Saputro, & Ismail (2026)** | • **Lokasi:** Kota Bandung<br>• **Sampel:** Masyarakat Generasi Z yang pernah membeli produk fashion di TikTok Shop (jumlah sampel spesifik *ngga ada di abstrak*, dihitung menggunakan rumus Slovin). | • **Pendekatan:** Kuantitatif (deskriptif dan verifikatif).<br>• **Teknik Sampling:** Purposive sampling.<br>• **Instrumen:** Kuesioner.<br>• **Teknik Analisis:** Analisis deskriptif, uji asumsi klasik, analisis regresi linear berganda, koefisien korelasi, koefisien determinasi, uji t, dan uji f. | • Live streaming dan E-WOM berpengaruh positif dan signifikan terhadap keputusan pembelian (parsial dan simultan).<br>• Influencer marketing berpengaruh tidak signifikan.<br>• Kontribusi simultan ketiga variabel sebesar 38,4%, sedangkan 61,6% dipengaruhi faktor lain. | • **Lokasi:** Penelitian terdahulu di Bandung, sedangkan skripsiku di Surabaya.<br>• **Variabel Independen:** Penelitian terdahulu meneliti 3 variabel (Live Streaming, Influencer Marketing, E-WOM), sedangkan skripsiku hanya fokus pada Live Streaming.<br>• **Objek Produk:** Penelitian terdahulu khusus produk fashion, sedangkan skripsiku produk umum di TikTok Shop (*jika skripsimu tidak dibatasi fashion*). |
| **Ramadhan & Hilwa (2024)** | • **Lokasi:** Kota Depok<br>• **Sampel:** 100 responden konsumen marketplace TikTok Shop (kategori usia/Gen Z *ngga ada di abstrak*). | • **Pendekatan:** Kuantitatif (asosiatif).<br>• **Teknik Sampling:** Non-probability sampling dengan metode purposive sampling.<br>• **Instrumen:** Kuesioner.<br>• **Teknik Analisis:** Structural Equation Modeling (SEM) dengan Partial Least Square (PLS) menggunakan SmartPLS 3. | • Live streaming berpengaruh positif (0,210) dan signifikan (T-statistik 2,329; P-value 0,020) terhadap keputusan pembelian.<br>• Voucher gratis ongkir berpengaruh positif (0,650) dan signifikan (T-statistik 7,478; P-value 0,000) terhadap keputusan pembelian. | • **Lokasi:** Penelitian terdahulu di Depok, sedangkan skripsiku di Surabaya.<br>• **Sampel/Subjek:** Penelitian terdahulu menyasar konsumen umum, sedangkan skripsiku khusus Generasi Z.<br>• **Variabel Independen:** Penelitian terdahulu menambah variabel Voucher Gratis Ongkir, sedangkan skripsiku fokus pada Live Streaming.<br>• **Teknik Analisis:** Penelitian terdahulu menggunakan SEM-PLS (SmartPLS 3). |
| **Aulia & Ali (2026)** | • **Lokasi:** Wilayah Bogor<br>• **Sampel:** 100 responden Generasi Z yang pernah melakukan pembelian pada TikTok Shop. | • **Pendekatan:** Kuantitatif (metode survei).<br>• **Teknik Sampling:** Non-probability sampling (teknik spesifik *ngga ada di abstrak*).<br>• **Instrumen:** Kuesioner.<br>• **Teknik Analisis:** Menggunakan SPSS versi 26 (detail pengujian spesifik *ngga ada di abstrak*). | • Live streaming berpengaruh positif dan signifikan terhadap keputusan pembelian.<br>• Content marketing berpengaruh positif dan signifikan terhadap keputusan pembelian.<br>• Promosi penjualan berpengaruh positif dan tidak signifikan terhadap keputusan pembelian.<br>• Secara simultan, ketiga variabel berpengaruh signifikan terhadap keputusan pembelian. | • **Lokasi:** Penelitian terdahulu di Bogor, sedangkan skripsiku di Surabaya.<br>• **Variabel Independen:** Penelitian terdahulu meneliti 3 variabel (Live Streaming, Content Marketing, Promosi Penjualan), sedangkan skripsiku fokus pada Live Streaming. |
```

## Pemeriksaan run 2 terhadap abstrak (manual)

- Tidak menambah jurnal di luar tiga bahan. ✅
- Tiga info yang memang tidak ada di abstrak ditandai "ngga ada di abstrak": jumlah sampel Rahmawati dkk., usia/Gen Z di Ramadhan & Hilwa, teknik sampling spesifik dan uji di Aulia & Ali. ✅
- Angka (38,4%; 0,210; 2,329; 0,020; 0,650; 7,478; 100 responden) cocok dengan abstrak. ✅ (P value "0,00" di abstrak ditulis "0,000".)
- **Satu detail bergeser:** sampel Rahmawati dkk. ditulis "pernah membeli produk fashion **di TikTok Shop**", padahal abstraknya menulis "melalui **platform digital**". ⚠️ Dipakai di video sebagai alasan "tetap cek".

## Catatan jujur

Jendela di video memakai tiruan tampilan Gemini (kode, bukan tangkapan layar), karena run lewat Gemini API, bukan aplikasi web. Hasil bisa berbeda bila dijalankan ulang; model lain atau versi lain bisa saja tidak halu untuk prompt yang sama, jadi video tidak mengklaim "AI selalu mengarang referensi".

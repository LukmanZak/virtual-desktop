# Cara Bikin Dashboard Penjualan Online dari Google Sheets

**Naskah YouTube · 16:9 (1920 × 1080) · ±8 menit 45 detik**

Contoh toko fiktif **Ruang Seduh**. Google Sheets menyimpan transaksi, Apps Script membaca datanya, dan deployment Web app memberi alamat untuk membuka dashboard. Semua angka di layar mengikuti data demo di bawah. Timestamp adalah perkiraan yang mencakup waktu untuk klik, membaca layar, dan melihat hasil.

## Narasi dan arahan visual

### 00:00–00:27 · Perlihatkan hasilnya dulu

**VO.** “Kalau setiap ada yang tanya omzet kamu masih buka spreadsheet dan filter satu-satu, coba lihat ini. Aku buka satu link, langsung kelihatan omzet, jumlah pesanan, dan grafik harian. Mau lihat Shopee aja? Tinggal pilih. Angkanya berubah bareng. Hari ini kita bikin dashboard ini dari satu Google Sheets, pakai Apps Script, sampai punya link yang bisa dibuka di browser.”

**Layar.** Chrome membuka dashboard di URL `/exec`. Tahan tampilan awal **Rp990.000 · 8 pesanan · 15 unit**. Buka dropdown kanal, pilih **Shopee**, lalu tahan hasil **Rp425.000 · 3 pesanan · 6 unit**. Pilih **Semua kanal** sebelum pindah ke Sheets. Kursor mengikuti aksi yang disebutkan.

### 00:27–01:25 · Siapkan tab Transaksi

**VO.** “Aku bikin spreadsheet baru dan kasih nama Penjualan Ruang Seduh. Di bawah, nama tabnya kita ganti jadi Transaksi. Mulai dari A satu, tempel data contoh ini. Ada tanggal, nomor pesanan, kanal, produk, jumlah barang, dan harga satuan. Di contoh ini satu baris mewakili satu pesanan dengan satu jenis produk. Coba lihat baris pertama. Dua Kopi Susu, masing-masing dua puluh lima ribu rupiah. Itu berarti lima puluh ribu rupiah masuk ke omzet hari itu. Harga di kolom F kita isi sebagai angka biasa, supaya nanti bisa dikalikan di skrip. Tanggal di kolom A harus terbaca sebagai tanggal. Aku pakai format tahun, bulan, tanggal supaya urutannya jelas.”

**Layar.** Perlihatkan spreadsheet kosong dengan grid, name box `A1`, formula bar, dan tab bawah. Ganti judul file dan nama tab. Tempel 9 baris TSV dari lampiran di `A1`. Jika hasil penempelan belum dikenali sebagai tanggal, masukkan ulang nilai tanggal sebagai tanggal Sheets sebelum melanjutkan. Atur format tanggal khusus `yyyy-mm-dd` melalui **Format → Number → Custom date and time**. Klik `E2` dan `F2` bergantian. Perlihatkan **2 × Rp25.000 = Rp50.000** sebagai teks pengajaran di luar grid.

### 01:25–02:09 · Buka Apps Script dan sambungkan spreadsheet

**VO.** “Sekarang buka Extensions, lalu Apps Script. Editor kebuka di tab baru. Di file Code dot G S, kita ganti kode bawaan dengan kode contoh ini. Ada satu bagian yang perlu kamu isi sendiri, yaitu ID spreadsheet. Balik sebentar ke tab Sheets. Di alamatnya, salin bagian setelah garis miring D sampai sebelum garis miring berikutnya. Itu ID file. Kita pakai ID ini supaya ketika dashboard dibuka lewat web app, skrip tetap tahu persis spreadsheet mana yang harus dibaca.”

**Layar.** Buka **Extensions → Apps Script** di Sheets. Tampilkan tab editor dengan panel **Files**, `Code.gs`, toolbar **Run**, daftar fungsi, dan **Deploy** di kanan atas. Ganti nama proyek menjadi `Dashboard Ruang Seduh`. Sorot ruas ID pada URL demo Sheets `/spreadsheets/d/…/edit`, lalu isi `SPREADSHEET_ID` di `Code.gs`.

### 02:09–03:43 · Baca dan ringkas transaksi

**VO.** “Ada dua fungsi utama. Yang pertama, doGet. Saat orang membuka link dashboard, fungsi ini menyajikan halaman HTML yang nanti kita beri nama Index. Yang kedua, getSales. Ini yang membuka spreadsheet lewat ID, mencari tab Transaksi, lalu membaca enam kolom mulai dari baris dua. Baris satu kita lewati karena itu judul kolom. Untuk setiap pesanan, kita ubah tanggalnya jadi teks dengan zona waktu spreadsheet. Lalu kita hitung omzet baris itu dari jumlah barang dikali harga satuan. Perhatikan hasil yang dikirim ke browser. Dashboard cukup menerima tanggal, kanal, jumlah barang, dan omzet. Nomor pesanan dan nama produk tetap ada di spreadsheet. Nanti halaman web yang menjumlahkan omzet dan menggambar grafik dari data ini. Kalau nama tabnya beda, kode memberi pesan supaya kita tahu apa yang perlu dicek.”

**Layar.** Tempel kode lengkap, lalu pindah sorotan secara berurutan ke `doGet`, `openById`, `getSheetByName`, `getRange`, `Utilities.formatDate`, dan `units * price`. Saat menyebut judul kolom, potong sebentar ke `A1:F2` di Sheets. Tampilkan angka contoh dari `E2` dan `F2` lagi saat menjelaskan perkalian. Beri jeda baca tiap blok.

### 03:43–05:35 · Buat halaman dashboard

**VO.** “Di sebelah Files, klik tambah, pilih HTML, lalu beri nama Index. Tempel bagian HTML ini. Bagian atasnya punya dropdown kanal dan tombol Muat ulang. Di bawah ada tiga kartu, yaitu Omzet, Pesanan, dan Unit terjual. Terakhir ada grafik omzet per hari. Setelah halaman terbuka, baris google dot script dot run memanggil getSales. Selama menunggu, layar menampilkan pesan membaca transaksi. Setelah datanya masuk, kita isi pilihan kanal dan gambar dashboard. Waktu kanal diganti, fungsi render menyaring baris yang sudah dimuat. Omzet didapat dari total nilai transaksi yang tersaring. Pesanan dari jumlah barisnya. Unit dari jumlah barangnya. Di grafik, setiap batang menjumlahkan omzet pada tanggal yang sama. Kalau ada transaksi baru di Sheets, tombol Muat ulang memanggil getSales lagi supaya perubahan ikut terbaca.”

**Layar.** Tunjukkan **Files → `+` → HTML** dan prompt nama `Index`. Tab editor menampilkan `Index.html` setelah dibuat. Tempel kode dari lampiran. Sorot markup kontrol, tiga kartu, `loadSales`, handler sukses/gagal, dan `render` sesuai VO. Selipkan close-up dashboard saat masing-masing bagian dijelaskan. Tampilkan grafik sebagai **batang horizontal** dengan tanggal di kiri dan angka rupiah di kanan, sesuai kode. Simpan kedua file sebelum deploy.

### 05:35–07:04 · Deploy sebagai Web app

**VO.** “Sekarang kita ubah proyek ini jadi web app. Di kanan atas klik Deploy, lalu New deployment. Klik ikon roda gigi di dekat Select type dan pilih Web app. Aku isi deskripsi ‘Dashboard penjualan versi satu’. Untuk demo ini, Execute as aku pilih Me, lalu aksesnya Only myself, karena kita tes dari akun yang sama. Kalau nanti dashboard dipakai tim, pilih cakupan akses yang memang sesuai untuk data penjualan timmu. Pilihan yang muncul bisa beda tergantung akun dan aturan Google Workspace. Klik Deploy. Kalau Google meminta otorisasi, klik Authorize access, pilih akun yang punya akses ke spreadsheet, lalu tinjau permintaan izinnya. Setelah deployment selesai, salin Web app URL yang berakhiran garis miring exec. Buka link itu di tab baru dengan akun demo. Nah, sekarang kita punya halaman dashboard yang bisa dibuka dari browser.”

**Layar.** Pertahankan urutan klik **Deploy → New deployment → Select type → Web app**. Tampilkan konfigurasi berlabel **Description**, **Execute as**, **Who has access**, lalu tombol **Deploy**. Jika otorisasi muncul, gunakan potongan dari akun demo dan samarkan alamat akun. Fokuskan hasil pada **Web app URL → Copy**, lalu tempel ke address bar Chrome. Tahan loading singkat dan hasil awal. Gunakan URL asli dari deployment uji ketika merekam.

### 07:04–08:14 · Buktikan link membaca data terbaru

**VO.** “Kita cek dulu. Semua kanal menunjukkan omzet sembilan ratus sembilan puluh ribu rupiah, delapan pesanan, dan lima belas unit. Pilih Shopee. Sekarang empat ratus dua puluh lima ribu rupiah dari tiga pesanan. Balik lagi ke Semua kanal. Sekarang aku tambahkan satu pesanan Tokopedia di spreadsheet. Satu Drip Bag, harganya enam puluh ribu rupiah. Balik ke link dashboard, klik Muat ulang, dan lihat. Omzet naik ke satu juta lima puluh ribu rupiah. Pesanannya jadi sembilan dan grafik tanggal tujuh Desember ikut naik. Kalau yang kamu ubah cuma transaksi di Sheets, cukup ambil ulang datanya. Kalau kamu mengubah kodenya, buka Manage deployments, edit deployment yang sama, pilih versi baru, lalu Deploy lagi.”

**Layar.** Jalankan demonstrasi dalam urutan VO. Tambah `ORD-1009` ke `A10:F10`. Setelah **Muat ulang**, tampilkan **Rp1.050.000 · 9 pesanan · 16 unit** dan batang `2026-12-07` berubah dari **Rp285.000** ke **Rp345.000**. Untuk perubahan kode, tunjukkan **Deploy → Manage deployments → Edit** (ikon pensil) lalu field **Version → New version** dan **Deploy**.

### 08:14–08:45 · Rangkuman

**VO.** “Jadi alurnya begini. Transaksi tetap kamu isi di Google Sheets. Apps Script membaca data dan menyajikan halaman. Setelah di-deploy, kamu buka ringkasannya lewat satu link. Kalau mau coba, duplikasikan struktur enam kolom tadi. Mulai pakai data contoh, cek apakah angkanya sama, lalu ganti dengan transaksi tokomu sendiri.”

**Layar.** Bergantian tampilkan baris baru di Sheets, `getSales` di editor, dan URL `/exec` dengan dashboard akhir. Akhiri di dashboard setelah refresh.

## Acuan layar untuk produksi

| Layar | Detail yang harus terbaca |
|---|---|
| Google Sheets | Judul file, menu **Extensions**, grid dengan huruf kolom dan nomor baris, formula bar, tab **Transaksi**. Ambil close-up dari akun demo dengan bahasa antarmuka Inggris. |
| Apps Script | Panel **Files** di kiri, editor bernomor baris, toolbar **Run**, tombol biru **Deploy** di kanan atas. Gunakan rekaman layar editor demo sebagai acuan, terutama dialog deploy, izin, dan hasil deployment. |
| Dashboard | Hasil HTML yang dipakai di bawah. Latar terang, aksen teal, kontrol kanal dan Muat ulang, tiga kartu angka, lalu grafik batang. Rekam hasil deployment demo agar isi layar cocok dengan kode dan data. |

## Data dummy dan hasil cek

Tempel blok TSV berikut ke `A1` di tab `Transaksi`. Kolom A berisi tanggal Sheets, E dan F berisi angka. Pada produksi, isi baris tambahan hanya saat adegan pengujian terakhir.

```tsv
Tanggal	ID Pesanan	Kanal	Produk	Qty	Harga Satuan
2026-12-01	ORD-1001	Shopee	Kopi Susu	2	25000
2026-12-01	ORD-1002	Tokopedia	Drip Bag	1	60000
2026-12-02	ORD-1003	Website	Cold Brew	3	30000
2026-12-03	ORD-1004	Shopee	Drip Bag	2	60000
2026-12-04	ORD-1005	Tokopedia	Kopi Susu	1	25000
2026-12-05	ORD-1006	Website	Paket Seduh Premium	2	180000
2026-12-07	ORD-1007	Shopee	Paket Seduh	2	127500
2026-12-07	ORD-1008	Tokopedia	Cold Brew	2	15000
```

```tsv
2026-12-07	ORD-1009	Tokopedia	Drip Bag	1	60000
```

| Kondisi | Omzet | Pesanan | Unit |
|---|---:|---:|---:|
| Semua kanal, awal | Rp990.000 | 8 | 15 |
| Shopee, awal | Rp425.000 | 3 | 6 |
| Semua kanal, setelah penambahan | Rp1.050.000 | 9 | 16 |

## Kode contoh untuk demo

### `Code.gs`

```javascript
const SPREADSHEET_ID = 'TEMPEL_ID_SPREADSHEET_DI_SINI';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Dashboard Penjualan | Ruang Seduh')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getSales() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName('Transaksi');
  if (!sheet) throw new Error('Tab Transaksi tidak ditemukan.');

  const rowCount = sheet.getLastRow() - 1;
  if (rowCount <= 0) return [];

  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const values = sheet.getRange(2, 1, rowCount, 6).getValues();
  return values.flatMap(([date, id, channel, , units, price], index) => {
    if ([date, id, channel, units, price].every(value => value === '')) return [];
    if (!(date instanceof Date) || !id || !String(channel).trim() ||
        !Number.isInteger(units) || units <= 0 || !Number.isFinite(price) || price < 0) {
      throw new Error('Periksa tanggal, ID, kanal, qty, dan harga pada baris ' + (index + 2) + '.');
    }
    return [{
      date: Utilities.formatDate(date, timeZone, 'yyyy-MM-dd'),
      channel: String(channel).trim(),
      units,
      revenue: units * price
    }];
  });
}
```

### `Index.html`

```html
<!doctype html>
<html lang="id">
<head>
  <base target="_top">
  <meta charset="utf-8">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #f2f6f6; color: #142723; font: 16px system-ui, sans-serif; }
    main { max-width: 1060px; margin: auto; padding: 32px 20px; }
    header, .controls { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 12px; }
    h1 { margin: 4px 0 0; font-size: clamp(26px, 4vw, 38px); }
    h2 { font-size: 20px; margin-top: 0; }
    label { display: grid; gap: 4px; }
    button, select { padding: 9px 12px; border-radius: 8px; border: 1px solid #b5cac4; background: #fff; font: inherit; }
    button { background: #126858; border-color: #126858; color: white; }
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 18px 0; }
    article, .chart { background: white; border: 1px solid #d9e5e1; border-radius: 14px; padding: 18px; }
    strong { display: block; margin-top: 6px; font-size: clamp(20px, 3vw, 30px); }
    .bar-row { display: grid; grid-template-columns: max-content 1fr max-content; align-items: center; gap: 10px; margin: 12px 0; font-size: 14px; }
    .track { background: #edf4f1; border-radius: 4px; overflow: hidden; }
    .fill { background: #218674; height: 14px; }
    #status { min-height: 1.4em; margin-bottom: 0; }
    @media (max-width: 500px) { .cards { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main>
    <header>
      <div>Ruang Seduh<h1>Dashboard Penjualan</h1></div>
      <div class="controls">
        <label>Kanal <select id="channel" disabled></select></label>
        <button id="reload" type="button">Muat ulang</button>
      </div>
    </header>
    <p id="status" role="status"></p>
    <section class="cards" aria-label="Ringkasan penjualan">
      <article>Omzet<strong id="revenue">—</strong></article>
      <article>Pesanan<strong id="orders">—</strong></article>
      <article>Unit terjual<strong id="units">—</strong></article>
    </section>
    <section class="chart"><h2>Omzet per hari</h2><div id="bars"></div></section>
  </main>
  <script>
    const channel = document.getElementById('channel');
    const reload = document.getElementById('reload');
    const status = document.getElementById('status');
    const bars = document.getElementById('bars');
    const rupiah = new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0
    });
    let sales = [];

    function render() {
      const selected = channel.value;
      const visible = sales.filter(row => !selected || row.channel === selected);
      const daily = new Map();
      let revenue = 0;
      let units = 0;
      for (const row of visible) {
        revenue += row.revenue;
        units += row.units;
        daily.set(row.date, (daily.get(row.date) || 0) + row.revenue);
      }
      document.getElementById('revenue').textContent = rupiah.format(revenue);
      document.getElementById('orders').textContent = visible.length;
      document.getElementById('units').textContent = units;
      bars.replaceChildren();
      if (!visible.length) {
        bars.textContent = 'Belum ada transaksi.';
        return;
      }
      const maxRevenue = Array.from(daily.values()).reduce((max, value) => Math.max(max, value), 1);
      for (const date of Array.from(daily.keys()).sort()) {
        const value = daily.get(date);
        const row = document.createElement('div');
        row.className = 'bar-row';
        const label = document.createElement('span');
        label.textContent = date;
        const track = document.createElement('div');
        track.className = 'track';
        track.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('div');
        fill.className = 'fill';
        fill.style.width = (100 * value / maxRevenue) + '%';
        track.append(fill);
        const amount = document.createElement('span');
        amount.textContent = rupiah.format(value);
        row.append(label, track, amount);
        bars.append(row);
      }
    }

    function loadSales() {
      const selected = channel.value;
      reload.disabled = true;
      channel.disabled = true;
      status.textContent = 'Membaca transaksi…';
      google.script.run.withSuccessHandler(rows => {
        sales = rows;
        const channels = Array.from(new Set(rows.map(row => row.channel))).sort();
        channel.replaceChildren(new Option('Semua kanal', ''));
        for (const name of channels) channel.add(new Option(name, name));
        channel.value = channels.includes(selected) ? selected : '';
        render();
        status.textContent = '';
        reload.disabled = false;
        channel.disabled = false;
      }).withFailureHandler(error => {
        status.textContent = 'Gagal membaca transaksi. ' + error.message;
        reload.disabled = false;
        channel.disabled = channel.options.length === 0;
      }).getSales();
    }

    channel.addEventListener('change', render);
    reload.addEventListener('click', loadSales);
    loadSales();
  </script>
</body>
</html>
```

## Referensi resmi

- Membuka Apps Script dari Sheets lewat Extensions serta batas penggunaan `getActiveSpreadsheet()` dari web app. [Container-bound Scripts](https://developers.google.com/apps-script/guides/bound)
- Menyajikan `Index.html` lewat `doGet` dan memanggil fungsi server dari halaman. [HTML Service](https://developers.google.com/apps-script/guides/html) · [Komunikasi dengan fungsi server](https://developers.google.com/apps-script/guides/html/communication)
- Deployment, identitas eksekusi, URL pengujian, dan pembaruan versi. [Web Apps](https://developers.google.com/apps-script/guides/web) · [Create and manage deployments](https://developers.google.com/apps-script/concepts/deployments)

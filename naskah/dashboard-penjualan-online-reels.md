# 560 Pesanan dari 4 Platform, Ceknya Lewat Satu Link

**Naskah Reels · 9:16 (1080 × 1920) · ±45–50 detik**

| Waktu | Narasi | Tampilan di layar |
|---|---|---|
| 00:00–00:08 | “Lima ratus enam puluh pesanan dalam seminggu. Ada dari Shopee, Tokopedia, TikTok Shop, dan website. Terus, berapa omzet semuanya?” | Buka di Google Sheets dengan transaksi memenuhi grid. Sorot nama kanal saat disebut. Lompat dari baris atas ke `A561` lewat kotak nama supaya skala datanya terlihat. |
| 00:08–00:16 | “Aku tinggal buka satu link. Omzetnya enam puluh tujuh juta delapan puluh lima ribu. Jumlah pesanan dan barang terjual juga langsung kelihatan.” | Buka URL `/exec` di Chrome. Tunjukkan **Semua kanal** dengan **Rp67.085.000**, **560 pesanan**, dan **1.112 unit**. Tahan angka cukup lama agar terbaca. |
| 00:16–00:25 | “Kalau yang ditanya cuma TikTok Shop? Pilih kanalnya. Langsung kelihatan, seratus delapan puluh tiga pesanan. Grafik omzet hariannya juga ikut berubah.” | Klik **Kanal → TikTok Shop** dalam satu pengambilan. Perlihatkan **Rp21.952.500**, **183 pesanan**, dan **364 unit**. Arahkan kamera ke grafik yang berubah bersama kartu. |
| 00:25–00:34 | “Mau cek Shopee? Tinggal ganti. Sekarang muncul seratus enam puluh lima pesanan. Aku bisa pindah kanal tanpa ngulang rekap di spreadsheet.” | Klik **Kanal → Shopee**. Tahan **Rp19.552.500**, **165 pesanan**, dan **327 unit**. Kembali ke **Semua kanal**. |
| 00:34–00:48 | “Cara bikinnya, kumpulin transaksi di Google Sheets, sambungkan ke Apps Script, terus deploy sebagai Web app. Besok ada order baru? Masukkan ke Sheets, klik Muat ulang, dan lanjut cek penjualan dari link yang sama.” | Potong singkat dari grid ke `getSales`, lalu **Deploy → New deployment → Web app**. Kembali ke dashboard. Klik **Muat ulang**, lalu tahan tampilan **Semua kanal**. |

## Arahan visual

- Gunakan struktur kolom, kode dashboard, dan alur deploy dari [versi Long](dashboard-penjualan-online-long.md). Reels memakai salinan spreadsheet demo tersendiri dengan data yang lebih banyak. Gunakan ID salinan ini di `Code.gs`.
- Ambil acuan dari grid Google Sheets, editor Apps Script, dan hasil web app demo. Pertahankan label antarmuka Google dalam bahasa Inggris. Untuk portrait, perbesar kolom **Kanal** dan nomor baris saat pembuka, lalu tampilkan dropdown dan kartu angka pada saat berpindah kanal.
- Tahan layar saat memilih TikTok Shop dan Shopee agar penonton bisa melihat sendiri perubahan angka setelah klik. Bagian kode dan deploy cukup berupa potongan singkat.

## Data dummy produksi

Jalankan fungsi ini sekali dari editor Apps Script yang terhubung ke **spreadsheet demo kosong**. Fungsi membuat tab `Transaksi` jika belum ada dan berhenti jika tab itu sudah berisi data. Tanggal mengikuti format yang dipakai versi Long.

```javascript
function buatDataDemoReels() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName('Transaksi') || spreadsheet.insertSheet('Transaksi');
  if (sheet.getLastRow() > 0) throw new Error('Gunakan tab Transaksi yang kosong.');

  const channels = ['Shopee', 'Tokopedia', 'TikTok Shop', 'Website'];
  const baseCounts = [24, 16, 26, 14];
  const products = [
    ['Kopi Susu', 25000],
    ['Cold Brew', 30000],
    ['Drip Bag', 60000],
    ['Paket Seduh', 127500]
  ];
  const rows = [['Tanggal', 'ID Pesanan', 'Kanal', 'Produk', 'Qty', 'Harga Satuan']];

  for (let day = 0; day < 7; day++) {
    const date = Utilities.parseDate('2026-12-0' + (day + 1), spreadsheet.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    for (let channelIndex = 0; channelIndex < channels.length; channelIndex++) {
      const count = baseCounts[channelIndex] + (day + channelIndex) % 5 - 2;
      for (let order = 0; order < count; order++) {
        const [product, price] = products[(order + day + channelIndex) % products.length];
        const quantity = 1 + (order + day * 2 + channelIndex) % 3;
        rows.push([date, 'ORD-' + (1000 + rows.length), channels[channelIndex], product, quantity, price]);
      }
    }
  }

  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(2, 1, rows.length - 1, 1).setNumberFormat('yyyy-mm-dd');
  sheet.setFrozenRows(1);
}
```

| Kanal | Omzet | Pesanan | Unit |
|---|---:|---:|---:|
| Semua kanal | Rp67.085.000 | 560 | 1.112 |
| Shopee | Rp19.552.500 | 165 | 327 |
| Tokopedia | Rp13.295.000 | 111 | 220 |
| TikTok Shop | Rp21.952.500 | 183 | 364 |
| Website | Rp12.285.000 | 101 | 201 |

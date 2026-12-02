# Naskah Reels B5 — Bulan ini habis berapa buat makan dan transport?

Status **sudah dirender** · B5 di [Path Belajar Google Sheets](path-belajar-sheets.md). Episode `BelanjaBulanan`, [MP4 vertikal](../out/belanjabulanan-9x16.mp4), 67,37 detik.

- **Format** 9:16, 1080 × 1920. Waktu di tabel adegan adalah perkiraan naskah. Video mengikuti durasi rekaman Achird.
- **Suara** Achird. Buka langsung di Google Sheets dengan rekap Desember. Kode B5 cukup di naskah.
- **Hasil di layar** Makan Rp105.000 dan Transport Rp40.000. Saat bulan diganti, kedua angka ikut berubah. Saat transaksi makan Rp25.000 ditambahkan, total Desember naik jadi Rp130.000.

## Adegan

| Waktu | Narasi | Visual |
|---|---|---|
| 00:00–00:08 | Bulan ini habis berapa buat makan sama transport? Di catatan ini, makan udah seratus lima ribu. Transport, empat puluh ribu. | Langsung di rekap Desember, `E1:F5`. Sorot Makan lalu Transport mengikuti narasi. |
| 00:08–00:17 | Padahal catatannya cuma tiga kolom. Tanggal, kategori, sama nominal. Mau lihat November? Tinggal ganti bulannya. | Geser ke `A1:C10`, sorot kepala tabel, lalu kembali ke rekap. Ubah pilihan ke November. Angka menjadi Rp77.000 dan Rp30.000. |
| 00:17–00:27 | Caranya pakai SUMIFS. Pilih dulu kolom nominal yang mau dijumlahin. Terus, ambil baris yang kategorinya sama dengan tulisan “Makan” ini. | Kembali ke Desember. Buka rumus di `F4`. Tampilkan kartu rumus bertahap. Sorot kolom Nominal, kolom Kategori, lalu sel `E4` dengan potongan kamera terpisah. |
| 00:27–00:43 | Nah, syarat tanggalnya ada dua. Mulai dari tanggal satu bulan yang dipilih, sampai sebelum tanggal satu bulan berikutnya. EDATE yang majuin tanggalnya satu bulan. | Di kartu rumus, nyalakan dua syarat tanggal secara bergantian. Tampilkan `1 Des 2026` sebagai batas masuk dan `1 Jan 2027` sebagai batas yang sudah di luar. |
| 00:43–00:52 | Tarik satu baris ke bawah buat Transport. Nama kategorinya ikut berubah. Bulannya tetap, karena selnya dikunci pakai tanda dolar. | Dari `F4`, tarik rumus ke `F5`. Sorot `E4 → E5` lalu `$F$1` pada kartu rumus. Perlihatkan total Transport. |
| 00:52–01:06 | Sekarang masukin satu transaksi makan, dua puluh lima ribu. Total makan naik jadi seratus tiga puluh ribu. Transport tetap empat puluh ribu. | Isi `A11:C11` dengan transaksi baru, lalu geser ke rekap. Sorot Makan Rp105.000 → Rp130.000. Pertahankan Transport Rp40.000 di bingkai. |
| 01:06–01:14 | Kalau kamu mulai catat pengeluaran hari ini, kategori pertama yang mau kamu cek apa? | Tahan hasil akhir. Judul layar singkat **Pengeluaran apa yang mau kamu cek?** |

Pelafalan **SUMIFS** = “sam-ifs”, **EDATE** = “i-deit”. Sisakan jeda saat kedua hasil berubah. Bidik tabel transaksi dan rekap secara bergantian supaya sel yang dibahas selalu terlihat utuh di portrait.

## Data demo

Satu tab bernama `Pengeluaran`. Data fiktif. Isi tanggal sebagai nilai tanggal dan nominal sebagai angka, lalu format kolom C dan subtotal F4:F5 sebagai rupiah. Saat hook, tabel rekap sudah jadi.

| Baris | A · Tanggal | B · Kategori | C · Nominal |
|---|---|---|---:|
| 2 | 1 Nov 2026 | Makan | 32000 |
| 3 | 12 Nov 2026 | Transport | 18000 |
| 4 | 23 Nov 2026 | Transport | 12000 |
| 5 | 30 Nov 2026 | Makan | 45000 |
| 6 | 1 Des 2026 | Makan | 28000 |
| 7 | 1 Des 2026 | Transport | 16000 |
| 8 | 1 Des 2026 | Makan | 45000 |
| 9 | 2 Des 2026 | Transport | 24000 |
| 10 | 2 Des 2026 | Makan | 32000 |
| 11 · saat pembuktian | 2 Des 2026 | Makan | 25000 |

`E1` berisi **Bulan**. `F1` menyimpan tanggal satu sebagai nilai tanggal, dengan dua pilihan **November 2026** dan **Desember 2026**. Tampilkan bulan dan tahun saja. `E3:F3` berisi **Kategori** dan **Total**. `E4` berisi **Makan**, `E5` berisi **Transport**.

Masukkan rumus ini di `F4`, lalu salin ke `F5`.

```gs
=SUMIFS($C$2:$C$100;
  $B$2:$B$100; E4;
  $A$2:$A$100; ">="&$F$1;
  $A$2:$A$100; "<"&EDATE($F$1; 1))
```

| Kondisi | Makan | Transport |
|---|---:|---:|
| Desember di awal | Rp105.000 | Rp40.000 |
| Ganti pilihan ke November | Rp77.000 | Rp30.000 |
| Kembali ke Desember dan tambah transaksi | Rp130.000 | Rp40.000 |

Rujukan resmi Google Sheets untuk [SUMIFS](https://support.google.com/docs/answer/3238496?hl=id) dan [EDATE](https://support.google.com/docs/answer/3092974?hl=id).

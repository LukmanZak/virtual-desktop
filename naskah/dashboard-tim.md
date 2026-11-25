# Naskah Reels: "Dashboard untuk tim konten yang elegan, rapi, dan berguna"

Status: **draf 1 untuk direview** (25 Nov 2026). Belum ada produksi (belum ada TTS, kode episode, atau render). Menggantikan naskah "Kenapa perlu merapikan data?" (disimpan di `arsip/rapikan-data.md`).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | ±1:14 (164 kata; 63–82 dtk pada 2,0–2,6 kata/dtk, tengah ±74 dtk) |
| Suara | **Achird**, bahasa Indonesia (lihat catatan suara) |
| Tim dan rapat | **Tim Konten**, rapat evaluasi mingguan: "konten mana yang jalan, mana yang diulang?" |
| Aplikasi di layar | Chrome + Google Sheets saja. Tidak perlu app baru, hanya kemampuan Sheets tambahan (lihat "Kebutuhan produksi") |
| Struktur | Hook → Tunda → Langkah 1–2 → Rehook → Langkah 3–5 → Jawaban → CTA |

**Ide besar:** dashboard yang baik bukan yang paling ramai, tapi yang membuat rapat selesai dengan satu keputusan. Lima langkah yang bisa **didemokan langsung** di layar: (1) pisahkan data dari tampilan, (2) angka terpenting di atas dan selalu ada pembandingnya, (3) hanya dua grafik, (4) hemat warna dan tampilkan lima postingan teratas, (5) dropdown, rapikan tampilan, dan jadikan data sebagai tabel. Data dan nama merek di layar fiktif.

## Dashboard yang dibangun (sketsa, untuk direview)

```
┌ DASHBOARD KONTEN · Kopi Senja ───────────────────────────────┐
│ Minggu [ 12 ▾ ]    Format [ Semua ▾ ]                         │
│                                                               │
│ ┌ JANGKAUAN ───┐ ┌ INTERAKSI ───┐ ┌ TINGKAT INTERAKSI ┐       │
│ │ 48,2 rb      │ │ 3,9 rb       │ │ 8,1%              │       │
│ │ ▲ 12%        │ │ ▲ 5%         │ │ ▼ 0,6 poin        │       │
│ └──────────────┘ └──────────────┘ └───────────────────┘       │
│                                                               │
│ Tren jangkauan, 8 minggu        Interaksi per format          │
│ (garis, satu warna utama)       (batang: Reels/Carousel/…)    │
│                                                               │
│ 5 postingan teratas minggu ini                                │
│ 1. Reels  Cara seduh V60 ........ 1.240                       │
│ 2. Carousel  5 kesalahan ......... 980    ...                 │
└───────────────────────────────────────────────────────────────┘
Tab: Dashboard | Data   (Data: satu baris = satu postingan)
```

Definisi yang dipakai (definisi dashboard ini, bukan definisi resmi platform): *Interaksi* = suka + komentar + simpan + bagikan; *Tingkat interaksi* = Interaksi ÷ Jangkauan. Semua dihitung dari satu tab Data, jadi tidak perlu tab kedua.

## Adegan

Waktu perkiraan (2,3 kata/dtk + jeda kecil). Angka di layar adalah contoh fiktif. Teks layar memakai gaya chip/judul yang sama dengan episode Rapor.

| # | Waktu | Tahap | Suara (VO) | Teks layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:06 | HOOK | Timmu posting setiap hari. Tapi ada yang tahu, konten mana yang benar-benar jalan? | **KONTEN MANA YANG BENAR-BENAR JALAN?** (judul besar) | Sheets "Data Konten": tabel panjang berisi puluhan postingan, tanpa ringkasan. Kamera dekat ke tabel yang tak berujung; kursor menggulir. |
| 2 | 0:06–0:13 | TUNDA | Jawabannya cukup di satu halaman. Bukan sepuluh tab, bukan tiga puluh grafik. Satu halaman, lima langkah. | **1 HALAMAN · 5 LANGKAH** | Tab berderet dan grafik berantakan dihapus satu per satu; tersisa dua tab (Dashboard, Data). Lima titik ①–⑤ muncul di atas layar. |
| 3 | 0:13–0:23 | LANGKAH 1 | Satu: pisahkan data dari tampilan. Di tab Data, satu baris untuk satu postingan. Dashboard hanya membaca, dan tidak ada yang diketik di sana. | chip **1/5 Pisahkan data dan tampilan** | Tab Data: kolom Tanggal, Minggu, Format, Judul, Jangkauan, Interaksi. Pindah ke tab Dashboard: sel angka berisi rumus (`SUMIFS`) yang membaca tab Data; sel dashboard terkunci tampilan polos. |
| 4 | 0:23–0:32 | LANGKAH 2 | Dua: angka terpenting di atas, selalu dengan pembanding. Jangkauan, interaksi, dan tingkat interaksi, plus naik atau turun dari minggu lalu. | chip **2/5 Angka penting + pembanding** | Tiga kartu angka di baris atas. Zoom ke kartu Jangkauan: angka besar, di bawahnya ▲ 12% hijau (dibanding minggu lalu); kartu tingkat interaksi ▼ merah. |
| 5 | 0:32–0:34 | REHOOK | Soal grafik, cukup dua. | **GRAFIK? CUKUP DUA.** (judul, goyang kamera ringan) | Potongan cepat ke area grafik yang masih kosong. |
| 6 | 0:34–0:43 | LANGKAH 3 | Tiga: satu grafik garis untuk tren jangkauan, satu grafik batang untuk interaksi per format. Setiap grafik harus menjawab satu pertanyaan. | chip **3/5 Dua grafik saja** | Grafik garis (8 minggu) tumbuh dari kiri ke kanan; di sebelahnya grafik batang per format (Reels paling tinggi). Judul grafik berbentuk pertanyaan ("Jangkauan naik atau turun?"). |
| 7 | 0:43–0:54 | LANGKAH 4 | Empat: hemat warna. Satu warna utama, hijau dan merah hanya untuk naik dan turun. Lalu lima postingan teratas, supaya tim tahu mana yang diulang. | chip **4/5 Hemat warna + Top 5** | Warna-warni awal diganti satu warna utama; hanya ▲▼ yang hijau/merah. Daftar "5 postingan teratas" muncul dengan peringkat; baris juara disorot. |
| 8 | 0:54–1:02 | LANGKAH 5 | Lima: dropdown untuk pilih minggu dan format, garis kisi dihilangkan, data dijadikan tabel supaya data baru otomatis ikut. | chip **5/5 Dropdown + rapikan** | Klik dropdown Minggu: 12 → 11, kartu dan grafik berubah. Menu View → Show → Gridlines dimatikan, halaman jadi bersih. Di tab Data: Format → Convert to table. |
| 9 | 1:02–1:09 | JAWABAN | Dashboard yang bagus bukan yang paling ramai. Tapi yang membuat rapat selesai dengan satu keputusan. | **BUKAN YANG PALING RAMAI. YANG BIKIN KEPUTUSAN.** | Kamera lebar: dashboard utuh, bersih, tiga kartu, dua grafik, satu daftar. Kursor menunjuk postingan peringkat 1. |
| 10 | 1:09–1:14 | CTA | Mau dashboard ini terkirim otomatis tiap Senin? Follow, itu seri berikutnya. | **Follow** · sub: Dashboard terkirim tiap Senin (Sheets + Apps Script) | Dashboard rapi; menu "Kirim" tampak di bar menu (pengantar episode berikutnya). |

Jika melewati ±1:20 setelah TTS: buang adegan 5 (Rehook) lebih dulu, lalu ringkas adegan 3. Jika terlalu pendek: tambahkan satu kalimat contoh pertanyaan rapat di adegan 9.

## Cek fakta

Fitur Sheets di bawah dicek ke halaman bantuan resmi Google (25 Nov 2026) lewat pencarian; tidak diuji di akun Anda. Prinsip desain adalah **pendapat**, bukan fakta.

| Klaim di naskah | Status | Catatan |
|---|---|---|
| Ada grafik kartu skor (scorecard) dengan nilai pembanding (*baseline*) | ✅ | Insert → Chart → Other → Scorecard; [sumber](https://support.google.com/docs/answer/9245873). Naskah memakai istilah "kartu angka". |
| Angka kartu dihitung dengan `SUMIFS` | ✅ | [Dokumentasi SUMIFS](https://support.google.com/docs/answer/3238496). Kartu skor atau sel berformat bisa memakainya. |
| Dropdown memilih minggu dan format | ✅ | Data → Data validation → Dropdown from a range; [sumber](https://support.google.com/docs/answer/186103). |
| **Slicer tidak dipakai** karena tidak menyaring rumus | ✅ | Slicer hanya menyaring grafik dan pivot, bukan rumus ([sumber](https://support.google.com/docs/answer/9245556)). Karena kartu angka memakai rumus, filter dilakukan lewat **dropdown**, bukan slicer. |
| Lima postingan teratas dengan `SORTN` (atau `QUERY`) | ✅ | `SORTN` mengembalikan n baris pertama setelah diurutkan ([sumber](https://support.google.com/docs/answer/7354624)). Sintaks `QUERY ... LIMIT` ditulis dari pengetahuan: uji sebelum dipakai. |
| Hijau/merah untuk naik/turun lewat pemformatan bersyarat | ✅ | Format → Conditional formatting; [sumber](https://support.google.com/docs/answer/78413). |
| Garis kisi bisa dimatikan lewat View → Show → Gridlines | ✅ | Berlaku **per tab**, bukan per rentang ([utas komunitas Google](https://support.google.com/docs/thread/477113495/how-do-i-get-rid-of-the-grid-lines)). Dimatikan di tab Dashboard saja. |
| Data dijadikan tabel (Format → Convert to table); rumus bisa memakai nama tabel | ✅ | [Sumber](https://support.google.com/docs/answer/14239833). |
| "Supaya data baru otomatis ikut" | 🟡 | Dokumentasi yang saya temukan tidak menyebut tegas bahwa referensi tabel selalu memanjang saat baris baru ditambahkan. Uji dengan menambah baris; bila ragu, ganti kalimat menjadi "pakai rentang satu kolom penuh". |
| Filter "semua format" lewat kriteria `"*"` pada `SUMIFS` | 🟡 | Teknik umum (wildcard pada kriteria teks); belum saya cek ke dokumentasi. Uji di Sheets sebelum direkam. |
| Data insight bisa dimasukkan ke tab Data | 🟡 | Saya **tidak** menemukan jalur ekspor CSV insight organik Instagram yang terkonfirmasi (hanya ekspor dari Ads Manager, Commerce Manager, Brand Collabs Manager, atau lewat API). Naskah tidak menyebut sumber data; layar menampilkan data fiktif. Jika ingin menyebutnya, putuskan jalurnya dulu. |
| Satu halaman, satu pertanyaan; hemat warna; maksimal dua grafik | Pendapat | Prinsip desain yang saya anjurkan, bukan aturan Google. |
| Interaksi = suka + komentar + simpan + bagikan | Definisi | Definisi dashboard ini, ditulis jelas di layar. |

## Kebutuhan produksi (bila naskah disetujui)

- **Rumus** (mesin rumus saat ini: SUM, AVERAGE, COUNT, MAX, MIN, ROUND, ABS, RANK, IF, IFS): tambah `SUMIFS`, `COUNTIFS`, `FILTER`/`SORTN` (lima teratas), pembagian dan selisih persen untuk ▲▼.
- **Tampilan Sheets baru**: grafik garis, grafik batang, dan kartu angka; chip dropdown (validasi data); warna bersyarat ▲▼; garis kisi dimatikan per tab; tab Dashboard dan Data; menu View → Show → Gridlines dan Format → Convert to table sebagai adegan. Grafik adalah bagian paling berat.
- **Portrait**: halaman dashboard dirancang sempit (tiap bagian ≤ ±600 px dunia) atau ditumpuk vertikal agar zoom portrait memperlihatkan satu bagian utuh per adegan.
- **Satu sumber data** `src/episodes/dashboard/data.ts` (puluhan postingan fiktif, 8–12 minggu) untuk video dan uji, seperti episode Rapor; angka contoh dibuat sederhana.
- Perkiraan setelah naskah disetujui: tambahan Sheets (grafik paling lama) + episode + uji + gambar diam portrait diperiksa + render dua format.

## Catatan suara (Achird)

- Achird sudah dipakai untuk iklan Untouch Recipe, tetapi **berbahasa Inggris**. Untuk bahasa Indonesia belum pernah saya uji. Sebelum membuat semua adegan, uji dua kalimat lewat Gemini Live dan dengarkan logat serta tempo. Suara lain yang sudah dipakai untuk Indonesia: Kore (My Labs) dan Sulafat (Ciri miskin).
- Kata yang rawan salah baca: **dropdown**, **tab**, **tren**, **Follow**, **Senin**. Bila salah, tulis fonetik di naskah TTS saja (tulisan layar tetap asli).
- Tempo: perkiraan memakai 2,0–2,6 kata/dtk; waktu sebenarnya baru diketahui setelah suara dibuat, lalu adegan disesuaikan.

## Caption Instagram (draf)

Timmu posting terus, tapi mana yang benar-benar jalan? Dashboard konten yang rapi cukup satu halaman: angka penting + pembanding, dua grafik, lima postingan teratas, dan dropdown untuk menggali. Lima langkahnya ada di video ini. Data di video fiktif. Follow untuk seri berikutnya: dashboard terkirim otomatis tiap Senin.
#googlesheets #dashboard #timkonten #appsscript #spreadsheet

## Alternatif hook (pilih satu bila hook di atas kurang kuat)

- "Rapat konten selalu dibuka dengan pertanyaan yang sama: yang kemarin, jalan atau tidak?"
- "Tiga puluh grafik, nol keputusan. Kita rapikan jadi satu halaman."

## Yang perlu Anda putuskan saat review

1. **Tiga kartu** (jangkauan, interaksi, tingkat interaksi) sudah pas, atau mau diganti metrik lain yang dipakai tim Anda (mis. simpan atau bagikan terpisah)?
2. **Lima langkah** sudah pas, atau mau dipangkas jadi empat (gabung langkah 5 ke langkah 4) supaya durasi turun ke ±1:05?
3. **Sumber data**: layar memakai data fiktif tanpa menyebut asal. Mau menyebut jalur nyatanya (ekspor atau tempel dari laporan), atau biarkan netral?
4. **CTA** menjanjikan episode berikutnya "dashboard terkirim otomatis tiap Senin" (Apps Script). Sesuai rencana seri Anda?
5. **Nama merek fiktif** "Kopi Senja" dan contoh judul postingan sudah cocok, atau mau konteks lain (mis. komunitas, brand fashion)?

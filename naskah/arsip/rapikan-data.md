# Naskah Reels: "Kenapa perlu merapikan data?"

Status: **draf 1 untuk direview** (25 Nov 2026). Belum ada produksi (belum ada TTS, kode episode, atau render).

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | ±1:10 (159 kata; 61–80 dtk pada 2,0–2,6 kata/dtk, tengah ±69 dtk) |
| Suara | **Achird**, bahasa Indonesia (lihat catatan suara) |
| Aplikasi di layar | Chrome + Google Sheets saja. Tidak perlu app baru, hanya tambahan kemampuan Sheets (lihat "Kebutuhan produksi") |
| Struktur | Hook → Tunda → 2 jebakan → Rehook → 2 jebakan → Jawaban → CTA |

**Ide besar:** rumus yang benar pun memberi jawaban salah kalau datanya berantakan. Empat jebakan yang paling sering terjadi dan bisa **diperlihatkan langsung** di spreadsheet: angka yang sebenarnya teks, spasi tersembunyi, penulisan beda-beda, sel digabung. Setiap jebakan: tampilkan masalahnya, hasil salahnya, lalu obatnya dalam satu kalimat. Tanpa angka statistik (tidak ada klaim yang butuh sumber).

## Adegan

Waktu perkiraan (2,3 kata/dtk + jeda kecil). Teks layar memakai gaya chip/judul yang sama dengan episode Rapor.

| # | Waktu | Tahap | Suara (VO) | Teks layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:04 | HOOK | Rumusnya benar. Angkanya ada. Tapi hasilnya nol. Kok bisa? | **TOTALNYA NOL?!** (judul besar) | Sheets "Penjualan Mei": B2:B6 berisi lima angka, B7 `=SUM(B2:B6)` menampilkan **0**. Kamera dekat di B1:B7, kursor klik B7. |
| 2 | 0:04–0:11 | TUNDA | Masalahnya bukan di rumus. Masalahnya ada di datanya. Dan ini baru satu dari empat jebakan data berantakan. | **BUKAN RUMUSNYA. DATANYA.** lalu chip **4 jebakan data berantakan** | Kamera mundur ke seluruh tabel; empat kepala kolom ditandai ①–④ satu per satu. |
| 3 | 0:11–0:21 | JEBAKAN 1 | Pertama: angka yang sebenarnya tulisan. Kelihatannya angka, tapi bagi Sheets itu teks, jadi SUM melewatinya. Cirinya, rata kiri. Obatnya, jadikan angka sungguhan. | chip **1/4 Angka = teks** | B2:B6 rata kiri (teks). Sorot perataan kiri, lalu kolom diubah menjadi angka: rata kanan, B7 berubah dari 0 menjadi total. |
| 4 | 0:21–0:30 | JEBAKAN 2 | Kedua: spasi yang tidak kelihatan. Budi, dan Budi plus satu spasi, dianggap dua orang berbeda, lalu pencarianmu gagal. Obatnya, rumus TRIM. | chip **2/4 Spasi tersembunyi** | Kolom Nama: "Budi" dan "Budi" dengan titik kecil di ujung (penanda spasi). Pencarian menghasilkan `#N/A`; kolom bantu `=TRIM(A2)` membuat pencarian berhasil. |
| 5 | 0:30–0:33 | REHOOK | Yang ketiga ini paling sering terjadi. | **YANG KETIGA PALING SERING** (judul, goyang kamera ringan) | Potongan cepat ke kolom Kota. |
| 6 | 0:33–0:45 | JEBAKAN 3 | Ketiga: satu hal, ditulis tiga cara. Jakarta, J K T, dan D K I Jakarta. Rekap per kota langsung pecah tiga. Obatnya, dropdown. Supaya orang memilih, bukan mengetik. | chip **3/4 Ejaan beda-beda** | Kolom Kota berisi "Jakarta", "jkt", "DKI Jakarta"; rekap kecil di sampingnya menampilkan **tiga baris**. Lalu validasi data: sel berubah menjadi chip dropdown, rekap menyatu jadi **satu baris**. |
| 7 | 0:45–0:53 | JEBAKAN 4 | Keempat: sel yang digabung. Rapi di mata, tapi urut dan filter jadi rewel. Cukup satu baris untuk satu data. | chip **4/4 Sel digabung** | Judul tabel dan grup baris dalam sel gabungan; coba urutkan lewat menu Data, hasilnya tidak mau/acak. Gabungan dilepas, satu baris satu data, urut berhasil. |
| 8 | 0:53–1:03 | JAWABAN | Jadi, kenapa data perlu dirapikan? Karena rumus hanya menghitung apa yang dibacanya. Data berantakan memberi jawaban salah, dan sering tanpa pesan error. | **RUMUS HANYA MENGHITUNG APA YANG DIBACANYA** | Kamera lebar ke seluruh tabel yang sudah rapi, tanda centang hijau di tiap kolom. |
| 9 | 1:03–1:09 | CTA | Mau merapikan semuanya otomatis dengan satu klik? Follow untuk tutorial Sheets dan Apps Script berikutnya. | **Follow** · sub: Rapikan data otomatis (Sheets + Apps Script) | Layar tabel rapi, menu "Rapikan" tampak di bar menu (pengantar episode berikutnya). |

Jika melewati 1:10 setelah TTS: buang adegan 5 (Rehook) lebih dulu, lalu jebakan 4. Jika terlalu pendek: tambahkan satu kalimat contoh angka di adegan 3.

## Cek fakta

Semua klaim di bawah adalah perilaku umum spreadsheet dari pengetahuan, **belum saya uji di akun Google/Excel Anda**. Cek cepat 2–3 yang bertanda 🟡 sebelum merekam.

| Klaim di naskah | Status | Catatan |
|---|---|---|
| SUM mengabaikan nilai teks, sehingga kolom yang semuanya teks menghasilkan 0 tanpa error | ✅ | Perilaku standar SUM di Sheets dan Excel. |
| Angka-teks tampil rata kiri | 🟡 | Rata kiri adalah bawaan untuk teks; bila sel sengaja diatur rata tertentu, ciri ini hilang. Di video, sel tidak diatur manual. |
| "Budi" dan "Budi " (spasi di akhir) dianggap berbeda oleh pencarian (VLOOKUP/XLOOKUP, COUNTIF, pivot) | ✅ | Pencocokan teks membedakan spasi. |
| TRIM menghapus spasi di awal/akhir dan merapatkan spasi ganda | ✅ | Sama di Sheets dan Excel. |
| Variasi penulisan memecah rekap per kota | ✅ | Konsekuensi logis dari pencocokan teks persis. |
| Dropdown (validasi data) mencegah variasi ketikan | ✅ | Data → Data validation → Dropdown di Sheets. |
| Sel gabungan membuat urut dan filter "rewel" | 🟡 | Sengaja ditulis longgar ("rewel", bukan "mustahil"). Perilaku persisnya berbeda antara Sheets dan Excel; uji urutkan rentang yang memuat sel gabungan sebelum memperlihatkannya di layar. |
| Data berantakan "sering tanpa pesan error" | ✅ | SUM = 0 tidak memberi error; pencarian gagal memberi `#N/A`, makanya kata "sering", bukan "selalu". |

## Kebutuhan produksi (bila naskah disetujui)

- **Rumus** (mesin rumus saat ini hanya SUM, AVERAGE, COUNT, MAX, MIN, ROUND, ABS, RANK, IF, IFS): tambah `TRIM`, `VLOOKUP`/`XLOOKUP`, `COUNTIF`, dan penanda spasi di akhir teks. Fungsi `SUM` sudah mengabaikan teks, jadi adegan 1 dan 3 bisa memakai mesin yang ada.
- **Tampilan Sheets baru**: sel gabungan, chip dropdown validasi data, titik penanda spasi, segitiga galat kecil, dan rekap kecil di samping tabel. Semuanya tambahan di app Sheets yang ada, bukan app baru.
- **Satu sumber data** `src/episodes/rapikan/data.ts` untuk video dan uji, seperti episode Rapor. Angka contoh sengaja dibuat bulat dan sederhana supaya mudah dibaca di portrait.
- Perkiraan setelah naskah disetujui: episode + penambahan Sheets + uji + render dua format, mengikuti pola episode Rapor (gambar diam portrait diperiksa sebelum render).

## Catatan suara (Achird)

- Achird sudah dipakai untuk iklan Untouch Recipe, tetapi **berbahasa Inggris**. Untuk bahasa Indonesia belum pernah saya uji. Sebelum membuat semua adegan, saya sarankan satu uji dua kalimat lewat Gemini Live dan dengarkan logat serta tempo. Dua suara lain yang sudah dipakai untuk Indonesia: Kore (My Labs) dan Sulafat (Ciri miskin).
- Kata yang rawan salah baca: **SUM**, **TRIM**, **Sheets**, **N/A**, **J K T** dan **D K I** (dieja per huruf). Bila salah, tulis fonetik di naskah TTS saja (tulisan layar tetap asli).
- Tempo bicara: perkiraan di atas memakai 2,0–2,6 kata/dtk. Waktu sebenarnya baru diketahui setelah suara dibuat; naskah adegan lalu disesuaikan.

## Caption Instagram (draf)

4 jebakan data berantakan di Google Sheets: angka yang sebenarnya teks, spasi tersembunyi, penulisan beda-beda, dan sel digabung. Rumusnya benar, tapi hasilnya salah? Cek datanya dulu. Simpan buat dicek sebelum bikin rekap. Follow untuk tutorial Sheets + Apps Script berikutnya.
#googlesheets #appsscript #spreadsheet #excel #tipsexcel

## Alternatif hook (pilih satu bila hook di atas kurang kuat)

- "Totalnya nol. Padahal ada lima angka di situ." (lebih konkret, tidak bertanya)
- "Ada spasi yang tidak kelihatan, dan itu bisa membuat rumusmu gagal." (mengarah ke jebakan 2; tidak ada hiperbola)

## Yang perlu Anda putuskan saat review

1. Empat jebakan atau cukup tiga (buang "sel digabung" supaya ±1:00 dan menghindari klaim yang belum diuji)?
2. Nada: naskah memakai "kamu" dan menyalahkan data, bukan pembaca. Cukup ramah, atau mau lebih santai/lugas?
3. Apakah CTA menjanjikan "tutorial rapikan otomatis" sudah sesuai rencana seri Anda? Naskah ini menjanjikan episode berikutnya.
4. Contoh data (Penjualan Mei, nama, kota) sudah relevan untuk audiens Anda, atau mau contoh lain (mis. data siswa seperti episode Rapor)?

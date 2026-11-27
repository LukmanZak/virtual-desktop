# Naskah Reels L1-5: "Satu rumus pengganti filter, sort, dan rekap"

Status: **disetujui user, diproduksi** (27 Nov 2026). Episode `Query` (`src/episodes/query/`), portrait saja, suara Achird (12 potongan suara, kecocokan transkrip 93–100%), video **±1:47** (106,7 dtk: narasi 88,7 dtk + meme 10,1 dtk + jeda visual), tanpa musik. Keputusan review memakai bawaan draf ke-2 (bos di hook, rehook error, tanggal ditulis tetap, pertanyaan menu, CTA ke L1-6).

**Beda dari rencana adegan di bawah:**
- Durasi ±1:47, bukan ±1:32: Achird membaca 167 kata dalam 88,7 dtk (±1,9 kata/dtk, lebih lambat dari L1-4). Bila perlu dipendekkan, pakai urutan pangkas di bawah tabel adegan.
- Meme M1 = potongan "No, God, please no!" (2,65 dtk, detik ±3,3–5,9); M4 = hampir seluruh klip "Oh my God… wow" (3,55 dtk) supaya kata *wow* tidak terpotong.
- **Watermark VLIPSY dipangkas** (pita bawah 52 px, klip jadi 854×428) atas permintaan user; sumber klip dicantumkan di caption (lihat *Caption* dan `ASSETS.md`).
- Saat rumus dibangun (adegan 3–6) semua judul satu baris di **atas**, sel laporan di tengah, kartu rumus multi-baris di **bawah**; tidak ada judul bawah supaya tidak bertabrakan dengan kartu rumus.
- Montase hook: popover filter kolom Cabang (Clear → Jakarta → OK) diulang tiga kali dengan judul *Kamis · Jumat · Sabtu*; langkah sort dan SUMIFS tidak digambar (cukup disebut narasi).
- Jam bilah menu (*Sab 08.10 → 17.30*) memang berubah, tetapi tidak terlihat di portrait; "sore" disampaikan judul *Sabtu sore / +15 baris*.
- Mesin rumus tidak membuat kelompok kosong untuk `Data!A:H` (rentang berhenti di baris data terakhir); perilaku Sheets asli untuk baris kosong masih 🟡 (lihat *Cek fakta*).

Modul kelima Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md). Menyambung langsung CTA L1-4 Pivot ("satu rumus yang bisa gantiin filter, sort, sampai rekap", kartu `=QUERY(`). Reels kedua dari sisi **laporan** (L1-4 → L1-6), bahan Long 2 "Dari data ke laporan".

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | 167 kata, narasi Achird 88,7 dtk + 4 meme 10,1 dtk + jeda visual → **106,7 dtk** (rencana awal ±1:32) |
| Suara | **Achird** (TTS Gemini), tanpa wajah, gaya `voice.json` sama dengan `Pivot`. Bos tampil sebagai ilustrasi `ilus-bos` (tata letak portrait dari episode Pivot). Saat meme tampil, narasi **berhenti** dan suara asli meme yang terdengar |
| Meme | **4 sisipan pendek** (1,9–2,2 dtk) dari `naskah/meme/`, hanya di momen emosi: jengkel (hook, error), tugas cepat beres (lompatan waktu), senang (laporan berubah sendiri). Meme pertama di **detik ±2,4–4,6**. Lihat bagian *Meme* |
| Kasus | Tabel `Data` Kopi Senja yang sama dengan L1-4 (Des 2025 – Okt 2026, tiga cabang, lima menu). Sabtu 31 Okt 2026 pagi, data baru sampai 30 Okt (**5.010 baris**). Tiap pagi bos menanyakan hal yang sama: **menu apa paling laku di Jakarta bulan ini?** Sore harinya admin menempel penjualan 31 Okt (15 baris → 5.025, sama persis dengan data L1-4) |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook (+ meme *No, God, please no*) → Tanya/tunda → Bongkar (select) → Rehook (error + meme tepuk jidat, group by) → Bongkar (where) → Bongkar (order by + label) → meme *A Few Moments Later* → Jawaban (data bertambah, laporan ikut berubah + meme *Oh my God, wow*) → Pelajaran → CTA |
| Beda dengan episode lain | L1-4 meringkas dengan **klik** (pivot). Episode ini meringkas dengan **satu kalimat** di satu sel, dan menjual janji yang sengaja ditahan di L1-4: **laporan ikut berubah saat data bertambah**. Pivot tidak dijelek-jelekkan (pivot juga ikut berubah); pembandingnya adalah cara manual filter → sort → rekap tiap pagi |

**Ide besar:** QUERY ditulis seperti kalimat perintah: *pilih* kolom (select), *saring* baris (where), *kelompokin* (group by), *urutin* (order by), *kasih judul* (label). Benang merahnya adalah **urutan menu Jakarta di sel laporan**:

**error → 5 menu semua cabang semua bulan → 5 menu Jakarta Oktober → urut terbesar → data 31 Okt masuk → Matcha Latte nyalip Americano**

Alurnya mengalir tanpa nomor:
- tiap pagi pertanyaan yang sama (*No, God, please no*), filter, sort, rekap dari nol → satu sel `=QUERY(` → select menu dan jumlah omzet;
- langsung error karena ada `sum` tanpa kelompok → `group by`;
- masih semua cabang dan semua bulan → `where` Jakarta, mulai 1 Okt → `order by` terbesar, `label` judul;
- sore hari data baru ditempel → laporan berubah sendiri, urutan ke-3 dan ke-4 bertukar.

## Data di layar

Tab `Data`: kolom sama seperti L1-4, **Tanggal (A) | Cabang (B) | Kode (C) | Nama (D) | Harga (E) | Jumlah (F) | Promo (G) | Omzet (H)**. Data diambil dari `src/episodes/pivot/data.ts` (`SALES`), bukan dibangkitkan ulang. 15 baris terakhir (31 Okt) disembunyikan sampai adegan 7.

Tab baru `Laporan`, sel A1 berisi rumus. Hasil akhir sebelum dan sesudah data 31 Okt masuk (dihitung dari `SALES`, 27 Nov 2026):

```
Sabtu pagi (data s/d 30 Okt)        Sabtu sore (+15 baris 31 Okt)
Nama           Omzet Okt            Nama           Omzet Okt
Latte          46.060.000           Latte          47.824.000
Kopi Susu      35.350.000           Kopi Susu      36.800.000
Americano      21.340.000    ⇅      Matcha Latte   22.140.000
Matcha Latte   21.300.000           Americano      22.000.000
Cokelat        16.302.000           Cokelat        16.822.000
```

Angka tampil **utuh** (format angka `#,##0` diatur di kolom B tab Laporan), bukan format juta: selisih Americano dan Matcha di pagi hari cuma Rp40.000, jadi dalam format juta keduanya terlihat sama (21,3 jt) dan penonton tidak bisa melihat kenapa urutannya begitu.

Syarat data (diuji, karena adegan 7 bergantung padanya):

| Syarat | Kenapa |
|---|---|
| Hasil QUERY tiap baris = `SUMIFS` mesin rumus untuk menu itu (Jakarta, Tanggal ≥ 1 Okt 2026) | Angka di layar dihitung, bukan diketik |
| Data s/d 30 Okt: Americano > Matcha Latte. Data s/d 31 Okt: Matcha Latte > Americano | Bukti "laporan berubah sendiri" yang terlihat (urutan bertukar, bukan cuma angka naik) |
| Latte tetap nomor 1 di kedua keadaan | Jawaban pertanyaan bos tidak berubah-ubah; yang bertukar hanya urutan tengah |
| Hasil adegan 4 (tanpa `where`) = jumlah seluruh cabang dan seluruh bulan per menu (Latte 1.238.692.000 dst.) | Kontras "masih semua cabang, semua bulan" jujur |

Rumus akhir di sel (satu baris di sel; di kartu rumus dipecah per klausa, tiap baris ≤ 46 karakter):

```
=QUERY(Data!A:H; "
select D, sum(H)
where B = 'Jakarta'
  and A >= date '2026-10-01'
group by D
order by sum(H) desc
label sum(H) 'Omzet Okt'"; 1)
```

`Data!A:H` (kolom penuh, bukan `A1:H5011`) adalah alasan baris baru ikut terhitung. Ini **disebut sekilas** di adegan 3 ("kolom A sampai H") dan dibuktikan di adegan 7.

## Adegan

Waktu perkiraan dari kecepatan Achird di L1-4 (2,2 kata/dtk) + jeda kecil. Judul layar gaya **Label pastel** (`ttl` variant 1) dan **sengaja berbeda dari subtitle**. Posisi judul mengikuti aturan tata letak `CLAUDE.md`: mengetik di sel/bilah rumus atau sorotan kepala kolom → judul **bawah**; tampilan seluruh hasil laporan → judul **atas**. Angka di VO ditulis sebagai kata (dibaca TTS); subtitle menampilkannya sebagai digit. Baris **M1–M4** adalah sisipan meme: narasi diam, layar polos (latar hitam, klip di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi atau SFX), suara asli meme terdengar.

| # | Durasi | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1a | 2,3 dtk | HOOK | Tiap pagi, bos nanya hal yang sama. | Tiap. Pagi. (atas) | Detik 0 langsung di tab `Data`, sudah bergerak: dropdown filter Cabang terbuka, kursor mencentang Jakarta. Jam bilah menu *Sab 08.10* |
| M1 | 2,2 dtk | MEME (jengkel) | — *(suara meme: "No, God, please no… NOOO!")* | — | **The Office, *No, God, please no*** (`vlipsy-the-office-no-god-please-no`), potongan teriakan ±2,2 dtk dari klip 9,5 dtk. Tayang **detik ±2,7–4,9** |
| 1b | 7 dtk | HOOK | Menu apa paling laku di Jakarta bulan ini? Terus kalian filter, sort, rekap... dari nol lagi. | Filter · sort · rekap / tiap hari (atas) | Pada pertanyaan: ilustrasi bos (±2,5 dtk), balon *Menu paling laku di Jakarta bulan ini?*. Lalu montase cepat filter → sort → SUMIFS diulang tiga kali dengan cip hari *Kam · Jum · Sab* |
| 2 | 10 dtk | TANYA / TUNDA | Tiap hari ngelakuin hal yg sama, padahal datanya nambah terus. Gimana kalau tiga-tiganya dikerjain satu rumus, dan rumusnya ngitung ulang sendiri? | Satu rumus? (bawah) | Tiga kata kinetik *Filter · Sort · Rekap* muncul, lalu menyatu menjadi satu sel kosong A1 di tab baru `Laporan` (tab muncul lewat `sheet.addtab`). Kursor mengetik `=QUERY(`. Jawaban belum diberikan |
| 3 | 12 dtk | BONGKAR | Namanya QUERY. Ibaratnya kayak nyuruh orang. Ambil dari tab Data, kolom A sampai H. Terus select: kolom D, nama menu, sama jumlah kolom H, omzetnya. | Kayak nyuruh orang (bawah) → select = pilih (bawah) | Rumus diketik bertahap di A1: `=QUERY(Data!A:H; "select D, sum(H)"; 1)`. Saat "kolom D" dan "kolom H": potongan kepala kolom tab Data (`D Nama`, `H Omzet`) muncul sebagai kartu kecil di atas sel, kolom tersorot lavender. Kartu rumus di bawah memperlihatkan klausa `select D, sum(H)` |
| 4a | 1,5 dtk | REHOOK | Enter. Lho, error? | Lho, error? (bawah) | Enter → `#VALUE!` dengan segitiga merah |
| M2 | 2,0 dtk | MEME (jengkel) | — *(suara meme: tepukan jidat)* | — | **Naked Gun 33⅓, tepuk jidat** (`vlipsy-naked-gun-33-13-forehead-slap`), klip utuh 2,0 dtk |
| 4b | 6,5 dtk | REHOOK | Soalnya ada sum, jadi sheet bingung: jumlahnya dikelompokin per apa? Tambahin group by D. | group by = kelompokin (atas) | Kursor di atas sel: tooltip galat `Unable to parse query string for Function QUERY parameter 2: ADD_COL_TO_GROUP_BY_OR_AGG: D` (teks persis perlu dicek, 🟡). Lalu ` group by D` ditambahkan → hasil 5 baris + kepala tabel tumpah ke bawah: semua cabang, semua bulan (Latte 1.238.692.000 dst.) |
| 5 | 8 dtk | BONGKAR | Ini masih semua cabang, semua bulan. Saring pakai where: cabang Jakarta, tanggalnya mulai satu Oktober. | where = saring (bawah) → Jakarta · Okt (atas) | ` where B = 'Jakarta' and A >= date '2026-10-01'` disisipkan setelah `select` (kartu rumus menyala di klausa itu). Angka bergulir turun ke angka Oktober Jakarta. Urutan masih **alfabetis** (Americano, Cokelat, Kopi Susu, Latte, Matcha Latte), karena `group by` mengurutkan kelompok naik |
| 6 | 8 dtk | BONGKAR | Urutin dari yang paling gede pakai order by. Terakhir, judul kolomnya dirapiin pakai label. | order by = sort (atas) → label = judul (atas) | ` order by sum(H) desc` → baris berpindah posisi dengan animasi geser (Latte naik ke atas). ` label sum(H) 'Omzet Okt'` → kepala kolom *sum Omzet* berganti *Omzet Okt*. Seluruh laporan terlihat, Lottie `berhasil` kecil di sudut laporan |
| M3 | 1,9 dtk | MEME (tugas cepat beres) | — *(suara meme: "A few moments later")* | — | **SpongeBob, *A Few Moments Later*** (`vlipsy-spongebob-squarepants-a-few-moments-later`), klip utuh 1,9 dtk. Sekaligus jadi lompatan waktu pagi → sore |
| 7a | 6 dtk | JAWABAN | Sorenya, admin input penjualan hari ini di bawah. Laporannya? Ikut berubah sendiri. Matcha Latte nyalip Americano! | +15 baris (atas) → Nyalip! (atas) | Jam bilah menu berubah ke *Sab 17.30* (kejadian `clock`). Tab `Data` digulir ke bawah, 15 baris 31/10/2026 ditempel di baris 5.012–5.026 (`sheet.paste`). Kembali ke tab `Laporan` (`goTab`): angka bergulir naik, baris Matcha Latte dan Americano bertukar tempat; sorotan hijau ikut Matcha Latte naik (pil ▲ nyalip), koral ikut Americano turun (pil ▼). Kursor diam (tidak ada klik di laporan) |
| M4 | 2,0 dtk | MEME (senang) | — *(suara meme: "Oh my God… wow!")* | — | **Azonto Ghost, *Oh my God, wow*** (`vlipsy-azonto-ghost-oh-my-god-wow`), potongan ±2,0 dtk bagian "wow" dari klip 4,0 dtk |
| 7b | 2 dtk | JAWABAN | Tanpa ada yang diklik ulang. | Tanpa klik ulang (atas) | Laporan akhir diam beberapa detik (sorotan Matcha Latte dan Americano tetap tampil); kursor tetap di luar laporan |
| 8 | 8 dtk | PELAJARAN | Jadi QUERY itu seperti kalimat: pilih, saring, kelompokin, urutin, kasih judul. Tulis sekali, kalo mau ganti bulan tinggal ganti tanggalnya. | Satu kalimat (atas) | Kartu rumus penuh (cap style `code`) di latar krem; tiap klausa menyala bergantian dan diberi label pastel *pilih · saring · kelompokin · urutin · judul*. Pada "ganti tanggalnya": `'2026-10-01'` tersorot |
| 9 | 7 dtk | CTA | Next: biar angka yang penting nyala sendiri, kayak yang nyalip barusan. Follow, biar enggak ketinggalan! | Next: yang penting / nyala sendiri (atas) → Follow (atas) | Laporan kembali terlihat; baris Matcha Latte berubah warna mint pelan (pengantar L1-6 format bersyarat, belum dijelaskan caranya). Lalu latar krem, judul *Follow*, Lottie `lonceng` |

**Hitungan kata:** 7 + 16 + 19 + 25 + 3 + 14 + 15 + 14 + 16 + 5 + 18 + 15 = **167 kata**, ditambah ±8 dtk meme.

Jika melewati ±1:35 setelah TTS, pangkas dengan urutan ini:
1. Adegan 3: buang "Nulisnya kayak nyuruh orang." (judul layar tetap menyampaikannya). Hemat 4 kata.
2. Adegan 6: gabungkan jadi "Urutin pakai order by, rapiin judul pakai label." Hemat 6 kata.
3. Buang meme M3 dan biarkan jam bilah menu yang menunjukkan lompatan ke sore. Hemat ±2 dtk.

Jika terlalu pendek, tambahkan di adegan 5: "Teksnya pakai kutip satu, ya."

**Kata kunci QUERY tidak dibaca seperti kode.** VO hanya menyebut *select*, *group by*, *where*, *order by*, *label* sebagai nama, ditambah arti bahasa Indonesianya. `desc`, `date '…'`, `and`, tanda kutip, dan argumen `1` cukup tampil di layar.

## Meme

Empat sisipan, sekitar satu tiap 20 detik, hanya di momen yang memang terasa: **jengkel** (pertanyaan yang sama tiap pagi, error pertama), **tugas cepat beres** (laporan jadi, lompat ke sore), dan **senang** (laporan berubah sendiri). Meme tidak dipakai untuk menjelaskan; semua isi pelajaran tetap ada di narasi dan layar.

| # | Saat | Klip (`naskah/meme/`) | Durasi dipakai | Emosi |
|---|---|---|---|---|
| M1 | Hook, detik ±2,7–4,9, setelah "bos nanya hal yang sama" | `vlipsy-the-office-no-god-please-no-6FjfMTG8.mp4` | ±2,2 dtk (potongan teriakan dari 9,5 dtk) | Jengkel: pertanyaan yang sama lagi |
| M2 | Rehook, setelah "Lho, error?" | `vlipsy-naked-gun-33-13-forehead-slap-aI8nvyjk.mp4` | 2,0 dtk (utuh) | Jengkel: langsung error |
| M3 | Setelah laporan jadi (akhir adegan 6) | `vlipsy-spongebob-squarepants-a-few-moments-later-YvbfprNp.mp4` | 1,9 dtk (utuh) | Tugas cepat beres + lompatan waktu ke sore |
| M4 | Adegan 7, setelah "Matcha Latte nyalip Americano!" | `vlipsy-azonto-ghost-oh-my-god-wow-tLKt74zE.mp4` | ±2,0 dtk (bagian "wow" dari 4,0 dtk) | Senang: laporan berubah sendiri |

**Cadangan (tidak dipakai, untuk episode lain atau pengganti):** *75 Years Later* (kerja manual yang lama, mis. 33 rumus SUMIFS), *Emotional Damage* (pengganti M2 bila tepuk jidat kurang lucu), *Explosion* (kepala meledak, mis. saat satu rumus menggantikan tiga langkah), *Kazoo "Who are you?"* (saat "Namanya QUERY", bila penonton belum kenal QUERY).

Tampilan meme (keputusan user setelah render pertama, 27 Nov 2026): **layar polos**. Video tetap Reels 9:16 1080×1920.
- latar hitam, klip landscape di tengah selebar layar (1080×541, tidak diregangkan), **tanpa tulisan apa pun** dan tanpa subtitle;
- **tanpa transisi dan tanpa SFX**: potongan langsung masuk dan keluar;
- watermark VLIPSY dipangkas (pita bawah 52 px; sumber ditulis di caption). Pita hitam bawaan klip Azonto dibiarkan;
- suara meme dinormalkan supaya sama keras dengan narasi (1 dB di bawahnya), lalu ikut masterisasi −14 LUFS.

## Sorotan dan ilustrasi

Data yang ditunjuk narasi diberi **sorotan SVG buatan sendiri** (kejadian `sheet.mark`: kotak membulat yang digambar masuk, isi transparan, pil kecil di kanan). Sorotan menempel di sel sehingga ikut gulir, kamera, dan baris yang bertukar. Lingkaran Lottie dari render pertama dibuang karena tidak pas di barisnya.

| Saat | Sorotan / aset | Fungsi |
|---|---|---|
| Adegan 1b, pertanyaan bos | `ilus-bos` (kejadian `illus`, portrait) | Pertanyaan yang sama tiap pagi |
| Adegan 4a–4b, "Lho, error?" | kotak merah di A1 (`#VALUE!`) sampai tooltip hilang | Error yang dibahas |
| Adegan 6, "judul kolomnya" | kotak ungu di B1, teks berganti *sum Omzet → Omzet Okt* di dalamnya | Hasil `label` |
| Adegan 7a–7b, "nyalip" | kotak hijau ikut baris Matcha Latte naik (pil **▲ nyalip**), kotak koral ikut Americano turun (pil **▼**) | Urutan yang berubah |

`lonceng` (CTA) tetap mengikuti pola episode sebelumnya.

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum produksi (semuanya bisa dicek dalam satu sheet uji ±5 menit).

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Sintaks `=QUERY(data; "query"; header)` dengan pemisah `;` di locale Indonesia | ✅ | Kata kunci di dalam string tetap bahasa Inggris |
| Rujukan kolom pakai huruf kolom sheet (`D`, `H`) bila data berupa rentang `Data!A:H` | ✅ | Bila data berupa array/`{}` jadi `Col1`, `Col2`; tidak dipakai di sini |
| Urutan klausa: select → where → group by → order by → label | ✅ | Salah urutan = error parse |
| `select D, sum(H)` tanpa `group by` = error `ADD_COL_TO_GROUP_BY_OR_AGG` | 🟡 | Error-nya pasti ada; cek teks persis tooltip supaya tiruannya mirip |
| `group by D` mengurutkan kelompok naik (alfabetis) bila tidak ada `order by` | ✅ | Dipakai di adegan 5 (urutan alfabetis) |
| `Data!A:H` dengan baris kosong di bawah data + `group by D` (adegan 4, belum ada `where`) | 🟡 | Kemungkinan muncul satu kelompok kosong (D kosong) di baris pertama hasil. Bila ya, tiruan harus menampilkannya juga (jujur), dan baris itu hilang sendiri saat `where B = 'Jakarta'` ditambahkan. Alternatif: tidak dikomentari di VO |
| Literal tanggal `date '2026-10-01'` (format yyyy-mm-dd) dan kolom A harus tanggal asli | ✅ | Kolom Tanggal dari L1-1 memang tanggal asli. Bila teks, `where` tanggal tidak cocok satu baris pun (bahan balasan komentar) |
| Perbandingan teks `B = 'Jakarta'` peka huruf besar-kecil | ✅ | Tidak diucapkan; cocok untuk caption/balasan komentar |
| Kepala kolom agregat bawaan `sum Omzet` dan diganti `label sum(H) 'Omzet Okt'` | ✅ | |
| Format angka kolom hasil QUERY bisa diatur manual (Format → Number) dan tetap berlaku saat hasil berubah | 🟡 | Hampir pasti; alternatifnya klausa `format sum(H) '#,##0'` (tidak diucapkan) |
| QUERY menghitung ulang otomatis saat baris baru ditempel di bawah rentang `A:H` | ✅ | Ini janji adegan 7 |
| "Tulis sekali, ganti bulan tinggal ganti tanggalnya" | ⚠️ jujur | Tanggal di rumus ditulis tetap, jadi November perlu diganti manual. VO sengaja tidak menjanjikan "otomatis tiap bulan". Tanggal dinamis (rujukan sel, `TEXT(EOMONTH(...))`) masuk F2 "QUERY seperti SQL" atau Long 2 |
| Klaim "ngga ada yang diklik ulang" | ✅ | Untuk laporannya. Data tetap ditempel admin, dan itu diperlihatkan |
| Hak cipta meme | ⚠️ keputusan Anda | Keempat klip adalah potongan film/serial (The Office, Naked Gun 33⅓, SpongeBob) dan video kreator (Azonto Ghost), diunduh dari Vlipsy. Pemakaian meme pendek di Reels umum dilakukan, tapi **bukan berarti bebas hak cipta**: suara klip bisa kena Content ID (video dibisukan atau diklaim), terutama bila diunggah juga ke YouTube Shorts atau dipakai untuk iklan berbayar. Klip tetap pendek (1,9–3,6 dtk), tampil polos tanpa teks atau SFX tambahan. Watermark Vlipsy **dipangkas atas keputusan user**; ketentuan Vlipsy mungkin meminta watermark dipertahankan, jadi sumber wajib ditulis di caption. Sumber dicatat di `ASSETS.md`. Klip meme ikut Git di repo privat (jangan jadikan repo publik tanpa menghapusnya) |

## Kebutuhan produksi (bila naskah disetujui)

- **Mesin rumus (`src/engine/formula.ts`): QUERY bagian kecil**, bukan seluruh bahasa query: `select` (kolom + `sum()`), `where` (`=`, `>=`, `and`, literal teks `'…'`, literal `date '…'`), `group by` (satu kolom), `order by` (kolom/agregat, `asc`/`desc`), `label`; hasil **tumpah (spill)** dengan kepala tabel; galat `ADD_COL_TO_GROUP_BY_OR_AGG` saat agregat tanpa `group by`; klausa lain → galat parse jujur. Perkiraan berat sedang (lebih ringan dari panel pivot L1-4).
- **Uji (`test/query.test.ts`):** hasil QUERY = `SUMIFS` per menu (Jakarta, ≥ 1 Okt); syarat bertukar Americano/Matcha sebelum dan sesudah 31 Okt; Latte tetap teratas; hasil adegan 4 = total seluruh data; galat tanpa `group by`; urutan alfabetis tanpa `order by`.
- **Data:** pakai ulang `SALES` dari `src/episodes/pivot/data.ts`; 15 baris terakhir menjadi `pastes` di tab Data (muncul lewat `sheet.paste`).
- **Tampilan Sheets baru:** tooltip galat `#VALUE!` (segitiga merah sudah ada dari validasi); animasi baris hasil bertukar tempat (geser vertikal, bukan muncul ulang); kartu kecil kepala kolom (adegan 3).
- **Meme (kejadian `meme`):** `s.ev('meme', {src}, d)` menampilkan klip landscape (1080×541 setelah watermark dipangkas) di tengah layar portrait di atas latar hitam, tanpa teks; klip sudah dipotong dan disamakan kerasnya oleh `scripts/meme.mjs`. Waktu adegan: narasi berhenti selama meme, jadi naskah episode menyisipkan durasi meme sebagai jeda antar-adegan suara (`S[key]` dihitung dari `vo.json` + durasi meme). Klip disalin ke `public/video/meme/` (ikut Git bersama aslinya di `naskah/meme/`). Uji tata letak melewati frame meme (penutup layar penuh, seperti `illus`). Titik potong M1 dan M4 ditentukan dengan telinga (🟡).
- **Voice.json:** adegan yang dipotong meme dipecah jadi dua kunci suara (`hook`/`hook2`, `rehook`/`rehook2`, `berubah`/`berubah2`), supaya meme jatuh tepat di jeda kalimat.
- **Sudah ada dan bisa dipakai ulang:** `sheet.type`, `sheet.addtab`, `sheet.tab`/`goTab`, `sheet.paste`, `sheet.scroll`, `clock`, cap style `code`, `kinbg`/`kin`, judul `ttl` variant 1, `illus` portrait, `lottie`, subtitle kata-aktif dengan angka jadi digit (`subWords` di `pivot/script.ts`, sebaiknya dipindah ke `core/subtitles.ts`).
- **Slug episode:** usul `Query`, portrait saja, `layoutCheck: true`, `hideDock: true`, `clock: 'Sab 08.10'`.
- **Portrait:** rumus panjang di sel A1 melebar ke kanan melewati irisan ±607 px; kamera mengikuti ujung ketikan (pola kotak ketik melebar dari episode Otomatis) dan kartu rumus di bawah yang memperlihatkan klausa aktif. Hasil laporan 2 kolom × 6 baris muat di irisan portrait.

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/pivot/voice.json`, `delivery` per adegan.
- Pelafalan: **QUERY** "kwé-ri", **select** "se-lek", **where** "wer", **group by**, **order by**, **label** "lé-bel", **sum** "sam", **sort**, **next**, **follow**.
- Angka sebagai kata ("satu Oktober"). Rumus dan tanda kutip tidak dibaca.
- Nada per adegan:
  - adegan 1a: datar dan sedikit lelah, seperti mengeluh ke teman (meme M1 yang memberi ledakan emosinya);
  - adegan 1b: menirukan bos sedikit dibuat-buat di pertanyaan, lalu lelah dan pasrah di "dari nol lagi";
  - adegan 2: menghitung jari di "tiga langkah, tiap hari", lalu penasaran dan menggoda di pertanyaan;
  - adegan 3: yakin, seperti membuka trik, santai menyebut kolom;
  - adegan 4a: "Lho, error?" kaget kecil, berhenti di tanda tanya (meme M2 menyambung);
  - adegan 4b: tenang menjelaskan, ringan di "Tambahin group by D.";
  - adegan 5 dan 6: cepat dan ringan, tiap klausa seperti mencentang daftar;
  - adegan 7a: bercerita pelan di "Sorenya…", jeda sebelum "Ikut berubah sendiri.", seru di "nyalip" (meme M4 menyambung);
  - adegan 7b: santai dan puas, setengah berbisik;
  - adegan 8: tenang dan bijak, berirama di lima kata kerja;
  - adegan 9: ceria dan mengundang.

## Caption Instagram

Ditulis terpisah dari narasi: video sudah menjelaskan caranya, caption memberi alasan untuk menyimpan dan berkomentar.

```
Laporan yang update sendiri tiap ada data baru? Bisa, cukup 1 sel 👀

Contekannya (tinggal ganti kolom & tanggal):
=QUERY(Data!A:H; "select D, sum(H) where B = 'Jakarta' and A >= date '2026-10-01' group by D order by sum(H) desc label sum(H) 'Omzet Okt'"; 1)

Muncul error ADD_COL_TO_GROUP_BY? Ada sum() tapi lupa group by.

Kamu tiap minggu masih rekap manual laporan apa? Tulis di komen 👇
Simpan dulu biar ngga nyari lagi.

Seri Fondasi Kerja Google Sheets, eps 5 · data fiktif
Meme: The Office (NBC), The Naked Gun 33⅓ (Paramount), SpongeBob SquarePants (Nickelodeon), Azonto Ghost · via Vlipsy

#googlesheets #spreadsheet #tipskerja #query #adminkantor
```

## Alternatif hook

- "Satu sel ini ngerjain filter, sort, sama rekap. Sekaligus."
- "Laporan ini berubah sendiri tiap ada data baru. Isinya cuma satu rumus."

## Yang perlu Anda putuskan saat review

1. **Meme yang dipilih** (M1 The Office di hook, M2 tepuk jidat di error, M3 *A Few Moments Later*, M4 *Oh my God, wow*) sudah pas, atau ada yang ditukar dengan cadangan (*Emotional Damage*, *Explosion*, *75 Years Later*, *Kazoo*)? Empat meme di ±1:32, atau dikurangi jadi tiga (buang M3)?
2. **Hook dengan bos lagi** (ilustrasi bos ketiga kalinya setelah L1-4, sekarang setelah meme M1), atau hook tanpa bos?
3. **Adegan 4 (error tanpa `group by`)** sebagai rehook dipertahankan? Kesalahan ini paling sering terjadi saat pertama kali memakai QUERY, dan sekarang jadi tempat meme M2.
4. **Tanggal ditulis tetap** (`date '2026-10-01'`, VO jujur "ganti bulan tinggal ganti tanggalnya"), atau dibuat otomatis "bulan ini" lewat rujukan sel? Versi otomatis lebih menjual, tapi rumusnya jauh lebih panjang untuk Level 1.
5. **Pertanyaan bos**: "menu paling laku di Jakarta bulan ini" (5 baris, muat di portrait, ada penyalipan), atau "cabang paling ramai bulan ini" (3 baris, lebih sederhana, tanpa penyalipan)?
6. **CTA** mengarah ke L1-6 format bersyarat ("biar angka yang penting nyala sendiri"). Setuju?

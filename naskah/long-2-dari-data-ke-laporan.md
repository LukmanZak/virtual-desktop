# Naskah Long 2 (YouTube): "Dari Data ke Laporan"

Status: **produksi** (27 Nov 2026): episode `Laporan` (`src/episodes/laporan/`), suara Achird (`voice.json`). Urutan adegan di kode mengikuti `voice.json` (kunci b1a–b1t, b2a–b2q, b3a–b3q), sedikit berbeda dari tabel draf 2 di bawah: kesalahan `E1` dibahas sebelum aturan hijau, dan filter promo sesudah cek % of row total. Long kedua Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md) (bagian *Versi long Level 1*): satu cerita utuh dari materi Reels L1-4 [Pivot](l1-4-pivot.md), L1-5 [QUERY](l1-5-query.md), dan L1-6 [Format bersyarat](l1-6-format-bersyarat.md).

**Revisi draf 2 (permintaan user, 27 Nov 2026):**
- Meme dikurangi dari 9 menjadi **4**, hanya di empat momen emosi terkuat.
- Penjelasan dibuat **detail** (ini versi long): durasi naik dari ±8,5 menjadi **±15 menit**. Tiap alat dibahas cara berpikirnya, bagian-bagian panelnya, kesalahan umum, dan cara mengeceknya.
- Data boleh beda dari Reels, asal penjelasannya nyambung dari awal sampai akhir. Draf ini tetap memakai **satu data** (sama dengan Reels), karena angka-angkanya bisa disambung antarbab: Jakarta Februari muncul lagi di heatmap, dan angka Matcha Latte di QUERY sama dengan di tab Target. Bila satu syarat data di bawah tidak terpenuhi, data boleh disesuaikan.

| | |
|---|---|
| Format | **16:9 landscape** (1920×1080) saja, YouTube, `formats: ['16x9']`. Polanya sama dengan episode `Antisalah`: peta jalan, kartu bab bertransisi (`chapter`), badge sesi di kiri atas, subtitle ≤ 6 kata per baris, bab di deskripsi |
| Durasi | **±15 menit**: ±1.730 kata narasi (±2 kata/dtk), 4 meme ±11,5 dtk, 3 kartu bab, dan jeda visual. Waktu di tabel adegan hanya perkiraan; waktu final diambil dari `vo.json` |
| Suara | **Achird**, santai seperti ngobrol ("ngga", "aja", "kalo"). `phases` per fase seperti `Antisalah` (hook, cerita, bab 1–3, jawaban, rangkuman, CTA), `delivery` per adegan |
| Penonton | Admin atau staf yang sudah bisa rumus dasar (idealnya sudah menonton Long 1). Rumus tampil di layar, narasi menjelaskan *maksudnya* |
| Data | **Satu data** untuk seluruh video: `SALES` di `src/episodes/pivot/data.ts`, **5.025 baris** Des 2025–Okt 2026, tabel `Penjualan` (Tanggal, Cabang, Kode, Nama, Harga, Jumlah, Promo, Omzet). Tab tambahan: `Pivot Table 1`, `Laporan` (QUERY), `Target` (dari episode `Warna`). Baris 31 Okt (`pastes`) dari episode `Query` |
| Cerita | Sabtu 31 Okt 2026 pagi, bos mengirim chat berisi tiga pertanyaan untuk rapat Senin. Pagi itu ketiganya dijawab dalam satu file. Sore harinya data hari itu masuk, dan ketiga laporan berubah sendiri. Senin, bos membaca file yang sama |
| Struktur | Hook di desktop (+ meme) → tanya/tunda + peta → bab 1 (rehook "335 baris?") → bab 2 (rehook "error?" + meme) → bab 3 (rehook "merah semua?" + meme) → jawaban (data sore masuk + meme) → rangkuman → CTA |
| Aplikasi | Desktop macOS (ikon file, notifikasi) → Chrome + Google Sheets |

**Ide besar:** input yang rapi (Long 1) belum cukup; laporannya juga harus jalan sendiri. Tiga alat, satu file:
- **Pivot Table:** merekap tanpa rumus;
- **QUERY:** laporan satu sel yang ngitung ulang sendiri;
- **Conditional Formatting:** yang penting langsung kelihatan dari warnanya.

**Benang yang disambung sepanjang video** (supaya penjelasan nyambung dari awal sampai akhir):
- **Tiga pertanyaan bos** di hook menjadi tiga bab, dan dijawab lagi bersamaan di bagian jawaban.
- **Jakarta · Februari** ditemukan di bab 1 (pivot), dicek apakah cuma karena bulannya pendek (% dari total baris), lalu muncul lagi sebagai sel paling pucat di heatmap bab 3.
- **"Ambil kolom utuh, bukan sampai baris terakhir"** disiapkan pagi hari (pivot menempel ke tabel, QUERY memakai `A:H`), lalu terbukti sore hari saat data baru masuk.
- **Americano vs Matcha Latte** cuma beda Rp40.000 di QUERY (bab 2). Di tab Target (bab 3), angka Matcha Latte Jakarta sama persis dengan QUERY. Sore hari Matcha nyalip di QUERY dan barisnya jadi hijau di Target.

## Bab (perkiraan, untuk deskripsi YouTube)

```
0:00 Hook: chat bos hari Sabtu
0:45 Peta jalan: 3 alat
1:07 Pivot Table: rekap tanpa rumus
5:34 QUERY: laporan satu sel
9:31 Conditional Formatting: yang penting nyala sendiri
13:21 Hasilnya: data baru masuk, laporan ikut berubah
14:42 Rangkuman
```

**Bab final** (dari `vo.json`, `npx tsx scripts/chapters-laporan.ts` → `out/laporan-chapters.txt`, video 15:25):

```
0:00 Hook: chat bos hari Sabtu
0:43 Peta jalan: 3 alat
1:04 Pivot Table: rekap tanpa rumus
5:20 QUERY: laporan satu sel
9:21 Conditional Formatting: yang penting nyala sendiri
13:07 Hasilnya: data baru masuk, laporan ikut berubah
14:23 Rangkuman
```

## Benang merah angka

Semua dihitung mesin rumus dari `SALES`. Sebagian besar sudah diuji di episode Reels; yang bertanda **baru** harus diuji di `test/laporan.test.ts`.

| Bab | Pertanyaan bos | Angka di layar |
|---|---|---|
| 1 | "Bulan apa, cabang mana paling sepi?" | 5.025 baris → pivot 335 baris (per hari) → 11 baris (per bulan) → **Jakarta · Feb 2026** (dengan dan tanpa filter promo) → porsi Jakarta di Februari paling rendah (**baru**) |
| 2 | "Menu paling laku di Jakarta bulan ini?" | Error → 5 menu semua cabang (miliaran) → Jakarta Okt, urut abjad → urut terbesar: Latte 46.060.000, Kopi Susu 35.350.000, **Americano 21.340.000, Matcha Latte 21.300.000** (beda 40.000), Cokelat 16.302.000 |
| 3 | "Yang belum tembus target mana?" | Matcha Latte Jakarta 21.300.000 (= QUERY) → 8 sel koral → seluruh tabel merah (tanpa `$`) → tidak ada yang merah (`$E$2`, baris 2 Bandung Latte 100,2%) → 8 baris koral → 8 koral + 7 mint → heatmap pivot: Jakarta Feb paling pucat |
| Jawaban | (data 31 Okt masuk) | QUERY: Matcha Latte 22.140.000 nyalip Americano 22.000.000 · Target: Matcha Latte Jakarta 22.140.000, 96,8% → 100,6% (koral → mint) · Pivot: Oct 2026 naik |

Syarat data baru (diuji):

| Syarat | Kenapa |
|---|---|
| Porsi Jakarta (% of row total) di Feb 2026 adalah yang terendah dari 11 bulan, dan jelas di bawah bulan lain | `b1q`: membuktikan Jakarta memang sepi, bukan cuma Februari yang pendek. Bila tidak terpenuhi, sesuaikan data cerita renovasi Jakarta di `data.ts` |
| Pagi: capaian baris 2 (Bandung · Latte) ≥ 100% | `b3m`: dengan `$E$2` semua baris mengecek E2, jadi tidak ada yang merah |
| Sel pivot Jakarta · Feb adalah nilai terkecil di seluruh isi pivot (tanpa Grand Total) | `b3q`: sel paling pucat di color scale |
| Kelima menu Jakarta punya penjualan di 31 Okt | `j2`: "angkanya naik semua" |

## Pembuka di desktop

Permintaan user: video dibuka seperti di desktop, baru kemudian spreadsheet diklik.

- **Detik 0:** desktop macOS dengan wallpaper, bilah menu *Sab 08.10*, dock di bawah, belum ada jendela.
- **Ikon file di desktop** (kanan atas, gaya macOS: ikon besar + nama di bawahnya):
  - `Penjualan Kopi Senja` (ikon Google Sheets);
  - `Menu baru.pdf`;
  - `Foto rapat.png`.
- **Chat bos** masuk sebagai notifikasi macOS di kanan atas (kejadian `notif` yang sudah ada). Saat tiga pertanyaan disebut, muncul tiga notifikasi bertumpuk, satu per pertanyaan.
- **Klik dua kali** ikon `Penjualan Kopi Senja`: ikon tersorot biru, ikon Chrome di dock memantul, jendela Chrome membesar dari posisi ikon, dan Sheets termuat di tab `Data`.

## Adegan

Waktu kumulatif dan masih perkiraan (±2 kata/dtk + jeda). Kolom **Meme / teks**: teks layar hanya untuk momen penting (kartu pastel atas/bawah, aturan `layoutCheck` landscape). Di adegan yang tidak menunjuk sheet (latar krem, ilustrasi), tulisan boleh di tengah.

Baris **M1–M4** adalah sisipan meme. Narasi diam dan yang terdengar suara asli meme. Layarnya polos: latar hitam, klip landscape di tengah tanpa dipaksa penuh layar, tanpa tulisan, subtitle, transisi, atau SFX.

Nama menu yang panjang (*Create pivot date group*, *Show as % of row total*, *Custom formula is*) cukup tampil di layar. Narasi menyebutnya dengan bahasa ngobrol, kecuali nama fitur yang perlu dicari penonton (pivot table, QUERY, conditional formatting, custom formula, color scale).

### Hook dan peta (±1:07)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 0:00–0:04 | `h1` | Sabtu pagi. Baru buka laptop... bos udah nge-chat. | Desktop (lihat *Pembuka di desktop*). Notifikasi *Pak Bos · Senin rapat bulanan ya* meluncur masuk | — |
| 0:04–0:07 | **M1** | — | *The Office, "No, God, please no"* (`office.mp4`, 2,65 dtk) | jengkel: disuruh kerja hari Sabtu |
| 0:07–0:19 | `h2` | Senin rapat. Bos minta tiga hal: rekap omzet per bulan per cabang, menu paling laku di Jakarta bulan ini, sama yang belum tembus target. | Tiga notifikasi bertumpuk, satu per pertanyaan, muncul saat disebut | — |
| 0:19–0:28 | `h3` | Oke, kita buka filenya... dan datanya lima ribu baris lebih. Sabtu yang tenang, bubar. | Kursor klik dua kali ikon `Penjualan Kopi Senja` → Chrome terbuka → Ctrl+↓ melompat ke baris 5.026, `panah-lengkung` menunjuk nomor baris | teks: **5.025 baris** |
| 0:28–0:45 | `q1` | Kalo dikerjain manual, rumus satu-satu, filter, sort, terus warnain pake tangan, Sabtumu habis. Gimana kalo semuanya beres sebelum makan siang, dan Senin pagi laporannya udah ngikutin data terbaru, tanpa disentuh lagi? | Montase cepat cara manual: SUMIFS diisi satu-satu, popover filter, isi warna manual, jam di bilah menu melompat. Lalu latar krem dengan teks di tengah | teks: **Beres sebelum makan siang?** |
| 0:45–1:07 | `peta` | Caranya pake tiga alat, dan semuanya udah ada di Google Sheets. Pivot table buat rekap tanpa nulis rumus. QUERY buat laporan satu sel yang ngitung ulang sendiri. Sama conditional formatting, biar yang penting nyala sendiri. Satu file, dari Sabtu pagi sampe Senin. Yuk! | `roadmap` tiga kartu pastel: Pivot Table · QUERY · Conditional Formatting, menyala saat disebut | — |

### Bab 1: Pivot Table (±4:27)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 1:07–1:09 | `b1kartu` | (tanpa narasi) | Kartu bab **Pivot Table** · *rekap tanpa rumus* (sapuan mint) | — |
| 1:09–1:19 | `b1a` | Mulai dari rekap. Bos sebenernya cuma pengen tau satu hal: bulan apa, di cabang mana, yang paling sepi. | Ilustrasi bos (`illus`, `ilus-bos`), balon *Bulan apa, cabang mana paling sepi?* | — |
| 1:19–1:34 | `b1b` | Cara yang biasa: bikin tabel kosong, bulan ke bawah, cabang ke samping, terus tiap sel diisi SUMIFS. Sebelas bulan kali tiga cabang, tiga puluh tiga rumus. | Tab `Rekap`: kisi Bulan × Cabang, SUMIFS terisi pelan satu per satu (dipercepat) | teks: **33 rumus** |
| 1:34–1:42 | `b1b2` | Capek, gampang salah, dan kalo bos minta dilihat dari sisi lain, ya... bikin ulang dari nol. | Pengisian berhenti di tengah, kursor diam | — |
| 1:42–2:00 | `b1c` | Nah, pivot table itu kerjanya kebalik. Kamu ngga nulis rumus. Kamu cuma bilang: apa yang mau dijejerin ke bawah, apa yang ke samping, dan angka apa yang mau dihitung. Sisanya dia yang ngerjain. | Latar krem: tiga kotak kosong muncul bergantian di tengah, *ke bawah ↓* · *ke samping →* · *dihitung Σ* | — |
| 2:00–2:16 | `b1d` | Tapi ada syaratnya. Datanya harus tabel rapi: judul kolom cuma satu baris, ngga ada baris kosong di tengah, dan tanggalnya tanggal beneran. Persis kayak yang kita bikin di video sebelumnya. | Tab `Data`: kepala tabel, gulir cepat tanpa baris kosong, kolom Tanggal rata kanan disorot | teks: **Syarat: tabel rapi** |
| 2:16–2:32 | `b1e` | Klik satu sel di tabel, terus Insert, Pivot table. Rentang datanya udah keisi sendiri, pake nama tabelnya, Penjualan. Pilih sheet baru, biar data sama rekapnya ngga campur. Create. | Klik sel → **Insert → Pivot table** → dialog *Create pivot table*: Data range `Penjualan`, *New sheet* → Create | `panah` (chevron) di menu Insert |
| 2:32–2:45 | `b1f` | Muncul tab baru. Di kiri, tabel pivot yang masih kosong. Di kanan, panel editornya. Isinya empat bagian: rows, columns, values, sama filters. | Tab `Pivot Table 1`; kamera `sheets:panelhead`, empat bagian panel disorot bergantian | — |
| 2:45–2:58 | `b1g` | Tanggal, taro di rows. Cabang, di columns. Omzet, di values. Karena omzet itu angka, dia otomatis dijumlahin. Ada tulisan SUM di situ. | Rows → Add → `Tanggal`; Columns → `Cabang`; Values → `Omzet`. Tabel pivot tersusun bertahap (kamera bergantian panel ↔ tabel); *Summarize by: SUM* disorot | — |
| 2:58–3:11 | `b1h` | Kalo diganti COUNTA, yang keluar jumlah transaksinya, bukan rupiahnya. Jadi tiap pivot ngasih angka aneh, cek dulu ini: dia ngejumlahin, ngitung, atau ngerata-rata? | *Summarize by* → COUNTA: angka berubah jadi jumlah baris; lalu kembali ke SUM | teks: **SUM · COUNTA · AVERAGE** |
| 3:11–3:21 | `b1i` | Di kanan sama di bawah ada Grand Total: total per bulan, sama total per cabang. Gratis, ngga perlu rumus. | Kolom dan baris Grand Total disorot sekilas | — |
| 3:21–3:29 | `b1j` | Beres? Eh, bentar. Kok panjangnya sampe tiga ratus tiga puluh lima baris? | Pivot digulir cepat ke bawah: 1 Des 2025, 2 Des 2025, ... Grand Total di baris 337 | teks: **335 baris?** |
| 3:29–3:39 | `b1k` | Soalnya dia ngebaca tanggal apa adanya: satu Desember, dua Desember, tiga Desember. Per hari. Padahal bos maunya per bulan. | Kamera kembali ke atas, tiga tanggal pertama disorot | — |
| 3:39–3:50 | `b1l` | Klik kanan di salah satu tanggal, terus kelompokin per tahun-bulan. Tiga ratus tiga puluh lima baris tadi, sekarang tinggal sebelas. | Klik kanan sel tanggal → *Create pivot date group* → *Year-Month*. Pivot menyusut jadi Dec 2025–Oct 2026 + Grand Total | teks: **335 → 11 baris** |
| 3:50–4:06 | `b1m` | Kenapa tahun-bulan, bukan bulan aja? Kalo datanya lebih dari setahun, Desember tahun lalu sama Desember tahun ini bakal digabung jadi satu. Angkanya jadi dobel, dan ngga ada yang sadar. | Submenu: *Month* vs *Year-Month* berdampingan; contoh kecil dua baris Desember menyatu jadi satu (ilustrasi) | teks: **Tahun-bulan, bukan bulan** |
| 4:06–4:17 | `b1n` | Terus, kalo pilihan kelompokin ini ngga muncul? Hampir pasti tanggalnya masih teks. Cek aja: tanggal beneran rata kanan, teks rata kiri. | Dua sel berdampingan: `01/12/2025` teks (rata kiri) vs tanggal asli (rata kanan) | teks: **Teks ≠ tanggal** |
| 4:17–4:32 | `b1o` | Sekarang bos nambah syarat: yang ngga promo aja deh. Taro Promo di filters, terus buang yang dicentang. Angkanya langsung nyesuain, dan penjualan promo ngga ikut dihitung. | Bos sebentar (balon *Yang ngga promo aja!*). Panel: Filters → `Promo` → TRUE tidak dicentang → OK; angka bergulir turun | — |
| 4:32–4:46 | `b1p` | Dari sini keliatan: Jakarta bulan Februari paling kecil. Tapi tunggu. Februari kan cuma dua puluh delapan hari. Jangan-jangan semua cabang juga turun, bukan cuma Jakarta? | `sheet.mark` di sel Jakarta · Feb 2026; lalu baris Feb 2026 seluruhnya disorot tipis | teks: **Cuma karena pendek?** |
| 4:46–5:06 | `b1q` | Buat ngecek, ubah tampilan nilainya jadi persen dari total baris. Sekarang tiap bulan dibagi ke tiga cabang. Di bulan lain porsi Jakarta stabil, tapi di Februari anjlok. Berarti memang Jakarta yang sepi, bukan cuma bulannya yang pendek. | Values → *Show as* → *% of row total*. Kolom Jakarta jadi persen; sel Feb paling kecil disorot. Lalu kembali ke *Default* (rupiah) | — |
| 5:06–5:17 | `b1r` | Mau lihat dari sisi lain lagi? Tuker aja: cabang ke baris, tanggal ke kolom. Ngga ada satu rumus pun yang diubah. | Kartu field `Cabang` diseret ke Rows, `Tanggal` ke Columns; pivot berbalik. Lalu kembali seperti semula | — |
| 5:17–5:34 | `b1s` | Jawaban pertama beres: Jakarta, Februari. Inget ini, nanti di bagian warna dia muncul lagi. Satu lagi: pivot ini nempel ke tabel Penjualan, jadi kalo datanya nambah, dia ikut kebaca. | Lottie `berhasil` di samping sel Jakarta · Feb; lalu panel memperlihatkan rentang `Penjualan` (disorot) | teks: **Jakarta · Feb** |

### Bab 2: QUERY (±3:57)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 5:34–5:36 | `b2kartu` | (tanpa narasi) | Kartu bab **QUERY** · *laporan satu sel* (sapuan lavender) | — |
| 5:36–5:54 | `b2a` | Pertanyaan kedua: menu paling laku di Jakarta bulan ini. Pivot bisa sih. Tapi bos nanya ini tiap pagi. Kita mau laporan tetap: rapi, udah diurutin, ditaro di satu tab, dan ngitung ulang sendiri. | Ilustrasi bos, balon *Menu paling laku di Jakarta bulan ini?* | — |
| 5:54–6:07 | `b2b` | Buat itu ada QUERY. Satu rumus, di satu sel, tapi isinya kayak kalimat perintah: pilih kolom ini, saring yang ini, kelompokin, urutin. Kayak nyuruh orang. | Latar krem: lima kata kerja muncul di tengah *pilih · saring · kelompokin · urutin · kasih judul* | — |
| 6:07–6:29 | `b2c` | Bikin tab baru, Laporan. Di sel A1, ketik sama dengan QUERY. Isian pertama: datanya dari mana. Tab Data, kolom A sampe H. Isian kedua: kalimat perintahnya, ditulis di dalam tanda kutip. Isian ketiga: angka satu, artinya baris pertama itu judul kolom. | Tab baru `Laporan` (`sheet.addtab`). `=QUERY(Data!A:H; ""; 1)` diketik; tiga isian disorot pastel bergantian (`sheet.fxmark`); kartu rumus (`code`) di bawah | teks: **data · kalimat · judul** |
| 6:29–6:39 | `b2d` | Kenapa A sampe H, bukan sampe baris terakhir? Biar baris yang ditambah nanti ikut kebaca. Inget ya, nanti sore kepake. | `Data!A:H` disorot butter | — |
| 6:39–6:55 | `b2e` | Kalimatnya mulai dari select, artinya pilih. Kolomnya disebut pake huruf: D buat nama menu. Terus sum H, jumlah omzetnya. Kata perintahnya tetap bahasa Inggris, walaupun Sheets kamu bahasa Indonesia. | `select D, sum(H)` diketik di dalam kutip; kartu kecil kepala kolom `D Nama` dan `H Omzet` di atas sel | teks: **select = pilih** |
| 6:55–6:57 | `b2f` | Enter... lho, error? | `#VALUE!` + segitiga merah, kotak merah di A1 | — |
| 6:57–6:59 | **M2** | — | *Naked Gun 33⅓, tepuk jidat* (`facepalm.mp4`, 2,0 dtk) | salah sendiri |
| 6:59–7:15 | `b2g` | Soalnya ada sum, jadi sheet bingung: ini dijumlahin per apa? Tiap kali ada sum, kolom lain di select wajib dikelompokin. Tambahin group by D, artinya kelompokin per nama menu. Nah, keluar. | Tooltip galat; lalu ` group by D` → hasil tumpah 5 baris + kepala kolom | teks: **group by = kelompokin** |
| 7:15–7:24 | `b2h` | Lima menu, lengkap sama judul kolomnya. Tapi ini masih semua cabang, semua bulan. Angkanya sampe miliaran. | Kolom angka disorot (Latte 1.238.692.000 dst.) | — |
| 7:24–7:38 | `b2i` | Saring pake where. Cabangnya Jakarta: B sama dengan Jakarta. Teksnya pake kutip satu, dan huruf besar kecilnya harus sama persis. Jakarta pake J kecil? Ngga ketemu. | ` where B = 'Jakarta'` disisipkan; kutip satu disorot. Kilas cepat: `'jakarta'` → hasil kosong → kembali `'Jakarta'` | teks: **where = saring** |
| 7:38–7:55 | `b2j` | Terus tanggalnya mulai satu Oktober. Ini yang sering bikin bingung: di QUERY, tanggal ditulis pake kata date, terus tahun-bulan-tanggal. Mau tampilan sheet kamu kayak gimana, di sini formatnya tetap begitu. | ` and A >= date '2026-10-01'`; `2026-10-01` disorot, di sebelahnya tampilan sel `01/10/2026` dicoret tipis | teks: **date 'tahun-bulan-tanggal'** |
| 7:55–8:04 | `b2k` | Sekarang angkanya cuma Jakarta, Oktober. Tapi urutannya masih abjad: Americano duluan, padahal belum tentu paling laku. | Angka bergulir turun ke angka Oktober Jakarta; urutan abjad | — |
| 8:04–8:20 | `b2l` | Urutin pake order by sum H, terus tambahin desc, artinya dari yang paling gede. Kalo asc, kebalikannya. Terakhir, judul kolomnya masih sum Omzet. Rapiin pake label, jadi Omzet Okt. | ` order by sum(H) desc` → baris bergeser (Latte naik); ` label sum(H) 'Omzet Okt'` → kepala kolom berganti | `berhasil` kecil di sudut laporan |
| 8:20–8:31 | `b2m` | Jadi: Latte paling laku, terus Kopi Susu, Americano, Matcha Latte, Cokelat. Perhatiin Americano sama Matcha. Bedanya cuma empat puluh ribu. | `sheet.mark` di baris Americano dan Matcha Latte, pil kecil *selisih 40.000* | teks: **Beda Rp40.000** |
| 8:31–8:44 | `b2n` | Satu yang sering bikin error: urutan kalimatnya ngga boleh ketuker. Select, where, group by, order by, label. Group by ditaro sebelum where? Rumusnya langsung nolak. | Kartu rumus penuh, klausa menyala berurutan; kilas: `group by` dipindah ke depan `where` → galat → kembali | — |
| 8:44–9:04 | `b2o` | Bonus. Bos kadang nanya Bandung, kadang Yogya. Daripada ngedit rumus tiap kali, taro nama cabang di satu sel, kasih dropdown kayak di video sebelumnya. Terus di rumus, kata Jakarta diganti sambungan ke sel itu pake tanda dan. | Sel `F1` diberi dropdown cabang (pola Long 1). `'Jakarta'` di rumus diganti `'"&F1&"'` | — |
| 9:04–9:17 | `b2p` | Tutup kutip dua, tanda dan, sel F satu, tanda dan, buka kutip dua lagi. Kutip satunya tetap ada. Sekarang tinggal ganti pilihan, laporannya ikut ganti. | Bagian `"&F1&"` disorot per potongan saat disebut. Pilih Bandung → hasil berubah → kembali ke Jakarta | teks: **'"&F1&"'** (kartu `code`) |
| 9:17–9:31 | `b2q` | Jadi kapan pivot, kapan QUERY? Pivot buat ngulik: geser-geser, bolak-balik sudut pandang. QUERY buat laporan tetap yang bentuknya udah pasti dan dibaca tiap hari. | Latar krem, dua kartu berdampingan di tengah: *Pivot = ngulik* · *QUERY = laporan tetap* | — |

### Bab 3: Conditional Formatting (±3:50)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 9:31–9:34 | `b3kartu` | (tanpa narasi) | Kartu bab **Conditional Formatting** · *yang penting nyala sendiri* (sapuan peach) | — |
| 9:34–9:47 | `b3a` | Pertanyaan terakhir: yang belum tembus target mana? Ini tab Target. Lima belas baris: tiap cabang, tiap menu, targetnya berapa, omzetnya berapa, sama capaiannya. | Tab `Target` A1:E16 (data dari episode `Warna`) | — |
| 9:47–10:01 | `b3b` | Omzetnya pake SUMIFS ke tab Data, khusus Oktober. Jadi angka Matcha Latte Jakarta ini, dua puluh satu juta tiga ratus ribu, sama persis kayak di QUERY tadi. | Sel D Matcha Latte Jakarta disorot; kilas kecil sel yang sama di tab `Laporan` di sampingnya | teks: **= angka QUERY** |
| 10:01–10:11 | `b3c` | Capaian itu omzet dibagi target. Di atas seratus persen, tembus. Di bawah, belum. Masalahnya, semua angkanya hitam. | Kolom Capaian disorot, bilah rumus `=D2/C2` | — |
| 10:11–10:20 | `b3d` | Dicek satu-satu pake jari, bisa sih. Tapi bos ngga mau baca angka. Dia maunya lihat warna. | Sorotan tipis berpindah baris demi baris di kolom Capaian | — |
| 10:20–10:32 | `b3e` | Ini gunanya conditional formatting: aturan warna. Kamu ngga ngewarnain sel, kamu nulis aturan kapan sel itu harus berwarna. Angkanya berubah, warnanya ikut berubah. | Latar krem: *ngewarnain sel* dicoret → *nulis aturan warna* | teks: **Aturan, bukan cat** |
| 10:32–10:51 | `b3f` | Blok kolom capaian, klik Format, Conditional formatting. Panel kanan isinya tiga: range yang diwarnain, aturannya, sama warnanya. Aturannya pilih less than, isi seratus persen. Warna merah, pake yang lembut biar angkanya tetap kebaca. | Seret E2:E16 → **Format → Conditional formatting** → panel: tiga bagian disorot bergantian (*Apply to range*, *Format rules*, *Formatting style*); *Less than* `100%`, isi koral | `panah` (chevron) di menu Format |
| 10:51–10:56 | `b3g` | Delapan sel langsung nyala. Tujuh sisanya udah tembus. | Kamera ke tabel: 8 sel Capaian koral | — |
| 10:56–11:04 | `b3h` | Tapi bos maunya satu baris penuh, biar langsung keliatan cabang mana, menu apa. | Sorotan melebar dari sel koral ke seluruh baris (petunjuk, bukan hasil) | — |
| 11:04–11:21 | `b3i` | Buat satu baris, aturan biasa ngga cukup. Pake custom formula: warnain kalo rumus ini hasilnya benar. Rumusnya ditulis buat sel kiri atas range, nanti sheet nerapin ke sel lain, geser sendiri, kayak isi-seret. | Kartu `code` `=E2<100%` di samping sel A2, panah kecil ke kanan dan ke bawah | teks: **Custom formula** |
| 11:21–11:31 | `b3j` | Blok seluruh tabel, A2 sampe E16. Rumusnya: E2 kurang dari seratus persen. Lho, kok merah semua? | *Apply to range* `A2:E16`, *Custom formula is* `=E2<100%` → kolom B–E merah semua | teks: **Lho?** |
| 11:31–11:34 | **M3** | — | *Steven He, "Emotional damage"* (`damage.mp4`, 3,27 dtk) | kena mental |
| 11:34–11:53 | `b3k` | Inget, rumusnya geser kayak isi-seret. Di kolom A dia ngecek E, bener. Tapi di kolom B dia ngecek F, kolom C ngecek G. Kolom itu kosong. Kosong dianggap nol, nol kurang dari seratus persen. Merah. | Kartu rumus per kolom: A2 → `=E2`, B2 → `=F2`, C2 → `=G2`; kolom F dan G kosong disorot lavender | — |
| 11:53–12:08 | `b3l` | Jadi kolomnya harus dikunci. Tambahin dolar di depan huruf E. Dolar di depan huruf, kolomnya dikunci. Barisnya tetap jalan: baris dua ngecek E2, baris tiga ngecek E3. | Kursor menyisipkan `$` → `=$E2<100%`; kartu: baris 2 → `$E2`, baris 3 → `$E3` | teks: **$ di depan huruf = kunci kolom** |
| 12:08–12:25 | `b3m` | Kalo dolarnya dua, di depan E dan di depan dua? Semua baris ngecek E2 doang. Baris pertama udah tembus, jadi seluruh tabel ikut... ngga ada yang merah. Salah juga. | Rumus diubah jadi `=$E$2<100%` → tidak ada warna sama sekali; sel E2 (100,2%) disorot | teks: **$E$2 = semua ngecek E2** |
| 12:25–12:32 | `b3n` | Yang bener: satu dolar, di depan huruf. Delapan baris merah, sisanya polos. | Kembali ke `=$E2<100%` → 8 baris koral penuh | — |
| 12:32–12:49 | `b3o` | Tambah aturan kedua: lebih dari sama dengan seratus persen, hijau. Kalo dua aturan kena sel yang sama, yang di atas yang menang. Di sini ngga pernah bentrok, jadi aman. | *Add another rule* `=$E2>=100%`, isi mint → 8 koral, 7 mint; daftar dua aturan di panel disorot | — |
| 12:49–13:02 | `b3p` | Satu lagi kesalahan umum: range-nya mulai baris dua, tapi rumusnya nunjuk E1. Semua warnanya geser satu baris. Keliatannya bener... padahal salah. | Kilas: rumus `=$E1<100%` → warna bergeser satu baris (baris judul ikut dicek); lalu kembali | teks: **Rumus = baris pertama range** |
| 13:02–13:21 | `b3q` | Bonus. Balik ke pivot tadi, blok angkanya, pilih color scale. Bukan merah-hijau, tapi gradasi: makin kecil makin pucat. Dan lihat, sel yang paling pucat... Jakarta, Februari. Jawaban bagian pertama, sekarang keliatan tanpa dicari. | Tab `Pivot Table 1`, blok sel angka → *Color scale* putih → mint; sel Jakarta · Feb paling pucat, `sheet.mark` | teks: **Jakarta · Feb lagi** |

### Jawaban: Sabtu sore → Senin (±1:21)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 13:21–13:36 | `j1` | Sorenya, jam setengah enam, admin nempel penjualan hari ini. Lima belas baris baru, di bawah tabel. Sekarang kita cek ketiga laporannya. Ngga ada yang diklik ulang. | `clock` *Sab 17.30*. Tab `Data` digulir ke bawah, 15 baris 31/10/2026 ditempel (`sheet.paste`) | teks: **+15 baris** |
| 13:36–13:47 | `j2` | Laporan QUERY: angkanya naik semua. Dan inget Americano sama Matcha yang bedanya cuma empat puluh ribu? Matcha Latte nyalip! | Tab `Laporan`: angka bergulir naik, baris Matcha Latte dan Americano bertukar; pil ▲ / ▼ | — |
| 13:47–13:51 | **M4** | — | *Azonto Ghost, "Oh my God, wow"* (`wow.mp4`, 3,55 dtk) | takjub |
| 13:51–14:01 | `j3` | Kenapa bisa ikut? Karena rumusnya ngambil kolom A sampe H, bukan sampe baris terakhir. Itu yang tadi pagi kita siapin. | `Data!A:H` di bilah rumus disorot butter (sama seperti `b2d`) | — |
| 14:01–14:17 | `j4` | Tab Target: omzet Matcha Latte Jakarta jadi dua puluh dua juta seratus empat puluh ribu, sama kayak di QUERY. Capaiannya lewat seratus persen, dan barisnya berubah hijau sendiri. | Tab `Target`: 96,8% → 100,6%, baris koral → mint; sorotan hijau | — |
| 14:17–14:28 | `j5` | Pivot juga. Karena dia nempel ke tabel Penjualan, baris Oktober ikut naik. Tiga laporan, satu data, semuanya update bareng. | Tab `Pivot Table 1`: baris Oct 2026 bergulir naik, gradasi warna ikut menyesuaikan | teks: **Tiga laporan, satu data** |
| 14:28–14:42 | `j6` | Senin pagi, bos buka file yang sama. Tiga pertanyaan, kejawab dalam satu menit. Dan ngga ada satu rumus pun yang diketik ulang sejak Sabtu. | `clock` *Sen 08.55*; ilustrasi bos, balon *Oke, yang merah dikejar.* | — |

### Rangkuman dan CTA (±57 dtk)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 14:42–14:56 | `r1` | Jadi, rangkumannya. Pivot table buat rekap tanpa rumus: tinggal taro yang mau dijejerin ke bawah, ke samping, sama yang dihitung. Jangan lupa kelompokin tanggal per tahun-bulan. | Latar krem, tiga kartu pastel; kartu pertama menyala | — |
| 14:56–15:08 | `r2` | QUERY buat laporan tetap di satu sel: pilih, saring, kelompokin, urutin, kasih judul. Dan ambil kolomnya utuh, biar data baru ikut. | Kartu kedua menyala + kartu `code` rumus QUERY lengkap | — |
| 15:08–15:16 | `r3` | Conditional formatting buat aturan warna. Satu baris penuh? Custom formula, satu dolar di depan huruf kolom. | Kartu ketiga + kartu `code` `=$E2<100%` | — |
| 15:16–15:39 | `cta` | Sampe sini, fondasinya udah kebangun: input yang rapi, laporan yang update sendiri. Next, kita masuk ke kerjaan beneran: HR, keuangan, sales, gudang, guru, atau data analyst. Kamu kerja di bagian apa? Tulis di komen, yang paling banyak kita bikin duluan. Subscribe, sampai jumpa! | Enam ikon jalur kerja muncul saat disebut, lalu *Subscribe* + Lottie `lonceng` | teks: **Kamu kerja di bagian apa?** |

**Urutan pangkas** bila video terasa kepanjangan (masing-masing ±15–20 dtk):
1. Buang `b1r` (tukar baris/kolom).
2. Buang `b2n` (urutan klausa); isinya pindah ke deskripsi.
3. Buang `b3p` (rumus menunjuk E1).
4. Singkat `b2o`–`b2p` (dropdown cabang) jadi satu kalimat dan rumusnya cukup di layar.

## Meme

Empat sisipan, kira-kira satu tiap 3–4 menit, hanya di momen emosi terkuat. Keempat klip sudah punya potongan di `public/video/meme/`, jadi tidak perlu memotong klip baru.

| # | Waktu | Setelah kalimat | Klip | Durasi | Suasana |
|---|---|---|---|---|---|
| M1 | 0:04 | "...bos udah nge-chat." | The Office, *No, God, please no* (`office.mp4`) | 2,65 dtk | jengkel: kerja hari Sabtu |
| M2 | 6:57 | "Enter... lho, error?" | Naked Gun 33⅓, tepuk jidat (`facepalm.mp4`) | 2,0 dtk | salah sendiri |
| M3 | 11:31 | "Lho, kok merah semua?" | Steven He, *Emotional damage* (`damage.mp4`) | 3,27 dtk | kena mental |
| M4 | 13:47 | "...Matcha Latte nyalip!" | Azonto Ghost, *Oh my God, wow* (`wow.mp4`) | 3,55 dtk | takjub |

Bab 1 sengaja tanpa meme. Rehook-nya ("335 baris?") sudah cukup dibawa kata "Eh, bentar" dan gulir cepat.

Tampilan sama dengan episode Query dan Warna: latar hitam, klip landscape di tengah (di 16:9 ±1440 px lebar, tidak dipaksa penuh layar), tanpa tulisan, subtitle, transisi, atau SFX. Watermark Vlipsy dipangkas. Suaranya disetel 1 dB di bawah narasi, lalu ikut masterisasi.

**Peringatan YouTube:** potongan film/serial (The Office, Naked Gun) lebih mungkin kena Content ID di YouTube daripada di Reels. Akibatnya monetisasi bisa dialihkan ke pemilik hak, atau suaranya dibisukan. Sumber semua klip ditulis di deskripsi. Cadangan yang lebih aman: ganti M1 dengan *Explosion* (Jos Bantes, `explosion.mp4`) dan M2 dengan *Kazoo "Who are you?"*. Klip kazoo belum dipotong dan harus dipindah ke "Kenalin: QUERY" (`b2b`).

## Cek fakta

Klaim yang sudah dicek di naskah L1-4, L1-5, dan L1-6 tidak diulang di sini. Yang baru di Long 2:

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Pivot dari tabel bernama `Penjualan` ikut membaca baris yang ditempel tepat di bawah tabel | 🟡 | Tabel biasanya melebar sendiri saat baris ditempel tepat di bawahnya. Cek apakah pivot langsung berubah. Bila tidak, `b1s` dan `j5` diganti: pivot memakai rentang `Data!A:H` (sama alasannya dengan QUERY) |
| *Summarize by* COUNTA menghitung baris, bukan menjumlah | ✅ | COUNTA = banyaknya sel terisi |
| *Show as → % of row total* di bagian Values | 🟡 | Ada di editor pivot Google Sheets (*Show as*: Default, % of row, % of column, % of grand total). Cek label persisnya |
| Mengelompokkan per *Month* saja menggabungkan bulan yang sama dari tahun berbeda | ✅ | Karena itu *Year-Month* dipakai |
| Menukar Rows/Columns dengan menyeret kartu field di panel pivot | 🟡 | Bisa juga dengan menghapus lalu menambah field. Tiruan cukup menampilkan kartu berpindah |
| Kata kunci QUERY tetap bahasa Inggris di Sheets berbahasa Indonesia | ✅ | Bahasa query terpisah dari bahasa antarmuka. Pemisah argumen `;` tetap mengikuti locale |
| Perbandingan teks di `where` peka huruf besar-kecil (`'jakarta'` tidak cocok) | ✅ | Sudah di cek fakta L1-5 |
| Literal tanggal `date 'yyyy-mm-dd'` tidak bergantung format tampilan sel | ✅ | Kolom harus tanggal asli |
| `group by` sebelum `where` = galat parse | ✅ | Urutan klausa tetap |
| `where B = '"&F1&"'` (sambung teks) di locale Indonesia | 🟡 | Tanda `&` sama. Tampilkan rumus utuh di kartu `code` |
| Custom formula `=$E$2<100%` membuat semua baris mengikuti E2 | ✅ | Rujukan mutlak tidak bergeser |
| Rumus yang menunjuk baris berbeda dari baris pertama range menggeser warna | ✅ | Bantuan Google menyebut rumus ditulis relatif terhadap sel kiri atas range |
| Dua aturan pada range yang sama: aturan teratas didahulukan | ✅ | Sama dengan L1-6 |
| *Color scale* bisa dipasang pada sel hasil pivot dan bertahan saat pivot berubah ukuran | 🟡 | Cek sekali. Bila range warna tidak ikut melebar, pakai range sedikit lebih besar dari isi pivot |
| "Tiga pertanyaan kejawab dalam satu menit" | ⚠️ jujur | Untuk bos yang membaca, bukan waktu membuatnya |

## Kebutuhan produksi (bila naskah disetujui)

- **Slug** usul `Laporan` (tanpa garis bawah), `formats: ['16x9']`, `layoutCheck: true`, `clock: 'Sab 08.10'`. Pola dan helper dari `src/episodes/antisalah/script.ts` (`T(adegan, kata)`, `PAD`, `chapter`, `badge`, `roadmap`, `illus`) dan `MEMES` dari `src/episodes/query/script.ts`.
- **Data:** pakai ulang `SALES` (`pivot/data.ts`), `pastes` 31 Okt (Query), dan tab `Target` (Warna). Uji syarat data baru di atas. Bila porsi Jakarta Februari tidak jelas paling rendah, sesuaikan bangkitan data Jakarta Feb di `data.ts` lalu jalankan ulang uji Reels yang memakainya.
- **Baru di desktop:** ikon file di wallpaper (`desktopIcons` di episode) dan kejadian klik dua kali (ikon tersorot, lalu `open` Chrome dengan dock memantul). Perubahan kecil di `src/desktop/Desktop.tsx` + `layout.ts`.
- **Baru di Sheets:**
  - pivot: *Summarize by* (SUM ↔ COUNTA), *Show as % of row total*, menukar baris/kolom, pilihan *Month* vs *Year-Month* di submenu;
  - CF: *Color scale*, daftar dua aturan di panel, rumus `$E$2` dan `$E1` (dievaluasi mesin, bukan warna tempelan);
  - QUERY: galat urutan klausa, string hasil sambungan `&` dari sel dropdown.
- **Dipakai ulang:** panel pivot dan date group (Pivot), mesin QUERY + kartu rumus (Query), panel CF + `$` (Warna), `notif`, `sheet.mark`, `sheet.fxmark`, `sheet.paste`, `clock`, `goTab`, Lottie `panah`, `panah-lengkung`, `berhasil`, `lonceng`.
- **Meme:** empat potongan yang sudah ada (`office`, `facepalm`, `damage`, `wow`). Ukuran tampil klip di 16:9 perlu diatur (lebih kecil dari penuh layar).
- **Uji:** `test/laporan.test.ts` (angka benang merah, syarat data baru, Matcha nyalip, hanya satu baris berganti warna, `$E$2` tanpa warna, Jakarta Feb terendah dan paling pucat) + uji tata letak landscape.
- **Render panjang:** `node scripts/render.mjs Laporan 16x9 --chunks 12`.

## Catatan suara (Achird)

- `style` dan `phases` dari `src/episodes/antisalah/voice.json`, `medium` "YouTube tutorial, relaxed and unhurried".
- Pelafalan (fonetik di `delivery`, bukan di narasi):
  - QUERY "kwé-ri";
  - SUMIFS "sam-ifs", COUNTA "kaun-ta";
  - select "se-lek", where "wer", group by, order by, label "lé-bel", sum "sam", desc "desk", asc "ask";
  - Pivot table, Insert, Create, rows, columns, values, filters, Grand Total, conditional formatting, less than, custom formula, color scale (bahasa Inggris);
  - "dolar" (bukan "dollar sign"); "E2" dibaca "i dua", "F1" dibaca "ef satu".
- Angka diucapkan sebagai kata; subtitle menampilkannya sebagai digit (`subWords`).
- Nada per fase:
  - hook: `h1` lelah dan pasrah (meme M1 yang meledakkan), `h2` cepat menghitung permintaan, `h3` menggantung sebelum "lima ribu baris", lalu bercanda di "Sabtu yang tenang, bubar";
  - `q1`: penasaran dan menggoda;
  - bab: penjelas yang sabar dan bersemangat; kaget di "Eh, bentar", "lho, error?", "Lho, kok merah semua?"; ragu-ragu menyelidik di `b1p` ("Tapi tunggu..."); menirukan bos di "yang ngga promo aja deh";
  - jawaban: bercerita pelan di "Sorenya...", seru di "nyalip!", puas di `j6`;
  - rangkuman: tenang; CTA: hangat dan mengundang.

## Judul dan deskripsi YouTube (draf)

**Judul:** Dari 5.000 Baris Jadi Laporan yang Update Sendiri (Pivot Table, QUERY, Conditional Formatting)

**Deskripsi:**

> Bos minta tiga laporan buat rapat Senin, datanya 5.000 baris. Ngga usah nulis 33 rumus.
>
> Di video ini kita bikin laporan yang jalan sendiri di Google Sheets: Pivot Table buat rekap per bulan per cabang, QUERY buat laporan satu sel yang ngitung ulang sendiri, dan Conditional Formatting biar yang belum tembus target langsung merah. Lengkap sama kesalahan yang paling sering: tanggal masih teks, error group by, sama lupa tanda dolar.
>
> (bab di sini)
>
> Contekan rumus:
> =QUERY(Data!A:H; "select D, sum(H) where B = 'Jakarta' and A >= date '2026-10-01' group by D order by sum(H) desc label sum(H) 'Omzet Okt'"; 1)
> Custom formula: =$E2<100%
>
> Belum nonton bagian input? Tonton dulu Long 1: Sheet Input Anti-Salah.
>
> Seri Fondasi Kerja Google Sheets. Semua data di video fiktif.
> Meme: The Office (NBC), The Naked Gun 33⅓ (Paramount), Steven He, Azonto Ghost · via Vlipsy

## Yang perlu Anda putuskan saat review

1. **Durasi ±15 menit** sudah pas? Bila terasa kepanjangan, ada urutan pangkas (sampai ±14 menit).
2. **Empat meme** (Office, tepuk jidat, Emotional damage, wow) sudah pas? Atau dua klip film diganti meme kreator supaya lebih aman dari Content ID (lihat *Peringatan YouTube*)?
3. **Bonus dropdown cabang di QUERY** (`b2o`–`b2p`) dipertahankan? Ini bagian paling teknis (kutip satu di dalam kutip dua).
4. **CTA** ke pilihan jalur kerja (sesuai path: long 2 → pilih jalur), atau ke Reels L1-7 hari kerja?
5. **Ikon desktop**: `Penjualan Kopi Senja` + dua file pengecoh sudah pas? Notifikasi bos pakai gaya notifikasi macOS (ikon Gmail), atau aplikasi chat lain?
6. **Slug** `Laporan` setuju?

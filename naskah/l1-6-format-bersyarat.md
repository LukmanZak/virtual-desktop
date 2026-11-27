# Naskah Reels L1-6: "Biar yang penting kelihatan duluan"

Status: **draf 1 untuk direview** (27 Nov 2026). Belum ada kode episode, TTS, atau render.

Ini modul keenam Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md). Episode ini menyambung langsung CTA L1-5 QUERY ("biar angka yang penting nyala sendiri, kayak yang nyalip barusan"), yang menampilkan baris Matcha Latte berubah mint. Ini Reels terakhir dari sisi **laporan** (L1-4 → L1-6), jadi sesudahnya Long 2 "Dari data ke laporan" bisa dibuat.

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920). Kamera zoom ke bagian virtual desktop yang sedang dipakai |
| Durasi | 168 kata. Dengan kecepatan Achird di L1-5 (±1,9 kata/dtk), narasinya ±88 dtk. Ditambah 3 meme (±5,8 dtk) dan jeda visual, totalnya **±1:40** |
| Suara | **Achird** (TTS Gemini), tanpa wajah, gaya `voice.json` sama dengan `Query`. Bos tampil sebagai ilustrasi `ilus-bos` (tata letak portrait). Saat meme tampil, narasi **berhenti** dan yang terdengar suara asli meme |
| Meme | **3 sisipan** dari `naskah/meme/`, dipilih dari suasana adegan: kewalahan (hook), panik karena merah semua (rehook), takjub karena baris berubah sendiri (jawaban). Meme pertama tayang di **detik ±3**. Detailnya di bagian *Meme* |
| Kasus | File Kopi Senja yang sama dengan L1-4 dan L1-5. Tab baru `Target`: target omzet **Oktober 2026** per cabang per menu (15 baris). Kolom omzet dihitung dari tab `Data`. Waktunya Sabtu 31 Okt 2026 pagi, saat data baru sampai 30 Okt. Bos bertanya **"yang belum tembus target mana?"**. Sore harinya penjualan 31 Okt ditempel (15 baris, sama dengan L1-5) |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook (+ meme *Explosion*) → Tanya/tunda → Bongkar (aturan nilai, satu sel) → Rehook (custom formula, merah semua, + meme *No, God, please no*) → Bongkar (kunci `$`) → Bongkar (aturan hijau) → Jawaban (data sore masuk, baris berubah hijau sendiri, + meme *Oh my God, wow*) → Pelajaran → CTA |
| Beda dengan episode lain | L1-4 dan L1-5 **menghitung** laporan. Episode ini **menampilkan** laporan supaya jawabannya terlihat tanpa dibaca. Kesalahan yang paling sering terjadi, yaitu lupa `$` di custom formula, sengaja dijadikan rehook |

**Ide besar:** conditional formatting = aturan warna yang ikut berubah saat angkanya berubah. Aturan biasa mewarnai **satu sel**. Untuk mewarnai **satu baris penuh** dipakai custom formula, dan kolom yang dicek dikunci dengan `$`. Benang merahnya adalah **warna tabel Target**:

**hitam semua → 8 sel Capaian merah → seluruh tabel merah (lupa `$`) → 8 baris merah, 7 hijau → data 31 Okt masuk → Matcha Latte Jakarta jadi hijau (7 merah, 8 hijau)**

Alurnya mengalir tanpa nomor:
- bos bertanya, kamu mengecek 15 baris pakai jari → aturan *less than 100%* di kolom Capaian;
- bos ingin satu baris penuh → custom formula `=E2<100%` di seluruh tabel → merah semua → kunci jadi `=$E2<100%`;
- aturan kedua untuk yang sudah tembus (hijau) → sore hari data masuk → satu baris berganti warna sendiri.

## Data di layar

Tab `Target`, rentang A1:E16. Kolomnya **Cabang (A) | Menu (B) | Target (C) | Omzet (D) | Capaian (E)**.
- **Target** diketik (fiktif, angka bulat).
- **Omzet** = `SUMIFS` ke tab `Data` (cabang, menu, tanggal ≥ 1 Okt 2026), dihitung mesin rumus dari `SALES` di `src/episodes/pivot/data.ts`. Rumus ini tidak dibahas di video.
- **Capaian** = `=D2/C2`, format `0,0%`.

Angka dihitung dari `SALES` pada 27 Nov 2026:

| Cabang | Menu | Target | Omzet s/d 30 Okt | Capaian pagi | Omzet s/d 31 Okt | Capaian sore | Warna |
|---|---|---|---|---|---|---|---|
| Bandung | Latte | 38.000.000 | 38.080.000 | 100,2% | 39.592.000 | 104,2% | hijau |
| Bandung | Kopi Susu | 32.000.000 | 30.325.000 | 94,8% | 31.325.000 | 97,9% | merah |
| Bandung | Americano | 19.000.000 | 17.930.000 | 94,4% | 18.634.000 | 98,1% | merah |
| Bandung | Matcha Latte | 18.000.000 | 18.330.000 | 101,8% | 18.960.000 | 105,3% | hijau |
| Bandung | Cokelat | 15.000.000 | 14.092.000 | 93,9% | 14.560.000 | 97,1% | merah |
| Jakarta | Latte | 45.000.000 | 46.060.000 | 102,4% | 47.824.000 | 106,3% | hijau |
| Jakarta | Kopi Susu | 38.000.000 | 35.350.000 | 93,0% | 36.800.000 | 96,8% | merah |
| Jakarta | Americano | 21.000.000 | 21.340.000 | 101,6% | 22.000.000 | 104,8% | hijau |
| **Jakarta** | **Matcha Latte** | **22.000.000** | **21.300.000** | **96,8%** | **22.140.000** | **100,6%** | **merah → hijau** |
| Jakarta | Cokelat | 16.000.000 | 16.302.000 | 101,9% | 16.822.000 | 105,1% | hijau |
| Yogyakarta | Latte | 30.000.000 | 30.884.000 | 102,9% | 32.144.000 | 107,1% | hijau |
| Yogyakarta | Kopi Susu | 27.000.000 | 24.525.000 | 90,8% | 25.825.000 | 95,6% | merah |
| Yogyakarta | Americano | 14.000.000 | 14.806.000 | 105,8% | 15.466.000 | 110,5% | hijau |
| Yogyakarta | Matcha Latte | 16.000.000 | 14.940.000 | 93,4% | 15.600.000 | 97,5% | merah |
| Yogyakarta | Cokelat | 13.000.000 | 11.960.000 | 92,0% | 12.532.000 | 96,4% | merah |

Pagi: 7 hijau, 8 merah. Sore: 8 hijau, 7 merah.

Syarat data (diuji, karena adegan 6 bergantung padanya):

| Syarat | Kenapa |
|---|---|
| Omzet tiap baris = `SUMIFS` mesin rumus (Jakarta/menu, tanggal ≥ 1 Okt 2026) | Angka di layar dihitung, bukan diketik |
| Omzet Jakarta = angka laporan L1-5 (Matcha 21.300.000 → 22.140.000, Americano 21.340.000 → 22.000.000) | File yang sama terus tumbuh; penonton L1-5 mengenali angkanya |
| **Hanya** Matcha Latte Jakarta yang berganti warna saat data 31 Okt masuk | Perubahan yang ditunjuk narasi cuma satu, jadi mata penonton tidak terpecah |
| Tidak ada capaian yang persis 100,0% | Tidak ada perdebatan "100% itu merah atau hijau" |
| Pagi dan sore ada baris merah di ketiga cabang | Warna tidak mengelompok per cabang, jadi warna memang dibutuhkan untuk menemukannya |

Aturan di panel *Conditional format rules* (keadaan akhir):

```
Apply to range: A2:E16
1. Custom formula is  =$E2<100%    isi koral pastel
2. Custom formula is  =$E2>=100%   isi mint pastel
```

Warna memakai pastel proyek (koral/peach untuk belum, mint untuk sudah), bukan merah dan hijau terang bawaan Sheets. Teks tetap gelap supaya angka terbaca.

## Adegan

Waktu perkiraan dari kecepatan Achird di L1-5 (±1,9 kata/dtk) ditambah jeda kecil. Judul layar memakai gaya **Label pastel** (`ttl` variant 1) dan **sengaja berbeda dari subtitle**. Posisi judul mengikuti aturan tata letak `CLAUDE.md`: klik di menu, bilah rumus, atau panel → judul **bawah**; tampilan seluruh tabel → judul **atas**, satu baris. Angka di VO ditulis sebagai kata supaya dibaca TTS; subtitle menampilkannya sebagai digit ("100%", "E2"). Baris **M1–M3** adalah sisipan meme: narasi diam, layar polos (latar hitam, klip di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi atau SFX), dan suara asli meme terdengar.

| # | Durasi | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1a | 3 dtk | HOOK | Bos cuma nanya: yang belum tembus target mana? | — | Detik 0 langsung tampil ilustrasi bos (`ilus-bos`), balon *Yang belum tembus target mana?*. Di belakangnya tab `Target` setengah tampak: 15 baris angka hitam putih |
| M1 | 1,6 dtk | MEME (kewalahan) | — *(suara meme: ledakan)* | — | **Jos Bantes, *Explosion*** (`vlipsy-jos-bantes-explosion-meme`), klip utuh 1,6 dtk. Tayang **detik ±3,0–4,6** |
| 1b | 6 dtk | HOOK | Lima belas baris, semua angkanya hitam. Kamu cek satu-satu pakai jari, sambil berdoa nggak ada yang kelewat. | 15 baris / dicek satu-satu (atas) | Kamera di seluruh tabel. Kursor turun baris demi baris di kolom Capaian; tiap baris disapu sorotan tipis sebentar (`sheet.mark` kecil yang berpindah), cepat dan agak tergesa |
| 2 | 8 dtk | TANYA / TUNDA | Gimana kalau yang belum tembus merah sendiri, yang udah tembus hijau sendiri, dan warnanya ganti sendiri tiap angkanya berubah? | Nyala sendiri? (atas) | Tabel diam. Pada "merah sendiri" satu baris berkedip koral, lalu pada "hijau sendiri" satu baris berkedip mint (cuplikan hasil akhir, ±0,6 dtk, lalu hilang). Jawaban belum diberikan |
| 3 | 10 dtk | BONGKAR | Namanya conditional formatting. Blok kolom Capaian, klik Format, Conditional formatting. Pilih less than, seratus persen, warna merah. | Format → Conditional formatting (bawah) → less than 100% (bawah) | Seret E2:E16 → menu **Format** → **Conditional formatting** (label menu sudah ada di `Format`). Panel *Conditional format rules* terbuka di kanan: *Apply to range* `E2:E16`, dropdown *Format cells if…* → **Less than**, nilai `100%`, *Formatting style* isi koral. Kamera pindah ke tabel: **8 sel Capaian** menyala koral |
| 3b | 3 dtk | BONGKAR | Tapi bos maunya satu baris penuh, bukan cuma angkanya. | Satu baris penuh (atas) | Tabel penuh; sel koral di kolom E diberi sorotan, lalu sorotan tipis melebar ke seluruh baris (petunjuk, bukan hasil) |
| 4a | 7 dtk | REHOOK | Blok seluruh tabel, ganti ke custom formula: sama dengan E2 kurang dari seratus persen. Lho, kok merah semua? | Custom formula (bawah) → Lho? (atas) | Di panel: *Apply to range* diganti `A2:E16`, dropdown → **Custom formula is**, diketik `=E2<100%`. Kamera mundur ke tabel: **seluruh kolom B–E merah**, kolom A merah hanya di 8 baris yang memang belum tembus |
| M2 | 2,2 dtk | MEME (panik) | — *(suara meme: "No, God, please no… NOOO!")* | — | **The Office, *No, God, please no*** (`office.mp4` yang sudah dipotong untuk episode Query, 2,2 dtk). Panik melihat seluruh laporan merah |
| 4b | 8 dtk | BONGKAR | Rumusnya ikut geser ke kanan. Kolom B ngecek kolom F, yang kosong. Kunci kolomnya pakai dolar: dolar E2. | Rumus ikut geser (atas) → $ = kunci kolom (bawah) | Kartu rumus kecil (cap style `code`) di atas sel B2: `=E2<100%` berubah menjadi `=F2<100%` dengan panah geser ke kolom F yang kosong (kolom F disorot lavender). Kembali ke panel: kursor menyisipkan `$`, jadi `=$E2<100%`. Tabel: hanya **8 baris** merah penuh |
| 5 | 6 dtk | BONGKAR | Tambah satu aturan lagi: lebih dari sama dengan seratus persen, warna hijau. | + aturan hijau (bawah) | Panel: **Add another rule**, `=$E2>=100%`, isi mint. Kamera mundur ke tabel: **7 baris mint, 8 koral**, berselang-seling di ketiga cabang |
| 6a | 6 dtk | JAWABAN | Sorenya, penjualan hari ini masuk. Matcha Latte Jakarta tembus target. Barisnya hijau sendiri! | +15 baris (atas) → Hijau sendiri! (atas) | Jam bilah menu *Sab 17.30* (`clock`). Tab `Data` digulir ke bawah, 15 baris 31/10/2026 ditempel (`sheet.paste`, sama dengan L1-5). Kembali ke `Target` (`goTab`): angka Omzet bergulir naik, Capaian Matcha Latte Jakarta 96,8% → **100,6%**, baris berganti koral → mint. Sorotan hijau di baris itu. Kursor diam di luar tabel |
| M3 | 2,0 dtk | MEME (takjub) | — *(suara meme: "Oh my God… wow!")* | — | **Azonto Ghost, *Oh my God, wow*** (`wow.mp4` dari episode Query, 2,0 dtk) |
| 6b | 3 dtk | JAWABAN | Bos tinggal lihat warnanya. Satu detik. | Satu detik (atas) | Ilustrasi bos sebentar (±1,5 dtk) dengan balon *Oke, yang merah dikejar.*, lalu tabel berwarna diam |
| 7 | 7 dtk | PELAJARAN | Jadi, aturan biasa buat satu sel. Mau satu baris penuh? Custom formula, kolomnya dikunci pakai dolar. | Satu sel vs satu baris (atas) | Latar krem (`kinbg`). Dua kartu berdampingan: *Less than 100%* → satu sel koral; `=$E2<100%` → satu baris koral, dengan `$` disorot butter |
| 8 | 7 dtk | CTA | Next: ngitung hari kerja tanpa buka kalender, libur Natal ikut dihitung. Follow biar nggak ketinggalan! | Next: hari kerja (atas) → Follow (atas) | Kalender kecil Desember 2026 muncul di atas tabel, tanggal 24 dan 25 bertanda merah (pengantar L1-7, belum dijelaskan caranya). Lalu latar krem, judul *Follow*, Lottie `lonceng` |

**Hitungan kata:** 8 + 17 + 19 + 17 + 9 + 18 + 18 + 12 + 13 + 6 + 16 + 15 = **168 kata**, ditambah ±5,8 dtk meme.

Jika durasinya lewat ±1:45 setelah TTS, pangkas dengan urutan ini:
1. Adegan 1b: buang "sambil berdoa nggak ada yang kelewat". Hemat 5 kata.
2. Adegan 6b: buang seluruhnya (warna baris sudah menjawab). Hemat 7 kata.
3. Adegan 3: buang "klik Format, Conditional formatting" dari VO (menunya tetap terlihat di layar). Hemat 4 kata.

**Nama fitur tidak diterjemahkan.** VO menyebut *conditional formatting*, *less than*, dan *custom formula* persis seperti label di Sheets berbahasa Inggris, supaya penonton bisa menemukannya. Artinya disampaikan lewat judul layar dan hasilnya.

## Meme

Ada tiga sisipan, kira-kira satu tiap 30 detik. Pilihannya mengikuti suasana adegan, bukan sekadar lucu:

| Suasana | Meme |
|---|---|
| kewalahan, kepala mau meledak | *Explosion* |
| panik / ngeri | The Office *No, God, please no* |
| takjub | Azonto *Oh my God, wow* |
| (cadangan) konyol, salah sendiri | Naked Gun tepuk jidat |

| # | Saat | Klip (`naskah/meme/`) | Durasi dipakai | Suasana |
|---|---|---|---|---|
| M1 | Hook, detik ±3,0–4,6, setelah pertanyaan bos | `vlipsy-jos-bantes-explosion-meme-9K8CxpwL.mp4` | 1,6 dtk (utuh) | Kewalahan: 15 baris angka dan bos menunggu |
| M2 | Rehook, setelah "Lho, kok merah semua?" | `vlipsy-the-office-no-god-please-no-6FjfMTG8.mp4` | ±2,2 dtk (potongan teriakan yang sama dengan Query) | Panik: seluruh laporan merah |
| M3 | Adegan 6, setelah "Barisnya hijau sendiri!" | `vlipsy-azonto-ghost-oh-my-god-wow-tLKt74zE.mp4` | ±2,0 dtk (potongan "wow" yang sama dengan Query) | Takjub: baris berganti warna tanpa disentuh |

**Catatan pengulangan:** M2 dan M3 sudah dipakai di L1-5. Bila ingin semuanya baru, M2 bisa diganti **Naked Gun tepuk jidat** (suasananya jadi "konyol, salah sendiri" karena lupa `$`), dan M3 bisa diganti ***A Few Moments Later*** di peralihan pagi ke sore (suasananya jadi "lompat waktu", bukan takjub).

Tampilan meme sama dengan episode Query: latar hitam, klip landscape 1080×541 di tengah, tanpa tulisan, tanpa subtitle, tanpa transisi dan SFX, watermark Vlipsy dipangkas, dan suaranya 1 dB di bawah narasi lalu ikut masterisasi −14 LUFS. *Explosion* belum punya potongan di `public/video/meme/`, jadi perlu ditambahkan ke `scripts/meme.mjs` (utuh, 1,65 dtk).

## Sorotan dan ilustrasi

| Saat | Sorotan / aset | Fungsi |
|---|---|---|
| Adegan 1a, 6b | `ilus-bos` (kejadian `illus`, portrait) | Pertanyaan bos dan reaksinya |
| Adegan 1b | sorotan tipis berpindah baris demi baris di kolom E | Cara manual: cek pakai jari |
| Adegan 4b | sorotan lavender di kolom F yang kosong + kartu `=E2<100%` → `=F2<100%` | Alasan "merah semua" terlihat, bukan cuma diucapkan |
| Adegan 6a | kotak hijau di baris Matcha Latte Jakarta (pil **▲ 100,6%**) | Satu-satunya baris yang berganti warna |

Lottie `lonceng` (CTA) mengikuti pola episode sebelumnya. Tidak ada Lottie lain; warna tabel sudah cukup ramai.

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan dan bantuan Google; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum produksi. Semuanya bisa dicek di satu sheet uji dalam ±5 menit.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Menu **Format → Conditional formatting** membuka panel *Conditional format rules* di kanan, dengan *Apply to range*, *Format rules*, *Formatting style*, tab *Single color* / *Color scale* | ✅ | [Bantuan Google: Apply conditional formatting rules](https://support.google.com/docs/answer/78413) |
| Kondisi **Less than** dengan nilai `100%` berlaku untuk sel berformat persen | 🟡 | Kemungkinan besar bisa. Bila tidak, isi `1` dan VO tetap "seratus persen" (judul layar ikut `1` = 100%) |
| Custom formula ditulis untuk **sel kiri atas** rentang, lalu bergeser relatif ke sel lain | ✅ | Bantuan Google menyebut perlu `$` supaya rujukan tidak bergeser |
| `=E2<100%` di rentang A2:E16 → kolom B mengecek F, C mengecek G, dst. Sel kosong dianggap 0, jadi `0<100%` benar dan **kolom B–E merah semua** | 🟡 | Logikanya pasti bergeser. Yang perlu dicek hanya apakah sel kosong memang dibaca 0 (hampir pasti ya). Bila tidak, gejalanya jadi "cuma kolom A yang merah" dan VO adegan 4a diganti "Lho, kok cuma kolom pertama?" |
| Literal persen `100%` di dalam custom formula | 🟡 | Sheets menerima `100%` sebagai angka 1 di rumus. Cadangan: `=$E2<1` |
| `=$E2<100%` mengunci kolom, baris tetap relatif | ✅ | |
| Dua aturan pada rentang sama: aturan yang lebih atas didahulukan | ✅ | Di episode ini keduanya tidak pernah benar bersamaan, jadi urutannya tidak berpengaruh |
| Warna ikut berubah otomatis saat nilai berubah (data baru ditempel di `Data`, SUMIFS menghitung ulang) | ✅ | Ini janji adegan 6a |
| Penonton Sheets berbahasa Indonesia melihat label menu berbeda (*Format → Format bersyarat*, *Rumus kustom adalah*) | ⚠️ | Virtual desktop memakai antarmuka bahasa Inggris seperti episode sebelumnya. Bisa ditulis di caption |

## Kebutuhan produksi (bila naskah disetujui)

- **Sheets: panel *Conditional format rules*** (sudah tercatat di lampiran path belajar). Panel kanan dengan *Apply to range*, dropdown kondisi (cukup *Less than*, *Greater than or equal to*, *Custom formula is*), kotak nilai/rumus, pilihan isi warna, tombol *Done* dan *Add another rule*. Kejadian baru di `state.ts`: `sheet.cf.open`, `sheet.cf.range`, `sheet.cf.cond`, `sheet.cf.value` (ketik), `sheet.cf.fill`, `sheet.cf.add`. Penyelesai target di `resolve.ts` untuk bagian-bagian panel (harus sempit untuk irisan portrait ±607 px).
- **Pewarnaan dievaluasi, bukan digambar manual.** Tiap sel di rentang aturan dievaluasi dengan mesin rumus memakai rujukan yang **digeser relatif** dari sel kiri atas (aturan `$` sama dengan isi-seret). Dengan begitu adegan "merah semua" adalah hasil mesin, bukan warna tempelan.
- **Mesin rumus:** literal persen (`100%`), `DATE` atau kriteria tanggal untuk SUMIFS bulan Oktober (`DATE` juga dibutuhkan L1-7).
- **Uji (`test/format-bersyarat.test.ts`):** Omzet = SUMIFS per baris; tepat 8 merah/7 hijau pagi dan 7/8 sore; hanya Matcha Latte Jakarta yang berganti; `=E2<100%` tanpa `$` mewarnai seluruh B–E; tidak ada capaian 100,0%. Uji tata letak seperti episode Query (panel kanan, judul bawah).
- **Data:** pakai ulang `SALES` dan `pastes` 31 Okt dari episode Query; tab `Target` ditulis sekali di `src/episodes/<slug>/data.ts`.
- **Meme:** tambah *Explosion* ke `scripts/meme.mjs`; pakai ulang `office.mp4` dan `wow.mp4`.
- **Slug episode:** usul `Warna`, portrait saja, `layoutCheck: true`, `hideDock: true`, `clock: 'Sab 08.10'`.

## Catatan suara (Achird)

- `style` sama dengan `src/episodes/query/voice.json`, `delivery` per adegan.
- Pelafalan: **conditional formatting** "kon-di-syo-nal for-me-ting", **less than** "les den", **custom formula** "kas-tem for-myu-la", **E2** "i dua", **dolar** (bukan "dollar sign"), **follow**, **next**.
- Nada per adegan:
  - 1a: menirukan bos, datar dan menuntut (meme M1 yang memberi ledakan);
  - 1b: tergesa-gesa dan sedikit panik, makin cepat di "satu-satu pakai jari";
  - 2: penasaran dan menggoda, berirama di tiga "sendiri";
  - 3: yakin, seperti membuka trik; tiap langkah menu seperti mencentang daftar;
  - 3b: santai, sedikit mengeluh menirukan keinginan bos;
  - 4a: percaya diri saat mengetik rumus, lalu kaget di "Lho, kok merah semua?" (meme M2 menyambung);
  - 4b: tenang menjelaskan, tekanan di "geser" dan "dolar";
  - 5: cepat dan ringan;
  - 6a: bercerita pelan di "Sorenya…", seru di "hijau sendiri!" (meme M3 menyambung);
  - 6b: puas, santai;
  - 7: tenang dan jelas, jeda di tanda tanya;
  - 8: ceria dan mengundang.

## Caption Instagram

Caption ditulis terpisah dari narasi. Video sudah menunjukkan caranya; caption memberi alasan untuk menyimpan dan berkomentar.

```
Rumus benar, tapi seluruh tabel jadi merah? Hampir pasti kurang satu tanda: $ 💸

Contekan (blok A2:E16 → Format → Conditional formatting → Custom formula is):
🟥 =$E2<100%
🟩 =$E2>=100%
Ganti E dengan kolom yang mau dicek. Dolar di depan huruf = kolomnya dikunci, barisnya tetap jalan.

Sheets kamu bahasa Indonesia? Menunya: Format → Format bersyarat → Rumus kustom adalah.

Laporan kamu paling butuh warna di kolom apa? Tulis di komen 👇
Simpan biar nggak nyari lagi.

Seri Fondasi Kerja Google Sheets, eps 6 · data fiktif
Meme: Jos Bantes, The Office (NBC), Azonto Ghost · via Vlipsy

#googlesheets #spreadsheet #tipskerja #conditionalformatting #adminkantor
```

## Alternatif hook

- "Satu tanda dolar ini bikin seluruh laporan merah." (hook dari kesalahan, rehook jadi pembuka)
- "Laporan yang nunjukin masalahnya sendiri, tanpa dibaca."

## Yang perlu Anda putuskan saat review

1. **Skala warna (color scale)** ada di path belajar, tetapi tidak masuk naskah ini supaya alurnya tetap satu benang (satu sel → satu baris). Usul saya: pindahkan ke **Long 2** sebagai heatmap pivot cabang × bulan, karena di sana sel Jakarta Februari dari L1-4 langsung terlihat paling pucat. Bila tetap ingin di Reels ini, sisipkan adegan 5b (±5 dtk): "Mau gradasi? Pilih color scale: makin hijau, makin dekat target." di kolom Capaian.
2. **Meme:** *Explosion* di hook, lalu *No, God, please no* dan *Oh my God, wow* yang sudah tampil di L1-5. Tetap begini, atau M2/M3 diganti tepuk jidat dan *A Few Moments Later* supaya tidak berulang?
3. **Rehook "merah semua"** bergantung pada perilaku sel kosong (🟡). Bila uji menunjukkan gejalanya "cuma kolom pertama", rehook-nya tetap jalan dengan kalimat lain. Setuju diuji dulu sebelum produksi?
4. **Payoff data sore** mengulang pola L1-5 (data 31 Okt ditempel, laporan ikut berubah). Pola ini sengaja dipakai sebagai benang file yang sama. Atau payoff-nya diganti bos yang langsung menunjuk baris merah tanpa menunggu sore?
5. **CTA** mengarah ke L1-7 ("hitung hari kerja, libur Natal ikut dihitung"). Setuju?

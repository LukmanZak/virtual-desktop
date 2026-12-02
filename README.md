# Virtual Desktop

Desktop macOS tiruan yang dirender dengan kode (Remotion 4.0.543, React 18) untuk membuat konten tutorial: Google Sheets, Docs, Apps Script, Drive, dan Excel dalam satu layar. **Satu naskah episode otomatis menjadi dua video**: landscape 1920×1080 dan portrait 1080×1920 (di portrait kamera memperbesar ke bagian yang sedang dikerjakan, jadi layar penuh oleh aplikasinya).

Ini bukan rekaman layar: semua jendela digambar ulang dengan kode, jadi tidak ada data pribadi di layar dan semuanya bisa diatur ulang.

## Mulai cepat

```powershell
npm install
npm run studio                      # pratinjau di Remotion Studio
node scripts/render.mjs Rapor both  # render + masterisasi audio -> out/rapor-16x9.mp4, out/rapor-9x16.mp4
```

Episode yang ada (tiap episode terdaftar otomatis dalam dua format, id `<Slug>-16x9` dan `<Slug>-9x16`):

| Slug | Isi | Durasi |
|---|---|---|
| `Rapor` | Cara membuat rapor otomatis: rumus di Sheets, template Docs, skrip Apps Script, PDF per siswa di Drive | ±87 dtk |
| `Demo` | Google Sheets dan Excel berdampingan (uji multi-jendela dan skin Excel) | ±16 dtk |
| `Dashboard` | Dashboard pastel untuk tim konten di Google Sheets (kartu KPI, 2 grafik, top 5, dropdown), **dengan suara Achird**; portrait adalah format utamanya | ±82 dtk |
| `Senin` | Dashboard terkirim otomatis tiap Senin: Apps Script (ambil angka + grafik, laporan PDF dari template Docs, `MailApp`, pemicu mingguan), Gmail, panel Triggers, dialog izin; suara Achird, portrait | ±77 dtk |
| `Validasi` | L1-2 "Cegah salah ketik sebelum terjadi": dropdown cabang berwarna, aturan angka + tolak isian, checkbox; SUMIFS yang sama 97 → 260 → 300; suara Achird, portrait saja | ±101 dtk |
| `Otomatis` | **Video YouTube landscape (16:9 saja)**: dashboard dibangun dari nol di Sheets (data, dropdown, SUMIFS, kartu, grafik, top 5) → template Docs → Apps Script → izin → email terkirim → jadwal Senin; hook visual, suara Achird ekspresif | ±9,5 mnt |
| `Pivot` | L1-4 "Ringkas 5.000 baris": Insert → Pivot table, baris/kolom/nilai, kelompok tanggal per bulan, filter Promo; bos sebagai ilustrasi (`illus` portrait); suara Achird, portrait saja | ±105 dtk |
| `Query` | L1-5 "Satu rumus pengganti filter, sort, dan rekap": QUERY select/where/group by/order by/label dibangun per klausa (kartu rumus multi-baris), data sore ditempel dan laporan berubah sendiri; 4 sisipan meme (`meme`); suara Achird, portrait saja | ±107 dtk |
| `Laporan` | **Long 2 YouTube (16:9 saja)** "Dari Data ke Laporan": dibuka di desktop (ikon file `desk`, notifikasi chat bertumpuk `slot`), pivot (COUNTA, % of row total, filter, tukar baris/kolom `sheet.pvswap`), QUERY dengan sel F1 (`'"&F1&"'`), conditional formatting (`$E2`, `$E$2`, `$E1`, color scale `sheet.cfscale`), data sore masuk → tiga laporan berubah; 4 meme landscape; suara Achird | ±15 mnt |
| `HariKerja` | L1-7 "Hitung hari kerja tanpa kalender": kalender besar (`hkcal`), tab Libur (25 tanggal SKB 2026), WORKDAY + `$`, WORKDAY.INTL `"0000001"` (kartu `wkcode`), NETWORKDAYS, bonus EOMONTH/EDATE/DATEDIF (`bonus`); kartu rumus bagian menyala (`fxparts`); mesin rumus bertanggal (`SheetCfg.dates`); 4 meme; suara Achird, portrait saja | ±111 dtk |
| `Teks` | L1-8 "Rapiin teks hasil copy-paste": dibuka di desktop (notifikasi chat bos `notif` diklik, sasaran `notif:<slot>`), TRIM + PROPER, REGEXREPLACE (angka -> `#VALUE!`, `&""`), awalan 62, HYPERLINK wa.me (sel tautan biru, pratinjau `sheet.linkpop`) -> tab tiruan WhatsApp Web (aplikasi `web`, `kind: 'whatsapp'`), bonus UNIQUE 8 -> 7; titik spasi `sheet.spaces`; kartu rumus dua baris + label (`fxparts` `\n`/`tag`); CTA jalur (`jalur`), sebelum/sesudah (`teksba`); 3 meme; suara Achird, portrait saja | ±128 dtk |
| `Master` | D1 "Satu kode, satu barang" (jalur Gudang): dibuka langsung di Sheets, master barang **1.000 baris** dengan 30 baris duplikat (`data.ts`, `rng`); COUNTIF (klik dua kali pegangan isi, hitung duplikat 30), format bersyarat rumus kustom, perbaikan lewat rumus (`Ke-` = `COUNTIF($A$2:A2;A2)`, `Kode baru` = `LEFT`/`TEXT`/`XLOOKUP`/`COUNTIFS` + tab `Kategori`), **Paste special → Values only** (`sheet.pastevalues`), kode berspasi lolos COUNTIF, **validasi rumus kustom** (`sheet.validate {kind: 'custom', formula}`) + Reject; satu meme (Minion bengong) setelah adegan tanya; suara Achird, portrait saja | ±2:25 |
| `StokP1` | D2 Part 1 "Stok sekarang berapa?" (jalur Gudang, maks 1:30): tab Transaksi 1.500 baris (opname + masuk/keluar, data bersama `src/episodes/stok/data.ts`), saringan baris (`sheet.filterview`), utas komentar cabang (`sheet.comment`), kotak *Sum* (`sumBar`), SUMIFS masuk/keluar + stok di tab Stok (kartu `qcard`), kotak cari XLOOKUP, cliffhanger stok minus; layar redup + kartu pastel (`dim`, `lcard`); meme The Office; **uji bingkai** `frameCheck`; suara Achird, portrait saja | ±88 dtk |
| `StokP2` | D2 Part 2 "Stok kok minus?" (jalur Gudang, maks 1:30, tanpa meme): alarm format bersyarat `=$E2<0` (`sheet.cfpanel`), menu saringan *Filter by condition → Text contains* (`sheet.condfilter`, target `fcdrop/fcopt/fctext/fcok`), surat jalan tutup cup berkode lama, betulkan jadi PK-181 (tutup 36, gelas 62; `Stage.betul`), intro seri satu chip, CTA follow; **uji** `test/stok.test.ts`; suara Achird, portrait saja | ±79 dtk |
| `ManualVsRumus` | **Long 3 YouTube (16:9 saja)** "Manual vs Rumus": satu file Sheets (tab Pesanan/Member/Libur) + tab WhatsApp; WORKDAY, NETWORKDAYS, TRIM/PROPER, REGEXREPLACE, HYPERLINK, UNIQUE, lalu kerja tim: dialog Share (`sheet.share`), Show edit history (`sheet.edithist`), Version history (`sheet.versions`), Protect sheets & ranges (`sheet.protect`), kursor kolaborator (`sheet.collab`); pil MANUAL/RUMUS dengan jam henti (`vstag`) dan papan skor (`vsboard`, `src/desktop/Versus.tsx`); 3 meme; suara Achird | ±11 mnt |

Perintah lain:

```powershell
npm test                                       # uji rumus, geometri/kamera, dan tiruan Code.gs
npm run typecheck
node scripts/stills.mjs Rapor-9x16 12,47.5 --scale 0.5   # gambar diam di detik tertentu -> out/stills/
npm run export:rapor                           # tulis Code.gs, nilai.csv, template-rapor.txt ke src/episodes/rapor/apps-script/
npm run sfx                                    # buat ulang efek suara
npm run music                                  # potong musik dari lagu milik pemilik proyek (lihat ASSETS.md)
```

## Membuat episode baru

Komponen desktop dan aplikasi tidak perlu diubah. Konten baru = folder baru:

1. `src/episodes/<nama>/script.ts` berisi tiga hal:
   - `apps`: aplikasi yang dipakai, mis. `{id: 'sheets', type: 'sheets', cfg: {...}}` (tipe: `sheets`, `excel`, `docs`, `script`, `drive`, `gmail`).
   - `windows`: jendela di desktop 1920×1080 (`kind: 'chrome'` dengan `tabs`, atau `kind: 'native'` dengan `app`). Pertahankan bagian bawah jendela di atas y≈930 supaya tidak tertutup dock dan caption landscape.
   - naskah dengan `Scene` (lihat di bawah), diakhiri `s.build({id, name, clock, apps, windows, music?})`.
2. Daftarkan di `src/episodes/index.ts`: `{slug: 'NamaBaru', ep: namaBaru}`.
3. Cek: `npm test` (target yang salah akan melempar error saat kompilasi) dan `node scripts/stills.mjs NamaBaru-9x16 ...`.

`src/episodes/demo/script.ts` adalah contoh terkecil; `src/episodes/rapor/script.ts` adalah contoh lengkap.

### Naskah (`Scene`, `src/core/builder.ts`)

Waktu dalam **detik** dengan kursor waktu yang maju otomatis:

| Panggilan | Fungsi |
|---|---|
| `s.wait(d)`, `s.at(t)`, `s.par(a, b)` | jeda, lompat waktu, cabang paralel |
| `s.open('id')`, `s.close`, `s.focus`, `s.tab('chrome','appId')` | jendela dan tab Chrome |
| `s.curSet(target)`, `s.cur(target, d)`, `s.click()`, `s.clickOn(target)` | kursor |
| `s.cam(target, d, {targetP, zmaxL, zmaxP, fit, pad})` | kamera; `'wide'` = tampilan awal; `A+B` = gabungan dua target; `targetP` = target khusus portrait; `zmaxL/zmaxP` = batas zoom per format |
| `s.step(n, total, 'judul')`, `s.cap('teks', d, {style:'hero', sub})`, `s.hud('⌘ S')` | chip langkah, caption, judul besar, pintasan |
| `s.sfx('chime', vol)` | efek suara tambahan (klik, pop, whoosh, ding otomatis) |
| `s.ev('sheet.type', {app, ref, text}, d)` dst. | kejadian khusus aplikasi |

Target (`appId:ref`): `sheets:H2`, `sheets:H2:H11`, `sheets:handle:H2` (gagang isi-seret), `sheets:menu:Extensions`, `sheets:item:Extensions:Apps Script`, `sheets:dialog:ok`, `sheets:formulatext`, `docs:p:Nama`, `docs:page`, `script:lines:5:11`, `script:run`, `drive:list`, `drive:file:1`, `drive:page`, `chrome:tab:docs`, `window:chrome`, `dock:chrome`, `rect:x,y,w,h`. Tambahkan `@l`, `@r`, `@tl`, `@br` untuk titik jangkar kursor (bawaan: tengah).

Kejadian aplikasi: `sheet.select|set|type|fill|format|menu|reload|dialog` (juga untuk Excel), `docs.mark`, `script.reveal|scroll|mark|fn|run|log|toast`, `drive.add|open|close`. Cara kerjanya ada di `src/apps/<app>/state.ts`.

**Kemampuan Sheets tambahan (episode Dashboard):**

| Kejadian | Fungsi |
|---|---|
| `sheet.tab {name}` | pindah tab sheet (cfg `sheets: [{name, base, cols, bg, objects, dropdowns, ...}]`); sel dan rumus lintas sheet (`Data!E:E`) bekerja |
| `sheet.scroll {top}` | gulir area sel (px) |
| `sheet.obj {id, show}` | tampilkan/sembunyikan objek mengambang: `scorecard`, `line`, `column` (membaca nilai dari sel; animasi muncul) |
| `sheet.pulse {id}` | denyut sorotan objek |
| `sheet.dropdown {ref, to}` | buka dropdown sel (validasi data), pilih nilai, semua rumus ikut berubah |
| `sheet.menu {name, item, sub}` | menu dengan submenu (View → Show → Gridlines, Format → Convert to table) |
| `sheet.gridlines {show}`, `sheet.table {range}` | matikan garis kisi per tab; tampilan tabel |
| `sheet.declutter {}` | menghapus tumpukan grafik berantakan (`clutter`) dan tab ekstra |
| `sheet.set {tab, ref, text}` | isi sel di tab tertentu (tanpa harus berpindah tab) |

Mesin rumus (`src/engine/formula.ts`) kini juga: `SUMIFS/SUMIF/COUNTIFS/COUNTIF/AVERAGEIFS` (wildcard `*`, operator `">=3"`), `IFERROR`, `FILTER`, `SORT`, `SORTN` (hasil array **mengalir/spill** ke sel di bawah-kanan), rentang kolom penuh (`F:F`), nama sheet berkutip, dan `formatNumber` (`int`, `k1`, `pct1`, `delta0` ▲▼). Episode Master menambah `LEFT`, `TEXT(angka; "000")`, `AND`, dan membuat `COUNTIF(rentang; sel_kosong)` tidak menghitung sel kosong seperti Sheets; rentang `$A$2:$A$2000` di-cache per hitungan supaya tabel 1.000 baris tetap cepat.

**Target tambahan:** `sheets:obj:<id>`, `sheets:ddi:<ref>:<pilihan>`, `sheets:sub:<menu>:<item>:<anak>`, `sheets:tabbar`, `sheets:tab:<nama>`.

**Pembuka kinetik dan subtitle:** `s.ev('kinbg', {}, d)` (latar krem + gumpalan pastel) dan `s.ev('kin', {lines: [...|{t, s}], hi: {kata: warna}, size, top}, d)` untuk tipografi kinetik (kata masuk bergantian, kata kunci diberi penanda). Subtitle: `src/core/subtitles.ts` membagi naskah suara menjadi baris ≤ 3-4 kata dan memperkirakan waktu tiap kata dari segmen ucapan nyata (`vo.json`), lalu naskah episode menaruh event `sub`; kata yang sedang diucapkan menyala kuning. Waktu kata **diperkirakan** karena Gemini TTS tidak memberi cap waktu kata.

**Gmail, laporan Docs, Triggers (episode Senin):**

| Kejadian | Fungsi |
|---|---|
| `gmail.arrive {time}` / `gmail.reset` | email baru masuk di atas kotak masuk (baris tinggi dengan chip lampiran PDF) / kotak masuk tanpa email baru |
| `gmail.open` / `gmail.back` | buka email (judul + tiga baris angka + gambar grafik + kartu lampiran, persis HTML dari kode) / kembali ke daftar |
| `gmail.pdf` / `gmail.pdfclose` | pratinjau lampiran PDF (halaman laporan) |
| `docs.fill {keys}` `docs.append {what: 'chart'\|'table'}` `docs.scroll {to}` `docs.reset` | template Docs "Laporan Konten Mingguan" (cfg `{kind: 'laporan', data}`): `{{Placeholder}}` terisi bergiliran, grafik dan tabel ditambahkan, halaman digulir |
| `script.view {view: 'editor'\|'triggers'}`, `script.trigger {fn, desc}` | halaman Triggers dan satu baris pemicu |
| `script.auth {step: 'review'\|'allow'}` | dialog izin akses dua langkah |

Target: `gmail:inbox`, `gmail:row:<i>`, `gmail:chip`, `gmail:mailhead|mailnums|mailimg|attach|mailbody|back|pdfpage|pdfbar`; `docs:p:<Minggu|Jangkauan|Interaksi|Tingkat>`, `docs:rows|chart|table|page` (untuk template laporan); `script:rail:triggers|editor`, `script:trigtable|trigrow|trigadd`, `script:authbox`, `script:auth` (tombol langkah aktif), `script:logl` (irisan kiri log). Sasaran daftar Gmail sengaja sempit (irisan kiri baris) supaya kamera portrait 607 px tidak melebar. Geometri laporan ada di `src/apps/docs/laporan.ts` (satu sumber untuk Docs, lampiran email, dan pratinjau PDF).

**Video panjang / YouTube (episode Otomatis):**

| Kejadian / opsi | Fungsi |
|---|---|
| `sheet.addtab {name}` | tab baru muncul di bilah tab (cfg tab `late: true` disembunyikan sampai kejadian ini) |
| `sheet.paste {tab}` | data ditempel bertahap per baris dari cfg tab `paste: {sel: teks}`; blok terseleksi selama proses |
| `sheet.panel {title, tabs?, active?, rows: [[label, nilai], ...]}` | panel samping kanan: **Chart editor** / **Data validation rules** (menu `Insert`, `Data` didefinisikan di cfg `menuItems`) |
| `docs.reset {blank: true}` + `docs.type {what: title\|sub\|row0\|row1\|row2}` | template laporan diketik dari halaman kosong |
| `notif {title, when, line1, line2, icon}` | bilah notifikasi macOS (kanan atas) |
| `clock {text}` | jam menu bar berubah (lompatan waktu) |
| `roadmap {items: [{label, icon, at, tint}], top}` | peta jalan: kartu pastel muncul bergantian (`at` = frame absolut; ikon: berkas di `public/logos`, `chart`, `clock`) |
| `Episode.formats` / `s.build({formats: ['16x9']})` | hanya daftarkan format tertentu (episode landscape-only) |
| `music: {..., loop: true}` | musik diulang sampai video selesai; buat berkas loop mulus dengan `node scripts/music-loop.mjs` |

Target Sheets tambahan: `sheets:panel`, `sheets:panelhead` (bagian atas panel), `sheets:title`, `sheets:newtab`. Kotak ketik rumus panjang di tepi kanan melebar ke kiri.

Sinkron visual ke kata yang diucapkan: di `src/episodes/otomatis/script.ts`, `T(adegan, kata, ke-n)` mengembalikan perkiraan detik kata itu diucapkan (dari `wordTimes`, ±0,5 dtk) dan melempar galat bila kata tidak ada, jadi naskah visual tidak diam-diam salah bila narasi berubah. `PAD` memberi detik tambahan setelah suara untuk visual yang lebih panjang dari narasi. Bab YouTube: `npx tsx scripts/chapters-otomatis.ts` menulis `out/otomatis-chapters.txt`.

Render panjang: `node scripts/render.mjs <Slug> 16x9 --chunks 8` merender video per potongan frame (dilewati bila sudah ada, jadi bisa dilanjutkan), audio sekali penuh, lalu menggabungkan; `scripts/duration.ts` membaca jumlah frame tanpa membundel.

**Episode ManualVsRumus (Long 3):** kejadian kerja tim di Sheets memakai `steps: [{at, ...}]` (at = frame relatif awal kejadian; keadaan = gabungan langkah yang sudah lewat, `stepsAt` di `src/apps/sheets/team.ts`). `sheet.share {general, role, people?, steps:[{general?, role?, people?, menu?: 'role'|'general'|null, hover?, press?: 'copy'|'done', copied?}]}` (sasaran `sharebtn`, `share:box|input|general|role|copy|done`, `share:roleopt:<peran>`, `share:genopt:<akses>`, `share:person:<i>`). `sheet.versions {items:[{when, who, color}], hl?, steps:[{pick?, hover?: 'restore'|'v<i>'}]}` (sasaran `ver:panel|head|restore`, `ver:item:<i>`). `sheet.protect {range, desc?, steps:[{permAt?, permOut?, pick?: 'warn'|'restrict', hover?}]}` (sasaran `prot:panel|head|desc|range|setperm`, `prot:perm:box|warn|restrict|who|done`). `sheet.edithist {ref, who, when, prev, now, color?}` (sasaran `edithist:<ref>`), `sheet.collab {ref, name, color?}`. `sheet.ctx {items?}` mengganti daftar menu klik kanan. `vstag {side, from, to, runAt?, stopAt?}` = pil kanan atas; `vsboard {sides, runAt, stopAt, score?, prev?, scoreAt?, q?, title?}` dipasang di atas `kinbg`.

**Episode Laporan (Long 2):** `desk {icons: [{name, kind: 'sheets'|'pdf'|'image'}], sel?, selAt?}` = ikon file di desktop (kolom kanan; sasaran `desk:<i>`). `notif {..., slot}` menumpuk notifikasi ke bawah (ikon `chat.svg`). `sheet.pvcard {sec, field, options, pick, sub}` = popup di kartu field pivot (Summarize by / Show as; sasaran `pvcardsub:<sec>:<field>`, `pvcopt:<sec>:<field>:<pilihan>`). `sheet.pvswap {a, b}` menukar isi dua bagian panel pivot. `sheet.cfscale {id, bg}` = tab Color scale (sasaran `cftab:Color scale`): gradasi putih (terkecil) → `bg` (terbesar) dihitung dari MIN/MAX rentang. Meme landscape memakai kotak `MEME_BOX_L` (1440×722 di tengah).

**Validasi data (episode Validasi):** `sheet.validate {range, kind: 'list'|'number'|'checkbox', options?, colors?, min?}` memasang aturan pada rentang. `list` = chip dropdown berwarna per pilihan; `number` = batas bawah `min`; `checkbox` = sel TRUE/FALSE tampil sebagai kotak centang. Isian yang melanggar aturan mendapat segitiga merah di pojok (muncul bergiliran per baris). `sheet.set {..., flash: true}` memberi kilatan hijau pada sel yang dibetulkan. Di baris isi tabel, warna `sheet.format` kini menang atas pita tabel (kepala tabel tetap bergaya tabel); `bg: ''` menghapus warna (kembali ke pita).

**QUERY dan meme (episode Query):** mesin rumus mendukung `QUERY` bagian kecil (`src/engine/query.ts`: select, where, group by, order by, limit, label; galat parse ditiru lengkap dengan pesan, mis. `ADD_COL_TO_GROUP_BY_OR_AGG`). Kejadian baru: `sheet.type {from}` (hanya bagian rumus yang berubah diketik, kursor teks di tengah), `sheet.type {quiet}` (hasil spill tidak muncul ulang), `sheet.roll {from}` (angka bergulir dari nilai lama), `sheet.rowswap {range, perm}` (baris hasil bertukar tempat), `sheet.colfilter {ref, values, pick}` (popover filter kolom; target `cfclear`, `cfopt:<sel>:<nilai>`, `cfok`), `sheet.mark {range, color, fill?, chip?, chipAt?, from?, move?}` (sorotan SVG di sel, bisa ikut baris yang bertukar), `qcard` (kartu rumus multi-baris, klausa menyala + label), `meme {src}` (layar polos: latar hitam, klip landscape di tengah, suara klip ikut, tanpa teks/transisi). Meme dipotong dan disamakan kerasnya dengan narasi oleh `node scripts/meme.mjs --vo public/audio/query/vo`.

**Overlay:** `s.step(...)` menampilkan judul langkah sebagai teks polos di atas bayangan lembut (tanpa nomor/lencana). `s.cap(teks, d, {style:'card', tint})` kartu judul pastel; `{style:'hero', tone:'light'}` judul penuh layar terang.

## Suara narasi (Gemini Live)

Episode dengan suara memakai `src/episodes/<nama>/voice.json` (`{voice, tempo, style, scenes:[{key, narration}]}`).

```powershell
node scripts/tts.mjs dashboard                    # buat suara per adegan -> public/audio/dashboard/vo/<key>.wav + src/episodes/dashboard/vo.json
node scripts/tts.mjs dashboard --only hook --force
node scripts/retime.mjs dashboard 1.08            # ubah tempo tanpa memanggil API (dari <key>.t1.wav)
```

Suara ekspresif: `voice.json` boleh memuat `medium` (jenis video), `temperature` (≥ 1,0 lebih bervariasi) dan `delivery` per adegan (catatan sutradara bahasa Inggris, mis. "excited and quick, a beat after 'Tada!'"). Catatan itu masuk ke pesan skrip sebagai `DIRECTOR'S NOTE`, **tidak dibaca keras**, dan transkrip tetap diperiksa. Tanda baca ikut mengatur intonasi (`!`, `?`, `...`, huruf KAPITAL = tekanan). `python scripts/voice-metrics.py <wav...>` mengukur rentang nada (F0, semiton), simpangan volume, dan jeda: **hanya perkiraan objektif, bukan pengganti telinga** (lihat Catatan jujur).

`vo.json` menyimpan durasi tiap adegan dan segmen ucapan (awal tiap frasa dari hening nyata); naskah episode menjadwalkan adegan dari situ (`S[key]`), jadi mengganti suara otomatis menggeser adegan. Tiap hasil dicek (kecocokan transkrip ≥ 90%) dan maksimal 3 percobaan. Kunci API dibaca dari `.env.local` (tidak pernah dicetak). Musik diturunkan otomatis (`music.duck`) saat suara berbunyi.

## Cara kerja

- **Keadaan murni dari frame.** `src/core/compile.ts` mengompilasi episode menjadi jalur kamera, jalur kursor, daftar klik, dan cue suara; setiap aplikasi menurunkan tampilannya dari daftar kejadian pada frame itu (`state.ts`). Tidak ada `Date` atau `Math.random` di `src/`.
- **Satu geometri untuk semuanya.** Tiap aplikasi punya penyelesai target (`resolve.ts`) yang dipakai kamera dan kursor, jadi kursor dan fokus kamera mendarat di sel/baris yang benar. `test/geometry.test.ts` memeriksa kamera menutup kanvas dan setiap klik berada di dalam pandangan.
- **Kamera dunia 1920×1080.** Landscape zoom 1–2,2×; portrait zoom 1,78–3,2× (irisan 607×1080, tanpa pita kosong), fokus diletakkan di zona aman y 300–1400, chip langkah di atas, caption di y≈1496.
- **Mesin rumus** (`src/engine/formula.ts`): SUM, AVERAGE, COUNT, MAX, MIN, ROUND, ABS, RANK, IF, IFS; fungsi lain menjadi `#NAME?`. Locale `id`: pemisah argumen `;` dan desimal koma.
- **Audio:** SFX prosedural; ketikan memakai satu hamparan yang volumenya mengikuti jendela ketik; musik opsional. ffmpeg bawaan Remotion tidak punya `afade`, jadi fade dibuat lewat `volume`; `scripts/master.mjs` menormalkan ke −14 LUFS.

## Catatan jujur

- UI adalah tiruan kode: mirip, bukan identik, dan tidak dibandingkan berdampingan dengan aslinya. Skin Excel disederhanakan (pita berupa blok ikon).
- `Code.gs` di episode Rapor sudah diuji **hanya dengan tiruan** `SpreadsheetApp/DriveApp/DocumentApp` (`test/rapor-mock.test.ts`), bukan di akun Google. Coba sekali dengan folder dan template Anda sendiri. Nama API ditulis dari pengetahuan, bukan dari eksekusi nyata.
- Pemisah `;` bergantung locale Sheets Anda (Indonesia memakai `;`); ubah `locale` episode ke `'en'` dan rumus ke koma bila perlu.
- **Episode Senin:** `Code.gs` (`src/episodes/senin/code.ts`) diuji **hanya dengan tiruan** `SpreadsheetApp/DriveApp/DocumentApp/MailApp/ScriptApp` (`test/senin-mock.test.ts`: satu email ke tiga penerima, gambar grafik tren di badan email, PDF terlampir berisi angka dan tabel lima teratas, pemicu Senin jam 8), **bukan di akun Google**. Yang belum terbukti di akun nyata: `EmbeddedChart.getAs('image/png')` pada grafik sheet, `getOptions().get('title')` untuk memilih grafik, dan apakah pemicu mingguan butuh `.everyWeeks(1)`. `naskah/uji-akun-google.gs` adalah skrip uji untuk dijalankan sekali. Tampilan Gmail, panel Triggers (urutan kolom dan teks "Time-driven - Week timer ...") dan dialog izin adalah tiruan perkiraan; isi email di video sengaja polos karena itulah HTML yang dihasilkan kodenya.
- **Episode Otomatis:** memakai `Code.gs` yang sama dengan Senin (batas jujur di atas berlaku). Panel Chart editor, Data validation rules, tombol menu Insert/Data dan penempelan data adalah **gambar perkiraan**, bukan tangkapan layar Sheets asli. Ekspresi suara: tiga adegan uji menunjukkan rentang nada ±1,5–3 semiton lebih lebar daripada gaya lama, tetapi rata-rata seluruh 38 adegan hanya ±0,7 semiton lebih lebar (13,1 vs 12,4 st) dan variasi volume sama (±4,2 dB); ukuran ini kasar dan penilaian akhir ada di telinga manusia (adegan yang masih datar bisa diulang dengan `--only <adegan> --force`). Dua adegan dengan register nada menyimpang (±207 dan ±186 Hz, dibanding median ±149 Hz) sudah diulang.
- Logo Google/Microsoft adalah merek dagang (lihat `ASSETS.md`).

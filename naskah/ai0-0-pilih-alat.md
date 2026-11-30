# Naskah Reels AI0-0: "Alat AI mana yang cocok buat kerjaanmu?"

Status: **diproduksi, revisi 2** (30 Nov 2026): episode `Ai0pilihalat` (`src/episodes/pilihalat/`), suara **Rasalgethi**, render `out/ai0pilihalat-9x16.mp4` (±80 dtk). Semua adegan di desktop macOS (Finder "Aplikasi AI", ikon berkas desktop). Revisi 2 atas permintaan user: Browser AI = **Chrome** (klik → tooltip ikon ChatGPT, Claude, Gemini → tab situs-situs), alat **dipraktikkan** (chat Gemini dengan jawaban dari run sungguhan, terminal agen kode dengan kode dari run sungguhan, lihat `naskah/ai-run/ai0-0/`), empat kartu pertanyaan bergambar, tanpa teks kecil di bawah judul/kartu, dan tanpa ID episode di layar. Storyboard di [storyboard/ai0-0/](storyboard/ai0-0/index.html) adalah versi lama (bagan di latar krem). Ini pembuka Level 0 di [path-belajar-ai.md](path-belajar-ai.md), dengan pola hook H6 (daftar pilih). Reels mandiri, tidak masuk Long 0.

| | |
|---|---|
| Format | 9:16 portrait (1080×1920), portrait saja, `formats: ['9x16']` |
| Durasi | ±1:19 setelah TTS (narasi ±70 dtk; Rasalgethi lebih lambat dari perkiraan 2,2 kata/dtk). Target path: 45–90 dtk |
| Suara | Rasalgethi (Gemini), bahasa Indonesia santai |
| Pola | H6 daftar pilih: empat pertanyaan pendek yang mengarahkan penonton ke satu pilihan. Pemicu kirim: "kirim ke temenmu yang masih bingung milih" |
| Langkah | Brief (memilih alat sebelum mulai) |
| Alat | Dua run sungguhan (aturan "hasil harus dari run sungguhan" berlaku): chat lewat Gemini API `gemini-3.5-flash` (`naskah/ai-run/ai0-0/chat.md`) dan agen kode Claude Code (`naskah/ai-run/ai0-0/kode.md`). Jendela chat diberi tanda "hasil bisa berbeda" |
| Layar baru | Finder "Aplikasi AI" (ikon resmi ChatGPT, Claude, Gemini, Claude Code, Antigravity, Chrome), tooltip ikon AI di Chrome, tiruan chat Gemini (`ChatAi.tsx`), terminal gaya Claude Code (`apps/terminal`), situs toko fiktif (`Site.tsx`) |
| Prasyarat | - |
| Brand | Tidak ada. `[BRAND MITRA]` baru muncul di AI0-1 dan seterusnya |

**Intinya:** pilih alat dari kerjaannya, bukan dari nama produknya. Empat pertanyaan cukup untuk itu. Penutupnya mengulang benang merah seri: langkah kerjanya sama di alat mana pun (Brief → Rencana → Kerjakan → Periksa → Pakai). Karena itu video ini tidak menyebut nama produk, harga, atau kuota di suara.

## Isi bagan (dipakai di layar dan carousel)

| Pertanyaan | Jawaban | Menunjuk ke |
|---|---|---|
| 1. Kerjaanmu apa? | Menulis, cari ide, meringkas, membalas | **Chat AI** (tanya-jawab) |
| | Membuat halaman web atau alat kecil | **Agen kode** (AI yang membuat dan mengubah berkas di folder kerjamu) |
| | Mengumpulkan bahan dari banyak situs | **Browser AI** (AI yang membaca halaman dan menjalankan langkah di browser) |
| 2. Bakal diulang? | Ya, misalnya laporan tiap minggu | Lebih cocok **agen kode**: hasilnya berkas yang tinggal dijalankan lagi |
| 3. Datanya sensitif? | Nomor pelanggan, isi kontrak, kunci akses | **Samarkan dulu**, atau tanya aturan kantormu (episode AI0-5) |
| 4. Udah punya akses yang mana? | Pakai itu aja | Langkahnya sama di alat mana pun |

Warna kartu mengikuti palet pastel proyek: pertanyaan 1 lavender, 2 mint, 3 peach, 4 sky; tiga jenis alat: lavender (Chat), butter (Agen kode), mint (Browser AI).

## Adegan

Judul layar gaya Label pastel (`ttl` variant 1), tanpa lencana bernomor. Posisi `atas` (top 236) atau `bawah` (top 1150) mengikuti `src/core/layout.ts`. Subtitle kapsul gelap di y ≈ 1488.

| # | Waktu | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:10 | HOOK | Chat AI, agen kode, browser AI. Bingung pakai yang mana? Salah pilih, kerjaan simpel malah jadi ribet. | sinematik: Bingung / pakai yang mana? → Salah pilih, malah ribet | Desktop macOS; jendela Finder "Aplikasi AI" muncul. Kamera zoom ke tiap kelompok ikon saat disebut (ikon melompat, kursor menunjuk). Di "Bingung" kamera mundur, layar redup + blur tipis, teks putih besar muncul. |
| 2 | 0:10–0:17 | TUNDA | Gampangnya, jawab empat pertanyaan ini. Simpan dulu, nanti pasti kepake. | Empat pertanyaan (atas) | Layar redup; empat kartu pastel bergradasi naik bergantian lalu melayang. Isinya ilustrasi berwarna + judul pertanyaan, tanpa teks kecil: tumpukan ikon Gemini/Claude Code/Chrome, kalender + lencana ulang, perisai (Lottie) + nomor tersamar, tiga ikon chat + centang. |
| 3 | 0:17–0:33 | BONGKAR | Satu: kerjaanmu apa? Kalau nulis, cari ide, atau ngeringkas, pakai chat AI. Bikin halaman web atau alat kecil, agen kode. Ngumpulin bahan dari banyak situs, browser AI. | sinematik: Satu: kerjaanmu apa? → Nulis → Chat AI / Web → Agen kode / Riset → Browser AI (atas) | **Dipraktikkan.** Klik Gemini → jendela chat, prompt diketik, jawaban run sungguhan mengalir. Klik Claude Code → terminal, prompt diketik, `Write(menu.html)` dan baris kode run sungguhan muncul. Klik Chrome → tooltip ikon ChatGPT, Claude, Gemini → Chrome terbuka dengan tiga tab situs toko fiktif yang berganti. |
| 4 | 0:33–0:43 | BONGKAR | Dua: bakal diulang nggak? Misalnya laporan tiap minggu. Itu lebih enak pakai agen kode. Hasilnya berkas, minggu depan tinggal dijalanin lagi. | sinematik: Dua: bakal diulang? → Laporan tiap minggu → Lebih enak: agen kode → Tinggal jalanin lagi | Kamera menyeberang ke ikon "Laporan mingguan" di desktop, diklik. Klik Claude Code → terminal yang sama terbuka lagi (kodenya sudah ada). Layar redup + kartu kalender tiap minggu → agen kode → "jalankan lagi". |
| 5 | 0:43–0:55 | BONGKAR | Tiga: datanya sensitif? Nomor pelanggan, isi kontrak? Samarkan dulu, atau tanya aturan kantormu. Ini nanti ada episodenya sendiri. | sinematik: Tiga: datanya sensitif? → Data pelanggan, isi kontrak → Samarkan dulu | Kamera ke ikon "Data pelanggan" dan "Kontrak klien.pdf", diklik; Lottie peringatan. Layar redup + kartu gembok, nomor buatan `0812-0000-0000` tersamar, chip "samarkan dulu", "tanya aturan kantor", "ada episodenya sendiri" (tanpa ID episode). |
| 6 | 0:55–1:09 | JAWABAN | Empat: kamu udah punya akses yang mana? Pakai itu aja. Toh langkahnya sama di alat mana pun: brief, rencana, kerjakan, periksa, pakai. | sinematik: Empat: punya yang mana? → Pakai itu aja → Langkahnya sama | Kursor klik Claude Code di Finder, Lottie centang. Layar redup, lima langkah besar menyala per kata. |
| 7 | 1:09–1:18 | CTA | Kirim ke temenmu yang masih bingung milih. Next: kenapa hasil AI-mu sering zonk. Follow, ya! | Kirim ke temenmu → Follow, ya! | Layar redup; empat baris pertanyaan dengan jawaban bergambar (ikon, gembok, centang), tanpa teks kecil; kartu "Next" dengan tanda tanya pecah. |

Kalau setelah TTS lewat dari ±1:10, pangkas dengan urutan ini:
1. Adegan 4: buang "Misalnya laporan tiap minggu." (hemat 4 kata; kalender di layar tetap menjelaskan).
2. Adegan 5: buang "Nomor pelanggan, isi kontrak?" (hemat 4 kata).
3. Adegan 2: buang "Simpan dulu, nanti pasti kepake." dan pindahkan ajakannya ke caption.

Kalau terlalu pendek, tambahkan di adegan 3: "Chat AI itu buat tanya-jawab. Agen kode itu AI yang bisa bikin dan ngubah berkas."

## Cek fakta

Definisi alat ditulis dari pengetahuan umum dan belum dicek ke dokumentasi tiap produk. VO tetap tanpa nama produk; produk hanya terlihat lewat ikon resmi di layar (lihat baris ikon di bawah). Cek dokumentasi resminya kalau caption menyebut contoh produk.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Agen kode bisa membaca dan menulis berkas di folder kerja dan menjalankan perintah | 🟡 | Berlaku untuk agen kode yang umum dipakai, tapi fitur dan izinnya beda per produk. Cek dokumentasi resminya sebelum menyebut contoh produk |
| Browser AI bisa membaca halaman dan menjalankan langkah di browser | 🟡 | Kemampuan dan batasnya beda per produk (nama produknya ditentukan saat produksi) |
| Hasil agen kode berupa berkas yang bisa dijalankan lagi, jadi cocok untuk kerjaan berulang | ✅ | Skrip atau templat memang tinggal dijalankan ulang. Chat AI juga bisa dipakai berulang (lewat prompt tersimpan), makanya kalimatnya "lebih enak", bukan "harus" |
| Banner banyak ukuran sebagai tugas agen kode | ⚠️ | Sengaja tidak diucapkan di VO. Itu baru didemonstrasikan di A6, bukan fakta umum |
| Tanpa harga, kuota, nama produk di suara, atau klaim "paling bagus" | ✅ | Angka dan perbandingan produk sering berubah. Nama produk hanya terlihat lewat ikon |
| Samarkan data atau tanya aturan kantor | ✅ | Praktik umum; rinciannya di AI0-5 |
| Ikon resmi tiap produk di dock dan kartu | 🟡 | Diunduh 30 Nov 2026 dari situs vendor masing-masing (daftar sumber di `ASSETS.md`). Semuanya merek dagang pemiliknya; tampil sebagai contoh jenis alat, bukan rekomendasi atau tanda kerja sama. Cek ketentuan penggunaan merek kalau dipakai untuk iklan berbayar |
| Codex dan Atlas tidak ditampilkan | ⚠️ | Belum ketemu ikon khusus keduanya: untuk Codex cuma ada favicon situs OpenAI Developers (48 px), dan halaman Atlas memakai ikon ChatGPT. Kalau dipaksakan, labelnya bisa salah, jadi dilewati. Kalau perlu, ambil dari halaman brand OpenAI |
| Comet tidak dipakai lagi | ✅ | Revisi 2: Browser AI ditampilkan sebagai Chrome + tooltip ikon ChatGPT, Claude, Gemini (keputusan user) |
| Jawaban chat di layar | ✅ run | Keluaran mentah Gemini API `gemini-3.5-flash`, 30 Nov 2026 (`naskah/ai-run/ai0-0/chat.md`), tampil apa adanya; `test/pilihalat.test.ts` memeriksa kecocokannya. Jendela memakai tiruan tampilan Gemini karena run lewat API, bukan aplikasi web |
| Kode di terminal | ✅ run | `menu.html` ditulis Claude Code di sesi produksi (`naskah/ai-run/ai0-0/kode.md`); 12 baris pertama tampil dan diuji sama dengan berkasnya |
| Situs toko di Chrome | ⚠️ fiktif | Kedai Senja, Kopi Pagi, Rumah Seduh, domain `.example`, harga contoh. Bukan hasil AI |

## Kebutuhan produksi (kalau naskah disetujui)

- **Dock:** `DOCK_ITEMS` di `src/desktop/layout.ts` sekarang `folder, chrome, excel, terminal, settings` (konstanta global; ikon `terminal` hanya hiasan). Episode ini butuh dock sendiri yang hanya berisi enam ikon AI dalam tiga kelompok (pemisah tipis antarkelompok, label di atas tiap kelompok), jadi `DOCK_ITEMS` perlu bisa diganti per episode (mis. `ep.dock?: string[]`). Ikon dibuat dari berkas resmi di `naskah/storyboard/ai0-0/ikon/` (dipindah ke `public/logos/` saat produksi, dicatat di `ASSETS.md`): ChatGPT, Claude, dan Claude Code berlatar penuh; Gemini, Antigravity, dan Comet berlatar transparan, jadi diberi ubin putih membulat.
- **Kejadian baru:** lompatan ikon dock per kata (pola `bounce` yang sudah ada di `Dock`), label kecil di atas ikon, dan adegan bagan keputusan (kartu pastel di latar krem, seperti `Chapter.tsx` atau `illus`, bukan jendela aplikasi).
- **Sudah ada, tinggal dipakai ulang:** judul `ttl` variant 1, subtitle kata-aktif, Lottie centang, palet pastel, kartu bab krem.
- **Portrait:** tidak ada tabel atau jendela lebar; semua elemen bagan ada di zona 120–1130 (judul bawah) atau 560–1460 (judul atas) sesuai `ZONE_P`.
- **Tes:** `test/layout.test.ts` untuk kotak judul dan subtitle; tidak ada tes data karena tidak ada rumus atau kode.
- **Slug episode:** usul `Ai0pilihalat` (tanpa garis bawah), portrait saja.

## Catatan suara (Rasalgethi)

- Pakai `style` dari episode sebelumnya, `delivery` per adegan.
- Kata rawan: **agen kode** ("a-gen kod"), **browser AI** ("brau-ser ei-ai"), **brief** ("brif"), **Follow**, **Next**. Angka ditulis sebagai kata ("Satu", "Dua", "empat pertanyaan"), tidak ada digit.
- Nada per adegan:
  - adegan 1: datar di tiga nama alat, sedikit gemas di "malah jadi ribet";
  - adegan 2: ringan, seperti ngasih tahu jalan pintas;
  - adegan 3: jelas, jeda pendek setelah tiap jenis kerjaan supaya kartu cabang sempat muncul;
  - adegan 4 dan 5: santai dan yakin, tidak menggurui;
  - adegan 6: lega di "Pakai itu aja", lalu lima langkah dibaca rata dan jelas;
  - adegan 7: hangat dan cepat.

## Caption Instagram (draf)

Ditulis terpisah dari narasi: videonya sudah menjelaskan empat pertanyaan, caption memberi contekan singkat dan pancingan komentar.

```
Bukan AI-nya yang kurang pinter, bisa jadi alatnya aja yang salah 😅

✍️ nulis & ide → chat AI
🛠️ kerjaan mingguan → agen kode
🌐 riset banyak situs → browser AI

Kamu paling sering pakai AI buat apa? Komen 👇
Simpan biar nggak bingung lagi.

Data fiktif · hasil AI bisa berbeda

#belajarai #chatgpt #gemini #claudeai #aiuntukkerja #tipskerja #produktivitas #kerjacerdas
```

## Alternatif hook

- "Kamu bukan nggak jago pakai AI. Mungkin cuma salah alat."
- "Chat AI atau agen kode? Jawabannya tergantung kerjaanmu, bukan AI-nya."

## Yang perlu diputuskan saat review

1. **Ikon dock AI:** sudah diputuskan pakai ikon resmi (permintaan user, 30 Nov 2026). Yang masih terbuka: produk apa saja yang tampil. Sekarang ChatGPT, Claude, Gemini, Claude Code, Antigravity, dan Chrome (Comet dilepas di revisi 2); Codex dan Atlas belum ada ikon khususnya.
2. **Penjelas satu baris** di bawah tiap jenis alat ("bikin dan ngubah berkas", dll.) tetap di layar, atau cukup lewat suara?
3. **Hook:** "Chat AI, agen kode, browser AI. Bingung pakai yang mana?" sudah cukup memancing, atau pakai salah satu alternatif?
4. **CTA** mengarah ke AI0-1 ("kenapa hasil AI-mu sering zonk"). Setuju?
5. **Contoh nama produk** di caption ditulis, atau dibiarkan generik sampai alat per tema ditentukan?

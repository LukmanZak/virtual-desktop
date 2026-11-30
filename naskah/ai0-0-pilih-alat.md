# Naskah Reels AI0-0: "Alat AI mana yang cocok buat kerjaanmu?"

Status: **draf 1 untuk direview** (30 Nov 2026). Naskah saja; belum ada kode episode, suara, atau render. Storyboard gambarnya ada di [storyboard/ai0-0/](storyboard/ai0-0/index.html). Pembuka **Level 0** di [path-belajar-ai.md](path-belajar-ai.md), pola hook **H6 (daftar pilih)**. Reels mandiri: tidak masuk Long 0.

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), portrait saja, `formats: ['9x16']` |
| Durasi | ±0:58 (121 kata; 2,2 kata/dtk + jeda). Target path: 45–90 dtk |
| Suara | **Achird**, bahasa Indonesia santai seperti seri Sheets |
| Pola | **H6 daftar pilih**: empat pertanyaan singkat yang mengarahkan penonton ke satu pilihan. Pemicu kirim: "kirim ke temanmu yang bingung milih alat" |
| Langkah | Brief (memilih alat sebelum mulai) |
| Alat | Tidak ada run AI. Isinya bagan penjelasan, **bukan hasil AI**, jadi aturan "hasil harus dari run sungguhan" tidak berlaku di sini |
| Layar baru | Hanya **ikon dock** AI resmi (enam produk dalam tiga kelompok: Chat AI, Agen kode, Browser AI). Tidak ada jendela aplikasi baru |
| Prasyarat | - |
| Brand | Tidak ada. `[BRAND MITRA]` baru muncul di AI0-1 dan seterusnya |

**Ide besar:** alat mengikuti kerjaan, bukan sebaliknya. Penonton memilih dengan empat pertanyaan, bukan dengan nama produk. Penutupnya menegaskan benang merah seri: **langkah kerjanya sama di alat mana pun** (Brief → Rencana → Kerjakan → Periksa → Pakai). Karena itu video ini sengaja **tanpa nama produk, logo, harga, atau kuota**.

## Isi bagan (dipakai di layar dan carousel)

| Pertanyaan | Jawaban | Menunjuk ke |
|---|---|---|
| 1. Kerjaanmu apa? | Menulis, cari ide, meringkas, membalas | **Chat AI** (tanya-jawab) |
| | Membuat halaman web atau alat kecil | **Agen kode** (AI yang membuat dan mengubah berkas di folder kerjamu) |
| | Mengumpulkan bahan dari banyak situs | **Browser AI** (AI yang membaca halaman dan menjalankan langkah di browser) |
| 2. Hasilnya bakal diulang? | Ya, tiap minggu dengan data baru | Lebih cocok **agen kode**: hasilnya berkas yang bisa dijalankan lagi |
| 3. Datanya sensitif? | Nomor pelanggan, kontrak, kunci akses | **Samarkan dulu**, atau tanya aturan kantormu (episode AI0-5) |
| 4. Sudah punya akses ke yang mana? | Mulai dari yang kamu punya | Langkah kerja sama di alat mana pun |

Warna kartu mengikuti palet pastel proyek: pertanyaan 1 lavender, 2 mint, 3 peach, 4 sky; tiga jenis alat: lavender (Chat), butter (Agen kode), mint (Browser AI).

## Adegan

Judul layar gaya **Label pastel** (`ttl` variant 1), tanpa lencana bernomor. Posisi `atas` (top 236) atau `bawah` (top 1150) mengikuti `src/core/layout.ts`. Subtitle kapsul gelap di y ≈ 1488.

| # | Waktu | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:07 | HOOK | Chat AI, agen kode, atau browser AI? Salah pilih alat, kerjaanmu malah makin ribet. | Alatnya banyak / pilih yang mana? (atas) | **Detik 0–3:** desktop macOS dengan dock khusus episode ini: enam **ikon resmi** dalam tiga kelompok (Chat AI: ChatGPT, Claude, Gemini; Agen kode: Claude Code, Antigravity; Browser AI: Comet). Tiap kelompok melompat bergantian tepat saat namanya disebut dan label kecil muncul di atasnya. Tanda tanya pastel besar melayang di tengah. Tanpa jendela aplikasi. |
| 2 | 0:07–0:12 | TUNDA | Empat pertanyaan aja. Jawabannya muat satu layar. Simpan, nanti kepake. | Empat pertanyaan | Desktop memudar ke latar krem (gaya kartu bab); empat kotak kosong bernada pastel naik berurutan, masing-masing hanya bertanda sudut. Ikon dock menghilang. |
| 3 | 0:12–0:23 | BONGKAR | Pertama, kerjaanmu apa? Nulis, cari ide, ngeringkas? Chat AI. Bikin halaman web atau alat kecil? Agen kode. Ngumpulin bahan dari banyak situs? Browser AI. | Kerjaanmu apa? (bawah) | Kotak 1 (lavender) membesar jadi satu kartu: pertanyaan di atas, lalu tiga cabang muncul sesuai ucapan. Tiap cabang = kalimat contoh + panah ke jenis alatnya, yang ditandai kluster ikon resmi produknya (tiga, dua, dan satu ikon). Di bawah tiap jenis alat tertulis satu baris penjelas kecil ("tanya-jawab", "membuat dan mengubah berkas", "membaca halaman web"). |
| 4 | 0:23–0:34 | BONGKAR | Kedua, hasilnya bakal diulang? Tiap minggu, pakai data baru? Lebih cocok agen kode. Hasilnya berkas yang tinggal dijalankan lagi, bukan ngetik ulang. | Bakal diulang? (bawah) | Kotak 2 (mint): panah melingkar "ulang" di sekitar kalender mini bertanda "tiap minggu", lalu panah lurus ke kartu agen kode (butter, dengan ikon Claude Code dan Antigravity). Sebuah berkas kecil bertanda "jalankan lagi" muncul di ujung panah. |
| 5 | 0:34–0:41 | BONGKAR | Ketiga, datanya sensitif? Nomor pelanggan, kontrak? Samarkan dulu, atau tanya aturan kantormu. Ada episodenya sendiri. | Datanya sensitif? (bawah) | Kotak 3 (peach): gembok; dua chip di bawahnya muncul bergantian: "samarkan dulu" dan "tanya aturan kantor". Chip kecil "episode AI0-5" di sudut. Contoh data memakai pola buatan (`0812-0000-0000`), bukan data nyata. |
| 6 | 0:41–0:52 | JAWABAN | Keempat, kamu udah punya akses ke yang mana? Mulai dari itu. Langkah kerjanya sama di alat mana pun: brief, rencana, kerjakan, periksa, pakai. | Pakai yang kamu punya (atas) | Kotak 4 (sky): tiga baris jenis alat (Chat AI, Agen kode, Browser AI), masing-masing dengan ikon resmi produknya; satu baris yang "punya" disorot centang (Lottie centang sekali). Semua kotak mengecil ke atas; di bawahnya satu baris teks polos "Brief → Rencana → Kerjakan → Periksa → Pakai" menyala kata per kata mengikuti ucapan. |
| 7 | 0:52–0:58 | CTA | Kirim ke temenmu yang bingung milih alat. Next: kenapa hasil AI-mu zonk. Follow! | Follow / next: hasil AI zonk | Bagan lengkap (keempat kotak) tampil rapi seperti kartu yang siap disimpan; kartu "Next" di bawahnya dengan tanda tanya pecah. |

Jika melewati ±1:10 setelah TTS, pangkas dengan urutan ini:
1. Singkat adegan 4: buang "Tiap minggu, pakai data baru?" (hemat 6 kata).
2. Singkat adegan 5: buang "Nomor pelanggan, kontrak?" (hemat 3 kata).
3. Buang "Simpan, nanti kepake." di adegan 2 dan pindahkan ke caption.

Jika terlalu pendek, tambahkan di adegan 3: "Chat AI itu tanya-jawab. Agen kode itu AI yang bikin dan ngubah berkas."

## Cek fakta

Definisi alat ditulis dari pengetahuan umum dan **belum diperiksa ke dokumentasi tiap produk**. **VO tetap tanpa nama produk**; yang menampilkan produk hanya ikon resmi di layar (lihat baris ikon di bawah). Cek dokumentasi resminya bila caption menyebut contoh produk.

| Klaim / adegan | Status | Catatan |
|---|---|---|
| Agen kode bisa membaca dan menulis berkas di folder kerja dan menjalankan perintah | 🟡 | Berlaku untuk agen kode yang umum dipakai, tetapi fitur dan izinnya berbeda per produk. Cek dokumentasi resminya sebelum menyebut contoh produk |
| Browser AI bisa membaca halaman dan menjalankan langkah di browser | 🟡 | Kemampuan dan batasnya berbeda per produk (nama produknya ditentukan user saat produksi) |
| Hasil agen kode berupa berkas yang bisa dijalankan lagi, jadi cocok untuk pekerjaan berulang | ✅ | Logika dasar: skrip atau templat tinggal dijalankan ulang. Tidak berarti chat AI tidak bisa dipakai berulang (lewat prompt tersimpan), jadi kalimatnya "lebih cocok", bukan "harus" |
| Banner banyak ukuran disebut sebagai tugas agen kode | ⚠️ jujur | Sengaja **tidak** diucapkan di VO. Itu hal yang baru didemonstrasikan di A6, bukan fakta umum |
| Tanpa harga, kuota, nama produk di suara, atau klaim "paling bagus" | ✅ | Sengaja; angka dan perbandingan produk sering berubah. Nama produk hanya terlihat lewat ikon |
| Samarkan data atau tanya aturan kantor | ✅ | Praktik umum; rinciannya di AI0-5 |
| Ikon resmi tiap produk di dock dan kartu | 🟡 | Diunduh 30 Nov 2026 dari situs vendor masing-masing (daftar sumber di `ASSETS.md`). Semuanya **merek dagang pemiliknya**; tampilannya sebagai contoh jenis alat, bukan rekomendasi atau tanda kerja sama. Cek ketentuan penggunaan merek bila dipakai untuk iklan berbayar |
| Codex dan Atlas tidak ditampilkan | ⚠️ jujur | Tidak ditemukan ikon khusus keduanya: satu-satunya berkas yang ada untuk Codex adalah favicon situs OpenAI Developers (48 px), dan halaman Atlas memakai ikon ChatGPT. Menampilkannya akan salah label, jadi dilewati. Bila perlu, ambil dari halaman brand OpenAI |
| Ikon Comet beresolusi rendah | ⚠️ jujur | Satu-satunya berkas yang dapat diunduh hanya 32 px (favicon halaman Comet), jadi tampak sedikit lunak di frame penuh. Ganti dengan versi lebih tajam bila ada |

## Kebutuhan produksi (bila naskah disetujui)

- **Dock:** `DOCK_ITEMS` di `src/desktop/layout.ts` sekarang `folder, chrome, excel, terminal, settings` (konstanta global; ikon `terminal` hanya hiasan). Episode ini butuh **dock sendiri** yang hanya berisi enam ikon AI dalam tiga kelompok (pemisah tipis antarkelompok, label di atas tiap kelompok), jadi `DOCK_ITEMS` perlu bisa diganti per episode (mis. `ep.dock?: string[]`). Ikon dibuat dari berkas resmi di `naskah/storyboard/ai0-0/ikon/` (dipindah ke `public/logos/` saat produksi, dicatat di `ASSETS.md`): ChatGPT, Claude, dan Claude Code berlatar penuh; Gemini, Antigravity, dan Comet berlatar transparan sehingga diberi ubin putih membulat.
- **Kejadian baru:** lompatan ikon dock per kata (pola `bounce` yang sudah ada di `Dock`), label kecil di atas ikon, dan adegan bagan keputusan (kartu pastel di latar krem, seperti `Chapter.tsx` atau `illus`, bukan jendela aplikasi).
- **Sudah ada dan bisa dipakai ulang:** judul `ttl` variant 1, subtitle kata-aktif, Lottie centang, palet pastel, kartu bab krem.
- **Portrait:** tidak ada tabel atau jendela lebar; semua elemen bagan dibuat di zona 120–1130 (judul bawah) atau 560–1460 (judul atas) sesuai `ZONE_P`.
- **Tes:** `test/layout.test.ts` untuk kotak judul dan subtitle; tidak ada tes data karena tidak ada rumus atau kode.
- **Slug episode:** usul `Ai0pilihalat` (tanpa garis bawah), portrait saja.

## Catatan suara (Achird)

- Pakai `style` dari episode sebelumnya, `delivery` per adegan.
- Kata rawan: **agen kode** ("a-gen kod"), **browser AI** ("brau-ser ei-ai"), **brief** ("brif"), **Follow**, **Next**. Angka sudah ditulis sebagai kata ("Empat pertanyaan", tidak ada digit).
- Nada per adegan:
  - adegan 1: tenang lalu tajam di "malah makin ribet";
  - adegan 2: ringan, ajakan, seperti bisik rahasia kecil di "Simpan, nanti kepake";
  - adegan 3: jelas, jeda pendek di tiap tanda tanya agar kartu cabang sempat muncul;
  - adegan 4 dan 5: yakin, tanpa menggurui;
  - adegan 6: lega di "Mulai dari itu", datar dan terang di lima langkah;
  - adegan 7: hangat dan cepat.

## Caption Instagram (draf)

Alat AI mana yang cocok buat kerjaanmu? Jawab empat pertanyaan ini dan berhenti di jawaban pertama yang kena:

1. Kerjaanmu apa? Menulis, cari ide, meringkas → chat AI. Bikin halaman web atau alat kecil → agen kode. Kumpulin bahan dari banyak situs → browser AI.
2. Hasilnya bakal diulang? Lebih cocok agen kode.
3. Datanya sensitif? Samarkan dulu, atau tanya aturan kantormu.
4. Kamu udah punya akses ke yang mana? Mulai dari itu.

Langkah kerjanya sama di alat mana pun: brief → rencana → kerjakan → periksa → pakai.

Simpan bagan ini dan kirim ke temanmu yang bingung milih alat. Seri Dasar Kerja dengan AI, eps 0.

[LABEL KERJA SAMA bila ada brand berbayar]

#belajarai #chatai #aiagent #tipskerja #produktivitas

## Alternatif hook

- "Tiga alat AI, satu kerjaan. Kamu pakai yang mana?"
- "Kamu mungkin bukan kurang jago pakai AI. Cuma salah pilih alat."

## Yang perlu Anda putuskan saat review

1. **Ikon dock AI: sudah diputuskan, pakai ikon resmi** (permintaan user, 30 Nov 2026). Yang masih terbuka: produk apa saja yang tampil. Sekarang ChatGPT, Claude, Gemini, Claude Code, Antigravity, dan Comet; Codex dan Atlas belum ada ikon khususnya.
2. **Penjelas satu baris** di bawah tiap jenis alat ("membuat dan mengubah berkas", dll.) dipertahankan di layar, atau cukup lewat suara?
3. **Hook:** "Chat AI, agen kode, atau browser AI? Salah pilih alat..." sudah cukup memancing, atau pakai salah satu alternatif?
4. **CTA** mengarah ke AI0-1 ("kenapa hasil AI-mu zonk"). Setuju?
5. **Contoh nama produk** di caption (mis. nama agen kode) ditulis, atau dibiarkan generik sampai alat per tema ditentukan?

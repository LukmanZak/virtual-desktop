# Aset

## Logo aplikasi (merek dagang pemiliknya)

Atas pilihan pemilik proyek (25 Nov 2026), video memakai **logo resmi**. Berkas SVG diunduh dari Wikimedia Commons pada 25 Nov 2026 lewat API halaman berkas; di Commons semuanya berlabel *Public domain* (karena bentuknya sederhana), **tetapi logonya tetap merek dagang** Google dan Microsoft. Untuk konten pribadi/edukasi biasanya tidak bermasalah; untuk iklan berbayar atau konten yang menyiratkan kerja sama resmi, periksa kebijakan merek masing-masing dulu. Keputusan pemakaian ada pada pemilik proyek.

| Berkas (`public/logos/`) | Halaman Commons |
|---|---|
| `sheets.svg` | File:Google_Sheets_2020_Logo.svg |
| `docs.svg` | File:Google_Docs_2020_Logo.svg |
| `apps-script.svg` | File:Google_Apps_Script.svg |
| `drive.svg` | File:Google_Drive_icon_(2020).svg |
| `chrome.svg` | File:Google_Chrome_icon_(February_2022).svg |
| `excel.svg` | File:Microsoft_Office_Excel_(2019–present).svg |
| `gmail.svg` | File:Gmail_icon_(2020).svg (diunduh 25 Nov 2026 untuk episode Senin; logo juga merek dagang Google) |
| `chat.svg` | gambar sendiri (balon obrolan generik, episode Laporan); bukan logo aplikasi chat mana pun |
| `wa-web.svg` | gambar sendiri (balon obrolan hijau generik, ikon tab WhatsApp Web episode Teks); **bukan** logo resmi WhatsApp |

Tampilan WhatsApp Web di episode Teks (`src/apps/web/WaWeb.tsx`) adalah **tiruan kode** atas permintaan pemilik proyek (28 Nov 2026): tata letak dan warna menyerupai WhatsApp Web tema terang (rail ikon, daftar chat, panel chat bermotif, pemberitahuan enkripsi, kolom ketik), ikon digambar sendiri, tanpa logo resmi; nama "WhatsApp" hanya di judul tab. WhatsApp adalah merek dagang Meta. Nomor dan kontak fiktif.

Ikon file di desktop (episode Laporan: lembar Sheets, PDF, gambar) digambar sendiri di `src/desktop/Desktop.tsx` (`FileGlyph`), bukan logo resmi.

Tidak dipakai sama sekali: logo Apple dan ikon Finder (menu bar memakai kotak putih polos; dock memakai ikon Folder/Terminal/Pengaturan gambar sendiri di `src/desktop/icons.tsx`).

## Ikon produk AI (storyboard AI0-0, merek dagang pemiliknya)

Atas permintaan pemilik proyek (30 Nov 2026: "boleh download icon yg asli"), storyboard `naskah/storyboard/ai0-0/` memakai **ikon resmi** tiap produk. Berkas PNG diunduh 30 Nov 2026 langsung dari situs vendor ke `naskah/storyboard/ai0-0/ikon/` (belum ke `public/logos/`; dipindah saat tahap tampilan). Semuanya merek dagang pemiliknya dan ditampilkan sebagai **contoh jenis alat**, bukan rekomendasi atau tanda kerja sama. Berkas bukan dari Wikimedia Commons (tidak ada berlabel domain publik untuk produk-produk ini); cek ketentuan penggunaan merek masing-masing bila dipakai untuk iklan berbayar.

| Berkas | Ukuran | Alamat sumber |
|---|---|---|
| `claude.png` | 180×180 | https://claude.ai/apple-touch-icon.png |
| `claude-code.png` | 180×180 | https://code.claude.com/docs/mintlify-assets/_mintlify/favicons/claude-code/pLsy-mRpNksna2sx/_generated/favicon/apple-touch-icon.png |
| `chatgpt.png` | 180×180 | https://chatgpt.com/cdn/assets/favicon-180x180.9e0103ce69.png |
| `gemini.png` | 512×512 | https://www.gstatic.com/lamda/images/gemini_sparkle_4g_512_lt_f94943af3be039176192d.png |
| `antigravity.png` | 276×276 | https://antigravity.google/assets/image/antigravity-logo.png |
| `comet.png` | 32×32 | https://framerusercontent.com/images/bnQ1gGSCHS8T2mb5FVI2rQnx5YI.png (ikon tab halaman https://www.perplexity.ai/comet; beresolusi rendah) |

Tidak dipakai: ikon Codex dan Atlas. Satu-satunya berkas untuk Codex yang ditemukan adalah favicon situs OpenAI Developers (48×48), bukan ikon Codex, dan halaman Atlas memakai ikon ChatGPT, jadi keduanya dilewati supaya tidak salah label. Alamat sumber bisa berubah; hasil unduhan sudah diperiksa berupa PNG sah (tanda tangan berkas dan ukuran) dan dilihat satu per satu.

## Ikon vendor (storyboard Top 10 model AI, merek dagang pemiliknya)

Atas permintaan pemilik proyek (2 Des 2026: "boleh download yg resmi"), storyboard `naskah/storyboard/top-10-model-ai/` memakai ikon resmi tiga vendor. Berkas PNG diunduh 2 Des 2026 langsung dari situs vendor ke `naskah/storyboard/top-10-model-ai/ikon/` (belum ke `public/logos/`). Dipakai sebagai penanda vendor di papan peringkat, bukan tanda kerja sama atau rekomendasi. Cek ketentuan merek bila dipakai untuk iklan berbayar.

| Berkas | Dipakai untuk | Ukuran | Alamat sumber |
|---|---|---|---|
| `openai.png` | model GPT (OpenAI) | 180×180 | https://openai.com/apple-touch-icon.png |
| `claude.png` | model Claude (Anthropic) | 180×180 | https://claude.ai/apple-touch-icon.png |
| `gemini.png` | model Gemini (Google) | 512×512 | https://www.gstatic.com/lamda/images/gemini_sparkle_4g_512_lt_f94943af3be039176192d.png |
| `chatgpt.png` | tidak dipakai di papan (salinan cadangan) | 180×180 | https://chatgpt.com/cdn/assets/favicon-180x180.9e0103ce69.png |

`openai.png` juga disalin ke `public/logos/ai/openai.png` (2 Des 2026) untuk episode Topmodel; claude dan gemini sudah ada di sana. Percobaan `https://www.anthropic.com/apple-touch-icon.png` mengembalikan 404, jadi ikon Claude dipakai untuk Anthropic. Ketiga PNG sudah dilihat langsung dan sah.

## Font (lokal, lisensi OFL)

Disalin dari paket npm `@fontsource` ke `public/fonts/`: Inter (variabel), Roboto 400/500/700, JetBrains Mono 400/500/700. Font macOS (San Francisco) tidak tersedia, jadi menu bar dan jendela native memakai Inter. Roboto dipakai untuk tampilan Google, JetBrains Mono untuk editor kode.

## Animasi Lottie (LottieFiles)

Diunduh 26 Nov 2026 dari LottieFiles (animasi gratis publik, lewat API GraphQL publik `graphql.lottiefiles.com`) ke `public/lottie/`, dipakai `src/desktop/Lotties.tsx` (kejadian `lottie`). Animasi gratis di LottieFiles berada di bawah **Lottie Simple License** (boleh dipakai komersial, tanpa wajib atribusi); atribusi tetap dicatat di sini. Dipakai sesekali saja (pertama kali di episode Xlookup).

| Berkas (`public/lottie/`) | Judul di LottieFiles | Pembuat | Halaman |
|---|---|---|---|
| `cari.json` | Magnifying Glass (#95929) | Badri Narayanan | https://lottiefiles.com/animations/magnifying-glass-pYJfQOYv1h |
| `panah.json` | arrow down (#1045628) | Integratel Servicios | https://lottiefiles.com/animations/arrow-down-HiBUzrLLn1 |
| `peringatan.json` | warning (#112559) | Mohammad Nazir | https://lottiefiles.com/animations/warning-YR8V7ZifwS |
| `berhasil.json` | success check (#1509401) | Deepak Suthar | https://lottiefiles.com/animations/success-check-J2DJhBJPmT |
| `panah-lengkung.json` | Curved arrow (#60282) | Raja Qammer | https://lottiefiles.com/animations/curved-arrow-ULkKOmYgj4 |
| `panah-loop.json` | arrow right (#67449) | Heather Harp | https://lottiefiles.com/animations/arrow-right-H6tIGipcGa |
| `lingkar.json` | Circle Highlight (#83219) | Manish Bohra | https://lottiefiles.com/animations/circle-highlight-VWOiAmV0Z0 |
| `ikon-tabel.json` | lucide:file-spreadsheet (#1500040) | Ayushi Srivastava | https://lottiefiles.com/animations/lucidefile-spreadsheet-dWKJem9892 |
| `ikon-perisai.json` | check shield (#83003) | Anat Lepushkin | https://lottiefiles.com/animations/check-shield-nqAv3RSZMU |
| `ikon-cari.json` | magnifier (#113046) | Md. Imam Hossain | https://lottiefiles.com/animations/magnifier-ZAjOhKVOHL |
| `ilus-tim.json` | team work (#99692) | Abdallah Mushi | https://lottiefiles.com/animations/team-work-t3XtTAOlD6 |
| `ilus-bos.json` | businessman asking questions (#113604) | Simon Castaño | https://lottiefiles.com/animations/businessman-asking-questions-NOYDDb7xlP |
| `ilus-bingung.json` | thinking man (#1510699) | MEminAta | https://lottiefiles.com/animations/thinking-man-pIzmP5eUXk |
| `ilus-bersih.json` | cleaning (#132897) | Chandrapal Makwana | https://lottiefiles.com/animations/cleaning-w1vD2HhXkt |
| `ilus-ketik.json` | Contact agent typing (#129547) | José Velásquez | https://lottiefiles.com/animations/contact-agent-typing-1CClw4Q8aP |
| `ilus-gudang.json` | fulfillment-center-worker (#1032132) | Gaurav Ghale | https://lottiefiles.com/animations/fulfillment-center-worker-hqdxKc0bHN |
| `jam.json` | stopwatch (#1026277) | Didar Aizharyk | https://lottiefiles.com/animations/stopwatch-RcN8ybLaDh |
| `lonceng.json` | bell notification (#63861) | Joy (이주희) | https://lottiefiles.com/animations/bell-notification-xzl42haGZD |

`jam.json` dan `lonceng.json` diunduh 26 Nov 2026 untuk episode Pivot (L1-4): stopwatch di hook ("10 menit lagi") dan lonceng di CTA follow. Berkas `ilus-*` (ilustrasi adegan cerita, kejadian `illus`) juga diunduh 26 Nov 2026 untuk Long 1. Enam berkas sebelum `ilus-*` diunduh 26 Nov 2026 untuk Long 1 (episode Antisalah): panah dan lingkaran untuk menunjuk data, ikon untuk kartu bab. Warna `lingkar` dan `ikon-tabel` diganti lewat kode (`recolor` di `Lotties.tsx`, properti `color`); berkasnya tidak diubah.

Keempatnya JSON murni tanpa gambar eksternal. Ketentuan lisensi bisa berubah: cek halaman tiap animasi sebelum dipakai untuk iklan berbayar.

## Klip meme (episode Query, hak cipta pemiliknya)

Diunduh pemilik proyek dari [Vlipsy](https://vlipsy.com) ke `naskah/meme/`, dipotong ke `public/video/meme/` oleh `scripts/meme.mjs`. Keduanya ikut Git atas keputusan pemilik proyek (repo privat); jangan jadikan repo publik tanpa menghapus klip ini dulu. **Bukan aset bebas hak cipta**: suara klip bisa terdeteksi Content ID (video dibisukan/diklaim), terutama di YouTube atau iklan berbayar. Atas keputusan pemilik proyek (27 Nov 2026) pita bawah berisi watermark Vlipsy dipangkas, dan sumber klip dicantumkan di caption setiap unggahan. Ketentuan pemakaian Vlipsy belum diperiksa; keputusan pemakaian ada pada pemilik proyek.

| Berkas keluaran | Sumber (`naskah/meme/`) | Asal klip | Potongan |
|---|---|---|---|
| `office.mp4` | `vlipsy-the-office-no-god-please-no-6FjfMTG8.mp4` | *The Office* (NBC), "No, God, please no" | 3,55–6,20 dtk |
| `facepalm.mp4` | `vlipsy-naked-gun-33-13-forehead-slap-aI8nvyjk.mp4` | *The Naked Gun 33⅓* (Paramount), tepuk jidat | utuh (2,0 dtk) |
| `moments.mp4` | `vlipsy-spongebob-squarepants-a-few-moments-later-YvbfprNp.mp4` | *SpongeBob SquarePants* (Nickelodeon), "A Few Moments Later" | utuh (1,86 dtk) |
| `wow.mp4` | `vlipsy-azonto-ghost-oh-my-god-wow-tLKt74zE.mp4` | Azonto Ghost, "Oh my God, wow" | 0,40–3,95 dtk |
| `explosion.mp4` (episode Warna) | `vlipsy-jos-bantes-explosion-meme-9K8CxpwL.mp4` | Jos Bantes, *Explosion* | utuh (1,65 dtk) |
| `damage.mp4` (episode Warna) | `vlipsy-steven-he-emotional-damage-rpR7jb3L.mp4` | Steven He, "Emotional damage" | utuh (3,28 dtk) |
| `hehe.mp4` (episode Hari Kerja) | `vlipsy-he-he-boy-meme-ysoXCR1t.mp4` | Ainsley Harriott (BBC), "He he boy" | utuh (1,02 dtk) |
| `cheer.mp4` (episode Hari Kerja) | `vlipsy-despicable-me-minions-cheer-Ox7XRguT.mp4` | *Despicable Me* (Illumination), minion bersorak | 0–2,5 dtk |
| `ron.mp4` (episode Teks) | `vlipsy-parks-and-recreation-ron-throws-computer-in-the-trash-HQ8wdfjM.mp4` | *Parks and Recreation* (NBC), Ron membuang komputer | 1,4–4,4 dtk |
| `whoru.mp4` (episode Teks) | `vlipsy-you-on-kazoo-who-are-you-kPRpOFg5.mp4` | *You on Kazoo!* (Kazoo Kid), "Wait a minute... who are you?" | 1,6–5,5 dtk |
| `panda.mp4` (episode Teks) | `vlipsy-kung-fu-panda-3-think-i-just-peed-a-little-csmzBG9Z.mp4` | *Kung Fu Panda 3* (DreamWorks), "I think I just peed a little" | utuh (4,12 dtk) |

## Wallpaper

Gradien CSS buatan sendiri (`Wallpaper` di `src/desktop/Desktop.tsx`), bukan wallpaper Apple.

## Suara

- **SFX**: dibuat dari rumus oleh `scripts/sfx.mjs` (klik, ketikan, pop, whoosh, ding, chime). Tanpa hak cipta.
- **Narasi** (episode Dashboard): suara prebuilt **Achird** dari Gemini Live (Google), dibuat oleh `scripts/tts.mjs` dari naskah yang disetujui user; berkas ada di `public/audio/dashboard/vo/` (`*.t1.wav` = asli sebelum tempo 1,08). Ketentuan pemakaian keluaran suara Gemini mengikuti syarat Google; kecocokan transkrip 100% di 10 adegan, tetapi logat dan nada **belum didengar** oleh saya.
- **Narasi** (episode Senin): suara Achird yang sama, `public/audio/senin/vo/` (tempo 1,08 lewat `scripts/retime.mjs`), kecocokan transkrip 100% di 11 adegan; **belum didengar** oleh saya.
- **Narasi** (episode Otomatis, YouTube): suara Achird yang sama dengan arahan `delivery` per adegan, `public/audio/otomatis/vo/` (tempo 1,04), 38 adegan, kecocokan transkrip ≥ 97%; **belum didengar** oleh saya.
- **Narasi** (episode Xlookup, L1-3): suara Achird, `public/audio/xlookup/vo/`, 9 adegan, kecocokan transkrip 96–100% (adegan `kiri` lolos di percobaan ke-3); **belum didengar** oleh saya.
- **Narasi** (episode Antisalah, Long 1 YouTube): suara Achird, `public/audio/antisalah/vo/`, 47 adegan (8 menit 48 detik), kecocokan transkrip 92–100% (adegan `b4b` lolos di percobaan ke-2); **belum didengar** oleh saya.
- **Narasi dan wajah** (episode Pivot, L1-4): **rekaman pemilik proyek sendiri** (`naskah/klip/video-l1-4.mp4`), bukan TTS. Suara dirapikan oleh `scripts/rekaman.mjs` (EQ, kompresi ringan, −14 LUFS), ditranskrip `scripts/transcribe.mjs` (Gemini 3.5 Transcribe), dipotong per adegan menurut `cuts.json` → `public/audio/pivot/vo/`. Klip wajah `public/video/pivot/face-*.mp4` dibuat `scripts/face-track.py` dengan detektor wajah **YuNet** (`scripts/models/face_detection_yunet_2023mar.onnx`, dari [opencv_zoo](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet), lisensi MIT). Wajah dan suara milik pemilik proyek; jangan dipakai di luar konten ini tanpa izinnya.
- **Berkas suara tidak ikut Git** (`public/audio/*/vo/`, ±65 MB hasil TTS): buat ulang dengan `node scripts/tts.mjs <dashboard|senin|otomatis>` (butuh `GEMINI_API_KEY` di `.env.local`; hasilnya berbeda tipis tiap kali, tetapi jadwal adegan mengikuti `vo.json` yang dibuat ulang bersamanya). `src/episodes/*/vo.json` ikut Git sebagai catatan durasi.
- **Musik**: `public/audio/music.wav` dipotong dari lagu milik pemilik proyek (`C:\code\RND\untouch-recipe\Fresh Dynamics.m4a`) oleh `scripts/music.mjs`. Episode Otomatis memakai `public/audio/music-yt.wav` (jendela 150 dtk yang diulang mulus lewat `scripts/music-loop.mjs`; sumber sama). **Tidak ikut Git** (`.gitignore`: `*.m4a`, `public/audio/music*`). Tanpa file itu, hapus properti `music` di episode atau jalankan `npm run music` setelah menaruh lagu.

## Data contoh

Nama dan nilai siswa pada episode Rapor fiktif (`src/episodes/rapor/data.ts`). Nama sekolah "SMP Nusantara Mandiri" rekaan.

Episode Dashboard dan Senin memakai merek "Kopi Senja" dan data postingan fiktif (`src/episodes/dashboard/data.ts`). Nama orang di Gmail (Rani, Andi, Sari, Dewi) dan alamat `@kopisenja.example` rekaan (domain `.example` memang dicadangkan untuk contoh); isi kotak masuk lainnya rekaan.
- **Narasi** (episode Ai0pilihalat, AI0-0): suara prebuilt **Rasalgethi** dari Gemini Live (Google), dibuat `node scripts/tts.mjs pilihalat` (30 Nov 2026); kecocokan transkrip 93–100% per adegan, logat dan nada **belum didengar** oleh saya. Ikon AI di atas disalin ke `public/logos/ai/` untuk jendela Finder "Aplikasi AI" episode ini.
- **Hasil AI di episode Ai0pilihalat** (revisi 2, 30 Nov 2026): jawaban chat dari Gemini API `gemini-3.5-flash` dan kode `menu.html` dari Claude Code; prompt, tanggal, dan keluaran mentah di `naskah/ai-run/ai0-0/`. Ikon `comet.png` tidak dipakai lagi di episode ini (Browser AI = Chrome). `public/logos/web.svg` = ikon globe buatan sendiri untuk tab situs fiktif.

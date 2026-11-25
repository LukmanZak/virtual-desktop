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

Tidak dipakai sama sekali: logo Apple dan ikon Finder (menu bar memakai kotak putih polos; dock memakai ikon Folder/Terminal/Pengaturan gambar sendiri di `src/desktop/icons.tsx`).

## Font (lokal, lisensi OFL)

Disalin dari paket npm `@fontsource` ke `public/fonts/`: Inter (variabel), Roboto 400/500/700, JetBrains Mono 400/500/700. Font macOS (San Francisco) tidak tersedia, jadi menu bar dan jendela native memakai Inter. Roboto dipakai untuk tampilan Google, JetBrains Mono untuk editor kode.

## Wallpaper

Gradien CSS buatan sendiri (`Wallpaper` di `src/desktop/Desktop.tsx`), bukan wallpaper Apple.

## Suara

- **SFX**: dibuat dari rumus oleh `scripts/sfx.mjs` (klik, ketikan, pop, whoosh, ding, chime). Tanpa hak cipta.
- **Narasi** (episode Dashboard): suara prebuilt **Achird** dari Gemini Live (Google), dibuat oleh `scripts/tts.mjs` dari naskah yang disetujui user; berkas ada di `public/audio/dashboard/vo/` (`*.t1.wav` = asli sebelum tempo 1,08). Ketentuan pemakaian keluaran suara Gemini mengikuti syarat Google; kecocokan transkrip 100% di 10 adegan, tetapi logat dan nada **belum didengar** oleh saya.
- **Narasi** (episode Senin): suara Achird yang sama, `public/audio/senin/vo/` (tempo 1,08 lewat `scripts/retime.mjs`), kecocokan transkrip 100% di 11 adegan; **belum didengar** oleh saya.
- **Narasi** (episode Otomatis, YouTube): suara Achird yang sama dengan arahan `delivery` per adegan, `public/audio/otomatis/vo/` (tempo 1,04), 38 adegan, kecocokan transkrip ≥ 97%; **belum didengar** oleh saya.
- **Berkas suara tidak ikut Git** (`public/audio/*/vo/`, ±65 MB hasil TTS): buat ulang dengan `node scripts/tts.mjs <dashboard|senin|otomatis>` (butuh `GEMINI_API_KEY` di `.env.local`; hasilnya berbeda tipis tiap kali, tetapi jadwal adegan mengikuti `vo.json` yang dibuat ulang bersamanya). `src/episodes/*/vo.json` ikut Git sebagai catatan durasi.
- **Musik**: `public/audio/music.wav` dipotong dari lagu milik pemilik proyek (`C:\code\RND\untouch-recipe\Fresh Dynamics.m4a`) oleh `scripts/music.mjs`. Episode Otomatis memakai `public/audio/music-yt.wav` (jendela 150 dtk yang diulang mulus lewat `scripts/music-loop.mjs`; sumber sama). **Tidak ikut Git** (`.gitignore`: `*.m4a`, `public/audio/music*`). Tanpa file itu, hapus properti `music` di episode atau jalankan `npm run music` setelah menaruh lagu.

## Data contoh

Nama dan nilai siswa pada episode Rapor fiktif (`src/episodes/rapor/data.ts`). Nama sekolah "SMP Nusantara Mandiri" rekaan.

Episode Dashboard dan Senin memakai merek "Kopi Senja" dan data postingan fiktif (`src/episodes/dashboard/data.ts`). Nama orang di Gmail (Rani, Andi, Sari, Dewi) dan alamat `@kopisenja.example` rekaan (domain `.example` memang dicadangkan untuk contoh); isi kotak masuk lainnya rekaan.

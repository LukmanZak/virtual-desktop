# Naskah Reels: "Top 10 model AI saat ini (Desember 2026)"

Status: **diproduksi** (2 Des 2026): episode `Topmodel` (`src/episodes/topmodel/`, papan di `src/desktop/TopModel.tsx`), suara Rasalgethi, render `out/topmodel-9x16.mp4` (85 dtk, -14,07 LUFS). Tiap model: ikon + nama tampil besar di tengah saat disebut, lalu kartu yang sama bergerak mulus ke barisnya; meme Kazoo setelah nomor 8 dan Azonto setelah nomor 1. Suara hasil TTS belum didengar manusia. Draf 2 (sebelum produksi): Menggantikan draf 1 "Tier list 10 AI (S–D)" (berkas `tier-list-10-ai.md` dihapus) atas permintaan user: bukan tier, tapi **Top 10 model AI saat ini**. Usul slug `Topmodel` (`src/episodes/topmodel/`), suara **Rasalgethi**, portrait saja (`formats: ['9x16']`), render `out/topmodel-9x16.mp4`. Reels mandiri; tempatnya di path diputuskan saat review.

**Sumber urutan:** satu papan peringkat, [BenchLM "Best AI Models" (overall)](https://benchlm.ai/best/overall), tertulis *Last updated 27 November 2026*. Urutan **tidak dikarang** dan **tidak diuji sendiri**; di layar dan narasi disebut "menurut papan peringkat BenchLM". Papan lain (mis. Arena teks) urutannya berbeda: lihat *Cek fakta*.

| | |
|---|---|
| Format | 9:16 portrait (1080×1920), `formats: ['9x16']` |
| Durasi | Perkiraan ±1:05–1:15 (narasi ±115 kata pada ±1,9 kata/dtk ≈ 61 dtk, ditambah dua meme ±4 dtk dan jeda ketuk). Batas 1:30 |
| Suara | Rasalgethi (Gemini) |
| Pola | Hitung mundur 10 → 1, juara terakhir. Pemicu kirim: "kirim ke temenmu yang bilang AI itu sama aja" |
| Layar | Papan peringkat sepuluh baris di desktop; logo tiga vendor |
| Brand | Anthropic, OpenAI, Google. Tanpa mitra; tanpa merendahkan merek mana pun |

**Intinya:** menurut BenchLM per 27 November 2026, sepuluh besar seluruhnya model berbayar (proprietary): **1** Claude Fable 5.2, **2** GPT-6.2 Astra, **3** Gemini 4 Neon, **4** Gemini 4 Carbon, **5** GPT-6 Astra, **6** GPT-6.2 Sol, **7** Claude Opus 5.5, **8** GPT-6.1 Sol, **9** GPT-6.1 Terra, **10** Gemini 4 Argon. Hanya tiga vendor yang masuk. Penutup jujur: satu papan, satu tanggal, papan lain bisa beda.

## Papan peringkat (isi layar)

| # | Model | Vendor | Skor BenchLM | Warna baris |
|---|---|---|---|---|
| 10 | Gemini 4 Argon | Google | 79 | butter |
| 9 | GPT-6.1 Terra | OpenAI | 80,8 | peach |
| 8 | GPT-6.1 Sol | OpenAI | 81,1 | peach |
| 7 | Claude Opus 5.5 | Anthropic | 82,6 | sky |
| 6 | GPT-6.2 Sol | OpenAI | 82,7 | peach |
| 5 | GPT-6 Astra | OpenAI | 83,7 | peach |
| 4 | Gemini 4 Carbon | Google | 88,6 | butter |
| 3 | Gemini 4 Neon | Google | 91,2 | butter |
| 2 | GPT-6.2 Astra | OpenAI | 91,7 | peach |
| 1 | Claude Fable 5.2 | Anthropic | 93,2 | sky → lavender sorot juara |

Warna mengikuti vendor (OpenAI peach, Google butter, Anthropic sky), bukan merah/hijau. Di layar: nomor besar, nama model, logo vendor; skor hanya muncul di nomor 1 dan sorotan akhir.

## Adegan

Judul layar gaya Label pastel (`ttl` variant 1), tanpa lencana bernomor. Papan setinggi layar (`hideDock: true`); baris terisi dari bawah (10) ke atas (1). Subtitle kapsul gelap di y ≈ 1488. Nomor di layar hanya urutan peringkat, bukan ID episode.

| # | Waktu (perkiraan) | Tahap | Suara (VO) | Judul di layar | Visual di virtual desktop (portrait) | Bingkai |
|---|---|---|---|---|---|---|
| 1 | 0:00–0:09 | HOOK | Desember dua ribu dua puluh enam. Ini sepuluh model AI paling jago saat ini, menurut papan peringkat BenchLM. Nomor satunya mungkin bukan yang kamu kira. | Top 10 model AI (atas) | Jendela Chrome terbuka ke halaman papan peringkat tiruan; sepuluh baris kosong bernomor. Kursor menyorot judul halaman, lalu baris diacak sesaat dan menutup | Papan utuh sepuluh baris, judul atas |
| 2 | 0:09–0:20 | HITUNG MUNDUR | Sepuluh: Gemini empat Argon. Sembilan: GPT enam titik satu Terra. Delapan: GPT enam titik satu Sol. | 10 → 8 (atas) | Tiga baris terisi berurutan dari bawah; kamera zoom ke tiga baris bawah. Logo vendor menempel di tiap baris | Tiga baris utuh dengan nomor, nama, logo. **Meme 1** setelah kalimat |
| 3 | 0:24–0:32 | HITUNG MUNDUR | Tujuh: Claude Opus lima titik lima. Enam: GPT enam titik dua Sol. | 7 dan 6 (atas) | Dua baris terisi; zoom bergeser naik | Dua baris utuh |
| 4 | 0:32–0:40 | HITUNG MUNDUR | Lima: GPT enam Astra. Empat: Gemini empat Carbon. | 5 dan 4 (atas) | Dua baris terisi; zoom naik | Dua baris utuh |
| 5 | 0:40–0:46 | HITUNG MUNDUR | Tiga: Gemini empat Neon. | 3 (atas, besar) | Satu baris terisi, ada jeda; layar sedikit redup | Satu baris utuh |
| 6 | 0:46–0:52 | HITUNG MUNDUR | Dua: GPT enam titik dua Astra. | 2 (atas, besar) | Satu baris terisi; baris nomor satu masih kosong dan berdenyut | Baris 2 utuh, baris 1 kosong terlihat di atasnya |
| 7 | 0:52–1:02 | JUARA | Dan nomor satu: Claude Fable lima titik dua. Skornya sembilan puluh tiga koma dua. | 1 (atas, besar) | Layar redup, lalu baris 1 jatuh dan menyala lavender; skor muncul; Lottie percikan sekali. **Meme 2** setelah kalimat | Baris 1 utuh dengan skor besar |
| 8 | 1:02–1:12 | JUJUR | Tapi ini cuma satu papan, per akhir November. Papan lain bisa beda urutan, dan yang paling cocok tergantung kerjaanmu. | Satu papan, bukan hukum (bawah) | Zoom mundur ke papan utuh; sebuah tab kedua terbuka ke papan lain dengan urutan sedikit beda, lalu menutup | Papan utuh; judul bawah supaya papan tidak tertutup |
| 9 | 1:12–1:20 | CTA | Kirim ke temenmu yang bilang semua AI itu sama aja. Next: cara milih alat buat kerjaanmu. Follow, ya! | Kirim ke temenmu → Follow, ya! | Layar redup; kartu pastel bergambar: dua gelembung chat saling debat, lalu kartu "Next" | Dua kartu di zona tengah, satu kata besar per kartu |

**Hitungan VO:** ±115 kata (batas ±150), jadi ada ruang. Bila setelah TTS lewat ±1:28, pangkas berurutan:
1. Adegan 8: buang "dan yang paling cocok tergantung kerjaanmu".
2. Adegan 1: buang "Nomor satunya mungkin bukan yang kamu kira." (hook jadi lebih pendek).
3. Adegan 9: buang "Next: cara milih alat buat kerjaanmu." dan tampilkan kartu Next tanpa suara.

Jangan memangkas adegan 7 (juara) dan adegan 8 (penahan klaim: satu papan, satu tanggal).

## Meme

Dua, mengikuti suasana. Layar hitam polos, klip landscape di tengah, tanpa tulisan, subtitle, transisi, atau SFX; narasi berhenti selama meme.

| Posisi | Suasana | Meme | Berkas |
|---|---|---|---|
| Setelah adegan 2 ("...GPT enam titik satu Sol.") | Bingung: nama model panjang dan mirip semua | Kazoo, "Who are you?" | `naskah/meme/vlipsy-you-on-kazoo-who-are-you-kPRpOFg5.mp4` (sudah ada) |
| Setelah adegan 7 ("...sembilan puluh tiga koma dua.") | Takjub: juara satu | Azonto, "Oh my God, wow" | belum dipilih; cari di `naskah/meme/` atau unduh baru |

## Cek fakta

| Klaim | Status | Catatan |
|---|---|---|
| Urutan 1–10 dan skornya | ✅ sumber | [benchlm.ai/best/overall](https://benchlm.ai/best/overall), *Last updated 27 Nov 2026*, dibaca 2 Des 2026. **Bukan uji sendiri**; skor gabungan BenchLM (bobot: agentic 25%, coding 25%, nalar 20%, pengetahuan 15%, matematika 10%, instruksi 5%; preferensi Arena dibatasi 10%) |
| Sepuluh besar semuanya model berbayar | ✅ sumber | Model open-weight terbaik di papan itu DeepSeek V4.1 Flash 1017 di peringkat 21 (skor 70); **tidak disebut di layar**, bisa jadi catatan caption |
| "Papan lain bisa beda urutan" | ✅ sumber | Arena teks (snapshot 11 Nov 2026) menaruh Gemini 4 Carbon di nomor 1, Muse Wonder (Meta) nomor 2, Claude Opus 5.5 nomor 3: [arena.ai](https://arena.ai/leaderboard/chat/text?rankBy=labs). Ini alasan adegan 8 menyebut "papan lain" |
| Nama model dan versi | 🟡 | Ditulis persis seperti di papan BenchLM; beberapa nama (mis. "Astra", "Sol", "Terra") **belum saya cek ke situs vendor**. Cek ke pengumuman resmi sebelum produksi |
| "Menurut papan peringkat BenchLM" | ✅ | Sengaja disebut di VO supaya klaim milik sumber, bukan kita |
| Tanpa harga, kuota, klaim "terbaik mutlak" | ✅ | Sesuai aturan seri |

**Risiko:** angka cepat berubah; papan diperbarui hampir tiap minggu. Perbarui papan sehari sebelum render, dan ganti tanggal di VO dan caption bila berubah. Tiga dari sepuluh tertulis serupa ("GPT enam titik satu/dua"), jadi nama diucapkan lambat dan jelas.

## Kebutuhan produksi

- Episode baru `src/episodes/topmodel/script.ts`, daftarkan di `src/episodes/index.ts`; komponen desktop tidak diubah. Papan peringkat perlu halaman web tiruan kecil (sepuluh baris + logo); tambah hanya bila perlu, lalu `state.ts` dan `resolve.ts`.
- Logo: **ChatGPT/OpenAI, Claude/Anthropic, dan Gemini/Google sudah ada** di `public/logos/ai/`. Tidak ada logo baru yang dibutuhkan (kekurangan draf 1 hilang).
- Data papan satu kali di `episodes/topmodel/data.ts`, dipakai video dan uji. `test/topmodel.test.ts` memeriksa sepuluh baris, urutan naik 10→1, dan tiap skor sama dengan tabel di naskah ini.
- `test/layout.test.ts` untuk tata letak portrait; baris yang ditunjuk utuh dan tidak tertutup judul atau subtitle.

## Catatan suara

Nada: hook penasaran, hitung mundur makin naik, jeda sebelum "nomor satu", adegan 8 lebih pelan dan jujur. Kata rawan lafal, pecah ejaannya di `voice.json`: "BenchLM" (bens-el-em), "Gemini" (je-mi-nai), "Argon" (ar-gon), "Terra", "Sol", "Astra", "Opus" (o-pus), "Fable" (fei-bel), "GPT" (ji-pi-ti), "Anthropic" tidak diucapkan. Angka dan versi ditulis sebagai kata ("enam titik dua"), subtitle menggabungkannya lagi jadi digit.

## Caption Instagram (draf)

Nomor satunya bikin kaget nggak? 👀 Komen model AI yang kamu pakai sekarang, aku cek dia di peringkat berapa.
Simpan, nanti kita cek lagi bulan depan, peringkatnya pasti geser.

Per 27 November 2026 · Sumber: BenchLM, bukan uji sendiri · Papan lain bisa beda
Meme: Kazoo "Who are you?", Azonto (sumber diisi saat produksi)

#AI #ChatGPT #Gemini #Claude #Top10 #BelajarAI #TipsAI #UMKM

## Alternatif hook

- "Sepuluh model AI terbaik saat ini, dan tiga perusahaan nguasain semuanya."
- "Kamu pakai AI yang mana? Cek dia ada di peringkat berapa."

## Yang perlu diputuskan saat review

1. **Sumber peringkat:** BenchLM overall (dipakai di draf ini) atau papan lain (mis. Arena teks, urutannya beda: Gemini 4 Carbon nomor 1). Papan yang dipilih menentukan siapa juara.
2. **Nama model asli atau nama populernya** ("ChatGPT", "Gemini", "Claude") untuk penonton awam; draf ini memakai nama model persis papan, dan logo vendor menjembatani.
3. **Mau uji sendiri?** Draf ini murni mengutip papan. Menjalankan satu tugas sama ke beberapa model menambah bobot, tetapi `scripts/ai-run.mjs` baru mendukung Gemini.
4. Satu Reels mandiri atau jadi pembuka seri "pilih alat" (nyambung ke AI0-0).

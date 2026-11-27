# Panduan transkripsi dengan Gemini: Live 3.8 dan 3.5 Transcribe

Diuji 26 November 2026 dengan Node.js, `@google/genai` 2.32.0, dan satu klip suara Indonesia ±28 detik (enam kalimat). Hal yang hanya berasal dari dokumentasi resmi (belum kuuji sendiri) ditandai **(dokumen)**.

## 1. Mana yang dipakai

| Kebutuhan | Pilihan | Hasil uji (klip 28 detik) |
|---|---|---|
| Transkrip file audio | **Gemini 3.5 Transcribe** (`gemini-3.5-transcribe`) | ±4 detik, hampir persis naskah |
| Transkrip dari mikrofon atau streaming | **3.5 Transcribe Live** (`gemini-3.5-transcribe-live`) | ±36 detik (audio dikirim real-time), sama akurat |
| Percakapan suara yang sekaligus butuh transkrip | **Gemini Live 3.8 extended thinking** (`gemini-3.8-live-extended-thinking`) | ±36 detik, akurat, tapi modelnya ikut membalas |

Kemampuan tiap cara:

| Fitur | 3.5 Transcribe (file) | 3.5 Transcribe Live | Gemini Live 3.8 extended |
|---|---|---|---|
| Dokumen resmi menyebut transkripsi | Ya | Ya | **Tidak** untuk varian extended (hanya `gemini-3.8-live`); teruji jalan |
| `languageCodes` (`id-ID`) | Teruji | Teruji | Teruji |
| `customVocabulary` | Teruji | **(dokumen)** | Diterima server |
| Mode `smart` | Teruji | Teruji (klip pendek) | Tidak ada |
| Timestamp per kata | **Teruji** | Tidak didukung **(dokumen)** | Ditolak server (kode 1007) |
| Diarization (pembicara) | Teruji (1 pembicara) | Tidak didukung **(dokumen)** | Ditolak server (kode 1007) |
| Keluaran hanya teks | Ya | Ya | **Tidak**, hanya AUDIO (TEXT ditolak, kode 1007) |
| Batas durasi | 1 jam per request, 30 menit bila timestamp kata atau diarization **(dokumen)** | 10 menit per sesi **(dokumen)** | Audio saja 15 menit per sesi **(dokumen)** |
| Harga kira-kira **(dokumen)** | ±$0,005 per menit (campuran masukan+keluaran) | ±$0,009 per menit | Audio masuk $0,005 + audio keluar $0,018 per menit |
| Free tier | Ada, **3 request per menit** (kena 429 saat uji) | Ada | Ada (batas tidak kuukur) |

## 2. Persiapan

```powershell
npm i @google/genai
```

Simpan kunci di variabel lingkungan `GEMINI_API_KEY`. Jangan tulis kunci di kode atau di repo.

Untuk Live, audio harus **PCM 16-bit, 16 kHz, mono**. Ubah audio apa pun dengan ffmpeg:

```powershell
ffmpeg -i input.mp3 -ar 16000 -ac 1 -c:a pcm_s16le out.wav
```

ffmpeg bawaan Remotion tidak punya format keluaran `s16le` mentah (error "Invalid argument"). Keluarkan ke `.wav`, lalu buang header WAV di kode (fungsi `wavToPcm` di bawah).

Kode umum yang dipakai semua cara:

```js
import fs from 'node:fs';
import { GoogleGenAI, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: 'v1beta' } });
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ambil PCM mentah dari WAV 16 kHz mono 16-bit
function wavToPcm(buf) {
  let off = 12;
  while (off < buf.length - 8) {
    const id = buf.toString('ascii', off, off + 4), n = buf.readUInt32LE(off + 4);
    if (id === 'data') return buf.subarray(off + 8, off + 8 + n);
    off += 8 + n;
  }
  throw new Error('chunk "data" tidak ditemukan');
}
```

## 3. Cara A: Gemini 3.5 Transcribe (file)

Modelnya dipanggil lewat **Interactions API** (`ai.interactions.create`), bukan `generateContent`.

```js
async function transcribeFile(wavPath, { words = false, smart = false, vocab = [], lang = ['id-ID'] } = {}) {
  const cfg = { language_codes: lang };
  if (words) cfg.mode = { type: 'verbatim', timestamp_granularities: ['word'] };   // timestamp per kata
  else if (smart) cfg.mode = 'smart';
  if (vocab.length) cfg.custom_vocabulary = vocab;                                  // mis. ['My Labs']

  const r = await ai.interactions.create({
    model: 'gemini-3.5-transcribe',
    input: [{ type: 'audio', data: fs.readFileSync(wavPath).toString('base64'), mime_type: 'audio/wav' }],
    generation_config: { transcription_config: cfg },                               // snake_case!
  });

  const wordInfo = (r.steps ?? [])
    .flatMap(s => (s.content ?? []).flatMap(c => c.annotations ?? []))
    .filter(a => a.type === 'word_info');
  return { text: r.output_text, words: wordInfo };   // words: { text, start_offset: '1s', end_offset: '1.500s', speaker? }
}

// contoh
const a = await transcribeFile('out.wav', { vocab: ['My Labs'] });
console.log(a.text);
const b = await transcribeFile('out.wav', { words: true });
for (const w of b.words) console.log(w.start_offset, w.end_offset, w.text);
```

Yang perlu diperhatikan:

- **Nama field harus snake_case** (`generation_config`, `transcription_config`, `language_codes`). Versi camelCase (`generationConfig`) ditolak dengan error 400, padahal dokumen memuat camelCase.
- **`custom_vocabulary` tidak boleh digabung dengan timestamp kata** (server menjawab 400 "custom_vocabulary is incompatible with word timestamps"). Menurut dokumen, kata kunci juga tidak boleh bersama diarization, dan mode `smart` tidak boleh bersama timestamp atau diarization.
- **Mode `smart` kurang cocok untuk kalimat pendek.** "Sembilan puluh enam animasi. Satu tempat. My Labs." menjadi "96 Animasi, 1 Tempat, Mylabs." (semua kata berhuruf besar, "satu" menjadi "1"). Mode `verbatim` memberi "96 animasi, satu tempat, My Labs.".
- **Angka besar ditulis sebagai digit** ("sembilan puluh enam" menjadi "96"), tapi kata kecil seperti "satu" tetap kata.
- **Free tier dibatasi 3 request per menit.** Aku kena error 429 saat menguji. Beri jeda atau tambahkan retry, misalnya (contoh, belum diuji):
  ```js
  async function withRetry(fn, tries = 3) {
    for (let i = 0; ; i++) {
      try { return await fn(); }
      catch (e) { if (e?.status !== 429 || i >= tries - 1) throw e; await sleep(25000); }
    }
  }
  ```
- **Diarization:** `mode: { type: 'verbatim', diarization_mode: 'speaker' }`. Pada klipku (satu pembicara) hasilnya satu segmen dengan `speaker: 'spk:0'`. Akurasi untuk banyak pembicara belum kuuji. Menurut dokumen maksimal 8 pembicara (3 atau lebih masih eksperimental).
- **File besar:** unggah dulu dengan `ai.files.upload({ file, config: { mimeType } })`, lalu kirim `{ type: 'audio', uri: file.uri, mime_type: file.mimeType }` sebagai pengganti `data`. Cara upload ini berhasil kuuji pada klip kecil; batas ukuran inline base64 tidak kutemukan di dokumen.
- **Format audio** yang didukung menurut dokumen: wav, mp3, aiff, aac, ogg, flac, m4a, webm, dan lain-lain.
- Audio yang lebih panjang dari batas dipotong diam-diam dan status tetap `completed` **(dokumen)**. Pecah audio per 30 menit.

## 4. Cara B: Live (3.5 Transcribe Live atau Gemini Live 3.8)

Satu fungsi dipakai untuk dua model; yang beda hanya `model` dan `config`.

```js
async function transcribeLive({ model, config, pcm }) {
  let text = '', last = Date.now(), closed = false;
  const session = await ai.live.connect({
    model, config,
    callbacks: {
      onmessage: m => {
        // 3.5 Transcribe Live juga mengirim serverContent.interimInputTranscription (hipotesis sementara)
        const t = m.serverContent?.inputTranscription?.text;
        if (t) { text += t; last = Date.now(); }
      },
      onerror: e => console.error('live error:', e.message),
      onclose: () => { closed = true; },
    },
  });

  for (let i = 0; i < pcm.length; i += 3200) {            // 100 ms per chunk (16 kHz x 2 byte x 0,1 s)
    session.sendRealtimeInput({ audio: { data: pcm.subarray(i, i + 3200).toString('base64'), mimeType: 'audio/pcm;rate=16000' } });
    await sleep(100);                                      // kirim mendekati waktu nyata
  }
  session.sendRealtimeInput({ audioStreamEnd: true });
  last = Date.now();                                       // hitung "diam" SETELAH audio selesai dikirim
  const t0 = Date.now();
  while (!closed && Date.now() - last < 4000 && Date.now() - t0 < 40000) await sleep(250);
  session.close();
  return text.trim();
}

const pcm = wavToPcm(fs.readFileSync('out.wav'));

// 1) 3.5 Transcribe Live: teks saja
const live35 = await transcribeLive({
  pcm, model: 'gemini-3.5-transcribe-live',
  config: {
    responseModalities: [Modality.TEXT],
    inputAudioTranscription: { languageCodes: ['id-ID'] },   // opsional: customVocabulary: [...], mode: 'SMART'
  },
});

// 2) Gemini Live 3.8 extended thinking: harus AUDIO
const live38 = await transcribeLive({
  pcm, model: 'gemini-3.8-live-extended-thinking',
  config: {
    responseModalities: [Modality.AUDIO],                    // TEXT saja ditolak server (kode 1007)
    inputAudioTranscription: { languageCodes: ['id-ID'] },
    systemInstruction: 'Kamu hanya pendengar. Jangan menjawab panjang.',
    thinkingConfig: { thinkingLevel: 'LOW', includeThoughts: true },
  },
});
```

Yang perlu diperhatikan:

- **Teks baru keluar setelah audio selesai.** Pada klip 28 detik, seluruh transkrip datang sebagai satu blok setelah `audioStreamEnd`. Bug yang sempat kualami: waktu "diam" dihitung dari awal fungsi, sehingga loop berhenti sebelum teks tiba dan hasilnya kosong. Itu sebabnya ada `last = Date.now()` setelah `audioStreamEnd`.
- **Kirim `audioStreamEnd` di akhir** (atau beri diam sekitar 1 detik), kalau tidak giliran bicara tidak ditutup dan transkrip tertahan.
- **Format masukan:** PCM 16-bit, 16 kHz, mono, little-endian, MIME `audio/pcm;rate=16000`. Chunk ±100 ms.
- **3.5 Transcribe Live:**
  - `inputTranscription` adalah teks final; `interimInputTranscription` adalah hipotesis yang terus diperbarui saat orang bicara (berguna untuk tampilan langsung).
  - Mode VERBATIM: tambahkan teks final ke buffer. Mode SMART: menurut dokumen teksnya kumulatif sehingga buffer harus **diganti**, bukan ditambah. SMART hanya kuuji pada klip pendek.
  - Tidak ada timestamp kata dan diarization **(dokumen)**.
  - Untuk kontrol manual (push-to-talk): `realtimeInputConfig: { automaticActivityDetection: { disabled: true } }`, lalu kirim `activityStart: {}` dan `activityEnd: {}` **(dokumen)**.
- **Gemini Live 3.8 extended thinking:**
  - Tetap model audio-ke-audio. Ia bisa membalas ("Saya cek dulu ya."), dan kamu membayar audio keluarannya. Abaikan audio balasan.
  - `outputAudioTranscription: {}` memberi teks balasan model di `serverContent.outputTranscription.text`.
  - Pada extended thinking, `turnComplete` belum tentu berarti model idle **(dokumen)**. Jangan memakainya sebagai satu-satunya tanda selesai.
  - `wordTimestamp` dan `diarization` ditolak server (kode 1007: "not supported in BidiGenerateContent").
  - Dokumen resmi tidak menyebut transkripsi untuk varian extended-thinking (hanya `gemini-3.8-live`). Fungsinya teruji hari ini, tapi bukan jaminan resmi dan bisa berubah.
- **Batas sesi:** 3.5 Transcribe Live 10 menit; Gemini Live 3.8 audio saja 15 menit **(dokumen)**. Server mengirim pesan `goAway` sebelum koneksi diputus, dan `sessionResumption` memungkinkan menyambung ulang. Untuk audio lebih panjang, potong per sesi.
- Live API masih berstatus preview **(dokumen)**; nama field dan perilaku bisa berubah.

## 5. Hasil uji

Naskah (6 kalimat, ±28,6 detik, jeda 0,6 detik antarkalimat):

> Sembilan puluh enam animasi. Satu tempat. My Labs. Tiga dimensi, dua dimensi. Realistis, kartun, clay, kertas. Cari gayanya, buka, lalu satu klik: prompt lengkapnya tersalin. Gaya, warna, format, teknik. Semua sudah tertulis. Isi yang kosong. Prompt-nya menyuruh AI bertanya dulu. My Labs. Eksperimen gerak, digerakkan dengan kode.

| Cara | Keluaran | Waktu |
|---|---|---|
| 3.5 Transcribe (file) | 96 animasi, satu tempat, MyLabs. Tiga dimensi, dua dimensi, realistis, kartun, clay, kertas. Cari gayanya, buka, lalu satu klik, prompt lengkapnya tersalin. Gaya, warna, format, teknik, semua sudah tertulis. Isi yang kosong, prompt-nya menyuruh AI bertanya dulu. MyLabs, eksperimen gerak digerakkan dengan kode. | ±4 detik |
| 3.5 Transcribe Live | Sama persis dengan di atas | ±36 detik |
| Gemini Live 3.8 extended | Sama, tapi "My Labs" (dengan spasi) | ±36 detik |

Perbedaan dari naskah pada ketiganya: ":" menjadi ",", "sembilan puluh enam" menjadi "96", dan satu koma di kalimat terakhir hilang. Hanya 3.5 Transcribe yang menulis "MyLabs" tanpa spasi; `custom_vocabulary: ['My Labs']` memperbaikinya.

Timestamp kata (3.5 Transcribe file): 45 kata, kata pertama `["96", "0.100s", "1s"]`, kata terakhir `["kode.", "27.600s", "27.900s"]`.

Token: audio 3,8 detik = 96 token masuk (±25 token per detik).

## 6. Rekomendasi dan catatan

- **Transkrip biasa (file):** pakai 3.5 Transcribe (Cara A). Paling cepat, murah, dan satu-satunya yang punya timestamp kata dan diarization.
- **Dari mikrofon atau streaming:** pakai 3.5 Transcribe Live.
- **Gemini Live 3.8:** hanya bila butuh percakapan suara dan transkripnya sekaligus.
- **Skrip TTS yang memeriksa kemiripan lewat `outputAudioTranscription`:** normalisasikan angka dulu sebelum membandingkan, karena transkrip memakai digit ("96") sementara naskah menulis huruf ("sembilan puluh enam").
- Gunakan `languageCodes: ['id-ID']` untuk bahasa Indonesia; bila kosong, bahasa dideteksi otomatis.

## 7. Batas pengujian

- Klip uji hanya satu, ±28 detik, bersih, satu pembicara, dibuat dari TTS (bukan rekaman manusia).
- Belum diuji: audio lebih dari 30 detik, audio bising, banyak pembicara, SMART pada audio panjang, dan batas durasi.
- Tanda **(dokumen)** berarti informasi dari dokumentasi resmi, belum kubuktikan sendiri.

## 8. Sumber

- [Gemini 3.5 Transcribe (halaman model)](https://aistudio.google.com/docs/models/gemini-3.5-transcribe)
- [Transcribe (file)](https://aistudio.google.com/docs/transcribe)
- [Live transcribe](https://aistudio.google.com/docs/live-api/live-transcribe)
- [Live API capabilities](https://aistudio.google.com/docs/live-api/capabilities)
- [Live API session management](https://aistudio.google.com/docs/live-api/session-management)
- [Gemini 3.8 Live Extended Thinking (halaman model)](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-live-extended-thinking)
- [Build real-time voice applications with Gemini 3.8 Live and 3.5 Transcribe](https://blog.google/innovation-and-ai/technology/developers-tools/build-real-time-voice-applications-gemini-audio/)

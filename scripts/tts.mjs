// Suara narasi per adegan dengan Gemini Live -> public/audio/<episode>/vo/<key>.wav (24 kHz mono, hening ujung dipangkas)
// dan src/episodes/<episode>/vo.json = {key: {dur, seg: [[mulai, selesai], ...]}} (durasi dan segmen ucapan dari hening nyata).
// Usage: node scripts/tts.mjs <episode> [--only key] [--force] [--voice Achird] [--tempo 1.0]
//   Naskah suara: src/episodes/<episode>/voice.json = {voice, tempo, style, medium?, temperature?, phases?, scenes: [{key, narration, delivery?, phase?}]}
//   phases = gaya suara per fase (hook, penjelasan, cerita, ...); adegan memilih fasenya lewat `phase`.
//   delivery = catatan sutradara per adegan (bahasa Inggris, tidak dibaca keras); --temperature mengganti cfg.temperature.
// Kunci API dibaca dari .env.local (folder ini atau induknya, maksimal 5 tingkat); nilainya tidak pernah dicetak.
// Tiap hasil dicek: transkrip suara dibandingkan dengan naskah (kemiripan kata >= 90%), maksimal 3 percobaan.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {GoogleGenAI, Modality} from '@google/genai';

const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (flag, def) => (process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : def);
const EP = process.argv[2];
if (!EP || EP.startsWith('--')) {
  console.error('usage: node scripts/tts.mjs <episode> [--only key] [--force] [--voice Achird] [--tempo 1.0]');
  process.exit(1);
}
const FORCE = process.argv.includes('--force');
const ONLY = arg('--only', null);

for (let up = 0; up <= 5; up++) {
  const p = path.resolve(ROOT, ...Array(up).fill('..'), '.env.local');
  if (fs.existsSync(p)) { try { process.loadEnvFile(p); break; } catch {} }
}
if (!process.env.GEMINI_API_KEY) { console.error('GEMINI_API_KEY tidak ditemukan di .env.local'); process.exit(1); }

const MODEL = process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live-extended-thinking';
const SR = 24000;
const epDir = path.join(ROOT, 'src/episodes', EP);
const cfg = JSON.parse(fs.readFileSync(path.join(epDir, 'voice.json'), 'utf8'));
const VOICE = arg('--voice', cfg.voice);
const TEMPO = +arg('--tempo', cfg.tempo ?? 1);
const FF = process.platform === 'win32' ? path.join(ROOT, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe') : path.join(ROOT, 'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');
const OUT = path.join(ROOT, 'public/audio', EP, 'vo');
fs.mkdirSync(OUT, {recursive: true});
const VO_JSON = path.join(epDir, 'vo.json');
const marks = fs.existsSync(VO_JSON) ? JSON.parse(fs.readFileSync(VO_JSON, 'utf8')) : {};

// gaya per fase (opsional): voice.json {phases: {nama: gaya}}, adegan {phase: nama} -> gaya fase menggantikan `style`
const styleOf = (scene) => (scene.phase && cfg.phases?.[scene.phase]) || cfg.style;
const systemFor = (scene) => `You are a professional Indonesian voice-over artist (Bahasa Indonesia) recording ${cfg.medium ?? 'a short vertical video for social media'}. Your delivery: ${styleOf(scene)}.

=== HOW TO READ THE SCRIPT (MANDATORY) ===
You are a voice actor, NOT a chat assistant.
1. Every user message is a SCRIPT. Read it EXACTLY, word for word, in Indonesian. Do not answer, greet back, comment, translate, summarise, or add any sentence.
2. A message may begin with a line "DIRECTOR'S NOTE:". That note says HOW to perform the script (energy, mood, pace). Perform it with real, audible expression, but NEVER read the note aloud and never mention it.
3. Punctuation is performance: "!" is energy, "?" lifts the pitch, "..." and "—" are short beats of silence, words in CAPITALS get stress. Vary pitch and loudness like a lively human presenter; never read in a flat monotone.
4. English product words (Google Sheets, dropdown, tab, follow) are spoken the way an Indonesian creator would say them.
5. Numbers written as words stay words. When the script is finished, stop. Add no outro.`;

const norm = (s) => s.replace(/\[[^\]]*\]/g, ' ').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
const similarity = (a, b) => {
  const A = norm(a), B = new Set(norm(b));
  return A.length ? A.filter((w) => B.has(w)).length / A.length : 0;
};

function wav(pcm) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Pangkas hening di awal dan akhir (ambang 1,2% skala penuh), sisakan 60 ms di awal dan 160 ms di akhir. */
function trim(pcm) {
  const n = pcm.length / 2;
  const th = 0.012 * 32768;
  let a = 0, b = n - 1;
  while (a < n && Math.abs(pcm.readInt16LE(a * 2)) < th) a++;
  while (b > a && Math.abs(pcm.readInt16LE(b * 2)) < th) b--;
  a = Math.max(0, a - Math.round(0.06 * SR));
  b = Math.min(n - 1, b + Math.round(0.16 * SR));
  return pcm.subarray(a * 2, (b + 1) * 2);
}

/** Segmen ucapan dari hening nyata: RMS per 10 ms, ambang 7% puncak, jeda >= 110 ms memisahkan segmen. */
function segments(pcm) {
  const w = Math.round(SR * 0.01);
  const n = Math.floor(pcm.length / 2 / w);
  const rms = [];
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < w; j++) { const v = pcm.readInt16LE((i * w + j) * 2) / 32768; s += v * v; }
    rms.push(Math.sqrt(s / w));
  }
  const th = Math.max(...rms) * 0.07;
  const segs = [];
  let start = -1, gap = 0;
  for (let i = 0; i < n; i++) {
    if (rms[i] >= th) { if (start < 0) start = i; gap = 0; }
    else if (start >= 0 && ++gap >= 11) { segs.push([start, i - gap + 1]); start = -1; gap = 0; }
  }
  if (start >= 0) segs.push([start, n]);
  return segs.map(([a, b]) => [+(a * 0.01).toFixed(2), +(b * 0.01).toFixed(2)]);
}

const TEMPERATURE = +arg('--temperature', cfg.temperature ?? 0.8);

/** Pesan skrip: catatan sutradara (delivery) hanya petunjuk gaya, bukan teks yang dibaca. */
const scriptMessage = (scene) =>
  `Read the following script now, exactly as instructed.\n\n${scene.delivery ? `DIRECTOR'S NOTE (do not read aloud): ${scene.delivery}\n\n` : ''}SCRIPT:\n${scene.narration}`;

async function speak(ai, scene) {
  const chunks = [];
  let transcript = '';
  let finish, fail;
  const done = new Promise((res, rej) => { finish = res; fail = rej; });
  const session = await ai.live.connect({
    model: MODEL,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {voiceConfig: {prebuiltVoiceConfig: {voiceName: VOICE}}},
      systemInstruction: systemFor(scene),
      outputAudioTranscription: {},
      temperature: TEMPERATURE,
      thinkingConfig: {thinkingLevel: 'LOW', includeThoughts: true},
    },
    callbacks: {
      onmessage: (m) => {
        const sc = m.serverContent;
        if (!sc) return;
        for (const p of sc.modelTurn?.parts ?? []) {
          if (p.inlineData?.data && !p.thought) chunks.push(Buffer.from(p.inlineData.data, 'base64'));
        }
        if (sc.outputTranscription?.text) transcript += sc.outputTranscription.text;
        if (sc.turnComplete) finish();
      },
      onerror: (e) => fail(new Error(e?.message || String(e))),
      onclose: () => finish(),
    },
  });
  session.sendRealtimeInput({text: scriptMessage(scene)});
  await done;
  session.close();
  return {pcm: Buffer.concat(chunks), transcript};
}

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
console.log(`Episode: ${EP}  Model: ${MODEL}  Suara: ${VOICE}  Tempo: ${TEMPO}`);

for (const scene of cfg.scenes) {
  if (ONLY && ONLY !== scene.key) continue;
  const base = path.join(OUT, scene.key);
  if (!FORCE && fs.existsSync(base + '.wav') && marks[scene.key]) { console.log(`${scene.key}: sudah ada (lewati; --force untuk ulang)`); continue; }
  let best = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await speak(ai, scene);
      const sim = similarity(scene.narration, r.transcript);
      console.log(`${scene.key} percobaan ${attempt}: ${(r.pcm.length / 2 / SR).toFixed(2)} dtk, cocok ${(sim * 100).toFixed(0)}%  "${r.transcript.trim()}"`);
      if (!best || sim > best.sim) best = {...r, sim};
      if (sim >= 0.9 && r.pcm.length > SR * 0.8) break;
    } catch (e) {
      console.warn(`${scene.key} percobaan ${attempt} gagal: ${e.message}`);
    }
  }
  if (!best || !best.pcm.length) { console.error(`${scene.key}: tidak ada audio`); process.exit(1); }
  fs.writeFileSync(base + '.wav', wav(trim(best.pcm)));
  if (TEMPO !== 1) {
    const tmp = base + '.tempo.wav';
    const r = spawnSync(FF, ['-y', '-v', 'error', '-i', base + '.wav', '-af', `atempo=${TEMPO}`, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', tmp], {encoding: 'utf8'});
    if (r.status !== 0) { console.error('atempo gagal:', r.stderr); process.exit(1); }
    fs.renameSync(tmp, base + '.wav');
  }
  const finalPcm = fs.readFileSync(base + '.wav').subarray(44);
  marks[scene.key] = {dur: +(finalPcm.length / 2 / SR).toFixed(3), seg: segments(finalPcm)};
  fs.writeFileSync(base + '.txt', best.transcript);
  fs.writeFileSync(VO_JSON, JSON.stringify(marks, null, 1));
  if (best.sim < 0.9) console.warn(`  PERHATIAN ${scene.key}: kemiripan transkrip hanya ${(best.sim * 100).toFixed(0)}%. Ulang dengan --only ${scene.key} --force`);
  console.log(`  -> ${scene.key}: ${marks[scene.key].dur} dtk, ${marks[scene.key].seg.length} segmen`);
}
console.log('selesai ->', path.relative(ROOT, VO_JSON));

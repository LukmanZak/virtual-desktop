// Siapkan musik latar dari lagu user (Fresh Dynamics.m4a, folder untouch-recipe): jendela energi stabil dengan onset kuat -> public/audio/music.wav (tidak ikut Git).
// Usage: node scripts/music.mjs [--analyze] [--start 12.5] [--len 54] [--out public/audio/music.wav]
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
fs.mkdirSync(path.join(ROOT, 'public/audio'), {recursive: true});
const BIN = path.join(ROOT, 'node_modules/@remotion/compositor-win32-x64-msvc');
const FF = path.join(BIN, 'ffmpeg.exe');
const SRC = path.resolve(ROOT, '..', 'untouch-recipe', 'Fresh Dynamics.m4a');
const arg = (f, d) => (process.argv.includes(f) ? process.argv[process.argv.indexOf(f) + 1] : d);
const OUT = path.resolve(ROOT, arg('--out', 'public/audio/music.wav'));
const LEN = +arg('--len', 92);
const FADE = 2.4; // dipakai Showcase.tsx lewat out/music-window.json

if (!fs.existsSync(SRC)) { console.error('Lagu tidak ditemukan: ' + SRC); process.exit(1); }

// 1) dekode ke PCM 16-bit mono 8 kHz untuk analisis
const tmp = path.join(ROOT, 'out/music_analysis.wav');
fs.mkdirSync(path.dirname(tmp), {recursive: true});
let r = spawnSync(FF, ['-y', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', '8000', '-c:a', 'pcm_s16le', tmp], {encoding: 'utf8'});
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
const buf = fs.readFileSync(tmp);
const pcm = buf.subarray(44);
const SR = 8000;
const n = pcm.length / 2;
const W = 0.25; // jendela 250 ms
const w = SR * W;
const env = [];
for (let i = 0; i + w <= n; i += w) {
  let s = 0;
  for (let j = 0; j < w; j++) { const v = pcm.readInt16LE((i + j) * 2) / 32768; s += v * v; }
  env.push(10 * Math.log10(s / w + 1e-12));
}
console.log(`durasi ${(n / SR).toFixed(1)} dtk`);
if (process.argv.includes('--analyze')) {
  let line = '';
  env.forEach((v, i) => { if (i % 8 === 0) line += `${(i * W).toFixed(0).padStart(4)}s ${v.toFixed(1)} dB\n`; });
  console.log(line);
}

// 2) pilih jendela: energi rata-rata tinggi dan stabil, mulai pada lonjakan (onset) >= 6 dB dibanding 0,5 dtk sebelumnya
const winN = Math.round(LEN / W);
let best = null;
if (arg('--start', null) === null) {
  for (let i = 8; i + winN < env.length; i++) {
    const onset = env[i + 1] - Math.max(...env.slice(i - 4, i));
    if (onset < 5) continue;
    const seg = env.slice(i, i + winN);
    const mean = seg.reduce((a, b) => a + b, 0) / seg.length;
    const sd = Math.sqrt(seg.reduce((a, b) => a + (b - mean) ** 2, 0) / seg.length);
    const head = env.slice(i, i + 12).reduce((a, b) => a + b, 0) / 12; // 3 dtk pertama harus cukup keras
    if (head < mean - 3) continue;
    const score = mean - sd * 1.2;
    if (!best || score > best.score) best = {i, score, mean, sd, onset};
  }
  if (!best) { console.error('tidak ada jendela yang cocok; pakai --start'); process.exit(1); }
}
const start = arg('--start', null) !== null ? +arg('--start', 0) : Math.max(0, (best.i + 1) * W - 0.03);
console.log(best ? `jendela dipilih mulai ${start.toFixed(2)} dtk (rata-rata ${best.mean.toFixed(1)} dB, sd ${best.sd.toFixed(1)}, onset ${best.onset.toFixed(1)} dB)` : `jendela manual ${start} dtk`);

// 3) potong stereo 48 kHz (ffmpeg bawaan Remotion tidak punya filter afade: fade dibuat di komposisi lewat volume)
r = spawnSync(FF, ['-y', '-v', 'error', '-ss', String(start), '-t', String(LEN), '-i', SRC, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', OUT], {encoding: 'utf8'});
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`-> ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB)`);
fs.writeFileSync(path.join(ROOT, 'out/music-window.json'), JSON.stringify({start, len: LEN, fade: FADE}));

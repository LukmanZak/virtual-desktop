// Potong klip meme (naskah/meme/, unduhan Vlipsy milik pihak ketiga) ke public/video/meme/<nama>.mp4 dan samakan
// kerasnya dengan narasi: loudness terpadu tiap potongan diukur (loudnorm pass 1), lalu dikali `volume` ke target LUFS.
// Atas keputusan pemilik proyek (27 Nov 2026), pita bawah 52 px tempat watermark VLIPSY dipangkas (854×480 -> 854×428,
// tetap landscape, tidak diperbesar/diregangkan); sumber klip dicantumkan di caption (lihat ASSETS.md).
// Usage: node scripts/meme.mjs [targetLUFS]     (bawaan: loudness rata-rata narasi episode query, lihat --vo)
//        node scripts/meme.mjs --vo public/audio/query/vo   (target = rata-rata loudness berkas wav di folder itu)
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const BIN = path.join(ROOT, 'node_modules/@remotion/compositor-win32-x64-msvc');
const FF = path.join(BIN, 'ffmpeg.exe');
const SRC = path.join(ROOT, 'naskah/meme');
const OUT = path.join(ROOT, 'public/video/meme');
/** tinggi pita bawah yang dipangkas (watermark VLIPSY ada di y ±435–470 dari 480) */
const CROP_BOTTOM = 52;

/** potongan per meme: nama keluaran -> berkas sumber, detik mulai, detik selesai */
export const MEMES = {
  office: {file: 'vlipsy-the-office-no-god-please-no-6FjfMTG8.mp4', from: 3.55, to: 6.2},
  facepalm: {file: 'vlipsy-naked-gun-33-13-forehead-slap-aI8nvyjk.mp4', from: 0, to: 2.0},
  moments: {file: 'vlipsy-spongebob-squarepants-a-few-moments-later-YvbfprNp.mp4', from: 0, to: 1.86},
  wow: {file: 'vlipsy-azonto-ghost-oh-my-god-wow-tLKt74zE.mp4', from: 0.4, to: 3.95},
};

const loudness = (file, extra = []) => {
  const r = spawnSync(FF, ['-hide_banner', '-nostats', ...extra, '-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = /\{[\s\S]*?"input_i"\s*:\s*"([-\d.]+)"[\s\S]*?\}/.exec(r.stderr);
  if (!m) throw new Error(`gagal mengukur ${file}: ${r.stderr.slice(-400)}`);
  return parseFloat(m[1]);
};

let target = -20;
const voIdx = process.argv.indexOf('--vo');
if (voIdx > 0) {
  const dir = path.resolve(ROOT, process.argv[voIdx + 1]);
  const vals = fs.readdirSync(dir).filter((f) => f.endsWith('.wav') && !f.includes('.t1')).map((f) => loudness(path.join(dir, f)));
  target = vals.reduce((a, b) => a + b, 0) / vals.length;
  console.log(`target = loudness rata-rata narasi (${vals.length} berkas): ${target.toFixed(1)} LUFS`);
} else if (process.argv[2]) target = parseFloat(process.argv[2]);

fs.mkdirSync(OUT, {recursive: true});
for (const [name, m] of Object.entries(MEMES)) {
  const src = path.join(SRC, m.file);
  const d = (m.to - m.from).toFixed(3);
  const now = loudness(src, ['-ss', String(m.from), '-t', d]);
  // klip meme sengaja 1 dB di bawah narasi supaya tidak mengagetkan
  const gain = Math.pow(10, (target - 1 - now) / 20);
  const out = path.join(OUT, `${name}.mp4`);
  const r = spawnSync(FF, ['-y', '-v', 'error', '-ss', String(m.from), '-t', d, '-i', src, '-vf', `crop=iw:ih-${CROP_BOTTOM}:0:0`, '-af', `volume=${gain.toFixed(4)}`, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out], {encoding: 'utf8'});
  if (r.status !== 0) {
    console.error(name, r.stderr);
    process.exit(1);
  }
  console.log(`${name}: ${m.from}–${m.to} dtk (${d} dtk), ${now.toFixed(1)} LUFS -> ×${gain.toFixed(2)} -> ${path.relative(ROOT, out)}`);
}

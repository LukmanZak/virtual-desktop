// Mengubah tempo suara yang sudah dibuat tanpa memanggil API: atempo dari berkas asli (<key>.t1.wav) lalu hitung ulang vo.json.
// Usage: node scripts/retime.mjs <episode> <tempo>      contoh: node scripts/retime.mjs dashboard 1.08   (1 = kembali ke asli)
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const [EP, T] = process.argv.slice(2);
const tempo = +T;
if (!EP || !(tempo > 0.5 && tempo < 2)) {
  console.error('usage: node scripts/retime.mjs <episode> <tempo 0.5-2>');
  process.exit(1);
}
const SR = 24000;
const FF = path.join(ROOT, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const dir = path.join(ROOT, 'public/audio', EP, 'vo');
const voJson = path.join(ROOT, 'src/episodes', EP, 'vo.json');
const marks = JSON.parse(fs.readFileSync(voJson, 'utf8'));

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

for (const key of Object.keys(marks)) {
  const cur = path.join(dir, key + '.wav');
  const orig = path.join(dir, key + '.t1.wav');
  if (!fs.existsSync(orig)) fs.copyFileSync(cur, orig);
  if (tempo === 1) fs.copyFileSync(orig, cur);
  else {
    const r = spawnSync(FF, ['-y', '-v', 'error', '-i', orig, '-af', `atempo=${tempo}`, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', cur], {encoding: 'utf8'});
    if (r.status !== 0) { console.error('atempo gagal:', r.stderr); process.exit(1); }
  }
  const pcm = fs.readFileSync(cur).subarray(44);
  marks[key] = {dur: +(pcm.length / 2 / SR).toFixed(3), seg: segments(pcm)};
}
fs.writeFileSync(voJson, JSON.stringify(marks, null, 1));
const total = Object.values(marks).reduce((a, m) => a + m.dur, 0);
console.log(`tempo ${tempo}: total suara ${total.toFixed(1)} dtk`, Object.entries(marks).map(([k, m]) => `${k}=${m.dur}`).join(' '));

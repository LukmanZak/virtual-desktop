// Render episode ke MP4 lalu masterisasi audio (loudnorm 2 tahap).
// Usage: node scripts/render.mjs <Slug> [16x9|9x16|both] [--chunks N]      contoh: node scripts/render.mjs Rapor both
// Keluaran: out/<slug>-<format>.mp4 (mentah di out/<slug>-<format>-raw.mp4)
// --chunks N (video panjang): video dirender dalam N potongan frame (out/chunks/, yang sudah ada dilewati sehingga bisa dilanjutkan
// setelah gagal), audio dirender sekali penuh (WAV), lalu digabung dengan ffmpeg (video disalin tanpa encode ulang).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2).filter((a, i, all) => a !== '--chunks' && all[i - 1] !== '--chunks');
const slug = args[0];
const which = args[1] ?? 'both';
const chunksN = process.argv.includes('--chunks') ? +process.argv[process.argv.indexOf('--chunks') + 1] : 0;
if (!slug) {
  console.error('usage: node scripts/render.mjs <Slug> [16x9|9x16|both] [--chunks N]');
  process.exit(1);
}
const formats = which === 'both' ? ['16x9', '9x16'] : [which];
const WIN = process.platform === 'win32';
const FF = path.join(root, WIN ? 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe' : 'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');
// peramban: pakai Chromium bawaan bila ada (lingkungan tanpa unduhan, mis. sesi cloud)
const CHROME = process.env.REMOTION_BROWSER || ['/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => !WIN && fs.existsSync(p) && fs.statSync(p).isFile());
const BR = CHROME ? [`--browser-executable=${CHROME}`, '--chrome-mode=chrome-for-testing'] : [];
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {cwd: root, stdio: 'inherit', shell: process.platform === 'win32'});
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const exists = (p) => fs.existsSync(path.join(root, p)) && fs.statSync(path.join(root, p)).size > 0;

for (const fmt of formats) {
  const base = `out/${slug.toLowerCase()}-${fmt}`;
  const id = `${slug}-${fmt}`;
  if (chunksN > 1) {
    const r = spawnSync('npx', ['tsx', 'scripts/duration.ts', slug], {cwd: root, shell: process.platform === 'win32', encoding: 'utf8'});
    const total = +String(r.stdout).trim().split(/\s+/).pop();
    if (!(total > 0)) { console.error('gagal membaca durasi episode:', r.stderr); process.exit(1); }
    fs.mkdirSync(path.join(root, 'out/chunks'), {recursive: true});
    const per = Math.ceil(total / chunksN);
    const parts = [];
    for (let i = 0; i < chunksN; i++) {
      const a = i * per;
      const b = Math.min(total - 1, (i + 1) * per - 1);
      if (a > b) break;
      const out = `out/chunks/${slug.toLowerCase()}-${fmt}-${i}.mp4`;
      parts.push(out);
      if (exists(out)) { console.log(`potongan ${i + 1}/${chunksN} sudah ada (lewati)`); continue; }
      console.log(`potongan ${i + 1}/${chunksN}: frame ${a}-${b}`);
      run('npx', ['remotion', 'render', 'src/index.ts', id, out, `--frames=${a}-${b}`, '--muted', '--crf=19', '--gl=angle', ...BR]);
    }
    const wav = `out/chunks/${slug.toLowerCase()}-${fmt}-audio.wav`;
    if (!exists(wav)) run('npx', ['remotion', 'render', 'src/index.ts', id, wav, '--codec=wav', ...BR]);
    const list = path.join(root, `out/chunks/${slug.toLowerCase()}-${fmt}-list.txt`);
    fs.writeFileSync(list, parts.map((p) => `file '${path.join(root, p).replace(/\\/g, '/')}'`).join('\n') + '\n');
    run(WIN ? `"${FF}"` : FF, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', WIN ? `"${list}"` : list, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', `${base}-raw.mp4`]);
  } else {
    run('npx', ['remotion', 'render', 'src/index.ts', id, `${base}-raw.mp4`, '--crf=19', '--gl=angle', ...BR]);
  }
  run('node', ['scripts/master.mjs', `${base}-raw.mp4`, `${base}.mp4`]);
  run('node', ['scripts/measure.mjs', `${base}.mp4`]);
}

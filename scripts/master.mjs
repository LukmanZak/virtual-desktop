// Masterisasi audio hasil render showcase: loudnorm dua tahap (I=-14 LUFS, puncak sebenarnya sekitar -2 dBTP), video disalin tanpa render ulang.
// Usage: node scripts/showcase-master.mjs [in.mp4] [out.mp4]      Default: out/showcase/my-labs-showcase-raw.mp4 -> out/showcase/my-labs-showcase.mp4
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const FF = path.join(ROOT, process.platform === 'win32' ? 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe' : 'node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg');
const inp = path.resolve(process.argv[2] || path.join(ROOT, 'out/showcase/my-labs-showcase-raw.mp4'));
const out = path.resolve(process.argv[3] || path.join(ROOT, 'out/showcase/my-labs-showcase.mp4'));
fs.mkdirSync(path.dirname(out), {recursive: true});
const T = 'I=-14:TP=-2:LRA=11'; // -2 dBTP: sisakan ruang untuk overshoot saat dienkode AAC

const p1 = spawnSync(FF, ['-hide_banner', '-i', inp, '-vn', '-af', `loudnorm=${T}:print_format=json`, '-f', 'null', '-'], {encoding: 'utf8'});
const m = p1.stderr.match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/);
if (!m) throw new Error('pengukuran gagal:\n' + p1.stderr.slice(-600));
const j = JSON.parse(m[0]);
console.log(`sebelum: ${j.input_i} LUFS, puncak ${j.input_tp} dBTP`);

const af = `loudnorm=${T}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
const p2 = spawnSync(FF, ['-y', '-v', 'error', '-i', inp, '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out], {encoding: 'utf8'});
if (p2.status !== 0) throw new Error('mastering gagal:\n' + p2.stderr.slice(-600));
console.log('-> ' + path.relative(ROOT, out));

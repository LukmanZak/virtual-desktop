// Ukur hasil render: durasi, resolusi, codec, loudness (loudnorm pass 1), puncak sinyal.
// Usage: node scripts/measure.mjs out/rapor-9x16.mp4
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = path.join(ROOT, process.platform === 'win32' ? 'node_modules/@remotion/compositor-win32-x64-msvc' : 'node_modules/@remotion/compositor-linux-x64-gnu');
const EXE = process.platform === 'win32' ? '.exe' : '';
const file = path.resolve(process.argv[2] || 'out/rapor-9x16.mp4');

const probe = spawnSync(path.join(BIN, 'ffprobe' + EXE), ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,duration', '-of', 'json', file], {encoding: 'utf8'});
const info = JSON.parse(probe.stdout);
for (const s of info.streams) console.log(s.codec_type === 'video' ? `video ${s.codec_name} ${s.width}x${s.height} ${s.r_frame_rate} fps ${Number(s.duration).toFixed(2)} dtk` : `audio ${s.codec_name} ${s.sample_rate} Hz ${s.channels} ch ${Number(s.duration).toFixed(2)} dtk`);

const r = spawnSync(path.join(BIN, 'ffmpeg' + EXE), ['-hide_banner', '-i', file, '-vn', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], {encoding: 'utf8'});
const m = r.stderr.match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/);
if (!m) { console.log('loudness: gagal dibaca'); process.exit(1); }
const j = JSON.parse(m[0]);
console.log(`loudness terpadu ${j.input_i} LUFS | puncak sebenarnya ${j.input_tp} dBTP | rentang ${j.input_lra} LU`);
console.log('target Reels/Shorts sekitar -14 LUFS dengan puncak di bawah -1 dBTP');

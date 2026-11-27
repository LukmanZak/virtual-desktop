// Suara narasi dari rekaman user (bukan TTS). Memakai ffmpeg SISTEM (PATH / env FFMPEG): ffmpeg Remotion tidak punya
// filter highpass/afftdn/equalizer/deesser/acompressor/loudnorm yang lengkap.
//
//   node scripts/rekaman.mjs rapikan <episode> <video> [--sampel <folder>]
//     -> public/audio/<episode>/rekaman-rapi.wav (mono 48 kHz, -14 LUFS, puncak <= -1,5 dBTP)
//        --sampel: tulis asli.wav dan rapi.wav (15 dtk, mulai detik 5) untuk dibandingkan dengan telinga.
//   node scripts/rekaman.mjs potong <episode>
//     baca src/episodes/<episode>/cuts.json  {key: [[mulai, selesai], ...]} (detik sumber, urut adegan)
//     dan  src/episodes/<episode>/transcript.json {words: [{w, t0, t1}]}, + koreksi.json [{t, dari, jadi}] bila ada
//     -> public/audio/<episode>/vo/<key>.wav  (segmen disambung, fade 10 ms di tiap sambungan)
//        src/episodes/<episode>/vo.json      {key: {dur, seg}}  (format sama dengan scripts/tts.mjs)
//        src/episodes/<episode>/words.json   {key: [{w, t0, t1}]} (waktu kata NYATA, relatif awal klip; untuk subtitle)
//
// Rantai rapikan dipilih dari pengukuran rekaman L1-4 (26 Nov 2026): sudah keras (-12,6 LUFS, LRA 2,5 LU, true peak +0,4),
// desis ruangan rendah (-66 dB RMS), tetapi berat di 100-300 Hz dan lemah di 1-6 kHz (terdengar "tumpul").
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const FF = process.env.FFMPEG || 'ffmpeg';
const [cmd, EP, VIDEO] = process.argv.slice(2);
const arg = (flag, def) => (process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : def);
const run = (args) => {
  const p = spawnSync(FF, ['-hide_banner', ...args], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
  if (p.status !== 0) throw new Error(`ffmpeg gagal:\n${p.stderr.slice(-1500)}`);
  return p.stderr;
};

const SR = 48000;
// highpass: buang dengung pegangan mic; afftdn ringan (desis sudah rendah); EQ: kurangi "mud" 220 Hz, angkat presence 3 kHz
// dan sedikit udara 6 kHz; deesser menahan "s" setelah presence diangkat; kompresi ringan (rekaman sudah padat).
const CHAIN = [
  'pan=mono|c0=0.5*c0+0.5*c1',
  'highpass=f=85:p=2',
  'afftdn=nr=8:nf=-60:tn=1',
  'equalizer=f=220:t=o:w=1.2:g=-3.5',
  'equalizer=f=3000:t=o:w=1.4:g=5',
  'equalizer=f=6500:t=o:w=1:g=1.5',
  'deesser=i=0.35:m=0.5:f=0.5',
  'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1.5',
].join(',');
const LN = 'I=-14:TP=-1.5:LRA=7';

function rapikan() {
  if (!EP || !VIDEO) throw new Error('usage: node scripts/rekaman.mjs rapikan <episode> <video> [--sampel dir]');
  const outDir = path.join(ROOT, 'public/audio', EP);
  fs.mkdirSync(outDir, {recursive: true});
  const out = path.join(outDir, 'rekaman-rapi.wav');
  // lintasan 1: ukur setelah rantai EQ/kompresi
  const err = run(['-i', VIDEO, '-vn', '-af', `${CHAIN},loudnorm=${LN}:print_format=json`, '-f', 'null', '-']);
  const m = err.match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/);
  if (!m) throw new Error('pengukuran loudnorm gagal');
  const j = JSON.parse(m[0]);
  console.log(`setelah EQ, sebelum normalisasi: ${j.input_i} LUFS, puncak ${j.input_tp} dBTP, LRA ${j.input_lra}`);
  // lintasan 2: normalisasi linear (tanpa memompa) + limiter sebagai pengaman puncak
  const af = `${CHAIN},loudnorm=${LN}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,alimiter=limit=0.84:attack=3:release=60:level=false`;
  run(['-y', '-v', 'error', '-i', VIDEO, '-vn', '-af', af, '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', out]);
  const meas = run(['-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const I = meas.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop();
  const P = meas.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop();
  console.log(`-> ${path.relative(ROOT, out)}  (${I}, true peak ${P})`);

  const sampel = arg('--sampel', null);
  if (sampel) {
    fs.mkdirSync(sampel, {recursive: true});
    // asli dinormalkan ke kenyaringan yang sama supaya perbandingan adil (bukan "yang lebih keras terdengar lebih bagus")
    run(['-y', '-v', 'error', '-ss', '5', '-t', '15', '-i', VIDEO, '-vn', '-af', `pan=mono|c0=0.5*c0+0.5*c1,loudnorm=${LN}`, '-ar', String(SR), path.join(sampel, 'asli.wav')]);
    run(['-y', '-v', 'error', '-ss', '5', '-t', '15', '-i', out, path.join(sampel, 'rapi.wav')]);
    console.log(`sampel A/B -> ${sampel}`);
  }
}

function potong() {
  const epDir = path.join(ROOT, 'src/episodes', EP);
  const cuts = JSON.parse(fs.readFileSync(path.join(epDir, 'cuts.json'), 'utf8'));
  const {words} = JSON.parse(fs.readFileSync(path.join(epDir, 'transcript.json'), 'utf8'));
  // koreksi manual subtitle (salah dengar yang dikonfirmasi user): [{t, dari, jadi}]; tetap berlaku bila transkrip dibuat ulang
  const kp = path.join(epDir, 'koreksi.json');
  for (const k of fs.existsSync(kp) ? JSON.parse(fs.readFileSync(kp, 'utf8')) : []) {
    const w = words.find((x) => Math.abs(x.t0 - k.t) < 0.06 && (!k.dari || x.w === k.dari));
    if (!w) throw new Error(`koreksi tidak cocok: ${JSON.stringify(k)}`);
    w.w = k.jadi;
  }
  const src = path.join(ROOT, 'public/audio', EP, 'rekaman-rapi.wav');
  const voDir = path.join(ROOT, 'public/audio', EP, 'vo');
  fs.mkdirSync(voDir, {recursive: true});
  const vo = {}, wj = {};
  const FADE = 0.01;
  for (const [key, segs] of Object.entries(cuts)) {
    const parts = segs.map(([a, b], i) => {
      const d = b - a;
      return `[0:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${FADE},afade=t=out:st=${(d - FADE).toFixed(3)}:d=${FADE}[s${i}]`;
    });
    const fc = `${parts.join(';')};${segs.map((_, i) => `[s${i}]`).join('')}concat=n=${segs.length}:v=0:a=1[o]`;
    run(['-y', '-v', 'error', '-i', src, '-filter_complex', fc, '-map', '[o]', '-ar', String(SR), '-ac', '1', '-c:a', 'pcm_s16le', path.join(voDir, `${key}.wav`)]);
    // petakan waktu kata sumber -> waktu klip; kata yang jatuh di bagian yang dibuang ikut hilang
    let off = 0;
    const kw = [];
    for (const [a, b] of segs) {
      for (const w of words) {
        const mid = (w.t0 + w.t1) / 2;
        if (mid >= a && mid < b) kw.push({w: w.w, t0: +(off + Math.max(w.t0, a) - a).toFixed(3), t1: +(off + Math.min(w.t1, b) - a).toFixed(3)});
      }
      off += b - a;
    }
    // segmen ucapan = kata yang jaraknya < 0,25 dtk digabung (dipakai T() dan penyelarasan seperti vo.json TTS)
    const seg = [];
    for (const w of kw) {
      const last = seg[seg.length - 1];
      if (last && w.t0 - last[1] < 0.25) last[1] = w.t1;
      else seg.push([w.t0, w.t1]);
    }
    vo[key] = {dur: +off.toFixed(3), seg};
    wj[key] = kw;
    console.log(`${key.padEnd(10)} ${off.toFixed(2)} dtk, ${kw.length} kata, ${segs.length} potongan`);
  }
  fs.writeFileSync(path.join(epDir, 'vo.json'), JSON.stringify(vo));
  fs.writeFileSync(path.join(epDir, 'words.json'), JSON.stringify(wj));
  console.log('-> vo.json, words.json');
}

if (cmd === 'rapikan') rapikan();
else if (cmd === 'potong') potong();
else {
  console.error('usage: node scripts/rekaman.mjs rapikan <episode> <video> [--sampel dir] | potong <episode>');
  process.exit(1);
}

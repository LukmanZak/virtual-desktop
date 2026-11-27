// Daftar potongan rekaman per adegan, dari transkrip kata + deteksi hening nyata.
//   node scripts/cuts.mjs <episode> [--audio public/audio/<ep>/rekaman-rapi.wav] [--jeda 0.4] [--sisa 0.2] [--hening -28] [--md out.md]
// Masukan: src/episodes/<ep>/transcript.json, src/episodes/<ep>/scenes.json [{key, dari: "kata awal adegan"}]
//          (opsional) src/episodes/<ep>/buang.json [[mulai, selesai], ...] = bagian yang dibuang manual (salah ucap, ulangan).
// Keluaran: src/episodes/<ep>/cuts.json {key: [[mulai, selesai], ...]} (detik sumber), dan laporan .md.
// Aturan:
//  - adegan = dari kata pertama 'dari' sampai sebelum adegan berikutnya; awal -0,12 dtk, akhir +0,22 dtk (dijepit ke hening);
//  - jeda di dalam adegan > --jeda dipendekkan menjadi --sisa, HANYA bila bagian itu memang hening menurut ffmpeg
//    silencedetect (kata sisipan dari transkrip waktunya hanya perkiraan, jadi tidak dipercaya sebagai jeda).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const EP = process.argv[2];
const arg = (flag, def) => (process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : def);
if (!EP) { console.error('usage: node scripts/cuts.mjs <episode> [--audio f] [--jeda 0.4] [--sisa 0.2] [--hening -28] [--md out.md]'); process.exit(1); }
const epDir = path.join(ROOT, 'src/episodes', EP);
const AUDIO = arg('--audio', path.join(ROOT, 'public/audio', EP, 'rekaman-rapi.wav'));
const JEDA = +arg('--jeda', 0.4), SISA = +arg('--sisa', 0.2), HENING = arg('--hening', '-28');
const {words} = JSON.parse(fs.readFileSync(path.join(epDir, 'transcript.json'), 'utf8'));
const scenes = JSON.parse(fs.readFileSync(path.join(epDir, 'scenes.json'), 'utf8'));
const buangP = path.join(epDir, 'buang.json');
const buang = fs.existsSync(buangP) ? JSON.parse(fs.readFileSync(buangP, 'utf8')) : [];

// hening nyata
const sd = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-i', AUDIO, '-af', `silencedetect=n=${HENING}dB:d=0.18`, '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
const sil = [];
for (const m of sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push([+m[1], +m[2]]);
const dur = +(sd.match(/Duration: (\d+):(\d+):([\d.]+)/) ?? []).slice(1).reduce((a, x, i) => a + +x * [3600, 60, 1][i], 0);
const silentAt = (t) => sil.find(([a, b]) => t >= a && t <= b);

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const W = words.map((w) => norm(w.w));
let from = 0;
const starts = scenes.map((s) => {
  const q = s.dari.split(/\s+/).map(norm);
  for (let i = from; i <= W.length - q.length; i++) {
    if (q.every((x, k) => W[i + k] === x)) { from = i + 1; return i; }
  }
  throw new Error(`awal adegan "${s.dari}" (${s.key}) tidak ditemukan setelah kata ke-${from}`);
});

const mmss = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}`;
const cuts = {};
const rep = [];
let totalIn = 0, totalOut = 0;
scenes.forEach((s, si) => {
  const i0 = starts[si], i1 = (starts[si + 1] ?? words.length) - 1;
  const ws = words.slice(i0, i1 + 1);
  // awal/akhir adegan: beri napas, tetapi jangan menembus kata sebelum/sesudahnya
  const prevEnd = i0 > 0 ? words[i0 - 1].t1 : 0;
  const nextStart = i1 + 1 < words.length ? words[i1 + 1].t0 : dur;
  // batas dengan adegan tetangga = tengah celah antar-kata, supaya dua klip tidak saling tumpang tindih
  let a = Math.max(i0 > 0 ? (prevEnd + ws[0].t0) / 2 : 0, ws[0].t0 - 0.12, 0);
  let b = Math.min(i1 + 1 < words.length ? (ws[ws.length - 1].t1 + nextStart) / 2 : dur, ws[ws.length - 1].t1 + 0.22, dur);
  // geser awal/akhir ke dalam hening bila ada (supaya tidak memotong ujung suku kata)
  const sa = silentAt(ws[0].t0 - 0.05);
  if (sa) a = Math.max(a, Math.min(sa[1] - 0.06, ws[0].t0 - 0.04));
  let segs = [[a, b]];
  const notes = [];
  // pendekkan hening panjang di dalam adegan
  for (const [x, y] of sil) {
    if (x <= a + 0.05 || y >= b - 0.05) continue;
    if (y - x <= JEDA) continue;
    const keep = SISA / 2;
    segs = segs.flatMap(([p, q]) => (x > p && y < q ? [[p, x + keep], [y - keep, q]] : [[p, q]]));
    notes.push(`jeda ${mmss(x)}–${mmss(y)} (${(y - x).toFixed(2)} dtk) → ${SISA} dtk`);
  }
  // buang manual
  for (const [x, y] of buang) {
    if (y <= a || x >= b) continue;
    segs = segs.flatMap(([p, q]) => (y <= p || x >= q ? [[p, q]] : [x > p ? [p, x] : null, y < q ? [y, q] : null].filter(Boolean)));
    notes.push(`dibuang manual ${mmss(x)}–${mmss(y)}`);
  }
  segs = segs.filter(([p, q]) => q - p > 0.05).map(([p, q]) => [+p.toFixed(3), +q.toFixed(3)]);
  cuts[s.key] = segs;
  const len = segs.reduce((t, [p, q]) => t + q - p, 0);
  totalIn += b - a;
  totalOut += len;
  rep.push({key: s.key, a, b, len, text: ws.map((w) => w.w).join(' '), notes});
});

fs.writeFileSync(path.join(epDir, 'cuts.json'), JSON.stringify(cuts, null, 1));
console.log(`-> src/episodes/${EP}/cuts.json  (${totalIn.toFixed(1)} dtk -> ${totalOut.toFixed(1)} dtk ucapan, tanpa jeda antar-adegan)`);
for (const r of rep) console.log(`${r.key.padEnd(9)} ${mmss(r.a)}–${mmss(r.b)}  ${(r.b - r.a).toFixed(2)} -> ${r.len.toFixed(2)} dtk  ${r.notes.length} catatan`);

const md = arg('--md', null);
if (md) {
  const rows = rep.map((r) => `| ${r.key} | ${mmss(r.a)}–${mmss(r.b)} | ${(r.b - r.a).toFixed(1)} → ${r.len.toFixed(1)} | ${r.text} | ${r.notes.join('<br>') || '-'} |`).join('\n');
  fs.writeFileSync(md, `# Potongan rekaman ${EP}\n\nDibuat \`scripts/cuts.mjs\`. Jeda > ${JEDA} dtk yang benar-benar hening dipendekkan menjadi ${SISA} dtk. Hening antar-adegan dibuang (jarak antar-adegan diatur di \`script.ts\`).\n\nTotal: ${totalIn.toFixed(1)} dtk → **${totalOut.toFixed(1)} dtk** ucapan.\n\n| Adegan | Sumber | Durasi (dtk) | Ucapan | Potongan |\n|---|---|---|---|---|\n${rows}\n`);
  console.log(`-> ${md}`);
}

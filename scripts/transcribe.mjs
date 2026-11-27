// Transkrip rekaman narasi dengan Gemini 3.5 Transcribe (Cara A di naskah/panduan-transkripsi-gemini.md).
//   node scripts/transcribe.mjs <episode> <audio> [--md naskah/klip/x.transkrip.md] [--vocab "A,B,C"]
// Dua lintasan, karena custom_vocabulary tidak boleh digabung dengan timestamp kata:
//   (a) verbatim + timestamp kata  -> waktu tiap kata
//   (b) verbatim + kosakata        -> ejaan (SUMIFS, Pivot table, ...)
// Ejaan (b) dipasangkan ke kata (a) lewat LCS pada kata yang dinormalkan.
// -> src/episodes/<episode>/transcript.json {model, text, words: [{w, t0, t1}]}, dan (opsional) transkrip bermenit .md.
// Kunci API dari .env.local (folder ini atau induknya); nilainya tidak pernah dicetak.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {GoogleGenAI} from '@google/genai';

const ROOT = path.resolve(import.meta.dirname, '..');
const [EP, AUDIO] = process.argv.slice(2);
const arg = (flag, def) => (process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : def);
if (!EP || !AUDIO) {
  console.error('usage: node scripts/transcribe.mjs <episode> <audio> [--md out.md] [--vocab "A,B"]');
  process.exit(1);
}
for (let up = 0; up <= 5; up++) {
  const p = path.resolve(ROOT, ...Array(up).fill('..'), '.env.local');
  if (fs.existsSync(p)) { try { process.loadEnvFile(p); break; } catch {} }
}
if (!process.env.GEMINI_API_KEY) { console.error('GEMINI_API_KEY tidak ditemukan di .env.local'); process.exit(1); }

const MODEL = 'gemini-3.5-transcribe';
const VOCAB = arg('--vocab', 'SUMIFS,Pivot table,Kopi Senja,Insert,Sheets,QUERY,Follow,Next').split(',').map((s) => s.trim()).filter(Boolean);
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY, httpOptions: {apiVersion: 'v1beta'}});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 16 kHz mono supaya kiriman kecil (cukup untuk transkripsi)
const tmp = path.join(os.tmpdir(), `transcribe-${EP}-${process.pid}.wav`);
const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-v', 'error', '-y', '-i', AUDIO, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', tmp], {encoding: 'utf8'});
if (ff.status !== 0) throw new Error(ff.stderr);
const data = fs.readFileSync(tmp).toString('base64');
fs.unlinkSync(tmp);

async function withRetry(fn, tries = 4) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (e?.status !== 429 || i >= tries - 1) throw e;
      console.log('429, tunggu 25 dtk ...');
      await sleep(25000);
    }
  }
}
const transcribe = (cfg) => withRetry(() => ai.interactions.create({
  model: MODEL,
  input: [{type: 'audio', data, mime_type: 'audio/wav'}],
  generation_config: {transcription_config: {language_codes: ['id-ID'], ...cfg}},
}));
const sec = (s) => parseFloat(String(s).replace(/s$/, ''));

const ra = await transcribe({mode: {type: 'verbatim', timestamp_granularities: ['word']}});
const words = (ra.steps ?? [])
  .flatMap((s) => (s.content ?? []).flatMap((c) => c.annotations ?? []))
  .filter((a) => a.type === 'word_info')
  .map((a) => ({w: a.text, t0: sec(a.start_offset), t1: sec(a.end_offset)}));
if (!words.length) throw new Error('timestamp kata kosong:\n' + JSON.stringify(ra).slice(0, 800));
console.log(`(a) ${words.length} kata, ${words[0].t0}s - ${words[words.length - 1].t1}s`);

let textB = ra.output_text;
try {
  const rb = await transcribe({mode: {type: 'verbatim'}, custom_vocabulary: VOCAB});
  textB = rb.output_text;
  console.log('(b) teks dengan kosakata OK');
} catch (e) {
  console.log(`(b) gagal (${e?.status ?? e?.message}), pakai ejaan (a)`);
}

// pasangkan ejaan (b) ke kata (a): LCS pada bentuk dinormalkan; kata yang cocok mengambil bentuk (b) (huruf besar, tanda baca)
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const B = textB.trim().split(/\s+/);
const na = words.map((w) => norm(w.w)), nb = B.map(norm);
const L = Array.from({length: na.length + 1}, () => new Int32Array(nb.length + 1));
for (let i = na.length - 1; i >= 0; i--) for (let j = nb.length - 1; j >= 0; j--) L[i][j] = na[i] === nb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
// Pasangan LCS menjadi jangkar. Di antara dua jangkar:
//  - hanya (b) yang punya kata -> kata itu DISISIPKAN ke celah waktu (mode timestamp membuang kata Inggris: SUMIFS, Insert, ...);
//  - keduanya punya kata (salah dengar di salah satunya) -> pakai (a), kecuali 1:1 dan (b) memuat (a) ("nya" -> "next-nya").
const pairs = [];
for (let i = 0, j = 0; i < na.length && j < nb.length; ) {
  if (na[i] === nb[j]) { pairs.push([i, j]); i++; j++; }
  else if (L[i + 1][j] >= L[i][j + 1]) i++;
  else j++;
}
pairs.push([na.length, nb.length]);
const merged = [];
let inserted = 0, replaced = 0;
let pi = -1, pj = -1;
const weightOf = (s) => s.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5;
for (const [ai, bj] of pairs) {
  const aMid = words.slice(pi + 1, ai);
  const bMid = B.slice(pj + 1, bj);
  if (aMid.length === 1 && bMid.length === 1 && norm(bMid[0]).includes(norm(aMid[0].w)) && norm(aMid[0].w).length) {
    merged.push({...aMid[0], w: bMid[0]});
    replaced++;
  } else if (aMid.length) {
    merged.push(...aMid);
  } else if (bMid.length) {
    const prev = merged[merged.length - 1];
    const next = words[ai];
    let g0 = prev ? prev.t1 : Math.max(0, (next?.t0 ?? 0) - 0.6);
    let g1 = next ? next.t0 : g0 + 0.6;
    if (g1 - g0 < 0.12 * bMid.length) {
      // celah terlalu sempit: pinjam sedikit dari kata tetangga
      g0 = Math.max(prev ? prev.t0 + 0.6 * (prev.t1 - prev.t0) : g0 - 0.2, g0 - 0.2);
      g1 = Math.max(g1, g0 + 0.25 * bMid.length);
    } else {
      g0 += 0.04;
      g1 -= 0.04;
    }
    const tw = bMid.reduce((s, w) => s + weightOf(w), 0);
    let acc = 0;
    for (const w of bMid) {
      const t0 = g0 + (acc / tw) * (g1 - g0);
      acc += weightOf(w);
      merged.push({w, t0: +t0.toFixed(3), t1: +(g0 + (acc / tw) * (g1 - g0)).toFixed(3), sisip: true});
      inserted++;
    }
  }
  if (ai < words.length) merged.push({...words[ai], w: B[bj]});
  pi = ai;
  pj = bj;
}
words.length = 0;
words.push(...merged);
console.log(`jangkar ${pairs.length - 1}, disisipkan dari (b) ${inserted}, diganti ${replaced}, total ${words.length} kata`);

const out = {model: MODEL, source: path.relative(ROOT, path.resolve(AUDIO)).replace(/\\/g, '/'), text: textB, words};
const epDir = path.join(ROOT, 'src/episodes', EP);
fs.mkdirSync(epDir, {recursive: true});
fs.writeFileSync(path.join(epDir, 'transcript.json'), JSON.stringify(out, null, 1));
console.log(`-> src/episodes/${EP}/transcript.json`);

const md = arg('--md', null);
if (md) {
  const mmss = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  const lines = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (/[.?!]$/.test(w.w)) { lines.push(cur); cur = []; }
  }
  if (cur.length) lines.push(cur);
  const body = lines.map((l) => `| ${mmss(l[0].t0)} | ${mmss(l[l.length - 1].t1)} | ${l.map((w) => (w.sisip ? `[${w.w}]` : w.w)).join(' ')} |`).join('\n');
  // jeda antar-kata > 0,4 dtk (calon potongan)
  const gaps = [];
  for (let i = 1; i < words.length; i++) {
    const g = words[i].t0 - words[i - 1].t1;
    if (g > 0.4) gaps.push(`- ${mmss(words[i - 1].t1)} → ${mmss(words[i].t0)} (${g.toFixed(2)} dtk) setelah "${words[i - 1].w}"`);
  }
  const doc = `# Transkrip ${path.basename(AUDIO)}\n\nDibuat otomatis dengan \`${MODEL}\` (verbatim, timestamp kata, \`id-ID\`). Waktu = detik di rekaman sumber. Kata dalam [kurung] tidak tertangkap mode timestamp (biasanya kata Inggris), diambil dari lintasan berkosakata, dan waktunya diperkirakan dari celah di antara tetangganya.\n\n| Mulai | Selesai | Ucapan |\n|---|---|---|\n${body}\n\n## Jeda > 0,4 dtk\n\n${gaps.join('\n') || '- (tidak ada)'}\n`;
  fs.mkdirSync(path.dirname(path.resolve(md)), {recursive: true});
  fs.writeFileSync(md, doc);
  console.log(`-> ${md}`);
}

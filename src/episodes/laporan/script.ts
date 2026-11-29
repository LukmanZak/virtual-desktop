// Long 2 (YouTube, landscape saja): "Dari Data ke Laporan" (naskah/long-2-dari-data-ke-laporan.md). Satu cerita dari
// Reels L1-4 (pivot), L1-5 (QUERY), L1-6 (format bersyarat): Sabtu pagi bos nge-chat tiga pertanyaan -> tiga bab -> sore
// data 31 Okt ditempel, ketiga laporan berubah sendiri -> Senin bos baca file yang sama.
// Dibuka di desktop macOS (ikon file, notifikasi chat bos), lalu file Sheets diklik dua kali.
// Waktu adegan dari suara Achird (vo.json); kejadian visual disinkronkan ke kata yang diucapkan (t() ±0,5 dtk).
// Empat meme (MEMES) memotong narasi di momen emosi: layar polos hitam, klip di tengah (Meme.tsx, kotak landscape).
// Tata letak landscape (core/layout.ts): kartu teks ATAS/BAWAH mengikuti aksi, kamera memusatkan data di zona kosong.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {CARD_SIZE_L, CARD_TOP_L, ZONE_L, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import {cellRectL, tabCfg, type CellStyle, type SheetCfg, type SheetTab} from '../../apps/sheets/layout';
import {CHROME_H} from '../../apps/chrome/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  BERGANTI,
  CABANG,
  CORAL,
  DATA,
  FEB_ROW,
  FORMULA_F1,
  FORMULA_TUKAR,
  HEAD,
  JKT_FEB,
  LAPORAN,
  LAST,
  LAST_PAGI,
  LAST_SORE,
  MINT,
  OKT_ROW,
  PIVOT,
  PV_BODY,
  PV_FIRST,
  REKAP,
  ROWS,
  RULE_DOBEL,
  RULE_E1,
  RULE_HIJAU,
  RULE_LUPA,
  RULE_MERAH,
  SALES,
  PAGI,
  TABLE,
  TARGET,
  belum,
  capaian,
  dataCells,
  expectedFor,
  formula,
  omzet,
  pivotCells,
  pivotGrandRow,
  pivotLastCol,
  pivotOf,
  rekapCells,
  rekapF,
  soreCells,
  targetCells,
  type PvStage,
} from './data';

const A = 'sh';
const LAV = '#e4ddfb';
const BUTTER = '#fff4c2';
const PEACH = '#ffe3d4';
const MINT_C = '#d6f2e6';
const SKY = '#d7ecff';
const PV_HEAD = '#ece7fd';
const CORAL_LINE = '#f29b7b';
const GREEN = '#1e9e6a';
const PURPLE = '#7a5fd3';

// ---------- Google Sheets ----------
const menus = ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'];
const menuItems = {
  Insert: ['Cells', 'Rows', 'Columns', 'Sheet', 'Table', 'Chart', 'Pivot table', 'Image', 'Drawing', 'Function', 'Link', 'Checkbox', 'Dropdown'].map((label) => ({label, sub: ['Cells', 'Rows', 'Columns', 'Image', 'Function'].includes(label)})),
  Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Wrapping'}, {label: 'Merge cells'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Alternating colors'}, {label: 'Clear formatting'}],
};
const STAGES: PvStage[] = ['baris', 'kolom', 'nilai', 'count', 'bulan', 'pct', 'filter', 'swap', 'sore'];
const dataTab: SheetTab = {
  name: DATA,
  base: dataCells(),
  pastes: {sore: soreCells()},
  styles: [
    {range: 'A1:H1', style: {bold: true}},
    // tanggal beneran: rata kanan (syarat pivot "kelompokin per tahun-bulan", dibahas di b1o)
    {range: `A2:A${LAST_SORE}`, style: {align: 'right'}},
    {range: `E2:E${LAST_SORE}`, style: {fmt: 'int'}},
    {range: `H2:H${LAST_SORE}`, style: {fmt: 'int'}},
  ],
  cols: [96, 100, 64, 110, 72, 66, 64, 100],
  defColW: 80,
};
const rekapTab: SheetTab = {
  name: REKAP,
  base: rekapCells(),
  styles: [
    {range: 'A1:D1', style: {bold: true, bg: LAV}},
    {range: 'A2:A12', style: {bold: true}},
    {range: 'B2:D12', style: {fmt: 'int'}},
  ],
  cols: [110, 120, 120, 120],
  defColW: 80,
};
const targetTab: SheetTab = {
  name: TARGET,
  base: targetCells(),
  styles: [
    {range: 'A1:E1', style: {bold: true}},
    {range: `C2:D${LAST}`, style: {fmt: 'int'}},
    {range: `E2:E${LAST}`, style: {fmt: 'pct1'}},
  ],
  cols: [110, 116, 110, 110, 90],
  defColW: 80,
};
const pivotTab: SheetTab = {
  name: PIVOT,
  late: true,
  base: {},
  pastes: Object.fromEntries(STAGES.map((st) => [st, pivotCells(st)])),
  styles: [{range: 'B3:N400', style: {fmt: 'jt1'}}],
  cols: [156, 96, 96, 104, 104, 96, 96, 96, 96, 96, 96, 96, 104],
  defColW: 80,
};
const lapTab: SheetTab = {
  name: LAPORAN,
  late: true,
  base: {},
  styles: [
    {range: 'A1:B1', style: {bold: true}},
    {range: 'B2:B20', style: {fmt: 'int'}},
    {range: 'E1', style: {bold: true, align: 'right'}},
  ],
  cols: [150, 140, 80, 60, 84, 130],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Kopi Senja',
  tabs: [DATA, REKAP, TARGET, PIVOT, LAPORAN],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [dataTab, rekapTab, targetTab, pivotTab, lapTab],
  menus,
  menuItems,
  extItems: [],
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
// jendela setinggi 944: bilah tab sheet (klik tab) di atas pita subtitle
const RECT = {x: 60, y: 40, w: 1800, h: 944};
const windows: WindowDef[] = [{id: 'chrome', kind: 'chrome', title: 'Chrome', dock: 'chrome', rect: RECT, tabs: [{app: A, title: 'Penjualan Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}]}];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = [
  'h1', 'h2', 'h3', 'q1', 'peta',
  'b1a', 'b1b', 'b1c', 'b1d', 'b1e', 'b1f', 'b1g', 'b1h', 'b1i', 'b1j', 'b1k', 'b1l', 'b1m', 'b1n', 'b1o', 'b1p', 'b1q', 'b1r', 'b1s', 'b1t',
  'b2a', 'b2b', 'b2c', 'b2d', 'b2e', 'b2f', 'b2g', 'b2h', 'b2i', 'b2j', 'b2k', 'b2l', 'b2m', 'b2n', 'b2o', 'b2p', 'b2q',
  'b3a', 'b3b', 'b3c', 'b3d', 'b3e', 'b3f', 'b3g', 'b3h', 'b3i', 'b3j', 'b3k', 'b3l', 'b3m', 'b3n', 'b3o', 'b3p', 'b3q',
  'j1', 'j2', 'j3', 'j4', 'j5', 'j6',
  'r1', 'r2', 'r3', 'cta',
] as const;
type Key = (typeof KEYS)[number];
type VoInfo = {dur: number; seg: [number, number][]};
const info = (k: Key) => (vo as unknown as Record<string, VoInfo>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara (berkas public/, durasi = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  h1: {name: 'M1', src: 'video/meme/office.mp4', d: 2.65},
  b2f: {name: 'M2', src: 'video/meme/facepalm.mp4', d: 2.0},
  b3j: {name: 'M3', src: 'video/meme/damage.mp4', d: 3.27},
  j2: {name: 'M4', src: 'video/meme/wow.mp4', d: 3.55},
};
/** kartu bab (±2,6 dtk, tanpa narasi) sebelum adegan ini */
const CH = 2.6;
const PRE: Partial<Record<Key, number>> = {b1a: CH + 0.2, b2a: CH + 0.2, b3a: CH + 0.2, j1: 0.6, r1: 0.4};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {
  h2: 0.4, h3: 0.6, q1: 0.4, peta: 0.4,
  b1b: 0.8, b1d: 0.6, b1e: 0.6, b1f: 1.0, b1g: 0.6, b1h: 1.2, b1i: 1.0, b1j: 0.4, b1k: 0.6, b1l: 0.4, b1m: 1.0, b1n: 0.6, b1o: 0.8, b1p: 0.6, b1q: 1.0, b1r: 1.2, b1s: 1.2, b1t: 0.8,
  b2c: 1.0, b2d: 0.6, b2e: 0.8, b2g: 1.0, b2h: 0.4, b2i: 1.0, b2j: 0.8, b2k: 0.6, b2l: 1.2, b2m: 0.8, b2n: 1.0, b2o: 1.0, b2p: 1.4, b2q: 0.6,
  b3a: 0.6, b3b: 0.8, b3c: 0.6, b3d: 0.6, b3e: 0.4, b3f: 1.2, b3g: 0.6, b3h: 0.6, b3i: 0.8, b3k: 0.8, b3l: 1.2, b3m: 1.0, b3n: 0.8, b3o: 1.2, b3p: 1.4, b3q: 1.4,
  j1: 0.8, j2: 0.3, j3: 0.6, j4: 1.0, j5: 1.0, j6: 0.6,
};
const LEAD = 0.4;
const GAP = 0.4;
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
export const S = {} as Record<Key, number>;
export const M = {} as Record<string, {t: number; d: number}>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
    cursor += PRE[k] ?? 0;
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0);
    const m = MEMES[k];
    if (m) {
      M[m.name] = {t: cursor + MEME_IN, d: m.d};
      cursor += MEME_IN + m.d + MEME_OUT;
    } else cursor += GAP;
  }
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('cta');
const HOLD = 1.4;

const wcache = new Map<Key, SubWord[]>();
const words = (k: Key) => {
  if (!wcache.has(k)) wcache.set(k, wordTimes(narr(k), info(k).seg, dur(k)));
  return wcache.get(k)!;
};
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const hitOf = (k: Key, kata: string, nth: number) => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return hit;
};
/** Detik absolut saat kata ke-`nth` mulai diucapkan (perkiraan ±0,5 dtk); melempar galat bila kata tidak ada. */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => S[k] + hitOf(k, kata, nth).t0 + plus;
const tEnd = (k: Key, kata: string, nth = 0, plus = 0): number => S[k] + hitOf(k, kata, nth).t1 + plus;

/** Angka diucapkan sebagai kata (TTS), subtitle menampilkan digit. Urutan: yang terpanjang dulu. */
const NUM: [string[], string][] = [
  [['dua', 'puluh', 'dua', 'juta', 'seratus', 'empat', 'puluh', 'ribu'], '22.140.000'],
  [['dua', 'puluh', 'satu', 'juta', 'tiga', 'ratus', 'ribu'], '21.300.000'],
  [['tiga', 'ratus', 'tiga', 'puluh', 'empat'], '334'],
  [['empat', 'puluh', 'ribu'], '40.000'],
  [['empat', 'puluh', 'persen'], '40%'],
  [['seratus', 'persen'], '100%'],
  [['tiga', 'puluh', 'tiga'], '33'],
  [['dua', 'puluh', 'delapan'], '28'],
  [['dua', 'puluh', 'lima'], '25'],
  [['lima', 'ribu'], '5.000'],
  [['lima', 'belas'], '15'],
  [['e', 'enam', 'belas'], 'E16'],
  [['a', 'satu'], 'A1'],
  [['a', 'dua'], 'A2'],
  [['e', 'satu'], 'E1'],
  [['e', 'dua'], 'E2'],
  [['e', 'tiga'], 'E3'],
  [['f', 'satu'], 'F1'],
  [['sebelas'], '11'],
];
export const subWords = (ws: SubWord[]): SubWord[] => mergeWords(ws, NUM);

export const CHAPTERS: {key: Key; title: string}[] = [
  {key: 'h1', title: 'Hook: chat bos hari Sabtu'},
  {key: 'peta', title: 'Peta jalan: 3 alat'},
  {key: 'b1a', title: 'Pivot Table: rekap tanpa rumus'},
  {key: 'b2a', title: 'QUERY: laporan satu sel'},
  {key: 'b3a', title: 'Conditional Formatting: yang penting nyala sendiri'},
  {key: 'j1', title: 'Hasilnya: data baru masuk, laporan ikut berubah'},
  {key: 'r1', title: 'Rangkuman'},
];
/** detik mulai bab (kartu bab muncul sebelum adegan pertamanya) */
export const chapterStart = (k: Key) => S[k] - (PRE[k] ?? 0);

/** rect dunia (tanpa gulir) rentang sel tab `tab`: kamera diam selama tabel digulir */
const worldRect = (tab: string, ref: string) => {
  const r = cellRectL(tabCfg(sheetCfg, tab), ref);
  return `rect:${RECT.x + r.x},${RECT.y + CHROME_H + r.y},${r.w},${r.h}`;
};
/** zona kamera saat kartu rumus (cap code) di bawah dan kartu teks di atas */
const ZONE_MID = {y: 220, h: 540};
const CODE_TOP = 790;

/** angka QUERY per menu untuk filter bebas (tahap antara yang tidak ada di query/data) */
const menuSum = (pred: (s: (typeof SALES)[number]) => boolean, rows = PAGI): [string, number][] => {
  const m = new Map<string, number>();
  for (const s of rows) if (pred(s)) m.set(s.nama, (m.get(s.nama) ?? 0) + s.omzet);
  return [...m.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
};
const pct1 = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')}%`;

export const buildLaporan = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);

  // ---------- helper ----------
  const card = (from: number, to: number, text: string, tint: string, pos: TitlePos, size = CARD_SIZE_L) => s.at(from).cap(text, to - from, {style: 'card', tint, top: CARD_TOP_L[pos], size, pos});
  const code = (from: number, to: number, text: string, label: string, tint = LAV, size = 46) => s.at(from).cap(text, to - from, {style: 'code', label, tint, top: CODE_TOP, size});
  // free: kamera boleh melihat sedikit di luar jendela; kamera menu/panel tetap free:false (wallpaper tidak terlihat)
  const cam = (at: number, target: string, d: number, pos: TitlePos | 'mid', opts: Record<string, any> = {}) =>
    s.at(at).cam(target, d, {zmaxL: 1.9, free: target !== 'wide' && !target.startsWith('rect:'), ...opts, safeL: pos === 'mid' ? ZONE_MID : ZONE_L[pos]});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; from?: string; move?: number; w?: number}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined, move: p.move !== undefined ? sec(p.move) : undefined}, to - from);
  };
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
  };
  const chapter = (at: number, title: string, sub: string, icon: string, color: string, iconColor?: string) => {
    s.at(at).ev('chapter', {title, sub, icon, color, iconColor}, CH);
    s.sfx('whoosh', 0.45);
    s.at(at + 0.55).sfx('pop', 0.35);
  };
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; caption?: string; tint?: string}) => {
    s.at(from).ev('illus', {name, ...p}, to - from);
    s.sfx('swipe', 0.3);
  };
  const kinbg = (from: number, to: number) => s.at(from).ev('kinbg', {}, to - from);
  const kin = (from: number, to: number, lines: (string | {t: string; s?: number})[], hi: Record<string, string>, size = 110, top = 330) => s.at(from).ev('kin', {lines, hi, size, top}, to - from);
  const badge = (from: number, to: number, title: string, icon: string, tint: string, accent: string) => s.at(from).ev('badge', {title, icon, tint, accent}, to - from);
  const select = (at: number, a: string, b?: string) => {
    s.at(at);
    ev('sheet.select', {a, ...(b ? {b} : {})});
  };
  const fmt = (at: number, range: string, style: CellStyle, tab?: string) => {
    s.at(at);
    ev('sheet.format', {range, style, ...(tab ? {tab} : {})});
  };
  /** kursor istirahat di sel `ref` (dalam sasaran kamera, jauh dari kartu) */
  const rest = (at: number, ref: string, d = 0.35) => s.at(at).cur(`${A}:${ref}`, d);
  /** pindah tab: kamera mundur ke tampilan penuh (bilah tab di bawah jendela), kursor klik tab. Kembali: waktu klik. */
  const goTab = (at: number, name: string, restRef = 'H8') => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.38).click(0.05);
    s.ev('sheet.tab', {app: A, name});
    const done = s.t;
    s.cur(`${A}:${restRef}`, 0.3);
    return done;
  };
  /** pindah tab tanpa kursor (di balik penutup layar: kartu bab, latar krem, ilustrasi) */
  const cutTab = (at: number, name: string) => {
    s.at(at);
    ev('sheet.tab', {name});
  };
  const addTab = (at: number, name: string) => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${A}:newtab`, 0.38).click(0.05);
    ev('sheet.addtab', {name});
    s.sfx('pop', 0.45);
    // kursor menyingkir dari bilah tab (bilah tab turun ke pita subtitle saat kamera mendekat lagi)
    s.cur(`${A}:D8`, 0.3);
    s.at(at + 0.75);
    ev('sheet.tab', {name});
    ev('sheet.select', {a: 'A1'});
    return at + 0.75;
  };
  /** buka menu lalu klik item. Kembali: waktu klik item. */
  const pickMenu = (at: number, name: string, item: string) => {
    cam(at, `${A}:menu:${name}+${A}:item:${name}:${item}`, 0.45, 'bawah', {free: false});
    s.at(at + 0.5).cur(`${A}:menu:${name}`, 0.35).click(0.0);
    ev('sheet.menu', {name, item, hoverAt: sec(0.35)}, 0.9);
    s.cur(`${A}:item:${name}:${item}`, 0.4);
    s.click(0.0);
    return s.t;
  };
  /** seret dari sel `a` ke sel `b`: kursor ikut, seleksi melebar per baris */
  const drag = (at: number, a: string, b: string, d: number) => {
    s.at(at - 0.3).cur(`${A}:${a}`, 0.28);
    s.at(at).ev('click');
    ev('sheet.select', {a});
    s.at(at + 0.05).cur(`${A}:${b}`, d - 0.05);
    const ra = Number(a.replace(/\D/g, ''));
    const rb = Number(b.replace(/\D/g, ''));
    const bc = b.replace(/\d/g, '');
    const n = Math.max(1, rb - ra);
    for (let i = 1; i <= n; i++) {
      s.at(at + (d * i) / n);
      ev('sheet.select', {a, b: `${bc}${ra + i}`});
    }
  };
  /** ketik isi rumus A1 tab Laporan: hanya bagian yang berubah; draft = ketikan antara yang tidak disimpan */
  const edit = (at: number, from: string, to: string, typeD: number, end: number, draft = false, quiet = false) => {
    s.at(at);
    ev('sheet.type', {ref: 'A1', from, text: to, enter: false, typeD: sec(Math.max(0.1, typeD)), quiet, cancel: draft}, end - at);
    return end;
  };
  /** angka hasil QUERY bergulir dari nilai lama (per nama menu) ke nilai sekarang */
  const roll = (at: number, d: number, before: [string, number][], after: [string, number][]) => {
    const old = new Map(before);
    const from: Record<string, number> = {};
    after.forEach(([nama], i) => {
      if (old.has(nama)) from[`B${i + 2}`] = old.get(nama)!;
    });
    s.at(at);
    ev('sheet.roll', {tab: LAPORAN, from}, d);
  };
  const swap = (at: number, d: number, before: [string, number][], after: [string, number][]) => {
    const perm = after.map(([nama]) => before.findIndex(([n]) => n === nama));
    s.at(at);
    ev('sheet.rowswap', {tab: LAPORAN, range: `A2:B${after.length + 1}`, perm}, d);
  };

  // ---------- pivot ----------
  let gtPrev = 0;
  let lastColPrev = 'E';
  /** tahap tabel pivot: hapus isi lama, tempel isi baru, gaya kepala + Grand Total + format angka */
  const stage = (at: number, st: PvStage, d = 0.45) => {
    s.at(at);
    ev('sheet.clear', {tab: PIVOT, range: 'A1:N400'});
    ev('sheet.paste', {tab: PIVOT, set: st}, d);
    const gt = pivotGrandRow(st);
    const lc = pivotLastCol(st);
    if (gtPrev) ev('sheet.format', {tab: PIVOT, range: `A${gtPrev}:${lastColPrev}${gtPrev}`, style: {bold: false, bg: ''}});
    ev('sheet.format', {tab: PIVOT, range: `A1:${lastColPrev > lc ? lastColPrev : lc}2`, style: {bold: false, bg: ''}});
    if (st !== 'baris') ev('sheet.format', {tab: PIVOT, range: `A1:${lc}2`, style: {bold: true, bg: PV_HEAD}});
    else ev('sheet.format', {tab: PIVOT, range: 'A1', style: {bold: true, bg: PV_HEAD}});
    ev('sheet.format', {tab: PIVOT, range: `A${gt}:${lc}${gt}`, style: {bold: true, bg: BUTTER}});
    ev('sheet.format', {tab: PIVOT, range: 'B3:N400', style: {fmt: st === 'count' ? 'int' : st === 'pct' ? 'pct1' : 'jt1'}});
    gtPrev = gt;
    lastColPrev = lc;
    // seperti Sheets setelah pivot diperbarui: seleksi kembali ke satu sel (bukan blok tempelan)
    s.at(at + d + 0.05);
    ev('sheet.select', {a: 'A1'});
    return at + d;
  };
  /** tombol Add di panel pivot: pilih field, kartu muncul (≈1,05 dtk) */
  const pvAdd = (at: number, sect: string, field: string, sub: string) => {
    cam(at - 0.3, `${A}:pvadd:${sect}+${A}:pvopt:${sect}:${HEAD[0]}+${A}:pvopt:${sect}:${HEAD[HEAD.length - 1]}`, 0.35, 'atas', {free: false, zmaxL: 1.7});
    s.at(at).cur(`${A}:pvadd:${sect}`, 0.32).click(0.04);
    s.at(at + 0.38);
    ev('sheet.pvadd', {sec: sect, field, sub, options: HEAD, hoverAt: sec(0.5)}, 0.7);
    s.at(at + 0.42).cur(`${A}:pvopt:${sect}:${field}`, 0.42);
    s.at(at + 1.04).click(0.04);
    return at + 1.08;
  };
  /** popup di kartu field Values (Summarize by / Show as): pilih `pick`, teks kartu jadi `sub` (≈1,1 dtk) */
  const pvCard = (at: number, options: string[], pick: string, sub: string, d = 1.1) => {
    s.at(at - 0.35).cur(`${A}:pvcardsub:Values:Omzet`, 0.3).click(0.04);
    s.at(at);
    ev('sheet.pvcard', {sec: 'Values', field: 'Omzet', options, pick, sub, hoverAt: sec(d - 0.35)}, d);
    s.at(at + 0.3).cur(`${A}:pvcopt:Values:Omzet:${pick}`, 0.4);
    s.at(at + d - 0.06).click(0.04);
    return at + d;
  };
  const SUMMARIZE = ['SUM', 'COUNTA', 'AVERAGE', 'MAX', 'MIN'];
  const SHOW_AS = ['Default', '% of row total', '% of column total', '% of grand total'];
  const PV_TABLE = `${A}:A1:E14`;

  // ---------- conditional formatting ----------
  const PANEL = `${A}:cfhead:556`;
  const camPanel = (at: number, d = 0.45) => cam(at, PANEL, d, 'atas', {free: false, zmaxL: 1.5});
  const TBL = `${A}:A1:E${LAST}`;
  const camTable = (at: number, d = 0.45, pos: TitlePos = 'atas') => cam(at, TBL, d, pos, {zmaxL: 1.5});

  // ===================================================================== HOOK (desktop)
  s.at(0).curSet('rect:1150,640,1,1');
  s.at(0);
  ev('sheet.table', {range: `A1:H${LAST_PAGI}`, name: TABLE});
  ev('sheet.validate', {range: `G2:G${LAST_SORE}`, kind: 'checkbox', instant: true});
  const openAt = t('h3', 'buka', 0, 0.35);
  s.at(0).ev('desk', {icons: [{name: 'Penjualan Kopi Senja', kind: 'sheets'}, {name: 'Menu baru.pdf', kind: 'pdf'}, {name: 'Foto rapat.png', kind: 'image'}], sel: 0, selAt: sec(openAt - 0.25)}, openAt + 0.6);
  // h1: chat bos masuk
  const notif = (at: number, to: number, slot: number, line1: string, line2?: string) => {
    s.at(at).ev('notif', {title: 'Pak Bos', when: 'sekarang', line1, line2, icon: 'chat.svg', slot}, to - at);
    s.sfx('ding', 0.4);
  };
  const nEnd = openAt + 0.1;
  notif(t('h1', 'bos', 0, -0.1), nEnd, 0, 'Senin rapat bulanan ya', 'Tolong siapin datanya');
  s.at(t('h1', 'laptop', 0, 0)).cur('rect:1300,560,1,1', 0.8);
  meme('h1');
  // h2: tiga permintaan bertumpuk
  notif(t('h2', 'rekap', 0, -0.15), nEnd, 1, 'Rekap omzet per bulan, per cabang');
  notif(t('h2', 'menu', 0, -0.15), nEnd, 2, 'Menu paling laku di Jakarta bulan ini');
  notif(t('h2', 'belum', 0, -0.15), nEnd, 3, 'Yang belum tembus target mana?');
  // h3: klik dua kali ikon file -> Chrome terbuka di tab Data -> lompat ke baris terakhir
  s.at(t('h3', 'oke', 0, 0)).cur(`desk:0`, 0.5);
  s.at(openAt - 0.25).click(0.0);
  s.at(openAt - 0.1).click(0.0);
  s.at(openAt).open('chrome', 0.45);
  cam(openAt, `${A}:A1:H14`, 0.01, 'atas', {zmaxL: 1.5, whoosh: false});
  s.at(openAt + 0.5).cur(`${A}:B6`, 0.4);
  const jumpAt = Math.max(openAt + 0.9, t('h3', 'lima', 0, -0.4));
  s.at(jumpAt);
  ev('sheet.scroll', {top: (LAST_PAGI - 14) * 25}, 0.9);
  cam(jumpAt - 0.05, worldRect(DATA, 'A1:H14'), 0.05, 'atas', {zmaxL: 1.5, whoosh: false});
  select(jumpAt + 0.9, `A${LAST_PAGI}`, `H${LAST_PAGI}`);
  s.at(jumpAt + 0.1).cur(`${A}:C${LAST_PAGI}`, 0.6);
  card(jumpAt + 0.8, endOf('h3') + 0.2, '5.010 baris', '#ffd9c7', 'atas');
  lottie(jumpAt + 0.9, endOf('h3') + 0.2, 'panah-lengkung', {target: `${A}:A${LAST_PAGI}`, side: 'atas', w: 64, h: 140, gap: -4, dx: -30});

  // ===================================================================== Q1: montase cara manual -> "beres sebelum makan siang?"
  {
    const a = S.q1 - 0.1;
    const rumusAt = t('q1', 'rumus', 0, -0.15);
    const filterAt = t('q1', 'filter', 0, -0.15);
    const warnaAt = t('q1', 'warnain', 0, -0.2);
    const kinAt = t('q1', 'gimana', 0, -0.2);
    // rumus satu-satu: tab Rekap, sel menyala bergiliran
    cutTab(a, REKAP);
    cam(a, `${A}:A1:D12`, 0.01, 'atas', {zmaxL: 1.6, whoosh: false, free: false});
    rest(a + 0.05, 'F8', 0.3);
    for (let r = 2; r <= 12; r++) fmt(rumusAt + (r - 2) * 0.07, `B${r}:D${r}`, {bg: PEACH});
    // filter, sort: tab Data, popover filter Cabang
    cutTab(filterAt, DATA);
    s.at(filterAt);
    ev('sheet.scroll', {top: 0}, 0.01);
    select(filterAt, 'B1');
    cam(filterAt, `${A}:A1:E14`, 0.01, 'atas', {zmaxL: 1.6, whoosh: false, free: false});
    s.at(filterAt + 0.05);
    ev('sheet.colfilter', {ref: 'B1', values: CABANG, pick: 'Jakarta', clearAt: sec(0.25), pickAt: sec(0.5), okAt: sec(0.8)}, Math.min(1.1, warnaAt - filterAt - 0.1));
    // warnain pake tangan: tab Target, baris diwarnai satu-satu
    cutTab(warnaAt, TARGET);
    camTable(warnaAt, 0.01);
    belum().slice(0, 5).forEach((r, i) => fmt(warnaAt + 0.1 + i * 0.22, `A${r.row}:E${r.row}`, {bg: CORAL}));
    // dibersihkan di balik latar krem (tab Target mulai bab 3 hitam semua, Rekap polos)
    kinbg(kinAt, endOf('q1') + 0.3);
    kin(kinAt + 0.1, endOf('q1') + 0.25, ['Beres sebelum', 'makan siang?'], {makan: '#c8efdc', siang: '#c8efdc'}, 130, 300);
    fmt(kinAt + 0.5, `A2:E${LAST}`, {bg: ''}, TARGET);
    fmt(kinAt + 0.5, 'B2:D12', {bg: ''}, REKAP);
  }

  // ===================================================================== PETA
  const pBg = S.peta - 0.15;
  kinbg(pBg, endOf('peta') + 0.35);
  const tints = ['#d6f2e6', '#e7e0fb', '#ffe3d4'];
  const ROAD = {top: 300, cardW: 420, labelSize: 44};
  s.at(pBg + 0.1).ev(
    'roadmap',
    {
      ...ROAD,
      items: [
        {label: 'Pivot Table', icon: 'table', at: sec(t('peta', 'pivot', 0, -0.25)), tint: tints[0]},
        {label: 'QUERY', icon: 'search', at: sec(t('peta', 'query', 0, -0.2)), tint: tints[1]},
        {label: 'Conditional Formatting', icon: 'colors', at: sec(t('peta', 'conditional', 0, -0.25)), tint: tints[2]},
      ],
    },
    endOf('peta') + 0.2 - pBg - 0.1,
  );
  s.at(t('peta', 'yuk', 0, 0.1)).sfx('chime', 0.4);

  // ===================================================================== BAB 1: PIVOT TABLE
  chapter(chapterStart('b1a'), 'Pivot Table', 'rekap tanpa rumus', 'ikon-tabel', '#c8efdc', PURPLE);
  // b1a: bos bertanya (tab Rekap siap di belakang)
  cutTab(chapterStart('b1a') + 0.5, REKAP);
  select(chapterStart('b1a') + 0.5, 'F2');
  cam(chapterStart('b1a') + 0.5, `${A}:A1:D12`, 0.01, 'atas', {zmaxL: 1.6, whoosh: false});
  s.at(chapterStart('b1a') + 0.5).curSet(`${A}:F9`);
  illus(S.b1a - 0.1, endOf('b1a') + 0.25, 'ilus-bos', {who: 'Bos', bubble: 'Bulan apa, cabang mana\nyang paling sepi?', tint: 'lavender'});

  // b1b: cara lama, SUMIFS satu sel satu rumus
  {
    const typeAt = t('b1b', 'sumifs', 0, -0.6);
    s.at(typeAt - 0.35).cur(`${A}:B2`, 0.3).click(0.04);
    select(typeAt - 0.3, 'B2');
    const typeEnd = Math.min(t('b1b', 'sebelas', 0, -0.2), typeAt + 1.9);
    s.at(typeAt);
    ev('sheet.type', {ref: 'B2', text: rekapF('B', 2), enter: true, typeD: sec(typeEnd - typeAt - 0.2)}, typeEnd - typeAt);
    const more: [string, number][] = [['C', 2], ['D', 2], ['B', 3], ['C', 3], ['D', 3]];
    more.forEach(([c, r], i) => {
      s.at(typeEnd + 0.15 + i * 0.3);
      ev('sheet.set', {ref: `${c}${r}`, text: rekapF(c, r), flash: true});
      ev('sheet.select', {a: `${c}${r}`});
    });
    const lightAt = t('b1b', 'tiga', 1, -0.2);
    for (let r = 4; r <= 12; r++) fmt(lightAt + (r - 4) * 0.08, `B${r}:D${r}`, {bg: PEACH});
    card(t('b1b', 'sebelas', 0, -0.1), endOf('b1c') + 0.1, '11 × 3 = 33 rumus', '#ffd9c7', 'atas');
    rest(typeEnd + 1.9, 'F8');
  }

  // b1d: pivot kerjanya kebalik (latar krem)
  {
    const a = S.b1d - 0.15;
    kinbg(a, endOf('b1d') + 0.3);
    kin(S.b1d, t('b1d', 'bawah', 0, -0.2), ['Ngga nulis rumus.'], {rumus: '#ffe9a8'}, 110, 380);
    kin(t('b1d', 'bawah', 0, -0.2), endOf('b1d') + 0.25, ['ke bawah ↓', 'ke samping →', 'dihitung Σ'], {bawah: '#c8efdc', samping: '#d9d2fa', dihitung: '#ffd3bf'}, 104, 250);
    // di balik latar: kembali ke tab Data (Rekap dibiarkan apa adanya)
    cutTab(a + 0.4, DATA);
    fmt(a + 0.4, 'B2:D12', {bg: ''}, REKAP);
    select(a + 0.4, 'J3');
    cam(a + 0.4, `${A}:A1:H12`, 0.01, 'atas', {zmaxL: 1.5, whoosh: false});
    s.at(a + 0.45).curSet(`${A}:J8`);
  }

  // b1e: syarat tabel rapi
  card(S.b1e, endOf('b1e') + 0.1, 'Syarat: tabel rapi', MINT_C, 'atas');
  mark(t('b1e', 'judul', 0, -0.1), t('b1e', 'kosong', 0, -0.1), 'A1:H1', {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 3});
  mark(t('b1e', 'kosong', 0, -0.1), t('b1e', 'tanggalnya', 0, -0.1), 'A2:H12', {color: PURPLE, w: 2});
  mark(t('b1e', 'tanggalnya', 0, -0.1), endOf('b1e') + 0.1, 'A2:A12', {color: GREEN, fill: 'rgba(120,215,170,0.18)', w: 3});

  // b1f: Insert > Pivot table > dialog > Create
  {
    s.at(t('b1f', 'klik', 0, -0.35)).cur(`${A}:C4`, 0.3).click(0.04);
    select(t('b1f', 'klik', 0, -0.05), 'C4');
    const itemAt = pickMenu(t('b1f', 'insert', 0, -0.55), 'Insert', 'Pivot table');
    const dlgAt = itemAt + 0.05;
    const dlgEnd = tEnd('b1f', 'create', 0, 0.15);
    cam(dlgAt, `${A}:pvdialog`, 0.4, 'bawah', {free: false, zmaxL: 1.7});
    s.at(dlgAt);
    ev('sheet.pvdialog', {range: TABLE, hoverAt: sec(dlgEnd - dlgAt - 0.45)}, dlgEnd - dlgAt);
    card(t('b1f', 'rentang', 0, -0.1), t('b1f', 'create', 0, -0.2), 'Range: Penjualan', SKY, 'bawah');
    s.at(t('b1f', 'pilih', 0, -0.1)).cur(`${A}:pvdialog`, 0.4);
    s.at(dlgEnd - 0.55).cur(`${A}:pvcreate`, 0.4);
    s.at(dlgEnd - 0.1).click(0.04);
    s.at(dlgEnd);
    ev('sheet.addtab', {name: PIVOT});
    ev('sheet.tab', {name: PIVOT});
    ev('sheet.select', {a: 'A1'});
    ev('sheet.pvpanel', {range: TABLE}, endOf('b1t') + 0.2 - dlgEnd);
    cam(dlgEnd + 0.05, `${A}:pvhead:380`, 0.5, 'bawah', {free: false, zmaxL: 1.7});
  }

  // b1g: tur panel
  cam(t('b1g', 'kiri', 0, -0.2), `${A}:A1:F16`, 0.5, 'atas', {zmaxL: 1.5});
  rest(t('b1g', 'kiri', 0, 0), 'C8');
  cam(t('b1g', 'kanan', 0, -0.2), `${A}:pvhead:330`, 0.5, 'atas', {free: false, zmaxL: 1.7});
  s.at(t('b1g', 'rows', 0, -0.25)).cur(`${A}:pvsec:Rows`, 0.25);
  s.at(t('b1g', 'columns', 0, -0.25)).cur(`${A}:pvsec:Columns`, 0.25);
  s.at(t('b1g', 'values', 0, -0.25)).cur(`${A}:pvsec:Values`, 0.25);
  s.at(t('b1g', 'filters', 0, -0.25)).cur(`${A}:pvsec:Filters`, 0.25);

  // b1h: Tanggal -> Rows, Cabang -> Columns, Omzet -> Values
  {
    const r1 = pvAdd(Math.max(t('b1h', 'tanggal', 0, -0.4), endOf('b1g') + 0.1), 'Rows', 'Tanggal', 'Order: Ascending · Sort by: Tanggal');
    stage(r1, 'baris');
    const c1 = pvAdd(Math.max(t('b1h', 'cabang', 0, -0.4), r1 + 0.3), 'Columns', 'Cabang', 'Order: Ascending · Sort by: Cabang');
    stage(c1, 'kolom');
    const v1 = pvAdd(Math.max(t('b1h', 'omzet', 0, -0.4), c1 + 0.3), 'Values', 'Omzet', 'Summarize by: SUM');
    stage(v1, 'nilai', 0.6);
    const showAt = Math.max(v1 + 0.4, t('b1h', 'dijumlahin', 0, -0.3));
    cam(showAt, `${A}:A1:E12+${A}:pvsec:Values`, 0.55, 'atas', {free: false, zmaxL: 1.5});
    s.at(Math.max(showAt + 0.5, t('b1h', 'sum', 0, -0.3))).cur(`${A}:pvcardsub:Values:Omzet`, 0.3);
    card(Math.max(showAt + 0.5, t('b1h', 'sum', 0, -0.3)), endOf('b1h') + 0.1, 'Summarize by: SUM', MINT_C, 'atas');
  }

  // b1i: SUM -> COUNTA (jumlah transaksi) -> kembali SUM
  {
    const cAt = Math.max(t('b1i', 'counta', 0, -0.4), endOf('b1h') + 0.5);
    const cEnd = pvCard(cAt, SUMMARIZE, 'COUNTA', 'Summarize by: COUNTA');
    stage(cEnd, 'count', 0.35);
    card(cEnd + 0.1, t('b1i', 'jadi', 0, -0.1), 'COUNTA = jumlah transaksi', PEACH, 'atas');
    rest(cEnd + 0.4, 'C8');
    card(t('b1i', 'jadi', 0, -0.05), endOf('b1i') + 0.1, 'SUM · COUNTA · AVERAGE', LAV, 'atas');
    const backAt = Math.max(t('b1i', 'ngejumlahin', 0, -0.3), cEnd + 0.9);
    const bEnd = pvCard(backAt, SUMMARIZE, 'SUM', 'Summarize by: SUM', 1.0);
    stage(bEnd, 'nilai', 0.35);
    rest(bEnd + 0.2, 'C9');
  }

  // b1j: Grand Total kanan (per tanggal) dan bawah (per cabang)
  cam(S.b1j - 0.1, `${A}:A1:E14`, 0.5, 'atas', {zmaxL: 1.5});
  mark(t('b1j', 'grand', 0, -0.1), endOf('b1j') + 0.1, 'E2:E14', {color: '#b08800', fill: 'rgba(255,230,140,0.25)', w: 3});
  card(t('b1j', 'gratis', 0, -0.1), endOf('b1j') + 0.1, 'Grand Total: gratis', BUTTER, 'atas');

  // b1k: kok 334 baris? gulir ke bawah
  {
    const view = worldRect(PIVOT, 'A1:E14');
    const scAt = t('b1k', 'panjangnya', 0, -0.3);
    cam(scAt - 0.1, view, 0.05, 'atas', {zmaxL: 1.5, whoosh: false});
    rest(scAt - 0.05, 'G9');
    s.at(scAt);
    ev('sheet.scroll', {top: (pivotGrandRow('nilai') - 13) * 25}, 1.4);
    card(t('b1k', 'baris', 0, -0.1), endOf('b1k') + 0.1, '334 baris?', '#ffd9c7', 'atas');
    mark(scAt + 1.45, endOf('b1k') + 0.1, `A${pivotGrandRow('nilai')}:E${pivotGrandRow('nilai')}`, {color: '#b08800', w: 3});
    // b1l: kembali ke atas, tiga tanggal pertama
    s.at(S.b1l - 0.1);
    ev('sheet.scroll', {top: 0}, 0.6);
    mark(t('b1l', 'satu', 0, -0.1), endOf('b1l') + 0.1, 'A3', {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 3});
    mark(t('b1l', 'dua', 0, -0.1), endOf('b1l') + 0.1, 'A4', {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 3});
    mark(t('b1l', 'tiga', 0, -0.1), endOf('b1l') + 0.1, 'A5', {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 3});
    card(t('b1l', 'hari', 0, -0.1), endOf('b1l') + 0.1, 'Per hari, bukan per bulan', PEACH, 'atas');
  }

  // b1m: klik kanan > Create pivot date group > Year-Month
  {
    const ctxItem = 'Create pivot date group';
    cam(S.b1m - 0.1, `${A}:A3:E3+${A}:ctxsub:A3:${ctxItem}:Year-Month`, 0.5, 'atas', {zmaxL: 1.6});
    s.at(S.b1m).cur(`${A}:A3`, 0.4);
    const ctxAt = t('b1m', 'kanan', 0, -0.05);
    s.at(ctxAt).click(0.04);
    select(ctxAt, 'A3');
    const subPick = t('b1m', 'kelompokin', 0, 0.1);
    const ctxEnd = tEnd('b1m', 'tahunbulan', 0, 0.2);
    s.at(ctxAt + 0.05);
    ev('sheet.ctx', {ref: 'A3', item: ctxItem, sub: 'Year-Month', hoverAt: sec(0.55), subAt: sec(0.75), subHoverAt: sec(subPick + 0.45 - (ctxAt + 0.05))}, ctxEnd - (ctxAt + 0.05));
    s.at(ctxAt + 0.15).cur(`${A}:ctx:A3:${ctxItem}`, 0.4);
    s.at(subPick).cur(`${A}:ctxsub:A3:${ctxItem}:Year-Month`, 0.45);
    s.at(ctxEnd - 0.08).click(0.04);
    stage(ctxEnd, 'bulan', 0.35);
    cam(ctxEnd + 0.1, PV_TABLE, 0.5, 'atas', {zmaxL: 1.5});
    rest(ctxEnd + 0.2, 'G9');
    card(t('b1m', 'sekarang', 0, -0.1), endOf('b1m') + 0.1, '334 → 11 baris', MINT_C, 'atas');
  }

  // b1n: kenapa tahun-bulan (latar krem)
  kinbg(S.b1n - 0.15, endOf('b1n') + 0.3);
  kin(S.b1n, t('b1n', 'kalo', 0, -0.1), ['Tahun-bulan,', 'bukan bulan aja'], {tahunbulan: '#c8efdc'}, 110, 360);
  kin(t('b1n', 'kalo', 0, -0.1), endOf('b1n') + 0.25, ['Des 2025 + Des 2026', {t: '= digabung, angkanya dobel', s: 84}], {dobel: '#ffd3bf'}, 104, 360);

  // b1o: tanggal teks (rata kiri) vs tanggal beneran (rata kanan)
  {
    const a = S.b1o - 0.1;
    s.at(a);
    ev('sheet.set', {ref: 'G2', text: 'Teks'});
    ev('sheet.set', {ref: 'H2', text: 'Tanggal'});
    ev('sheet.set', {ref: 'G3', text: '01/12/2025'});
    ev('sheet.set', {ref: 'H3', text: '01/12/2025'});
    fmt(a, 'G2:H2', {bold: true, bg: PV_HEAD});
    fmt(a, 'G3', {align: 'left', fmt: undefined});
    fmt(a, 'H3', {align: 'right', fmt: undefined});
    cam(a, `${A}:A1:H8`, 0.01, 'atas', {zmaxL: 1.6, whoosh: false});
    s.at(a + 0.05).curSet(`${A}:F7`);
    mark(t('b1o', 'teks', 0, -0.1), endOf('b1o') + 0.1, 'G3', {color: CORAL_LINE, fill: 'rgba(255,170,150,0.25)', w: 3});
    mark(t('b1o', 'cek', 0, -0.1), endOf('b1o') + 0.1, 'H3', {color: GREEN, fill: 'rgba(120,215,170,0.25)', w: 3});
    card(t('b1o', 'cek', 0, -0.1), endOf('b1o') + 0.1, 'Teks ≠ tanggal', PEACH, 'atas');
    s.at(endOf('b1o') + 0.15);
    ev('sheet.clear', {tab: PIVOT, range: 'G2:H3'});
    fmt(endOf('b1o') + 0.15, 'G2:H3', {bold: false, bg: ''});
  }

  // b1p: Jakarta Feb paling kecil... cuma karena Februari pendek?
  cam(S.b1p - 0.1, PV_TABLE, 0.4, 'atas', {zmaxL: 1.5});
  rest(S.b1p, 'G9');
  mark(t('b1p', 'jakarta', 0, -0.1), endOf('b1p') + 0.1, JKT_FEB, {color: '#e8618c', fill: 'rgba(232,97,140,0.12)', w: 3});
  mark(t('b1p', 'tunggu', 0, -0.1), endOf('b1p') + 0.1, `A${FEB_ROW}:E${FEB_ROW}`, {color: PURPLE, w: 2});
  card(t('b1p', 'janganjangan', 0, -0.1), endOf('b1p') + 0.1, 'Cuma karena pendek?', LAV, 'atas');

  // b1q: Show as % of row total
  {
    const sAt = Math.max(t('b1q', 'ubah', 0, -0.2), S.b1q + 0.35);
    cam(sAt - 0.45, `${A}:A1:E12+${A}:pvsec:Values`, 0.45, 'atas', {free: false, zmaxL: 1.5});
    const sEnd = pvCard(sAt, SHOW_AS, '% of row total', 'SUM · Show as: % of row total', Math.max(1.1, t('b1q', 'persen', 0, 0.3) - sAt));
    stage(sEnd, 'pct', 0.35);
    cam(sEnd + 0.1, PV_TABLE, 0.5, 'atas', {zmaxL: 1.5});
    rest(sEnd + 0.2, 'G9');
    mark(t('b1q', 'lain', 0, -0.1), t('b1q', 'februari', 0, -0.1), `C3:C${PV_FIRST + 10}`, {color: PURPLE, fill: 'rgba(122,95,211,0.08)', w: 2});
    mark(t('b1q', 'februari', 0, -0.1), endOf('b1q') + 0.1, JKT_FEB, {color: '#e8618c', fill: 'rgba(232,97,140,0.14)', w: 3});
    card(t('b1q', 'lain', 0, -0.1), t('b1q', 'februari', 0, -0.1), 'Jakarta ±40%', MINT_C, 'atas');
    card(t('b1q', 'februari', 0, -0.05), endOf('b1q') + 0.1, 'Februari: 25,5%', '#ffd9c7', 'atas');
  }

  // b1r: bos nambah syarat (ilustrasi) -> tampilan kembali Default -> Filters: Promo, lepas TRUE
  {
    const bosEnd = Math.min(t('b1r', 'taro', 0, -0.15), S.b1r + 3.2);
    illus(S.b1r - 0.15, bosEnd, 'ilus-bos', {who: 'Bos', bubble: 'Yang ngga promo\naja deh!', tint: 'peach'});
    // di balik ilustrasi: Show as kembali Default (rupiah)
    s.at(S.b1r + 0.2);
    ev('sheet.pvsub', {sec: 'Values', field: 'Omzet', sub: 'Summarize by: SUM'});
    stage(S.b1r + 0.2, 'bulan', 0.05);
    const f1 = pvAdd(bosEnd + 0.35, 'Filters', 'Promo', 'Status: Showing all items');
    const fpAt = Math.max(f1 + 0.5, t('b1r', 'buang', 0, -0.3));
    s.at(fpAt - 0.4).cur(`${A}:pvcard:Filters:Promo`, 0.35).click(0.04);
    const unAt = Math.max(tEnd('b1r', 'dicentang', 0, -0.1), fpAt + 0.7);
    const okAt = unAt + 0.6;
    s.at(fpAt);
    ev('sheet.pvfilter', {sec: 'Filters', field: 'Promo', values: ['FALSE', 'TRUE'], off: ['TRUE'], uncheckAt: sec(unAt - fpAt), okAt: sec(okAt - fpAt)}, okAt + 0.15 - fpAt);
    cam(fpAt, `${A}:pvcard:Filters:Promo+${A}:pvfok:Filters:Promo`, 0.45, 'atas', {free: false, zmaxL: 1.7});
    s.at(unAt - 0.4).cur(`${A}:pvfopt:Filters:Promo:TRUE`, 0.35);
    s.at(unAt).click(0.04);
    s.at(okAt - 0.4).cur(`${A}:pvfok:Filters:Promo`, 0.35);
    s.at(okAt).click(0.04);
    s.at(okAt + 0.15);
    ev('sheet.pvsub', {sec: 'Filters', field: 'Promo', sub: 'Status: Showing 1 item'});
    stage(okAt + 0.15, 'filter', 0.35);
    cam(okAt + 0.25, PV_TABLE, 0.55, 'atas', {zmaxL: 1.5});
    rest(okAt + 0.35, 'G9');
    mark(Math.max(okAt + 0.6, t('b1r', 'jakarta', 0, -0.1)), endOf('b1r') + 0.1, JKT_FEB, {color: '#e8618c', fill: 'rgba(232,97,140,0.12)', w: 3});
    card(Math.max(okAt + 0.6, t('b1r', 'jakarta', 0, -0.1)), endOf('b1r') + 0.1, 'Tanpa promo: tetap Jakarta · Feb', PEACH, 'atas', 46);
  }

  // b1s: tuker baris <-> kolom, lalu kembali
  {
    const swAt = t('b1s', 'tuker', 0, -0.1);
    cam(swAt - 0.5, `${A}:pvsec:Rows+${A}:pvsec:Columns`, 0.4, 'atas', {free: false, zmaxL: 1.6});
    s.at(swAt - 0.4).cur(`${A}:pvcard:Columns:Cabang`, 0.3).click(0.04);
    s.at(swAt);
    ev('sheet.pvswap', {a: 'Rows', b: 'Columns'}, 0.5);
    s.at(swAt + 0.1).cur(`${A}:pvsec:Rows`, 0.4).click(0.04);
    stage(swAt + 0.5, 'swap', 0.35);
    cam(swAt + 0.6, `${A}:A1:M7`, 0.55, 'atas', {zmaxL: 1.4});
    rest(swAt + 0.7, 'D10');
    card(t('b1s', 'ngga', 0, -0.1), endOf('b1s') - 0.6, 'Ngga ada rumus yang diubah', MINT_C, 'atas');
    const back = endOf('b1s') - 0.5;
    s.at(back);
    ev('sheet.pvswap', {a: 'Rows', b: 'Columns'}, 0.3);
    stage(back + 0.3, 'filter', 0.3);
    cam(back + 0.3, PV_TABLE, 0.5, 'atas', {zmaxL: 1.5});
    rest(back + 0.35, 'G9');
  }

  // b1t: jawaban pertama + pivot menempel ke tabel Penjualan
  mark(t('b1t', 'jakarta', 0, -0.1), t('b1t', 'satu', 0, -0.1), JKT_FEB, {color: '#e8618c', fill: 'rgba(232,97,140,0.14)', w: 3});
  lottie(t('b1t', 'jakarta', 0, -0.1), t('b1t', 'satu', 0, -0.1), 'berhasil', {target: `${A}:${JKT_FEB}`, side: 'kanan', size: 110, gap: 40});
  card(t('b1t', 'jakarta', 0, -0.1), t('b1t', 'satu', 0, -0.1), 'Jakarta · Feb', '#ffd9c7', 'atas');
  cam(t('b1t', 'satu', 0, -0.3), `${A}:pvhead:200`, 0.5, 'bawah', {free: false, zmaxL: 1.7});
  s.at(t('b1t', 'nempel', 0, -0.3)).cur(`${A}:pvhead:140`, 0.35);
  card(t('b1t', 'nempel', 0, -0.1), endOf('b1t') + 0.1, 'Range: Penjualan (ikut nambah)', SKY, 'bawah', 46);

  // ===================================================================== BAB 2: QUERY
  chapter(chapterStart('b2a'), 'QUERY', 'laporan satu sel', 'ikon-cari', '#e4ddfb', PURPLE);
  illus(S.b2a - 0.1, endOf('b2a') + 0.25, 'ilus-bos', {who: 'Bos', bubble: 'Menu paling laku\ndi Jakarta bulan ini?', tint: 'lavender'});
  // b2b: kayak kalimat perintah (latar krem)
  kinbg(S.b2b - 0.15, endOf('b2b') + 0.3);
  kin(S.b2b, t('b2b', 'pilih', 0, -0.1), ['=QUERY(', {t: 'satu rumus, satu sel', s: 84}], {query: '#d9d2fa'}, 120, 330);
  kin(t('b2b', 'pilih', 0, -0.1), endOf('b2b') + 0.25, ['pilih · saring', 'kelompokin · urutin'], {pilih: '#c8efdc', saring: '#ffe9a8', kelompokin: '#ffd3bf', urutin: '#d9d2fa'}, 110, 330);
  // di balik latar: tab Pivot tetap, kamera lebar
  cam(endOf('b2b') - 0.2, 'wide', 0.01, 'atas', {whoosh: false});

  // b2c: tab baru Laporan, =QUERY(Data!A:H; ""; 1)
  const Q0 = '=QUERY(';
  const Q1 = '=QUERY(Data!A:H; ';
  const Q2 = '=QUERY(Data!A:H; ""; ';
  const Q3 = '=QUERY(Data!A:H; ""; 1)';
  const QS = formula('select');
  const QG = formula('group');
  const QW1 = QG.replace('sum(H) group', "sum(H) where B = 'Jakarta' group");
  const QW1k = QW1.replace("'Jakarta'", "'jakarta'");
  const QW = formula('where');
  const QO = formula('order');
  const QL = formula('label');
  const LAP_VIEW = `${A}:A1:F7`;
  {
    const tabAt = addTab(Math.max(endOf('b2b') + 0.35, t('b2c', 'bikin', 0, -0.1)), LAPORAN);
    cam(tabAt + 0.05, LAP_VIEW, 0.45, 'mid', {zmaxL: 1.7});
    const a1At = Math.max(tabAt + 0.5, t('b2c', 'sel', 0, -0.2));
    s.at(a1At).cur(`${A}:A1`, 0.3).click(0.04);
    select(a1At + 0.3, 'A1');
    const k0 = Math.max(a1At + 0.4, t('b2c', 'ketik', 0, 0));
    const k1 = Math.max(k0 + 0.6, t('b2c', 'data', 0, -0.1));
    const k2 = Math.max(k1 + 0.8, t('b2c', 'kedua', 0, 0));
    const k3 = Math.max(k2 + 0.8, t('b2c', 'ketiga', 0, 0));
    const k4 = S.b2e + 0.2;
    s.at(k0);
    ev('sheet.type', {ref: 'A1', text: Q0, enter: false, cancel: true, typeD: sec(0.4)}, k1 - k0);
    edit(k1, Q0, Q1, 0.7, k2, true);
    edit(k2, Q1, Q2, 0.5, k3, true);
    edit(k3, Q2, Q3, 0.4, k4, true);
    s.at(k1 + 0.1);
    ev('sheet.fxmark', {marks: [{s: 'Data!A:H', bg: BUTTER}]}, k2 - k1 - 0.1);
    s.at(k2 + 0.4);
    ev('sheet.fxmark', {marks: [{s: '""', bg: LAV}]}, k3 - k2 - 0.4);
    s.at(k3 + 0.3);
    ev('sheet.fxmark', {marks: [{s: '1)', bg: MINT_C}]}, endOf('b2c') - k3 - 0.2);
    s.at(k1 + 0.05).cur(`${A}:formulatext`, 0.4);
    code(t('b2c', 'pertama', 0, -0.1), endOf('b2c') + 0.1, '=QUERY(data; "kalimat"; 1)', 'tiga isian', LAV);
    card(t('b2c', 'pertama', 0, -0.1), endOf('b2c') + 0.1, 'data · kalimat · judul', BUTTER, 'atas');
    // b2d: kolom utuh A:H
    s.at(S.b2d);
    ev('sheet.fxmark', {marks: [{s: 'Data!A:H', bg: BUTTER}]}, endOf('b2d') - S.b2d + 0.1);
    card(S.b2d + 0.1, endOf('b2d') + 0.1, 'A:H = kolom utuh', BUTTER, 'atas');
    code(t('b2d', 'biar', 0, -0.1), endOf('b2d') + 0.1, 'Data!A:H', 'baris baru ikut kebaca', BUTTER);
    // b2e: select D, sum(H) di dalam kutip; Enter di b2f
    const enterAt = tEnd('b2f', 'enter', 0, -0.05);
    edit(k4, Q3, QS, Math.max(0.6, tEnd('b2e', 'omzetnya') - k4 - 0.2), enterAt);
    card(t('b2e', 'select', 0, -0.1), endOf('b2e') + 0.1, 'select = pilih', MINT_C, 'atas');
    code(t('b2e', 'd', 0, -0.1), t('b2e', 'kata', 0, -0.1), 'D = Nama   H = Omzet', 'kolom', LAV);
    code(t('b2e', 'kata', 0, -0.1), endOf('b2e') + 0.1, 'select · sum · where · group by', 'bahasa Inggris', LAV, 42);
    // b2f: Enter -> error
    select(enterAt, 'A1');
    s.at(enterAt + 0.1).cur(`${A}:C5`, 0.3);
    mark(enterAt + 0.05, M.M2.t, 'A1', {color: '#d93025', fill: 'rgba(217,48,37,0.08)', w: 3});
    card(enterAt + 0.05, M.M2.t, 'Lho, error?', '#ffd9c7', 'atas');
  }
  meme('b2f');

  // b2g: kenapa error -> group by D
  {
    const tipEnd = t('b2g', 'tambahin', 0, -0.15);
    s.at(S.b2g - 0.1).cur(`${A}:A1@r`, 0.3);
    s.at(S.b2g + 0.1);
    ev('sheet.tip', {ref: 'A1', title: 'Error', text: 'Unable to parse query string for Function QUERY parameter 2: ADD_COL_TO_GROUP_BY_OR_AGG: D'}, tipEnd - (S.b2g + 0.1));
    card(S.b2g + 0.1, tipEnd, 'Dijumlahin per apa?', PEACH, 'atas');
    const gAt = t('b2g', 'tambahin', 0, 0);
    s.at(gAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const gEnd = Math.max(gAt + 1.0, t('b2g', 'nah', 0, -0.1));
    edit(gAt, QS, QG, tEnd('b2g', 'd', 0) - gAt, gEnd);
    code(gAt, endOf('b2g') + 0.1, 'select D, sum(H) group by D', 'tiap ada sum', LAV, 42);
    card(gAt + 0.05, endOf('b2g') + 0.1, 'group by = kelompokin', MINT_C, 'atas');
    rest(gEnd + 0.1, 'D6');
  }

  // b2h: masih semua cabang, sampai miliaran
  mark(t('b2h', 'lima', 0, -0.1), t('b2h', 'tapi', 0, -0.1), 'A1:B6', {color: GREEN, w: 2});
  mark(t('b2h', 'miliaran', 0, -0.2), endOf('b2h') + 0.1, 'B2:B6', {color: '#e8618c', fill: 'rgba(232,97,140,0.10)', w: 3});
  card(t('b2h', 'tapi', 0, -0.1), endOf('b2h') + 0.1, 'Semua cabang, semua bulan', PEACH, 'atas');

  // b2i: where B = 'Jakarta' (kutip satu, huruf besar kecil)
  {
    const wAt = t('b2i', 'where', 0, -0.1);
    s.at(wAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const wEnd = tEnd('b2i', 'jakarta', 1, 0.15);
    edit(wAt, QG, QW1, wEnd - wAt - 0.15, wEnd);
    roll(wEnd, 0.7, menuSum(() => true), menuSum((x) => x.cabang === 'Jakarta'));
    card(wAt + 0.05, t('b2i', 'kutip', 0, -0.1), 'where = saring', MINT_C, 'atas');
    s.at(t('b2i', 'kutip', 0, -0.1));
    ev('sheet.fxmark', {marks: [{s: "'Jakarta'", bg: BUTTER}]}, t('b2i', 'jakarta', 2, -0.2) - t('b2i', 'kutip', 0, -0.1));
    code(t('b2i', 'kutip', 0, -0.1), endOf('b2i') + 0.1, "B = 'Jakarta'", 'kutip satu, huruf sama persis', BUTTER);
    // J kecil: hasil kosong, lalu kembali
    const kAt = t('b2i', 'jakarta', 2, -0.1);
    const kEnd = tEnd('b2i', 'ngga', 0, 0.1);
    edit(kAt, QW1, QW1k, 0.3, kEnd, false, true);
    card(kEnd, endOf('b2i') + 0.1, "'jakarta' → kosong", '#ffd9c7', 'atas');
    edit(endOf('b2i') - 0.2, QW1k, QW1, 0.15, endOf('b2i') + 0.15, false, true);
    rest(wEnd + 0.1, 'D6');
  }

  // b2j: and A >= date '2026-10-01'
  {
    const dAt = Math.max(t('b2j', 'oktober', 0, -0.6), S.b2j + 0.2);
    s.at(dAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const dEnd = Math.max(dAt + 1.4, t('b2j', 'date', 0, 0.3));
    edit(dAt, QW1, QW, dEnd - dAt - 0.2, dEnd);
    s.at(t('b2j', 'date', 0, -0.1));
    ev('sheet.fxmark', {marks: [{s: "date '2026-10-01'", bg: LAV}]}, endOf('b2j') + 0.1 - t('b2j', 'date', 0, -0.1));
    code(t('b2j', 'date', 0, -0.1), endOf('b2j') + 0.1, "date '2026-10-01'", 'tahun-bulan-tanggal', LAV);
    card(t('b2j', 'mau', 0, -0.1), endOf('b2j') + 0.1, 'Bukan 01/10/2026', PEACH, 'atas');
    rest(dEnd + 0.1, 'D6');
  }

  // b2k: angka Jakarta Oktober, urut abjad
  roll(S.b2k - 0.2, 0.9, menuSum((x) => x.cabang === 'Jakarta'), expectedFor('Jakarta', 'where'));
  mark(t('b2k', 'tapi', 0, -0.1), endOf('b2k') + 0.1, 'A2:A6', {color: PURPLE, fill: 'rgba(122,95,211,0.08)', w: 2});
  card(S.b2k + 0.2, t('b2k', 'tapi', 0, -0.1), 'Jakarta · Oktober', MINT_C, 'atas');
  card(t('b2k', 'tapi', 0, -0.05), endOf('b2k') + 0.1, 'Masih urut abjad', PEACH, 'atas');

  // b2l: order by sum(H) desc, label
  {
    const oAt = t('b2l', 'order', 0, -0.1);
    s.at(oAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const oEnd = Math.max(oAt + 1.2, tEnd('b2l', 'desc', 0, 0.1));
    edit(oAt, QW, QO, oEnd - oAt - 0.2, oEnd);
    swap(oEnd, 0.7, expectedFor('Jakarta', 'where'), expectedFor('Jakarta', 'order'));
    card(oAt + 0.05, t('b2l', 'terakhir', 0, -0.1), 'order by … desc = urutin', MINT_C, 'atas');
    code(oAt + 0.05, t('b2l', 'terakhir', 0, -0.1), 'desc ↓ terbesar   asc ↑ terkecil', 'urutan', LAV, 42);
    const lAt = Math.max(t('b2l', 'label', 0, -0.1), oEnd + 0.5);
    mark(t('b2l', 'terakhir', 0, 0), endOf('b2l') + 0.1, 'B1', {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 3});
    s.at(lAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const lEnd = Math.min(endOf('b2l') - 0.1, lAt + 1.5);
    edit(lAt, QO, QL, lEnd - lAt - 0.15, lEnd);
    card(t('b2l', 'terakhir', 0, -0.05), endOf('b2l') + 0.1, 'label = judul kolom', LAV, 'atas');
    rest(oEnd + 0.1, 'D6');
    lottie(lEnd + 0.1, endOf('b2l') + 0.2, 'berhasil', {target: `${A}:B6`, side: 'kanan', size: 100, gap: 30});
  }

  // b2m: Americano vs Matcha, beda 40.000
  mark(t('b2m', 'latte', 0, -0.1), t('b2m', 'perhatiin', 0, -0.1), 'A2:B6', {color: GREEN, w: 2});
  mark(t('b2m', 'perhatiin', 0, -0.1), endOf('b2m') + 0.1, 'A4:B5', {color: '#e8618c', fill: 'rgba(232,97,140,0.08)', w: 3, chip: 'selisih 40.000', chipAt: t('b2m', 'bedanya', 0, -0.1)});
  card(t('b2m', 'bedanya', 0, -0.1), endOf('b2m') + 0.1, 'Beda Rp40.000', '#ffd9c7', 'atas');

  // b2n: urutan klausa tidak boleh ketuker
  {
    code(S.b2n + 0.1, endOf('b2n') + 0.1, 'select · where · group by · order by · label', 'urutan wajib', LAV, 40);
    const xAt = t('b2n', 'ditaro', 0, -0.3);
    s.at(xAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const xEnd = t('b2n', 'rumusnya', 0, 0);
    edit(xAt, QL, FORMULA_TUKAR, 0.5, xEnd, false, true);
    mark(xEnd + 0.05, endOf('b2n') - 0.3, 'A1', {color: '#d93025', fill: 'rgba(217,48,37,0.08)', w: 3});
    card(xEnd, endOf('b2n') - 0.3, 'Ketuker = error', '#ffd9c7', 'atas');
    edit(endOf('b2n') - 0.4, FORMULA_TUKAR, QL, 0.2, endOf('b2n') + 0.05, false, true);
    rest(xEnd + 0.1, 'D6');
  }

  // b2o: dropdown cabang di F1, rumus menyambung ke F1
  {
    const tAt = t('b2o', 'taro', 0, -0.2);
    s.at(tAt - 0.3).cur(`${A}:E1`, 0.25).click(0.03);
    select(tAt, 'E1');
    s.at(tAt);
    ev('sheet.type', {ref: 'E1', text: 'Cabang:', enter: false, typeD: sec(0.4)}, 0.5);
    s.at(tAt + 0.6).cur(`${A}:F1`, 0.25).click(0.03);
    select(tAt + 0.85, 'F1');
    const ddAt = Math.max(tAt + 1.0, t('b2o', 'dropdown', 0, -0.1));
    s.at(ddAt);
    ev('sheet.validate', {range: 'F1', kind: 'list', options: CABANG});
    ev('sheet.set', {ref: 'F1', text: 'Jakarta', flash: true});
    card(ddAt, t('b2o', 'diganti', 0, -0.1), 'Cabang di satu sel', MINT_C, 'atas');
    const gAt = Math.max(t('b2o', 'diganti', 0, -0.1), ddAt + 0.8);
    s.at(gAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
    const gEnd = endOf('b2o') - 0.1;
    edit(gAt, QL, FORMULA_F1, gEnd - gAt - 0.2, gEnd, false, true);
    s.at(gAt + 0.2);
    ev('sheet.fxmark', {marks: [{s: `'"&F1&"'`, bg: BUTTER}]}, endOf('b2p') - gAt);
    card(gAt, endOf('b2o') + 0.1, 'Jakarta → sel F1', BUTTER, 'atas');
    rest(gEnd + 0.1, 'D6');
  }
  // b2p: potongan "&F1&" + ganti pilihan
  {
    code(S.b2p, t('b2p', 'ganti', 0, -0.1), `'"&F1&"'`, 'kutip dua · & · F1 · & · kutip dua', BUTTER, 54);
    const pickAt = t('b2p', 'ganti', 0, -0.2);
    s.at(pickAt).cur(`${A}:F1@r`, 0.3).click(0.04);
    select(pickAt + 0.3, 'F1');
    s.at(pickAt + 0.3);
    ev('sheet.dropdown', {ref: 'F1', to: 'Bandung', options: CABANG, hoverAt: sec(0.45)}, 0.75);
    s.at(pickAt + 0.72).cur(`${A}:ddopt:F1:Bandung`, 0.28).click(0.04);
    const chAt = pickAt + 1.05;
    const jkt = expectedFor('Jakarta', 'label');
    const bdg = expectedFor('Bandung', 'label');
    roll(chAt, 0.7, jkt, bdg);
    swap(chAt, 0.7, jkt, bdg);
    card(chAt, endOf('b2p') + 0.1, 'Pilih Bandung → laporan Bandung', MINT_C, 'atas', 46);
    // kembali ke Jakarta (bos memang nanya Jakarta)
    const backAt = endOf('b2p') - 0.3;
    s.at(backAt);
    ev('sheet.set', {ref: 'F1', text: 'Jakarta'});
    roll(backAt, 0.3, bdg, jkt);
    swap(backAt, 0.3, bdg, jkt);
    rest(chAt + 0.1, 'D7');
  }

  // b2q: kapan pivot, kapan QUERY (latar krem)
  kinbg(S.b2q - 0.15, endOf('b2q') + 0.3);
  kin(S.b2q, t('b2q', 'query', 1, -0.1), ['Pivot = ngulik'], {pivot: '#c8efdc'}, 120, 330);
  kin(t('b2q', 'query', 1, -0.1), endOf('b2q') + 0.25, ['Pivot = ngulik', 'QUERY = laporan tetap'], {pivot: '#c8efdc', query: '#d9d2fa'}, 120, 300);

  // ===================================================================== BAB 3: CONDITIONAL FORMATTING
  chapter(chapterStart('b3a'), 'Conditional Formatting', 'yang penting nyala sendiri', 'peringatan', '#ffe3d4', '#d9693e');
  cutTab(chapterStart('b3a') + 0.5, TARGET);
  select(chapterStart('b3a') + 0.5, 'G2');
  camTable(chapterStart('b3a') + 0.5, 0.01);
  s.at(chapterStart('b3a') + 0.55).curSet(`${A}:G9`);
  // b3a: tab Target
  mark(t('b3a', 'lima', 0, -0.1), endOf('b3a') + 0.1, `A2:E${LAST}`, {color: PURPLE, w: 2});
  const matcha = ROWS.find((r) => r.cabang === 'Jakarta' && r.menu === 'Matcha Latte')!;
  // b3b: omzet = SUMIFS, Matcha Latte Jakarta = angka QUERY
  s.at(t('b3b', 'omzetnya', 0, -0.2)).cur(`${A}:D${matcha.row}`, 0.35).click(0.04);
  select(t('b3b', 'omzetnya', 0, 0.15), `D${matcha.row}`);
  mark(t('b3b', 'matcha', 0, -0.1), endOf('b3b') + 0.1, `D${matcha.row}`, {color: GREEN, fill: 'rgba(120,215,170,0.2)', w: 3, chip: '= QUERY', chipAt: t('b3b', 'sama', 0, -0.1)});
  card(t('b3b', 'sama', 0, -0.1), endOf('b3b') + 0.1, 'Sama dengan angka QUERY', MINT_C, 'atas');
  rest(endOf('b3b') - 0.4, 'G9');
  // b3c: capaian = omzet / target
  s.at(t('b3c', 'capaian', 0, -0.3)).cur(`${A}:E2`, 0.3).click(0.04);
  select(t('b3c', 'capaian', 0, 0), 'E2');
  mark(t('b3c', 'capaian', 0, 0), endOf('b3c') + 0.1, `E2:E${LAST}`, {color: PURPLE, fill: 'rgba(122,95,211,0.06)', w: 2});
  card(t('b3c', 'masalahnya', 0, -0.1), endOf('b3c') + 0.1, 'Hitam semua', LAV, 'atas');
  rest(t('b3c', 'masalahnya', 0, 0), 'G9');
  // b3d: dicek satu-satu pakai jari
  {
    const from = t('b3d', 'dicek', 0, 0);
    const to = t('b3d', 'tapi', 0, -0.1);
    const each = (to - from) / ROWS.length;
    s.at(from - 0.3).cur(`${A}:E2`, 0.25);
    ROWS.forEach((r, i) => {
      const at = from + i * each;
      mark(at, at + each + 0.1, `A${r.row}:E${r.row}`, {color: PURPLE, fill: 'rgba(122,95,211,0.10)', w: 2});
      s.at(at).cur(`${A}:E${r.row}`, each * 0.8);
    });
    rest(to + 0.05, 'G9');
    card(t('b3d', 'tapi', 0, -0.05), endOf('b3d') + 0.1, 'Bos maunya lihat warna', PEACH, 'atas');
  }
  // b3e: aturan, bukan cat (latar krem)
  kinbg(S.b3e - 0.15, endOf('b3e') + 0.3);
  kin(S.b3e, t('b3e', 'nulis', 0, -0.1), ['Conditional formatting', {t: '= aturan warna', s: 96}], {aturan: '#ffd3bf'}, 104, 330);
  kin(t('b3e', 'nulis', 0, -0.1), endOf('b3e') + 0.25, ['Bukan ngewarnain sel,', 'tapi nulis aturan'], {aturan: '#ffd3bf'}, 104, 330);

  // b3f: blok E2:E16, Format > Conditional formatting, Less than 100%, koral
  {
    camTable(S.b3f - 0.2, 0.01);
    drag(t('b3f', 'blok', 0, 0.05), 'E2', `E${LAST}`, Math.min(0.9, t('b3f', 'klik', 0, -0.2) - t('b3f', 'blok', 0, 0.05)));
    const mAt = t('b3f', 'klik', 0, -0.1);
    const itemAt = pickMenu(mAt, 'Format', 'Conditional formatting');
    s.at(itemAt);
    // panel aturan r1 terbuka sampai Add another rule (b3p)
    const addAt = t('b3p', 'tambah', 0, 0.05);
    ev('sheet.cfpanel', {id: 'r1', noOut: true}, addAt - itemAt);
    camPanel(itemAt);
    s.at(t('b3f', 'range', 0, -0.2)).cur(`${A}:cfrange`, 0.3);
    s.at(t('b3f', 'aturannya', 0, -0.2)).cur(`${A}:cfcond`, 0.3);
    s.at(t('b3f', 'warnanya', 0, -0.2)).cur(`${A}:cffill`, 0.3);
    const pilihAt = t('b3f', 'pilih', 0, -0.15);
    const dropEnd = tEnd('b3f', 'than', 0, 0.05);
    s.at(pilihAt - 0.3).cur(`${A}:cfcond`, 0.28).click(0);
    s.at(pilihAt);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Less than', hoverAt: sec(dropEnd - pilihAt - 0.3)}, dropEnd - pilihAt);
    s.at(dropEnd - 0.32).cur(`${A}:cfitem:Less than`, 0.25).click(0);
    const valAt = t('b3f', 'seratus', 0, -0.1);
    s.at(valAt - 0.3).cur(`${A}:cfvalue`, 0.25).click(0);
    s.at(valAt);
    ev('sheet.cf', {id: 'r1', field: 'value', text: '100%', typeD: sec(tEnd('b3f', 'persen') - valAt - 0.05)}, tEnd('b3f', 'persen', 0, 0.05) - valAt);
    const warnaAt = t('b3f', 'warna', 0, -0.15);
    const merahEnd = tEnd('b3f', 'lembut', 0, 0.1);
    s.at(warnaAt - 0.3).cur(`${A}:cffill`, 0.28).click(0);
    s.at(warnaAt);
    ev('sheet.cfpalette', {id: 'r1', pick: CORAL, hoverAt: sec(merahEnd - warnaAt - 0.3)}, merahEnd - warnaAt);
    s.at(merahEnd - 0.34).cur(`${A}:cfsw:${CORAL}`, 0.26).click(0);
    card(t('b3f', 'pilih', 0, -0.1), endOf('b3f') + 0.1, 'Less than 100% → merah lembut', PEACH, 'atas', 46);
  }
  // b3g: 8 sel menyala
  camTable(S.b3g - 0.2);
  select(S.b3g - 0.2, 'G2');
  rest(S.b3g - 0.15, 'G9');
  card(S.b3g, endOf('b3g') + 0.1, `${belum().length} belum tembus`, '#ffd9c7', 'atas');
  // b3h: satu baris penuh
  for (const r of belum().map((x) => x.row)) mark(t('b3h', 'satu', 0, -0.2), endOf('b3h') + 0.1, `A${r}:E${r}`, {from: `E${r}`, move: 0.7, color: CORAL_LINE, w: 2.5});
  card(t('b3h', 'satu', 0, -0.1), endOf('b3h') + 0.1, 'Satu baris penuh', PEACH, 'atas');
  // b3i: custom formula (kartu rumus di bawah)
  cam(S.b3i - 0.1, TBL, 0.45, 'mid', {zmaxL: 1.5});
  card(t('b3i', 'custom', 0, -0.1), endOf('b3i') + 0.1, 'Custom formula', LAV, 'atas');
  code(t('b3i', 'rumusnya', 0, -0.1), endOf('b3i') + 0.1, '=E2<100%', 'ditulis buat sel kiri atas (A2)', LAV, 58);
  mark(t('b3i', 'rumusnya', 0, -0.1), endOf('b3i') + 0.1, 'A2', {color: PURPLE, fill: 'rgba(122,95,211,0.12)', w: 3});
  mark(t('b3i', 'geser', 0, -0.1), endOf('b3i') + 0.1, 'A2:E4', {color: PURPLE, w: 2});

  // b3j: blok seluruh tabel, custom formula tanpa $ -> merah semua
  {
    const blokAt = t('b3j', 'blok', 0, 0.05);
    const rAt = t('b3j', 'rumusnya', 0, -0.2);
    camTable(blokAt - 0.3, 0.3);
    drag(blokAt, 'A2', `E${LAST}`, Math.min(0.9, rAt - blokAt - 0.5));
    s.at(rAt - 0.35);
    ev('sheet.cf', {id: 'r1', field: 'range', text: `A2:E${LAST}`}, 0.05);
    camPanel(rAt - 0.35, 0.3);
    s.at(rAt - 0.3).cur(`${A}:cfcond`, 0.2).click(0);
    s.at(rAt - 0.1);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: sec(0.25)}, 0.4);
    s.at(rAt + 0.05).cur(`${A}:cfitem:Custom formula is`, 0.2).click(0);
    const vAt = rAt + 0.4;
    const lhoAt = t('b3j', 'lho', 0, -0.05);
    s.at(vAt - 0.1).cur(`${A}:cfvalue`, 0.1).click(0);
    s.at(vAt);
    ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_LUPA, typeD: sec(Math.max(0.3, tEnd('b3j', 'persen') - vAt - 0.3))}, tEnd('b3j', 'persen', 0, 0.05) - vAt);
    camTable(tEnd('b3j', 'persen', 0, 0.05));
    select(tEnd('b3j', 'persen', 0, 0.05), 'G2');
    rest(tEnd('b3j', 'persen', 0, 0.1), 'G9');
    card(lhoAt, M.M3.t, 'Lho?', '#ffd9c7', 'atas');
  }
  meme('b3j');

  // b3k: rumus ikut geser: kolom B ngecek F, C ngecek G (kosong)
  {
    cam(S.b3k - 0.1, `${A}:A1:G${LAST}`, 0.01, 'mid', {zmaxL: 1.5, whoosh: false});
    rest(S.b3k, 'H9');
    code(S.b3k, t('b3k', 'b', 0, -0.1), '=E2<100%', 'sel A2 ngecek', LAV, 58);
    code(t('b3k', 'b', 0, -0.1), t('b3k', 'c', 0, -0.1), '=F2<100%', 'sel B2 ngecek', LAV, 58);
    code(t('b3k', 'c', 0, -0.1), endOf('b3k') + 0.1, '=G2<100%', 'sel C2 ngecek', LAV, 58);
    mark(t('b3k', 'a', 0, -0.1), t('b3k', 'b', 0, -0.1), 'A2', {color: PURPLE, fill: 'rgba(122,95,211,0.12)', w: 3});
    mark(t('b3k', 'b', 0, -0.1), endOf('b3k') + 0.1, 'B2', {color: PURPLE, fill: 'rgba(122,95,211,0.12)', w: 3});
    mark(t('b3k', 'b', 0, 0.3), endOf('b3k') + 0.1, `F2:F${LAST}`, {color: PURPLE, fill: 'rgba(228,221,251,0.85)', w: 2.5});
    mark(t('b3k', 'c', 0, 0.2), endOf('b3k') + 0.1, `G2:G${LAST}`, {color: PURPLE, fill: 'rgba(228,221,251,0.85)', w: 2.5});
    card(t('b3k', 'kosong', 0, -0.1), endOf('b3k') + 0.1, 'Kosong = 0 → merah', PEACH, 'atas');
  }
  // b3l: kunci kolom pakai $
  {
    const kAt = t('b3l', 'tambahin', 0, -0.2);
    camPanel(kAt - 0.1, 0.4);
    const dAt = t('b3l', 'dolar', 0, -0.05);
    const dEnd = tEnd('b3l', 'e', 0, 0.1);
    s.at(dAt - 0.35).cur(`${A}:cfvalue`, 0.3).click(0);
    s.at(dAt);
    ev('sheet.cf', {id: 'r1', field: 'value', text: RULE_MERAH, typeD: sec(0.25)}, Math.max(0.4, dEnd - dAt));
    card(t('b3l', 'dolar', 1, -0.1), endOf('b3l') + 0.1, '$ di depan huruf = kunci kolom', BUTTER, 'atas', 46);
    const bAt = t('b3l', 'barisnya', 0, -0.2);
    cam(bAt, TBL, 0.45, 'mid', {zmaxL: 1.5});
    rest(bAt + 0.05, 'G9');
    code(bAt, endOf('b3l') + 0.1, 'baris 2 → $E2   baris 3 → $E3', 'baris tetap jalan', BUTTER, 46);
  }
  // b3m: dolar dua -> ngga ada yang merah
  {
    const xAt = t('b3m', 'kalo', 0, -0.1);
    camPanel(xAt - 0.2, 0.35);
    s.at(xAt - 0.15).cur(`${A}:cfvalue`, 0.15).click(0);
    s.at(xAt);
    ev('sheet.cf', {id: 'r1', field: 'value', from: RULE_MERAH, text: RULE_DOBEL, typeD: sec(0.3)}, 0.6);
    const sAt = t('b3m', 'semua', 0, -0.2);
    cam(sAt, TBL, 0.45, 'atas', {zmaxL: 1.5});
    rest(sAt + 0.05, 'G9');
    card(sAt + 0.1, endOf('b3m') + 0.1, '$E$2 = semua ngecek E2', BUTTER, 'atas', 46);
    mark(t('b3m', 'baris', 1, -0.1), endOf('b3m') + 0.1, 'E2', {color: GREEN, fill: 'rgba(120,215,170,0.2)', w: 3, chip: '100,2%', chipAt: t('b3m', 'baris', 1, 0)});
  }
  // b3n: yang bener, satu dolar
  {
    const bAt = S.b3n - 0.1;
    camPanel(bAt, 0.35);
    s.at(bAt + 0.05).cur(`${A}:cfvalue`, 0.2).click(0);
    s.at(bAt + 0.3);
    ev('sheet.cf', {id: 'r1', field: 'value', from: RULE_DOBEL, text: RULE_MERAH, typeD: sec(0.2)}, 0.4);
    camTable(t('b3n', 'delapan', 0, -0.3));
    rest(t('b3n', 'delapan', 0, -0.25), 'G9');
    card(S.b3n + 0.1, endOf('b3n') + 0.1, '=$E2<100% · 8 baris', MINT_C, 'atas');
  }
  // b3o: kesalahan umum: rumus nunjuk E1 (warna geser satu baris), lalu kembali
  {
    const eAt = t('b3o', 'rumusnya', 0, -0.2);
    camPanel(eAt - 0.3, 0.35);
    s.at(eAt - 0.2).cur(`${A}:cfvalue`, 0.2).click(0);
    s.at(eAt);
    ev('sheet.cf', {id: 'r1', field: 'value', from: RULE_MERAH, text: RULE_E1, typeD: sec(0.25)}, 0.5);
    const sAt = t('b3o', 'semua', 0, -0.2);
    camTable(sAt);
    rest(sAt + 0.05, 'G9');
    card(S.b3o + 0.1, endOf('b3o') - 0.3, 'Rumus = baris pertama range', BUTTER, 'atas', 46);
    const back = endOf('b3o') - 0.2;
    s.at(back);
    ev('sheet.cf', {id: 'r1', field: 'value', from: RULE_E1, text: RULE_MERAH, typeD: sec(0.1)}, 0.2);
  }
  // b3p: aturan kedua hijau
  {
    const addAt = t('b3p', 'tambah', 0, 0.05);
    camPanel(addAt - 0.4, 0.35);
    s.at(addAt - 0.35).cur(`${A}:cfadd`, 0.25).click(0);
    s.at(addAt - 0.05);
    ev('sheet.cfpress', {btn: 'add'}, 0.25);
    const doneAt = tEnd('b3p', 'hijau', 0, 0.35);
    s.at(addAt);
    ev('sheet.cfpanel', {id: 'r2', noIn: true}, doneAt + 0.3 - addAt);
    const c2At = addAt + 0.3;
    const c2End = Math.max(c2At + 0.45, t('b3p', 'lebih', 0, -0.1));
    s.at(c2At - 0.25).cur(`${A}:cfcond`, 0.22).click(0);
    s.at(c2At);
    ev('sheet.cfdrop', {id: 'r2', pick: 'Custom formula is', value: '', hoverAt: sec(c2End - c2At - 0.25)}, c2End - c2At);
    s.at(c2End - 0.27).cur(`${A}:cfitem:Custom formula is`, 0.22).click(0);
    const v2At = c2End + 0.05;
    s.at(v2At - 0.05).cur(`${A}:cfvalue`, 0.04).click(0);
    s.at(v2At);
    const v2End = Math.max(v2At + 0.5, tEnd('b3p', 'persen', 0, 0.05));
    ev('sheet.cf', {id: 'r2', field: 'value', from: '', text: RULE_HIJAU, typeD: sec(v2End - v2At - 0.1)}, v2End - v2At);
    const w2At = Math.max(v2End + 0.1, t('b3p', 'hijau', 0, -0.4));
    const w2End = Math.max(w2At + 0.5, doneAt - 0.35);
    s.at(w2At - 0.25).cur(`${A}:cffill`, 0.22).click(0);
    s.at(w2At);
    ev('sheet.cfpalette', {id: 'r2', pick: MINT, hoverAt: sec(w2End - w2At - 0.28)}, w2End - w2At);
    s.at(w2End - 0.3).cur(`${A}:cfsw:${MINT}`, 0.24).click(0);
    s.at(doneAt - 0.25).cur(`${A}:cfdone`, 0.2).click(0);
    s.at(doneAt);
    ev('sheet.cfpress', {btn: 'done'}, 0.2);
    camTable(doneAt + 0.2);
    rest(doneAt + 0.25, 'G9');
    card(t('b3p', 'kalo', 0, -0.1), t('b3p', 'aman', 0, -0.25), 'Aturan teratas yang menang', LAV, 'atas');
    card(t('b3p', 'aman', 0, -0.2), endOf('b3p') + 0.1, `${belum().length} merah · ${ROWS.length - belum().length} hijau`, MINT_C, 'atas');
  }
  // b3q: color scale di pivot -> Jakarta Feb paling pucat
  {
    const tabAt = goTab(t('b3q', 'balik', 0, -0.2), PIVOT, 'G9');
    cam(tabAt + 0.05, PV_TABLE, 0.45, 'atas', {zmaxL: 1.5});
    const bAt = Math.max(tabAt + 0.6, t('b3q', 'blok', 0, 0.05));
    const lastBody = PV_BODY.split(':')[1];
    drag(bAt, PV_BODY.split(':')[0], lastBody, 0.7);
    const mAt = Math.max(bAt + 0.8, t('b3q', 'pilih', 0, -0.6));
    const itemAt = pickMenu(mAt, 'Format', 'Conditional formatting');
    s.at(itemAt);
    const doneAt = Math.max(itemAt + 1.6, t('b3q', 'bukan', 0, 0.1));
    ev('sheet.cfpanel', {id: 'r3'}, doneAt + 0.35 - itemAt);
    camPanel(itemAt);
    const csAt = Math.max(itemAt + 0.5, t('b3q', 'scale', 0, -0.1));
    s.at(csAt - 0.35).cur(`${A}:cftab:Color scale`, 0.3).click(0.04);
    s.at(csAt);
    ev('sheet.cfscale', {id: 'r3', bg: '#8fd3b6'}, 0.3);
    s.at(doneAt - 0.3).cur(`${A}:cfdone`, 0.25).click(0);
    s.at(doneAt);
    ev('sheet.cfpress', {btn: 'done'}, 0.2);
    cam(doneAt + 0.25, PV_TABLE, 0.5, 'atas', {zmaxL: 1.5});
    select(doneAt + 0.25, 'G2');
    rest(doneAt + 0.3, 'G9');
    card(t('b3q', 'bukan', 0, -0.1), t('b3q', 'jakarta', 0, -0.1), 'Makin kecil, makin pucat', MINT_C, 'atas');
    mark(t('b3q', 'jakarta', 0, -0.2), endOf('b3q') + 0.1, JKT_FEB, {color: '#e8618c', w: 3});
    card(t('b3q', 'jakarta', 0, -0.1), endOf('b3q') + 0.1, 'Jakarta · Feb lagi', '#ffd9c7', 'atas');
  }

  // ===================================================================== JAWABAN: Sabtu sore -> Senin
  {
    s.at(S.j1 - 0.5).ev('clock', {text: 'Sab 17.30'});
    s.at(S.j1 - 0.5).sfx('whoosh', 0.35);
    const toData = goTab(S.j1 - 0.45, DATA, 'J8');
    s.at(toData);
    ev('sheet.scroll', {top: (LAST_PAGI - 12) * 25}, 0.01);
    ev('sheet.select', {a: `A${LAST_PAGI + 1}`});
    const view = worldRect(DATA, 'A1:H14');
    cam(toData + 0.02, view, 0.35, 'atas', {zmaxL: 1.5});
    rest(toData + 0.05, 'J8');
    const pasteAt = t('j1', 'admin', 0, 0);
    s.at(pasteAt);
    ev('sheet.paste', {tab: DATA, set: 'sore'}, 0.9);
    ev('sheet.scroll', {top: (LAST_SORE - 13) * 25}, 0.9);
    s.at(pasteAt + 0.92);
    ev('sheet.table', {range: `A1:H${LAST_SORE}`, name: TABLE, silent: true});
    card(t('j1', 'lima', 0, -0.1), endOf('j1') + 0.1, '+15 baris (31 Okt)', MINT_C, 'atas');
  }
  // j2: QUERY: angka naik, Matcha nyalip
  {
    const tabAt = goTab(S.j2 - 0.2, LAPORAN, 'D8');
    cam(tabAt + 0.05, LAP_VIEW, 0.45, 'atas', {zmaxL: 1.7});
    const ch = tabAt + 0.5;
    const pagi = expectedFor('Jakarta', 'label');
    const sore = expectedFor('Jakarta', 'label', true);
    roll(ch, 1.1, pagi, sore);
    const swAt = Math.max(ch + 0.3, t('j2', 'matcha', 1, -0.6));
    swap(swAt, 0.9, pagi, sore);
    const nyalip = t('j2', 'nyalip', 0, -0.1);
    mark(swAt, M.M4.t, 'A4:B4', {from: 'A5:B5', move: 0.9, color: GREEN, fill: 'rgba(120,215,170,0.22)', w: 3, chip: '▲ nyalip', chipAt: nyalip});
    mark(swAt, M.M4.t, 'A5:B5', {from: 'A4:B4', move: 0.9, color: '#e8618c', w: 2, chip: '▼', chipAt: nyalip + 0.15});
    card(t('j2', 'inget', 0, -0.1), M.M4.t, 'Matcha Latte nyalip!', MINT_C, 'atas');
  }
  meme('j2');
  // j3: karena A:H
  select(S.j3 - 0.2, 'A1');
  s.at(S.j3 - 0.1);
  ev('sheet.fxmark', {marks: [{s: 'Data!A:H', bg: BUTTER}]}, endOf('j3') + 0.1 - (S.j3 - 0.1));
  s.at(S.j3).cur(`${A}:formulatext`, 0.35);
  card(t('j3', 'karena', 0, -0.1), endOf('j3') + 0.1, 'Kolom utuh A:H', BUTTER, 'atas');
  // j4: Target: Matcha Latte Jakarta jadi hijau
  {
    const g = BERGANTI[0];
    const tabAt = goTab(S.j4 - 0.2, TARGET, 'G9');
    camTable(tabAt + 0.05, 0.4);
    const rollAt = tabAt + 0.5;
    const rollD = Math.max(1.0, t('j4', 'capaiannya', 0, 0.3) - rollAt);
    const from: Record<string, number> = {};
    for (const r of ROWS) {
      from[`D${r.row}`] = omzet(r);
      from[`E${r.row}`] = capaian(r);
    }
    s.at(rollAt);
    ev('sheet.roll', {tab: TARGET, from}, rollD);
    s.at(S.j1);
    ev('sheet.cfhold', {tab: TARGET, range: `A${g.row}:E${g.row}`, color: CORAL, until: sec(t('j4', 'barisnya', 0, -0.1)), fade: sec(0.4)});
    mark(t('j4', 'omzet', 0, -0.1), endOf('j4') + 0.1, `A${g.row}:E${g.row}`, {color: GREEN, w: 3});
    card(t('j4', 'capaiannya', 0, -0.1), endOf('j4') + 0.1, `${pct1(capaian(g))} → ${pct1(capaian(g, true))}`, MINT_C, 'atas');
  }
  // j5: Pivot: baris Oktober ikut naik, warna gradasi menyesuaikan
  {
    const tabAt = goTab(S.j5 - 0.2, PIVOT, 'G9');
    cam(tabAt + 0.05, PV_TABLE, 0.45, 'atas', {zmaxL: 1.5});
    const chAt = Math.max(tabAt + 0.5, t('j5', 'oktober', 0, -0.3));
    const before = pivotOf('filter');
    const oi = OKT_ROW - PV_FIRST;
    const from: Record<string, number> = {};
    ['B', 'C', 'D'].forEach((c, j) => (from[`${c}${OKT_ROW}`] = before.cells[oi][j]));
    from[`E${OKT_ROW}`] = before.rowTot[oi];
    const gt = pivotGrandRow('filter');
    ['B', 'C', 'D'].forEach((c, j) => (from[`${c}${gt}`] = before.colTot[j]));
    from[`E${gt}`] = before.grand;
    s.at(chAt);
    ev('sheet.clear', {tab: PIVOT, range: 'A1:N400'});
    ev('sheet.paste', {tab: PIVOT, set: 'sore'}, 0.01);
    ev('sheet.roll', {tab: PIVOT, from}, 1.0);
    select(chAt + 0.05, 'A1');
    mark(chAt, endOf('j5') + 0.1, `A${OKT_ROW}:E${OKT_ROW}`, {color: GREEN, w: 3, chip: '▲', chipAt: chAt + 0.5});
    card(t('j5', 'tiga', 0, -0.1), endOf('j5') + 0.1, 'Tiga laporan, satu data', LAV, 'atas');
  }
  // j6: Senin, bos membaca file yang sama
  s.at(S.j6 - 0.3).ev('clock', {text: 'Sen 08.55'});
  illus(S.j6 - 0.2, endOf('j6') + 0.25, 'ilus-bos', {who: 'Bos', bubble: 'Oke, yang merah\ndikejar.', tint: 'mint'});

  // ===================================================================== BADGE SESI (kiri atas)
  const sesi: [Key, Key | null, string, string, string, string][] = [
    ['b1a', 'b2a', 'Pivot Table', 'table', '#d6f2e6', '#2f9a6e'],
    ['b2a', 'b3a', 'QUERY', 'search', '#e7e0fb', PURPLE],
    ['b3a', 'j1', 'Conditional Formatting', 'paint', '#ffe3d4', '#d9693e'],
    ['j1', 'r1', 'Hasilnya', 'check', '#fff3c4', '#b08800'],
    ['r1', null, 'Rangkuman', 'list', '#e7e0fb', PURPLE],
  ];
  for (const [a, b, title, icon, tint, accent] of sesi) {
    const from = a === 'r1' ? S.r1 - 0.2 : a === 'j1' ? S.j1 - 0.5 : chapterStart(a) + CH - 0.35;
    const to = b ? (b === 'r1' ? S.r1 - 0.3 : b === 'j1' ? S.j1 - 0.55 : chapterStart(b) + 0.4) : S.cta - 0.1;
    badge(from, to, title, icon, tint, accent);
  }

  // ===================================================================== RANGKUMAN & CTA
  const rBg = S.r1 - 0.3;
  const rEnd = endOf('r3') + 0.3;
  kinbg(rBg, END + HOLD);
  s.at(rBg).sfx('whoosh', 0.4);
  s.at(S.r1).ev(
    'roadmap',
    {
      ...ROAD,
      top: 250,
      items: [
        {label: 'Pivot Table', icon: 'table', at: sec(t('r1', 'pivot', 0, -0.25)), tint: tints[0]},
        {label: 'QUERY', icon: 'search', at: sec(t('r2', 'query', 0, -0.2)), tint: tints[1]},
        {label: 'Conditional Formatting', icon: 'colors', at: sec(t('r3', 'conditional', 0, -0.25)), tint: tints[2]},
      ],
    },
    rEnd - S.r1,
  );
  card(t('r1', 'pivot', 0, -0.1), endOf('r1') + 0.1, 'ke bawah · ke samping · dihitung', MINT_C, 'bawah', 46);
  card(t('r2', 'query', 0, -0.1), t('r2', 'dan', 0, -0.1), 'pilih · saring · kelompokin · urutin · judul', LAV, 'bawah', 44);
  card(t('r2', 'dan', 0, -0.1), endOf('r2') + 0.1, 'Ambil kolom utuh: Data!A:H', BUTTER, 'bawah', 46);
  card(t('r3', 'conditional', 0, -0.1), rEnd, 'Custom formula: =$E2<100%', PEACH, 'bawah', 46);
  // CTA: jalur kerja -> Subscribe
  const jobAt = t('cta', 'next', 0, -0.1);
  const askAt = t('cta', 'kamu', 0, -0.15);
  kin(jobAt, askAt, ['HR · Keuangan · Sales', 'Gudang · Guru · Data analyst'], {hr: '#c8efdc', keuangan: '#ffe9a8', sales: '#ffd3bf', gudang: '#d9d2fa', guru: '#c8efdc', analyst: '#ffe9a8'}, 96, 320);
  s.at(askAt).cap('Kamu kerja di bagian apa?', END + HOLD - askAt, {style: 'hero', tone: 'light', sub: 'Tulis di komen · Subscribe', size: 104, top: 330});
  s.at(t('cta', 'subscribe', 0, 0)).sfx('chime', 0.4);
  lottie(t('cta', 'subscribe', 0, -0.2), END + HOLD, 'lonceng', {x: 960, y: 760, size: 220, loop: true});

  // subtitle per kata (≤ 6 kata per baris, angka sebagai digit)
  for (const k of KEYS) {
    for (const c of chunkWords(subWords(words(k)), 6)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'laporan',
    name: 'Dari Data ke Laporan (Pivot, QUERY, Conditional Formatting)',
    clock: 'Sab 08.10',
    locale: 'id',
    apps,
    windows,
    tail: HOLD,
    hideDock: true,
    formats: ['16x9'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/laporan/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const laporan = buildLaporan();

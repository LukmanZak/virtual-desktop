// Long 4 (YouTube, landscape saja): "Stok Gudang Otomatis di Google Sheets" (naskah/long-4-stok-gudang-otomatis.md).
// Satu file Sheets (tab Master, Kategori, Transaksi, Stok, Belanja): master tanpa kode kembar -> catat masuk/keluar -> stok
// otomatis (SUMIFS) -> stok minus dilacak -> kapan beli lagi (pemakaian harian, lead time, titik pesan, FILTER+SORT).
// Data KHUSUS episode ini (data.ts, atas izin user). Waktu adegan dari suara Achird (vo.json); visual disinkronkan ke kata
// yang diucapkan (t() ±0,5 dtk). Hook menayangkan file jadi; sesudahnya file dikembalikan ke keadaan awal di balik kartu bab.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {CARD_SIZE_L, CARD_TOP_L, ZONE_L, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  ANGKA,
  BARU,
  BELANJA,
  BELANJA_SORE,
  BELI,
  DUP,
  GELAS,
  KODE_NGAWUR,
  KODE_TUTUP_BARU,
  LAST_B,
  LAST_M,
  F_BARU,
  F_BELANJA,
  F_CARI,
  F_CEK,
  F_DUP,
  F_HARI,
  F_KE,
  F_KELUAR,
  F_MASUK,
  F_PAKAI,
  F_SISA,
  F_STATUS,
  F_STOK,
  F_TITIK,
  LAST_T,
  ROW_BANDUNG,
  ROW_BARU,
  ROW_GELAS,
  ROW_NGAWUR,
  ROW_SALAH,
  ROW_SORE,
  ROW_TUTUP,
  RULE_CF,
  RULE_DV,
  RULE_MINUS,
  RULE_TRANS_KODE,
  SORE,
  T,
  TODAY,
  TRANSAKSI,
  TUTUP,
  TUTUP_ROWS,
  BANDUNG,
  belanjaCells,
  kategoriCells,
  kodeAwal,
  kodeFix,
  leadPaste,
  masterAkhir,
  stokAwal,
  stokCells,
  stokRow,
  transCells,
  trxRowCells,
} from './data';

const A = 'sh';
const LAV = '#e4ddfb';
const BUTTER = '#fff4c2';
const PEACH = '#ffe3d4';
const MINT_C = '#d6f2e6';
const SKY = '#d7ecff';
const CORAL_LINE = '#f29b7b';
const GREEN = '#1e9e6a';
const PURPLE = '#7a5fd3';
const CORAL = '#ffd6cc';
const MINT = '#d6f2e6';
const PEACH_CHIP = '#ffd9c7';
const BUTTER_CHIP = '#ffe9a8';

// ---------- nilai di layar: dihitung mesin rumus (data.ts) ----------
const R_G = stokRow(GELAS.kode);
const R_T = stokRow(TUTUP.kode);
if (ANGKA.gelasAwal !== 182 || ANGKA.gelasBandung !== 162 || ANGKA.tutupMinus !== -64 || ANGKA.tutup !== 36 || ANGKA.gelas !== 62) throw new Error(`angka stok tidak sesuai naskah: ${JSON.stringify(ANGKA)}`);
if (ANGKA.gelasTitik !== 84 || ANGKA.tutupTitik !== 58 || ANGKA.hari !== 15 || ANGKA.hariSore !== 16) throw new Error(`angka beli lagi tidak sesuai naskah: ${JSON.stringify(ANGKA)}`);
if (DUP.sebelum !== 10 || DUP.sesudah !== 0) throw new Error(`duplikat ${DUP.sebelum} -> ${DUP.sesudah}, naskah: 10 -> 0`);
const dec = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

// ---------- Google Sheets ----------
const HEAD = {bold: true, bg: LAV} as const;
const masterTab: SheetTab = {
  name: T.master,
  base: masterAkhir(),
  styles: [
    {range: 'A1:G1', style: {bold: true}},
    {range: 'E2:F100', style: {align: 'center'}},
    {range: 'I1', style: HEAD},
    {range: 'I2', style: {bg: '#fff4c2'}},
    {range: 'I3', style: {bold: true}},
    {range: 'I5', style: HEAD},
    {range: 'I6', style: {bold: true, size: 15, align: 'center'}},
  ],
  cols: [84, 232, 132, 66, 62, 54, 92, 26, 176],
  defColW: 80,
};
const katTab: SheetTab = {name: T.kat, base: kategoriCells(true), styles: [{range: 'A1:D1', style: {bold: true}}], cols: [90, 150, 130, 140], defColW: 80, pastes: {lead: leadPaste()}};
const transTab: SheetTab = {
  name: T.trans,
  base: transCells({bandung: true, betul: true}),
  styles: [
    {range: 'A1:F1', style: {bold: true}},
    {range: 'A2:A500', style: {fmt: 'date', color: '#5f6368'}},
    {range: 'E2:E500', style: {align: 'right'}},
  ],
  cols: [96, 76, 190, 76, 56, 270],
  defColW: 80,
};
const STOK_STYLES = [
  {range: 'A1:I1', style: HEAD},
  {range: 'E2:E500', style: {bold: true}},
  {range: 'F2:F500', style: {fmt: 'dec1' as const}},
  {range: 'G2:G500', style: {fmt: 'dec1' as const}},
  {range: 'I2:I500', style: {align: 'center' as const}},
  {range: 'K1', style: HEAD},
  {range: 'L1', style: {bold: true, size: 15, align: 'center' as const}},
];
const stokTab: SheetTab = {name: T.stok, base: stokCells({beli: true}), styles: STOK_STYLES, cols: [76, 196, 64, 64, 60, 90, 84, 96, 104, 24, 130, 64], defColW: 80};
const belanjaTab: SheetTab = {name: T.belanja, base: belanjaCells(), styles: STOK_STYLES.slice(0, 5), cols: [76, 196, 64, 64, 60, 90, 84, 96, 104], defColW: 80};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Stok Gudang - Kopi Senja',
  tabs: [T.master, T.kat, T.trans, T.stok, T.belanja],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [masterTab, katTab, transTab, stokTab, belanjaTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  menuItems: {
    Edit: [{label: 'Undo'}, {label: 'Redo'}, {label: 'Cut'}, {label: 'Copy'}, {label: 'Paste'}, {label: 'Paste special', sub: true, children: ['Values only', 'Formulas only', 'Formatting only']}],
    Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Merge cells'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Alternating colors'}],
    Data: [{label: 'Sort sheet'}, {label: 'Sort range'}, {label: 'Create a filter'}, {label: 'Data validation'}, {label: 'Data cleanup'}, {label: 'Split text to columns'}],
  },
  extItems: [],
  dates: {today: TODAY},
};
const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
// jendela setinggi 944: bilah tab sheet (klik tab) di atas pita subtitle
const RECT = {x: 60, y: 40, w: 1800, h: 944};
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: RECT,
    tabs: [{app: A, title: 'Stok Gudang - Google Sheets', url: 'docs.google.com/spreadsheets/d/1StOkGuDaNg…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara ----------
export const KEYS = [
  'h1', 'h2',
  'b1a', 'b1b', 'b1c', 'b1d', 'b1e', 'b1f', 'b1g', 'b1h', 'b1i',
  'b2a', 'b2b', 'b2c', 'b2d', 'b2e', 'b2f', 'b2g', 'b2h', 'b2i',
  'b3a', 'b3b', 'b3c', 'b3d', 'b3e', 'b3f',
  'b4a', 'b4b', 'b4c', 'b4d', 'b4e', 'b4f', 'b4g', 'b4h',
  'c1', 'c2', 'c3',
  'r1', 'r2',
] as const;
type Key = (typeof KEYS)[number];
type VoInfo = {dur: number; seg: [number, number][]};
const info = (k: Key) => (vo as unknown as Record<string, VoInfo>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** kartu bab (±2,6 dtk, tanpa narasi) sebelum adegan ini */
const CH = 2.6;
const PRE: Partial<Record<Key, number>> = {b1a: CH + 0.2, b2a: CH + 0.2, b3a: CH + 0.2, b4a: CH + 0.2, c1: CH + 0.2, r1: 0.4};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {
  h1: 0.9, h2: 0.5,
  b1a: 0.8, b1b: 1.2, b1c: 2.0, b1d: 6.5, b1e: 9.5, b1f: 4.0, b1g: 3.0, b1h: 1.0, b1i: 1.0,
  b2a: 0.8, b2b: 1.0, b2c: 2.4, b2d: 2.0, b2e: 6.0, b2f: 1.0, b2g: 1.8, b2h: 3.6, b2i: 1.2,
  b3a: 6.0, b3b: 1.0, b3c: 7.0, b3d: 4.5, b3e: 1.2, b3f: 0.8,
  b4a: 1.2, b4b: 2.6, b4c: 2.0, b4d: 2.0, b4e: 3.0, b4f: 3.0, b4g: 3.0, b4h: 1.0,
  c1: 4.0, c2: 1.5, c3: 2.5, r1: 1.4, r2: 1.2,
};
const LEAD = 0.3;
const GAP = 0.35;
export const S = {} as Record<Key, number>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
    cursor += PRE[k] ?? 0;
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0) + GAP;
  }
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('r2');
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
  [['seratus', 'delapan', 'puluh', 'dua'], '182'],
  [['seratus', 'enam', 'puluh', 'dua'], '162'],
  [['seratus', 'lima', 'puluh', 'delapan'], '158'],
  [['seratus', 'dua', 'puluh', 'empat'], '124'],
  [['seratus', 'tujuh', 'puluh'], '170'],
  [['tiga', 'ratus', 'empat', 'puluh'], '340'],
  [['delapan', 'puluh', 'empat'], '84'],
  [['lima', 'puluh', 'tujuh'], '57'],
  [['lima', 'puluh', 'enam'], '56'],
  [['sebelas', 'koma', 'sembilan'], '11,9'],
  [['lima', 'koma', 'dua'], '5,2'],
  [['empat', 'koma', 'empat'], '4,4'],
  [['enam', 'puluh', 'empat'], '64'],
  [['tiga', 'puluh', 'enam'], '36'],
  [['enam', 'puluh', 'dua'], '62'],
  [['dua', 'puluh', 'lima'], '25'],
  [['dua', 'ratus'], '200'],
  [['seratus', 'lima', 'puluh'], '150'],
  [['pk', 'nol', 'nol', 'satu'], 'PK-001'],
  [['pk', 'nol', 'nol', 'delapan'], 'PK-008'],
  [['pk', 'nol', 'nol', 'sembilan'], 'PK-009'],
  [['pk', 'sembilan', 'sembilan', 'sembilan'], 'PK-999'],
  [['enam', 'belas'], '16'],
  [['dua', 'puluh'], '20'],
  [['tujuh', 'hari'], '7 hari'],
  [['tiga', 'desember'], '3 Desember'],
  [['sepuluh'], '10'],
  [['seratus', 'pak'], '100 pak'],
  [['dua', 'minggu'], '2 minggu'],
  [['dua', 'hari'], '2 hari'],
  [['e', 'titik', 'dua', 'e'], 'E:E'],
];
export const subWords = (ws: SubWord[]): SubWord[] => mergeWords(ws, NUM);

export const CHAPTERS: {key: Key; title: string}[] = [
  {key: 'h1', title: 'Hasil akhir: file stok gudang'},
  {key: 'b1a', title: 'Master barang: satu kode, satu barang (COUNTIF, validasi)'},
  {key: 'b2a', title: 'Catat masuk dan keluar, stok otomatis (SUMIFS, XLOOKUP)'},
  {key: 'b3a', title: 'Stok minus: cara melacaknya (format bersyarat, saringan)'},
  {key: 'b4a', title: 'Kapan beli lagi (pemakaian harian, titik pesan, FILTER)'},
  {key: 'c1', title: 'Cek hasil: data baru masuk'},
  {key: 'r1', title: 'Rangkuman'},
];
/** detik mulai bab (kartu bab muncul sebelum adegan pertamanya) */
export const chapterStart = (k: Key) => S[k] - (PRE[k] ?? 0);

const IDLE = 'Z2';
/** gulir supaya baris `r` ada di baris ke-`n` dari atas (tinggi baris 25 px) */
const scrollTo = (r: number, n = 11) => Math.max(0, (r - 1 - n) * 25);
/** zona kamera saat kartu rumus (cap code) di bawah dan kartu teks di atas */
const ZONE_MID = {y: 220, h: 540};
const CODE_TOP = 790;

export const buildStokGudang = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);

  // ---------- helper (pola episode Laporan/ManualVsRumus) ----------
  const card = (from: number, to: number, text: string, tint: string, pos: TitlePos, size = CARD_SIZE_L) => s.at(from).cap(text, to - from, {style: 'card', tint, top: CARD_TOP_L[pos], size, pos});
  const code = (from: number, to: number, text: string, label: string, tint = LAV, size = 40) => s.at(from).cap(text, to - from, {style: 'code', label, tint, top: CODE_TOP, size});
  const cam = (at: number, target: string, d: number, pos: TitlePos | 'mid', opts: Record<string, any> = {}) =>
    s.at(at).cam(target, d, {zmaxL: 1.9, free: target !== 'wide' && !target.startsWith('rect:'), ...opts, safeL: pos === 'mid' ? ZONE_MID : ZONE_L[pos]});
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined}, to - from);
  };
  const chapter = (at: number, title: string, sub: string, icon: string, color: string, iconColor?: string) => {
    s.at(at).ev('chapter', {title, sub, icon, color, iconColor}, CH);
    s.sfx('whoosh', 0.45);
    s.at(at + 0.55).sfx('pop', 0.35);
  };
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; tint?: string}) => {
    s.at(from).ev('illus', {name, ...p}, to - from);
    s.sfx('swipe', 0.3);
  };
  const kinbg = (from: number, to: number) => s.at(from).ev('kinbg', {}, to - from);
  const kin = (from: number, to: number, lines: (string | {t: string; s?: number})[], hi: Record<string, string>, size = 110, top = 330) => s.at(from).ev('kin', {lines, hi, size, top}, to - from);
  const badge = (from: number, to: number, title: string, icon: string, tint: string, accent: string) => {
    if (to > from + 0.3) s.at(from).ev('badge', {title, icon, tint, accent}, to - from);
  };
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  const select = (at: number, a: string, b?: string) => {
    s.at(at);
    ev('sheet.select', {a, b: b ?? a});
  };
  const rest = (at: number, ref: string, d = 0.35) => s.at(at).cur(`${A}:${ref}`, d);
  const clickCell = (at: number, ref: string, move = 0.3) => {
    s.at(at).cur(`${A}:${ref}`, move).click(0);
    select(at + move, ref);
  };
  const scroll = (at: number, top: number, d: number) => {
    s.at(at);
    ev('sheet.scroll', {top}, d);
  };
  /** ketik rumus/isi di sel (Enter di akhir) */
  const type = (at: number, ref: string, text: string, typeD: number, end: number, extra: Record<string, any> = {}) => {
    s.at(at);
    ev('sheet.type', {ref, text, typeD: sec(Math.max(0.2, typeD)), ...extra}, end - at);
    return end;
  };
  /** klik dua kali pegangan isi: rumus terisi sampai baris terakhir */
  const dblFill = (at: number, col: string, from: number, last: number, d = 0.5) => {
    select(at - 0.35, `${col}${from}`);
    s.at(at - 0.32).cur(`${A}:handle:${col}${from}`, 0.25);
    s.at(at - 0.02).click(0.0);
    s.at(at + 0.1).click(0.0);
    s.at(at + 0.1);
    ev('sheet.fill', {from: `${col}${from}`, to: `${col}${last}`}, d);
    return at + 0.1 + d;
  };
  /** pindah tab: kamera mundur ke tampilan penuh (bilah tab di bawah jendela), kursor klik tab. Kembali: waktu klik. */
  const goTab = (at: number, name: string, restRef = IDLE) => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.38).click(0.05);
    s.ev('sheet.tab', {app: A, name});
    const done = s.t;
    s.cur(restRef.startsWith('rect:') ? restRef : `${A}:${restRef}`, 0.3);
    return done;
  };
  /** pindah tab tanpa kursor (di balik penutup layar) */
  const cutTab = (at: number, name: string) => {
    s.at(at);
    ev('sheet.tab', {name});
  };
  /** buka menu lalu klik item (atau item > anak). Kembali: waktu klik terakhir. */
  const pickMenu = (at: number, name: string, item: string, sub?: string) => {
    cam(at, `${A}:menu:${name}+${A}:item:${name}:${item}`, 0.45, 'bawah', {free: false});
    s.at(at + 0.5).cur(`${A}:menu:${name}`, 0.35).click(0.0);
    if (sub) {
      ev('sheet.menu', {name, item, sub, hoverAt: sec(0.35), subAt: sec(0.6), subHoverAt: sec(0.85)}, 1.25);
      s.cur(`${A}:item:${name}:${item}`, 0.35);
      s.cur(`${A}:sub:${name}:${item}:${sub}`, 0.45);
      s.click(0.0);
    } else {
      ev('sheet.menu', {name, item, hoverAt: sec(0.35)}, 0.9);
      s.cur(`${A}:item:${name}:${item}`, 0.4);
      s.click(0.0);
    }
    return s.t;
  };
  const PANEL = `${A}:cfhead:556`;
  const camPanel = (at: number, d = 0.45) => cam(at, PANEL, d, 'atas', {free: false, zmaxL: 1.5});
  /** dialog penolakan validasi; kursor menekan OK */
  const reject = (at: number, text: string, d: number, back?: string, backZ = 1.8) => {
    // dialog muncul di tepi kanan jendela: mundur ke tampilan penuh supaya utuh, lalu kembali membidik sel
    cam(at - 0.05, 'wide', 0.3, 'atas');
    s.at(at);
    ev('sheet.dialog', {title: 'There was a problem', text}, d);
    s.at(at + d - 0.55).cur(`${A}:dialog`, 0.35).click(0.05);
    if (back && d > 1.2) cam(at + d - 0.3, back, 0.4, 'atas', {zmaxL: backZ});
  };
  const TBL_M = `${A}:A1:E12`;
  const camM = (at: number, d = 0.45, pos: TitlePos | 'mid' = 'atas', target = TBL_M) => cam(at, target, d, pos, {zmaxL: 1.8});

  // ===================================================================== AWAL: file jadi (tur hasil akhir)
  s.at(0).open('chrome', 0.01);
  s.at(0.01).ev('clock', {text: 'Sel 09.00'});
  s.at(0).curSet('rect:1500,760,1,1');
  // aturan validasi file jadi (dipasang instan; dibuang di balik kartu bab)
  cutTab(0.0, T.master);
  s.at(0.01);
  ev('sheet.validate', {range: 'A2:A500', kind: 'custom', formula: RULE_DV, instant: true});
  cutTab(0.02, T.stok);
  s.at(0.03);
  ev('sheet.validate', {range: 'I2:I500', kind: 'list', options: ['Aman', 'Beli Lagi', 'Cek data'], colors: {Aman: MINT, 'Beli Lagi': PEACH_CHIP, 'Cek data': BUTTER_CHIP}, instant: true});
  select(0.04, IDLE);
  cam(0, 'wide', 0.01, 'atas');

  // h1: file jadi
  {
    const semuaAt = t('h1', 'semua', 0, -0.15);
    const hampirAt = t('h1', 'hampir', 0, -0.2);
    const belanjaAt = t('h1', 'belanja', 0, -0.35);
    const kodeAt = t('h1', 'kode', 0, -0.25);
    card(S.h1, semuaAt, 'Stok otomatis', BUTTER, 'atas');
    // stok semua barang: gulir ke bawah, balik ke atas
    card(semuaAt, hampirAt, 'Dihitung sendiri', MINT_C, 'atas');
    scroll(semuaAt + 0.1, scrollTo(LAST_B, 12), Math.max(0.8, (hampirAt - semuaAt) * 0.55));
    scroll(hampirAt - 0.7, 0, 0.6);
    // beli lagi: chip pada baris gelas cup
    card(hampirAt, belanjaAt, 'Beli Lagi', PEACH, 'atas');
    mark(hampirAt, belanjaAt, `I${R_G}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.28)', w: 3});
    // tab Belanja
    const bIn = goTab(belanjaAt, T.belanja, 'rect:1500,700,1,1');
    cam(bIn, `${A}:A1:I9`, 0.4, 'atas', {zmaxL: 1.6});
    card(belanjaAt + 0.15, kodeAt, 'Daftar belanja otomatis', LAV, 'atas');
    // kode kembar ditolak
    const mIn = goTab(kodeAt - 0.6, T.master, 'rect:1500,700,1,1');
    scroll(mIn, scrollTo(ROW_BARU + 1, 8), 0.3);
    cam(mIn + 0.05, `${A}:A${ROW_BARU - 6}:D${ROW_BARU + 2}`, 0.4, 'atas', {zmaxL: 1.8});
    card(kodeAt, endOf('h1'), 'Kode kembar ditolak', PEACH, 'atas');
    clickCell(kodeAt + 0.1, `A${ROW_BARU + 1}`, 0.3);
    s.at(kodeAt + 0.5);
    ev('sheet.type', {ref: `A${ROW_BARU + 1}`, text: KODE_TUTUP_BARU, cancel: true, typeD: sec(0.45)}, 0.6);
    reject(kodeAt + 1.15, `Kode ${KODE_TUTUP_BARU} sudah dipakai.`, Math.max(0.9, endOf('h1') + 0.2 - (kodeAt + 1.15)));
  }
  // h2: mulai dari master (file jadi dikembalikan di balik kartu bab)
  {
    camM(S.h2 - 0.1, 0.4, 'atas', `${A}:A1:G12`);
    scroll(S.h2 - 0.1, 0, 0.3);
    select(S.h2, IDLE);
    card(S.h2, endOf('h2') + 0.1, 'Mulai dari master barang', MINT_C, 'atas');
  }

  // ===================================================================== KEMBALIKAN KE KEADAAN AWAL (di balik kartu bab 1)
  {
    const r0 = chapterStart('b1a') + 0.9;
    s.at(r0);
    ev('sheet.pastevalues', {tab: T.master, values: kodeAwal()});
    ev('sheet.clear', {tab: T.master, range: `A${ROW_BARU}:D${ROW_BARU + 2}`});
    ev('sheet.clearrules', {tab: T.master});
    ev('sheet.clear', {tab: T.kat, range: 'D1:D9'});
    ev('sheet.clear', {tab: T.trans, range: `A${ROW_BANDUNG}:F${ROW_BANDUNG}`});
    ev('sheet.set', {tab: T.trans, ref: `B${ROW_SALAH}`, text: GELAS.kode});
    ev('sheet.clear', {tab: T.stok, range: `C2:L${LAST_B + 2}`});
    ev('sheet.clear', {tab: T.stok, range: 'F1:L1'});
    ev('sheet.clearrules', {tab: T.stok});
    ev('sheet.clear', {tab: T.belanja, range: 'A1:I100'});
    s.at(r0 + 0.1);
    ev('sheet.scroll', {tab: T.master, top: 0}, 0.01);
    ev('sheet.tab', {name: T.master});
    ev('sheet.select', {a: IDLE});
  }

  // ===================================================================== BAB 1: MASTER BARANG
  chapter(chapterStart('b1a'), 'Master barang', 'satu kode, satu barang', 'ikon-tabel', '#c8efdc', PURPLE);

  // b1a: daftar barang, cari PK-001 -> gelas cup
  {
    camM(S.b1a - 0.05, 0.4);
    card(S.b1a, t('b1a', 'coba', 0, -0.2), '56 barang · 3 file digabung', MINT_C, 'atas');
    const cariAt = t('b1a', 'cari', 0, -0.1);
    cam(t('b1a', 'coba', 0, -0.1), `${A}:I1:I6`, 0.5, 'atas', {zmaxL: 1.7});
    clickCell(cariAt - 0.15, 'I2', 0.35);
    s.at(cariAt + 0.35);
    ev('sheet.type', {ref: 'I2', text: GELAS.kode, typeD: sec(0.9)}, 1.15);
    card(cariAt, endOf('b1a') + 0.1, 'Cari kode PK-001', PEACH, 'atas');
  }
  // b1b: hasilnya gelas cup; dua barang satu kode
  {
    const padahalAt = t('b1b', 'padahal', 0, -0.15);
    const duaAt = t('b1b', 'dua', 0, -0.1);
    const ribuanAt = t('b1b', 'ribuan', 0, -0.2);
    mark(S.b1b, padahalAt, 'I3', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.28)', w: 3, chip: 'tutup cup?', chipAt: S.b1b + 0.2});
    card(S.b1b, duaAt, 'Kok gelas?', PEACH, 'atas');
    // dua baris kembar: gelas (baris 7) dan tutup (baris 44)
    cam(duaAt - 0.1, `${A}:A${ROW_GELAS - 4}:D${ROW_GELAS + 6}`, 0.4, 'atas', {zmaxL: 1.8});
    mark(duaAt, ribuanAt, `A${ROW_GELAS}:B${ROW_GELAS}`, {color: PURPLE, fill: 'rgba(196,182,245,0.35)', w: 3, chip: 'Gelas Cup', chipAt: duaAt + 0.15});
    const mid = duaAt + (ribuanAt - duaAt) * 0.5;
    scroll(mid - 0.3, scrollTo(ROW_TUTUP), 0.5);
    cam(mid + 0.25, `${A}:A${ROW_TUTUP - 4}:D${ROW_TUTUP + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    mark(mid + 0.3, endOf('b1b') + 0.2, `A${ROW_TUTUP}:B${ROW_TUTUP}`, {color: PURPLE, fill: 'rgba(196,182,245,0.35)', w: 3, chip: 'Tutup Cup', chipAt: mid + 0.45});
    card(duaAt, ribuanAt, 'Satu kode, dua barang', PEACH, 'atas');
    card(ribuanAt, endOf('b1b') + 0.1, 'Barang ribuan?', BUTTER, 'atas');
  }
  // b1c: kolom Cek (COUNTIF), isi-seret
  {
    const cekAt = t('b1c', 'countif', 0, -0.2);
    const kodeAt = t('b1c', 'kode', 0, -0.1);
    const satuAt = t('b1c', 'satu', 0, -0.15);
    const dolarAt = t('b1c', 'dolar', 0, -0.2);
    const klikAt = t('b1c', 'klik', 0, -0.2);
    scroll(S.b1c - 0.2, 0, 0.4);
    camM(S.b1c - 0.15, 0.4, 'mid');
    select(S.b1c - 0.1, IDLE);
    clickCell(cekAt - 0.4, 'E2', 0.3);
    type(cekAt, 'E2', F_CEK(2), Math.max(1.0, kodeAt - cekAt), satuAt - 0.1);
    card(S.b1c, satuAt, 'COUNTIF = berapa kali muncul', LAV, 'atas', 46);
    code(cekAt, dolarAt + 1.0, F_CEK(2), 'rumus di E2', LAV, 40);
    mark(dolarAt, klikAt, 'E2', {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3});
    card(satuAt, dolarAt, '1 = aman · >1 = kembar', PEACH, 'atas', 46);
    card(dolarAt, klikAt, '$ = rentang dikunci', BUTTER, 'atas');
    const done = dblFill(klikAt, 'E', 2, LAST_M, 0.5);
    card(klikAt, endOf('b1c') + 0.1, 'Sekali tarik, semua baris', MINT_C, 'atas');
    rest(done + 0.1, 'J6', 0.3);
    select(done + 0.15, IDLE);
  }
  // b1d: total kembar (10) + format bersyarat merah
  {
    const totalAt = t('b1d', 'total', 0, -0.1);
    const sepuluhAt = t('b1d', 'sepuluh', 0, -0.2);
    const formatAt = t('b1d', 'format', 0, -0.3);
    const kustomAt = t('b1d', 'kustom', 0, -0.25);
    const kaloAt = t('b1d', 'kalo', 0, -0.15);
    const merahAt = t('b1d', 'merah', 1, -0.1);
    rest(S.b1d, 'J4', 0.3);
    cam(totalAt - 0.1, `${A}:I1:I6`, 0.45, 'atas', {zmaxL: 1.7});
    s.at(totalAt);
    ev('sheet.set', {ref: 'I5', text: 'Baris kembar'});
    clickCell(totalAt + 0.25, 'I6', 0.3);
    type(totalAt + 0.6, 'I6', F_DUP, 0.8, sepuluhAt + 0.2);
    card(S.b1d, formatAt, 'Hitung total baris kembar', LAV, 'atas');
    mark(sepuluhAt + 0.25, formatAt, 'I6', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: `${DUP.sebelum} baris`, chipAt: sepuluhAt + 0.4});
    // panel Conditional formatting
    camM(formatAt - 0.1, 0.4, 'atas', `${A}:A1:E12`);
    select(formatAt, 'A2', `E${LAST_M}`);
    card(formatAt, kustomAt, 'Format bersyarat', PEACH, 'atas');
    const itemAt = pickMenu(formatAt + 0.05, 'Format', 'Conditional formatting');
    s.at(itemAt);
    ev('sheet.cfpanel', {id: 'r1', noOut: true}, merahAt + 2.4 - itemAt);
    camPanel(itemAt);
    s.at(itemAt + 0.05);
    ev('sheet.cf', {id: 'r1', field: 'range', text: `A2:E${LAST_M}`}, 0.05);
    s.at(kustomAt - 0.3).cur(`${A}:cfcond`, 0.25).click(0);
    s.at(kustomAt);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: sec(0.4)}, 0.75);
    s.at(kustomAt + 0.5).cur(`${A}:cfitem:Custom formula is`, 0.22).click(0);
    card(kustomAt, kaloAt, 'Custom formula', LAV, 'atas');
    s.at(kaloAt - 0.3).cur(`${A}:cfvalue`, 0.25).click(0);
    s.at(kaloAt);
    ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_CF, typeD: sec(Math.max(1.0, merahAt - kaloAt))}, merahAt + 0.2 - kaloAt);
    const fillAt = merahAt + 0.5;
    s.at(fillAt - 0.3).cur(`${A}:cffill`, 0.25).click(0);
    s.at(fillAt);
    ev('sheet.cfpalette', {id: 'r1', pick: CORAL, hoverAt: sec(0.4)}, 0.75);
    s.at(fillAt + 0.4).cur(`${A}:cfsw:${CORAL}`, 0.22).click(0);
    s.at(fillAt + 1.0).cur(`${A}:cfdone`, 0.25).click(0);
    s.at(fillAt + 1.1);
    ev('sheet.cfpress', {btn: 'done'}, 0.25);
    card(kaloAt, fillAt + 1.2, '>1 → merah', PEACH, 'atas');
    camM(fillAt + 1.4, 0.45, 'atas');
    select(fillAt + 1.4, IDLE);
    scroll(fillAt + 1.5, scrollTo(ROW_TUTUP), 0.7);
    rest(fillAt + 1.4, 'J6', 0.3);
  }
  // b1e: Ke- (kemunculan ke berapa), Kode baru, tempel nilai, duplikat nol
  {
    const kolomAt = t('b1e', 'kolom', 0, -0.2);
    const berapaAt = t('b1e', 'berapa', 0, -0.1);
    const keduaAt = t('b1e', 'kedua', 0, -0.2);
    const salinAt = t('b1e', 'salin', 0, -0.25);
    const nolAt = t('b1e', 'nol', 0, -0.2);
    const katAt = t('b1e', 'kategorinya', 0, -0.4);
    // F: Ke-
    scroll(S.b1e - 0.3, 0, 0.3);
    camM(S.b1e - 0.25, 0.4, 'mid', `${A}:A1:G10`);
    card(S.b1e, kolomAt, 'Betulin pakai rumus', PEACH, 'atas');
    s.at(S.b1e + 0.2);
    ev('sheet.set', {ref: 'F1', text: 'Ke-'});
    ev('sheet.format', {range: 'F1', style: {bold: true}});
    clickCell(kolomAt - 0.05, 'F2', 0.3);
    type(kolomAt + 0.3, 'F2', F_KE(2), 0.9, berapaAt + 0.9);
    code(kolomAt, keduaAt, F_KE(2), 'muncul ke berapa', LAV, 40);
    card(kolomAt, keduaAt, 'Muncul ke berapa?', LAV, 'atas');
    const f1 = dblFill(berapaAt + 1.1, 'F', 2, LAST_M, 0.45);
    // G: Kode baru
    const tabIn = goTab(Math.max(keduaAt - 0.4, f1 + 0.2), T.kat);
    cam(tabIn, `${A}:A1:C9`, 0.4, 'atas', {zmaxL: 1.8});
    mark(tabIn + 0.3, tabIn + 2.0, `C7`, {color: PURPLE, fill: 'rgba(196,182,245,0.4)', w: 3, chip: 'PK terakhir: 7', chipAt: tabIn + 0.5});
    card(tabIn, tabIn + 1.9, 'Nomor terakhir per kategori', MINT_C, 'atas', 48);
    const back = goTab(tabIn + 2.0, T.master);
    camM(back, 0.4, 'mid', `${A}:A1:G10`);
    s.at(back + 0.05);
    ev('sheet.set', {ref: 'G1', text: 'Kode baru'});
    ev('sheet.format', {range: 'G1', style: {bold: true}});
    clickCell(back + 0.1, 'G2', 0.3);
    const gType = back + 0.55;
    const gSpan = Math.max(2.6, salinAt - gType - 0.4);
    type(gType, 'G2', F_BARU(2), gSpan - 0.3, gType + gSpan);
    code(gType, gType + gSpan + 0.2, '=IF(F2=1; A2; LEFT(A2;3)&TEXT(\n  XLOOKUP(…Kategori…) + COUNTIFS(…); "000"))', 'rumus di G2', LAV, 36);
    card(gType, gType + gSpan + 0.2, 'Kode baru otomatis', MINT_C, 'atas');
    const filled = dblFill(gType + gSpan + 0.35, 'G', 2, LAST_M, 0.45);
    camM(filled, 0.4, 'atas', `${A}:A1:G10`);
    scroll(filled + 0.1, scrollTo(ROW_TUTUP), 0.5);
    cam(filled + 0.65, `${A}:A${ROW_TUTUP - 3}:G${ROW_TUTUP + 3}`, 0.4, 'atas', {zmaxL: 1.8});
    mark(filled + 0.7, filled + 2.0, `G${ROW_TUTUP}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: KODE_TUTUP_BARU, chipAt: filled + 0.85});
    void katAt;
    // salin G -> tempel nilai ke A
    const sel = filled + 2.0;
    scroll(sel - 0.1, 0, 0.3);
    camM(sel, 0.4, 'bawah', `${A}:A1:G10`);
    select(sel + 0.1, 'G2', `G${LAST_M}`);
    card(sel, sel + 2.2, 'Salin → tempel nilai', LAV, 'bawah');
    const pasted = pickMenu(sel + 0.2, 'Edit', 'Paste special', 'Values only');
    s.at(pasted - 0.05);
    ev('sheet.pastevalues', {values: kodeFix()});
    select(pasted, 'A2');
    // merah hilang, kembar 10 -> 0
    camM(pasted + 0.2, 0.4, 'atas', `${A}:A1:G12`);
    const nolView = Math.max(nolAt, pasted + 0.3);
    cam(nolView, `${A}:I1:I6`, 0.45, 'atas', {zmaxL: 1.7});
    s.at(nolView);
    ev('sheet.roll', {from: {I6: DUP.sebelum}}, 0.7);
    card(nolView, endOf('b1e') + 0.1, 'Kembar: 10 → 0', MINT_C, 'atas');
    mark(nolView + 0.6, endOf('b1e') + 0.3, 'I6', {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3});
    // PK-008 ketemu
    const kdAt = Math.max(t('b1e', 'tutup', 0, -0.2), nolView + 1.0);
    clickCell(kdAt, 'I2', 0.3);
    s.at(kdAt + 0.35);
    ev('sheet.type', {ref: 'I2', from: GELAS.kode, text: KODE_TUTUP_BARU, typeD: sec(0.5)}, 0.8);
    mark(kdAt + 1.2, endOf('b1e') + 0.3, 'I3', {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: 'Tutup Cup', chipAt: kdAt + 1.3});
  }
  // b1f: validasi data, rumus kustom, Reject
  {
    const cegahAt = t('b1f', 'cegah', 0, -0.1);
    const dataAt = t('b1f', 'data', 0, -0.2);
    const kodeAt = t('b1f', 'kode', 0, -0.1);
    const sekaliAt = t('b1f', 'sekali', 0, -0.1);
    const trimAt = t('b1f', 'trimnya', 0, -0.2);
    const pilihAt = t('b1f', 'pilih', 0, -0.1);
    scroll(S.b1f - 0.2, 0, 0.3);
    camM(S.b1f - 0.15, 0.4, 'atas');
    select(S.b1f, 'A2', 'A500');
    card(cegahAt, dataAt, 'Cegah dari awal', PEACH, 'atas');
    const menuEnd = pickMenu(Math.max(S.b1f, dataAt - 0.2), 'Data', 'Data validation');
    const rows: [string, string][] = [['Apply to range', `'${T.master}'!A2:A500`], ['Criteria', 'Custom formula is'], ['If the data is invalid', 'Reject the input']];
    cam(menuEnd - 0.1, `${A}:panelhead`, 0.45, 'bawah', {zmaxL: 1.9, free: false});
    s.at(menuEnd - 0.1);
    ev('sheet.panel', {title: 'Data validation rules', rows}, endOf('b1f') - 0.2 - (menuEnd - 0.1));
    card(menuEnd, kodeAt, 'Custom formula', LAV, 'atas');
    code(kodeAt - 0.1, endOf('b1f') + 0.1, RULE_DV, 'sekali saja + tanpa spasi', LAV, 38);
    mark(sekaliAt, trimAt, 'A2', {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3, chip: 'sekali saja', chipAt: sekaliAt + 0.1});
    s.at(pilihAt - 0.1).cur(`${A}:panelhead`, 0.3).click(0.05);
    card(pilihAt, endOf('b1f') + 0.1, 'Reject the input', PEACH, 'atas');
    s.at(endOf('b1f') - 0.3);
    ev('sheet.validate', {range: 'A2:A500', kind: 'custom', formula: RULE_DV});
  }
  // b1g: uji tolak
  {
    const tolak1 = t('b1g', 'ditolak', 0, -0.25);
    const spasiAt = t('b1g', 'spasi', 0, -0.1);
    const tolak2 = t('b1g', 'ditolak', 1, -0.25);
    const masukAt = t('b1g', 'sembilan', 0, -0.4);
    scroll(S.b1g - 0.3, scrollTo(ROW_BARU, 8), 0.3);
    cam(S.b1g + 0.02, `${A}:A${ROW_BARU - 6}:D${ROW_BARU + 2}`, 0.4, 'atas', {zmaxL: 1.8});
    select(S.b1g - 0.1, IDLE);
    card(S.b1g, tolak1, 'Ketik ulang', LAV, 'atas');
    clickCell(S.b1g + 0.3, `A${ROW_BARU}`, 0.3);
    s.at(S.b1g + 0.7);
    ev('sheet.type', {ref: `A${ROW_BARU}`, text: KODE_TUTUP_BARU, cancel: true, typeD: sec(0.45)}, tolak1 - (S.b1g + 0.7) + 0.1);
    reject(tolak1, `Kode ${KODE_TUTUP_BARU} sudah dipakai.`, Math.max(1.0, spasiAt - tolak1), `${A}:A${ROW_BARU - 6}:D${ROW_BARU + 2}`);
    card(tolak1, spasiAt, 'Ditolak', PEACH, 'atas');
    clickCell(spasiAt + 0.2, `A${ROW_BARU}`, 0.25);
    s.at(spasiAt + 0.55);
    ev('sheet.type', {ref: `A${ROW_BARU}`, text: `${KODE_TUTUP_BARU} `, cancel: true, typeD: sec(0.4)}, tolak2 - (spasiAt + 0.55) + 0.1);
    reject(tolak2, 'Kode tidak boleh berspasi.', Math.max(1.0, masukAt - tolak2 - 0.1), `${A}:A${ROW_BARU - 6}:D${ROW_BARU + 2}`);
    card(tolak2, masukAt, 'Ditolak juga', PEACH, 'atas');
    clickCell(masukAt + 0.15, `A${ROW_BARU}`, 0.25);
    s.at(masukAt + 0.5);
    ev('sheet.type', {ref: `A${ROW_BARU}`, text: BARU.kode, typeD: sec(0.45)}, 0.7);
    s.at(masukAt + 1.3);
    ev('sheet.set', {ref: `B${ROW_BARU}`, text: BARU.nama});
    ev('sheet.set', {ref: `C${ROW_BARU}`, text: BARU.kategori});
    ev('sheet.set', {ref: `D${ROW_BARU}`, text: BARU.satuan});
    card(masukAt, endOf('b1g') + 0.1, 'PK-009 masuk', MINT_C, 'atas');
    mark(masukAt + 1.3, endOf('b1g') + 0.2, `A${ROW_BARU}:D${ROW_BARU}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3});
  }
  // b1h: dua jebakan (dolar dan tempelan)
  {
    const rentangAt = t('b1h', 'rentang', 0, -0.2);
    const tempelanAt = t('b1h', 'tempelan', 0, -0.2);
    const merahAt = t('b1h', 'merahnya', 0, -0.2);
    scroll(S.b1h - 0.3, 0, 0.3);
    camM(S.b1h - 0.2, 0.4, 'mid');
    card(S.b1h, rentangAt, 'Dua jebakan', PEACH, 'atas');
    card(rentangAt, tempelanAt, 'Rentang tanpa $ = geser', BUTTER, 'atas');
    code(rentangAt, tempelanAt, '=COUNTIF(A2:A58; A2)\n=COUNTIF(A3:A59; A3)  ← bergeser', 'tanpa dolar', PEACH, 38);
    card(tempelanAt, merahAt, 'Tempelan lolos validasi', BUTTER, 'atas');
    mark(tempelanAt, merahAt, `A2:A${LAST_M}`, {color: PURPLE, fill: 'rgba(196,182,245,0.12)', w: 2, chip: 'paste', chipAt: tempelanAt + 0.2});
    card(merahAt, endOf('b1h') + 0.1, 'Jaga warna merahnya', MINT_C, 'atas');
  }
  // b1i: umpan bab 2
  {
    camM(S.b1i - 0.1, 0.4, 'atas');
    card(S.b1i, endOf('b1i') + 0.1, 'Master bersih. Lanjut: catat', MINT_C, 'atas', 48);
    mark(S.b1i, endOf('b1i') + 0.2, `A1:D${LAST_M}`, {color: GREEN, fill: 'rgba(160,225,195,0.08)', w: 2});
  }

  // ===================================================================== BAB 2: CATAT MASUK/KELUAR, STOK OTOMATIS
  chapter(chapterStart('b2a'), 'Catat & stok', 'satu tabel, satu rumus', 'ikon-cari', '#e4ddfb', PURPLE);
  // b2a: bos nanya (ilustrasi) di balik kartu: pindah ke tab Transaksi
  {
    const tIn = chapterStart('b2a') + 1.0;
    cutTab(tIn, T.trans);
    s.at(tIn + 0.05);
    ev('sheet.scroll', {top: 0}, 0.01);
    select(tIn + 0.06, IDLE);
    cam(tIn + 0.05, `${A}:A1:F12`, 0.01, 'atas', {zmaxL: 1.6});
    illus(S.b2a, endOf('b2a') + 0.3, 'ilus-bos', {who: 'Bos', bubble: 'Gelas cup\nsisa berapa?', tint: 'peach'});
  }
  // b2b: satu tabel untuk semua kejadian
  {
    const kolom = ['tanggal', 'kode', 'nama', 'jenis', 'jumlah', 'keterangan'];
    const refs = ['A', 'B', 'C', 'D', 'E', 'F'];
    cam(S.b2b - 0.1, `${A}:A1:F14`, 0.45, 'atas', {zmaxL: 1.6});
    card(S.b2b, t('b2b', 'tanggal', 0, -0.3), 'Satu tabel untuk semuanya', BUTTER, 'atas');
    kolom.forEach((kata, i) => {
      const from = t('b2b', kata, 0, -0.1);
      const to = i + 1 < kolom.length ? t('b2b', kolom[i + 1], 0, -0.1) : t('b2b', 'satu', 0, -0.15);
      mark(from, to + 0.1, `${refs[i]}1:${refs[i]}12`, {color: PURPLE, fill: 'rgba(196,182,245,0.22)', w: 2.5});
    });
    card(t('b2b', 'tanggal', 0, -0.3), t('b2b', 'satu', 0, -0.15), 'Tanggal · Kode · Nama · Jenis · Qty', LAV, 'atas', 44);
    card(t('b2b', 'satu', 0, -0.15), endOf('b2b') + 0.1, 'Satu baris = satu kejadian', MINT_C, 'atas');
  }
  // b2c: dropdown Jenis, validasi Qty
  {
    const jenisAt = t('b2c', 'jenisnya', 0, -0.1);
    const masukAt = t('b2c', 'masuk', 0, -0.1);
    const jumlahAt = t('b2c', 'jumlahnya', 0, -0.2);
    cam(S.b2c - 0.1, `${A}:C1:F9`, 0.4, 'bawah', {zmaxL: 1.7});
    card(jenisAt, jumlahAt, 'Jenis = dropdown', LAV, 'atas');
    s.at(jenisAt);
    ev('sheet.validate', {range: 'D2:D500', kind: 'list', options: ['Masuk', 'Keluar'], colors: {Masuk: MINT, Keluar: PEACH_CHIP}});
    clickCell(masukAt + 0.1, 'D3', 0.3);
    s.at(masukAt + 0.5);
    ev('sheet.dropdown', {ref: 'D3', to: 'Masuk', options: ['Masuk', 'Keluar'], hoverAt: 14}, Math.max(0.9, jumlahAt - masukAt - 0.6));
    s.at(jumlahAt - 0.1);
    ev('sheet.validate', {range: 'E2:E500', kind: 'number', min: 0});
    clickCell(jumlahAt + 0.2, 'E3', 0.3);
    s.at(jumlahAt + 0.6);
    ev('sheet.type', {ref: 'E3', text: '0', cancel: true, typeD: sec(0.25)}, 0.5);
    reject(jumlahAt + 1.05, 'Qty harus angka lebih dari 0.', Math.max(1.0, endOf('b2c') - jumlahAt - 0.9), `${A}:C1:F9`, 1.7);
    card(jumlahAt, endOf('b2c') + 0.1, 'Qty harus > 0', PEACH, 'atas');
  }
  // b2d: kode dijaga validasi, nama ditarik XLOOKUP
  {
    const kodeAt = t('b2d', 'kodenya', 0, -0.1);
    const namaAt = t('b2d', 'namanya', 0, -0.1);
    const xAt = t('b2d', 'xlookup', 0, -0.2);
    const kalo = t('b2d', 'kalo', 0, -0.1);
    s.at(kodeAt - 0.2);
    ev('sheet.validate', {range: 'B2:B500', kind: 'custom', formula: RULE_TRANS_KODE});
    cam(S.b2d - 0.1, `${A}:B1:D9`, 0.4, 'mid', {zmaxL: 1.7});
    rest(S.b2d - 0.1, 'H3', 0.3);
    card(kodeAt, namaAt, 'Kode harus ada di master', LAV, 'atas');
    code(kodeAt, namaAt, RULE_TRANS_KODE, 'validasi kolom Kode', LAV, 38);
    cam(namaAt - 0.1, `${A}:B1:C4+${A}:formulatext`, 0.4, 'bawah', {zmaxL: 1.9});
    clickCell(namaAt - 0.05, 'C2', 0.3);
    s.at(xAt);
    ev('sheet.fxmark', {marks: [{s: 'XLOOKUP', bg: LAV}, {s: 'B2', bg: MINT}, {s: 'Master!B:B', bg: BUTTER}, {s: '"Kode tidak ada"', bg: PEACH_CHIP}]}, kalo - xAt + 0.2);
    card(namaAt, kalo, 'Nama otomatis (XLOOKUP)', MINT_C, 'atas');
    card(kalo, endOf('b2d') + 0.1, 'Salah kode → Kode tidak ada', PEACH, 'atas');
    mark(kalo, endOf('b2d') + 0.2, 'C2', {color: PURPLE, fill: 'rgba(196,182,245,0.2)', w: 3});
  }
  // b2e: tab Stok: SUMIFS masuk, keluar, stok
  {
    const masukAt = t('b2e', 'masuk', 0, -0.2);
    const sumAt = t('b2e', 'sumifs', 0, -0.2);
    const keluarAt = t('b2e', 'keluar', 0, -0.2);
    const stokAt = t('b2e', 'stok', 1, -0.2);
    const tabIn = goTab(S.b2e - 0.1, T.stok);
    scroll(tabIn + 0.02, 0, 0.01);
    select(tabIn + 0.02, IDLE);
    cam(tabIn + 0.05, `${A}:A1:E8`, 0.4, 'atas', {zmaxL: 1.5});
    card(S.b2e + 0.1, masukAt, 'Tab Stok', LAV, 'atas');
    clickCell(masukAt - 0.1, 'C2', 0.3);
    const c2End = keluarAt - 0.3;
    type(sumAt, 'C2', F_MASUK(2), Math.max(1.4, c2End - sumAt - 0.5), c2End);
    code(sumAt, keluarAt, F_MASUK(2), 'Masuk di C2', LAV, 34);
    card(masukAt, keluarAt, 'SUMIFS = jumlah bersyarat', MINT_C, 'atas');
    // D2: sama, hanya "Keluar"
    clickCell(keluarAt - 0.05, 'D2', 0.25);
    s.at(keluarAt + 0.25);
    ev('sheet.set', {ref: 'D2', text: F_MASUK(2)});
    s.at(keluarAt + 0.3);
    ev('sheet.type', {ref: 'D2', from: F_MASUK(2), text: F_KELUAR(2), typeD: sec(0.7)}, Math.max(1.0, stokAt - keluarAt - 0.4));
    code(keluarAt, stokAt, F_KELUAR(2), 'ganti jadi Keluar', PEACH, 34);
    card(keluarAt, stokAt, 'Ganti jadi "Keluar"', PEACH, 'atas');
    // E2: masuk - keluar
    clickCell(stokAt - 0.05, 'E2', 0.25);
    type(stokAt + 0.3, 'E2', F_STOK(2), 0.6, stokAt + 1.1);
    card(stokAt, endOf('b2e') + 0.1, 'Stok = Masuk − Keluar', BUTTER, 'atas');
    mark(stokAt + 1.2, endOf('b2e') + 0.2, 'C2:E2', {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3});
  }
  // b2f: jebakan rentang beda panjang
  {
    const rentangAt = t('b2f', 'rentang', 0, -0.2);
    const satuAt = t('b2f', 'satu', 1, -0.2);
    const kolomAt = t('b2f', 'kolom', 0, -0.2);
    card(S.b2f, rentangAt, 'Sering error di sini', PEACH, 'atas');
    card(rentangAt, kolomAt, 'Rentang beda panjang = error', BUTTER, 'atas');
    code(rentangAt, kolomAt, '=SUMIFS(E2:E172; B2:B160; …)  → #VALUE!', 'panjang tidak sama', PEACH, 36);
    card(kolomAt, satuAt, 'Pakai satu kolom penuh', MINT_C, 'atas');
    code(kolomAt, satuAt, '=SUMIFS(Transaksi!E:E; Transaksi!B:B; …)', 'E:E dan B:B', MINT_C, 36);
    card(satuAt, endOf('b2f') + 0.1, 'Jenis dari dropdown', LAV, 'atas');
  }
  // b2g: isi-seret, gelas cup 182
  {
    const tarikAt = t('b2g', 'tarik', 0, -0.05);
    const gelasAt = t('b2g', 'gelas', 0, -0.15);
    const sisaAt = t('b2g', 'sisa', 0, -0.2);
    cam(S.b2g - 0.1, `${A}:A1:E10`, 0.4, 'atas', {zmaxL: 1.8});
    select(S.b2g - 0.05, 'C2', 'E2');
    s.at(tarikAt - 0.3).cur(`${A}:handle:E2`, 0.25);
    s.at(tarikAt - 0.02).click(0);
    s.at(tarikAt + 0.1).click(0);
    s.at(tarikAt + 0.12);
    for (const col of ['C', 'D', 'E']) ev('sheet.fill', {from: `${col}2`, to: `${col}${LAST_B}`}, 0.5);
    select(tarikAt + 0.7, IDLE);
    rest(tarikAt + 0.7, 'J6', 0.3);
    card(S.b2g, gelasAt, 'Tarik ke bawah', MINT_C, 'atas');
    cam(gelasAt - 0.1, `${A}:A${R_G - 4}:E${R_G + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    mark(gelasAt, endOf('b2g') + 0.2, `A${R_G}:E${R_G}`, {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3});
    mark(sisaAt, endOf('b2g') + 0.2, `E${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: String(ANGKA.gelasAwal), chipAt: sisaAt + 0.1});
    card(gelasAt, endOf('b2g') + 0.1, 'Gelas cup: 340 − 158 = 182', BUTTER, 'atas', 46);
  }
  // b2h: Bandung ambil 20 -> catat -> 182 jadi 162
  {
    const bandungAt = t('b2h', 'bandung', 0, -0.2);
    const catatAt = t('b2h', 'catat', 0, -0.2);
    const stokAt = t('b2h', 'stok', 0, -0.2);
    const tIn = goTab(S.b2h - 0.1, T.trans);
    scroll(tIn + 0.02, scrollTo(LAST_T + 1, 12), 0.01);
    select(tIn + 0.02, IDLE);
    cam(tIn + 0.05, `${A}:A${LAST_T - 8}:F${ROW_BANDUNG + 1}`, 0.4, 'atas', {zmaxL: 1.7});
    card(bandungAt, catatAt, 'Cabang Bandung: 20 pak', LAV, 'atas');
    s.at(catatAt);
    const cells = trxRowCells(ROW_BANDUNG, BANDUNG);
    for (const [ref, text] of Object.entries(cells)) ev('sheet.set', {ref, text, flash: true});
    card(catatAt, stokAt, 'Catat 1 baris: Keluar', MINT_C, 'atas');
    mark(catatAt + 0.1, stokAt, `A${ROW_BANDUNG}:F${ROW_BANDUNG}`, {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3});
    const sIn = goTab(Math.max(stokAt - 0.15, catatAt + 1.2), T.stok);
    scroll(sIn + 0.02, 0, 0.01);
    select(sIn + 0.02, IDLE);
    cam(sIn + 0.05, `${A}:A${R_G - 4}:E${R_G + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    s.at(sIn + 0.4);
    ev('sheet.roll', {from: {[`E${R_G}`]: ANGKA.gelasAwal}}, 0.8);
    mark(sIn + 0.4, endOf('b2h') + 0.2, `E${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: `${ANGKA.gelasAwal} → ${ANGKA.gelasBandung}`, chipAt: sIn + 0.6});
    card(sIn, endOf('b2h') + 0.1, 'Stok langsung turun', MINT_C, 'atas');
  }
  // b2i: umpan: tutup cup minus 64
  {
    cam(S.b2i + 0.55, `${A}:A${R_T - 4}:E${R_T + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    cam(S.b2i - 0.2, 'wide', 0.3, 'atas');
    scroll(S.b2i - 0.05, scrollTo(R_T), 0.5);
    select(S.b2i, IDLE);
    const minusAt = t('b2i', 'minus', 0, -0.2);
    card(S.b2i, minusAt, 'Tutup cup di bawahnya', LAV, 'atas');
    mark(minusAt, endOf('b2i') + 0.3, `E${R_T}`, {color: '#d93025', fill: 'rgba(217,48,37,0.14)', w: 3, chip: String(ANGKA.tutupMinus), chipAt: minusAt + 0.1});
    card(minusAt, endOf('b2i') + 0.1, 'Minus 64?', PEACH, 'atas');
  }

  // ===================================================================== BAB 3: STOK MINUS
  chapter(chapterStart('b3a'), 'Stok minus', 'rumusnya bener, datanya?', 'peringatan', '#ffe3d4', '#d9693e');
  // b3a: alarm format bersyarat
  {
    const rumusAt = t('b3a', 'rumus', 0, -0.2);
    const pasangAt = t('b3a', 'pasang', 0, -0.1);
    const bersyaratAt = t('b3a', 'bersyarat', 0, -0.3);
    const kustomAt = t('b3a', 'kustom', 0, -0.2);
    const bawahAt = t('b3a', 'bawah', 0, -0.2);
    const merahAt = t('b3a', 'merah', 0, -0.1);
    cam(S.b3a - 0.2, `${A}:A${R_T - 4}:E${R_T + 4}`, 0.01, 'atas', {zmaxL: 1.8});
    clickCell(S.b3a - 0.05, `C${R_T}`, 0.25);
    card(S.b3a, pasangAt, 'Rumusnya bener', MINT_C, 'atas');
    mark(S.b3a, pasangAt, `C${R_T}`, {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3, chip: 'rumus bener ✓', chipAt: S.b3a + 0.2});
    // blok A2:E58 lalu panel
    cam(pasangAt - 0.2, `${A}:A${R_T - 4}:E${R_T + 4}`, 0.01, 'atas', {zmaxL: 1.8});
    select(pasangAt - 0.2, 'A2', `E${LAST_B}`);
    card(pasangAt, kustomAt, 'Pasang alarm', PEACH, 'atas');
    const itemAt = pickMenu(Math.max(pasangAt, bersyaratAt - 0.5), 'Format', 'Conditional formatting');
    s.at(itemAt);
    ev('sheet.cfpanel', {id: 'r1'}, merahAt + 2.2 - itemAt);
    camPanel(itemAt);
    s.at(itemAt + 0.05);
    ev('sheet.cf', {id: 'r1', field: 'range', text: `A2:E${LAST_B}`}, 0.05);
    s.at(kustomAt - 0.3).cur(`${A}:cfcond`, 0.25).click(0);
    s.at(kustomAt);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: sec(0.4)}, 0.75);
    s.at(kustomAt + 0.5).cur(`${A}:cfitem:Custom formula is`, 0.22).click(0);
    card(kustomAt, bawahAt, 'Rumus kustom', LAV, 'atas');
    s.at(bawahAt - 0.3).cur(`${A}:cfvalue`, 0.25).click(0);
    s.at(bawahAt - 0.2);
    ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_MINUS, typeD: sec(Math.max(0.8, merahAt - bawahAt))}, merahAt - bawahAt + 0.3);
    const fillAt = merahAt + 0.35;
    s.at(fillAt - 0.3).cur(`${A}:cffill`, 0.25).click(0);
    s.at(fillAt);
    ev('sheet.cfpalette', {id: 'r1', pick: CORAL, hoverAt: sec(0.4)}, 0.75);
    s.at(fillAt + 0.4).cur(`${A}:cfsw:${CORAL}`, 0.22).click(0);
    s.at(fillAt + 1.0).cur(`${A}:cfdone`, 0.25).click(0);
    s.at(fillAt + 1.1);
    ev('sheet.cfpress', {btn: 'done'}, 0.25);
    card(bawahAt, fillAt + 1.2, 'Di bawah nol → merah', PEACH, 'atas');
    const done = fillAt + 1.4;
    select(done, IDLE);
    scroll(done + 0.1, scrollTo(R_T), 0.6);
    cam(done + 0.75, `${A}:A${R_T - 4}:E${R_T + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    rest(done + 0.7, `J${R_T + 2}`, 0.3);
    card(done + 0.2, endOf('b3a') + 0.1, 'Cuma 1 baris merah', PEACH, 'atas');
    void rumusAt;
  }
  // b3b: masuknya cuma opname
  {
    const masukAt = t('b3b', 'masuknya', 0, -0.1);
    const opnameAt = t('b3b', 'opname', 0, -0.1);
    const keluarAt = t('b3b', 'keluarnya', 0, -0.1);
    const nyasarAt = t('b3b', 'nyasar', 0, -0.35);
    const end = endOf('b3b') + 0.2;
    cam(S.b3b - 0.15, `${A}:A${R_T - 4}:E${R_T + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    card(S.b3b, end, 'Masuk cuma opname', LAV, 'atas');
    mark(masukAt, nyasarAt, `C${R_T}`, {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'opname', chipAt: opnameAt - 0.1});
    mark(keluarAt, end, `D${R_T}`, {color: '#e98a5f', fill: 'rgba(255,200,175,0.28)', w: 3, chip: String(ANGKA.tutupKeluar), chipAt: keluarAt + 0.1});
    mark(nyasarAt, end, `C${R_T}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: '?', chipAt: nyasarAt + 0.1});
  }
  // b3c: saring "tutup" di Transaksi
  {
    const tutupAt = t('b3c', 'tutup', 0, -0.3);
    const ketemuAt = t('b3c', 'ketemu', 0, -0.1);
    const namanyaAt = t('b3c', 'namanya', 0, -0.2);
    const kodenyaAt = t('b3c', 'kodenya', 0, -0.1);
    const end = endOf('b3c') + 0.2;
    const inTab = goTab(S.b3c, T.trans);
    select(inTab + 0.01, IDLE);
    scroll(inTab + 0.01, 0, 0.01);
    s.at(inTab + 0.02);
    ev('sheet.filterview', {range: `A1:F${LAST_T}`, rows: null});
    const cfAt = Math.max(inTab + 0.55, tutupAt - 1.15);
    const cfD = 2.35;
    cam(inTab + 0.05, `${A}:A1:F8`, 0.4, 'atas', {zmaxL: 1.7});
    card(S.b3c, cfAt + cfD, 'Saring "tutup"', LAV, 'atas');
    s.at(cfAt - 0.35).cur(`${A}:F1@r`, 0.3).click(0.03);
    cam(cfAt - 0.1, `${A}:fcpop:F1+${A}:F1`, 0.4, 'bawah', {zmaxL: 1.8});
    s.at(cfAt);
    ev('sheet.condfilter', {ref: 'F1', cond: 'Text contains', text: 'tutup', dropAt: sec(0.45), pickAt: sec(0.95), typeAt: sec(1.2), typeD: sec(0.5), okAt: sec(2.1)}, cfD);
    s.at(cfAt + 0.45 - 0.22).cur(`${A}:fcdrop:F1`, 0.2).click(0.03);
    s.at(cfAt + 0.95 - 0.22).cur(`${A}:fcopt:F1:Text contains`, 0.2).click(0.03);
    s.at(cfAt + 1.2 - 0.22).cur(`${A}:fctext:F1`, 0.2).click(0.03);
    s.at(cfAt + 2.1 - 0.22).cur(`${A}:fcok:F1`, 0.2).click(0.03);
    const okAt = cfAt + cfD;
    s.at(okAt);
    ev('sheet.filterview', {range: `A1:F${LAST_T}`, col: 'F', rows: TUTUP_ROWS});
    s.at(okAt + 0.05).cur('rect:1500,800,1,1', 0.3);
    cam(okAt, `${A}:A1:F4`, 0.4, 'atas', {zmaxL: 1.8});
    card(Math.max(okAt, ketemuAt), kodenyaAt, 'Nama ngga cocok', PEACH, 'atas');
    mark(Math.max(okAt + 0.1, ketemuAt), end, 'F2', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'tutup cup', chipAt: Math.max(okAt + 0.2, ketemuAt + 0.1)});
    mark(namanyaAt, end, 'C2', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'gelas cup?', chipAt: namanyaAt + 0.15});
    card(kodenyaAt, end, 'Kode lama', PEACH, 'atas');
    mark(kodenyaAt, end, 'B2', {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'kode lama', chipAt: kodenyaAt + 0.2});
  }
  // b3d: ganti kode, 36 dan 62
  {
    const gantiAt = t('b3d', 'ganti', 0, -0.1);
    const hilangAt = t('b3d', 'merahnya', 0, -0.15);
    const tutupAt = t('b3d', 'tutup', 1, -0.15);
    const gelasAt = t('b3d', 'gelas', 0, -0.15);
    const clickAt = S.b3d + 0.3;
    cam(S.b3d - 0.1, `${A}:A1:C3`, 0.35, 'atas', {zmaxL: 1.9});
    card(S.b3d, hilangAt, 'Ganti: PK-008', LAV, 'atas');
    clickCell(clickAt, 'B2', 0.25);
    const typeStart = Math.max(gantiAt + 0.2, clickAt + 0.4);
    const typeD = Math.max(0.9, hilangAt - typeStart - 0.5);
    s.at(typeStart);
    ev('sheet.type', {ref: 'B2', from: GELAS.kode, text: KODE_TUTUP_BARU, typeD: sec(typeD), cancel: true, enter: false}, typeD + 0.25);
    s.at(typeStart + typeD + 0.25);
    ev('sheet.set', {ref: `B${ROW_SALAH}`, text: KODE_TUTUP_BARU, flash: true});
    mark(typeStart + typeD + 0.3, hilangAt + 0.6, 'C2', {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3, chip: 'Tutup Cup', chipAt: typeStart + typeD + 0.4});
    // tab Stok: merah hilang, tutup 36, gelas 62
    const flipAt = Math.max(hilangAt - 0.2, typeStart + typeD + 0.9);
    s.at(flipAt - 0.05);
    ev('sheet.filterview', {off: true});
    const inStok = goTab(flipAt, T.stok);
    select(inStok + 0.01, IDLE);
    scroll(inStok + 0.01, scrollTo(R_T), 0.01);
    cam(inStok + 0.05, `${A}:A${R_T - 3}:E${R_T + 3}`, 0.35, 'atas', {zmaxL: 1.8});
    card(flipAt, tutupAt, 'Merahnya hilang', MINT_C, 'atas');
    s.at(inStok + 0.3);
    ev('sheet.roll', {from: {[`E${R_T}`]: ANGKA.tutupMinus}}, 0.7);
    mark(Math.max(inStok + 0.9, tutupAt), end3d(), `E${R_T}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: String(ANGKA.tutup), chipAt: Math.max(inStok + 1.0, tutupAt + 0.1)});
    card(tutupAt, gelasAt, 'Tutup: 36', MINT_C, 'atas');
    // gelas 162 -> 62
    scroll(gelasAt - 0.2, 0, 0.4);
    cam(gelasAt - 0.2, `${A}:A${R_G - 4}:E${R_G + 4}`, 0.4, 'atas', {zmaxL: 1.8});
    s.at(gelasAt + 0.1);
    ev('sheet.roll', {from: {[`E${R_G}`]: ANGKA.gelasBandung}}, 0.7);
    mark(gelasAt + 0.2, end3d(), `E${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: `${ANGKA.gelasBandung} → ${ANGKA.gelas}`, chipAt: gelasAt + 0.4});
    card(gelasAt, end3d(), 'Gelas: 162 → 62', PEACH, 'atas');
    function end3d() {
      return endOf('b3d') + 0.2;
    }
  }
  // b3e: betulin catatan, bukan hasil; lirik kolom Nama
  {
    const stokAt = t('b3e', 'stok', 1, -0.2);
    const tertimpaAt = t('b3e', 'ketimpa', 0, -0.2);
    const liriAt = t('b3e', 'lirik', 0, -0.2);
    cam(S.b3e - 0.35, 'wide', 0.3, 'atas');
    scroll(S.b3e - 0.3, scrollTo(R_T), 0.4);
    cam(S.b3e + 0.2, `${A}:A${R_T - 3}:E${R_T + 3}`, 0.4, 'atas', {zmaxL: 1.8});
    card(S.b3e, stokAt, 'Betulin catatannya', MINT_C, 'atas');
    card(stokAt, liriAt, 'Ketik di Stok = rumus ketimpa', PEACH, 'atas', 48);
    clickCell(stokAt + 0.1, `E${R_T}`, 0.25);
    s.at(stokAt + 0.45);
    ev('sheet.type', {ref: `E${R_T}`, text: '36', cancel: true, typeD: sec(0.3)}, Math.max(1.0, tertimpaAt - stokAt));
    mark(tertimpaAt, liriAt, `E${R_T}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'rumus hilang', chipAt: tertimpaAt + 0.1});
    s.at(liriAt - 0.2);
    ev('sheet.select', {a: IDLE});
    const tIn = goTab(liriAt - 0.2, T.trans);
    scroll(tIn + 0.02, 0, 0.01);
    select(tIn + 0.02, IDLE);
    cam(tIn + 0.05, `${A}:A1:F9`, 0.4, 'atas', {zmaxL: 1.7});
    mark(liriAt + 0.2, endOf('b3e') + 0.2, 'C1:C9', {color: PURPLE, fill: 'rgba(196,182,245,0.22)', w: 3, chip: 'lirik Nama', chipAt: liriAt + 0.35});
    card(liriAt, endOf('b3e') + 0.1, 'Nama ngga cocok = kode salah', LAV, 'atas', 48);
  }
  // b3f: umpan bab 4
  {
    cam(S.b3f - 0.1, 'wide', 0.45, 'atas');
    card(S.b3f, endOf('b3f') + 0.1, 'Stok benar. Kapan beli lagi?', BUTTER, 'atas', 48);
  }

  // ===================================================================== BAB 4: KAPAN BELI LAGI
  chapter(chapterStart('b4a'), 'Beli lagi', 'kapan harus pesan?', 'jam', '#fff3c4', '#b08800');
  // b4a: tiga angka
  {
    const pakaiAt = t('b4a', 'pemakaian', 0, -0.2);
    const sisaAt = t('b4a', 'sisa', 1, -0.2);
    const titikAt = t('b4a', 'titik', 0, -0.2);
    const tIn = chapterStart('b4a') + 1.0;
    cutTab(tIn, T.stok);
    s.at(tIn + 0.05);
    ev('sheet.scroll', {top: 0}, 0.01);
    select(tIn + 0.06, IDLE);
    cam(tIn + 0.05, `${A}:A1:I10`, 0.01, 'atas', {zmaxL: 1.6});
    card(S.b4a, pakaiAt, 'Stok 62: aman atau ngga?', PEACH, 'atas');
    s.at(pakaiAt - 0.1);
    ev('sheet.set', {ref: 'F1', text: 'Pakai/hari'});
    s.at(sisaAt - 0.1);
    ev('sheet.set', {ref: 'G1', text: 'Sisa hari'});
    s.at(titikAt - 0.1);
    ev('sheet.set', {ref: 'H1', text: 'Titik pesan'});
    ev('sheet.format', {range: 'F1:I1', style: HEAD});
    card(pakaiAt, sisaAt, 'Pakai per hari', LAV, 'atas');
    card(sisaAt, titikAt, 'Sisa berapa hari', MINT_C, 'atas');
    card(titikAt, endOf('b4a') + 0.1, 'Titik pesan ulang', BUTTER, 'atas');
    mark(pakaiAt, sisaAt, 'F1', {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3});
    mark(sisaAt, titikAt, 'G1', {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3});
    mark(titikAt, endOf('b4a') + 0.2, 'H1', {color: '#b08800', fill: 'rgba(255,224,138,0.35)', w: 3});
  }
  // b4b: hari berjalan + pakai/hari
  {
    const totalAt = t('b4b', 'total', 0, -0.1);
    const harinyaAt = t('b4b', 'harinya', 0, -0.2);
    const gelasAt = t('b4b', 'gelas', 0, -0.2);
    cam(S.b4b - 0.1, `${A}:F1:L6`, 0.4, 'mid', {zmaxL: 1.7});
    s.at(harinyaAt - 0.15);
    ev('sheet.set', {ref: 'K1', text: 'Hari berjalan'});
    clickCell(harinyaAt, 'L1', 0.3);
    type(harinyaAt + 0.4, 'L1', F_HARI, 1.2, gelasAt - 0.2);
    code(harinyaAt, gelasAt, F_HARI, 'hari berjalan (dari tanggal Transaksi)', LAV, 36);
    card(S.b4b, harinyaAt, 'Pakai/hari = Keluar ÷ hari', LAV, 'atas');
    card(harinyaAt, gelasAt, 'Hari dihitung otomatis', MINT_C, 'atas');
    // F2 ditarik
    const fAt = gelasAt - 0.3;
    cam(fAt, `${A}:A${R_G - 4}:I${R_G + 4}`, 0.4, 'atas', {zmaxL: 1.6});
    clickCell(fAt + 0.3, 'F2', 0.3);
    type(fAt + 0.7, 'F2', F_PAKAI(2), 0.7, fAt + 1.5);
    const fill = dblFill(fAt + 1.7, 'F', 2, LAST_B, 0.4);
    scroll(fill, 0, 0.1);
    mark(fill + 0.2, endOf('b4b') + 0.2, `F${R_G}`, {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: `${dec(ANGKA.gelasPakai)}/hari`, chipAt: fill + 0.3});
    card(gelasAt, endOf('b4b') + 0.1, `Gelas cup: ${dec(ANGKA.gelasPakai)} per hari`, BUTTER, 'atas');
  }
  // b4c: sisa hari
  {
    const gelasAt = t('b4c', 'gelas', 0, -0.2);
    const tutupAt = t('b4c', 'tutup', 0, -0.2);
    cam(S.b4c - 0.1, `${A}:A${R_G - 4}:I${R_G + 4}`, 0.01, 'atas', {zmaxL: 1.6});
    clickCell(S.b4c + 0.05, 'G2', 0.3);
    type(S.b4c + 0.4, 'G2', F_SISA(2), 1.0, S.b4c + 1.5);
    dblFill(S.b4c + 1.8, 'G', 2, LAST_B, 0.4);
    card(S.b4c, gelasAt, 'Sisa hari = stok ÷ pakai', MINT_C, 'atas');
    code(S.b4c + 0.4, tutupAt, F_SISA(2), 'sisa hari di G2', MINT_C, 36);
    mark(gelasAt, endOf('b4c') + 0.2, `G${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: `${dec(ANGKA.gelasSisa)} hari`, chipAt: gelasAt + 0.1});
    card(gelasAt, tutupAt, `Gelas: ${dec(ANGKA.gelasSisa)} hari`, BUTTER, 'atas');
    scroll(tutupAt - 0.3, scrollTo(R_T), 0.5);
    cam(tutupAt - 0.25, `${A}:A${R_T - 3}:I${R_T + 3}`, 0.4, 'atas', {zmaxL: 1.6});
    mark(tutupAt, endOf('b4c') + 0.2, `G${R_T}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: `${dec(ANGKA.tutupSisa)} hari`, chipAt: tutupAt + 0.1});
    card(tutupAt, endOf('b4c') + 0.1, `Tutup: ${dec(ANGKA.tutupSisa)} hari`, PEACH, 'atas');
  }
  // b4d: lead time di tab Kategori
  {
    const leadAt = t('b4d', 'lead', 0, -0.2);
    const kemasanAt = t('b4d', 'kemasan', 0, -0.2);
    const catatAt = t('b4d', 'catat', 0, -0.2);
    const tabIn = goTab(S.b4d - 0.1, T.kat);
    select(tabIn + 0.02, IDLE);
    cam(tabIn + 0.05, `${A}:A1:D9`, 0.4, 'atas', {zmaxL: 1.9});
    card(S.b4d, leadAt, 'Pesan hari ini, tiba nanti', PEACH, 'atas');
    s.at(catatAt - 0.1);
    ev('sheet.paste', {set: 'lead'}, Math.max(0.9, endOf('b4d') - catatAt));
    card(leadAt, kemasanAt, 'Lead time = waktu tunggu', LAV, 'atas');
    card(kemasanAt, endOf('b4d') + 0.1, 'Kemasan: 7 hari', MINT_C, 'atas');
    mark(kemasanAt, endOf('b4d') + 0.3, 'D7', {color: '#b08800', fill: 'rgba(255,224,138,0.4)', w: 3, chip: '7 hari', chipAt: kemasanAt + 0.2});
    mark(catatAt + 1.4, endOf('b4d') + 0.3, 'D1', {color: PURPLE, w: 2, chip: 'contoh', chipAt: catatAt + 1.5});
  }
  // b4e: titik pesan ulang
  {
    const titikAt = t('b4e', 'titik', 0, -0.2);
    const dikaliAt = t('b4e', 'dikali', 0, -0.2);
    const bulatinAt = t('b4e', 'dibulatin', 0, -0.2);
    const xAt = t('b4e', 'xlookup', 0, -0.2);
    const gelasAt = t('b4e', 'gelas', 0, -0.25);
    const stoknyaAt = t('b4e', 'stoknya', 0, -0.2);
    const tIn = goTab(S.b4e - 0.1, T.stok);
    scroll(tIn + 0.02, 0, 0.01);
    select(tIn + 0.02, IDLE);
    cam(tIn + 0.05, `${A}:A1:I9`, 0.4, 'mid', {zmaxL: 1.6});
    clickCell(titikAt + 0.1, 'H2', 0.3);
    type(dikaliAt - 0.1, 'H2', F_TITIK(2), Math.max(1.4, gelasAt - dikaliAt - 0.5), gelasAt - 0.2);
    code(dikaliAt - 0.1, stoknyaAt, F_TITIK(2), 'titik pesan ulang di H2', LAV, 34);
    card(S.b4e, dikaliAt, 'Titik pesan ulang', LAV, 'atas');
    card(dikaliAt, xAt, 'Pakai/hari × lead time', BUTTER, 'atas');
    card(bulatinAt, xAt, 'Dibulatkan ke atas', MINT_C, 'atas');
    card(xAt, gelasAt, 'Lead time dari 2 huruf kode', LAV, 'atas');
    const fill = dblFill(gelasAt - 0.1, 'H', 2, LAST_B, 0.4);
    cam(fill, `${A}:A${R_G - 3}:I${R_G + 3}`, 0.4, 'mid', {zmaxL: 1.6});
    mark(fill + 0.2, endOf('b4e') + 0.2, `H${R_G}`, {color: '#b08800', fill: 'rgba(255,224,138,0.4)', w: 3, chip: String(ANGKA.gelasTitik), chipAt: fill + 0.3});
    mark(stoknyaAt, endOf('b4e') + 0.2, `E${R_G}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: `${ANGKA.gelas} < ${ANGKA.gelasTitik}`, chipAt: stoknyaAt + 0.1});
    card(gelasAt, endOf('b4e') + 0.1, `Titik ${ANGKA.gelasTitik} · stok ${ANGKA.gelas} → pesan`, PEACH, 'atas', 48);
  }
  // b4f: status IF + warna pastel
  {
    const minusAt = t('b4f', 'minus', 0, -0.2);
    const samaAt = t('b4f', 'sama', 0, -0.2);
    const selainAt = t('b4f', 'selain', 0, -0.2);
    const warnaAt = t('b4f', 'warna', 0, -0.2);
    cam(S.b4f - 0.1, `${A}:A1:I9`, 0.4, 'mid', {zmaxL: 1.6});
    clickCell(S.b4f + 0.1, 'I2', 0.3);
    type(S.b4f + 0.5, 'I2', F_STATUS(2), Math.max(1.4, warnaAt - S.b4f - 0.8), warnaAt - 0.3);
    code(S.b4f + 0.5, warnaAt, F_STATUS(2), 'status di I2', LAV, 34);
    card(S.b4f, minusAt, 'Status pakai IF', LAV, 'atas');
    card(minusAt, samaAt, 'Minus → Cek data', BUTTER, 'atas');
    card(samaAt, selainAt, 'Di bawah titik → Beli Lagi', PEACH, 'atas');
    card(selainAt, warnaAt, 'Selain itu → Aman', MINT_C, 'atas');
    const fill = dblFill(warnaAt - 0.2, 'I', 2, LAST_B, 0.4);
    s.at(fill);
    ev('sheet.validate', {range: 'I2:I500', kind: 'list', options: ['Aman', 'Beli Lagi', 'Cek data'], colors: {Aman: MINT, 'Beli Lagi': PEACH_CHIP, 'Cek data': BUTTER_CHIP}});
    card(warnaAt, endOf('b4f') + 0.1, 'Warna pastel biar kelihatan', LAV, 'atas');
    cam(fill + 0.1, `${A}:A${R_G - 3}:I${R_G + 3}`, 0.4, 'atas', {zmaxL: 1.6});
    mark(fill + 0.3, endOf('b4f') + 0.3, `I${R_G}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.28)', w: 3});
  }
  // b4g: tab Belanja: SORT(FILTER)
  {
    const filterAt = t('b4g', 'filter', 0, -0.2);
    const sortAt = t('b4g', 'sort', 0, -0.2);
    const manualAt = t('b4g', 'disalin', 0, -0.3);
    const tabIn = goTab(S.b4g - 0.1, T.belanja);
    select(tabIn + 0.02, IDLE);
    cam(tabIn + 0.05, `${A}:A1:I9`, 0.4, 'mid', {zmaxL: 1.6});
    s.at(tabIn + 0.1);
    for (const [ref, text] of Object.entries(belanjaCells())) if (ref !== 'A2' && /^[A-I]1$/.test(ref)) ev('sheet.set', {ref, text});
    clickCell(filterAt - 0.2, 'A2', 0.3);
    type(filterAt, 'A2', F_BELANJA, Math.max(1.5, manualAt - filterAt - 0.6), manualAt - 0.3);
    code(filterAt, manualAt, F_BELANJA, 'daftar belanja otomatis', LAV, 34);
    card(S.b4g, filterAt, 'Tab Belanja', LAV, 'atas');
    card(filterAt, sortAt, 'FILTER = hanya Beli Lagi', PEACH, 'atas');
    card(sortAt, manualAt, 'SORT = paling cepat habis', MINT_C, 'atas');
    card(manualAt, endOf('b4g') + 0.1, `${BELI.sebelum} barang, ngga disalin manual`, BUTTER, 'atas', 48);
    mark(manualAt + 0.2, endOf('b4g') + 0.3, `A2:I${1 + BELANJA.length}`, {color: PURPLE, fill: 'rgba(196,182,245,0.12)', w: 2});
  }
  // b4h: catatan perkiraan
  {
    const perkiraanAt = t('b4h', 'perkiraan', 0, -0.2);
    const pengamanAt = t('b4h', 'pengaman', 0, -0.2);
    cam(S.b4h - 0.1, `${A}:A1:I9`, 0.01, 'atas', {zmaxL: 1.6});
    card(S.b4h, perkiraanAt, 'Satu catatan', LAV, 'atas');
    card(perkiraanAt, pengamanAt, 'Perkiraan, bukan ramalan', PEACH, 'atas');
    card(pengamanAt, endOf('b4h') + 0.1, '+ stok pengaman 2 hari', MINT_C, 'atas');
  }

  // ===================================================================== CEK HASIL: DATA BARU MASUK
  chapter(chapterStart('c1'), 'Cek hasil', 'data baru masuk', 'berhasil', '#c8efdc', GREEN);
  // c1: dua baris surat jalan 16 Des
  {
    const duaAt = t('c1', 'dua', 1, -0.2);
    const tutupAt = t('c1', 'tutup', 0, -0.2);
    const catatAt = t('c1', 'catat', 0, -0.2);
    const tIn = chapterStart('c1') + 1.0;
    cutTab(tIn, T.trans);
    s.at(tIn + 0.05);
    ev('sheet.scroll', {top: scrollTo(LAST_T + 3, 12)}, 0.01);
    select(tIn + 0.06, IDLE);
    cam(tIn + 0.05, `${A}:A${LAST_T - 6}:F${ROW_SORE[1] + 2}`, 0.01, 'atas', {zmaxL: 1.7});
    card(S.c1, catatAt, 'Surat jalan 16 Des', LAV, 'atas');
    s.at(catatAt);
    ev('sheet.set', {ref: `A${ROW_SORE[0]}`, text: trxRowCells(ROW_SORE[0], SORE[0])[`A${ROW_SORE[0]}`], flash: true});
    for (const [i, x] of SORE.entries())
      for (const [ref, text] of Object.entries(trxRowCells(ROW_SORE[i], x))) {
        s.at(i === 0 ? catatAt + 0.05 : Math.max(catatAt + 0.9, tutupAt + 0.4));
        ev('sheet.set', {ref, text, flash: true});
      }
    mark(catatAt + 0.2, endOf('c1') - 0.3, `A${ROW_SORE[0]}:F${ROW_SORE[1]}`, {color: PURPLE, fill: 'rgba(196,182,245,0.22)', w: 3});
    card(catatAt, endOf('c1') - 0.6, 'Catat 2 baris Masuk', MINT_C, 'atas');
    // tab Stok: gelas 62 -> 262, tutup 36 -> 186
    const sIn = goTab(endOf('c1') - 1.4, T.stok);
    scroll(sIn + 0.02, 0, 0.01);
    select(sIn + 0.02, IDLE);
    cam(sIn + 0.05, `${A}:A${R_G - 3}:I${R_G + 3}`, 0.4, 'atas', {zmaxL: 1.6});
    s.at(sIn + 0.3);
    ev('sheet.roll', {from: {[`E${R_G}`]: ANGKA.gelas}}, 0.7);
    mark(sIn + 0.4, endOf('c1') + 0.4, `E${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.35)', w: 3, chip: `${ANGKA.gelas} → ${ANGKA.gelasSore}`, chipAt: sIn + 0.5});
    mark(sIn + 0.4, endOf('c1') + 0.4, `I${R_G}`, {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3});
    void duaAt;
  }
  // c2: aman, daftar belanja menyusut, hari 15 -> 16
  {
    const amanAt = t('c2', 'aman', 0, -0.2);
    const belanjaAt = t('c2', 'belanja', 0, -0.2);
    const harinyaAt = t('c2', 'harinya', 0, -0.2);
    card(S.c2, belanjaAt, 'Dua-duanya Aman', MINT_C, 'atas');
    const bIn = goTab(belanjaAt - 0.3, T.belanja);
    select(bIn + 0.02, IDLE);
    cam(bIn + 0.05, `${A}:A1:I9`, 0.4, 'atas', {zmaxL: 1.6});
    card(belanjaAt, harinyaAt, `Daftar: ${BELI.sebelum} → ${BELI.sesudah} barang`, BUTTER, 'atas');
    const sIn = goTab(harinyaAt - 0.4, T.stok);
    select(sIn + 0.02, IDLE);
    cam(sIn + 0.05, `${A}:K1:L1`, 0.4, 'atas', {zmaxL: 1.9});
    s.at(sIn + 0.3);
    ev('sheet.roll', {from: {L1: ANGKA.hari}}, 0.7);
    mark(sIn + 0.3, endOf('c2') + 0.3, 'L1', {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: `${ANGKA.hari} → ${ANGKA.hariSore}`, chipAt: sIn + 0.4});
    card(harinyaAt, endOf('c2') + 0.1, 'Hari berjalan ikut nambah', LAV, 'atas');
    void amanAt;
  }
  // c3: kode ngawur ditolak, kode kembar ditolak
  {
    const ngawurAt = t('c3', 'sembilan', 0, -0.4);
    const tolakAt = t('c3', 'ditolak', 0, -0.25);
    const kembarAt = t('c3', 'kembar', 0, -0.2);
    const tIn = goTab(S.c3 - 0.1, T.trans);
    scroll(tIn + 0.02, scrollTo(ROW_NGAWUR + 1, 10), 0.01);
    select(tIn + 0.02, IDLE);
    cam(tIn + 0.05, `${A}:A${ROW_SORE[0] - 3}:F${ROW_NGAWUR + 1}`, 0.4, 'atas', {zmaxL: 1.7});
    card(S.c3, ngawurAt, 'Kasir salah ketik', PEACH, 'atas');
    clickCell(ngawurAt - 0.05, `B${ROW_NGAWUR}`, 0.3);
    s.at(ngawurAt + 0.35);
    ev('sheet.type', {ref: `B${ROW_NGAWUR}`, text: KODE_NGAWUR, cancel: true, typeD: sec(0.4)}, Math.max(0.9, tolakAt - ngawurAt));
    reject(tolakAt, 'Kode PK-999 tidak ada di master.', Math.max(1.0, kembarAt - tolakAt - 0.1), `${A}:A${ROW_SORE[0] - 3}:F${ROW_NGAWUR + 1}`, 1.7);
    card(tolakAt, kembarAt, 'PK-999 ditolak', PEACH, 'atas');
    const mIn = goTab(kembarAt - 0.1, T.master);
    scroll(mIn + 0.02, scrollTo(ROW_BARU + 1, 8), 0.01);
    select(mIn + 0.02, IDLE);
    cam(mIn + 0.05, `${A}:A${ROW_BARU - 5}:D${ROW_BARU + 3}`, 0.4, 'atas', {zmaxL: 1.8});
    clickCell(mIn + 0.4, `A${ROW_BARU + 1}`, 0.3);
    s.at(mIn + 0.8);
    ev('sheet.type', {ref: `A${ROW_BARU + 1}`, text: GELAS.kode, cancel: true, typeD: sec(0.4)}, 0.6);
    reject(mIn + 1.4, `Kode ${GELAS.kode} sudah dipakai.`, Math.max(1.0, endOf('c3') + 0.2 - (mIn + 1.4)));
    card(kembarAt, endOf('c3') + 0.1, 'Kode kembar juga ditolak', PEACH, 'atas');
  }

  // ===================================================================== BADGE BAB (kiri atas)
  const sesi: [Key, Key | null, string, string, string, string][] = [
    ['b1a', 'b2a', 'Master barang', 'table', '#d6f2e6', '#2f9a6e'],
    ['b2a', 'b3a', 'Catat & stok', 'list', '#e7e0fb', PURPLE],
    ['b3a', 'b4a', 'Stok minus', 'search', '#ffe3d4', '#d9693e'],
    ['b4a', 'c1', 'Beli lagi', 'clock', '#fff3c4', '#b08800'],
    ['c1', 'r1', 'Cek hasil', 'check', '#d6f2e6', '#2f9a6e'],
  ];
  for (const [a, b, title, icon, tint, accent] of sesi) {
    const from = chapterStart(a) + CH - 0.35;
    const to = b === 'r1' ? endOf('c3') + 0.1 : chapterStart(b!) + 0.4;
    badge(from, to, title, icon, tint, accent);
  }

  // ===================================================================== RANGKUMAN & CTA
  {
    const rBg = S.r1 - 0.3;
    kinbg(rBg, S.r2 - 0.1);
    s.at(rBg).sfx('whoosh', 0.4);
    const satuAt = t('r1', 'satu', 0, -0.15);
    const duaAt = t('r1', 'dua', 0, -0.15);
    const tigaAt = t('r1', 'tiga', 0, -0.15);
    const empatAt = t('r1', 'empat', 0, -0.15);
    const rEnd = S.r2 - 0.15;
    kin(S.r1, satuAt, ['Stok gudang', 'otomatis'], {otomatis: '#c8efdc'}, 120, 340);
    kin(satuAt, duaAt, ['Kode unik', {t: 'COUNTIF · merah · tolak', s: 76}], {unik: '#c8efdc'}, 112, 330);
    kin(duaAt, tigaAt, ['Satu tabel', {t: 'stok dari SUMIFS', s: 76}], {satu: '#d9d2fa'}, 112, 330);
    kin(tigaAt, empatAt, ['Minus = alarm', {t: 'betulin catatannya', s: 76}], {alarm: '#ffd3bf'}, 112, 330);
    kin(empatAt, rEnd, ['Kapan beli lagi', {t: 'pakai/hari × lead time', s: 76}], {beli: '#ffe9a8'}, 108, 330);
    const askAt = t('r2', 'barang', 0, -0.15);
    const komenAt = t('r2', 'tulis', 0, -0.1);
    const nextAt = t('r2', 'video', 0, -0.1);
    kinbg(S.r2 - 0.1, END + HOLD);
    s.at(askAt).cap('Barang apa yang sering salah catat?', komenAt - askAt, {style: 'hero', tone: 'light', size: 92, top: 360});
    s.at(komenAt).cap('Tulis di komentar', nextAt - komenAt, {style: 'hero', tone: 'light', sub: 'Subscribe biar ngga ketinggalan', size: 104, top: 360});
    kin(nextAt, END + HOLD, ['Berikutnya:', {t: 'Kartu stok · PO otomatis', s: 84}], {berikutnya: '#c8efdc'}, 104, 330);
    lottie(komenAt - 0.1, END + HOLD, 'lonceng', {x: 960, y: 760, size: 220, loop: true});
    s.at(komenAt).sfx('chime', 0.4);
  }

  // subtitle per kata (≤ 6 kata per baris, angka sebagai digit)
  for (const k of KEYS) {
    for (const c of chunkWords(subWords(words(k)), 6)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'stokgudang',
    name: 'Stok Gudang Otomatis (COUNTIF, validasi, SUMIFS, stok minus, titik pesan, FILTER+SORT)',
    clock: 'Sel 09.00',
    locale: 'id',
    apps,
    windows,
    tail: HOLD,
    hideDock: true,
    formats: ['16x9'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/stokgudang/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const stokGudang = buildStokGudang();
// referensi agar impor tidak dianggap tak terpakai oleh uji tipe
void BELANJA;
void BELANJA_SORE;
void F_BARU;
void F_BELANJA;
void F_CARI;
void F_CEK;
void F_DUP;
void F_KE;
void F_KELUAR;
void F_MASUK;
void F_PAKAI;
void F_SISA;
void F_STATUS;
void F_STOK;
void F_TITIK;
void LAST_B;
void SKY;
void PEACH_CHIP;
void stokAwal;
void ROW_TUTUP;
void transCells;
void TRANSAKSI;
void TUTUP;
void KODE_TUTUP_BARU;

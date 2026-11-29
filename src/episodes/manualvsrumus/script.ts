// Long 3 (YouTube, landscape saja): "Manual vs Rumus" (naskah/long-3-manual-vs-rumus.md, draf 2 "to the point").
// Hook = tur hasil akhir (file jadi), lalu tiga bab: tanggal kirim (L1-7), nomor HP + link WA (L1-8), dan bagi file ke tim
// (Share, riwayat edit, riwayat versi, proteksi). Cara manual tampil singkat di awal tiap bab (pil MANUAL + jam henti),
// skor/timer = papan `vsboard` di akhir bab (waktu = ilustrasi). Data dari episode HariKerja dan Teks (data.ts).
// Waktu adegan dari suara Achird (vo.json); kejadian visual disinkronkan ke kata yang diucapkan (t() ±0,5 dtk).
// Catatan produksi: layar terbelah dua desktop di naskah diganti pil MANUAL/RUMUS + papan skor (satu jendela),
// dan bonus IMPORTRANGE (b3n, urutan pangkas no. 1) tidak dipakai.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {CARD_SIZE_L, CARD_TOP_L, ZONE_L, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import {cellRectL, tabCfg, type SheetCfg, type SheetTab} from '../../apps/sheets/layout';
import {CHROME_H} from '../../apps/chrome/layout';
import type {WaCfg} from '../../apps/web/WaWeb';
import {SIDE} from '../../desktop/Versus';
import {fmtDmy, isErr} from '../../engine/formula';
import vo from './vo.json';
import voice from './voice.json';
import {
  BUDI,
  F_CHAT,
  F_INTL,
  F_KIRIM,
  F_KIRIM_IF,
  F_KIRIM_LEPAS,
  F_NAMA,
  F_SISA,
  F_SISA_IF,
  F_UNIK_MENTAH,
  F_UNIK_RAPI_N,
  F_WA1,
  F_WA2,
  F_WA3,
  F_WA_MID,
  INTL_REF,
  KAFE,
  LIBUR,
  LIBUR_LAST,
  MEMBER,
  MEMBER_SORE,
  M_LAST,
  M_SORE_LAST,
  NUM_ROWS,
  PESANAN,
  PREP_LAST,
  PROT_RANGE,
  P_LAST,
  P_ROWS,
  RUMAH,
  SITI,
  SORE,
  VALUE_MSG,
  WARUNG,
  calcMember,
  calcOf,
  liburPaste,
  memberCells,
  memberFinal,
  memberSorePaste,
  pesananCells,
  pesananFinal,
} from './data';

const A = 'sh';
const W = 'wa';
const LAV = '#e4ddfb';
const BUTTER = '#fff4c2';
const PEACH = '#ffe3d4';
const MINT_C = '#d6f2e6';
const SKY = '#d7ecff';
const CORAL_LINE = '#f29b7b';
const GREEN = '#1e9e6a';
const PURPLE = '#7a5fd3';
const ORANGE = '#e37400';
const CORAL_FILL = 'rgba(255,194,179,0.25)';

// ---------- nilai di layar: dihitung mesin rumus ----------
const FINAL = calcOf(pesananFinal());
const date = (ref: string) => {
  const v = FINAL.value(ref);
  if (typeof v !== 'number') throw new Error(`${ref} bukan tanggal: ${JSON.stringify(v)}`);
  return v;
};
export const KIRIM_KAFE = date(`D${KAFE.row}`);
export const KIRIM_WARUNG = date(`D${WARUNG.row}`);
const M_FINAL = calcMember(memberFinal());
const M_SORE = calcMember(memberFinal(M_SORE_LAST));
export const UNIK = {mentah: M_FINAL.value('G2') as number, rapi: M_FINAL.value('G3') as number, sore: M_SORE.value('G3') as number};
const STEP1 = calcMember({...memberCells(), ...Object.fromEntries(Array.from({length: M_LAST - 1}, (_, i) => [`D${i + 2}`, F_WA1(i + 2)]))});
export const ERR_ROWS = Array.from({length: M_LAST - 1}, (_, i) => i + 2).filter((r) => isErr(STEP1.value(`D${r}`)));
export const WA_BUDI = String(M_FINAL.value('D2'));
const PROT_MSG = 'You are trying to edit a protected cell or object. Please contact the spreadsheet owner to remove protection if you need to edit.';

// ---------- Google Sheets ----------
const menus = ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'];
const menuItems = {
  File: [
    {label: 'New'},
    {label: 'Open'},
    {label: 'Make a copy'},
    {label: 'Share', sub: true, children: ['Share with others', 'Publish to web']},
    {label: 'Email'},
    {label: 'Download'},
    {label: 'Version history', sub: true, children: ['Name current version', 'See version history']},
    {label: 'Settings'},
  ],
  Format: [{label: 'Theme'}, {label: 'Number', sub: true, children: ['Automatic', 'Plain text', 'Number', 'Percent', 'Currency', 'Date']}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Wrapping'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Clear formatting'}],
  Data: [{label: 'Sort sheet'}, {label: 'Sort range'}, {label: 'Create a filter'}, {label: 'Named ranges'}, {label: 'Protect sheets and ranges'}, {label: 'Data validation'}, {label: 'Data cleanup'}, {label: 'Split text to columns'}],
};
const pesananTab: SheetTab = {
  name: PESANAN,
  base: pesananCells(),
  pastes: {
    final: (() => {
      const c = pesananFinal();
      delete c.A1;
      return Object.fromEntries(Object.entries(c).filter(([k]) => /^[DE]/.test(k)));
    })(),
    awal: Object.fromEntries(P_ROWS.filter((r) => r !== KAFE).map((r) => [`D${r.row}`, r.admin])),
  },
  styles: [
    {range: 'A1:G1', style: {bold: true}},
    {range: `B2:B${PREP_LAST}`, style: {fmt: 'date'}},
    {range: `D2:D${PREP_LAST}`, style: {fmt: 'date'}},
    {range: `C2:C${PREP_LAST}`, style: {align: 'center'}},
    {range: `E2:E${PREP_LAST}`, style: {align: 'center'}},
    {range: INTL_REF, style: {fmt: 'date'}},
    {range: 'G1', style: {color: '#5f6368', italic: true, bold: false}},
  ],
  cols: [150, 112, 100, 116, 76, 24, 126],
  defColW: 80,
};
const liburTab: SheetTab = {
  name: LIBUR,
  base: {A1: 'Tanggal', B1: 'Keterangan'},
  pastes: {skb: liburPaste()},
  styles: [
    {range: 'A1:B1', style: {bold: true}},
    {range: `A2:A${LIBUR_LAST}`, style: {fmt: 'date'}},
  ],
  cols: [110, 200],
  defColW: 80,
  late: true,
};
const memberTab: SheetTab = {
  name: MEMBER,
  base: memberCells(),
  pastes: {
    final: Object.fromEntries(Object.entries(memberFinal()).filter(([k]) => /^[C-G]\d/.test(k) && k !== 'C1' && k !== 'D1' && k !== 'E1')),
    sore: memberSorePaste(),
  },
  styles: [
    {range: 'A1:G1', style: {bold: true}},
    {range: 'F2:F3', style: {color: '#5f6368', italic: true}},
    {range: 'G2:G3', style: {bold: true, align: 'center'}},
  ],
  cols: [150, 160, 140, 140, 70, 100, 56, 90],
  defColW: 80,
};
export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Admin Kopi Senja',
  tabs: [PESANAN, MEMBER, LIBUR],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [pesananTab, memberTab, liburTab],
  menus,
  menuItems,
  extItems: [],
  dates: {today: '17/12/2026'},
};
// tiruan WhatsApp Web (sama dengan episode Teks): chat dengan nomor dari link wa.me
const waCfg: WaCfg = {
  kind: 'whatsapp',
  phone: WA_BUDI,
  chats: [
    {name: 'Pak Bos', msg: 'Promo akhir tahun kirim ke member ya', time: '09.02'},
    {name: 'Grup Member Kopi Senja', msg: 'Rina: Promo minggu ini apa kak?', time: '08.58', unread: 3},
    {name: 'Dapur Kopi Senja', msg: 'Stok susu tinggal 2 karton', time: '08.30'},
    {name: 'Supplier Biji Kopi', msg: 'Pesanan Senin dikirim pagi ya', time: 'Kemarin'},
  ],
};
const apps: AppDef[] = [
  {id: A, type: 'sheets', cfg: sheetCfg},
  {id: W, type: 'web', cfg: waCfg},
];
// jendela setinggi 944: bilah tab sheet (klik tab) di atas pita subtitle
const RECT = {x: 60, y: 40, w: 1800, h: 944};
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: RECT,
    tabs: [
      {app: A, title: 'Admin Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1AdMiNkOpI…/edit', icon: 'sheets.svg'},
      {app: W, title: 'WhatsApp', url: `web.whatsapp.com/send?phone=${WA_BUDI}`, icon: 'wa-web.svg'},
    ],
  },
];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = [
  'h1', 'h2',
  'b1a', 'b1b', 'b1c', 'b1d', 'b1e', 'b1f', 'b1g', 'b1h', 'b1i', 'b1j', 'b1k', 'b1l', 'b1m', 'b1skor',
  'b2a', 'b2b', 'b2c', 'b2d', 'b2e', 'b2f', 'b2g', 'b2h', 'b2i', 'b2j', 'b2k', 'b2l', 'b2skor',
  'b3a', 'b3b', 'b3c', 'b3d', 'b3e', 'b3f', 'b3g', 'b3h', 'b3i', 'b3j', 'b3k', 'b3l', 'b3m',
  'c1', 'c2', 'c3', 'c4',
  's1', 's2', 's3', 'cta',
] as const;
type Key = (typeof KEYS)[number];
type VoInfo = {dur: number; seg: [number, number][]};
const info = (k: Key) => (vo as unknown as Record<string, VoInfo>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara (berkas public/, durasi = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  b2b: {name: 'M1', src: 'video/meme/years75.mp4', d: 1.81},
  b3d: {name: 'M2', src: 'video/meme/what.mp4', d: 1.02},
  c4: {name: 'M3', src: 'video/meme/cheer.mp4', d: 2.5},
};
/** kartu bab (±2,6 dtk, tanpa narasi) sebelum adegan ini */
const CH = 2.6;
const PRE: Partial<Record<Key, number>> = {b1a: CH + 0.2, b2a: CH + 0.2, b3a: CH + 0.2, c1: 0.5, s1: 0.4};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {
  h1: 0.8, h2: 0.4,
  b1a: 0.4, b1b: 0.6, b1c: 0.8, b1d: 0.4, b1e: 0.8, b1f: 1.2, b1g: 0.4, b1h: 0.8, b1i: 1.2, b1j: 0.8, b1k: 1.2, b1l: 1.0, b1m: 0.6, b1skor: 0.8,
  b2a: 0.6, b2b: 0.3, b2c: 0.8, b2d: 1.2, b2e: 0.8, b2f: 0.6, b2g: 0.4, b2h: 1.2, b2i: 1.2, b2j: 1.0, b2k: 0.8, b2l: 0.4, b2skor: 0.6,
  b3a: 0.4, b3b: 0.8, b3c: 1.4, b3d: 0.2, b3e: 0.4, b3f: 0.8, b3g: 1.0, b3h: 0.6, b3i: 1.2, b3j: 1.2, b3k: 1.0, b3l: 0.4, b3m: 1.4,
  c1: 1.0, c2: 0.8, c3: 1.2, c4: 0.6,
};
const LEAD = 0.3;
const GAP = 0.35;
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
  [['empat', 'puluh', 'enam', 'ribu', 'tiga', 'ratus', 'tujuh', 'puluh', 'tiga'], '46.373'],
  [['tujuh', 'belas', 'desember', 'dua', 'ribu', 'dua', 'puluh', 'enam'], '17 Desember 2026'],
  [['nol', 'nol', 'nol', 'nol', 'nol', 'nol', 'satu'], '0000001'],
  [['dua', 'ribu', 'dua', 'puluh', 'enam'], '2026'],
  [['empat', 'puluh', 'enam', 'ribu'], '46 ribu'],
  [['a', 'tiga', 'sampe', 'a', 'dua', 'puluh', 'tujuh'], 'A3 sampe A27'],
  [['a', 'empat', 'sampe', 'a', 'dua', 'puluh', 'delapan'], 'A4 sampe A28'],
  [['dua', 'puluh', 'lima', 'menit'], '25 menit'],
  [['dua', 'puluh', 'lima'], '25'],
  [['satu', 'jam', 'lima', 'puluh', 'menit'], '1 jam 50 menit'],
  [['dua', 'jam', 'empat', 'puluh', 'menit'], '2 jam 40 menit'],
  [['empat', 'belas', 'menit'], '14 menit'],
  [['delapan', 'belas', 'sembilan', 'sembilan'], '1899'],
  [['enam', 'dua', 'delapan'], '628'],
  [['enam', 'dua'], '62'],
  [['dua', 'empat'], '24'],
  [['dua', 'lima'], '25'],
  [['dua', 'delapan'], '28'],
  [['dua', 'sembilan'], '29'],
  [['tiga', 'ratus'], '300'],
  [['b', 'dua'], 'B2'],
  [['wa', 'titik', 'me'], 'wa.me'],
  [['tiga', 'kosong'], '3–0'],
  [['level', 'satu'], 'Level 1'],
  [['empat', 'menit'], '4 menit'],
  [['enam', 'menit'], '6 menit'],
];
export const subWords = (ws: SubWord[]): SubWord[] => mergeWords(ws, NUM);

export const CHAPTERS: {key: Key; title: string}[] = [
  {key: 'h1', title: 'Hasil akhir: 3 hal yang kita bikin'},
  {key: 'b1a', title: 'Tanggal kirim otomatis (WORKDAY, NETWORKDAYS)'},
  {key: 'b2a', title: 'Rapiin nomor HP + link WA (TRIM, REGEXREPLACE)'},
  {key: 'b3a', title: 'Bagi file ke tim tanpa rusak (Share, proteksi, riwayat versi)'},
  {key: 'c1', title: 'Cek hasil'},
  {key: 's1', title: 'Rangkuman'},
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

export const buildManualVsRumus = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);

  // ---------- helper (pola episode Laporan) ----------
  const card = (from: number, to: number, text: string, tint: string, pos: TitlePos, size = CARD_SIZE_L) => s.at(from).cap(text, to - from, {style: 'card', tint, top: CARD_TOP_L[pos], size, pos});
  const code = (from: number, to: number, text: string, label: string, tint = LAV, size = 44) => s.at(from).cap(text, to - from, {style: 'code', label, tint, top: CODE_TOP, size});
  const cam = (at: number, target: string, d: number, pos: TitlePos | 'mid', opts: Record<string, any> = {}) =>
    s.at(at).cam(target, d, {zmaxL: 1.9, free: target !== 'wide' && !target.startsWith('rect:'), ...opts, safeL: pos === 'mid' ? ZONE_MID : ZONE_L[pos]});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined}, to - from);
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
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; tint?: string}) => {
    s.at(from).ev('illus', {name, ...p}, to - from);
    s.sfx('swipe', 0.3);
  };
  const kinbg = (from: number, to: number) => s.at(from).ev('kinbg', {}, to - from);
  const kin = (from: number, to: number, lines: (string | {t: string; s?: number})[], hi: Record<string, string>, size = 110, top = 330) => s.at(from).ev('kin', {lines, hi, size, top}, to - from);
  // badge disembunyikan selama meme (layar meme polos)
  const badge = (from: number, to: number, title: string, icon: string, tint: string, accent: string) => {
    let a = from;
    for (const m of Object.values(M).sort((x, y) => x.t - y.t)) {
      if (m.t + m.d <= a || m.t >= to) continue;
      if (m.t - 0.05 > a + 0.3) s.at(a).ev('badge', {title, icon, tint, accent}, m.t - 0.05 - a);
      a = m.t + m.d + 0.1;
    }
    if (to > a + 0.3) s.at(a).ev('badge', {title, icon, tint, accent}, to - a);
  };
  const select = (at: number, a: string, b?: string) => {
    s.at(at);
    ev('sheet.select', {a, ...(b ? {b} : {})});
  };
  const fmt = (at: number, range: string, style: Record<string, any>, tab?: string) => {
    s.at(at);
    ev('sheet.format', {range, style, ...(tab ? {tab} : {})});
  };
  const rest = (at: number, ref: string, d = 0.35) => s.at(at).cur(`${A}:${ref}`, d);
  const clickCell = (at: number, ref: string, move = 0.3) => {
    s.at(at).cur(`${A}:${ref}`, move).click(0);
    select(at + move, ref);
  };
  /** ketik rumus/isi di sel (Enter di akhir), kembali: waktu selesai */
  const type = (at: number, ref: string, text: string, typeD: number, end: number, extra: Record<string, any> = {}) => {
    s.at(at);
    ev('sheet.type', {ref, text, typeD: sec(Math.max(0.2, typeD)), ...extra}, end - at);
    return end;
  };
  const fillDown = (at: number, col: string, from: number, to: number, d = 0.6) => {
    select(at - 0.25, `${col}${from}`);
    s.at(at - 0.22).cur(`${A}:handle:${col}${from}`, 0.2);
    s.at(at);
    ev('sheet.fill', {from: `${col}${from}`, to: `${col}${to}`}, d);
    s.at(at).cur(`${A}:handle:${col}${Math.min(to, from + 12)}`, d);
    return at + d;
  };
  /** pindah tab: kamera mundur ke tampilan penuh (bilah tab di bawah jendela), kursor klik tab. Kembali: waktu klik. */
  const goTab = (at: number, name: string, restRef = 'J8') => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.38).click(0.05);
    s.ev('sheet.tab', {app: A, name});
    const done = s.t;
    s.cur(`${A}:${restRef}`, 0.3);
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
  /** seret dari sel `a` ke sel `b`: kursor ikut, seleksi melebar */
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
  /** pil MANUAL/RUMUS kanan atas dengan jam henti (detik cerita) */
  const vtag = (from: number, to: number, side: 'manual' | 'rumus', story: [number, number], run: [number, number]) =>
    s.at(from).ev('vstag', {side, from: story[0], to: story[1], runAt: sec(run[0]), stopAt: sec(run[1])}, to - from);
  /** papan skor penuh (latar krem): timer berjalan runAt..stopAt, catatan, skor */
  const board = (
    from: number,
    to: number,
    p: {title?: string; manual: [number, number, string?, number?]; rumus: [number, number]; run: [number, number]; score?: [number, number]; prev?: [number, number]; scoreAt?: number; q?: boolean},
  ) => {
    kinbg(from, to);
    s.at(from).ev(
      'vsboard',
      {
        title: p.title,
        sides: [
          {...SIDE.manual, from: p.manual[0], to: p.manual[1], note: p.manual[2], noteAt: p.manual[3] !== undefined ? sec(p.manual[3]) : undefined},
          {...SIDE.rumus, from: p.rumus[0], to: p.rumus[1]},
        ],
        runAt: sec(p.run[0]),
        stopAt: sec(p.run[1]),
        score: p.score,
        prev: p.prev,
        scoreAt: p.scoreAt !== undefined ? sec(p.scoreAt) : undefined,
        q: p.q,
        top: p.title ? 330 : 270,
      },
      to - from,
    );
    s.sfx('whoosh', 0.35);
  };
  const TBL = `${A}:A1:E${P_LAST + 1}`;
  const TBL_G = `${A}:A1:G${P_LAST + 1}`;
  const camTable = (at: number, d = 0.45, pos: TitlePos | 'mid' = 'atas', target = TBL) => cam(at, target, d, pos, {zmaxL: 1.8});
  const MTBL = (cols = 'E') => `${A}:A1:${cols}10`;

  // ===================================================================== AWAL: file jadi (tur hasil akhir)
  s.at(0).open('chrome', 0.01);
  s.at(0.01).ev('clock', {text: 'Kam 09.00'});
  s.at(0).curSet('rect:1300,700,1,1');
  s.at(0);
  ev('sheet.paste', {tab: LIBUR, set: 'skb'}, 0.01);
  ev('sheet.paste', {tab: PESANAN, set: 'final'}, 0.01);
  ev('sheet.paste', {tab: MEMBER, set: 'final'}, 0.01);
  ev('sheet.set', {tab: PESANAN, ref: 'G1', text: ''});
  s.at(0.05);
  ev('sheet.tab', {name: PESANAN});
  ev('sheet.select', {a: 'J60'});
  camTable(0, 0.01, 'atas');

  // h1: tiga hal yang akan dibuat
  {
    const tglAt = t('h1', 'tanggal', 0, -0.1);
    const waAt = t('h1', 'nomor', 0, -0.15);
    const klikAt = t('h1', 'rapi', 0, 0);
    const rumusAt = t('h1', 'kolom', 0, -0.35);
    card(S.h1, tglAt, '3 hal, 1 file', BUTTER, 'atas');
    // tanggal kirim melompati 24-25 Des
    mark(tglAt, waAt - 0.1, `D${KAFE.row}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3, chip: 'lewat 24–25 Des', chipAt: tglAt + 0.3});
    card(tglAt + 0.1, waAt - 0.1, 'Tanggal kirim otomatis', MINT_C, 'atas');
    // nomor WA rapi -> klik -> chat
    cutTab(waAt, MEMBER);
    cam(waAt, MTBL(), 0.01, 'atas', {zmaxL: 1.7, whoosh: false});
    s.at(waAt).curSet(`${A}:G9`);
    card(waAt + 0.05, klikAt + 0.5, 'Nomor WA rapi, tinggal klik', LAV, 'atas');
    mark(waAt + 0.2, klikAt + 0.4, `D2:D${M_LAST}`, {color: PURPLE, fill: 'rgba(196,182,245,0.22)', w: 3});
    s.at(klikAt - 0.35).cur(`${A}:E2`, 0.3).click(0);
    select(klikAt, 'E2');
    const c2 = klikAt + 0.7;
    s.at(klikAt + 0.08);
    ev('sheet.linkpop', {ref: 'E2', url: `https://wa.me/${WA_BUDI}`, hoverAt: sec(0.4)}, c2 + 0.05 - (klikAt + 0.08));
    s.at(klikAt + 0.3).cur(`${A}:linkurl:E2`, 0.3);
    s.at(c2).click(0);
    s.at(c2 + 0.1).tab('chrome', W);
    waCfg.openAt = sec(c2 + 0.15);
    s.at(c2 + 0.1).cam(`${W}:chat`, 0.4, {zmaxL: 1.4, safeL: ZONE_L.atas});
    s.at(c2 + 0.45).cur(`${W}:composer`, 0.4);
    // kolom rumus dikunci: kasir mencoba mengetik -> ditolak
    s.at(rumusAt - 0.05).tab('chrome', A);
    cutTab(rumusAt - 0.05, PESANAN);
    camTable(rumusAt, 0.01, 'atas');
    s.at(rumusAt).curSet(`${A}:H9`);
    s.at(rumusAt + 0.1);
    ev('sheet.collab', {ref: `D${KAFE.row}`, name: 'Kasir Jakarta', color: ORANGE}, endOf('h1') - rumusAt);
    const tryAt = t('h1', 'dirusak', 0, -0.4);
    s.at(tryAt);
    ev('sheet.type', {ref: `D${KAFE.row}`, text: '24', cancel: true}, 0.5);
    s.at(tryAt + 0.5);
    ev('sheet.dialog', {title: 'Protected cell', text: PROT_MSG}, endOf('h1') + 0.2 - (tryAt + 0.5));
    s.sfx('pop', 0.35);
    card(rumusAt + 0.1, endOf('h1'), 'Kolom rumus dikunci', PEACH, 'atas');
  }

  // h2: Manual vs Rumus (papan) -> di baliknya, file dikembalikan ke keadaan awal
  {
    const a = S.h2 - 0.15;
    board(a, endOf('h2') + 0.35, {title: 'Manual vs Rumus', manual: [0, 0], rumus: [0, 0], run: [t('h2', 'hitung', 0, 0), endOf('h2') + 2]});
    // reset di balik layar
    s.at(a + 0.3);
    ev('sheet.clear', {tab: PESANAN, range: `D2:E${PREP_LAST}`});
    ev('sheet.clear', {tab: LIBUR, range: `A2:B${LIBUR_LAST}`});
    ev('sheet.clear', {tab: MEMBER, range: 'C2:G20'});
    ev('sheet.paste', {tab: PESANAN, set: 'awal'}, 0.01);
    s.at(a + 0.4);
    ev('sheet.tab', {name: PESANAN});
    ev('sheet.select', {a: 'J60'});
    camTable(a + 0.4, 0.01);
    s.at(a + 0.4).curSet(`${A}:H8`);
  }

  // ===================================================================== BAB 1: TANGGAL KIRIM
  chapter(chapterStart('b1a'), 'Tanggal kirim', 'ngelompatin tanggal merah', 'ikon-tabel', '#c8efdc', PURPLE);
  // b1a: janji N hari kerja
  card(S.b1a, endOf('b1a'), 'Janji: N hari kerja', MINT_C, 'atas');
  mark(t('b1a', 'sekian', 0, -0.1), endOf('b1a') + 0.1, `C2:C${P_LAST}`, {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3});

  // b1b: cara manual (kalender kecil)
  {
    const from = S.b1b - 0.1;
    const run1 = endOf('b1b');
    vtag(from, run1 + 0.3, 'manual', [0, 25 * 60], [from + 0.3, run1]);
    cam(S.b1b, `${A}:A1:E${P_LAST + 1}`, 0.45, 'atas', {zmaxL: 1.6});
    const dpAt = t('b1b', 'buka', 0, -0.1);
    const dpEnd = t('b1b', 'kafe', 0, 0.2);
    s.at(dpAt - 0.35).cur(`${A}:D${KAFE.row}`, 0.3).click(0);
    select(dpAt - 0.05, `D${KAFE.row}`);
    s.at(dpAt);
    ev('sheet.datepick', {ref: `D${KAFE.row}`, month: 'Desember 2026', first: 2, days: 31, pick: 24, to: KAFE.admin, on: 17, hoverAt: sec((dpEnd - dpAt) * 0.65)}, dpEnd - dpAt);
    cam(dpAt + 0.05, `${A}:A1:E${KAFE.row}+${A}:dp:D${KAFE.row}:31`, 0.4, 'atas', {free: false, zmaxL: 1.6});
    s.at(dpAt + 0.3).cur(`${A}:dp:D${KAFE.row}:18`, 0.5);
    s.at(dpAt + (dpEnd - dpAt) * 0.6).cur(`${A}:dp:D${KAFE.row}:24`, 0.4);
    s.at(dpEnd - 0.15).click(0);
    rest(dpEnd + 0.1, 'H8');
    select(dpEnd + 0.15, 'J60');
    const masAt = t('b1b', 'masalahnya', 0, -0.1);
    const gudangAt = t('b1b', 'gudang', 0, -0.1);
    mark(t('b1b', 'cuti', 0, -0.1), gudangAt, `D${KAFE.row}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3, chip: 'cuti bersama', chipAt: t('b1b', 'cuti', 0, 0.1)});
    mark(t('b1b', 'natal', 0, -0.1), gudangAt, `D${WARUNG.row}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3, chip: 'Natal', chipAt: t('b1b', 'natal', 0, 0.1)});
    card(masAt, gudangAt, 'Jatuh di hari libur', PEACH, 'atas');
    illus(gudangAt, endOf('b1b') + 0.3, 'ilus-gudang', {who: 'Gudang Kopi Senja', bubble: 'Tutup s/d\n27 Des', tint: 'peach'});
  }
  // rumus: jam henti RUMUS berjalan selama b1c..b1m
  vtag(S.b1c - 0.1, endOf('b1m') + 0.2, 'rumus', [0, 4 * 60], [S.b1c, endOf('b1m')]);

  // b1c: tanggal = angka (Format > Number > Number)
  {
    camTable(S.b1c - 0.05, 0.4, 'atas');
    clickCell(t('b1c', 'tanggal', 0, -0.4), `B${KAFE.row}`, 0.3);
    const fAt = t('b1c', 'ubah', 0, -0.4);
    const clickEnd = pickMenu(fAt, 'Format', 'Number', 'Number');
    fmt(clickEnd + 0.05, `B${KAFE.row}`, {fmt: 'int'});
    camTable(clickEnd + 0.1, 0.45, 'atas');
    rest(clickEnd + 0.2, 'H8');
    card(t('b1c', 'angka', 1, -0.1), endOf('b1c') + 0.1, 'Tanggal = angka', BUTTER, 'atas');
    mark(t('b1c', 'empat', 0, -0.2), endOf('b1c') + 0.2, `B${KAFE.row}`, {color: '#b08800', fill: 'rgba(255,224,138,0.35)', w: 3, chip: '17/12/2026', chipAt: t('b1c', 'empat', 0, 0.2)});
  }
  // b1d: +1 per hari; tanggal merah harus dikasih tau
  {
    card(S.b1d, t('b1d', 'tapi', 0, -0.1), '46.373 + 1 = 46.374 (18/12)', BUTTER, 'atas', 46);
    mark(S.b1d, t('b1d', 'tapi', 0, -0.1), `B${KAFE.row}`, {color: '#b08800', w: 3});
    const kAt = t('b1d', 'tapi', 0, -0.15);
    kinbg(kAt, endOf('b1d') + 0.3);
    kin(kAt + 0.1, endOf('b1d') + 0.25, ['Tanggal merah?', 'Kasih tau sekali'], {merah: '#ffd3bf', sekali: '#c8efdc'}, 110, 340);
    fmt(kAt + 0.4, `B${KAFE.row}`, {fmt: 'date'});
  }
  // b1e: tab Libur dari SKB
  {
    const addAt = t('b1e', 'tab', 0, -0.4);
    s.at(addAt).cam('wide', 0.35, {whoosh: false});
    s.at(addAt + 0.05).cur(`${A}:newtab`, 0.38).click(0.05);
    ev('sheet.addtab', {name: LIBUR});
    s.sfx('pop', 0.45);
    s.cur(`${A}:F8`, 0.3);
    s.at(addAt + 0.75);
    ev('sheet.tab', {name: LIBUR});
    ev('sheet.select', {a: 'A2'});
    cam(addAt + 0.8, `${A}:A1:B14`, 0.45, 'atas', {zmaxL: 1.7});
    const pasteAt = Math.max(addAt + 1.0, t('b1e', 'isi', 0, -0.1));
    s.at(pasteAt);
    ev('sheet.paste', {tab: LIBUR, set: 'skb'}, 1.1);
    card(t('b1e', 'skb', 0, -0.2), endOf('b1e') + 0.1, 'Tab Libur · SKB 2026', MINT_C, 'atas');
    const downAt = Math.max(pasteAt + 1.3, t('b1e', 'puluh', 1, -0.4));
    const view = worldRect(LIBUR, 'A1:B14');
    cam(downAt - 0.1, view, 0.05, 'atas', {zmaxL: 1.7, whoosh: false});
    s.at(downAt);
    ev('sheet.scroll', {top: 14 * 25}, 0.5);
    select(downAt + 0.55, 'D60');
    mark(downAt + 0.6, endOf('b1e') + 0.15, `A${LIBUR_LAST - 1}:B${LIBUR_LAST}`, {color: CORAL_LINE, fill: 'rgba(255,170,150,0.45)', w: 3, chip: 'setneg.go.id', chipAt: downAt + 0.9});
    rest(downAt + 0.1, 'F24');
  }
  // b1f: WORKDAY di D2
  {
    const toP = goTab(S.b1f - 0.1, PESANAN, 'H8');
    s.at(toP);
    ev('sheet.scroll', {tab: LIBUR, top: 0}, 0.01);
    cam(toP + 0.05, TBL_G, 0.4, 'mid', {zmaxL: 1.6});
    clickCell(toP + 0.15, 'D2', 0.3);
    const wAt = t('b1f', 'workday', 0, -0.2);
    const wEnd = tEnd('b1f', 'libur', 0, 0.1);
    type(wAt, 'D2', F_KIRIM(2), wEnd - wAt, endOf('b1f'), {enter: true});
    card(S.b1f, endOf('b1f'), 'WORKDAY', LAV, 'atas');
    code(wAt, endOf('b1f') + 0.1, F_KIRIM(2), 'rumus di D2', LAV, 40);
    rest(wAt + 0.2, 'H8');
  }
  // b1g: hari pesan tidak dihitung
  card(S.b1g, endOf('b1g') + 0.1, 'Hari pesan tidak dihitung', SKY, 'atas');
  mark(S.b1g + 0.1, endOf('b1g') + 0.1, `B2`, {color: PURPLE, fill: 'rgba(196,182,245,0.25)', w: 3, chip: 'mulai hitung besoknya', chipAt: t('b1g', 'jumat', 0, -0.2)});
  // b1h: $ mengunci rentang; tanpa $ rentang ikut geser
  {
    select(S.b1h - 0.2, 'D2');
    s.at(S.b1h - 0.1);
    ev('sheet.fxmark', {marks: [{s: '$A$2:$A$26', bg: '#ffe08a'}]}, t('b1h', 'kalo', 0, -0.1) - (S.b1h - 0.1));
    cam(S.b1h - 0.1, `${A}:formulatext+${A}:A1:E6`, 0.45, 'mid', {free: false, zmaxL: 1.5});
    s.at(S.b1h).cur(`${A}:formulatext`, 0.35);
    card(S.b1h, endOf('b1h') + 0.1, '$ = rentang ngga geser', BUTTER, 'atas');
    const r3 = t('b1h', 'baris', 0, -0.1);
    const r4 = t('b1h', 'baris', 1, -0.1);
    code(r3, r4, `baris 3 → ${F_KIRIM_LEPAS(3).slice(1)}`, 'tanpa $', PEACH, 38);
    code(r4, endOf('b1h') + 0.1, `baris 4 → ${F_KIRIM_LEPAS(4).slice(1)}`, 'tanpa $', PEACH, 38);
    rest(r3, 'H8');
  }
  // b1i: tarik ke bawah: 24 -> 28, 25 -> 29
  {
    camTable(S.b1i - 0.1, 0.4);
    const fAt = t('b1i', 'tarik', 0, 0.1);
    const done = fillDown(fAt, 'D', 2, P_LAST, 0.7);
    s.at(done);
    ev('sheet.roll', {tab: PESANAN, from: {[`D${KAFE.row}`]: date(`D${KAFE.row}`) - 4, [`D${WARUNG.row}`]: date(`D${WARUNG.row}`) - 4}}, 0.8);
    rest(done + 0.1, 'H8');
    select(done + 0.15, 'J60');
    card(t('b1i', 'kafe', 0, -0.1), endOf('b1i') + 0.1, `24 → ${fmtDmy(KIRIM_KAFE).slice(0, 2)} · 25 → ${fmtDmy(KIRIM_WARUNG).slice(0, 2)}`, MINT_C, 'atas');
    mark(t('b1i', 'kafe', 0, -0.1), endOf('b1i') + 0.1, `D${KAFE.row}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3});
    mark(t('b1i', 'warung', 0, -0.1), endOf('b1i') + 0.1, `D${WARUNG.row}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3});
    mark(t('b1i', 'dua', 1, -0.1), endOf('b1i') + 0.1, 'D2:D3', {color: '#9aa0a6', w: 2.5, chip: 'tetap', chipAt: t('b1i', 'dua', 1, 0.1)});
  }
  // b1j: angka aneh = belum diformat; rata kiri = teks
  {
    const aAt = t('b1j', 'aneh', 0, -0.3);
    fmt(aAt, `D${KAFE.row}`, {fmt: 'int'});
    mark(aAt, t('b1j', 'error', 0, -0.2), `D${KAFE.row}`, {color: '#b08800', fill: 'rgba(255,224,138,0.35)', w: 3, chip: 'belum diformat', chipAt: aAt + 0.3});
    clickCell(aAt + 0.2, `D${KAFE.row}`, 0.3);
    const fEnd = pickMenu(t('b1j', 'ubah', 0, -0.4), 'Format', 'Number', 'Date');
    fmt(fEnd + 0.05, `D${KAFE.row}`, {fmt: 'date'});
    camTable(fEnd + 0.1, 0.45);
    rest(fEnd + 0.2, 'H8');
    select(fEnd + 0.25, 'J60');
    card(t('b1j', 'error', 0, -0.1), endOf('b1j') + 0.1, 'Rata kiri = teks', PEACH, 'atas');
    mark(t('b1j', 'rata', 0, -0.1), endOf('b1j') + 0.1, `B2:B${P_LAST}`, {color: GREEN, w: 3, chip: 'rata kanan = tanggal', chipAt: t('b1j', 'rata', 0, 0.1)});
  }
  // b1k: WORKDAY.INTL "0000001" di G2
  {
    s.at(S.b1k - 0.2);
    ev('sheet.set', {ref: 'G1', text: 'Kalau masuk Sabtu'});
    cam(S.b1k - 0.1, TBL_G, 0.45, 'mid', {zmaxL: 1.6});
    clickCell(S.b1k + 0.1, INTL_REF, 0.35);
    const pAt = t('b1k', 'pake', 0, -0.2);
    const pEnd = tEnd('b1k', 'angka', 0, 0.1);
    type(pAt, INTL_REF, F_INTL, pEnd - pAt, t('b1k', 'nol', 0, 0.2), {enter: true});
    code(pAt, t('b1k', 'nol', 0, -0.1), F_INTL, 'rumus di G2', LAV, 34);
    card(S.b1k, t('b1k', 'urutannya', 0, -0.1), 'Masuk Sabtu?', SKY, 'atas');
    card(t('b1k', 'urutannya', 0, -0.1), endOf('b1k') + 0.1, 'Sen Sel Rab Kam Jum Sab Min\n 0   0   0   0   0   0   1', BUTTER, 'atas', 42);
    rest(pAt + 0.2, 'H8');
    select(t('b1k', 'nol', 0, 0.3), 'J60');
    mark(t('b1k', 'minggu', 1, -0.3), endOf('b1k') + 0.1, INTL_REF, {color: PURPLE, fill: 'rgba(196,182,245,0.30)', w: 3, chip: '23/12', chipAt: t('b1k', 'minggu', 1, 0)});
  }
  // b1l: NETWORKDAYS di E2
  {
    cam(S.b1l - 0.1, TBL_G, 0.4, 'mid', {zmaxL: 1.6});
    clickCell(S.b1l + 0.1, 'E2', 0.3);
    const nAt = t('b1l', 'networkdays', 0, -0.2);
    const nEnd = tEnd('b1l', 'kirim', 0, 0.1);
    const fAt = t('b1l', 'rumah', 0, -0.2);
    type(nAt, 'E2', F_SISA(2), nEnd - nAt, fAt - 0.4, {enter: true});
    code(nAt, fAt - 0.3, F_SISA(2), 'rumus di E2', MINT_C, 36);
    camTable(fAt - 0.35, 0.35, 'atas', TBL_G);
    const done = fillDown(fAt, 'E', 2, P_LAST, 0.5);
    rest(done + 0.1, 'H8');
    select(done + 0.15, 'J60');
    card(t('b1l', 'bukan', 0, -0.1), endOf('b1l') + 0.1, '1 = kirim hari ini', PEACH, 'atas');
    mark(t('b1l', 'rumah', 0, -0.1), endOf('b1l') + 0.1, `E${RUMAH.row}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3, chip: 'hari ini', chipAt: t('b1l', 'rumah', 0, 0.2)});
  }
  // b1m: bonus EOMONTH, EDATE, DATEDIF (latar krem)
  {
    const a = S.b1m - 0.15;
    kinbg(a, endOf('b1m') + 0.3);
    kin(t('b1m', 'eomonth', 0, -0.2), t('b1m', 'edate', 0, -0.2), ['EOMONTH', {t: 'akhir bulan → 31/12/2026', s: 64}], {eomonth: '#d9d2fa'}, 104, 330);
    kin(t('b1m', 'edate', 0, -0.2), t('b1m', 'datedif', 0, -0.2), ['EDATE', {t: '+3 bulan → 17/03/2027', s: 64}], {edate: '#c8efdc'}, 104, 330);
    kin(t('b1m', 'datedif', 0, -0.2), endOf('b1m') + 0.25, ['DATEDIF', {t: 'masa kerja → 3 tahun', s: 64}], {datedif: '#ffd3bf'}, 104, 330);
  }
  // b1skor
  board(S.b1skor - 0.15, endOf('b1skor') + 0.35, {
    manual: [0, 25 * 60, '2 janji salah', t('b1skor', 'dua', 1, 0)],
    rumus: [0, 4 * 60],
    run: [S.b1skor, t('b1skor', 'rumus', 0, 0.4)],
    score: [0, 1],
    prev: [0, 0],
    scoreAt: t('b1skor', 'empat', 0, 0.2),
  });

  // ===================================================================== BAB 2: NOMOR HP + LINK WA
  chapter(chapterStart('b2a'), 'Nomor HP + link WA', 'data hasil copy-paste', 'ikon-cari', '#e4ddfb', PURPLE);
  cutTab(chapterStart('b2a') + 0.5, MEMBER);
  select(chapterStart('b2a') + 0.5, 'J60');
  cam(chapterStart('b2a') + 0.5, MTBL('B'), 0.01, 'atas', {zmaxL: 1.8, whoosh: false});
  s.at(chapterStart('b2a') + 0.5).curSet(`${A}:F8`);
  // b2a: masalah hasil copy-paste
  {
    const coral = {color: CORAL_LINE, fill: 'rgba(255,194,179,0.22)', w: 3};
    const to = endOf('b2a') + 0.1;
    card(S.b2a, to, 'Hasil copy-paste', PEACH, 'atas');
    const spAt = t('b2a', 'spasinya', 0, -0.05);
    s.at(spAt);
    ev('sheet.spaces', {refs: ['A2', 'A4', 'A8']}, endOf('b2d') - spAt);
    for (const r of ['A2', 'A4', 'A8']) mark(spAt, to, r, coral);
    for (const r of ['A3', 'A9']) mark(t('b2a', 'huruf', 0, -0.05), to, r, coral);
    mark(t('b2a', 'strip', 0, -0.05), to, 'B2', coral);
    mark(t('b2a', 'titik', 0, -0.05), to, 'B5', coral);
    mark(t('b2a', 'kurung', 0, -0.05), to, 'B6', coral);
    mark(t('b2a', 'enam', 0, -0.05), to, 'B3', coral);
    const nolAt = t('b2a', 'nol', 0, -0.1);
    for (const r of NUM_ROWS) mark(nolAt, to, `B${r}`, {...coral, chip: 'nol hilang', chipAt: nolAt + 0.15});
  }
  // b2b: cara manual: ketik ulang, 300 baris
  {
    const from = S.b2b - 0.1;
    vtag(from, M.M1.t, 'manual', [0, 110 * 60], [from + 0.3, endOf('b2b')]);
    cam(S.b2b - 0.1, MTBL('C'), 0.4, 'atas', {zmaxL: 1.8});
    clickCell(S.b2b + 0.1, 'C2', 0.3);
    const kAt = t('b2b', 'tapi', 0, -0.1);
    s.at(S.b2b + 0.45);
    ev('sheet.type', {ref: 'C2', text: 'Budi Santoso', cancel: true}, kAt - 0.1 - (S.b2b + 0.45));
    rest(kAt - 0.1, 'H8', 0.3);
    select(kAt - 0.05, 'J60');
    const view = worldRect(MEMBER, 'A1:C10');
    cam(kAt - 0.02, view, 0.01, 'atas', {zmaxL: 1.8, whoosh: false});
    s.at(kAt);
    ev('sheet.scroll', {top: (300 - 30) * 25}, endOf('b2b') - 0.1 - kAt);
  }
  meme('b2b');
  vtag(S.b2c - 0.08, endOf('b2l') + 0.2, 'rumus', [0, 6 * 60], [S.b2c, endOf('b2l')]);
  // b2c: TRIM + PROPER
  {
    s.at(S.b2c - 0.15);
    ev('sheet.scroll', {top: 0}, 0.01);
    cam(S.b2c - 0.15, MTBL('C'), 0.01, 'mid', {zmaxL: 1.8, whoosh: false});
    clickCell(S.b2c + 0.05, 'C2', 0.3);
    const tAt = t('b2c', 'trim', 0, -0.25);
    const tE = tEnd('b2c', 'kecil', 0, -0.2);
    type(tAt, 'C2', F_NAMA(2), tE - tAt, endOf('b2c'), {enter: true});
    code(tAt, endOf('b2c') + 0.1, F_NAMA(2), 'rumus di C2', LAV, 46);
    card(S.b2c, endOf('b2c'), 'TRIM + PROPER', MINT_C, 'atas');
    rest(tAt + 0.2, 'H8');
  }
  // b2d: dari dalam ke luar; tarik ke bawah; PT ABC -> Pt Abc
  {
    camTable(S.b2d - 0.1, 0.4, 'atas', MTBL('C'));
    card(S.b2d, t('b2d', 'tarik', 0, -0.1), 'Dari dalam: TRIM dulu, baru PROPER', LAV, 'atas', 46);
    const done = fillDown(t('b2d', 'tarik', 0, 0.1), 'C', 2, M_LAST, 0.6);
    rest(done + 0.1, 'H8');
    select(done + 0.15, 'J60');
    card(t('b2d', 'satu', 0, -0.1), endOf('b2d') + 0.1, 'PT ABC → Pt Abc', PEACH, 'atas');
  }
  // b2e: REGEXREPLACE \D
  {
    cam(S.b2e - 0.1, MTBL('D'), 0.4, 'mid', {zmaxL: 1.8});
    clickCell(S.b2e + 0.1, 'D2', 0.3);
    const rAt = t('b2e', 'regexreplace', 0, -0.2);
    const rE = tEnd('b2e', 'angka', 1, 0);
    type(rAt, 'D2', F_WA1(2), rE - rAt, endOf('b2e'), {enter: true});
    code(rAt, endOf('b2e') + 0.1, F_WA1(2), 'rumus di D2', LAV, 46);
    card(S.b2e, t('b2e', 'regexreplace', 0, -0.1), 'Buang yang bukan angka', MINT_C, 'atas');
    card(t('b2e', 'regexreplace', 0, -0.1), endOf('b2e'), String.raw`\D = bukan angka`, BUTTER, 'atas');
    rest(rAt + 0.2, 'H8');
  }
  // b2f: tarik ke bawah -> dua baris #VALUE!
  {
    camTable(S.b2f - 0.1, 0.35, 'atas', MTBL('H'));
    const done = fillDown(S.b2f + 0.3, 'D', 2, M_LAST, 0.5);
    rest(done + 0.05, 'H11');
    const tipRow = ERR_ROWS[ERR_ROWS.length - 1];
    card(t('b2f', 'error', 0, -0.1), endOf('b2f') + 0.1, '#VALUE!', PEACH, 'atas');
    for (const r of ERR_ROWS) mark(t('b2f', 'error', 0, -0.1), endOf('b2f') + 0.1, `D${r}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3});
    s.at(t('b2f', 'error', 0, 0)).cur(`${A}:D${tipRow}`, 0.3);
    s.at(t('b2f', 'error', 0, 0.3));
    ev('sheet.tip', {ref: `D${tipRow}`, title: 'Error', text: VALUE_MSG(String(STEP1.value(`B${tipRow}`)))}, endOf('b2f') + 0.1 - t('b2f', 'error', 0, 0.3));
  }
  // b2g: nol hilang = angka
  {
    select(S.b2g - 0.2, 'J60');
    camTable(S.b2g - 0.1, 0.35, 'atas', MTBL('D'));
    rest(S.b2g, 'H8');
    card(S.b2g, endOf('b2g') + 0.1, 'Nol hilang = angka', PEACH, 'atas');
    for (const r of NUM_ROWS) mark(t('b2g', 'nomor', 0, -0.1), endOf('b2g') + 0.1, `B${r}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3, chip: 'angka', chipAt: t('b2g', 'nomor', 0, 0.1)});
    mark(t('b2g', 'sheets', 0, -0.1), endOf('b2g') + 0.1, 'B2', {color: GREEN, w: 3, chip: 'teks', chipAt: t('b2g', 'sheets', 0, 0.1)});
  }
  // b2h: &"" jadi teks
  {
    cam(S.b2h - 0.1, MTBL('D'), 0.4, 'mid', {zmaxL: 1.8});
    clickCell(S.b2h + 0.05, 'D2', 0.3);
    const kAt = t('b2h', 'kutip', 0, -0.15);
    const kE = tEnd('b2h', 'kutip', 1, 0.05);
    const enterAt = Math.max(kE + 0.2, t('b2h', 'angka', 0, -0.2));
    s.at(kAt);
    ev('sheet.type', {ref: 'D2', from: F_WA1(2), text: F_WA2(2), typeD: sec(Math.max(0.3, kE - kAt))}, enterAt - kAt);
    code(S.b2h, enterAt + 0.1, F_WA2(2), 'rumus di D2', BUTTER, 46);
    card(S.b2h, enterAt + 0.1, '&"" = jadi teks', BUTTER, 'atas');
    camTable(enterAt, 0.4, 'atas', MTBL('D'));
    const done = fillDown(Math.max(enterAt + 0.3, t('b2h', 'tarik', 0, 0)), 'D', 2, M_LAST, 0.5);
    rest(done + 0.1, 'H8');
    select(done + 0.15, 'J60');
    card(done, endOf('b2h') + 0.1, 'Error hilang', MINT_C, 'atas');
    for (const r of NUM_ROWS) mark(done + 0.05, endOf('b2h') + 0.1, `D${r}`, {color: GREEN, fill: 'rgba(160,225,195,0.25)', w: 3});
  }
  // b2i: awalan 0 / 62 / kosong -> 62
  {
    cam(S.b2i - 0.1, MTBL('D'), 0.4, 'mid', {zmaxL: 1.8});
    clickCell(S.b2i + 0.05, 'D2', 0.3);
    const bAt = t('b2i', 'bungkus', 0, -0.1);
    const midEnd = bAt + 0.8;
    const typeEnd = tEnd('b2i', 'dua', 2, 0.05);
    const enterAt = Math.max(typeEnd + 0.2, t('b2i', 'sekarang', 0, -0.35));
    s.at(bAt);
    ev('sheet.type', {ref: 'D2', from: F_WA2(2), text: F_WA_MID(2), cancel: true}, midEnd - bAt);
    s.at(midEnd);
    ev('sheet.type', {ref: 'D2', from: F_WA_MID(2), text: F_WA3(2), typeD: sec(Math.max(0.5, typeEnd - midEnd))}, enterAt - midEnd);
    code(bAt, enterAt + 0.1, F_WA3(2), 'rumus di D2', LAV, 30);
    card(S.b2i, enterAt + 0.1, '0 · 62 · kosong → 62', BUTTER, 'atas');
    camTable(enterAt, 0.4, 'atas', MTBL('D'));
    const done = fillDown(enterAt + 0.3, 'D', 2, M_LAST, 0.5);
    rest(done + 0.1, 'H8');
    select(done + 0.15, 'J60');
    card(enterAt + 0.15, endOf('b2i') + 0.1, 'Semua 628…', MINT_C, 'atas');
    mark(done + 0.05, endOf('b2i') + 0.1, `D2:D${M_LAST}`, {color: GREEN, fill: 'rgba(160,225,195,0.22)', w: 3});
  }
  // b2j: HYPERLINK wa.me -> klik -> chat
  {
    card(S.b2j, t('b2j', 'hyperlink', 0, -0.1), 'Format internasional: 62…', SKY, 'atas');
    cam(S.b2j - 0.1, MTBL('H'), 0.4, 'mid', {zmaxL: 1.6});
    clickCell(S.b2j + 0.2, 'E2', 0.3);
    const hAt = t('b2j', 'hyperlink', 0, -0.2);
    const hE = tEnd('b2j', 'nomornya', 0, -0.05);
    const klikAt = t('b2j', 'klik', 0, -0.05);
    const enterAt = Math.min(hE + 0.15, klikAt - 1.2);
    type(hAt, 'E2', F_CHAT(2), Math.max(0.6, enterAt - 0.15 - hAt), enterAt, {enter: true});
    code(hAt, enterAt + 0.1, F_CHAT(2), 'rumus di E2', LAV, 42);
    card(t('b2j', 'hyperlink', 0, -0.1), enterAt + 0.1, 'HYPERLINK', LAV, 'atas');
    camTable(enterAt, 0.4, 'atas', MTBL('H'));
    const done = fillDown(enterAt + 0.3, 'E', 2, M_LAST, 0.45);
    rest(done + 0.05, 'H11', 0.25);
    const c1 = Math.max(done + 0.35, klikAt);
    card(enterAt + 0.1, c1 + 0.75, 'Klik = chat', MINT_C, 'atas');
    s.at(c1 - 0.3).cur(`${A}:E2`, 0.28).click(0);
    select(c1, 'E2');
    const c2 = c1 + 0.75;
    s.at(c1 + 0.08);
    ev('sheet.linkpop', {ref: 'E2', url: `https://wa.me/${WA_BUDI}`, hoverAt: sec(0.45)}, c2 + 0.05 - (c1 + 0.08));
    s.at(c1 + 0.3).cur(`${A}:linkurl:E2`, 0.35);
    s.at(c2).click(0);
    s.at(c2 + 0.1).tab('chrome', W);
    s.at(c2 + 0.1).cam(`${W}:chat`, 0.4, {zmaxL: 1.4, safeL: ZONE_L.atas});
    s.at(c2 + 0.5).cur(`${W}:composer`, 0.4);
  }
  // b2k: UNIQUE 8 -> 7
  {
    s.at(S.b2k - 0.15).tab('chrome', A);
    select(S.b2k - 0.15, 'J60');
    s.at(S.b2k - 0.15);
    ev('sheet.set', {ref: 'F2', text: 'HP mentah'});
    ev('sheet.set', {ref: 'F3', text: 'WA rapi'});
    cam(S.b2k - 0.1, MTBL('H'), 0.45, 'mid', {zmaxL: 1.6});
    clickCell(S.b2k + 0.1, 'G2', 0.3);
    const sbAt = t('b2k', 'sebelum', 0, -0.2);
    const ssAt = t('b2k', 'sesudah', 0, -0.2);
    const g2End = Math.min(ssAt - 0.35, t('b2k', 'delapan', 0, 0.1));
    const g3End = t('b2k', 'tujuh', 0, 0.05);
    type(sbAt, 'G2', F_UNIK_MENTAH, Math.max(0.5, g2End - 0.2 - sbAt), g2End, {enter: true});
    type(ssAt, 'G3', F_UNIK_RAPI_N(M_LAST), Math.max(0.5, g3End - 0.2 - ssAt), g3End, {enter: true});
    card(S.b2k, g3End, 'UNIQUE', LAV, 'atas');
    mark(g2End, endOf('b2k') + 0.1, 'G2', {color: PURPLE, fill: 'rgba(196,182,245,0.3)', w: 3});
    mark(g3End, endOf('b2k') + 0.1, 'G3', {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3});
    const budiAt = t('b2k', 'budi', 0, -0.2);
    for (const r of BUDI) mark(budiAt, endOf('b2k') + 0.1, `D${r}`, {color: '#e0a800', fill: 'rgba(255,224,138,0.55)', w: 3, ...(r === BUDI[1] ? {chip: 'Budi', chipAt: budiAt + 0.2} : {})});
    camTable(g3End + 0.05, 0.4, 'atas', MTBL('H'));
    rest(g3End + 0.1, 'H11', 0.3);
    select(g3End + 0.15, 'J60');
    card(g3End, endOf('b2k') + 0.1, `${UNIK.mentah} → ${UNIK.rapi} member`, MINT_C, 'atas');
  }
  // b2l: UNIQUE dari nomor, bukan nama
  {
    card(S.b2l, endOf('b2l') + 0.1, 'Hitung dari nomor, bukan nama', BUTTER, 'atas', 46);
    mark(t('b2l', 'budi', 0, -0.1), t('b2l', 'nomor', 1, -0.2), 'A2', {color: CORAL_LINE, w: 3, chip: 'budi', chipAt: t('b2l', 'budi', 0, 0)});
    mark(t('b2l', 'budi', 1, -0.1), t('b2l', 'nomor', 1, -0.2), 'A7', {color: CORAL_LINE, w: 3, chip: 'Budi', chipAt: t('b2l', 'budi', 1, 0)});
    for (const r of BUDI) mark(t('b2l', 'nomor', 1, -0.2), endOf('b2l') + 0.1, `D${r}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3});
  }
  // b2skor
  {
    const a = S.b2skor - 0.15;
    const tg = t('b2skor', 'tunggu', 0, -0.15);
    board(a, tg + 0.05, {
      manual: [0, 110 * 60, 'Budi dapet promo 2×', t('b2skor', 'budi', 0, 0)],
      rumus: [0, 6 * 60],
      run: [S.b2skor, t('b2skor', 'rumus', 0, 0.4)],
      score: [0, 2],
      prev: [0, 1],
      scoreAt: t('b2skor', 'enam', 0, 0.2),
    });
    kinbg(tg, endOf('b2skor') + 0.35);
    kin(tg + 0.1, endOf('b2skor') + 0.3, ['Tunggu dulu…', {t: 'file rumus paling sering rusak di sini', s: 64}], {tunggu: '#ffd3bf', rusak: '#ffd3bf'}, 110, 340);
  }

  // ===================================================================== BAB 3: BAGI FILE KE TIM
  chapter(chapterStart('b3a'), 'Bagi file ke tim', 'tanpa ngerusak rumus', 'peringatan', '#ffe3d4', '#d9693e');
  cutTab(chapterStart('b3a') + 0.5, PESANAN);
  select(chapterStart('b3a') + 0.5, 'J60');
  camTable(chapterStart('b3a') + 0.5, 0.01);
  s.at(chapterStart('b3a') + 0.5).curSet(`${A}:H8`);
  // b3a: kasir cabang input sendiri
  illus(S.b3a - 0.1, endOf('b3a') + 0.3, 'ilus-bos', {who: 'Bos', bubble: 'Mulai minggu depan,\nkasir input sendiri ya', tint: 'lavender'});
  // b3b: cara manual: file dikirim ke grup WA, balik tiga versi
  {
    const from = S.b3b - 0.1;
    vtag(from, endOf('b3b') + 0.3, 'manual', [0, 25 * 60], [from + 0.3, endOf('b3b')]);
    s.at(S.b3b - 0.25).close('chrome', 0.3);
    s.at(S.b3b - 0.2).cam('wide', 0.3, {whoosh: false});
    s.at(S.b3b - 0.2).curSet('rect:1000,560,1,1');
    const sendAt = t('b3b', 'dikirim', 0, -0.2);
    const groups = ['Grup Kasir Jakarta', 'Grup Kasir Bandung', 'Grup Kasir Yogya'];
    const nEnd = t('b3b', 'nanti', 0, 0);
    groups.forEach((g, i) => {
      s.at(sendAt + i * 0.35).ev('notif', {title: g, when: 'sekarang', line1: 'Kamu: Pesanan.xlsx', line2: 'Dokumen · 24 KB', icon: 'chat.svg', slot: i + 1}, nEnd - (sendAt + i * 0.35));
      s.sfx('ding', 0.3);
    });
    const files = ['Pesanan_final.xlsx', 'Pesanan_final_rev.xlsx', 'Pesanan_final_rev2.xlsx'];
    const fAt = [t('b3b', 'final', 0, -0.1), t('b3b', 'final', 1, -0.1), t('b3b', 'final', 2, -0.1)];
    fAt.forEach((at, i) => {
      s.at(at).ev('desk', {icons: files.slice(0, i + 1).map((name) => ({name, kind: 'sheets'}))}, (i < 2 ? fAt[i + 1] : endOf('b3b') + 0.2) - at);
      s.sfx('pop', 0.3);
    });
    card(t('b3b', 'isinya', 0, -0.1), endOf('b3b') + 0.1, '3 file, isinya beda', PEACH, 'bawah');
    s.at(endOf('b3b') + 0.1).open('chrome', 0.4);
  }
  // pil RUMUS bab 3: berhenti saat meme M2 dan papan skor sementara, jam tetap satu alur
  vtag(S.b3c - 0.1, M.M2.t - 0.02, 'rumus', [0, 4 * 60], [S.b3c, endOf('b3m')]);
  vtag(endOf('b3e') + 0.3, endOf('b3m') + 0.2, 'rumus', [0, 4 * 60], [S.b3c, endOf('b3m')]);
  // b3c: Share -> siapa aja yang punya link bisa edit
  {
    s.at(S.b3c - 0.1).cam('wide', 0.4, {whoosh: false});
    s.at(S.b3c).cur(`${A}:sharebtn`, 0.45);
    const openAt = t('b3c', 'share', 0, 0);
    s.at(openAt).click(0);
    const g0 = openAt + 0.5;
    const gPick = t('b3c', 'siapa', 0, 0.3);
    const rOpen = t('b3c', 'edit', 0, -0.1);
    const rPick = rOpen + 0.7;
    const copyAt = t('b3c', 'kirim', 0, 0);
    const doneAt = t('b3c', 'satu', 0, 0.1);
    const close = endOf('b3c');
    const F = (x: number) => sec(x - openAt);
    s.at(openAt);
    ev('sheet.share', {
      general: 'Restricted',
      role: 'Viewer',
      steps: [
        {at: F(g0), hover: 'general'},
        {at: F(g0 + 0.3), menu: 'general', hover: null},
        {at: F(gPick - 0.4), hover: 'Anyone with the link'},
        {at: F(gPick), menu: null, hover: null, general: 'Anyone with the link'},
        {at: F(rOpen - 0.3), hover: 'role'},
        {at: F(rOpen), menu: 'role', hover: null},
        {at: F(rPick - 0.35), hover: 'Editor'},
        {at: F(rPick), menu: null, hover: null, role: 'Editor'},
        {at: F(copyAt), press: 'copy', copied: true},
        {at: F(copyAt + 0.3), press: null},
        {at: F(doneAt), press: 'done'},
      ],
    }, close - openAt);
    cam(openAt + 0.1, `${A}:share:box`, 0.45, 'bawah', {free: false, zmaxL: 1.6});
    s.at(g0 - 0.2).cur(`${A}:share:general`, 0.3).click(0.0);
    s.at(gPick - 0.45).cur(`${A}:share:genopt:Anyone with the link`, 0.3);
    s.at(gPick - 0.05).click(0);
    s.at(rOpen - 0.35).cur(`${A}:share:role`, 0.3);
    s.at(rOpen - 0.05).click(0);
    s.at(rPick - 0.4).cur(`${A}:share:roleopt:Editor`, 0.3);
    s.at(rPick - 0.05).click(0);
    s.at(copyAt - 0.35).cur(`${A}:share:copy`, 0.3);
    s.at(copyAt - 0.02).click(0);
    s.at(doneAt - 0.35).cur(`${A}:share:done`, 0.3);
    s.at(doneAt - 0.02).click(0);
    card(t('b3c', 'siapa', 0, 0), close, 'Anyone with the link · Editor', PEACH, 'atas', 44);
  }
  // b3d: 10 menit kemudian, kasir Jakarta mengetik di atas rumus
  {
    s.at(S.b3d - 0.1).ev('clock', {text: 'Kam 10.12'});
    camTable(S.b3d - 0.1, 0.4);
    rest(S.b3d, 'H9');
    const inAt = t('b3d', 'buka', 0, -0.2);
    s.at(inAt);
    ev('sheet.collab', {ref: `D${KAFE.row}`, name: 'Kasir Jakarta', color: ORANGE}, endOf('b3e') + 0.2 - inAt);
    card(S.b3d, inAt, 'Kam 10.12', SKY, 'atas');
    const typeAt = t('b3d', 'ngetik', 0, 0);
    const enter = Math.max(typeAt + 1.0, t('b3d', 'rumusnya', 0, -0.1));
    s.at(typeAt);
    ev('sheet.type', {ref: `D${KAFE.row}`, text: KAFE.admin, typeD: sec(0.9)}, enter - typeAt);
    s.at(enter);
    ev('sheet.select', {a: 'J60'});
    s.sfx('pop', 0.3);
  }
  meme('b3d');
  // b3e: balik salah lagi; kalo berhenti di sini, manual menang
  {
    const kAt = t('b3e', 'kalo', 0, -0.15);
    card(S.b3e, kAt, '24 lagi?', PEACH, 'atas');
    mark(S.b3e, kAt, `D${KAFE.row}`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3.5, chip: 'rumus hilang', chipAt: t('b3e', 'salah', 0, -0.1)});
    board(kAt, endOf('b3e') + 0.35, {manual: [25 * 60, 25 * 60, 'file aman'], rumus: [60, 60], run: [kAt, kAt + 0.1], score: [1, 2], prev: [0, 2], scoreAt: t('b3e', 'manual', 0, 0), q: true});
  }
  // b3f: klik kanan > Show edit history
  {
    camTable(S.b3f - 0.15, 0.01, 'bawah', `${A}:A1:I8`);
    const ctxItems = ['Cut', 'Copy', 'Paste', 'Insert 1 row above', 'Delete row', 'Show edit history', 'View more cell actions'];
    const kAt = t('b3f', 'kanan', 0, -0.1);
    s.at(kAt - 0.45).cur(`${A}:D${KAFE.row}`, 0.4);
    s.at(kAt).click(0.04);
    select(kAt, `D${KAFE.row}`);
    const pickAt = t('b3f', 'riwayat', 0, 0.2);
    s.at(kAt + 0.05);
    ev('sheet.ctx', {ref: `D${KAFE.row}`, items: ctxItems, item: 'Show edit history', hoverAt: sec(pickAt - 0.4 - kAt)}, pickAt - kAt);
    s.at(kAt + 0.15).cur(`${A}:ctx:D${KAFE.row}:Show edit history`, 0.45);
    s.at(pickAt - 0.05).click(0);
    s.at(pickAt + 0.05);
    ev('sheet.edithist', {ref: `D${KAFE.row}`, who: 'Kasir Jakarta', when: 'Hari ini, 10.12', prev: F_KIRIM(KAFE.row), now: KAFE.admin, color: ORANGE}, endOf('b3f') + 0.1 - (pickAt + 0.05));
    cam(pickAt, `${A}:A1:E7+${A}:edithist:D${KAFE.row}`, 0.45, 'bawah', {zmaxL: 1.6});
    rest(pickAt + 0.3, 'C9');
    card(t('b3f', 'keliatan', 0, -0.1), endOf('b3f') + 0.1, 'Siapa · jam berapa · isi lama', BUTTER, 'bawah', 46);
  }
  // b3g: riwayat versi -> pulihkan
  {
    select(S.b3g - 0.2, 'J60');
    const mEnd = pickMenu(t('b3g', 'buka', 0, -0.3), 'File', 'Version history', 'See version history');
    const pickAt = t('b3g', 'pilih', 0, 0.1);
    const resAt = Math.max(pickAt + 0.9, t('b3g', 'pulihin', 0, 0));
    const end = endOf('b3g');
    const F = (x: number) => sec(x - mEnd);
    s.at(mEnd);
    ev('sheet.versions', {
      items: [
        {when: 'Hari ini, 10.12', who: 'Kasir Jakarta', color: ORANGE},
        {when: 'Hari ini, 09.58', who: 'Kamu', color: PURPLE},
        {when: 'Kemarin, 16.40', who: 'Kamu', color: PURPLE},
      ],
      hl: [{ref: `D${KAFE.row}`, color: ORANGE}],
      steps: [
        {at: F(pickAt - 0.3), hover: 'v1'},
        {at: F(pickAt), pick: 1, hover: null},
        {at: F(resAt - 0.15), hover: 'restore'},
      ],
    }, resAt + 0.25 - mEnd);
    cam(mEnd + 0.05, `${A}:A1:E7+${A}:ver:head`, 0.45, 'bawah', {free: false, zmaxL: 1.4});
    s.at(pickAt - 0.45).cur(`${A}:ver:item:1`, 0.35);
    s.at(pickAt - 0.02).click(0);
    // pratinjau versi 09.58: rumus Kafe Teras masih utuh
    s.at(pickAt + 0.03);
    ev('sheet.set', {ref: `D${KAFE.row}`, text: F_KIRIM(KAFE.row)});
    s.at(resAt - 0.4).cur(`${A}:ver:restore`, 0.35);
    s.at(resAt - 0.02).click(0);
    s.at(resAt + 0.2);
    ev('sheet.set', {ref: `D${KAFE.row}`, text: F_KIRIM(KAFE.row), flash: true});
    s.sfx('chime', 0.35);
    camTable(resAt + 0.3, 0.45, 'atas');
    rest(resAt + 0.35, 'H9');
    card(t('b3g', 'tiap', 0, -0.1), resAt, 'Tiap orang punya warna', LAV, 'bawah', 46);
    card(resAt + 0.3, end + 0.1, 'Rumusnya balik: 28/12', MINT_C, 'atas');
    mark(resAt + 0.35, end + 0.1, `D${KAFE.row}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3});
  }
  // b3h–b3i: atur peran; link terbatas; undang kasir sebagai Editor
  {
    s.at(S.b3h - 0.2).cam('wide', 0.4, {whoosh: false});
    s.at(S.b3h - 0.1).cur(`${A}:sharebtn`, 0.4);
    const openAt = S.b3h + 0.35;
    s.at(openAt).click(0);
    const vAt = t('b3h', 'viewer', 0, -0.1);
    const cAt = t('b3h', 'commenter', 0, -0.1);
    const eAt = t('b3h', 'editor', 0, -0.1);
    const gAt = t('b3i', 'balikin', 0, -0.2);
    const gPick = t('b3i', 'terbatas', 0, 0.1);
    const invAt = t('b3i', 'undang', 0, 0);
    const doneAt = t('b3i', 'data', 0, 0.2);
    const close = endOf('b3i');
    const kasir = ['jakarta', 'bandung', 'yogya'].map((c) => ({name: `Kasir ${c[0].toUpperCase()}${c.slice(1)}`, email: `kasir.${c}@kopisenja.id`, role: 'Editor'}));
    const F = (x: number) => sec(x - openAt);
    s.at(openAt);
    ev('sheet.share', {
      general: 'Anyone with the link',
      role: 'Editor',
      steps: [
        {at: F(vAt - 0.3), menu: 'role', hover: null},
        {at: F(vAt), hover: 'Viewer'},
        {at: F(cAt), hover: 'Commenter'},
        {at: F(eAt), hover: 'Editor'},
        {at: F(gAt - 0.2), menu: null, hover: 'general'},
        {at: F(gAt + 0.1), menu: 'general', hover: null},
        {at: F(gPick - 0.4), hover: 'Restricted'},
        {at: F(gPick), menu: null, hover: null, general: 'Restricted'},
        {at: F(invAt + 0.2), people: kasir.slice(0, 1)},
        {at: F(invAt + 0.6), people: kasir.slice(0, 2)},
        {at: F(invAt + 1.0), people: kasir},
        {at: F(doneAt), press: 'done'},
      ],
    }, close - openAt);
    cam(openAt + 0.1, `${A}:share:box`, 0.45, 'bawah', {free: false, zmaxL: 1.6});
    s.at(vAt - 0.6).cur(`${A}:share:role`, 0.3);
    s.at(vAt - 0.32).click(0);
    s.at(vAt - 0.1).cur(`${A}:share:roleopt:Viewer`, 0.2);
    s.at(cAt - 0.1).cur(`${A}:share:roleopt:Commenter`, 0.2);
    s.at(eAt - 0.1).cur(`${A}:share:roleopt:Editor`, 0.2);
    s.at(gAt - 0.3).cur(`${A}:share:general`, 0.3);
    s.at(gAt + 0.05).click(0);
    s.at(gPick - 0.45).cur(`${A}:share:genopt:Restricted`, 0.3);
    s.at(gPick - 0.05).click(0);
    s.at(invAt - 0.3).cur(`${A}:share:input`, 0.3);
    s.at(invAt).click(0);
    s.at(doneAt - 0.35).cur(`${A}:share:done`, 0.3);
    s.at(doneAt - 0.02).click(0);
    card(S.b3h, gAt - 0.2, 'Viewer · Commenter · Editor', LAV, 'atas', 46);
    card(gAt - 0.2, close, 'Restricted + undang kasir', MINT_C, 'atas', 46);
  }
  // b3j: blok kolom Kirim & Sisa -> Data > Protect sheets and ranges
  {
    camTable(S.b3j - 0.1, 0.4, 'atas', `${A}:A1:E14`);
    rest(S.b3j - 0.1, 'H9', 0.3);
    drag(t('b3j', 'blok', 0, 0), 'D2', 'E9', 0.6);
    select(t('b3j', 'blok', 0, 0.65), 'D2', `E${PREP_LAST}`);
    card(S.b3j, t('b3j', 'blok', 0, -0.1), 'Editor bisa ngubah rumus', PEACH, 'atas');
    const itemAt = pickMenu(t('b3j', 'data', 0, -0.5), 'Data', 'Protect sheets and ranges');
    s.at(itemAt + 0.05);
    ev('sheet.protect', {
      range: `${PESANAN}!${PROT_RANGE}`,
      desc: 'Kolom rumus',
      steps: [
        {at: sec(S.b3k - (itemAt + 0.05) - 0.3), hover: 'setperm'},
        {at: sec(t('b3k', 'pilihan', 0, -0.1) - (itemAt + 0.05)), permAt: sec(t('b3k', 'pilihan', 0, -0.1) - (itemAt + 0.05)), hover: null},
        {at: sec(t('b3k', 'peringatan', 0, -0.1) - (itemAt + 0.05)), hover: 'warn'},
        {at: sec(t('b3k', 'dibatasi', 0, -0.1) - (itemAt + 0.05)), hover: 'restrict'},
        {at: sec(t('b3k', 'pilih', 0, 0) - (itemAt + 0.05)), pick: 'restrict', hover: null},
        {at: sec(endOf('b3k') - 0.45 - (itemAt + 0.05)), hover: 'done'},
        {at: sec(endOf('b3k') - (itemAt + 0.05)), permOut: sec(endOf('b3k') - (itemAt + 0.05))},
      ],
    }, endOf('b3k') + 0.3 - (itemAt + 0.05));
    cam(itemAt + 0.1, `${A}:A1:E6+${A}:prot:head`, 0.45, 'bawah', {free: false, zmaxL: 1.4});
    rest(itemAt + 0.2, 'B9');
    card(itemAt + 0.2, endOf('b3j') + 0.1, `Range: ${PESANAN}!${PROT_RANGE}`, SKY, 'bawah', 44);
  }
  // b3k: Set permissions -> dibatasi, cuma kamu
  {
    const perm = t('b3k', 'pilihan', 0, -0.1);
    s.at(S.b3k - 0.4).cur(`${A}:prot:setperm`, 0.35);
    s.at(perm - 0.05).click(0);
    cam(perm + 0.05, `${A}:prot:perm:box`, 0.45, 'bawah', {free: false, zmaxL: 1.6});
    s.at(t('b3k', 'peringatan', 0, -0.3)).cur(`${A}:prot:perm:warn`, 0.3);
    s.at(t('b3k', 'dibatasi', 0, -0.3)).cur(`${A}:prot:perm:restrict`, 0.3);
    s.at(t('b3k', 'pilih', 0, -0.05)).click(0);
    s.at(t('b3k', 'kamu', 0, -0.4)).cur(`${A}:prot:perm:who`, 0.3);
    s.at(endOf('b3k') - 0.5).cur(`${A}:prot:perm:done`, 0.3);
    s.at(endOf('b3k') - 0.05).click(0);
    card(S.b3k, endOf('b3k'), 'Peringatan vs dibatasi', BUTTER, 'atas');
  }
  // b3l: pemilik tidak bisa dikunci
  {
    select(S.b3l - 0.2, 'J60');
    camTable(S.b3l - 0.1, 0.45, 'atas');
    rest(S.b3l, 'H9');
    card(S.b3l, endOf('b3l') + 0.1, 'Pemilik tetap bisa edit', LAV, 'atas');
    mark(S.b3l + 0.2, endOf('b3l') + 0.1, `D1:E${P_LAST}`, {color: PURPLE, fill: 'rgba(196,182,245,0.18)', w: 3, chip: 'dikunci', chipAt: S.b3l + 0.4});
  }
  // b3m: rumus ditarik sampai baris 100 -> baris kosong 1899 -> bungkus IF
  {
    camTable(S.b3m - 0.1, 0.4, 'atas', `${A}:A1:E14`);
    const fAt = t('b3m', 'ditarik', 0, 0);
    fillDown(fAt, 'D', KAFE.row, 14, 0.6);
    rest(fAt + 0.7, 'H9');
    select(fAt + 0.75, 'J60');
    card(t('b3m', 'baris', 1, -0.1), t('b3m', 'bungkus', 0, -0.2), 'Baris kosong: 30/12/1899?', PEACH, 'atas', 46);
    mark(t('b3m', 'tahun', 0, -0.3), t('b3m', 'bungkus', 0, -0.2), `D${P_LAST + 1}:D14`, {color: CORAL_LINE, fill: CORAL_FILL, w: 3});
    const bAt = t('b3m', 'bungkus', 0, -0.1);
    cam(bAt - 0.1, `${A}:A1:E14`, 0.4, 'mid', {zmaxL: 1.6});
    clickCell(bAt, 'D2', 0.3);
    const tE = Math.max(bAt + 1.3, tEnd('b3m', 'kosong', 1, -0.6));
    s.at(bAt + 0.35);
    ev('sheet.type', {ref: 'D2', from: F_KIRIM(2), text: F_KIRIM_IF(2), typeD: sec(tE - bAt - 0.5)}, tE - bAt - 0.35);
    code(bAt + 0.3, endOf('b3m') + 0.1, F_KIRIM_IF(2), 'rumus di D2', BUTTER, 30);
    card(bAt, endOf('b3m') + 0.1, 'Baris kosong? IF', MINT_C, 'atas');
    camTable(tE + 0.05, 0.35, 'mid', `${A}:A1:E14`);
    const f1 = fillDown(tE + 0.3, 'D', 2, PREP_LAST, 0.5);
    // kolom Sisa ikut dibungkus IF (di balik kartu rumus; narasi hanya membahas Kirim)
    s.at(f1 + 0.05);
    for (let r = 2; r <= PREP_LAST; r++) ev('sheet.set', {ref: `E${r}`, text: F_SISA_IF(r)});
    rest(f1 + 0.1, 'H9');
    select(f1 + 0.15, 'J60');
  }

  // ===================================================================== CEK HASIL
  {
    s.at(S.c1 - 0.4).ev('clock', {text: 'Kam 16.00'});
    card(S.c1 - 0.3, S.c1 + 1.6, 'Kam 16.00', SKY, 'atas');
    camTable(S.c1 - 0.3, 0.45, 'atas', `${A}:A1:E10`);
    rest(S.c1, 'H10');
    const isiAt = t('c1', 'ngisi', 0, -0.3);
    const step = Math.max(0.35, (t('c1', 'tanggal', 1, 0) - isiAt) / (SORE.length * 3 + 1));
    let at = isiAt;
    for (const r of SORE) {
      s.at(at);
      ev('sheet.collab', {ref: `A${r.row}`, name: r.kasir, color: r.kasir.includes('Bandung') ? '#1e8e3e' : r.kasir.includes('Jakarta') ? ORANGE : '#d93025'}, step * 3);
      for (const [c, v] of [['A', r.nama], ['B', r.pesan], ['C', String(r.hari)]] as const) {
        s.at(at);
        ev('sheet.set', {ref: `${c}${r.row}`, text: v, flash: true});
        at += step;
      }
    }
    card(t('c1', 'tanggal', 0, -0.1), endOf('c1') + 0.1, 'Tanggal kirim keisi sendiri', MINT_C, 'atas');
    mark(at, endOf('c1') + 0.1, `D${SORE[0].row}:D${SORE[SORE.length - 1].row}`, {color: GREEN, fill: 'rgba(160,225,195,0.30)', w: 3, chip: 'otomatis', chipAt: at + 0.2});
  }
  {
    const cAt = S.c2 - 0.1;
    s.at(cAt);
    ev('sheet.collab', {ref: `D${KAFE.row}`, name: 'Kasir Jakarta', color: ORANGE}, endOf('c2') - cAt);
    const tryAt = t('c2', 'ngetik', 0, 0);
    s.at(tryAt);
    ev('sheet.type', {ref: `D${KAFE.row}`, text: '24', cancel: true}, 0.5);
    const dAt = Math.max(tryAt + 0.55, t('c2', 'ditolak', 0, -0.2));
    s.at(dAt);
    ev('sheet.dialog', {title: 'Protected cell', text: PROT_MSG}, endOf('c2') + 0.1 - dAt);
    s.sfx('pop', 0.35);
    card(t('c2', 'ditolak', 0, -0.1), endOf('c2') + 0.1, 'Dikunci', PEACH, 'atas');
  }
  {
    const tabAt = goTab(S.c3 - 0.3, MEMBER, 'J9');
    cam(tabAt + 0.05, `${A}:A1:H13`, 0.4, 'atas', {zmaxL: 1.5});
    const pAt = Math.max(tabAt + 0.4, t('c3', 'ditempel', 0, -0.1));
    s.at(pAt);
    ev('sheet.paste', {tab: MEMBER, set: 'sore'}, 0.5);
    const f0 = pAt + 0.7;
    for (const [i, col] of ['C', 'D', 'E'].entries()) {
      s.at(f0 + i * 0.35);
      ev('sheet.fill', {from: `${col}${M_LAST}`, to: `${col}${M_SORE_LAST}`}, 0.3);
    }
    s.at(f0).cur(`${A}:handle:E${M_SORE_LAST}`, 1.0);
    const gAt = Math.max(f0 + 1.2, t('c3', 'unik', 0, -0.6));
    clickCell(gAt, 'G3', 0.3);
    s.at(gAt + 0.35);
    ev('sheet.type', {ref: 'G3', from: F_UNIK_RAPI_N(M_LAST), text: F_UNIK_RAPI_N(M_SORE_LAST), typeD: sec(0.4)}, 0.6);
    s.at(gAt + 0.95);
    ev('sheet.roll', {tab: MEMBER, from: {G3: UNIK.rapi}}, 0.6);
    rest(gAt + 1.0, 'J9');
    select(gAt + 1.05, 'J60');
    card(t('c3', 'ditempel', 1, -0.1), endOf('c3') + 0.1, `+3 baris, +${UNIK.sore - UNIK.rapi} member`, MINT_C, 'atas');
    const sitiAt = t('c3', 'siti', 0, -0.2);
    for (const r of SITI) mark(sitiAt, endOf('c3') + 0.1, `D${r}`, {color: '#e0a800', fill: 'rgba(255,224,138,0.55)', w: 3, ...(r === SITI[1] ? {chip: 'Siti', chipAt: sitiAt + 0.2} : {})});
    mark(gAt + 1.0, endOf('c3') + 0.1, 'G3', {color: GREEN, fill: 'rgba(160,225,195,0.3)', w: 3});
  }
  board(S.c4 - 0.15, M.M3.t, {
    title: 'Skor akhir',
    manual: [0, 160 * 60, '3 file, isinya beda', t('c4', 'manual', 0, 0)],
    rumus: [0, 14 * 60],
    run: [S.c4, t('c4', 'lawan', 0, 0.6)],
    score: [0, 3],
    prev: [0, 2],
    scoreAt: t('c4', 'tiga', 0, 0),
  });
  meme('c4');

  // ===================================================================== BADGE BAB (kiri atas)
  const sesi: [Key, Key | null, string, string, string, string][] = [
    ['b1a', 'b2a', 'Tanggal kirim', 'calendar', '#d6f2e6', '#2f9a6e'],
    ['b2a', 'b3a', 'Nomor HP + link WA', 'search', '#e7e0fb', PURPLE],
    ['b3a', 'c1', 'Bagi file ke tim', 'list', '#ffe3d4', '#d9693e'],
    ['c1', 's1', 'Cek hasil', 'check', '#fff3c4', '#b08800'],
  ];
  for (const [a, b, title, icon, tint, accent] of sesi) {
    const from = a === 'c1' ? S.c1 - 0.4 : chapterStart(a) + CH - 0.35;
    const to = b === 's1' ? S.c4 - 0.2 : b === 'c1' ? S.c1 - 0.45 : chapterStart(b!) + 0.4;
    badge(from, to, title, icon, tint, accent);
  }

  // ===================================================================== RANGKUMAN & CTA
  const rBg = S.s1 - 0.3;
  kinbg(rBg, END + HOLD);
  s.at(rBg).sfx('whoosh', 0.4);
  kin(S.s1, endOf('s1') + 0.2, ['Benar · cepat ·', 'ngga gampang dirusak'], {benar: '#c8efdc', cepat: '#ffe9a8', dirusak: '#ffd3bf'}, 104, 340);
  const tints = ['#d6f2e6', '#e7e0fb', '#ffe3d4'];
  const rEnd = endOf('s3') + 0.3;
  s.at(S.s2 - 0.1).ev(
    'roadmap',
    {
      top: 250,
      cardW: 420,
      labelSize: 44,
      items: [
        {label: 'Tanggal', icon: 'clock', at: sec(t('s2', 'tanggal', 0, -0.2)), tint: tints[0]},
        {label: 'Teks', icon: 'search', at: sec(t('s2', 'nomor', 0, -0.2)), tint: tints[1]},
        {label: 'Kerja tim', icon: 'table', at: sec(t('s3', 'kerja', 0, -0.2)), tint: tints[2]},
      ],
    },
    rEnd - (S.s2 - 0.1),
  );
  card(t('s2', 'tanggal', 0, -0.1), t('s2', 'nomor', 0, -0.1), 'Tab Libur · WORKDAY · NETWORKDAYS · $', MINT_C, 'bawah', 44);
  card(t('s2', 'nomor', 0, -0.1), endOf('s2') + 0.1, String.raw`\D · &"" · awalan 62`, LAV, 'bawah', 46);
  card(t('s3', 'kerja', 0, -0.1), rEnd, 'Peran · kunci kolom rumus · riwayat versi', PEACH, 'bawah', 44);
  const askAt = t('cta', 'kamu', 0, -0.15);
  const jobAt = t('cta', 'terus', 0, -0.1);
  kin(S.cta, askAt, ['Level 1', 'Fondasi Kerja tamat'], {tamat: '#c8efdc'}, 110, 330);
  s.at(askAt).cap('Masih manual yang mana?', jobAt - askAt, {style: 'hero', tone: 'light', size: 104, top: 360});
  kin(jobAt, t('cta', 'tulis', 0, -0.1), ['HR · Keuangan · Sales', 'Gudang · Guru · Data analyst'], {hr: '#c8efdc', keuangan: '#ffe9a8', sales: '#ffd3bf', gudang: '#d9d2fa', guru: '#c8efdc', analyst: '#ffe9a8'}, 96, 320);
  s.at(t('cta', 'tulis', 0, -0.1)).cap('Kamu kerja di bagian apa?', END + HOLD - t('cta', 'tulis', 0, -0.1), {style: 'hero', tone: 'light', sub: 'Tulis di komen · Subscribe', size: 104, top: 330});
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
    id: 'manualvsrumus',
    name: 'Manual vs Rumus (WORKDAY, REGEXREPLACE, Share, proteksi)',
    clock: 'Kam 09.00',
    locale: 'id',
    apps,
    windows,
    tail: HOLD,
    hideDock: true,
    formats: ['16x9'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/manualvsrumus/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const manualVsRumus = buildManualVsRumus();

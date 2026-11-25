// Episode L1-2 "Cegah salah ketik sebelum terjadi" (naskah/l1-2-validasi-data.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (public/audio/validasi/vo, durasi dan segmen di vo.json) menentukan waktu adegan.
// Benang merah: SUMIFS yang sama di G3 memberi 97 -> 260 -> 300 (dihitung mesin rumus) seiring isian dirapikan.
// Judul layar = gaya "Label pastel" (ttl variant 1) dan sengaja BERBEDA dari subtitle.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {chunkWords, wordTimes} from '../../core/subtitles';
import vo from './vo.json';
import voice from './voice.json';
import {BAD_CABANG, BAD_JUMLAH, CABANG, CHIP, JKT_LATTE_ROWS, LAST_ROW, ROWS, TABLE_RANGE, answerSteps, daftarCells, inputCells, rowOf} from './data';

const A = 'sheets';
const IN = 'Input Harian';
const DAFTAR = 'Daftar';
const ANS = 'G3';
const COL = (c: string) => `${c}3:${c}${LAST_ROW}`;
export const STEPS = answerSteps();

// ---------- Google Sheets ----------
const dropdowns: Record<string, string[]> = {};
for (const b of BAD_CABANG) dropdowns[`B${b.row}`] = CABANG;

const inputTab: SheetTab = {
  name: IN,
  base: inputCells(),
  styles: [
    {range: 'G2', style: {bold: true, bg: '#fff4c2'}},
    {range: 'G3', style: {bold: true, size: 15, bg: '#fff4c2', align: 'center'}},
  ],
  cols: [76, 124, 92, 74, 70, 22, 250, 120, 96],
  defColW: 80,
  dropdowns,
};
const daftarTab: SheetTab = {name: DAFTAR, base: daftarCells(), styles: [{range: 'A1', style: {bold: true}}], cols: [140], defColW: 80};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Harian - Kopi Senja',
  tabs: [IN, DAFTAR],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [inputTab, daftarTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  menuItems: {
    Insert: [{label: 'Rows'}, {label: 'Columns'}, {label: 'Chart'}, {label: 'Image'}, {label: 'Checkbox'}, {label: 'Dropdown'}, {label: 'Function'}],
    Data: [{label: 'Sort sheet'}, {label: 'Sort range'}, {label: 'Create a filter'}, {label: 'Data validation'}, {label: 'Data cleanup'}, {label: 'Split text to columns'}],
  },
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 60, y: 44, w: 1800, h: 1024},
    tabs: [{app: A, title: 'Penjualan Harian - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara ----------
const KEYS = ['hook', 'tanya', 'cabang', 'dropdown', 'rehook', 'teks', 'aturan', 'checkbox', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {dropdown: 2.4, aturan: 0.8, checkbox: 0.6, jawaban: 0.6};
const LEAD = 0.4;
const GAP = 0.35;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  S[k] = cursor;
  cursor += dur(k) + (PAD[k] ?? 0) + GAP;
}
const END = cursor - GAP;
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);

const wcache = new Map<Key, ReturnType<typeof wordTimes>>();
const words = (k: Key) => {
  if (!wcache.has(k)) wcache.set(k, wordTimes(narr(k), info(k).seg, dur(k)));
  return wcache.get(k)!;
};
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Detik absolut saat kata ke-`nth` diucapkan (perkiraan ±0,5 dtk); melempar galat bila kata tidak ada. */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t0 + plus;
};

const CAM = {zmaxP: 2.4};
/** kamera hasil rumus + bilah rumus (rumus dan angkanya terbaca bersamaan) */
// (koordinat dunia: bilah rumus mulai x≈210, sel G3 di x≈564–814; irisan 490 px memperlihatkan ekor rumus + angka hasil)
const RESULT = 'rect:300,250,520,190';
const PINK = '#ffd3df';

export const buildValidasi = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Judul layar gaya Label pastel di area kosong bawah, di atas subtitle. */
  const title = (from: number, to: number, lines: string[], hi: string[], tint = 0) => s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: 1150}, to - from);
  /** Buka menu lalu klik item; kembali ke waktu klik item + 0,1. */
  const menu = (at: number, name: string, item: string) => {
    s.at(at).cam(`${A}:menu:${name}`, 0.5, {zmaxP: 2.2});
    s.at(at + 0.15).cur(`${A}:menu:${name}`, 0.4).click(0.05);
    ev('sheet.menu', {name, item}, 1.15);
    s.at(at + 0.85).cur(`${A}:item:${name}:${item}`, 0.35).click(0.05);
    return at + 1.3;
  };
  /** Betulkan sel lewat popup dropdown: klik sel, popup terbuka, klik pilihan. Lama ±0,95 dtk. */
  const pick = (at: number, ref: string, to: string) => {
    s.at(at).cur(`${A}:${ref}@r`, 0.3).click(0.04);
    ev('sheet.select', {a: ref});
    ev('sheet.dropdown', {ref, to, options: CABANG, hoverAt: 14}, 0.75);
    s.at(at + 0.42).cur(`${A}:ddi:${ref}:${to}`, 0.28).click(0.04);
  };

  // ===== HOOK: rumus benar, angkanya bohong =====
  s.at(0).open('chrome', 0.01);
  s.at(0).curSet('rect:1700,900,1,1');
  s.at(0).cam(RESULT, 0.01, CAM);
  ev('sheet.table', {range: TABLE_RANGE, name: 'Harian'});
  ev('sheet.select', {a: ANS});
  title(S.hook + 0.15, S.hook + dur('hook') + 0.1, ['Rumus benar', 'angka meleset'], ['meleset']);
  s.at(t('hook', 'bohong', 0, -0.1));
  ev('sheet.format', {range: ANS, style: {bg: PINK}});

  // ===== TANYA: latte Jakarta minggu ini: rumus 97, kasir ±300 =====
  s.at(S.tanya + 0.2).cam(`${A}:A2:E${LAST_ROW}`, 0.8, CAM);
  title(S.tanya + 0.2, t('tanya', 'rumus', 0, -0.1), ['Latte · Jakarta', 'minggu ini'], ['jakarta'], 1);
  title(t('tanya', 'rumus'), S.tanya + dur('tanya') + 0.2, [`Rumus: ${STEPS.awal}`, 'Kasir: ±300'], ['300'], 3);
  const walkAt = t('tanya', 'jakarta', 0, 0.1);
  const walkEnd = t('tanya', 'dua', 0, -0.2);
  const step = (walkEnd - walkAt) / JKT_LATTE_ROWS.length;
  JKT_LATTE_ROWS.forEach((x, i) => {
    s.at(walkAt + i * step).cur(`${A}:B${x.row}@r`, Math.min(0.35, step * 0.8));
    ev('sheet.select', {a: `A${x.row}`, b: `E${x.row}`});
  });
  s.at(t('tanya', 'dua', 0, -0.1)).cam(RESULT, 0.7, CAM);
  s.at(t('tanya', 'dua', 0, 0.1));
  ev('sheet.select', {a: ANS});

  // ===== CABANG: satu kota, empat tulisan =====
  s.at(S.cabang).cam(`${A}:A2:C${LAST_ROW}`, 0.7, CAM);
  s.at(S.cabang + 0.3).cur(`${A}:B2`, 0.4).click(0.05);
  ev('sheet.select', {a: 'B2', b: `B${LAST_ROW}`});
  const mark = (at: number, rows: number[], bg: string) => {
    s.at(at);
    for (const r of rows) ev('sheet.format', {range: `B${r}`, style: {bg}});
    ev('sheet.select', {a: `B${rows[0]}`});
  };
  const jktRows = JKT_LATTE_ROWS.filter((x) => x.r.ketik === 'Jakarta').map((x) => x.row);
  const rowsOf = (pred: (k: string) => boolean) => BAD_CABANG.filter((x) => pred(x.r.ketik)).map((x) => x.row);
  mark(t('cabang', 'jakarta', 0, -0.1), jktRows, '#fff4c2');
  mark(t('cabang', 'jkt', 0, -0.1), rowsOf((k) => /^jkt$/i.test(k)), '#ffe3d4');
  mark(t('cabang', 'dki', 0, -0.1), rowsOf((k) => k.startsWith('DKI')), '#d6f2e6');
  const spasiRow = rowsOf((k) => k.endsWith(' '))[0];
  mark(t('cabang', 'jakarta', 2, -0.1), [spasiRow], '#d7ecff');
  // spasi di belakang: kotak ketik terbuka, kursor teks berkedip SETELAH spasi
  s.at(t('cabang', 'spasi', 0, -0.3)).cam(`${A}:A${spasiRow - 2}:C${spasiRow + 2}`, 0.5, {zmaxP: 3.0});
  s.at(t('cabang', 'spasi', 0, -0.1));
  ev('sheet.type', {ref: `B${spasiRow}`, text: 'Jakarta ', enter: false, typeD: 2}, t('cabang', 'buat', 0, -0.2) - t('cabang', 'spasi', 0, -0.1));
  s.at(t('cabang', 'buat', 0, -0.1)).cam(`${A}:A2:C${LAST_ROW}`, 0.6, CAM);
  ev('sheet.select', {a: 'B2', b: `B${LAST_ROW}`});
  title(t('cabang', 'buat', 1, -0.05), S.cabang + dur('cabang') + 0.2, ['Satu kota', 'empat tulisan'], ['empat'], 2);

  // ===== DROPDOWN: Data -> Data validation -> Dropdown (from a range) =====
  const ddMenuEnd = menu(S.dropdown, 'Data', 'Data validation');
  const panelEnd = t('dropdown', 'isian', 0, -0.15);
  s.at(ddMenuEnd - 0.1).cam(`${A}:panelhead`, 0.5, {zmaxP: 2.2});
  ev('sheet.panel', {title: 'Data validation rules', rows: [['Apply to range', `'${IN}'!B3:B${LAST_ROW}`], ['Criteria', 'Dropdown (from a range)\nDaftar!A2:A4'], ['Chip colors', CABANG.join('   ·   ')], ['If the data is invalid', 'Show a warning']]}, panelEnd - (ddMenuEnd - 0.1));
  s.at(panelEnd - 0.5).cur(`${A}:panelhead`, 0.35).click(0.05);
  s.at(panelEnd - 0.05).cam(`${A}:A2:C${LAST_ROW}`, 0.6, CAM);
  ev('sheet.validate', {range: COL('B'), kind: 'list', options: CABANG, colors: CHIP});
  title(S.dropdown + 0.2, panelEnd, ['Ngga usah ngetik', 'tinggal pilih'], ['pilih'], 1);
  title(t('dropdown', 'isian', 0, 0.05), endOf('dropdown') + 0.2, ['Yang salah', 'ketandai merah'], ['merah'], 4);
  // isian lama yang salah dibetulkan lewat dropdown (bergiliran dari atas)
  const fixAt = t('dropdown', 'benerin', 0, -0.3);
  // gulir sedikit supaya popup baris paling bawah tetap di dalam jendela
  s.at(fixAt - 0.5);
  ev('sheet.scroll', {top: 125}, 0.4);
  BAD_CABANG.forEach((b, i) => pick(fixAt + i * 0.95, `B${b.row}`, b.r.cabang));

  // ===== REHOOK: 260, masih kurang 40 =====
  s.at(S.rehook).cam(RESULT, 0.6, CAM);
  ev('sheet.scroll', {top: 0}, 0.4);
  ev('sheet.select', {a: ANS});
  ev('sheet.format', {range: ANS, style: {bg: '#fff4c2'}});
  title(S.rehook + 0.2, t('rehook', 'berarti', 0, -0.1), [`${STEPS.dropdown}`, `masih bolong ${STEPS.angka - STEPS.dropdown}`], ['bolong'], 3);
  s.at(t('rehook', 'berarti')).cam(`${A}:B2:E${LAST_ROW}`, 1.6, CAM);
  title(t('rehook', 'berarti'), S.rehook + dur('rehook') + 0.2, ['Ada yang', 'ngumpet'], ['ngumpet'], 0);

  // ===== TEKS: "40 cup" kelihatan angka, padahal teks =====
  const cupRow = BAD_JUMLAH[0].row;
  s.at(t('teks', 'ketemu', 0, -0.2)).cam(`${A}:C${cupRow - 3}:E${cupRow + 3}`, 0.6, {zmaxP: 2.8});
  s.at(t('teks', 'ketemu', 0, 0.1)).cur(`${A}:D${cupRow}`, 0.4).click(0.05);
  ev('sheet.select', {a: `D${cupRow}`});
  ev('sheet.format', {range: `D${cupRow}`, style: {bg: PINK}});
  title(t('teks', 'ketemu', 0, 0.1), t('teks', 'dan', 0, -0.1), ['"40 cup"', 'bukan angka'], ['angka'], 2);
  s.at(t('teks', 'kelihatannya', 0, -0.1));
  ev('sheet.select', {a: `D${cupRow - 3}`, b: `D${cupRow + 3}`});
  s.at(t('teks', 'dan', 0, -0.1));
  ev('sheet.select', {a: `D${cupRow}`});
  title(t('teks', 'dan'), S.teks + dur('teks') + 0.2, ['Teks', 'ngga dijumlah'], ['ngga'], 3);

  // ===== ATURAN: harus angka >= 0, tolak isian =====
  s.at(S.aturan);
  ev('sheet.select', {a: 'D3', b: `D${LAST_ROW}`});
  const nMenuEnd = menu(S.aturan + 0.1, 'Data', 'Data validation');
  const nPanelEnd = t('aturan', 'ada', 0, -0.9);
  s.at(nMenuEnd - 0.1).cam(`${A}:panelhead`, 0.5, {zmaxP: 2.2});
  ev('sheet.panel', {title: 'Data validation rules', rows: [['Apply to range', `'${IN}'!D3:D${LAST_ROW}`], ['Criteria', 'Greater than or equal to\n0'], ['If the data is invalid', 'Reject the input'], ['Help text', 'Isi angka saja, tanpa satuan']]}, nPanelEnd - (nMenuEnd - 0.1));
  s.at(nPanelEnd - 0.45).cur(`${A}:panelhead`, 0.3).click(0.05);
  title(S.aturan + 0.2, t('aturan', 'ada', 0, -0.1), ['Harus angka', '≥ 0'], ['angka'], 1);
  // aturan terpasang: "40 cup" ditandai, lalu dibetulkan jadi 40
  s.at(nPanelEnd - 0.05).cam(`${A}:C${cupRow - 3}:E${cupRow + 3}`, 0.5, {zmaxP: 2.8});
  ev('sheet.validate', {range: COL('D'), kind: 'number', min: 0});
  s.at(nPanelEnd + 0.35).cur(`${A}:D${cupRow}`, 0.3).click(0.05);
  ev('sheet.select', {a: `D${cupRow}`});
  ev('sheet.type', {ref: `D${cupRow}`, text: String(BAD_JUMLAH[0].r.jumlah), enter: false}, 0.4);
  s.at(nPanelEnd + 1.15);
  ev('sheet.format', {range: `D${cupRow}`, style: {bg: ''}});
  ev('sheet.set', {ref: `D${cupRow}`, text: String(BAD_JUMLAH[0].r.jumlah), flash: true});
  // ada yang ngetik "cup" lagi: ditolak
  const tryRow = JKT_LATTE_ROWS[2].row; // 18 Nov, isian sudah benar
  const tryVal = ROWS[tryRow - rowOf(0)].jumlah;
  s.at(t('aturan', 'ngetik', 0, -0.4)).cam(`${A}:C${tryRow - 3}:E${tryRow + 3}`, 0.5, {zmaxP: 2.8});
  s.at(t('aturan', 'ngetik', 0, -0.1)).cur(`${A}:D${tryRow}`, 0.3).click(0.05);
  ev('sheet.select', {a: `D${tryRow}`});
  const typeAt = t('aturan', 'ngetik', 0, 0.3);
  const rejectAt = t('aturan', 'ditolak', 0, -0.25);
  s.at(typeAt);
  ev('sheet.type', {ref: `D${tryRow}`, text: `${tryVal} cup`, enter: false, typeD: 24}, rejectAt - typeAt);
  s.at(rejectAt + 0.04);
  ev('sheet.set', {ref: `D${tryRow}`, text: String(tryVal)});
  s.at(rejectAt - 0.05).cam(`${A}:dialogbox`, 0.4, {zmaxP: 2.2});
  s.at(rejectAt);
  const dlgD = endOf('aturan') - rejectAt;
  ev('sheet.dialog', {title: 'There was a problem', text: 'Isi angka saja, tanpa satuan.'}, dlgD);
  s.at(rejectAt + dlgD - 0.65).cur(`${A}:dialog`, 0.4).click(0.05);
  title(t('aturan', 'ada'), endOf('aturan') + 0.2, ['Ditolak', 'sebelum masuk'], ['ditolak'], 3);

  // ===== CHECKBOX: iya, y, YA -> centang =====
  const promoBad = ROWS.map((r, i) => ({r, row: rowOf(i)})).filter((x) => /^(iya|y|YA|tdk)$/.test(x.r.promoKetik));
  s.at(S.checkbox).cam(`${A}:C2:F${LAST_ROW}`, 0.6, CAM);
  s.at(S.checkbox + 0.2).cur(`${A}:E2`, 0.4).click(0.05);
  ev('sheet.select', {a: 'E2', b: `E${LAST_ROW}`});
  for (const [w, re] of [['iya', /^(iya|tdk)$/], ['y', /^y$/], ['ya', /^YA$/]] as [string, RegExp][]) {
    s.at(t('checkbox', w, 0, -0.1));
    for (const x of promoBad.filter((p) => re.test(p.r.promoKetik))) ev('sheet.format', {range: `E${x.row}`, style: {bg: '#ffe3d4'}});
  }
  title(S.checkbox + 0.2, t('checkbox', 'ganti', 0, -0.1), ['Iya? Y? YA?'], ['ya'], 2);
  const cbMenuEnd = menu(t('checkbox', 'ganti', 0, -0.2), 'Insert', 'Checkbox');
  s.at(cbMenuEnd);
  s.cam(`${A}:C2:F${LAST_ROW}`, 0.5, CAM);
  // isi lama diganti nilai TRUE/FALSE, lalu tampil sebagai kotak centang (satu dibiarkan kosong untuk dicentang)
  const clickRow = promoBad.find((x) => x.r.promo)!.row;
  ROWS.forEach((r, i) => {
    const row = rowOf(i);
    ev('sheet.format', {range: `E${row}`, style: {bg: ''}});
    ev('sheet.set', {ref: `E${row}`, text: r.promo && row !== clickRow ? 'TRUE' : 'FALSE'});
  });
  ev('sheet.validate', {range: COL('E'), kind: 'checkbox'});
  const tickAt = t('checkbox', 'centang', 0, -0.35);
  s.at(tickAt).cur(`${A}:E${clickRow}`, 0.3).click(0.05);
  ev('sheet.select', {a: `E${clickRow}`});
  ev('sheet.set', {ref: `E${clickRow}`, text: 'TRUE', flash: true});
  title(t('checkbox', 'ganti'), endOf('checkbox') + 0.2, ['Cukup', 'centang'], ['centang'], 0);

  // ===== JAWABAN: rumus sama, 300 =====
  s.at(S.jawaban).cam(RESULT, 0.7, CAM);
  s.at(S.jawaban + 0.2).cur(`${A}:${ANS}`, 0.4).click(0.05);
  ev('sheet.select', {a: ANS});
  s.at(t('jawaban', 'tiga', 0, -0.1));
  ev('sheet.format', {range: ANS, style: {bg: '#d6f2e6'}});
  title(S.jawaban + 0.2, t('jawaban', 'jadi', 1, -0.1), ['Rumus sama', `${STEPS.awal} → ${STEPS.angka}`], ['sama'], 1);
  s.at(t('jawaban', 'jadi', 1, -0.2)).cam(`${A}:A2:E${LAST_ROW}`, 1.0, CAM);
  s.at(t('jawaban', 'jadi', 1));
  ev('sheet.select', {a: 'A2'});
  title(t('jawaban', 'jadi', 1), endOf('jawaban') + 0.2, ['Cegah salahnya', 'sebelum diketik'], ['sebelum'], 0);

  // ===== CTA: kode -> nama dan harga (pengantar L1-3 XLOOKUP) =====
  s.at(S.cta - 0.1);
  for (const [ref, text] of [['G6', 'Kode'], ['H6', 'Nama'], ['I6', 'Harga']]) ev('sheet.set', {ref, text});
  ev('sheet.format', {range: 'G6:I6', style: {bold: true, bg: '#e4ddfb'}});
  ev('sheet.format', {range: 'H7:I7', style: {bg: '#fff4c2'}});
  s.at(S.cta + 0.1).cam(`${A}:G5:I8`, 0.6, {zmaxP: 2.6});
  s.at(S.cta + 0.6).cur(`${A}:G7`, 0.35).click(0.05);
  ev('sheet.select', {a: 'G7'});
  ev('sheet.type', {ref: 'G7', text: 'LT01', enter: false}, 0.7);
  s.at(S.cta + 1.6);
  for (const ref of ['H7', 'I7']) ev('sheet.set', {ref, text: '?'});
  ev('sheet.format', {range: 'H7:I7', style: {italic: true, color: '#8a6d00', align: 'center'}});
  title(S.cta + 0.2, t('cta', 'follow', 0, -0.1), ['Kode → nama, harga', 'isi sendiri?'], ['sendiri'], 4);
  title(t('cta', 'follow', 0, -0.05), END + 1.0, ['Follow', 'next: isi otomatis'], ['follow'], 2);

  // ===== subtitle per kata dari naskah + segmen ucapan nyata =====
  for (const k of KEYS) {
    for (const c of chunkWords(words(k), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'validasi',
    name: 'L1-2 Cegah salah ketik sebelum terjadi',
    clock: 'Sen 09.12',
    locale: 'id',
    apps,
    windows,
    tail: 1.0,
    hideDock: true,
    formats: ['9x16'],
    voice: KEYS.map((k) => ({file: `audio/validasi/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const validasi = buildValidasi();

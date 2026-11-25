// Episode L1-1 "Data kamu berantakan bukan karena rumusnya" (naskah/l1-1-data-rapi.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (public/audio/datarapi/vo, durasi dan segmen di vo.json) menentukan waktu adegan.
// Judul layar = gaya "Label pastel" (ttl variant 1) dan sengaja BERBEDA dari subtitle: judul = kata kunci, subtitle = ucapan.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {chunkWords, wordTimes} from '../../core/subtitles';
import vo from './vo.json';
import voice from './voice.json';
import {
  ANSWER_FORMULA,
  ANSWER_LABEL,
  HEAD_ROW,
  LAST_ROW,
  ROWS,
  TABLE_RANGE,
  answerValue,
  laporanCells,
  laporanStyles,
  pasteCells,
} from './data';

const A = 'sheets';
const LAP = 'Laporan Q1';
const DATA = 'Data';

// ---------- Google Sheets ----------
const laporanTab: SheetTab = {
  name: LAP,
  base: laporanCells(),
  styles: laporanStyles(),
  cols: [104, 58, 58, 58, 22, 104, 58, 58, 58, 22, 104, 58, 58, 58, 22, 180],
  defColW: 80,
};
const dataTab: SheetTab = {
  name: DATA,
  base: {},
  paste: pasteCells(),
  late: true,
  styles: [
    {range: `D${HEAD_ROW + 1}:D${LAST_ROW}`, style: {align: 'right'}},
    {range: 'G2', style: {bold: true, bg: '#fff4c2'}},
    {range: 'G3', style: {bold: true, size: 15, bg: '#fff4c2', align: 'center'}},
  ],
  cols: [92, 104, 104, 72, 70, 22, 230],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Laporan Penjualan Q1 - Kopi Senja',
  tabs: [LAP, DATA],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [laporanTab, dataTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  menuItems: {
    Format: [
      {label: 'Theme'},
      {label: 'Number', sub: true, children: ['Automatic', 'Plain text', 'Number', 'Percent']},
      {label: 'Alternating colors'},
      {label: 'Convert to table'},
    ],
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
    tabs: [{app: A, title: 'Laporan Penjualan Q1 - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara ----------
const KEYS = ['hook', 'tanya', 'subtotal', 'blok', 'rehook', 'warna', 'tabel', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {blok: 0.6, jawaban: 0.6};
const LEAD = 0.4;
const GAP = 0.35;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  S[k] = cursor;
  cursor += dur(k) + (PAD[k] ?? 0) + GAP;
}
const END = cursor - GAP;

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

export const JAWABAN = answerValue();
const CAM = {zmaxP: 2.4};
const SUM_CELL = 'B11';
const ANS = 'G3';

export const buildDataRapi = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Judul layar gaya Label pastel di area kosong bawah, di atas subtitle. */
  const title = (at: number, lines: string[], hi: string[], d: number, tint = 0) =>
    s.at(at).ev('ttl', {variant: 1, lines, hi, tint, top: 1150}, d);
  /** Kamera ke bilah tab, kursor klik tab; kejadian berikutnya boleh mulai >= at + move + 0,45. */
  const goTab = (name: string, at: number, move = 0.35) => {
    s.at(at - 0.55).cam(`${A}:tabbar`, 0.45, {zmaxL: 1.5, zmaxP: 1.8});
    s.at(at).cur(`${A}:tab:${name}`, move).click(0.04);
    ev('sheet.tab', {name});
    ev('sheet.select', {a: 'A1'});
  };

  // ===== HOOK: laporan cantik, kamera menyapu tiga blok bulan =====
  s.at(0).open('chrome', 0.01);
  s.at(0).curSet('rect:1700,900,1,1');
  s.at(0).cam(`${A}:A1:D9`, 0.01, CAM);
  s.at(S.hook + 1.2).cam(`${A}:F1:I9`, 1.4, CAM);
  s.at(S.hook + 3.0).cam(`${A}:K1:N9`, 1.4, CAM);
  title(S.hook + 0.15, ['Kelihatan rapi...', 'tapi bermasalah'], ['bermasalah'], dur('hook') - 0.1);

  // ===== TANYA: kursor mencari latte Bandung di tiga blok, rumus macet =====
  s.at(S.tanya).cam(`${A}:A1:D9`, 0.8, CAM);
  title(S.tanya + 0.2, ['Latte · Bandung', '3 bulan · tanpa promo'], ['promo'], t('tanya', 'datanya') - S.tanya - 0.1, 1);
  s.at(t('tanya', 'latte') - 0.2).cur(`${A}:B4`, 0.5).click(0.05);
  ev('sheet.select', {a: 'B4'});
  s.at(t('tanya', 'bandung')).cam(`${A}:F1:I9`, 0.7, CAM);
  s.at(t('tanya', 'bandung', 0, 0.75)).cur(`${A}:G4`, 0.45).click(0.05);
  ev('sheet.select', {a: 'G4'});
  s.at(t('tanya', 'bulan')).cam(`${A}:K1:N9`, 0.7, CAM);
  s.at(t('tanya', 'bulan', 0, 0.75)).cur(`${A}:L4`, 0.45).click(0.05);
  ev('sheet.select', {a: 'L4'});
  // ragu di sel kuning (promo)
  s.at(t('tanya', 'promo')).cam(`${A}:F1:I9`, 0.6, CAM);
  s.at(t('tanya', 'promo', 0, 0.6)).cur(`${A}:G4`, 0.4).click(0.05);
  ev('sheet.select', {a: 'G4'});
  // rumus macet: =SUMIFS( lalu kursor teks berkedip
  s.at(t('tanya', 'tapi')).cam(`${A}:A1:D12`, 0.7, CAM);
  s.at(t('tanya', 'tapi', 0, 0.5)).cur(`${A}:${SUM_CELL}`, 0.45).click(0.05);
  ev('sheet.select', {a: SUM_CELL});
  const stuckEnd = S.tanya + dur('tanya') + 0.2;
  s.at(t('tanya', 'tapi', 0, 1.1));
  ev('sheet.type', {ref: SUM_CELL, text: '=SUMIFS(', enter: false, typeD: 18}, stuckEnd - (t('tanya', 'tapi', 0, 1.1)));
  s.at(stuckEnd);
  ev('sheet.set', {ref: SUM_CELL, text: ''});
  title(t('tanya', 'kenapa', 0, -0.1), ['Rumusnya', 'macet'], ['macet'], stuckEnd - t('tanya', 'kenapa') + 0.2, 3);

  // ===== SUBTOTAL: baris TOTAL ikut terjumlah =====
  s.at(S.subtotal).cam(`${A}:A1:D12`, 0.6, CAM);
  s.at(S.subtotal + 0.2).cur(`${A}:A7`, 0.5);
  ev('sheet.select', {a: 'A7', b: 'D7'});
  ev('sheet.format', {range: 'A7:D7', style: {bg: '#ffd3df'}});
  s.at(t('subtotal', 'dijumlah', 0, -0.6)).cur(`${A}:${SUM_CELL}`, 0.4).click(0.05);
  ev('sheet.select', {a: SUM_CELL});
  s.at(t('subtotal', 'dijumlah', 0, -0.1));
  ev('sheet.type', {ref: SUM_CELL, text: '=SUM(B4:B7)', enter: false}, 1.0);
  ev('sheet.format', {range: SUM_CELL, style: {bold: true, bg: '#ffd3df'}});
  title(S.subtotal + 0.2, ['Subtotal ikut', 'terjumlah'], ['terjumlah'], t('subtotal', 'hasilnya') - S.subtotal - 0.2, 2);
  title(t('subtotal', 'hasilnya', 0, -0.05), ['Hasilnya', '2× lipat'], ['lipat'], S.subtotal + dur('subtotal') + 0.3 - t('subtotal', 'hasilnya'), 1);
  // baris TOTAL dihapus: hasil kembali benar
  s.at(S.subtotal + dur('subtotal') + 0.05);
  for (const r of ['A7', 'B7', 'C7', 'D7']) ev('sheet.set', {ref: r, text: ''});
  ev('sheet.format', {range: 'A7:D7', style: {bg: '#ffffff'}});
  ev('sheet.format', {range: SUM_CELL, style: {bg: '#d6f2e6'}});

  // ===== BLOK: tumpuk ke bawah di tab Data =====
  s.at(S.blok).cam(`${A}:A1:D9`, 0.6, CAM);
  s.at(S.blok + 1.3).cam(`${A}:F1:I9`, 1.0, CAM);
  s.at(S.blok + 2.6).cam(`${A}:K1:N9`, 1.0, CAM);
  title(S.blok + 0.2, ['Blok per bulan', 'bikin rumus bingung'], ['bingung'], t('blok', 'jadi', 1) - S.blok - 0.3);
  s.at(t('blok', 'jadi', 1, -0.9));
  ev('sheet.addtab', {name: DATA});
  goTab(DATA, t('blok', 'jadi', 1, -0.3));
  s.at(t('blok', 'jadi', 1, 0.3)).cam(`${A}:A1:D16`, 0.7, CAM);
  s.at(t('blok', 'jadi', 1, 0.4));
  ev('sheet.paste', {tab: DATA}, 2.4);
  s.at(t('blok', 'bulannya', 1, -0.1)).cam(`${A}:A1:B12`, 0.6, CAM);
  ev('sheet.select', {a: 'A2', b: `A${LAST_ROW}`});
  title(t('blok', 'jadi', 1, 0.1), ['Satu kolom', 'buat bulan'], ['kolom'], S.blok + dur('blok') + (PAD.blok ?? 0) - t('blok', 'jadi', 1), 2);

  // ===== REHOOK: kembali ke laporan: sel gabung dan warna =====
  goTab(LAP, S.rehook + 0.15);
  s.at(S.rehook + 0.7).cam(`${A}:A1:D9`, 0.6, CAM);
  ev('sheet.select', {a: 'A2', b: 'D2'});
  title(S.rehook + 0.3, ['Niatnya rapi...', 'malah repot'], ['repot'], dur('rehook') - 0.2, 3);

  // ===== WARNA: rumus ngga bisa baca warna -> kolom Promo =====
  s.at(S.warna + 0.1).cur(`${A}:B2`, 0.4);
  ev('sheet.select', {a: 'A2', b: 'D2'});
  s.at(t('warna', 'warna', 0, -0.2)).cur(`${A}:D4`, 0.5).click(0.05);
  ev('sheet.select', {a: 'D4'});
  s.at(t('warna', 'warna', 0, 0.5)).cur(`${A}:B6`, 0.4).click(0.05);
  ev('sheet.select', {a: 'B6'});
  title(S.warna + 0.2, ['Warna', 'bukan data'], ['data'], t('warna', 'jadi') - S.warna - 0.4, 4);
  goTab(DATA, t('warna', 'jadi', 0, -0.4));
  s.at(t('warna', 'jadi', 0, 0.2)).cam(`${A}:A1:E14`, 0.6, CAM);
  s.at(t('warna', 'jadi', 0, 0.3)).cur(`${A}:E2`, 0.35).click(0.05);
  ev('sheet.select', {a: 'E2'});
  ev('sheet.type', {ref: 'E2', text: 'Promo'}, 0.6);
  ev('sheet.format', {range: 'E2', style: {bold: true}});
  const fillAt = t('warna', 'jadi', 0, 1.0);
  ROWS.forEach((r, i) => {
    s.at(fillAt + i * 0.06);
    ev('sheet.set', {tab: DATA, ref: `E${HEAD_ROW + 1 + i}`, text: r.promo ? 'Ya' : 'Tidak'});
  });
  s.at(fillAt + 0.1);
  ev('sheet.select', {a: `E${HEAD_ROW + 1}`, b: `E${LAST_ROW}`});
  title(t('warna', 'jadi', 0, 0.1), ['Kolom Promo:', 'Ya / Tidak'], ['promo'], S.warna + dur('warna') - t('warna', 'jadi') + 0.2, 0);

  // ===== TABEL: Format -> Convert to table, nama Penjualan =====
  s.at(S.tabel).cam(`${A}:menu:Format`, 0.6, {zmaxP: 2.2});
  s.at(S.tabel + 0.3).cur(`${A}:menu:Format`, 0.45).click(0.05);
  ev('sheet.menu', {name: 'Format', item: 'Convert to table'}, 1.3);
  s.at(S.tabel + 1.0).cur(`${A}:item:Format:Convert to table`, 0.4).click(0.05);
  s.at(S.tabel + 1.85);
  ev('sheet.table', {range: TABLE_RANGE, name: 'Table1'});
  ev('sheet.select', {a: 'A2'});
  s.at(S.tabel + 1.9).cam(`${A}:A1:E12`, 0.6, CAM);
  s.at(t('tabel', 'penjualan', 0, -0.3));
  ev('sheet.tablename', {name: 'Penjualan'}, 0.9);
  title(S.tabel + 0.2, ['Tabel', 'bernama'], ['bernama'], t('tabel', 'sekarang') - S.tabel - 0.2, 1);
  title(t('tabel', 'sekarang', 0, -0.05), ['Panggil pakai', 'Penjualan[...]'], ['penjualan'], S.tabel + dur('tabel') - t('tabel', 'sekarang') + 0.2, 2);

  // ===== JAWABAN: satu rumus =====
  s.at(S.jawaban).cam(`${A}:G1:G6`, 0.6, {zmaxP: 2.2});
  s.at(S.jawaban + 0.1);
  ev('sheet.set', {tab: DATA, ref: 'G2', text: ANSWER_LABEL});
  s.at(S.jawaban + 0.3).cur(`${A}:${ANS}`, 0.4).click(0.05);
  ev('sheet.select', {a: ANS});
  const typeAt = S.jawaban + 0.8;
  const typeEnd = t('jawaban', 'langsung', 0, 0.1);
  s.at(typeAt);
  ev('sheet.type', {ref: ANS, text: ANSWER_FORMULA, enter: false}, typeEnd - typeAt);
  // kamera mengikuti kotak ketik yang memanjang ke kanan
  s.at(typeAt + 0.3).cam(`${A}:J3:M4`, (typeEnd - typeAt) * 0.8, {zmaxP: 2.0});
  s.at(typeEnd + 0.05).cam(`${A}:G1:G6`, 0.5, {zmaxP: 2.4});
  title(S.jawaban + 0.2, ['Balik ke', 'pertanyaan tadi'], ['pertanyaan'], typeEnd - S.jawaban - 0.2, 3);
  title(typeEnd + 0.05, ['Jawabannya:', `${JAWABAN} latte`], ['latte'], t('jawaban', 'jadi') - typeEnd - 0.1, 2);
  s.at(t('jawaban', 'jadi', 0, -0.2)).cam(`${A}:E1:G12`, 0.8, {zmaxP: 2.2});
  title(t('jawaban', 'jadi', 0, -0.05), ['Rapi di mata', '≠ rapi buat rumus'], ['rumus'], S.jawaban + dur('jawaban') + (PAD.jawaban ?? 0) - t('jawaban', 'jadi'), 0);

  // ===== CTA: pengantar episode dropdown (salah ketik) =====
  const ctaRow = LAST_ROW + 1;
  // gulir supaya baris baru ada di tengah layar (bagian bawah layar portrait tertutup judul dan subtitle)
  s.at(S.cta - 0.1);
  ev('sheet.scroll', {top: 500}, 0.5);
  s.at(S.cta + 0.45).cam(`${A}:A24:E${ctaRow + 2}`, 0.5, CAM);
  s.at(S.cta + 0.6).cur(`${A}:B${ctaRow}`, 0.35).click(0.05);
  ev('sheet.select', {a: `B${ctaRow}`});
  ev('sheet.type', {ref: `B${ctaRow}`, text: 'jkt', enter: false}, 0.7);
  s.at(S.cta + 1.8);
  ev('sheet.format', {range: `B${ctaRow}`, style: {bg: '#ffd3df', color: '#c0304a', bold: true}});
  title(S.cta + 0.2, ['jkt? Jakarta?', 'DKI Jakarta?'], ['dki'], t('cta', 'follow') - S.cta - 0.2, 4);
  title(t('cta', 'follow', 0, -0.05), ['Follow', 'next: anti salah ketik'], ['follow'], END - t('cta', 'follow') + 1.0, 2);

  // ===== subtitle per kata dari naskah + segmen ucapan nyata =====
  for (const k of KEYS) {
    for (const c of chunkWords(words(k), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'datarapi',
    name: 'L1-1 Data kamu berantakan bukan karena rumusnya',
    clock: 'Sen 09.41',
    locale: 'id',
    apps,
    windows,
    tail: 1.0,
    hideDock: true,
    formats: ['9x16'],
    voice: KEYS.map((k) => ({file: `audio/datarapi/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const dataRapi = buildDataRapi();

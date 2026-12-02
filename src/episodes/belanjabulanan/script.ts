import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes} from '../../core/subtitles';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {cells, DECEMBER, formulaLines, MONTHS, newExpense, NOVEMBER} from './data';
import voice from './voice.json';
import vo from './vo.json';

const APP = 'sheets';
const TAB = 'Pengeluaran';
const SUMMARY = 'E1:F5';
const LAVENDER = '#e4ddfb';
const PURPLE = '#7754c6';
const MINT = '#d6f2e6';
const GREEN = '#27835b';

const styles: NonNullable<SheetTab['styles']> = [
  {range: 'A1:C1', style: {bold: true, bg: LAVENDER, size: 16}},
  {range: 'A2:C11', style: {size: 16}},
  {range: 'A2:A11', style: {fmt: 'date', align: 'left'}},
  {range: 'C2:C11', style: {fmt: 'idr', align: 'right'}},
  {range: 'E1:F1', style: {bold: true, bg: '#fff1b8', size: 16}},
  {range: 'F1', style: {fmt: 'month', chip: '#fff1b8', align: 'left'}},
  {range: 'E3:F3', style: {bold: true, bg: LAVENDER, size: 16}},
  {range: 'E4:F5', style: {bold: true, size: 20}},
  {range: 'E4:F4', style: {bg: MINT}},
  {range: 'E5:F5', style: {bg: '#d9ecfb'}},
  {range: 'F4:F5', style: {fmt: 'idr', align: 'right'}},
];

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Catatan Pengeluaran',
  tabs: [TAB],
  cols: [125, 116, 122, 22, 120, 174],
  defColW: 88,
  base: {},
  styles: [],
  sheets: [{name: TAB, base: cells, styles, dropdowns: {F1: MONTHS}}],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  dates: {today: '02/12/2026'},
};

type Key = keyof typeof vo;
const timing = voice.scenes.map(({key, narration}) => {
  const info = vo[key as Key];
  const seg = info.seg.map(([a, b]): [number, number] => [a, b]);
  return {key: key as Key, dur: info.dur, words: wordTimes(narration, seg, info.dur)};
});
let cursor = 0.2;
const scenes = Object.fromEntries(timing.map((entry) => {
  const start = cursor;
  const end = start + entry.dur;
  cursor = end + 0.45;
  return [entry.key, {...entry, start, end}];
})) as Record<Key, (typeof timing)[number] & {start: number; end: number}>;

const atWord = (key: Key, word: string, occurrence = 0) => {
  const hit = scenes[key].words.filter(({w}) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === word)[occurrence];
  if (!hit) throw new Error(`Kata "${word}" tidak ada di adegan ${key}`);
  return scenes[key].start + hit.t0;
};

const NUMBERS: [string[], string][] = [
  [['seratus', 'tiga', 'puluh', 'ribu'], 'Rp130.000'],
  [['seratus', 'lima', 'ribu'], 'Rp105.000'],
  [['empat', 'puluh', 'ribu'], 'Rp40.000'],
  [['dua', 'puluh', 'lima', 'ribu'], 'Rp25.000'],
];

const s = new Scene();
const select = (at: number, ref: string) => s.at(at).ev('sheet.select', {app: APP, a: ref});
const cam = (at: number, ref: string, duration = 0.55, safeP = ZONE_P.atas, zmaxP = 2.55) =>
  s.at(at).cam(`${APP}:${ref}`, duration, {safeP, zminP: 1.9, zmaxP});
const title = (from: number, to: number, lines: string[], hi: string[], tint = 0) =>
  s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP.atas, pos: 'atas', size: 72}, to - from);
const mark = (from: number, to: number, range: string, color = PURPLE) =>
  s.at(from).ev('sheet.mark', {app: APP, range, color, w: 3}, to - from);
const pickMonth = (at: number, value: string) => {
  s.at(at).cur(`${APP}:F1@r`, 0.27).click(0.04);
  select(at + 0.30, 'F1');
  s.at(at + 0.30).ev('sheet.dropdown', {app: APP, ref: 'F1', to: value, options: MONTHS, hoverAt: 14}, 0.92);
  s.at(at + 0.71).cur(`${APP}:ddi:F1:${value}`, 0.32).click(0.04);
};

s.at(0).open('chrome', 0.01);
s.at(0).curSet('rect:1060,480,1,1');
select(0, 'H18');
cam(0, SUMMARY, 0.01);
title(0, scenes.hook.end + 0.15, ['Habis berapa', 'bulan ini?'], ['berapa']);
mark(atWord('hook', 'seratus') - 0.15, atWord('hook', 'empat') - 0.15, 'E4:F4', GREEN);
mark(atWord('hook', 'empat') - 0.1, scenes.hook.end + 0.1, 'E5:F5', '#327ba3');

const novemberAt = atWord('bulan', 'november') - 0.6;
cam(scenes.bulan.start - 0.1, 'A1:C10');
title(scenes.bulan.start, novemberAt, ['Tiga kolom'], ['tiga'], 1);
mark(atWord('bulan', 'tanggal') - 0.1, novemberAt - 0.1, 'A1:C1');
cam(novemberAt, SUMMARY, 0.45);
pickMonth(novemberAt + 0.5, NOVEMBER);
title(novemberAt, scenes.bulan.end + 0.2, ['Cek bulan lain'], ['bulan'], 2);
mark(novemberAt + 1.8, scenes.bulan.end + 0.12, 'E4:F5', GREEN);

const formulaStart = atWord('rumus', 'sumifs') + 0.4;
const categoryAt = atWord('rumus', 'kategorinya');
pickMonth(scenes.rumus.start - 0.15, DECEMBER);
select(formulaStart, 'F4');
s.at(formulaStart).ev('sheet.clear', {app: APP, range: 'F5'});
const formulaZone = {y: 440, h: 510};
cam(formulaStart - 0.1, 'A1:C6', 0.55, formulaZone, 2.15);
cam(categoryAt + 0.3, 'E1:F4', 0.5, formulaZone, 2.2);
title(formulaStart, scenes.tanggal.end + 0.2, ['SUMIFS'], ['sumifs']);
mark(atWord('rumus', 'nominal') - 0.1, categoryAt - 0.2, 'C1:C6');
mark(categoryAt + 0.85, scenes.rumus.end + 0.1, 'E4', GREEN);
const datesFrom = atWord('tanggal', 'mulai');
const datesUntil = atWord('tanggal', 'sebelum');
mark(datesFrom, datesUntil - 0.1, 'F1');
s.at(formulaStart).ev('qcard', {
  top: 1000,
  size: 33,
  lines: formulaLines,
  show: ['select', 'where', 'group', 'order'],
  seq: [
    {clause: 'select', at: sec(atWord('rumus', 'nominal'))},
    {clause: 'where', at: sec(categoryAt)},
    {clause: 'group', at: sec(datesFrom)},
    {clause: 'order', at: sec(datesUntil)},
  ],
}, scenes.tanggal.end + 0.22 - formulaStart);

const dragAt = scenes.salin.start + 0.5;
cam(scenes.salin.start - 0.16, SUMMARY, 0.55);
select(dragAt - 0.23, 'F4');
s.at(dragAt - 0.22).cur(`${APP}:handle:F4`, 0.21);
s.at(dragAt).ev('sheet.fill', {app: APP, from: 'F4', to: 'F5'}, 0.65);
s.at(dragAt).cur(`${APP}:handle:F5`, 0.65);
mark(dragAt + 0.75, atWord('salin', 'bulannya') - 0.15, 'E5:F5', GREEN);
mark(atWord('salin', 'bulannya'), scenes.salin.end + 0.12, 'F1');
title(scenes.salin.start, scenes.salin.end + 0.15, ['Tarik ke Transport'], ['transport'], 3);

const addAt = scenes.bukti.start + 0.45;
cam(scenes.bukti.start - 0.2, 'A6:C11');
title(scenes.bukti.start, atWord('bukti', 'total') - 0.1, ['Tambah transaksi'], ['tambah'], 2);
select(addAt, 'A11');
for (const [i, [ref, text]] of Object.entries(newExpense).entries()) {
  s.at(addAt + i * 0.92).ev('sheet.type', {app: APP, ref, text, enter: false}, 0.72);
}
const resultAt = atWord('bukti', 'total') - 0.12;
cam(resultAt, SUMMARY, 0.48);
title(resultAt, scenes.bukti.end + 0.15, ['Rekap ikut berubah'], ['berubah'], 3);
mark(resultAt + 0.55, scenes.bukti.end + 0.08, 'E4:F4', GREEN);

const end = scenes.cta.end + 0.6;
title(scenes.cta.start - 0.1, end, ['Mau cek kategori', 'apa dulu?'], ['kategori'], 1);
for (const {start, words} of Object.values(scenes)) {
  for (const chunk of chunkWords(mergeWords(words, NUMBERS), 4)) {
    s.at(start + chunk.t).ev('sub', {words: chunk.words.map(({w, t0, t1}) => ({
      w, t0: sec(start + t0), t1: sec(start + t1),
    }))}, chunk.d);
  }
}

s.at(end);
export const belanjaBulanan = s.build({
  id: 'belanjabulanan',
  name: 'B5 · Belanja Makan dan Transport Bulanan',
  clock: 'Rab 10.15',
  locale: 'id',
  apps: [{id: APP, type: 'sheets', cfg: sheetCfg}],
  windows: [{
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [{app: APP, title: 'Catatan Pengeluaran - Google Sheets', url: 'docs.google.com/spreadsheets/d/1Pengeluaran/edit', icon: 'sheets.svg'}],
  }],
  formats: ['9x16'],
  hideDock: true,
  tail: 0,
  layoutCheck: true,
  frameCheck: true,
  voice: timing.map(({key, dur}) => ({file: `audio/belanjabulanan/vo/${key}.wav`, t: sec(scenes[key].start), d: sec(dur)})),
});

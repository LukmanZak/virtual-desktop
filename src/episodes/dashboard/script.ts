// Episode: "Dashboard untuk tim konten yang elegan, rapi, dan berguna" (naskah: naskah/dashboard-tim.md).
// Format utama portrait; suara Achird per adegan (public/audio/dashboard/vo, durasi di vo.json) menentukan waktu adegan.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetObj, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {chunkWords, wordTimes} from '../../core/subtitles';
import {FORMAT, MINGGU, dataCells} from './data';

const INK = '#2f2a45';
const A = 'sheets';
const CRIT = '$Q$2';

// ---------- konfigurasi Google Sheets ----------
const sumifs = (col: 'E' | 'F', week: string, fmt: string) => `=SUMIFS(Data!${col}:${col};Data!B:B;${week};Data!C:C;${fmt})`;

const dashCells = (): Record<string, string> => {
  const c: Record<string, string> = {
    B1: 'Dashboard Konten · Kopi Senja',
    B3: 'Minggu',
    C3: '12',
    E3: 'Format',
    F3: 'Semua',
    P2: 'Kriteria format',
    Q2: '=IF(F3="Semua";"*";F3)',
    P4: 'KPI',
    Q4: 'Minggu ini',
    R4: 'Minggu lalu',
    P5: 'Jangkauan',
    Q5: sumifs('E', '$C$3', CRIT),
    R5: sumifs('E', '$C$3-1', CRIT),
    P6: 'Interaksi',
    Q6: sumifs('F', '$C$3', CRIT),
    R6: sumifs('F', '$C$3-1', CRIT),
    P7: 'Tingkat interaksi',
    Q7: '=Q6/Q5',
    R7: '=R6/R5',
    P10: 'Minggu',
    Q10: 'Jangkauan',
    P21: 'Format',
    Q21: 'Interaksi',
  };
  MINGGU.forEach((w, i) => {
    c[`P${11 + i}`] = String(w);
    c[`Q${11 + i}`] = sumifs('E', `P${11 + i}`, CRIT);
  });
  FORMAT.forEach((f, i) => {
    c[`P${22 + i}`] = f;
    c[`Q${22 + i}`] = `=SUMIFS(Data!F:F;Data!B:B;$C$3;Data!C:C;P${22 + i})`;
  });
  return c;
};

const objects: SheetObj[] = [
  {id: 'kpi1', kind: 'scorecard', x: 20, y: 96, w: 260, h: 128, title: 'Jangkauan', tint: '#e7e0fb', color: '#8b7de0', value: 'Q5', baseline: 'R5', fmt: 'k1', hidden: true},
  {id: 'kpi2', kind: 'scorecard', x: 294, y: 96, w: 260, h: 128, title: 'Interaksi', tint: '#d6f2e6', color: '#4fb08a', value: 'Q6', baseline: 'R6', fmt: 'k1', hidden: true},
  {id: 'kpi3', kind: 'scorecard', x: 568, y: 96, w: 260, h: 128, title: 'Tingkat interaksi', tint: '#ffe3d4', color: '#f29b7b', value: 'Q7', baseline: 'R7', fmt: 'pct1', hidden: true},
  {id: 'chart1', kind: 'line', x: 20, y: 244, w: 410, h: 250, title: 'Jangkauan naik atau turun?', tint: '#ffffff', color: '#8b7de0', labels: 'P11:P18', values: 'Q11:Q18', hi: 'C3', hidden: true},
  {id: 'chart2', kind: 'column', x: 444, y: 244, w: 384, h: 250, title: 'Format mana yang paling disukai?', tint: '#ffffff', color: '#8b7de0', labels: 'P22:P25', values: 'Q22:Q25', colors: ['#b9aef2', '#8fd3b6', '#ffbf9f', '#9cc9f2'], hidden: true},
];

export const dashboardTab: SheetTab = {
  name: 'Dashboard',
  base: dashCells(),
  cols: [20, 90, 90, 90, 90, 90, 90, 90, 90, 90, 80, 240, 90, 90, 24, 130, 100, 100],
  defColW: 80,
  bg: '#fbf7f1',
  styles: [
    {range: 'B1:N1', style: {bg: '#ece6fd', bold: true, size: 17, color: INK}},
    {range: 'B3', style: {bold: true, color: '#6b6586'}},
    {range: 'E3', style: {bold: true, color: '#6b6586'}},
    {range: 'C3', style: {chip: '#e4ddfb', bold: true}},
    {range: 'F3', style: {chip: '#d6f2e6', bold: true}},
    {range: 'P2:R25', style: {color: '#8b869f', size: 12}},
    {range: 'Q5:R6', style: {fmt: 'int'}},
    {range: 'Q7:R7', style: {fmt: 'pct1'}},
    {range: 'Q11:Q18', style: {fmt: 'int'}},
    {range: 'Q22:Q25', style: {fmt: 'int'}},
    {range: 'M5:N9', style: {fmt: 'int'}},
  ],
  objects,
  dropdowns: {C3: MINGGU.map(String), F3: ['Semua', ...FORMAT]},
  clutter: 34,
  extraTabs: ['Sheet1', 'Copy of Sheet1', 'Grafik', 'Grafik 2', 'Data lama', 'Backup', 'Untitled'],
};

export const dataTab: SheetTab = {
  name: 'Data',
  base: dataCells(),
  cols: [84, 64, 84, 250, 92, 92],
  defColW: 80,
  styles: [
    {range: 'A1:F1', style: {bold: true, bg: '#f1f3f4'}},
    {range: 'B2:B61', style: {align: 'center'}},
    {range: 'E2:F61', style: {fmt: 'int'}},
  ],
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Dashboard Konten Kopi Senja',
  tabs: ['Dashboard', 'Data'],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [dashboardTab, dataTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  menuItems: {
    View: [
      {label: 'Show', sub: true, children: ['Formula bar', 'Gridlines', 'Formulas', 'Protected ranges']},
      {label: 'Freeze', sub: true, children: ['No rows', '1 row', '2 rows']},
      {label: 'Group', sub: true, children: ['Row 1', 'Column A']},
      {label: 'Full screen'},
    ],
    Format: [
      {label: 'Theme'},
      {label: 'Number', sub: true, children: ['Automatic', 'Plain text', 'Number', 'Percent']},
      {label: 'Alternating colors'},
      {label: 'Convert to table'},
    ],
  },
  customMenu: {label: 'Kirim', items: ['Kirim dashboard ke tim']},
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 60, y: 44, w: 1800, h: 1024},
    tabs: [{app: A, title: 'Dashboard Konten Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari panjang suara ----------
const KEYS = ['hook', 'tunda', 'l1', 'l2', 'rehook', 'l3', 'l4', 'l5', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const dur = (k: Key) => (vo as Record<string, {dur: number}>)[k].dur;
const LEAD = 0.5;
const GAP = 0.35;
const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  S[k] = cursor;
  cursor += dur(k) + GAP;
}
const END = cursor - GAP;

export const FORMULA_TOP5 = '=SORTN(FILTER(Data!C2:F61;Data!B2:B61=C3;(Data!C2:C61=F3)+(F3="Semua")>0);5;0;4;FALSE)';
const WIDE_DASH = `${A}:A1:N27`;

export const buildDashboard = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Kamera menunjuk bilah tab dulu (0,45 dtk), lalu kursor klik tab; kejadian berikutnya mulai >= at + move + 0,1. */
  const goTab = (name: string, at: number, move = 0.35) => {
    s.at(at - 0.55).cam(`${A}:tabbar`, 0.45, {zmaxL: 1.5, zmaxP: 1.8});
    s.at(at).cur(`${A}:tab:${name}`, move).click(0.04);
    ev('sheet.tab', {name});
    ev('sheet.select', {a: 'A1'});
  };
  const card = (text: string, at: number, d: number, tint: string, extra: Record<string, any> = {}) => s.at(at).cap(text, d, {style: 'card', tint, ...extra});

  // ===== HOOK: tabel Data panjang, tanpa ringkasan =====
  s.at(0).open('chrome', 0.45);
  s.at(0).curSet('rect:1500,700,1,1');
  s.at(0.01);
  ev('sheet.tab', {name: 'Data'});
  s.at(S.hook + 0.1).cam(`${A}:C1:F14`, 1.0, {zmaxL: 2.0});
  s.at(S.hook + 0.3);
  ev('sheet.scroll', {top: 800}, 4.6);
  // pembuka tipografi kinetik (sinkron dengan frasa suara: 0 / 2,0 / 3,54 dtk)
  s.at(0).ev('kinbg', {}, S.hook + 5.6);
  s.at(0.2).ev('kin', {lines: ['Timmu posting', 'setiap hari.'], size: 118, hi: {posting: '#ffd3bf'}}, S.hook + 2.0 - 0.2);
  s.at(S.hook + 2.0).ev('kin', {lines: [{t: 'Tapi ada yang', s: 118}, {t: 'tahu,', s: 200}], hi: {tahu: '#d9d2fa'}, top: 700}, 1.45);
  s.at(S.hook + 3.54).ev('kin', {lines: [{t: 'Konten mana', s: 140}, {t: 'yang benar-benar', s: 104}, {t: 'jalan?', s: 220}], hi: {jalan: '#ffe08a', 'benar-benar': '#d9d2fa'}, top: 560}, 1.95);

  // ===== TUNDA: dashboard berantakan lalu dirapikan =====
  goTab('Dashboard', S.tunda - 0.9, 0.5);
  s.at(S.tunda + 0.1).cam('rect:250,140,620,800', 0.9, {zmaxL: 1.0});
  s.at(S.tunda + 2.2).cam(`${A}:tabbar`, 0.8, {zmaxL: 1.4, zmaxP: 1.8});
  s.at(S.tunda + 3.4).cam('rect:250,140,620,800', 0.7, {zmaxL: 1.0});
  s.at(S.tunda + 3.7);
  ev('sheet.declutter', {}, 1.6);
  card('1 halaman ·\n5 langkah', S.tunda + 5.0, dur('tunda') - 5.0 + 0.2, '#d6f2e6');

  // ===== LANGKAH 1: pisahkan data dan tampilan =====
  s.at(S.l1).step(1, 5, 'Pisahkan data dari tampilan', dur('l1') + GAP);
  s.at(S.l1 + 0.1).cam(`${A}:A1:G8`, 0.9, {zmaxL: 2.0});
  goTab('Data', S.l1 + 2.4);
  s.at(S.l1 + 2.82);
  ev('sheet.scroll', {top: 0}, 0.01);
  s.at(S.l1 + 2.95).cam(`${A}:C1:F12`, 0.9, {zmaxL: 2.0});
  s.at(S.l1 + 4.1).cur(`${A}:C2`, 0.5).click(0.05);
  ev('sheet.select', {a: 'A2', b: 'F2'});
  goTab('Dashboard', S.l1 + 6.0);
  s.at(S.l1 + 6.42);
  ev('sheet.select', {a: 'Q5'});
  s.at(S.l1 + 6.45).cam(`${A}:formulatext`, 0.8, {zmaxL: 2.0, zmaxP: 2.3});
  s.at(S.l1 + 8.0).cam(`${A}:A1:G8`, 0.9, {zmaxL: 2.0});
  s.at(S.l1 + 8.2);
  ev('sheet.select', {a: 'A1'});

  // ===== LANGKAH 2: angka penting + pembanding =====
  s.at(S.l2).step(2, 5, 'Angka penting + pembanding', dur('l2') + GAP);
  s.at(S.l2 + 0.2).cam(`${A}:obj:kpi1`, 0.8, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l2 + 2.4).cam(`${A}:P4:R7`, 0.8, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l2 + 2.9);
  ev('sheet.select', {a: 'Q5', b: 'R5'});
  s.at(S.l2 + 3.95).cam(`${A}:obj:kpi1`, 0.6, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l2 + 4.0);
  ev('sheet.select', {a: 'A1'});
  s.at(S.l2 + 4.2);
  ev('sheet.obj', {id: 'kpi1', show: true}, 0.8);
  s.sfx('pop', 0.5);
  s.at(S.l2 + 5.1).cam(`${A}:obj:kpi2`, 0.5, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l2 + 5.3);
  ev('sheet.obj', {id: 'kpi2', show: true}, 0.8);
  s.sfx('pop', 0.5);
  s.at(S.l2 + 6.1).cam(`${A}:obj:kpi3`, 0.5, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l2 + 6.3);
  ev('sheet.obj', {id: 'kpi3', show: true}, 0.8);
  s.sfx('pop', 0.5);
  s.at(S.l2 + 7.7).cam(`${A}:obj:kpi1`, 0.6, {zmaxL: 2.2, zmaxP: 2.6});
  s.at(S.l2 + 8.1);
  ev('sheet.pulse', {id: 'kpi1'});
  s.at(S.l2 + 8.85).cam(`${A}:obj:kpi3`, 0.6, {zmaxL: 2.2, zmaxP: 2.6});
  s.at(S.l2 + 9.2);
  ev('sheet.pulse', {id: 'kpi3'});

  // ===== REHOOK =====
  s.at(S.rehook).cam(`${A}:obj:chart1`, 0.6, {zmaxL: 2.0, zmaxP: 2.2});
  card('Grafik?\nCukup dua.', S.rehook + 0.1, dur('rehook') - 0.1 + 0.1, '#ffd9c7');

  // ===== LANGKAH 3: dua grafik =====
  s.at(S.l3).step(3, 5, 'Dua grafik saja', dur('l3') + GAP);
  s.at(S.l3 + 0.1).cam(`${A}:obj:chart1`, 0.7, {zmaxL: 2.1, zmaxP: 2.3});
  s.at(S.l3 + 0.9);
  ev('sheet.obj', {id: 'chart1', show: true}, 2.2);
  s.sfx('pop', 0.45);
  s.at(S.l3 + 3.9).cam(`${A}:obj:chart2`, 0.7, {zmaxL: 2.1, zmaxP: 2.3});
  s.at(S.l3 + 4.4);
  ev('sheet.obj', {id: 'chart2', show: true}, 1.8);
  s.sfx('pop', 0.45);
  s.at(S.l3 + 7.1).cam(`${A}:obj:chart1`, 0.7, {zmaxL: 2.1, zmaxP: 2.3});
  s.at(S.l3 + 7.35);
  ev('sheet.pulse', {id: 'chart1'});
  s.at(S.l3 + 8.3).cam(`${A}:obj:chart2`, 0.7, {zmaxL: 2.1, zmaxP: 2.3});
  s.at(S.l3 + 8.55);
  ev('sheet.pulse', {id: 'chart2'});

  // ===== LANGKAH 4: hemat warna + lima teratas =====
  s.at(S.l4).step(4, 5, 'Hemat warna, lima teratas', dur('l4') + GAP);
  s.at(S.l4 + 0.3).cam(WIDE_DASH, 0.9, {zmaxL: 1.5, targetP: `${A}:obj:chart1`, zmaxP: 2.1});
  s.at(S.l4 + 1.9);
  ev('sheet.pulse', {id: 'chart1'});
  s.at(S.l4 + 2.5);
  ev('sheet.pulse', {id: 'chart2'});
  s.at(S.l4 + 3.3).cam(WIDE_DASH, 0.6, {zmaxL: 1.5, targetP: `${A}:obj:kpi1`, zmaxP: 2.4});
  s.at(S.l4 + 3.65);
  ev('sheet.pulse', {id: 'kpi1'});
  s.at(S.l4 + 4.0).cam(WIDE_DASH, 0.5, {zmaxL: 1.5, targetP: `${A}:obj:kpi2`, zmaxP: 2.4});
  s.at(S.l4 + 4.3);
  ev('sheet.pulse', {id: 'kpi2'});
  s.at(S.l4 + 4.7).cam(WIDE_DASH, 0.5, {zmaxL: 1.5, targetP: `${A}:obj:kpi3`, zmaxP: 2.4});
  s.at(S.l4 + 5.0);
  ev('sheet.pulse', {id: 'kpi3'});
  s.at(S.l4 + 5.75);
  ev('sheet.set', {ref: 'K3', text: '5 postingan teratas minggu ini'});
  ['Format', 'Judul', 'Jangkauan', 'Interaksi'].forEach((h, i) => ev('sheet.set', {ref: `${'KLMN'[i]}4`, text: h}));
  ev('sheet.format', {range: 'K3', style: {bold: true, size: 15, color: INK}});
  ev('sheet.format', {range: 'K4:N4', style: {bold: true, bg: '#ece6fd', color: INK, size: 12}});
  s.at(S.l4 + 5.75).cam(`${A}:K3:N9`, 0.8, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l4 + 6.05).cur(`${A}:K5`, 0.5).click(0.04);
  ev('sheet.select', {a: 'K5'});
  s.at(S.l4 + 6.65);
  ev('sheet.type', {ref: 'K5', text: FORMULA_TOP5, enter: false}, 1.3);
  s.at(S.l4 + 7.95).sfx('ding', 0.35);
  s.at(S.l4 + 8.3).cur(`${A}:L5@l`, 0.5);
  s.at(S.l4 + 8.8);
  ev('sheet.format', {range: 'K5:N5', style: {bg: '#fff3c4', bold: true}});
  ev('sheet.pulse', {id: 'chart1'});

  // ===== LANGKAH 5: dropdown + rapikan =====
  s.at(S.l5).step(5, 5, 'Dropdown dan rapikan', dur('l5') + GAP);
  s.at(S.l5 + 0.1).cam(`${A}:C3:F3+${A}:ddi:F3:Semua`, 0.7, {zmaxL: 2.0, zmaxP: 2.1});
  s.at(S.l5 + 0.75).cur(`${A}:C3`, 0.35).click(0.0);
  ev('sheet.dropdown', {ref: 'C3', to: '11', hoverAt: sec(0.15)}, 0.5);
  s.cur(`${A}:ddi:C3:11`, 0.3);
  s.at(S.l5 + 1.55).cur(`${A}:F3`, 0.3).click(0.0);
  ev('sheet.dropdown', {ref: 'F3', to: 'Reels', hoverAt: sec(0.15)}, 0.5);
  s.cur(`${A}:ddi:F3:Reels`, 0.3);
  s.at(S.l5 + 2.5).cam(`${A}:menu:View+${A}:sub:View:Show:Gridlines`, 0.5, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l5 + 3.0).cur(`${A}:menu:View`, 0.4).click(0.0);
  ev('sheet.menu', {name: 'View', item: 'Show', sub: 'Gridlines', hoverAt: sec(0.35), subAt: sec(0.55), subHoverAt: sec(0.7)}, 1.0);
  s.cur(`${A}:item:View:Show`, 0.25);
  s.cur(`${A}:sub:View:Show:Gridlines`, 0.3).click(0.0);
  s.at(S.l5 + 4.15);
  ev('sheet.gridlines', {show: false});
  goTab('Data', S.l5 + 4.3);
  s.at(S.l5 + 4.75).cam(`${A}:menu:Format+${A}:item:Format:Convert to table`, 0.5, {zmaxL: 2.0, zmaxP: 2.2});
  s.at(S.l5 + 4.8);
  ev('sheet.set', {tab: 'Dashboard', ref: 'C3', text: '12'});
  ev('sheet.set', {tab: 'Dashboard', ref: 'F3', text: 'Semua'});
  s.at(S.l5 + 4.85).cur(`${A}:menu:Format`, 0.4).click(0.0);
  ev('sheet.menu', {name: 'Format', item: 'Convert to table', hoverAt: sec(0.3)}, 0.95);
  s.cur(`${A}:item:Format:Convert to table`, 0.4).click(0.0);
  s.at(S.l5 + 5.78);
  ev('sheet.table', {range: 'A1:F61'});
  s.at(S.l5 + 6.2).cam(`${A}:A1:F14`, 0.7, {zmaxL: 2.0});

  // ===== JAWABAN: dashboard rapi, bersih =====
  goTab('Dashboard', S.l5 + 7.6);
  s.at(S.jawaban + 0.1).cam(WIDE_DASH, 0.8, {zmaxL: 1.6, targetP: `${A}:obj:kpi1`, zmaxP: 2.2});
  s.at(S.jawaban + 1.5).cam(WIDE_DASH, 0.7, {zmaxL: 1.6, targetP: `${A}:obj:chart1`, zmaxP: 2.1});
  s.at(S.jawaban + 2.9).cam(WIDE_DASH, 0.7, {zmaxL: 1.6, targetP: `${A}:obj:chart2`, zmaxP: 2.1});
  s.at(S.jawaban + 4.1).cam(WIDE_DASH, 0.8, {zmaxL: 1.6, targetP: `${A}:K3:N9`, zmaxP: 2.0});
  s.at(S.jawaban + 4.3).cur(`${A}:L5@l`, 0.6);
  card('Bukan yang paling ramai.\nTapi yang bikin keputusan.', S.jawaban + 1.4, dur('jawaban') - 1.4 + 0.15, '#e4ddfb', {size: 60});

  // ===== CTA =====
  s.at(S.cta);
  ev('sheet.reload');
  s.at(S.cta + 0.05).cam(`${A}:menu:Kirim`, 0.6, {zmaxL: 2.0, zmaxP: 2.5});
  s.at(S.cta + 0.7).cap('Follow', dur('cta') - 0.7 + 1.0, {style: 'hero', tone: 'light', sub: 'Dashboard terkirim tiap Senin\n(Sheets + Apps Script)', size: 130, top: 720});

  // subtitle per kata dari naskah + segmen ucapan nyata
  for (const k of KEYS) {
    const narr = voice.scenes.find((x) => x.key === k)!.narration;
    const segs = (vo as unknown as Record<string, {seg: [number, number][]}>)[k].seg;
    for (const c of chunkWords(wordTimes(narr, segs, dur(k)), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'dashboard',
    name: 'Dashboard untuk tim konten yang elegan, rapi, dan berguna',
    clock: 'Sen 09.41',
    locale: 'id',
    apps,
    windows,
    tail: 1.0,
    hideDock: true,
    music: {file: 'audio/music.wav', volume: 0.3, fadeOutFrames: 60, duck: 0.3},
    voice: KEYS.map((k) => ({file: `audio/dashboard/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const dashboard = buildDashboard();
export const SCENE_STARTS = S;

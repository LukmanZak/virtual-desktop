// Episode G6 "Jadwal berubah? Geser agenda yang sudah ada" (naskah/g6-geser-agenda.md). Reels 9:16 saja, maks 1:30, tanpa meme.
// Alur: Calendar (hasil) -> Sheets (tiga kelas pindah jam, kolom ID agenda) -> ubah jam -> Apps Script (cari lewat ID, setTime)
// -> menu Jadwal > Perbarui agenda -> Calendar (agenda pindah, tetap 100) -> trigger saat diedit -> dua catatan -> CTA.
// Data bersama G5/G6 di ../kalender/data.ts; kode di code.ts (diuji tiruan Node); waktu adegan dari vo.json (suara Achird).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {CalCfg} from '../../apps/calendar/state';
import type {ScriptCfg} from '../../apps/script/state';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {KALENDER, MULAI_BARU, ROWS_MENU, ROW_AUTO, SELESAI_BARU, SESI, TAB_JADWAL, jadwalCells} from '../kalender/data';
import {BLOK, CODE, barisDari} from './code';
import vo from './vo.json';
import voice from './voice.json';

const SH = 'sheets';
const SC = 'script';
const CA = 'calendar';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const PEACH = '#ffd9c7';
const PEACH_LINE = '#e98a5f';
const MINT = '#d6f2e6';
const MINT_LINE = '#3fb47c';
const SKY = '#d4ecfb';
const BUTTER = '#ffe08a';
const CORAL = '#ffd6cc';

// ---------- aplikasi ----------
const jadwalTab: SheetTab = {
  name: TAB_JADWAL,
  base: jadwalCells(),
  styles: [
    {range: 'A1:G1', style: {bold: true, bg: LAVENDER}},
    {range: 'F2:F101', style: {color: '#1e8e5a'}},
    {range: 'G2:G101', style: {color: '#5f6368'}},
  ],
  cols: [210, 92, 58, 58, 110, 100, 220],
  defColW: 80,
};
export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Jadwal Kelas Sheets',
  tabs: [TAB_JADWAL],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [jadwalTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  menuItems: {},
  extItems: [],
  customMenu: {label: 'Jadwal', items: ['Perbarui agenda']},
};
export const scriptCfg: ScriptCfg = {
  project: 'Geser Agenda',
  file: 'Code.gs',
  code: CODE,
  fns: ['perbarui', 'saatDiedit', 'pasangTrigger'],
  clock: '09:12',
  account: 'admin@kelassheets.example',
};
export const calCfg: CalCfg = {
  name: KALENDER,
  year: 2027,
  month: 0,
  events: SESI.map((s) => ({n: s.row, date: s.tanggal, start: s.mulai, end: s.selesai, title: s.judul, loc: s.lokasi})),
};
const apps: AppDef[] = [
  {id: SH, type: 'sheets', cfg: sheetCfg},
  {id: SC, type: 'script', cfg: scriptCfg},
  {id: CA, type: 'calendar', cfg: calCfg},
];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [
      {app: SH, title: 'Jadwal Kelas Sheets - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KeLaSs…/edit', icon: 'sheets.svg'},
      {app: SC, title: 'Geser Agenda - Apps Script', url: 'script.google.com/home/projects/1GeSeR…/edit', icon: 'apps-script.svg'},
      {app: CA, title: 'Kelas Sheets - Google Calendar', url: 'calendar.google.com/calendar/u/0/r/month/2027/1/1', icon: 'calendar.svg'},
    ],
  },
];

// ---------- waktu adegan dari suara ----------
export const KEYS = ['h1', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'c1'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {h1: 0.3, s1: 0.3, s2: 0.3, s3: 0.5, s4: 0.8, s5: 1.5, s6: 0.6, s7: 2.2, s8: 0.3, c1: 0.3};
const GAP = 0.2;
const LEAD = 0.25;
const HOLD = 1.0;
export const S = {} as Record<Key, number>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0) + GAP;
  }
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('c1');

const wcache = new Map<Key, SubWord[]>();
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

const IDLE = 'M40';
const REST = 'rect:1300,700,1,1';
const L = {
  geserA: BLOK.geser[0],
  geserZ: BLOK.geser[1],
  byId: barisDari('cal.getEventById'),
  cmpA: barisDari('if (ev.getStartTime()'),
  cmpZ: barisDari('ev.getLocation() === r[4]) return 0;'),
  setTime: barisDari('ev.setTime('),
};

export const buildKalenderGeser = (): Episode => {
  const s = new Scene();
  const ev = (app: string) => (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app, ...p}, d);
  const sh = ev(SH);
  const sc = ev(SC);
  const ca = ev(CA);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, pos: TitlePos | {y: number; h: number}, opts: Record<string, any> = {}) =>
    s.at(at).cam(target, d, {zmaxP: 2.3, zminP: 1.9, ...opts, safeP: typeof pos === 'string' ? ZONE_P[pos] : pos});
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number}) => {
    s.at(from);
    sh('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined}, to - from);
  };
  const select = (at: number, a: string, b?: string) => {
    s.at(at);
    sh('sheet.select', {a, b: b ?? a});
  };
  /** Kamera ke tab Chrome (0,45 dtk), kursor klik tab; kejadian berikutnya mulai >= at + 0,45. */
  const goApp = (at: number, name: string, rest = true) => {
    cam(at - 0.55, `chrome:tab:${name}`, 0.45, 'atas', {zmaxP: 1.9});
    s.at(at - 0.3).cur(`chrome:tab:${name}`, 0.3).click(0.04);
    s.tab('chrome', name);
    if (rest) s.at(at + 0.45).cur(REST, 0.3);
    return at + 0.45;
  };
  const typeCell = (at: number, ref: string, text: string, d = 0.5) => {
    s.at(at).cur(`${SH}:${ref}`, 0.25).click(0);
    select(at + 0.25, ref);
    s.at(at + 0.3);
    sh('sheet.type', {ref, text, enter: false}, d);
  };

  // ===================================================================== HOOK: agenda geser sendiri
  {
    const geserAt = t('h1', 'geser', 0, -0.25);
    const end = endOf('h1') + 0.1;
    s.at(0).open('chrome', 0.01);
    s.at(0).curSet(REST);
    s.at(0.01).tab('chrome', CA);
    s.at(0.01);
    sh('sheet.tab', {name: TAB_JADWAL});
    select(0, IDLE);
    cam(0, `${CA}:event:11`, 0.01, 'atas', {zmaxP: 2.3});
    title(S.h1, end, ['Jadwal berubah,', 'agenda ikut'], ['ikut'], 1, 'atas', 84);
    s.at(geserAt);
    ca('calendar.move', {n: 11, start: MULAI_BARU, end: SELESAI_BARU});
    s.sfx('pop', 0.4);
  }

  // ===================================================================== S1: tiga kelas pindah jam
  {
    const tigaAt = t('s1', 'tiga', 0, -0.2);
    const pindahAt = t('s1', 'pindah', 0, -0.15);
    const end = endOf('s1') + 0.1;
    const inTab = goApp(S.s1 - 0.1, SH);
    s.at(inTab - 0.05);
    ca('calendar.reset');
    cam(inTab, `${SH}:A1:D13`, 0.45, 'atas', {zmaxP: 2.1});
    title(S.s1 + 0.1, end, ['3 kelas', 'pindah jam'], ['pindah'], 2, 'atas', 84);
    mark(tigaAt, end, 'A11:D13', {color: PEACH_LINE, fill: 'rgba(255,200,175,0.25)', w: 3, chip: '19.00 → 20.00', chipAt: pindahAt});
  }

  // ===================================================================== S2: ID agenda di kolom G
  {
    const idAt = t('s2', 'idnya', 0, -0.2);
    const ktpAt = t('s2', 'ktpnya', 0, -0.3);
    const end = endOf('s2') + 0.1;
    cam(S.s2 - 0.05, `${SH}:F1:G14`, 0.5, 'atas', {zmaxP: 2.3});
    title(S.s2, end, ['ID agenda', 'di kolom G'], ['G'], 3, 'atas', 84);
    mark(idAt, ktpAt, 'G11', {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3});
    mark(ktpAt, end, 'G12', {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'KTP agenda', chipAt: ktpAt + 0.1});
  }

  // ===================================================================== S3: ubah jam di tabel
  {
    const end = endOf('s3') + 0.1;
    const tujuhAt = t('s3', 'tujuh', 0, -0.3);
    cam(S.s3 - 0.05, `${SH}:A1:D14`, 0.45, 'atas', {zmaxP: 2.3});
    title(S.s3, end, ['Ubah jam', 'di tabel'], ['jam'], 4, 'atas', 84);
    typeCell(S.s3 + 0.35, 'C11', MULAI_BARU, 0.45);
    typeCell(S.s3 + 1.15, 'D11', SELESAI_BARU, 0.45);
    s.at(S.s3 + 2.0).cur(`${SH}:C12`, 0.2);
    s.at(S.s3 + 2.0);
    sh('sheet.fill', {from: 'C11', to: 'C13'}, 0.5);
    s.at(S.s3 + 2.65);
    sh('sheet.fill', {from: 'D11', to: 'D13'}, 0.5);
    s.at(S.s3 + 3.4).cur(REST, 0.3);
    mark(Math.max(tujuhAt, S.s3 + 3.2), end, 'C11:D13', {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3});
    select(S.s3 + 3.3, IDLE);
  }

  // ===================================================================== S4: kode, ambil lewat ID
  {
    const end = endOf('s4') + 0.1;
    const ambilAt = t('s4', 'ngambil', 0, -0.2);
    const bandingAt = t('s4', 'bandingin', 0, -0.2);
    const timeAt = t('s4', 'time', 0, -0.5);
    const bukanAt = t('s4', 'bukan', 0, -0.1);
    const inTab = goApp(S.s4 - 0.35, SC);
    s.at(inTab);
    sc('script.scroll', {top: L.geserA - 2}, 0.01);
    sc('script.reveal', {upto: BLOK.total}, 0.01);
    cam(inTab, `${SC}:lines:${L.geserA}:${L.geserZ}`, 0.5, 'bawah', {zmaxP: 1.9});
    title(S.s4 + 0.05, end, ['Ambil lewat ID,', 'bukan bikin baru'], ['ID'], 1, 'bawah', 74);
    s.at(ambilAt);
    sc('script.mark', {from: L.byId, to: L.byId}, bandingAt - ambilAt);
    s.at(bandingAt);
    sc('script.mark', {from: L.cmpA, to: L.cmpZ}, timeAt - bandingAt);
    s.at(timeAt);
    sc('script.mark', {from: L.setTime, to: L.setTime}, end - timeAt);
    void bukanAt;
    // menu Jadwal muncul setelah onOpen berjalan (di balik layar, saat tab Sheets tidak tampil)
    s.at(end - 0.1);
    sh('sheet.reload');
  }

  // ===================================================================== S5: menu Jadwal > Perbarui agenda
  {
    const end = endOf('s5') + 0.1;
    const klikAt = t('s5', 'klik', 0, 0.05);
    const itemAt = t('s5', 'perbarui', 0, -0.1);
    const tigaAt = t('s5', 'tiga', 0, -0.1);
    const inTab = goApp(S.s5 - 0.4, SH, false);
    title(S.s5 + 0.05, end, ['Jadwal →', 'Perbarui agenda'], ['Perbarui'], 3, 'bawah', 70);
    cam(inTab, `${SH}:menu:Jadwal+${SH}:item:Jadwal:Perbarui agenda`, 0.4, ZONE_P.bawah, {zmaxP: 2.0});
    s.at(Math.max(klikAt, inTab + 0.4)).cur(`${SH}:menu:Jadwal`, 0.3).click(0);
    const menuAt = Math.max(klikAt, inTab + 0.4) + 0.32;
    s.at(menuAt);
    sh('sheet.menu', {name: 'Jadwal', item: 'Perbarui agenda', hoverAt: sec(Math.max(0.2, itemAt - menuAt - 0.3))}, itemAt + 0.2 - menuAt);
    s.at(itemAt - 0.05).cur(`${SH}:item:Jadwal:Perbarui agenda`, 0.3).click(0);
    s.at(Math.max(tigaAt, itemAt + 0.45));
    sh('sheet.dialog', {title: 'Jadwal', text: '3 agenda diperbarui.'}, end - 0.6 - Math.max(tigaAt, itemAt + 0.45));
    cam(Math.max(tigaAt, itemAt + 0.45) + 0.05, `${SH}:dialogbox`, 0.4, ZONE_P.bawah, {zmaxP: 1.9});
    s.at(end - 1.0).cur(`${SH}:dialog:ok`, 0.3).click(0);
  }

  // ===================================================================== S6: bukti di Calendar
  {
    const end = endOf('s6') + 0.1;
    const jumatAt = t('s6', 'jumat', 0, -0.2);
    const jumlahAt = t('s6', 'jumlahnya', 0, -0.2);
    const inTab = goApp(S.s6 - 0.35, CA);
    cam(inTab, `${CA}:event:11`, 0.4, 'atas', {zmaxP: 2.0});
    title(S.s6 + 0.05, jumlahAt, ['Pindah,', 'bukan dobel'], ['bukan'], 2, 'atas', 84);
    title(jumlahAt, end, ['Tetap', '100 agenda'], ['100'], 3, 'bawah', 84);
    s.at(inTab + 0.05).cur(`${CA}:event:11`, 0.3);
    s.at(inTab + 0.1);
    for (const r of ROWS_MENU) ca('calendar.move', {n: r, start: MULAI_BARU, end: SELESAI_BARU});
    s.sfx('pop', 0.4);
    s.at(jumatAt);
    ca('calendar.open', {n: 11});
    cam(jumatAt + 0.05, `${CA}:event:11+${CA}:pop`, 0.5, 'atas', {zmaxP: 2.0});
    s.at(jumlahAt).cur(`${CA}:count`, 0.4);
    s.at(jumlahAt);
    ca('calendar.close');
    cam(jumlahAt, `${CA}:count`, 0.5, 'bawah', {zmaxP: 2.2});
    s.at(jumlahAt + 0.5).ev('lottie', {name: 'berhasil', x: 540, y: 960, size: 220}, end - jumlahAt - 0.5);
  }

  // ===================================================================== S7: otomatis saat diedit
  {
    const end = endOf('s7') + 0.1;
    const diedit = t('s7', 'diedit', 0, -0.3);
    const ubahAt = t('s7', 'ubah', 0, -0.7);
    title(S.s7 + 0.05, end, ['Otomatis saat', 'sheet diedit'], ['otomatis'], 4, 'bawah', 74);
    const inScript = goApp(S.s7 - 0.35, SC);
    s.at(inScript);
    sc('script.view', {view: 'triggers'});
    cam(inScript + 0.05, `${SC}:trigl`, 0.5, 'bawah', {zmaxP: 2.1});
    s.at(diedit);
    sc('script.trigger', {fn: 'saatDiedit', desc: 'From spreadsheet - On edit'});
    s.sfx('ding', 0.35);
    // ke Sheets: ubah satu jam (baris 14)
    const inSheet = goApp(Math.max(ubahAt, diedit + 0.5), SH);
    cam(inSheet, `${SH}:C13:D15`, 0.4, 'bawah', {zmaxP: 2.3});
    typeCell(inSheet + 0.3, `C${ROW_AUTO}`, MULAI_BARU, 0.45);
    s.at(inSheet + 1.1);
    sh('sheet.set', {ref: `D${ROW_AUTO}`, text: SELESAI_BARU});
    select(inSheet + 1.2, IDLE);
    // ke Calendar: agenda 20 Januari bergeser sendiri
    const inCal = goApp(inSheet + 2.75, CA);
    cam(inCal, `${CA}:event:${ROW_AUTO}`, 0.4, 'bawah', {zmaxP: 2.3});
    s.at(inCal + 0.15);
    ca('calendar.move', {n: ROW_AUTO, start: MULAI_BARU, end: SELESAI_BARU});
    s.sfx('pop', 0.4);
  }

  // ===================================================================== S8: dua catatan, C1: ajakan komentar
  {
    const manualAt = t('s8', 'manual', 0, -0.35);
    const hapusAt = t('s8', 'hapus', 0, -0.4);
    const end = END + HOLD;
    s.at(S.s8 - 0.1).ev('dim', {}, end - (S.s8 - 0.1));
    title(S.s8, endOf('s8') + 0.1, ['Dua catatan'], ['catatan'], 1, 'atas', 90);
    s.at(manualAt).ev('lcard', {title: 'Edit manual saja', icon: 'table', tint: [PEACH, BUTTER], top: 620, w: 880, size: 56}, hapusAt - manualAt + 2.0);
    s.at(hapusAt).ev('lcard', {title: 'Dihapus, ngga balik', icon: 'search', tint: [LAVENDER, SKY], top: 860, w: 880, size: 56}, endOf('s8') + 0.1 - hapusAt);
    const komentarAt = t('c1', 'komentar', 0, -0.3);
    title(S.c1, END + HOLD, ['Jadwal apa yang', 'sering berubah?'], ['berubah'], 3, 'atas', 74);
    s.at(Math.max(S.c1, komentarAt - 0.5)).ev('lcard', {title: 'Tulis di komentar', icon: 'next', tint: [MINT, BUTTER], top: 740, w: 880, size: 56}, END + HOLD - Math.max(S.c1, komentarAt - 0.5));
    s.at(komentarAt).ev('lottie', {name: 'lonceng', x: 540, y: 1160, size: 220, loop: true}, END + HOLD - komentarAt);
    void CORAL;
  }

  // ===================================================================== subtitle per kata
  const NUM: [string[], string][] = [
    [['seratus'], '100'],
    [['tiga'], '3'],
    [['lima', 'belas'], '15'],
    [['delapan'], '8'],
    [['tujuh'], '7'],
    [['satu'], '1'],
    [['set', 'time'], 'setTime'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'kalendergeser',
    name: 'G6 Jadwal berubah? Geser agenda yang sudah ada',
    clock: 'Kam 09.12',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    frameCheck: true,
    voice: KEYS.map((k) => ({file: `audio/kalendergeser/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const kalenderGeser = buildKalenderGeser();

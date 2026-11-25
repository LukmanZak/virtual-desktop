// Episode YouTube (landscape saja): "Dashboard Konten dari Nol sampai Terkirim Otomatis".
// Alur kronologis: hook (email datang sendiri) -> peta jalan -> data dari nol -> dashboard (dropdown, SUMIFS, kartu, grafik, top 5)
// -> template Docs -> Apps Script -> izin -> email terkirim -> jadwal -> catatan -> rangkuman.
// Waktu adegan dari panjang suara (vo.json); kejadian visual disinkronkan ke kata yang diucapkan (T() = perkiraan waktu kata, ±0,5 dtk).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {chunkWords, wordTimes} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {CellStyle} from '../../apps/sheets/layout';
import {BLOK, barisDari} from '../senin/code';
import {docsCfg, gmailCfg, scriptCfg} from '../senin/script';
import {DASH, DATA_HEADER_STYLE, HEADERS, STYLE, TOP5, sheetCfgOtomatis} from './data';
import vo from './vo.json';
import voice from './voice.json';

const G = 'gmail';
const SH = 'sheets';
const DC = 'docs';
const SC = 'script';

const apps: AppDef[] = [
  {id: G, type: 'gmail', cfg: gmailCfg},
  {id: SH, type: 'sheets', cfg: sheetCfgOtomatis},
  {id: DC, type: 'docs', cfg: docsCfg},
  // jam log = jam dasar + detik episode: Run pengiriman email jatuh ±14:21 (sama dengan jam email di Gmail)
  {id: SC, type: 'script', cfg: {...scriptCfg, clock: '14:14'}},
];

const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 60, y: 44, w: 1800, h: 1024},
    tabs: [
      {app: G, title: 'Inbox - Gmail', url: 'mail.google.com/mail/u/0/#inbox', icon: 'gmail.svg'},
      {app: SH, title: 'Dashboard Konten Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'},
      {app: DC, title: 'Laporan Konten Mingguan - Google Docs', url: 'docs.google.com/document/d/1LaPoRaN…/edit', icon: 'docs.svg'},
      {app: SC, title: 'Kirim Dashboard - Apps Script', url: 'script.google.com/home/projects/1ScRiPt…/edit', icon: 'apps-script.svg'},
    ],
  },
];

// ---------- waktu adegan dari panjang suara ----------
const KEYS = [
  'hook', 'peta',
  'd1', 'd2', 'd3', 'd4',
  'k1', 'k2', 'k3', 'k3b', 'k4', 'k5',
  'g1', 'g2', 'g3', 'g4', 'g5', 'g6',
  'l1', 'l2',
  's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9',
  'j1', 'j2', 'j3', 'j4', 'j5',
  'c1', 'r1', 'jawaban', 'cta',
] as const;
type Key = (typeof KEYS)[number];
type VoInfo = {dur: number; seg: [number, number][]};
const info = (k: Key) => (vo as unknown as Record<string, VoInfo>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** Detik tambahan setelah suara selesai (visual yang butuh waktu lebih panjang dari narasi). */
const PAD: Partial<Record<Key, number>> = {k5: 1.0, g1: 2.5, g2: 1.2, g3: 0.6, g6: 1.2, s7: 0.6, s9: 2.6, j3: 0.6, j4: 1.2};
const LEAD = 0.5;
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
/** Detik (relatif awal adegan k) saat kata ke-`nth` yang sama dengan `kata` mulai diucapkan (perkiraan). */
const T = (k: Key, kata: string, nth = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return hit.t0;
};
/** Waktu absolut (detik episode) kata itu, ditambah `plus`. */
const t = (k: Key, kata: string, nth = 0, plus = 0) => S[k] + T(k, kata, nth) + plus;

// nomor baris Code.gs (1-based) yang dipakai kamera, diturunkan dari kode itu sendiri
const L = {
  head: BLOK.penerima[1] + 2,
  templateId: barisDari('const TEMPLATE_ID'),
  grafikZ: BLOK.grafik[1] + 1,
  grafikCall: barisDari('grafik: cariGrafik'),
  getAs: barisDari("getAs('image/png')"),
  image: barisDari('body.appendImage'),
  table: barisDari('body.appendTable'),
  pdf: barisDari('getAs(MimeType.PDF)'),
  trash: barisDari('setTrashed'),
  sendA: barisDari('MailApp.sendEmail'),
  sendZ: barisDari('attachments:') + 1,
  timeBased: barisDari('.timeBased()'),
  weekday: barisDari('.onWeekDay('),
  hour: barisDari('.atHour('),
};

const WIDE_DASH = `${SH}:A1:N27`;
const typeDur = (text: string) => Math.min(5.5, Math.max(0.8, text.length / 15));

export const CHAPTERS: {key: Key; title: string}[] = [
  {key: 'hook', title: 'Hook'},
  {key: 'peta', title: 'Peta jalan: 5 langkah'},
  {key: 'd1', title: 'Data dari nol'},
  {key: 'k1', title: 'Dashboard: dropdown, SUMIFS, kartu angka'},
  {key: 'g1', title: 'Grafik, 5 postingan teratas, dan merapikan'},
  {key: 'l1', title: 'Template laporan di Google Docs'},
  {key: 's1', title: 'Apps Script: kode pengirim email'},
  {key: 's7', title: 'Jalankan, beri izin, email terkirim'},
  {key: 'j1', title: 'Jadwal tiap Senin'},
  {key: 'c1', title: 'Catatan dan rangkuman'},
];

export const buildOtomatis = (): Episode => {
  const s = new Scene();
  const evA = (app: string) => (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app, ...p}, d);
  const sh = evA(SH);
  const sc = evA(SC);
  const gm = evA(G);
  const dc = evA(DC);

  /** Kamera menunjuk tab Chrome dulu, lalu kursor klik tab; kejadian berikutnya mulai >= at + move + 0,05. */
  const goApp = (name: string, at: number, move = 0.35) => {
    s.at(at - 0.55).cam(`chrome:tab:${name}`, 0.45, {zmaxL: 1.5});
    s.at(at).cur(`chrome:tab:${name}`, move).click(0.04);
    s.tab('chrome', name);
  };
  const card = (text: string, at: number, d: number, tint: string, extra: Record<string, any> = {}) => s.at(at).cap(text, d, {style: 'card', tint, ...extra});
  /** Kartu judul bab (latar krem + satu-dua kata besar); perpindahan tab di bawahnya boleh langsung tanpa kursor. */
  const chapter = (title: string, hiWord: string, hiColor: string, at: number, d = 2.0) => {
    s.at(at).ev('kinbg', {}, d);
    s.at(at + 0.05).ev('kin', {lines: [{t: title, s: 170}], top: 420, hi: {[hiWord]: hiColor}}, d - 0.05);
  };
  const typeCell = (at: number, ref: string, text: string, d = typeDur(text)) => {
    s.at(at);
    sh('sheet.type', {ref, text, enter: false}, d);
    return d;
  };
  const setCells = (at: number, entries: [string, string][], gap = 0.12) =>
    entries.forEach(([ref, text], i) => {
      s.at(at + i * gap);
      sh('sheet.set', {ref, text});
    });
  /** Buka menu di bilah menu Sheets dan pilih satu item (atau item dalam submenu). Mengembalikan waktu klik item. */
  const pickMenu = (at: number, name: string, item: string, sub?: string): number => {
    const target = sub ? `${SH}:menu:${name}+${SH}:sub:${name}:${item}:${sub}` : `${SH}:menu:${name}+${SH}:item:${name}:${item}`;
    s.at(at).cam(target, 0.5, {zmaxL: 2.0});
    s.at(at + 0.55).cur(`${SH}:menu:${name}`, 0.4).click(0.0);
    sh('sheet.menu', sub ? {name, item, sub, hoverAt: sec(0.35), subAt: sec(0.55), subHoverAt: sec(0.7)} : {name, item, hoverAt: sec(0.35)}, sub ? 1.05 : 0.9);
    s.cur(`${SH}:item:${name}:${item}`, sub ? 0.25 : 0.4);
    if (sub) s.cur(`${SH}:sub:${name}:${item}:${sub}`, 0.3);
    s.click(0.0);
    return s.t;
  };
  /** Panel samping (Chart editor / Data validation rules) lalu kamera kembali ke objek. */
  const panel = (at: number, title: string, rows: [string, string][], d: number, tabs: string[] = []) => {
    s.at(at).cam(`${SH}:panelhead`, 0.5, {zmaxL: 2.0});
    s.at(at);
    sh('sheet.panel', {title, tabs, active: 0, rows}, d);
  };
  const showCode = (upto: number, top: number, at: number, d: number) => {
    s.at(at);
    sc('script.scroll', {top: top - 1}, 0.01);
    sc('script.reveal', {upto}, d);
  };
  const log = (text: string, at: number) => {
    s.at(at);
    sc('script.log', {text, level: 'Notice'});
  };
  const run = (at: number, d: number) => {
    s.at(at).cur('script:run', 0.5).click(0.05);
    sc('script.run', {}, d);
  };
  const mark = (at: number, from: number, to: number, d: number) => {
    s.at(at);
    sc('script.mark', {from, to}, d);
  };

  // =============== HOOK: email datang sendiri (visual, tanpa kalimat panjang) ===============
  s.at(0).open('chrome', 0.45);
  s.at(0).curSet('rect:1500,700,1,1');
  s.at(0.01);
  dc('docs.reset', {blank: true});
  s.at(0.01).ev('clock', {text: 'Sen 08.00'});
  const hArr = t('hook', 'tapi', 0, -0.15);
  s.at(hArr).ev('notif', {title: 'Gmail', when: 'sekarang', line1: `Dashboard konten minggu ${gmailCfg.report.minggu}`, line2: 'Rani (Tim Konten) · laporan PDF terlampir', icon: 'gmail.svg'}, 3.6);
  s.sfx('ding', 0.55);
  s.at(hArr + 0.5);
  gm('gmail.arrive', {time: '08.00'}, 0.55);
  card('Tanpa kirim\nmanual', hArr + 0.2, 2.9, '#ffd9c7');
  s.at(t('hook', 'Tada', 0, -0.1)).cam(`${G}:row:0`, 0.6, {zmaxL: 1.8});
  s.at(t('hook', 'Tada', 0, 0.05)).sfx('impact', 0.45);
  s.at(t('hook', 'Bukan', 0, 0.1)).cur(`${G}:row:0`, 0.4).click(0.05);
  gm('gmail.open');
  s.at(t('hook', 'Bukan', 0, 0.7)).cam(`${G}:mailnums+${G}:mailimg`, 0.6, {zmaxL: 1.7});
  s.at(t('hook', 'hari', 0, -0.4)).cam(`${G}:attach`, 0.4, {zmaxL: 2.0});
  s.at(t('hook', 'hari', 0, -0.1)).cur(`${G}:attach`, 0.35).click(0.05);
  gm('gmail.pdf');
  s.at(t('hook', 'hari', 0, 0.45)).cam(`${G}:pdfpage`, 0.5, {zmaxL: 1.7});
  // "Dari nol!": potong ke latar krem (menyatu dengan peta jalan), di bawahnya Sheets kosong siap
  const hCut = t('hook', 'Dari', 0, -0.15);
  const bgEnd = S.peta + dur('peta') + 0.3;
  s.at(hCut).ev('kinbg', {}, bgEnd - hCut);
  s.at(hCut + 0.05).ev('kin', {lines: [{t: 'Dari nol!', s: 210}], top: 380, hi: {nol: '#ffe08a'}}, S.peta - hCut - 0.05 + 0.15);
  s.sfx('whoosh', 0.5);
  s.at(hCut + 0.3);
  gm('gmail.pdfclose');
  s.tab('chrome', SH);
  s.ev('clock', {text: 'Sel 14.20'});
  s.at(hCut + 0.35).cam(`${SH}:A1:H14`, 0.01, {whoosh: false, zmaxL: 1.5});
  sh('sheet.tab', {name: 'Data'});

  // =============== PETA JALAN ===============
  const tints = ['#e7e0fb', '#d6f2e6', '#ffe3d4', '#fff3c4', '#d9ecfb'];
  s.at(S.peta + 0.1).ev(
    'roadmap',
    {
      top: 380,
      items: [
        {label: 'Data', icon: 'sheets.svg', at: sec(t('peta', 'Satu', 0, -0.15)), tint: tints[0]},
        {label: 'Dashboard', icon: 'chart', at: sec(t('peta', 'Dua', 0, -0.15)), tint: tints[1]},
        {label: 'Laporan', icon: 'docs.svg', at: sec(t('peta', 'Tiga', 0, -0.15)), tint: tints[2]},
        {label: 'Email', icon: 'gmail.svg', at: sec(t('peta', 'Empat', 0, -0.15)), tint: tints[3]},
        {label: 'Jadwal', icon: 'clock', at: sec(t('peta', 'lima', 1, -0.15)), tint: tints[4]},
      ],
    },
    dur('peta') + 0.2,
  );
  s.at(t('peta', 'Yuk', 0, 0.2)).sfx('chime', 0.4);

  // =============== BAB: DATA DARI NOL ===============
  chapter('Data dulu', 'dulu', '#ffe08a', S.d1, 1.9);
  s.at(S.d1 + 0.05).cam(`${SH}:A1:H14`, 0.5, {zmaxL: 1.5, whoosh: false});
  s.at(t('d1', 'Tab-nya', 0, -0.2)).cam(`${SH}:tabbar`, 0.6, {zmaxL: 1.9});
  s.at(t('d1', 'Tab-nya', 0, 0.3)).cur(`${SH}:tab:Data`, 0.5);
  s.at(t('d1', 'Brand', 0, -0.2)).cam(`${SH}:title`, 0.6, {zmaxL: 1.9});
  s.at(t('d1', 'Fiktif', 0, -0.1)).cam(`${SH}:A1:H14`, 0.6, {zmaxL: 1.5});

  s.at(S.d2 + 0.05).cam(`${SH}:A1:H8`, 0.6, {zmaxL: 2.0});
  s.at(S.d2 + 0.1).cur(`${SH}:A1`, 0.5);
  HEADERS.forEach((h, i) => typeCell(t('d2', h, 0, -0.15), `${'ABCDEF'[i]}1`, h, 0.5));
  s.at(t('d2', 'Ketik', 0, 0.9));
  sh('sheet.format', {range: 'A1:F1', style: DATA_HEADER_STYLE});
  s.at(t('d2', 'baris', 0, -0.15));
  sh('sheet.select', {a: 'A2', b: 'F2'});

  s.at(t('d3', 'Tempel', 0, -0.2)).cam(`${SH}:A1:H20`, 0.6, {zmaxL: 1.6});
  const pasteAt = t('d3', 'Tempel', 0, 0.6);
  const pasteD = Math.max(2.0, Math.min(3.6, S.d3 + T('d3', 'Nah') - pasteAt - 0.1));
  s.at(pasteAt).sfx('swipe', 0.45);
  sh('sheet.paste', {tab: 'Data'}, pasteD);
  s.at(pasteAt + pasteD).sfx('pop', 0.45);
  s.at(t('d3', 'Enam', 0, 0.1));
  sh('sheet.scroll', {top: 800}, 2.2);
  s.at(t('d3', 'Lihat', 0, -0.1));
  sh('sheet.scroll', {top: 0}, 0.9);
  s.at(t('d3', 'Lihat', 0, 0.2));
  sh('sheet.select', {a: 'A1'});

  const dTbl = pickMenu(t('d4', 'Klik', 0, -0.4), 'Format', 'Convert to table');
  s.at(dTbl + 0.1);
  sh('sheet.table', {range: 'A1:F61'});
  s.sfx('pop', 0.45);
  s.at(dTbl + 0.5).cam(`${SH}:A1:F12`, 0.7, {zmaxL: 1.9});
  s.at(t('d4', 'kolom', 0, 0.2)).cam(`${SH}:A1:F27`, 0.8, {zmaxL: 1.6});

  // =============== BAB: DASHBOARD (angka kunci) ===============
  chapter('Dashboard', 'dashboard', '#d9d2fa', S.k1, 1.9);
  s.at(S.k1 + 0.05).cam(`${SH}:tabbar`, 0.4, {zmaxL: 1.8, whoosh: false});
  s.at(t('k1', 'bikin', 0, 0.1)).cur(`${SH}:newtab`, 0.5).click(0.05);
  sh('sheet.addtab', {name: 'Dashboard'});
  s.sfx('pop', 0.5);
  s.at(t('k1', 'bikin', 0, 1.0));
  sh('sheet.tab', {name: 'Dashboard'});
  sh('sheet.select', {a: 'A1'});
  s.at(t('k1', 'namai', 0, 0.9)).cam(`${SH}:A1:J8`, 0.7, {zmaxL: 1.8});
  typeCell(t('k1', 'Prinsipnya', 0, 0.0), 'B1', DASH.B1, 1.8);
  s.at(t('k1', 'kecuali', 0, -0.2)).cam(`${SH}:A1:N8`, 0.7, {zmaxL: 1.6});

  s.at(S.k2 + 0.1).cam(`${SH}:A1:J8`, 0.6, {zmaxL: 1.9, whoosh: false});
  typeCell(t('k2', 'minggu', 0, -0.2), 'B3', DASH.B3, 0.5);
  typeCell(t('k2', 'minggu', 0, 0.35), 'C3', DASH.C3, 0.4);
  typeCell(t('k2', 'format', 0, -0.2), 'E3', DASH.E3, 0.5);
  typeCell(t('k2', 'format', 0, 0.35), 'F3', DASH.F3, 0.5);
  s.at(t('k2', 'selnya', 0, 0.0));
  sh('sheet.select', {a: 'C3'});
  const vClick = pickMenu(t('k2', 'menu', 0, -0.3), 'Data', 'Data validation');
  panel(vClick + 0.1, 'Data validation rules', [['Apply to range', 'C3'], ['Criteria', 'Dropdown'], ['Items', '5, 6, 7, 8, 9, 10, 11, 12']], 3.4);
  s.at(vClick + 3.5);
  sh('sheet.format', STYLE.chipWeek);
  sh('sheet.format', STYLE.chipFormat);
  s.sfx('pop', 0.45);
  s.at(vClick + 3.55).cam(`${SH}:A1:J8`, 0.6, {zmaxL: 1.9});

  s.at(S.k3 + 0.1).cam(`${SH}:M1:R8`, 0.6, {zmaxL: 2.0, whoosh: false});
  setCells(S.k3 + 0.3, [['P2', DASH.P2], ['P4', DASH.P4], ['Q4', DASH.Q4], ['R4', DASH.R4], ['P5', DASH.P5]], 0.2);
  typeCell(t('k3', 'SUMIFS', 0, -0.1), 'Q5', DASH.Q5);
  s.at(t('k3', 'bintang', 0, -0.3));
  sh('sheet.select', {a: 'Q2'});
  s.at(t('k3', 'Ketik', 0, -0.1));
  typeCell(t('k3', 'Ketik', 0, -0.1), 'Q2', DASH.Q2, 1.4);
  s.at(t('k3', 'angkanya', 0, 0.2)).sfx('ding', 0.4);

  s.at(S.k3b + 0.05).cam(`${SH}:formulatext`, 0.6, {zmaxL: 2.2});
  sh('sheet.select', {a: 'Q5'});
  card('yang dijumlahkan', t('k3b', 'Pertama', 0, -0.1), T('k3b', 'Kedua') - T('k3b', 'Pertama') - 0.1, '#e7e0fb');
  card('syarat minggu', t('k3b', 'Kedua', 0, -0.1), T('k3b', 'Ketiga') - T('k3b', 'Kedua') - 0.1, '#d6f2e6');
  card('syarat format', t('k3b', 'Ketiga', 0, -0.1), T('k3b', 'Satu') - T('k3b', 'Ketiga') - 0.1, '#ffe3d4');

  s.at(S.k4 + 0.05).cam(`${SH}:M1:R8`, 0.6, {zmaxL: 2.0, whoosh: false});
  typeCell(t('k4', 'hitung', 0, -0.1), 'R5', DASH.R5);
  s.at(t('k4', 'interaksi', 0, -0.2));
  sh('sheet.set', {ref: 'P6', text: DASH.P6});
  typeCell(t('k4', 'interaksi', 0, 0.1), 'Q6', DASH.Q6, 1.5);
  typeCell(t('k4', 'interaksi', 0, 1.7), 'R6', DASH.R6, 1.5);
  s.at(t('k4', 'tingkat', 0, -0.2));
  sh('sheet.set', {ref: 'P7', text: DASH.P7});
  typeCell(t('k4', 'tingkat', 0, 0.2), 'Q7', DASH.Q7, 0.9);
  typeCell(t('k4', 'tingkat', 0, 1.2), 'R7', DASH.R7, 0.9);

  const kClick = pickMenu(t('k5', 'Klik', 0, -0.4), 'Insert', 'Chart');
  panel(kClick + 0.1, 'Chart editor', [['Chart type', 'Scorecard chart'], ['Key value', 'Q5'], ['Baseline value', 'R5']], Math.max(2.4, S.k5 + T('k5', 'Satu', 0) - kClick - 0.3), ['Setup', 'Customize']);
  (['kpi1', 'kpi2', 'kpi3'] as const).forEach((id, i) => {
    s.at(t('k5', 'Satu', i, -0.15)).cam(`${SH}:obj:${id}`, 0.5, {zmaxL: 2.1});
    s.at(t('k5', 'Satu', i, 0.1));
    sh('sheet.obj', {id, show: true}, 0.8);
    s.sfx('pop', 0.5);
  });
  s.at(t('k5', 'Lihat', 0, -0.1)).cam(`${SH}:obj:kpi1+${SH}:obj:kpi3`, 0.6, {zmaxL: 1.6});
  s.at(t('k5', 'Lihat', 0, 0.3));
  sh('sheet.pulse', {id: 'kpi1'});
  s.at(t('k5', 'Lihat', 0, 0.9));
  sh('sheet.pulse', {id: 'kpi3'});

  // =============== BAB: GRAFIK, TOP 5, RAPIKAN ===============
  chapter('Grafik', 'grafik', '#ffd3bf', S.g1, 1.9);
  s.at(S.g1 + 0.05).cam(`${SH}:M9:R19`, 0.5, {zmaxL: 1.9, whoosh: false});
  const g1T = t('g1', 'pertama', 0, -0.3);
  setCells(g1T, [['P10', DASH.P10], ['Q10', DASH.Q10], ...[5, 6, 7, 8, 9, 10, 11, 12].map((w, i): [string, string] => [`P${11 + i}`, DASH[`P${11 + i}`]])], 0.1);
  typeCell(g1T + 1.4, 'Q11', DASH.Q11, 2.0);
  s.at(g1T + 3.5);
  sh('sheet.fill', {from: 'Q11', to: 'Q18'}, 0.9);
  const g1Click = pickMenu(t('g1', 'lalu', 0, -0.3), 'Insert', 'Chart');
  panel(g1Click + 0.1, 'Chart editor', [['Chart type', 'Line chart'], ['X-axis', 'P11:P18'], ['Series', 'Q11:Q18']], 2.4, ['Setup', 'Customize']);
  s.at(g1Click + 2.0).cam(`${SH}:obj:chart1`, 0.5, {zmaxL: 2.0});
  s.at(g1Click + 2.2);
  sh('sheet.obj', {id: 'chart1', show: true}, 1.8);
  s.sfx('pop', 0.5);

  s.at(S.g2 + 0.05).cam(`${SH}:M20:R27`, 0.6, {zmaxL: 2.0, whoosh: false});
  setCells(S.g2 + 0.2, [['P21', DASH.P21], ['Q21', DASH.Q21], ['P22', DASH.P22], ['P23', DASH.P23], ['P24', DASH.P24], ['P25', DASH.P25]], 0.1);
  typeCell(S.g2 + 1.1, 'Q22', DASH.Q22, 2.0);
  s.at(S.g2 + 3.2);
  sh('sheet.fill', {from: 'Q22', to: 'Q25'}, 0.8);
  panel(t('g2', 'Cocoknya', 0, -0.2), 'Chart editor', [['Chart type', 'Column chart'], ['X-axis', 'P22:P25'], ['Series', 'Q22:Q25']], 2.6, ['Setup', 'Customize']);
  s.at(t('g2', 'Reels', 0, -0.3)).cam(`${SH}:obj:chart2`, 0.5, {zmaxL: 2.0});
  s.at(t('g2', 'Reels', 0, -0.1));
  sh('sheet.obj', {id: 'chart2', show: true}, 1.6);
  s.sfx('pop', 0.5);
  s.at(t('g2', 'Sekali', 0, 0.1));
  sh('sheet.pulse', {id: 'chart2'});

  s.at(S.g3 + 0.1).cam(`${SH}:K2:N10`, 0.6, {zmaxL: 1.9, whoosh: false});
  setCells(S.g3 + 0.3, [['K3', TOP5.K3], ['K4', TOP5.K4], ['L4', TOP5.L4], ['M4', TOP5.M4], ['N4', TOP5.N4]], 0.2);
  s.at(S.g3 + 1.6).cur(`${SH}:K5`, 0.5).click(0.04);
  sh('sheet.select', {a: 'K5'});
  typeCell(t('g3', 'FILTER', 0, -0.35), 'K5', TOP5.K5, 5.6);
  s.at(t('g3', 'lihat', 0, 0.3));
  sh('sheet.pulse', {id: 'chart1'});
  s.sfx('ding', 0.4);

  s.at(S.g4 + 0.05).cam(WIDE_DASH, 0.7, {zmaxL: 1.5, whoosh: false});
  const styleSeq: {range: string; style: CellStyle}[] = [STYLE.titleBand, ...STYLE.labels, STYLE.helper, STYLE.top5Title, STYLE.top5Head, STYLE.top5Hi];
  styleSeq.forEach((st, i) => {
    s.at(t('g4', 'Pilih', 0, -0.3) + i * 0.3);
    sh('sheet.format', st);
  });
  s.at(t('g4', 'Pilih', 0, -0.3)).sfx('swipe', 0.4);
  s.at(t('g4', 'naik', 0, 0.0));
  sh('sheet.pulse', {id: 'kpi1'});
  s.at(t('g4', 'turun', 0, 0.0));
  sh('sheet.pulse', {id: 'kpi3'});

  const gridClick = pickMenu(t('g5', 'Buka', 0, -0.3), 'View', 'Show', 'Gridlines');
  s.at(gridClick + 0.1);
  sh('sheet.gridlines', {show: false});
  s.sfx('swipe', 0.4);
  s.at(t('g5', 'tibatiba', 0, -0.2)).cam(WIDE_DASH, 0.8, {zmaxL: 1.5});

  s.at(S.g6 + 0.05).cam(`${SH}:C3:F3+${SH}:ddi:F3:Semua`, 0.7, {zmaxL: 2.0, whoosh: false});
  s.at(t('g6', 'minggunya', 0, -0.2)).cur(`${SH}:C3`, 0.35).click(0.0);
  sh('sheet.dropdown', {ref: 'C3', to: '11', hoverAt: sec(0.15)}, 0.5);
  s.cur(`${SH}:ddi:C3:11`, 0.3);
  s.at(t('g6', 'formatnya', 0, -0.2)).cur(`${SH}:F3`, 0.3).click(0.0);
  sh('sheet.dropdown', {ref: 'F3', to: 'Reels', hoverAt: sec(0.15)}, 0.5);
  s.cur(`${SH}:ddi:F3:Reels`, 0.3);
  s.at(t('g6', 'berubah', 0, -0.2)).cam(WIDE_DASH, 0.8, {zmaxL: 1.5});
  s.at(S.g6 + dur('g6') + (PAD.g6 ?? 0) - 0.1);
  sh('sheet.set', {ref: 'C3', text: DASH.C3});
  sh('sheet.set', {ref: 'F3', text: DASH.F3});

  // =============== BAB: LAPORAN DI DOCS ===============
  chapter('Laporan', 'laporan', '#c8efdc', S.l1, 1.9);
  s.at(S.l1 + 0.02).tab('chrome', DC);
  s.at(S.l1 + 0.05).cam(`${DC}:page`, 0.4, {zmaxL: 1.3, whoosh: false});
  s.at(t('l1', 'Judul', 0, -0.1));
  dc('docs.type', {what: 'title'}, 1.5);
  s.at(t('l1', 'lalu', 0, -0.1));
  dc('docs.type', {what: 'sub'}, 1.5);
  s.at(t('l1', 'jangkauan', 0, -0.2));
  dc('docs.type', {what: 'row0'}, 1.4);
  s.at(t('l1', 'interaksi', 0, -0.2));
  dc('docs.type', {what: 'row1'}, 1.4);
  s.at(t('l1', 'tingkat', 0, -0.2));
  dc('docs.type', {what: 'row2'}, 1.6);
  s.at(t('l1', 'Tapi', 0, -0.1)).cam(`${DC}:rows+${DC}:p:Minggu`, 0.7, {zmaxL: 1.8});
  s.at(t('l1', 'angkanya', 0, 0.0));
  dc('docs.mark', {keys: ['Minggu', 'Jangkauan', 'Interaksi', 'Tingkat']}, S.l1 + dur('l1') - t('l1', 'angkanya', 0, 0.0));

  s.at(S.l2 + 0.1).cam('rect:210,84,430,44', 0.6, {zmaxL: 2.2, whoosh: false});
  s.at(t('l2', 'deretan', 0, -0.3)).cur('rect:455,100,64,12', 0.6);
  card('ID dokumen', t('l2', 'ID', 0, -0.1), 3.4, '#d6f2e6', {size: 46});

  // =============== BAB: APPS SCRIPT ===============
  chapter('Skrip', 'skrip', '#d9d2fa', S.s1, 1.9);
  s.at(S.s1 + 0.02).tab('chrome', SH);
  s.at(S.s1 + 0.05).cam(`${SH}:A1:J8`, 0.4, {zmaxL: 1.6, whoosh: false});
  const eClick = pickMenu(t('s1', 'klik', 0, -0.4), 'Extensions', 'Apps Script');
  s.at(eClick + 0.2).tab('chrome', SC);
  s.at(eClick + 0.3).cam(`${SC}:lines:1:${L.head}`, 0.7, {zmaxL: 1.8});

  showCode(L.head, 1, S.s2 + 0.15, 2.4);
  s.at(S.s2 + 0.1).cam(`${SC}:lines:1:${L.head}`, 0.5, {zmaxL: 1.8, whoosh: false});
  mark(t('s2', 'Pertama', 0, 0), BLOK.penerima[0], BLOK.penerima[1], T('s2', 'Kedua') - T('s2', 'Pertama'));
  mark(t('s2', 'Kedua', 0, 0), L.templateId, L.templateId, 2.2);

  showCode(BLOK.angka[1], BLOK.angka[0], S.s3 + 0.1, 3.4);
  s.at(S.s3 + 0.1).cam(`${SC}:lines:${BLOK.angka[0]}:${BLOK.angka[1]}`, 0.6, {zmaxL: 1.8, whoosh: false});
  mark(t('s3', 'Terakhir', 0, -0.2), L.grafikCall, L.grafikCall, 2.8);

  showCode(L.grafikZ, BLOK.grafik[0], S.s4 + 0.1, 2.6);
  s.at(S.s4 + 0.1).cam(`${SC}:lines:${BLOK.grafik[0]}:${BLOK.grafik[1]}`, 0.6, {zmaxL: 1.8, whoosh: false});
  mark(t('s4', 'PNG', 0, -0.4), L.getAs, L.getAs, 2.6);

  showCode(BLOK.laporan[1] + 1, BLOK.ganti[0], S.s5 + 0.1, 5.8);
  s.at(S.s5 + 0.1).cam(`${SC}:lines:${BLOK.ganti[0]}:${BLOK.ganti[1]}`, 0.5, {zmaxL: 1.8, whoosh: false});
  s.at(t('s5', 'Lalu', 0, -0.3)).cam(`${SC}:lines:${BLOK.laporan[0]}:${BLOK.laporan[1]}`, 0.7, {zmaxL: 1.5});
  mark(t('s5', 'menambahkan', 0, -0.2), L.image, L.table, 2.2);
  mark(t('s5', 'PDF', 0, -0.3), L.pdf, L.pdf, 1.6);
  mark(t('s5', 'dibuang', 0, -0.3), L.trash, L.trash, 2.0);

  showCode(BLOK.kirim[1] + 1, BLOK.kirim[0], S.s6 + 0.1, 3.0);
  s.at(S.s6 + 0.1).cam(`${SC}:lines:${BLOK.kirim[0]}:${BLOK.kirim[1]}`, 0.6, {zmaxL: 1.8, whoosh: false});
  mark(t('s6', 'MailApp', 0, -0.3), L.sendA, L.sendZ, T('s6', 'lampiran') - T('s6', 'MailApp') + 1.1);

  // jalankan: Run -> dialog izin muncul (dan berlanjut di adegan s8)
  s.at(S.s7 + 0.1).cam(`${SC}:save+${SC}:fn`, 0.5, {zmaxL: 2.1, whoosh: false});
  s.at(t('s7', 'Pilih', 0, 0.2));
  sc('script.fn', {name: 'kirimDashboard'});
  const runAt = t('s7', 'Run', 0, -0.2);
  run(runAt, 0.6);
  const authStart = runAt + 0.9;
  const authClick1 = t('s8', 'permissions', 0, 0.5);
  s.at(authStart);
  sc('script.auth', {step: 'review'}, authClick1 + 0.5 - authStart);
  s.at(authStart + 0.1).cam(`${SC}:authbox`, 0.6, {zmaxL: 1.7});
  s.sfx('ding', 0.3);
  s.at(authClick1 - 0.3).cur(`${SC}:auth`, 0.4).click(0.05);
  s.at(authClick1 + 0.55);
  const authClick2 = t('s8', 'Allow', 0, 0.3);
  sc('script.auth', {step: 'allow'}, authClick2 + 0.5 - (authClick1 + 0.55));
  s.at(authClick1 + 0.6).cam(`${SC}:authbox`, 0.5, {zmaxL: 1.7});
  s.at(authClick2 - 0.3).cur(`${SC}:auth`, 0.45).click(0.05);
  log('Execution started', authClick2 + 0.6);
  log('Execution completed', authClick2 + 1.3);
  s.at(authClick2 + 0.7).cam(`${SC}:logl`, 0.5, {zmaxL: 1.9});
  card('Ingat\nizin ini', t('s8', 'Ingat', 0, -0.1), S.s8 + dur('s8') - t('s8', 'Ingat', 0, -0.1) + 0.2, '#e4ddfb');

  // email terkirim
  goApp(G, S.s9 + 0.25);
  gm('gmail.reset');
  s.at(S.s9 + 0.75).cam(`${G}:inbox`, 0.4, {whoosh: false, zmaxL: 1.5});
  s.at(t('s9', 'ada', 0, -0.3));
  gm('gmail.arrive', {time: '14.21'}, 0.5);
  s.sfx('ding', 0.45);
  s.at(t('s9', 'ada', 0, 0.0)).cam(`${G}:row:0`, 0.5, {zmaxL: 1.8});
  s.at(t('s9', 'Grafiknya', 0, -0.2)).cur(`${G}:row:0`, 0.4).click(0.05);
  gm('gmail.open');
  s.at(t('s9', 'Grafiknya', 0, 0.4)).cam(`${G}:mailnums+${G}:mailimg`, 0.6, {zmaxL: 1.7});
  s.at(t('s9', 'lampiran', 0, -0.4)).cam(`${G}:attach`, 0.5, {zmaxL: 2.0});
  s.at(t('s9', 'buka', 0, -0.2)).cur(`${G}:attach`, 0.45).click(0.05);
  gm('gmail.pdf');
  s.at(t('s9', 'buka', 0, 0.45)).cam(`${G}:pdfpage`, 0.6, {zmaxL: 1.7});
  s.at(S.s9 + dur('s9') + (PAD.s9 ?? 0) - 0.3);
  gm('gmail.pdfclose');

  // =============== BAB: JADWAL ===============
  goApp(SC, S.j1 + 0.2, 0.3);
  s.at(S.j1 + 0.6).cam(`${SC}:save+${SC}:fn`, 0.5, {zmaxL: 2.1});
  s.at(S.j1 + 0.9).cur(`${SC}:run`, 0.5);
  card('Masih manual?', S.j1 + 0.1, T('j1', 'Langkah') - 0.3, '#ffd9c7');
  chapter('Jadwal', 'jadwal', '#ffe08a', t('j1', 'Langkah', 0, -0.2), 1.8);

  showCode(BLOK.total, BLOK.jadwal[0] - 3, S.j2 + 0.3, 1.4);
  s.at(S.j2 + 0.25).cam(`${SC}:lines:${BLOK.jadwal[0]}:${BLOK.jadwal[1]}`, 0.6, {zmaxL: 1.8, whoosh: false});
  mark(t('j2', 'berbasis', 0, -0.2), L.timeBased, L.timeBased, 2.0);
  mark(t('j2', 'Senin', 0, -0.2), L.weekday, L.weekday, 1.8);
  mark(t('j2', 'delapan', 0, -0.2), L.hour, L.hour, 2.2);

  s.at(t('j3', 'Pilih', 0, 0.0)).cam(`${SC}:save+${SC}:fn`, 0.4, {zmaxL: 2.1});
  s.at(t('j3', 'Pilih', 0, 0.3));
  sc('script.fn', {name: 'pasangJadwal'});
  const jRun = t('j3', 'Run', 0, -0.1);
  run(jRun, 0.7);
  log('Execution started', jRun + 0.7);
  log('Execution completed', jRun + 1.25);
  const trigAt = t('j3', 'Triggers', 0, -0.4);
  s.at(trigAt).cam(`${SC}:trigtable`, 0.5, {zmaxL: 1.8});
  s.at(trigAt + 0.2);
  sc('script.view', {view: 'triggers'});
  s.sfx('pop', 0.4);
  s.at(trigAt + 0.7);
  sc('script.trigger', {fn: 'kirimDashboard', desc: 'Time-driven - Week timer - Every Monday 8am to 9am'});
  s.sfx('ding', 0.35);
  card('Izin dulu,\nbaru jadwal.', t('j3', 'Ingat', 0, -0.1), S.j3 + dur('j3') + (PAD.j3 ?? 0) - t('j3', 'Ingat', 0, -0.1), '#e4ddfb');

  // lompatan waktu ke Senin pagi: judul besar menutup perpindahan ke Gmail
  s.at(S.j4 + 0.05).ev('kinbg', {}, 2.0);
  s.at(S.j4 + 0.1).ev('kin', {lines: [{t: 'Senin pagi', s: 170}, {t: '08.03', s: 130}], top: 340, hi: {senin: '#ffe08a'}}, 1.9);
  s.sfx('riser', 0.4);
  s.at(S.j4 + 1.0).tab('chrome', G);
  gm('gmail.reset');
  s.ev('clock', {text: 'Sen 08.03'});
  s.at(S.j4 + 1.1).cam('wide', 0.01, {whoosh: false});
  const jArr = t('j4', 'lihat', 0, -0.2);
  s.at(jArr).ev('notif', {title: 'Gmail', when: 'sekarang', line1: `Dashboard konten minggu ${gmailCfg.report.minggu}`, line2: 'Rani (Tim Konten) · laporan PDF terlampir', icon: 'gmail.svg'}, 3.4);
  s.sfx('ding', 0.55);
  s.at(jArr + 0.4);
  gm('gmail.arrive', {time: '08.03'}, 0.55);
  s.at(t('j4', 'Tidak', 0, -0.1)).cam(`${G}:row:0`, 0.7, {zmaxL: 1.8});

  goApp(SC, S.j5 + 0.2, 0.3);
  s.at(S.j5 + 0.5);
  sc('script.view', {view: 'editor'});
  showCode(BLOK.total, BLOK.jadwal[0] - 3, S.j5 + 0.55, 0.3);
  s.at(S.j5 + 0.6).cam(`${SC}:lines:${BLOK.jadwal[0]}:${BLOK.jadwal[1]}`, 0.6, {zmaxL: 1.8});
  mark(t('j5', 'MONDAY', 0, -0.2), L.weekday, L.weekday, 2.0);
  mark(t('j5', 'delapan', 0, -0.2), L.hour, L.hour, 2.0);
  const trig2 = t('j5', 'hapus', 0, -0.3);
  s.at(trig2);
  sc('script.view', {view: 'triggers'});
  s.at(trig2 + 0.05).cam(`${SC}:trigtable`, 0.5, {zmaxL: 1.8});

  // =============== CATATAN, RANGKUMAN, PENUTUP ===============
  s.at(S.c1 + 0.1);
  sc('script.view', {view: 'editor'});
  sc('script.scroll', {top: 0}, 0.5);
  s.at(S.c1 + 0.15).cam(`${SC}:lines:1:${L.head}`, 0.6, {zmaxL: 1.8});
  mark(t('c1', 'penerima', 0, -0.2), BLOK.penerima[0], BLOK.penerima[1], T('c1', 'seratus') - T('c1', 'penerima') + 1.0);
  card('Gmail biasa:\n100 penerima/hari', t('c1', 'seratus', 0, -0.3), S.c1 + dur('c1') - t('c1', 'seratus', 0, -0.3) + 0.2, '#ffe3d4');

  s.at(S.r1).ev('kinbg', {}, dur('r1') + 0.4);
  s.at(S.r1 + 0.1).ev(
    'roadmap',
    {
      top: 330,
      items: [
        {label: 'Data', icon: 'sheets.svg', at: sec(t('r1', 'data', 0, -0.15)), tint: tints[0]},
        {label: 'Dashboard', icon: 'chart', at: sec(t('r1', 'dashboard', 0, -0.15)), tint: tints[1]},
        {label: 'Laporan', icon: 'docs.svg', at: sec(t('r1', 'laporan', 0, -0.15)), tint: tints[2]},
        {label: 'Skrip', icon: 'apps-script.svg', at: sec(t('r1', 'skrip', 0, -0.15)), tint: tints[3]},
        {label: 'Jadwal', icon: 'clock', at: sec(t('r1', 'jadwal', 0, -0.15)), tint: tints[4]},
      ],
    },
    dur('r1') + 0.2,
  );
  card('0 kirim manual', t('r1', 'nol', 0, -0.2), S.r1 + dur('r1') - t('r1', 'nol', 0, -0.2) + 0.2, '#fff3c4', {top: 800, size: 54});

  goApp(G, S.jawaban + 0.25);
  gm('gmail.reset');
  s.ev('clock', {text: 'Sen 08.03'});
  s.at(S.jawaban + 0.75).cam(`${G}:inbox`, 0.4, {whoosh: false, zmaxL: 1.5});
  s.at(S.jawaban + 0.85);
  gm('gmail.arrive', {time: '08.03'}, 0.45);
  s.sfx('ding', 0.35);
  s.at(S.jawaban + 1.4).cur(`${G}:row:0`, 0.4).click(0.05);
  gm('gmail.open');
  s.at(S.jawaban + 1.9).cam(`${G}:mailbody`, 0.7, {zmaxL: 1.6});
  card('Yang sampai ke\norang yang butuh.', t('jawaban', 'Tapi', 0, -0.1), S.jawaban + dur('jawaban') - t('jawaban', 'Tapi', 0, -0.1) + 0.15, '#e4ddfb', {size: 56});

  s.at(S.cta + 0.1).cap('Subscribe', dur('cta') - 0.1 + 1.0, {style: 'hero', tone: 'light', sub: 'Tips Sheets + Apps Script\nberikutnya', size: 130, top: 360});

  // subtitle per kata (≤ 6 kata per baris, gaya YouTube)
  for (const k of KEYS) {
    for (const c of chunkWords(words(k), 6)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'otomatis',
    name: 'Dashboard Konten dari Nol sampai Terkirim Otomatis',
    clock: 'Sen 08.00',
    locale: 'id',
    apps,
    windows,
    tail: 1.4,
    hideDock: true,
    formats: ['16x9'],
    music: {file: 'audio/music-yt.wav', volume: 0.26, fadeOutFrames: 90, duck: 0.3, loop: true},
    voice: KEYS.map((k) => ({file: `audio/otomatis/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const otomatis = buildOtomatis();

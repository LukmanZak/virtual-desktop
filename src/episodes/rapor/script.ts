import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {DocsCfg} from '../../apps/docs/layout';
import type {DriveCfg} from '../../apps/drive/Drive';
import type {SheetCfg} from '../../apps/sheets/layout';
import type {ScriptCfg} from '../../apps/script/state';
import {BLOK, CODE} from './code';
import {FORMULA, HEADER, MAPEL, SISWA, baseCells, computeRows} from './data';

// ---------- konfigurasi aplikasi ----------
const SH = 'sheets';
const rows = computeRows(true);

const reportCfg: DocsCfg = {
  title: 'Template Rapor',
  school: 'SMP Nusantara Mandiri · Tahun Ajaran 2025/2026',
  kelas: '8A',
  semester: '1 (Ganjil)',
  mapel: [
    ['MTK', 'Matematika'],
    ['IPA', 'Ilmu Pengetahuan Alam'],
    ['BIND', 'Bahasa Indonesia'],
    ['BING', 'Bahasa Inggris'],
    ['IPS', 'Ilmu Pengetahuan Sosial'],
  ],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Extensions', 'Help'],
  catatan: 'Pertahankan prestasi dan terus semangat belajar.',
};

const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Data Nilai Kelas 8A',
  tabs: ['Nilai', 'Catatan'],
  cols: [64, 150, 56, 56, 60, 60, 56, 90, 96, 90],
  defColW: 80,
  base: baseCells(),
  styles: [
    {range: 'A1:J1', style: {bold: true, bg: '#e8f0fe', align: 'center'}},
    {range: 'A2:A11', style: {align: 'center'}},
    {range: 'I2:J11', style: {align: 'center'}},
  ],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [{label: 'Add-ons', sub: true}, {label: 'Macros', sub: true}, {label: 'Apps Script'}],
  customMenu: {label: 'Rapor', items: ['Buat semua rapor (PDF)']},
};

const driveCfg: DriveCfg = {
  folder: 'Rapor Semester 1',
  parent: 'My Drive',
  owner: 'me',
  report: reportCfg,
  files: rows.map((r) => ({name: `Rapor - ${r.Nama}`, values: r})),
};

const scriptCfg: ScriptCfg = {project: 'Rapor Otomatis', file: 'Code.gs', code: CODE, fns: ['onOpen', 'buatSemuaRapor']};

const apps: AppDef[] = [
  {id: 'sheets', type: 'sheets', cfg: sheetCfg},
  {id: 'docs', type: 'docs', cfg: reportCfg},
  {id: 'script', type: 'script', cfg: scriptCfg},
  {id: 'drive', type: 'drive', cfg: driveCfg},
];

const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 60, y: 52, w: 1800, h: 872},
    tabs: [
      {app: 'sheets', title: 'Data Nilai Kelas 8A - Google Sheets', url: 'docs.google.com/spreadsheets/d/1aBcD…/edit', icon: 'sheets.svg'},
      {app: 'docs', title: 'Template Rapor - Google Docs', url: 'docs.google.com/document/d/1eFgH…/edit', icon: 'docs.svg'},
      {app: 'script', title: 'Rapor Otomatis - Apps Script', url: 'script.google.com/home/projects/1iJkL…/edit', icon: 'apps-script.svg'},
      {app: 'drive', title: 'Rapor Semester 1 - Google Drive', url: 'drive.google.com/drive/folders/1mNoP…', icon: 'drive.svg'},
    ],
  },
];

// ---------- pembantu naskah ----------
const cell = (s: Scene, ref: string, move = 0.7) => {
  s.cur(`${SH}:${ref}`, move);
  s.click(0.06);
  s.ev('sheet.select', {app: SH, a: ref});
  s.wait(0.1);
};
const typeIn = (s: Scene, ref: string, text: string, cps = 15) => {
  s.do('sheet.type', {app: SH, ref, text}, text.length / cps);
  s.wait(0.3);
};
const fillDown = (s: Scene, from: string, to: string, d = 1.3) => {
  s.cur(`${SH}:handle:${from}`, 0.5);
  s.click(0.05);
  s.par(
    (b) => b.cur(`${SH}:handle:${to}`, d),
    (b) => b.ev('sheet.fill', {app: SH, from, to}, d),
  );
  s.wait(0.35);
};
const switchTab = (s: Scene, app: string, _other: string) => {
  s.cam(`chrome:tab:${app}`, 0.7, {zmaxL: 1.5, zmaxP: 2.1});
  s.wait(0.35);
  s.cur(`chrome:tab:${app}`, 0.7);
  s.click(0.08);
  s.tab('chrome', app);
  s.wait(0.2);
};

export const buildRapor = (): Episode => {
  const s = new Scene();

  // ===== 0. Hook =====
  s.open('chrome', 0.6);
  s.cap('1 kelas.\n1 klik.\nRapor selesai.', 3.3, {style: 'hero', sub: 'Google Sheets + Apps Script'});
  s.curSet('rect:1560,760,1,1');
  s.wait(3.5);

  // ===== 1. Data nilai =====
  s.step(1, 6, 'Siapkan data nilai', 6);
  s.cam(`${SH}:A1:J11`, 1.0, {targetP: `${SH}:A1:G11`, zmaxL: 1.9});
  s.wait(0.9);
  s.cap('Satu baris = satu siswa.\nNilai tiap mapel di kolom C–G.', 3.6);
  cell(s, 'C2', 0.9);
  s.ev('sheet.select', {app: SH, a: 'C2', b: 'G2'});
  s.wait(2.6);

  // ===== 2. Rumus =====
  s.step(2, 6, 'Hitung rata-rata, peringkat, predikat', 17);
  s.cam(`${SH}:H1:L11`, 1.0, {zmaxL: 2.0});
  s.wait(0.5);
  s.cap('Rata-rata lima mapel, dibulatkan 1 desimal', 3.4);
  cell(s, 'H2', 0.9);
  typeIn(s, 'H2', FORMULA.rata, 13);
  cell(s, 'H2', 0.55);
  s.cam(`${SH}:H1:J11`, 0.8, {zmaxL: 2.0});
  fillDown(s, 'H2', 'H11', 1.3);

  s.cap('Peringkat otomatis (nilai sama = peringkat sama)', 3.4);
  s.cam(`${SH}:H1:L11`, 0.8, {zmaxL: 2.0});
  cell(s, 'I2', 0.8);
  typeIn(s, 'I2', FORMULA.rank, 15);
  cell(s, 'I2', 0.5);
  s.cam(`${SH}:H1:J11`, 0.8, {zmaxL: 2.0});
  fillDown(s, 'I2', 'I11', 1.2);

  s.cap('Predikat A–D dengan IFS', 3.2);
  s.cam(`${SH}:H1:M11`, 0.8, {zmaxL: 2.0, targetP: `${SH}:H1:L11`});
  cell(s, 'J2', 0.8);
  typeIn(s, 'J2', FORMULA.predikat, 19);
  cell(s, 'J2', 0.5);
  s.cam(`${SH}:H1:J11`, 0.8, {zmaxL: 2.0});
  fillDown(s, 'J2', 'J11', 1.2);
  const WARNA: Record<string, string> = {A: '#d9f0e1', B: '#e3edfd', C: '#fdf0cc', D: '#fbdcd8'};
  rows.forEach((r, i) => s.ev('sheet.format', {app: SH, range: `J${i + 2}`, style: {bg: WARNA[r.Predikat], bold: true}}));
  s.ev('sheet.select', {app: SH, a: 'A1'});
  s.wait(1.4);

  // ===== 3. Template Docs =====
  s.step(3, 6, 'Buat template rapor di Docs', 10.5);
  switchTab(s, 'docs', 'sheets');
  s.cam('docs:page', 1.0, {zmaxL: 1.5});
  s.wait(0.6);
  s.cap('Tulis {{Judul Kolom}} di tempat nilai', 3.6);
  s.ev('docs.mark', {app: 'docs', keys: Object.keys(rows[0])}, 3.4);
  s.cur('docs:p:Nama', 0.9);
  s.cur('docs:p:MTK', 0.9);
  s.cur('docs:p:Predikat', 0.9);
  s.cap('Nama placeholder harus persis sama dengan judul kolom di sheet', 3.2);
  s.wait(1.2);

  // ===== 4. Apps Script =====
  s.step(4, 6, 'Tempel script di Apps Script', 23);
  switchTab(s, 'sheets', 'docs');
  s.cam(`${SH}:menu:Extensions+${SH}:item:Extensions:Apps Script`, 0.8, {zmaxL: 2.0, zmaxP: 2.3});
  s.wait(0.3);
  s.cur(`${SH}:menu:Extensions`, 0.8);
  s.click(0.05);
  s.ev('sheet.menu', {app: SH, name: 'Extensions', item: 'Apps Script', hoverAt: sec(0.45)}, 0.95);
  s.cur(`${SH}:item:Extensions:Apps Script`, 0.7);
  s.click(0.1);
  s.tab('chrome', 'script');
  s.wait(0.5);
  s.cam('script:lines:1:19', 0.9, {zmaxL: 1.6});
  s.hud('⌘ V', 1.4);
  s.wait(0.5);
  s.ev('script.reveal', {app: 'script', upto: CODE.split('\n').length - 1}, 2.6);
  s.wait(2.9);

  const blok = (n: number, [a, b]: readonly [number, number], scroll: number, label: string, text: string, d = 2.5) => {
    s.ev('script.scroll', {app: 'script', top: scroll}, 0.6);
    s.wait(0.6);
    s.cam(`script:lines:${a}:${b}`, 0.8, {zmaxL: 1.8});
    s.cur(`script:lines:${a}:${b}@l`, 0.7);
    s.cap(text, d);
    s.ev('script.mark', {app: 'script', from: a, to: b, label, n}, d);
    s.wait(d);
  };
  blok(1, BLOK.menu, 0, 'Menu Rapor', 'onOpen(): menambah menu "Rapor" di Sheets');
  blok(2, BLOK.data, 12, 'Ambil data', 'Ambil data nilai, folder, dan template', 2.7);
  blok(3, BLOK.salin, 22, 'Salin template', 'Tiap siswa: salin template Docs');
  blok(4, BLOK.isi, 22, 'Isi nilai', 'Ganti {{kolom}} dengan nilai siswa');
  blok(5, BLOK.pdf, 31, 'Simpan PDF', 'Simpan sebagai PDF, salinan dibuang');
  s.hud('⌘ S', 1.2);
  s.ev('script.toast', {app: 'script', text: 'Project saved'}, 1.6);
  s.wait(1.4);

  // ===== 5. Jalankan =====
  s.step(5, 6, 'Jalankan: PDF jadi sendiri', 12);
  switchTab(s, 'sheets', 'script');
  s.ev('sheet.reload', {app: SH});
  s.cap('Muncul menu baru: Rapor', 2.8);
  s.cam(`${SH}:menu:Rapor+${SH}:item:Rapor:Buat semua rapor (PDF)`, 0.8, {zmaxL: 2.0, zmaxP: 2.3});
  s.wait(0.6);
  s.cur(`${SH}:menu:Rapor`, 0.8);
  s.click(0.05);
  s.ev('sheet.menu', {app: SH, name: 'Rapor', item: 'Buat semua rapor (PDF)', hoverAt: sec(0.45)}, 0.95);
  s.cur(`${SH}:item:Rapor:Buat semua rapor (PDF)`, 0.7);
  s.click(0.1);
  s.wait(1.0);
  s.cam(`${SH}:dialogbox`, 0.8, {zmaxL: 1.6});
  s.ev('sheet.dialog', {app: SH, title: 'Rapor', text: `${SISWA.length} rapor berhasil dibuat.`}, 3.4);
  s.wait(1.4);
  s.cur(`${SH}:dialog:ok`, 0.7);
  s.click(0.1);
  s.wait(1.2);

  // ===== 6. Hasil di Drive =====
  s.step(6, 6, 'Hasilnya: satu PDF per siswa', 10);
  switchTab(s, 'drive', 'sheets');
  s.cam('drive:list', 0.9, {zmaxL: 1.4, targetP: 'drive:namecol'});
  s.wait(0.5);
  s.ev('drive.add', {app: 'drive', from: 0, to: SISWA.length}, 2.4);
  s.sfx('chime', 0.5);
  s.wait(3.0);
  s.cur('drive:file:1@l', 0.8);
  s.click(0.1);
  s.ev('drive.open', {app: 'drive', idx: 1}, 0.4);
  s.cam('drive:page', 0.9, {zmaxL: 1.5});
  s.cap('Nama, nilai, peringkat, dan predikat terisi otomatis', 3.2);
  s.wait(3.6);
  s.ev('drive.close', {app: 'drive'});
  s.cam('wide', 1.0);
  s.wait(0.9);

  // ===== 7. Penutup =====
  s.cap('Pertama kali dijalankan, Google akan meminta izin akses.', 3.4);
  s.wait(3.0);
  s.cap('Follow untuk tips\nSheets & Apps Script', 3.6, {style: 'hero', sub: 'Kode lengkap ada di caption'});
  s.wait(3.4);

  return s.build({
    id: 'rapor',
    name: 'Rapor otomatis dengan Google Sheets + Apps Script',
    clock: 'Rab 09.41',
    locale: 'id',
    apps,
    windows,
    tail: 0.6,
    music: {file: 'audio/music.wav', volume: 0.3, fadeOutFrames: 75},
  });
};

export const rapor = buildRapor();
export {HEADER, MAPEL};

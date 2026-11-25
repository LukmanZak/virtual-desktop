// Episode: "Dashboard terkirim otomatis tiap Senin" (naskah: naskah/dashboard-senin.md, draf 2).
// Portrait; suara Achird per adegan (public/audio/senin/vo, durasi di vo.json) menentukan waktu adegan.
// Alur: Gmail (hasil) -> Apps Script (4 langkah) -> Sheets/Docs/Gmail sebagai bukti -> izin -> catatan -> jawaban -> CTA.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {chunkWords, wordTimes} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {LaporanDocsCfg} from '../../apps/docs/laporan';
import type {GmailCfg} from '../../apps/gmail/layout';
import type {ScriptCfg} from '../../apps/script/state';
import {BLOK, CODE, barisDari} from './code';
import {laporanNilai, sheetCfgSenin} from './data';
import vo from './vo.json';
import voice from './voice.json';

const N = laporanNilai();
const G = 'gmail';
const SH = 'sheets';
const DC = 'docs';
const SC = 'script';

// ---------- konfigurasi aplikasi ----------
export const gmailCfg: GmailCfg = {
  user: 'Andi',
  inbox: [
    {from: 'Supplier Biji Kopi', subject: 'Penawaran biji Gayo bulan ini', snippet: 'Halo Kak, untuk pemesanan di atas 20 kg kami beri harga khusus', time: '07.52', unread: true},
    {from: 'Kurir Kilat', subject: 'Paketmu sedang diantar', snippet: 'Kurir akan tiba sekitar pukul 10.00, siapkan nomor resi', time: '07.15', unread: true},
    {from: 'Sari', subject: 'Jadwal shooting hari Rabu', snippet: 'Aku sudah booking studio jam 2 siang, tolong cek propnya', time: '23 Nov'},
    {from: 'Kopi Nusantara', subject: '5 tren kopi tahun depan', snippet: 'Edisi Minggu: dari cold brew sampai kopi susu gula aren', time: '23 Nov'},
    {from: 'Dewi', subject: 'Re: caption Reels minggu lalu', snippet: 'Oke, aku pakai versi kedua. Hashtag-nya tetap sama ya', time: '22 Nov'},
    {from: 'Admin Toko', subject: 'Rekap penjualan akhir pekan', snippet: 'Penjualan Sabtu naik dibanding pekan sebelumnya', time: '22 Nov'},
    {from: 'Rani', subject: 'Ide konten bulan Desember', snippet: 'Brainstorm kemarin sudah aku rapikan di dokumen', time: '21 Nov'},
    {from: 'Studio Foto', subject: 'Invoice sewa studio', snippet: 'Terlampir invoice untuk sesi pemotretan tanggal 19', time: '20 Nov'},
    {from: 'Dewi', subject: 'Referensi warna feed bulan ini', snippet: 'Aku kumpulkan tiga palet, tinggal kita pilih yang paling pas', time: '19 Nov'},
    {from: 'Sari', subject: 'Re: stok cup dan sedotan', snippet: 'Sudah aku pesan, estimasi tiba Jumat sore', time: '19 Nov'},
    {from: 'Kopi Nusantara', subject: 'Cara seduh V60 yang benar', snippet: 'Panduan singkat suhu air, gilingan, dan rasio kopi', time: '18 Nov'},
    {from: 'Admin Toko', subject: 'Rekap penjualan pekan lalu', snippet: 'Total penjualan naik tipis, terbanyak dari menu kopi susu', time: '17 Nov'},
    {from: 'Rani', subject: 'Draf kalender konten Desember', snippet: 'Silakan beri komentar langsung di dokumennya ya', time: '16 Nov'},
    {from: 'Supplier Biji Kopi', subject: 'Konfirmasi pengiriman biji Gayo', snippet: 'Pesanan 25 kg sudah dikirim, resi menyusul sore ini', time: '15 Nov'},
  ],
  mail: {
    from: 'Rani (Tim Konten)',
    fromAddr: 'rani@kopisenja.example',
    to: 'me, Sari, Dewi',
    subject: `Dashboard konten minggu ${N.minggu}`,
    snippet: `Minggu ${N.minggu} Jangkauan ${N.jangkauan} Interaksi ${N.interaksi} Tingkat ${N.tingkat}`,
    heading: `Minggu ${N.minggu}`,
    lines: [
      ['Jangkauan', N.jangkauan],
      ['Interaksi', N.interaksi],
      ['Tingkat', N.tingkat],
    ],
    attach: `Laporan minggu ${N.minggu}.pdf`,
    size: '94 KB',
  },
  report: N,
};

export const docsCfg: LaporanDocsCfg = {
  kind: 'laporan',
  title: 'Laporan Konten Mingguan (template)',
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Extensions', 'Help'],
  data: N,
};

export const scriptCfg: ScriptCfg = {
  project: 'Kirim Dashboard',
  file: 'Code.gs',
  code: CODE,
  fns: ['ambilAngka', 'cariGrafik', 'ganti', 'buatLaporan', 'kirimDashboard', 'pasangJadwal'],
  clock: '08:04',
  account: 'rani@kopisenja.example',
};

const apps: AppDef[] = [
  {id: G, type: 'gmail', cfg: gmailCfg},
  {id: SH, type: 'sheets', cfg: sheetCfgSenin},
  {id: DC, type: 'docs', cfg: docsCfg},
  {id: SC, type: 'script', cfg: scriptCfg},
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
const KEYS = ['hook', 'tunda', 'l1', 'l2', 'l3', 'rehook', 'l4', 'izin', 'catatan', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const dur = (k: Key) => (vo as Record<string, {dur: number}>)[k].dur;
const LEAD = 0.5;
const GAP = 0.35;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  S[k] = cursor;
  cursor += dur(k) + GAP;
}
const END = cursor - GAP;

// nomor baris Code.gs (1-based) yang dipakai kamera, diturunkan dari kode itu sendiri
const L = {
  head: BLOK.penerima[1] + 2, // sampai TEMPLATE_ID + baris kosong
  ambilA: BLOK.angka[0],
  grafikZ: BLOK.grafik[1] + 1,
  gantiA: BLOK.ganti[0],
  lapA: BLOK.laporan[0],
  lapZ: BLOK.laporan[1],
  kirimA: BLOK.kirim[0],
  kirimZ: BLOK.kirim[1],
  jadA: BLOK.jadwal[0],
  jadZ: BLOK.jadwal[1],
  sendA: barisDari('MailApp.sendEmail'),
  sendZ: barisDari('attachments:') + 1,
  weekday: barisDari('.onWeekDay('),
  hour: barisDari('.atHour('),
  timeBased: barisDari('.timeBased()'),
};

export const buildSenin = (): Episode => {
  const s = new Scene();
  // portrait: zoom minimal 1,9 supaya pandangan tidak memperlihatkan bilah menu macOS atau wallpaper di tepi jendela
  const camBase = s.cam.bind(s);
  s.cam = ((target: string, d = 0.9, opts: Record<string, any> = {}) => camBase(target, d, {zminP: 1.9, ...opts})) as typeof s.cam;
  const evA = (app: string) => (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app, ...p}, d);
  const sh = evA(SH);
  const sc = evA(SC);
  const gm = evA(G);
  const dc = evA(DC);

  /** Kamera menunjuk tab Chrome dulu (0,45 dtk), lalu kursor klik tab; kejadian berikutnya mulai >= at + move + 0,05. */
  const goApp = (name: string, at: number, move = 0.35) => {
    s.at(at - 0.55).cam(`chrome:tab:${name}`, 0.45, {zmaxL: 1.5, zmaxP: 1.8});
    s.at(at).cur(`chrome:tab:${name}`, move).click(0.04);
    s.tab('chrome', name);
  };
  const card = (text: string, at: number, d: number, tint: string, extra: Record<string, any> = {}) => s.at(at).cap(text, d, {style: 'card', tint, ...extra});
  /** Menampilkan kode sampai baris `upto` dengan baris `top` (1-based) di puncak editor. */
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

  // ===== HOOK: tipografi kinetik, lalu kotak masuk dengan email yang datang sendiri =====
  s.at(0).open('chrome', 0.45);
  s.at(0).curSet('rect:1500,700,1,1');
  s.at(0.01);
  sh('sheet.gridlines', {show: false});
  sh('sheet.tab', {name: 'Data'});
  sh('sheet.table', {range: 'A1:F61'});
  sh('sheet.tab', {name: 'Dashboard'});
  s.at(0.05).cam(`${G}:inbox`, 0.6, {whoosh: false});
  // pembuka kinetik (sinkron dengan frasa suara: 0 / 1,04 / 3,2 dtk)
  s.at(0).ev('kinbg', {}, S.hook + 3.25);
  s.at(0.2).ev('kin', {lines: [{t: 'Senin pagi,', s: 156}], top: 760, hi: {pagi: '#ffe08a'}}, 1.3);
  s.at(S.hook + 0.99).ev('kin', {lines: ['dashboard sudah', 'di inbox timmu.'], size: 104, top: 700, hi: {inbox: '#d9d2fa'}}, 2.15);
  s.at(S.hook + 3.45);
  gm('gmail.arrive', {time: '08.12'}, 0.55);
  s.sfx('ding', 0.5);
  s.at(S.hook + 3.85).cam(`${G}:row:0`, 0.7, {zminP: 2.2, zmaxP: 2.5, zmaxL: 1.6});
  card('Terkirim sendiri\ntiap Senin.', S.hook + 3.7, S.tunda + 0.2 - (S.hook + 3.7), '#ffd9c7');

  // ===== TUNDA: ke editor Apps Script, proyek baru =====
  goApp(SC, S.tunda + 0.3);
  showCode(L.head, 1, S.tunda + 0.95, 1.6);
  s.at(S.tunda + 0.9).cam(`${SC}:lines:1:${L.head}`, 0.7, {zmaxL: 1.8});
  card('Apps Script ·\n4 langkah', S.tunda + 2.3, dur('tunda') - 2.3 + 0.2, '#d6f2e6');

  // ===== LANGKAH 1: ambil angka + grafik =====
  s.at(S.l1).step(1, 4, 'Ambil angka + grafik', dur('l1') + GAP);
  showCode(L.grafikZ, L.ambilA, S.l1 + 0.25, 1.8);
  s.at(S.l1 + 0.3).cam(`${SC}:lines:${L.ambilA}:${L.grafikZ - 1}`, 0.7, {zmaxL: 1.8});
  goApp(SH, S.l1 + 2.55);
  s.at(S.l1 + 3.0).cam(`${SH}:P4:R7`, 0.6, {zmaxL: 1.8, zmaxP: 2.1});
  s.at(S.l1 + 3.05);
  sh('sheet.select', {a: 'Q5'});
  s.at(S.l1 + 3.98);
  sh('sheet.select', {a: 'Q6'});
  s.at(S.l1 + 5.0);
  sh('sheet.select', {a: 'Q7'});
  s.at(S.l1 + 6.25).cam(`${SH}:obj:chart1`, 0.55, {zmaxL: 2.0, zmaxP: 2.1});
  s.at(S.l1 + 6.4);
  sh('sheet.select', {a: 'A1'});
  sh('sheet.pulse', {id: 'chart1'});

  // ===== LANGKAH 2: susun laporan PDF dari template Docs =====
  s.at(S.l2).step(2, 4, 'Susun laporan PDF', dur('l2') + GAP);
  goApp(SC, S.l2 + 0.3);
  showCode(L.lapZ + 1, L.gantiA, S.l2 + 0.8, 1.0);
  s.at(S.l2 + 0.75).cam(`${SC}:lines:${L.gantiA}:${L.lapZ}`, 0.6, {zmaxL: 1.8});
  goApp(DC, S.l2 + 2.15);
  s.at(S.l2 + 2.6).cam(`${DC}:rows+${DC}:p:Minggu`, 0.6, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l2 + 2.6);
  dc('docs.mark', {keys: ['Minggu', 'Jangkauan', 'Interaksi', 'Tingkat']}, 0.4);
  s.at(S.l2 + 2.7);
  dc('docs.fill', {keys: ['Minggu', 'Jangkauan', 'Interaksi', 'Tingkat']}, 0.9);
  s.sfx('ding', 0.3);
  s.at(S.l2 + 3.45).cam(`${DC}:chart`, 0.5, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l2 + 3.65);
  dc('docs.append', {what: 'chart'}, 0.7);
  s.sfx('pop', 0.45);
  s.at(S.l2 + 4.8);
  dc('docs.scroll', {to: 230}, 0.5);
  s.at(S.l2 + 4.85).cam(`${DC}:table`, 0.5, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l2 + 5.0);
  dc('docs.append', {what: 'table'}, 0.8);
  s.sfx('pop', 0.45);
  s.at(S.l2 + 6.7).cam(`${DC}:page`, 0.7, {zmaxL: 1.6, zmaxP: 1.8});

  // ===== LANGKAH 3: kirim lewat satu fungsi =====
  s.at(S.l3).step(3, 4, 'Kirim lewat satu fungsi', 2.4); // pendek: tombol Run ada di bawah judul
  goApp(SC, S.l3 + 0.2);
  showCode(L.kirimZ + 1, L.kirimA, S.l3 + 0.7, 1.2);
  s.at(S.l3 + 0.65).cam(`${SC}:lines:${L.kirimA}:${L.kirimZ}`, 0.6, {zmaxL: 1.8});
  s.at(S.l3 + 1.95);
  sc('script.mark', {from: L.sendA, to: L.sendZ}, 1.0);
  s.at(S.l3 + 2.0).cam(`${SC}:save+${SC}:fn`, 0.4, {zmaxL: 2.0, zmaxP: 2.1});
  s.at(S.l3 + 2.15);
  sc('script.fn', {name: 'kirimDashboard'});
  run(S.l3 + 2.45, 0.6);
  log('Execution started', S.l3 + 3.05);
  log('Execution completed', S.l3 + 3.6);
  s.at(S.l3 + 3.1).cam(`${SC}:logl`, 0.4, {zmaxL: 1.8, zmaxP: 2.0});
  goApp(G, S.l3 + 3.95);
  gm('gmail.reset');
  s.at(S.l3 + 4.4).cam(`${G}:inbox`, 0.4, {whoosh: false});
  s.at(S.l3 + 4.55);
  gm('gmail.arrive', {time: '08.04'}, 0.5);
  s.sfx('ding', 0.45);
  s.at(S.l3 + 5.0).cur(`${G}:row:0`, 0.4).click(0.05);
  gm('gmail.open');
  s.at(S.l3 + 5.55).cam(`${G}:mailnums+${G}:mailimg`, 0.6, {zmaxL: 1.8, zmaxP: 2.0});
  s.at(S.l3 + 6.7).cam(`${G}:attach`, 0.5, {zmaxL: 2.0, zmaxP: 2.4});
  s.at(S.l3 + 7.1).cur(`${G}:attach`, 0.45).click(0.05);
  gm('gmail.pdf');
  s.at(S.l3 + 7.7).cam(`${G}:pdfpage`, 0.6, {zmaxL: 1.8, zmaxP: 1.9});
  s.at(S.l3 + 10.9);
  gm('gmail.pdfclose');

  // ===== REHOOK: masih manual =====
  goApp(SC, S.rehook + 0.2, 0.3);
  s.at(S.rehook + 0.6).cam(`${SC}:save+${SC}:fn`, 0.5, {zmaxL: 2.0, zmaxP: 2.1});
  s.at(S.rehook + 0.9).cur(`${SC}:run`, 0.5);
  card('Masih manual?', S.rehook + 0.1, dur('rehook') - 0.1 + 0.2, '#ffd9c7');

  // ===== LANGKAH 4: pasang jadwal =====
  s.at(S.l4).step(4, 4, 'Pasang jadwal', 2.4);
  showCode(BLOK.total, L.jadA - 3, S.l4 + 0.35, 1.3);
  s.at(S.l4 + 0.3).cam(`${SC}:lines:${L.jadA}:${L.jadZ}`, 0.6, {zmaxL: 1.8});
  s.at(S.l4 + 1.9);
  sc('script.mark', {from: L.timeBased, to: L.weekday}, 0.9);
  s.at(S.l4 + 2.9);
  sc('script.mark', {from: L.hour, to: L.hour}, 1.4);
  s.at(S.l4 + 3.9);
  sc('script.fn', {name: 'pasangJadwal'});
  s.at(S.l4 + 4.0).cam(`${SC}:save+${SC}:fn`, 0.4, {zmaxL: 2.0, zmaxP: 2.1});
  run(S.l4 + 4.35, 0.7);
  log('Execution started', S.l4 + 4.95);
  log('Execution completed', S.l4 + 5.5);
  s.at(S.l4 + 5.6).cam(`${SC}:trigtable`, 0.5, {zmaxL: 1.8, zmaxP: 1.9});
  s.at(S.l4 + 5.75);
  sc('script.view', {view: 'triggers'});
  s.sfx('pop', 0.4);
  s.at(S.l4 + 6.2);
  sc('script.trigger', {fn: 'kirimDashboard', desc: 'Time-driven - Week timer - Every Monday 8am to 9am'});
  s.sfx('ding', 0.35);

  // ===== IZIN: jalankan sekali manual =====
  s.at(S.izin + 0.1);
  sc('script.view', {view: 'editor'});
  s.at(S.izin + 0.2).cam(`${SC}:save+${SC}:fn`, 0.6, {zmaxL: 2.0, zmaxP: 2.1});
  s.at(S.izin + 1.2);
  sc('script.fn', {name: 'kirimDashboard'});
  run(S.izin + 1.85, 0.6);
  s.at(S.izin + 2.6).cam(`${SC}:authbox`, 0.5, {zmaxL: 1.6, zmaxP: 1.8});
  s.at(S.izin + 2.9);
  sc('script.auth', {step: 'review'}, 0.9);
  s.sfx('ding', 0.3);
  s.at(S.izin + 3.15).cur(`${SC}:auth`, 0.45).click(0.05);
  s.at(S.izin + 3.75);
  sc('script.auth', {step: 'allow'}, 1.3);
  s.at(S.izin + 3.8).cam(`${SC}:authbox`, 0.5, {zmaxL: 1.6, zmaxP: 1.8});
  s.at(S.izin + 4.35).cur(`${SC}:auth`, 0.5).click(0.05);
  log('Execution started', S.izin + 5.15);
  log('Execution completed', S.izin + 5.75);
  s.at(S.izin + 5.2).cam(`${SC}:logl`, 0.5, {zmaxL: 1.8, zmaxP: 2.0});
  card('Izin dulu,\nbaru jadwal.', S.izin + 5.5, dur('izin') - 5.5 + 0.2, '#e4ddfb');

  // ===== CATATAN: banyak penerima, batas harian =====
  s.at(S.catatan + 0.1);
  sc('script.scroll', {top: 0}, 0.5);
  s.at(S.catatan + 0.1).cam(`${SC}:lines:1:${L.head}`, 0.6, {zmaxL: 1.8});
  s.at(S.catatan + 1.0);
  sc('script.mark', {from: BLOK.penerima[0], to: BLOK.penerima[1]}, 3.2);
  card('Gmail biasa:\n100 penerima/hari', S.catatan + 4.2, dur('catatan') - 4.2 + 0.2, '#ffe3d4');

  // ===== JAWABAN: yang sampai ke orang yang butuh =====
  goApp(G, S.jawaban + 0.25);
  gm('gmail.reset');
  s.at(S.jawaban + 0.75).cam(`${G}:inbox`, 0.4, {whoosh: false});
  s.at(S.jawaban + 0.85);
  gm('gmail.arrive', {time: '08.12'}, 0.45);
  s.sfx('ding', 0.35);
  s.at(S.jawaban + 1.4).cur(`${G}:row:0`, 0.4).click(0.05);
  gm('gmail.open');
  s.at(S.jawaban + 1.95).cam(`${G}:mailbody`, 0.7, {zmaxL: 1.6, zmaxP: 1.9});
  card('Yang sampai ke\norang yang butuh.', S.jawaban + 3.2, dur('jawaban') - 3.2 + 0.15, '#e4ddfb', {size: 62, top: 150});

  // ===== CTA =====
  s.at(S.cta + 0.1).cap('Follow', dur('cta') - 0.1 + 1.0, {style: 'hero', tone: 'light', sub: 'Tips Sheets + Apps Script\nberikutnya', size: 130, top: 720});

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
    id: 'senin',
    name: 'Dashboard terkirim otomatis tiap Senin',
    clock: 'Sen 08.12',
    locale: 'id',
    apps,
    windows,
    tail: 1.0,
    hideDock: true,
    music: {file: 'audio/music.wav', volume: 0.3, fadeOutFrames: 60, duck: 0.3},
    voice: KEYS.map((k) => ({file: `audio/senin/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const senin = buildSenin();

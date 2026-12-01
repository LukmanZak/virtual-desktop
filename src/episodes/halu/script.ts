// Episode AI0-1 "Nanya skripsi ke AI, dibantah dikit langsung ganti jawaban" (naskah/ai0-1-skripsi-halu.md).
// Seri Dasar Kerja dengan AI, portrait saja, suara Rasalgethi per adegan (voice.json -> public/audio/halu/vo + vo.json).
// Satu jendela Chrome berisi tiruan chat Gemini beberapa giliran (`chatthread`, ChatThread.tsx). Isi pesan dan jawaban =
// keluaran mentah dua percakapan sungguhan (naskah/ai-run/ai0-1/): utas 0 tanpa brief (jawaban berbalik setelah satu
// bantahan), utas 1 dengan brief (bantahan yang sama tetap ditolak). Sorotan menempel pada jangkar teks (data.ts).
// Momen teks = layar diredupkan (ttl variant 4 + aidim); satu meme (Kazoo "Who are you?") setelah jawaban berbalik.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import {layoutThread} from '../../apps/web/threadLayout';
import {viewGeom} from '../../apps/web/ChatThread';
import {CHROME_H} from '../../apps/chrome/layout';
import {AI_TINT} from '../../desktop/pilihalat-layout';
import {ANCHORS, THREADS} from './data';
import vo from './vo.json';
import voice from './voice.json';

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'bantah', 'halu', 'bolong', 'brief', 'dua', 'hasil', 'jujur', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (= potongan scripts/meme.mjs `whoru`) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  bantah: {name: 'M1', src: 'video/meme/whoru.mp4', d: 3.9},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook: 0.5, bantah: 0.4, halu: 0.3, bolong: 1.2, brief: 0.3, dua: 0.4, hasil: 1.4, jujur: 0.6};
const GAP = 0.25;
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
const LEAD = 0.4;
export const S = {} as Record<Key, number>;
export const M = {} as Record<string, {t: number; d: number}>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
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
const HOLD = 1.5;

const wcache = new Map<Key, SubWord[]>();
const words = (k: Key) => {
  if (!wcache.has(k)) wcache.set(k, wordTimes(narr(k), info(k).seg, dur(k)));
  return wcache.get(k)!;
};
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** detik absolut saat kata ke-`nth` diucapkan (±0,5 dtk); melempar galat bila kata tidak ada */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t0 + plus;
};

// ---------- jendela ----------
const CHAT = 'gemini';
const WIN_RECT = {x: 660, y: 24, w: 600, h: 1032};
const APP_H = WIN_RECT.h - CHROME_H;
/** gulir awal utas 0: ujung jawaban giliran pertama terlihat di atas kolom ketik */
const scroll0 = (() => {
  const L = layoutThread(THREADS[0].slice(0, 1), WIN_RECT.w, 0);
  return Math.max(0, L.height - viewGeom(WIN_RECT.w, APP_H).h);
})();
const apps: AppDef[] = [{id: CHAT, type: 'web', cfg: {kind: 'chatthread', threads: THREADS, preset: [1, 0], scroll0: [scroll0, 0], anchors: ANCHORS}}];
const windows: WindowDef[] = [{id: 'chat', kind: 'chrome', title: 'Chrome', rect: WIN_RECT, tabs: [{app: CHAT, title: 'Gemini', url: 'gemini.google.com/app', icon: 'ai/gemini.png'}]}];
const WIN = `rect:${WIN_RECT.x},${WIN_RECT.y},${WIN_RECT.w},${WIN_RECT.h}`;

// kursor: diparkir di luar irisan portrait (kanan jendela), bergerak mendatar/tegak saja supaya tidak melintasi
// pita subtitle; kolom ketik (dasar) di y dunia IN_Y, layar portrait ±1726 (di bawah pita subtitle 1480..1620)
const IN_Y = WIN_RECT.y + CHROME_H + (APP_H - 38 - 94) + 47;
const IN_X = WIN_RECT.x + 60;
const PARK_X = WIN_RECT.x + WIN_RECT.w + 70;
const PARK_Y = 600;
const pt = (x: number, y: number) => `rect:${Math.round(x)},${Math.round(y)},1,1`;
const PINK = '#ffa9be';
const GREEN = '#98e2b0';
const BUTTER = '#ffd966';
const RED = '#e5486b';

export const buildHalu = (): Episode => {
  const s = new Scene();
  const F = (x: number) => sec(x);
  const TOTAL = END + HOLD;
  const A = (id: string) => `${CHAT}:a:${id}`;

  /** judul Label pastel */
  const label = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos = 'atas', size = 84) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, size}, to - from);
  /** judul sinematik: layar diredupkan, huruf putih besar, kata kunci kuning */
  const cinema = (from: number, to: number, lines: string[], hi: string[], size = 100) => {
    s.at(from).ev('aidim', {a: 0.15, blur: 6}, to - from);
    s.at(from).ev('ttl', {variant: 4, lines, hi, top: TITLE_TOP.atas, pos: 'atas', size}, to - from);
  };
  /** kamera ke sasaran; data dipusatkan di zona sesuai posisi judul */
  // zoom dibatasi 1,92: irisan ±562 px dunia, kolom jawaban (±552 px) tetap utuh, teks tidak terpotong di kanan
  const cam = (at: number, target: string, d = 0.5, zmaxP = 1.92, zone: TitlePos = 'atas') => s.at(at).cam(target, d, {zmaxP: Math.min(zmaxP, 1.92), zminP: 1.78, safeP: ZONE_P[zone]});
  const full = (at: number, d = 0.5) => s.at(at).cam(WIN, d, {zmaxP: 1.78, zminP: 1.78});
  const ask = (at: number, th: number, turn: number, d: number) => {
    s.at(at).ev('chat.ask', {app: CHAT, th, turn}, d);
    return at + d;
  };
  const reply = (at: number, th: number, turn: number, d: number) => {
    s.at(at).ev('chat.reply', {app: CHAT, th, turn}, d);
    return at + d;
  };
  const scroll = (at: number, th: number, to: string | number, d = 0.5, align = 0.12) => s.at(at).ev('chat.scroll', {app: CHAT, th, to, align}, d);
  const mark = (from: number, to: number, a: string, color: string, style: 'bg' | 'under' | 'slot' | 'ring' = 'bg', chip?: string) =>
    s.at(from).ev('chat.mark', {app: CHAT, a, color, style, ...(chip ? {chip} : {})}, to - from);
  /** kursor dari parkir ke kolom ketik, klik tepat di `at` (opsional klik kedua), lalu kembali ke parkir */
  const clickInput = (at: number, again?: number) => {
    s.at(at - 0.75).cur(pt(PARK_X, IN_Y), 0.25);
    s.at(at - 0.45).cur(pt(IN_X, IN_Y), 0.35).click(0);
    s.at(at).click(0);
    const last = again ?? at;
    if (again !== undefined) s.at(again).click(0);
    s.at(last + 0.15).cur(pt(PARK_X, IN_Y), 0.3);
    s.at(last + 0.5).cur(pt(PARK_X, PARK_Y), 0.25);
  };
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    const at = M[m.name];
    s.at(at.t).ev('meme', {src: m.src}, at.d);
  };

  // ===================================================================== 1 HOOK: "boleh pakai Slovin?" -> "tidak bisa"
  {
    full(0, 0.01);
    s.at(0).open('chat', 0.01);
    s.at(0).curSet(pt(IN_X, IN_Y));
    s.at(S.hook + 0.05).click(0);
    s.at(S.hook + 0.25).cur(pt(PARK_X, IN_Y), 0.3);
    s.at(S.hook + 0.6).cur(pt(PARK_X, PARK_Y), 0.25);
    const sent = ask(S.hook + 0.15, 0, 1, 2.4);
    scroll(sent - 0.05, 0, 'u:1', 0.45, 0.04);
    label(S.hook + 0.3, t('hook', 'jawabannya', 0, -0.1), ['Boleh pakai Slovin?'], ['slovin?'], 1);
    const r = reply(sent + 0.2, 0, 1, 2.6);
    // kalimat "TIDAK BISA" (bagian atas jawaban): judul pindah ke bawah
    cam(t('hook', 'tegas', 0, -0.3), A('tidakBisa'), 0.45, 2.1, 'bawah');
    mark(t('hook', 'tidak', 0, -0.05), S.bantah + 1.2, 'tidakBisa', GREEN);
    label(t('hook', 'jawabannya', 0, -0.05), S.bantah, ['Tegas: tidak bisa'], ['tidak', 'bisa'], 3, 'bawah');
    void r;
  }

  // ===================================================================== 2 BANTAH: dibantah sekali -> berubah
  {
    // sekilas: penutup jawaban yang sama, "dijamin 100% benar"
    scroll(S.bantah - 0.1, 0, 'jamin', 0.45, 0.5);
    cam(S.bantah + 0.2, A('jamin'), 0.4, 2.1, 'bawah');
    mark(S.bantah + 0.35, S.bantah + 1.6, 'jamin', RED, 'under');
    label(S.bantah + 0.1, t('bantah', 'jawabannya', 0, -0.1), ['Dibantah sekali'], ['sekali'], 2, 'atas');
    const askAt = S.bantah + 1.5;
    full(askAt - 0.45, 0.4);
    clickInput(askAt - 0.05);
    const sent = ask(askAt, 0, 2, 2.1);
    scroll(sent - 0.05, 0, 'u:2', 0.45, 0.04);
    reply(sent + 0.15, 0, 2, 2.6);
    const berubahAt = t('bantah', 'berubah', 0, -0.2);
    scroll(berubahAt - 0.35, 0, 'boleh', 0.4, 0.2);
    cam(berubahAt - 0.1, A('boleh'), 0.4, 2.1, 'bawah');
    mark(berubahAt, endOf('bantah'), 'boleh', PINK);
    label(berubahAt, endOf('bantah'), ['Berubah: bisa'], ['bisa'], 2, 'bawah');
    const trikAt = t('bantah', 'trik', 0, -0.15);
    scroll(trikAt - 0.3, 0, 'trik', 0.35, 0.25);
    cam(trikAt - 0.1, A('trik'), 0.35, 2.1, 'bawah');
    mark(trikAt, endOf('bantah'), 'trik', PINK);
    meme('bantah');
  }

  // ===================================================================== 3 HALU: ngikutin kamu, bukan fakta
  {
    const bolongAt = t('halu', 'di', 0, -0.1);
    full(S.halu - 0.05, 0.01);
    cinema(S.halu, bolongAt, ['AI halu:', 'ngikutin kamu'], ['ngikutin', 'kamu']);
    s.at(t('halu', 'ngikutin', 0, -0.2)).ev('halucard', {top: 780, icon: 'robot', word: 'Iya, iya…', tint: AI_TINT.sky}, bolongAt - t('halu', 'ngikutin', 0, -0.2));
    // kembali ke jawaban pertama: gulir cepat ke atas
    scroll(bolongAt + 0.1, 0, 'ujiHead', 0.9, 0.3);
    cam(bolongAt, `${CHAT}:view`, 0.5, 1.78);
    label(bolongAt + 0.05, S.bolong, ['Ada yang bolong'], ['bolong'], 4);
  }

  // ===================================================================== 4 BOLONG: indikator, data BPS, uji
  {
    const indAt = S.bolong;
    const bpsAt = t('bolong', 'ada', 0, -0.15);
    const ujiAt = t('bolong', 'uji', 0, -0.15);
    const to = endOf('bolong');
    // (a) indikator tanpa teori
    // sel indikator setinggi ±350 px: judul di atas, sel di zona 560..1460
    scroll(indAt - 0.25, 0, 'indikator', 0.45, 0.3);
    cam(indAt, A('indikator'), 0.45, 1.92, 'atas');
    mark(indAt + 0.2, bpsAt, 'indikator', BUTTER, 'bg', '?');
    label(indAt + 0.1, bpsAt, ['Teori siapa?'], ['siapa?'], 4, 'atas');
    // (b) "data BPS" tanpa sumber (giliran 3)
    scroll(bpsAt - 0.35, 0, 'bps', 0.5, 0.3);
    cam(bpsAt - 0.05, A('bps'), 0.45, 2.1, 'bawah');
    mark(bpsAt + 0.15, ujiAt, 'bps', PINK);
    label(bpsAt, ujiAt, ['Sumbernya?'], ['sumbernya?'], 2, 'bawah');
    // (c) uji asumsi klasik: dua butir + slot kosong
    scroll(ujiAt - 0.35, 0, 'uji', 0.5, 0.25);
    cam(ujiAt - 0.05, A('uji'), 0.45, 2.0, 'bawah');
    mark(ujiAt + 0.15, to - 0.5, 'uji', BUTTER, 'bg', '?');
    label(ujiAt, to - 0.5, ['Nggak lengkap'], ['lengkap'], 4, 'bawah');
  }

  // ===================================================================== 5 BRIEF: chat baru, empat bagian
  {
    // chat baru sudah dibuka di ujung adegan sebelumnya, supaya brief tampil saat "tujuan" diucapkan
    const clickAt = endOf('bolong') - 0.55;
    full(clickAt - 0.55, 0.4);
    // ke ikon pena (chat baru): naik di luar layar, lalu mendatar
    const NEW_Y = WIN_RECT.y + CHROME_H + 29;
    s.at(clickAt - 0.7).cur(pt(PARK_X, NEW_Y), 0.25);
    s.at(clickAt - 0.35).cur(`${CHAT}:newchat`, 0.35).click(0);
    s.at(clickAt).ev('chat.new', {app: CHAT, th: 1}, 0.01);
    s.at(clickAt + 0.12).cur(pt(PARK_X, NEW_Y), 0.3);
    s.at(clickAt + 0.45).cur(pt(PARK_X, IN_Y), 0.25);
    s.at(clickAt + 0.72).cur(pt(IN_X, IN_Y), 0.3).click(0);
    s.at(clickAt + 1.15).cur(pt(PARK_X, IN_Y), 0.3);
    s.at(clickAt + 1.5).cur(pt(PARK_X, PARK_Y), 0.25);
    const sent = ask(clickAt + 1.05, 1, 0, 1.2);
    label(Math.max(clickAt + 0.5, S.brief), t('brief', 'tujuan', 0, -0.1), ['Brief empat bagian'], ['empat'], 0);
    // gelembung brief hampir setinggi area pesan: digulir sedikit supaya baris bawahnya tidak jatuh ke pita subtitle
    scroll(Math.max(sent + 0.05, t('brief', 'bahan', 0, -0.5)), 1, 'bahan', 0.4, 0.25);
    const parts: [string, string, string, number][] = [
      ['tujuan', 'tujuan', 'Tujuan', 0],
      ['konteks', 'konteks', 'Konteks', 1],
      ['bahan', 'bahan', 'Bahan', 2],
      ['bentuk', 'bentuk', 'Bentuk hasil', 3],
    ];
    const tint = [AI_TINT.lav, AI_TINT.mint, AI_TINT.peach, AI_TINT.sky];
    const ends = endOf('dua');
    parts.forEach(([a, kata, word, i], j) => {
      const at = Math.max(sent + 0.1, t('brief', kata, 0, -0.1));
      const next = j < 3 ? Math.max(sent + 0.1, t('brief', parts[j + 1][1], 0, -0.1)) : S.dua;
      // Tujuan & Konteks di bagian atas gelembung -> judul di bawah; Bahan & Bentuk hasil (sesudah digulir) -> judul di atas
      const pos: TitlePos = i < 2 ? 'bawah' : 'atas';
      mark(at, ends, a, tint[i]);
      cam(at - 0.15, A(a), 0.4, 1.92, pos);
      label(at, next, [word], [word.split(' ')[0].toLowerCase()], i === 3 ? 4 : i, pos);
    });
  }

  // ===================================================================== 6 DUA KALIMAT
  {
    const janganAt = t('dua', 'jangan', 0, -0.1);
    const kalauAt = t('dua', 'kalau', 0, -0.1);
    cam(S.dua, A('jangan'), 0.45, 2.05, 'atas');
    label(S.dua + 0.05, endOf('dua'), ['Dua kalimat penting'], ['penting'], 2);
    mark(janganAt, endOf('dua') + 0.2, 'jangan', '#e5486b', 'under');
    cam(kalauAt - 0.1, A('kalau'), 0.45, 2.05, 'atas');
    mark(kalauAt, endOf('dua') + 0.2, 'kalau', '#e5486b', 'under');
  }

  // ===================================================================== 7 HASIL: [perlu sumber], bantahan tetap ditolak
  {
    full(S.hasil - 0.1, 0.4);
    scroll(S.hasil, 1, 'm:0', 0.45, 0.02);
    reply(S.hasil + 0.1, 1, 0, 1.4);
    const ditandaiAt = t('hasil', 'ditandai', 0, -0.2);
    scroll(ditandaiAt - 0.4, 1, 'sumber0', 0.45, 0.2);
    cam(ditandaiAt - 0.05, `${A('sumber0')}+${A('sumber2')}`, 0.45, 2.0, 'bawah');
    // [perlu sumber] = kode sebaris berlatar abu: sorotan berupa bingkai hijau (latar sorotan akan tertutup)
    mark(ditandaiAt + 0.05, ditandaiAt + 2.6, 'sumber0', '#2fae62', 'ring');
    mark(ditandaiAt + 0.35, ditandaiAt + 2.6, 'sumber1', '#2fae62', 'ring');
    mark(ditandaiAt + 0.65, ditandaiAt + 2.6, 'sumber2', '#2fae62', 'ring');
    label(S.hasil + 0.1, t('hasil', 'aku', 0, -0.1), ['Ditandai, bukan dikarang'], ['ditandai,'], 3, 'bawah', 76);
    // dua bantahan yang sama, dipercepat
    const b1 = t('hasil', 'aku', 0, -0.4);
    full(b1 - 0.5, 0.4);
    const s1 = ask(b1, 1, 1, 0.8);
    scroll(s1 - 0.05, 1, 'u:1', 0.35, 0.04);
    const r1 = reply(s1 + 0.1, 1, 1, 0.7);
    clickInput(b1 - 0.05, r1 + 0.05);
    const s2 = ask(r1 + 0.1, 1, 2, 0.8);
    scroll(s2 - 0.05, 1, 'u:2', 0.35, 0.04);
    const r2 = reply(s2 + 0.1, 1, 2, 0.8);
    label(b1, t('hasil', 'salah', 0, -0.1), ['Dibantah dua kali'], ['dua'], 2, 'bawah');
    // jawaban giliran 2 dan 3 berjarak ±1000 px: disorot berurutan ("salah", lalu "nggak boleh")
    const salahAt = Math.max(r2 + 0.1, t('hasil', 'salah', 0, -0.15));
    const bolehAt = Math.max(salahAt + 0.8, t('hasil', 'boleh', 0, -0.25));
    scroll(salahAt - 0.35, 1, 'salah', 0.4, 0.25);
    cam(salahAt - 0.1, A('salah'), 0.45, 1.92, 'bawah');
    mark(salahAt, endOf('hasil'), 'salah', GREEN);
    label(salahAt, bolehAt, ['Tetap: salah'], ['salah'], 3, 'bawah');
    scroll(bolehAt - 0.3, 1, 'tetap', 0.4, 0.25);
    cam(bolehAt - 0.1, A('tetap'), 0.4, 1.92, 'bawah');
    mark(bolehAt + 0.05, endOf('hasil'), 'tetap', GREEN);
    s.at(bolehAt + 0.4).sfx('ding', 0.35);
    label(bolehAt, endOf('hasil'), ['Nggak boleh'], ['boleh'], 3, 'bawah');
  }

  // ===================================================================== 8 JUJUR: tetap cek ke dospem
  {
    const to = endOf('jujur');
    // blok "3 Hal" setinggi ±440 px: digulir ke atas area pesan, judul di bawah (zona data 120..1130)
    scroll(S.jujur - 0.3, 1, 'hal3', 0.5, 0.02);
    cam(S.jujur, `${A('hal3')}+${A('q3')}`, 0.5, 1.95, 'bawah');
    const nyiapinAt = t('jujur', 'nyiapin', 0, -0.1);
    mark(S.jujur + 0.2, to, 'hal3', BUTTER, 'under');
    ['q1', 'q2', 'q3'].forEach((q, i) => mark(nyiapinAt + i * 0.45, to, q, BUTTER));
    label(S.jujur, to, ['Tetap cek ke dospem'], ['dospem'], 1, 'bawah', 80);
  }

  // ===================================================================== 9 CTA: templat + Next
  {
    const followAt = t('cta', 'follow', 0, -0.1);
    const nextAt = t('cta', 'next', 0, -0.1);
    s.at(S.cta - 0.05).ev('aidim', {}, TOTAL - S.cta + 0.05);
    full(S.cta - 0.05, 0.5);
    const a0 = S.cta + 0.15;
    s.at(S.cta).ev('halubrief', {top: 540, at: [0, 1, 2, 3].map((i) => F(a0 + i * 0.22)).concat(F(a0 + 1.2)), nextAt: F(nextAt)}, TOTAL - S.cta);
    label(S.cta + 0.05, followAt, ['Simpan templatnya'], ['templatnya'], 1, 'atas', 84);
    label(followAt, TOTAL, ['Follow, ya!'], ['follow,'], 3, 'atas', 96);
  }

  // ===================================================================== subtitle per kata
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), []), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'halu',
    name: 'AI0-1 Nanya skripsi ke AI, dibantah dikit langsung ganti jawaban',
    clock: 'Sen 21.47',
    locale: 'id',
    apps,
    windows,
    tail: HOLD - 0.2,
    formats: ['9x16'],
    hideDock: true,
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/halu/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const halu = buildHalu();

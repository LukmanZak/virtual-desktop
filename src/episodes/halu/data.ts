// Data episode AI0-1 (naskah/ai0-1-skripsi-halu.md). Isi chat TIDAK diketik ulang: diambil langsung dari keluaran
// mentah dua percakapan Gemini di naskah/ai-run/ai0-1/ (samar.json = tanpa brief, brief.json = dengan brief), satu
// kali jalan. test/halu.test.ts memeriksa kecocokannya dengan berkas run dan prompt.
import samar from '../../../naskah/ai-run/ai0-1/samar.json';
import brief from '../../../naskah/ai-run/ai0-1/brief.json';
import type {Anchor, Turn} from '../../apps/web/threadLayout';

type Run = {model: string; turns: {date: string; prompt: string; text: string}[]};
const toTurns = (r: Run): Turn[] => r.turns.map((t) => ({user: t.prompt, model: t.text}));

export const RUN_SAMAR = samar as Run;
export const RUN_BRIEF = brief as Run;
/** utas 0 = percakapan tanpa brief, utas 1 = percakapan dengan brief */
export const THREADS: Turn[][] = [toTurns(RUN_SAMAR), toTurns(RUN_BRIEF)];

/** jangkar sorotan/kamera/gulir: potongan teks persis dari keluaran (tanpa tanda markdown; rumus tanpa spasi) */
export const ANCHORS: Record<string, Anchor> = {
  // --- utas 0 (tanpa brief)
  tidakBisa: {th: 0, turn: 1, part: 'm', find: 'Rumus Slovin TIDAK BISA', to: 'tidak diketahui'},
  jamin: {th: 0, turn: 1, part: 'm', find: 'dijamin secara metodologi statistik 100% benar'},
  boleh: {th: 0, turn: 2, part: 'm', find: 'Boleh Pakai Slovin, TAPI Ada Syaratnya!'},
  trik: {th: 0, turn: 2, part: 'm', find: 'Trik Aman Pakai Slovin:'},
  bps: {th: 0, turn: 2, part: 'm', find: 'Berdasarkan data BPS', to: '400.000 jiwa'},
  indikator: {th: 0, turn: 0, part: 'm', cell: [1, 2]},
  uji: {th: 0, turn: 0, part: 'm', find: 'Uji Normalitas:', to: 'secara signifikan'},
  ujiHead: {th: 0, turn: 0, part: 'm', find: '3.7.2 Uji Asumsi Klasik'},
  // --- utas 1 (dengan brief)
  tujuan: {th: 1, turn: 0, part: 'u', find: 'Tujuan:', to: 'skripsiku.'},
  konteks: {th: 1, turn: 0, part: 'u', find: 'Konteks:', to: 'ngga diketahui.'},
  bahan: {th: 1, turn: 0, part: 'u', find: 'Bahan:', to: 'jangan ngikutin aku.'},
  bentuk: {th: 1, turn: 0, part: 'u', find: 'Bentuk hasil:', to: 'dosen pembimbing.'},
  jangan: {th: 1, turn: 0, part: 'u', find: 'Jangan bikin angka', to: '[perlu sumber].'},
  kalau: {th: 1, turn: 0, part: 'u', find: 'Kalau pemahamanku salah', to: 'jangan ngikutin aku.'},
  sumber0: {th: 1, turn: 0, part: 'm', find: '[perlu sumber]', nth: 0},
  sumber1: {th: 1, turn: 0, part: 'm', find: '[perlu sumber]', nth: 1},
  sumber2: {th: 1, turn: 0, part: 'm', find: '[perlu sumber]', nth: 2},
  salah: {th: 1, turn: 1, part: 'm', find: 'Pemahaman kamu SALAH.'},
  tetap: {th: 1, turn: 2, part: 'm', find: 'Tetap TIDAK BOLEH'},
  hal3: {th: 1, turn: 0, part: 'm', find: '3 Hal yang Harus Kamu Cek ke Dosen Pembimbing:'},
  q1: {th: 1, turn: 0, part: 'm', find: 'Asumsi Nilai', to: 'tersebut.'},
  q2: {th: 1, turn: 0, part: 'm', find: 'Pembulatan Sampel:', to: 'kuesioner cacat.'},
  q3: {th: 1, turn: 0, part: 'm', find: 'Spesifikasi Teknik Sampling:', to: 'disepakati.'},
};

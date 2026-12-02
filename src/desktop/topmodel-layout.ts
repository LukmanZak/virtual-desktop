// Geometri papan "Top 10 model AI" (episode Topmodel), portrait 1080×1920. Satu sumber untuk gambar, animasi, dan uji.
import type {Rect} from '../core/types';

export const TM = {
  /** jendela Chrome tiruan (benchlm.ai) */
  win: {x: 40, y: 440, w: 1000, h: 1010} as Rect,
  bar: 62,
  /** kartu besar saat nama + ikon disebut (di tengah, di bawah judul atas) */
  big: {x: 140, y: 620, w: 800, h: 560} as Rect,
  bigChamp: {x: 100, y: 590, w: 880, h: 640} as Rect,
};

/** kotak baris peringkat `rank` (1..10): nomor 1 lebih tinggi */
export const rowRect = (rank: number): Rect =>
  rank === 1 ? {x: 62, y: 516, w: 956, h: 128} : {x: 62, y: 654 + (rank - 2) * 84, w: 956, h: 78};

export type Vendor = 'oa' | 'gg' | 'an';
export const VENDOR: Record<Vendor, {label: string; icon: string; full: boolean; from: string; to: string}> = {
  oa: {label: 'OpenAI', icon: 'logos/ai/openai.png', full: true, from: '#ffd3bf', to: '#ffe9dc'},
  gg: {label: 'Google', icon: 'logos/ai/gemini.png', full: false, from: '#ffe9a8', to: '#fff5d4'},
  an: {label: 'Anthropic', icon: 'logos/ai/claude.png', full: true, from: '#cfe6ff', to: '#e8f3ff'},
};

/** data papan (sama dengan naskah/top-10-model-ai.md; sumber BenchLM, 27 Nov 2026) */
export const MODELS: {rank: number; name: string; v: Vendor; score: number}[] = [
  {rank: 10, name: 'Gemini 4 Argon', v: 'gg', score: 79},
  {rank: 9, name: 'GPT-6.1 Terra', v: 'oa', score: 80.8},
  {rank: 8, name: 'GPT-6.1 Sol', v: 'oa', score: 81.1},
  {rank: 7, name: 'Claude Opus 5.5', v: 'an', score: 82.6},
  {rank: 6, name: 'GPT-6.2 Sol', v: 'oa', score: 82.7},
  {rank: 5, name: 'GPT-6 Astra', v: 'oa', score: 83.7},
  {rank: 4, name: 'Gemini 4 Carbon', v: 'gg', score: 88.6},
  {rank: 3, name: 'Gemini 4 Neon', v: 'gg', score: 91.2},
  {rank: 2, name: 'GPT-6.2 Astra', v: 'oa', score: 91.7},
  {rank: 1, name: 'Claude Fable 5.2', v: 'an', score: 93.2},
];

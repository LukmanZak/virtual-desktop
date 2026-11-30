// Geometri dan konstanta episode AI0-0 (pilih alat AI), tanpa React/Lottie supaya bisa dipakai naskah episode dan tes.
// Satu sumber untuk gambar (src/desktop/PilihAlat.tsx), kamera, dan kursor (src/episodes/pilihalat/script.ts).
import type {Rect} from '../core/types';

export const AI_TINT = {lav: '#d9d2fa', mint: '#c8efdc', peach: '#ffd3bf', sky: '#cfe6ff', butter: '#ffe9a8'};
/** ikon berlatar penuh (dipotong membulat); sisanya transparan -> diberi ubin putih */
export const FULL_BLEED = new Set(['chatgpt', 'claude', 'claude-code']);
export const ICON_NAME: Record<string, string> = {chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini', 'claude-code': 'Claude Code', antigravity: 'Antigravity', chrome: 'Chrome'};
/** ikon AI di tooltip Chrome (keputusan user, 30 Nov 2026) */
export const BROWSER_AI = ['chatgpt', 'claude', 'gemini'];
export const AI_GROUPS = [
  {label: 'Chat AI', icons: ['chatgpt', 'claude', 'gemini'], tint: AI_TINT.lav},
  {label: 'Agen kode', icons: ['claude-code', 'antigravity'], tint: AI_TINT.butter},
  {label: 'Browser AI', icons: ['chrome'], tint: AI_TINT.mint},
];

// ===================================================================== Finder "Aplikasi AI" (dunia 1920×1080)
export const FINDER = {x: 700, y: 176, w: 520, bar: 52, top: 22, sec: 160, gap: 22, cell: 150, icon: 88, padX: 28};
/** tinggi jendela: bilah judul + tiga kelompok + jarak */
export const finderH = () => FINDER.bar + FINDER.top + 3 * FINDER.sec + 2 * FINDER.gap + FINDER.top;
export const finderRect = (): Rect => ({x: FINDER.x, y: FINDER.y, w: FINDER.w, h: finderH()});
export const secY = (g: number) => FINDER.y + FINDER.bar + FINDER.top + g * (FINDER.sec + FINDER.gap);
/** ikon ke-i di kelompok g (gambar saja) */
export const finderIcon = (g: number, i: number): Rect => ({x: FINDER.x + FINDER.padX + i * FINDER.cell + (FINDER.cell - FINDER.icon) / 2, y: secY(g) + 34, w: FINDER.icon, h: FINDER.icon});
/** satu baris kelompok: judul + ikon + nama */
export const finderRow = (g: number): Rect => {
  const n = AI_GROUPS[g].icons.length;
  return {x: FINDER.x + FINDER.padX - 6, y: secY(g) - 4, w: n * FINDER.cell + 12, h: FINDER.sec + 4};
};
/** tooltip ikon AI di kanan ikon Chrome (kelompok 2) */
export const finderTip = (n = BROWSER_AI.length): Rect => {
  const ic = finderIcon(2, 0);
  return {x: ic.x + ic.w + 22, y: ic.y - 4, w: 22 + n * 70, h: ic.h + 8};
};
export const rectStr = (r: Rect) => `rect:${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}`;


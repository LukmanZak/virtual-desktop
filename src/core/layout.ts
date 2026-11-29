// Tata letak portrait: judul layar (ttl Label pastel) bisa di ATAS atau di BAWAH, dan kamera memusatkan data yang
// ditunjuk di area kosong di antaranya (bukan di bawah judul atau subtitle). Satu sumber untuk script episode dan
// test/layout.test.ts. Dipakai episode dengan `layoutCheck: true` (mulai L1-3 Xlookup).
import type {Ev, Rect, Runtime} from './types';

export type TitlePos = 'atas' | 'bawah';

/** posisi `top` judul Label pastel (koordinat layar portrait 1080×1920) */
export const TITLE_TOP: Record<TitlePos, number> = {atas: 236, bawah: 1150};

/** tinggi blok judul Label pastel: tiap baris ±135 px (96 px huruf + padding), jarak antarbaris 18 px */
export const titleHeight = (lines: number, size = 96) => lines * (size * 1.05 + 34) + Math.max(0, lines - 1) * 18;

/** pita subtitle portrait (Overlay Subtitle: top 1488, satu baris) */
export const SUB_BAND: Rect = {x: 0, y: 1480, w: 1080, h: 140};

/**
 * Zona layar tempat sasaran kamera dipusatkan, sesuai posisi judul:
 * judul atas (236..±540) -> data di 560..1460; judul bawah (1150..±1440) -> data di 120..1130.
 */
export const ZONE_P: Record<TitlePos, {y: number; h: number}> = {
  atas: {y: 560, h: 900},
  bawah: {y: 120, h: 1010},
};

// ---------- wajah (kejadian `face`, mulai episode Pivot) ----------
/** posisi lingkaran wajah portrait: besar (hook, CTA) di bawah tengah, kecil (rehook) */
export const FACE_P = {
  besar: {x: 540, y: 1130, size: 560},
  kecil: {x: 540, y: 1268, size: 300},
} as const;
/**
 * Zona data saat wajah tampil (judul di ATAS, satu baris 236..±372):
 * wajah besar (850..1410) -> data di 390..830; wajah kecil (1118..1418) -> data di 390..1100.
 */
export const ZONE_FACE = {
  besar: {y: 390, h: 440},
  kecil: {y: 390, h: 710},
} as const;
/** kotak layar lingkaran wajah */
export const faceBox = (e: Ev): Rect => {
  const s: number = e.size ?? 560;
  return {x: e.x - s / 2, y: e.y - s / 2, w: s, h: s};
};

/** kotak layar judul ttl (selebar layar, karena Label pastel hampir selebar layar portrait) */
export const titleBox = (e: Ev): Rect => {
  const lines = (e.lines as string[] | undefined)?.length ?? 1;
  const top = e.top ?? 420;
  return {x: 0, y: top - 8, w: 1080, h: titleHeight(lines, e.size ?? 96) + 16};
};

// ---------- kartu rumus QUERY (kejadian `qcard`, episode Query) ----------
/** geometri kartu rumus multi-baris: baris yang tampil = baris tanpa klausa atau yang klausanya ada di `show` */
export const qcardGeom = (e: Ev) => {
  const size: number = e.size ?? 34;
  const lh = Math.round(size * 1.42);
  const lines = (e.lines as {text: string; clause: string; tag?: string}[]).filter((l) => l.clause === 'open' || l.clause === 'close' || (e.show as string[]).includes(l.clause));
  const pad = Math.round(size * 0.9);
  return {size, lh, pad, lines, top: (e.top as number) ?? 1000, h: lines.length * lh + pad * 2};
};
/** kotak layar kartu rumus (selebar layar) */
export const qcardBox = (e: Ev): Rect => {
  const g = qcardGeom(e);
  return {x: 0, y: g.top, w: 1080, h: g.h};
};

// ---------- meme (kejadian `meme`, episode Query) ----------
/** klip meme landscape (854×428 setelah pita watermark dipangkas) selebar layar portrait, di tengah layar */
export const MEME_BOX: Rect = {x: 0, y: 690, w: 1080, h: 541};
/** kotak meme landscape (1920×1080): 1440×722, tengah */
export const MEME_BOX_L: Rect = {x: 240, y: 179, w: 1440, h: 722};

// ---------- landscape (YouTube, mulai episode Antisalah) ----------
// Teks layar = kartu pastel (cap style 'card') di ATAS atau di BAWAH; subtitle di pita bawah.

/** posisi `top` kartu teks landscape */
export const CARD_TOP_L: Record<TitlePos, number> = {atas: 60, bawah: 770};
/** ukuran huruf kartu teks landscape */
export const CARD_SIZE_L = 52;
/** pita subtitle landscape (Overlay Subtitle: bottom 34, satu baris ±68 px) */
export const SUB_BAND_L: Rect = {x: 0, y: 972, w: 1920, h: 80};
/** zona layar landscape tempat sasaran kamera dipusatkan, sesuai posisi kartu */
export const ZONE_L: Record<TitlePos, {y: number; h: number}> = {
  atas: {y: 250, h: 700},
  bawah: {y: 100, h: 660},
};
/** badge sesi landscape di kiri atas (kejadian `badge`, src/desktop/Illus.tsx) */
export const BADGE_L: Rect = {x: 24, y: 18, w: 360, h: 76};
/** kotak layar kartu teks (cap style 'card'): rata tengah, lebar mengikuti baris terpanjang */
export const cardBox = (e: Ev): Rect => {
  const lines = String(e.text).split('\n');
  const size: number = e.size ?? CARD_SIZE_L;
  const longest = Math.max(...lines.map((l) => l.length));
  const w = Math.min(980, longest * size * 0.56 + 76);
  const h = lines.length * size * 1.12 + 40;
  return {x: (1920 - w) / 2, y: e.top ?? 640, w, h};
};

export type LottieSide ='atas' | 'bawah' | 'kiri' | 'kanan' | 'tengah';

/** Pusat layar animasi Lottie (kejadian `lottie`) pada frame f: menempel di sisi sasaran dunia, ikut kamera. */
export const lottieCenter = (e: Ev, rt: Runtime, f: number): {x: number; y: number} => {
  const size: number = e.size ?? 160;
  const bw: number = e.w ?? size;
  const bh: number = e.h ?? size;
  if (!e.target) return {x: e.x ?? rt.fmt.w / 2, y: e.y ?? rt.fmt.h / 2};
  const r = rt.resolve(e.target, f);
  const c = rt.camAt(f);
  const sx = (x: number) => (x - c.cx) * c.z + rt.fmt.w / 2;
  const sy = (y: number) => (y - c.cy) * c.z + rt.fmt.h / 2;
  const x0 = sx(r.x);
  const x1 = sx(r.x + r.w);
  const y0 = sy(r.y);
  const y1 = sy(r.y + r.h);
  const g = e.gap ?? 6;
  // dx/dy = geser tambahan (px layar), mis. panah yang ujungnya tidak di tengah kotak animasinya
  const dx: number = e.dx ?? 0;
  const dy: number = e.dy ?? 0;
  const p = (() => {
    switch ((e.side ?? 'atas') as LottieSide) {
      case 'bawah': return {x: (x0 + x1) / 2, y: y1 + g + bh / 2};
      case 'kiri': return {x: x0 - g - bw / 2, y: (y0 + y1) / 2};
      case 'kanan': return {x: x1 + g + bw / 2, y: (y0 + y1) / 2};
      case 'tengah': return {x: (x0 + x1) / 2, y: (y0 + y1) / 2};
      default: return {x: (x0 + x1) / 2, y: y0 - g - bh / 2};
    }
  })();
  return {x: p.x + dx, y: p.y + dy};
};

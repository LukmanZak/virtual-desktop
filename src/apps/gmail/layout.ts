import type {Rect} from '../../core/types';
import type {LaporanData} from '../docs/laporan';

export interface GmailRow {
  from: string;
  subject: string;
  snippet: string;
  time: string;
  unread?: boolean;
}

export interface GmailCfg {
  /** nama pemilik kotak masuk (avatar kanan atas) */
  user: string;
  /** email lama di kotak masuk (tanpa email baru dari Apps Script) */
  inbox: GmailRow[];
  /** email baru: isi badan email persis seperti HTML dari kode (judul, tiga baris angka, gambar grafik) */
  mail: {from: string; fromAddr: string; to: string; subject: string; snippet: string; heading: string; lines: [string, string][]; attach: string; size: string};
  /** data laporan: grafik di badan email dan halaman PDF */
  report: LaporanData;
}

export const TOP_H = 64;
export const NAV_W = 256;
export const PANE_X = 256;
export const TABS_H = 48;
export const LIST_Y = TOP_H + TABS_H;
export const ROW_H = 52;
export const NEW_H = 92;
/** lebar irisan kiri baris yang jadi sasaran kamera portrait (pengirim + awal subjek) */
export const SLICE_W = 624;
export const SUBJ_X = 528;
export const CHIP = {x: SUBJ_X, y: LIST_Y + 50, w: 270, h: 32};

export const MAIL = {
  subjectY: 124,
  senderY: 188,
  x: 356,
  numsY: 262,
  numsH: 144,
  imgY: 420,
  imgW: 480,
  imgH: 293,
  attachY: 735,
  attachW: 220,
  attachH: 160,
};
export const PDF_SCALE = 0.92;

export const rowRect = (i: number, hasMail: boolean): Rect => {
  if (!hasMail) return {x: PANE_X, y: LIST_Y + i * ROW_H, w: SLICE_W, h: ROW_H};
  if (i === 0) return {x: PANE_X, y: LIST_Y, w: SLICE_W, h: NEW_H};
  return {x: PANE_X, y: LIST_Y + NEW_H + (i - 1) * ROW_H, w: SLICE_W, h: ROW_H};
};

export const pdfPageRect = (w: number, h: number): Rect => {
  const pw = 600 * PDF_SCALE;
  const ph = 760 * PDF_SCALE;
  return {x: (w - pw) / 2, y: Math.max(66, (h - ph) / 2 + 24), w: pw, h: ph};
};

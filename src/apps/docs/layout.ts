import type {Rect} from '../../core/types';

export interface DocsCfg {
  title: string;
  school: string;
  kelas: string;
  semester: string;
  /** nama mapel untuk baris tabel: [kunci placeholder, label] */
  mapel: [string, string][];
  menus: string[];
  catatan: string;
}

export const PAGE = {w: 600, h: 620, y: 146};

const KV = 26;
const TR = 30;

export const FIELDS: Record<string, Rect> = (() => {
  const f: Record<string, Rect> = {};
  f.Nama = {x: 190, y: 108, w: 330, h: KV};
  f.NIS = {x: 190, y: 134, w: 330, h: KV};
  ['MTK', 'IPA', 'BIND', 'BING', 'IPS'].forEach((k, i) => (f[k] = {x: 404, y: 256 + i * TR, w: 144, h: TR}));
  f['Rata-rata'] = {x: 404, y: 416, w: 144, h: TR};
  f.Peringkat = {x: 404, y: 446, w: 144, h: TR};
  f.Predikat = {x: 404, y: 476, w: 144, h: TR};
  return f;
})();

export const ROWS = {kv: KV, tr: TR, kelasY: 160, semY: 186, tableHdrY: 226, mapelY0: 256, sumY0: 416, noteY: 512, signY: 556};

export const pageRect = (w: number, h = PAGE.h): Rect => ({x: Math.round((w - PAGE.w) / 2), y: PAGE.y, w: PAGE.w, h});

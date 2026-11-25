// Halaman "Laporan Konten Mingguan": template Docs yang diisi Apps Script, lalu menjadi lampiran PDF.
// Satu geometri untuk tampilan (LaporanPage), kamera/kursor (resolve), dan pratinjau PDF di Gmail.
import {inOut, prog} from '../../core/ease';
import type {Ev, Rect} from '../../core/types';

export interface LaporanData {
  minggu: string;
  jangkauan: string;
  interaksi: string;
  tingkat: string;
  /** baris tabel lima teratas: [format, judul, jangkauan, interaksi] (teks tampilan sel) */
  top5: string[][];
  /** (minggu, total jangkauan) delapan minggu untuk grafik tren */
  tren: [number, number][];
}

/** Konfigurasi aplikasi Docs bila isinya halaman laporan (pembeda: kind). */
export interface LaporanDocsCfg {
  kind: 'laporan';
  title: string;
  menus: string[];
  data: LaporanData;
}

export const isLaporanCfg = (cfg: unknown): cfg is LaporanDocsCfg => (cfg as LaporanDocsCfg | undefined)?.kind === 'laporan';

export const LAP = {w: 600, h: 760, x: 52, cw: 496};

export const LAP_ROWS = [
  {key: 'Jangkauan', label: 'Jangkauan', tint: '#e7e0fb', ink: '#5b4bc4'},
  {key: 'Interaksi', label: 'Interaksi', tint: '#d6f2e6', ink: '#2d8a68'},
  {key: 'Tingkat', label: 'Tingkat interaksi', tint: '#ffe3d4', ink: '#c4663f'},
] as const;

const ROW0 = 128;
export const LAP_ROW_H = 46;
export const LAP_ROW_GAP = 8;
export const LAP_VAL_X = 300;

/** Kolom isian placeholder di halaman (koordinat lokal halaman). */
export const lapField = (key: string): Rect | null => {
  if (key === 'Minggu') return {x: LAP.x + 152, y: 76, w: 118, h: 28};
  const i = LAP_ROWS.findIndex((r) => r.key === key);
  if (i < 0) return null;
  return {x: LAP_VAL_X, y: ROW0 + i * (LAP_ROW_H + LAP_ROW_GAP), w: LAP.x + LAP.cw - LAP_VAL_X, h: LAP_ROW_H};
};
export const lapRowsRect = (): Rect => ({x: LAP.x, y: ROW0, w: LAP.cw, h: 3 * LAP_ROW_H + 2 * LAP_ROW_GAP});
export const lapChartRect = (): Rect => ({x: LAP.x, y: 304, w: 440, h: 268});
export const lapTableRect = (): Rect => ({x: LAP.x, y: 592, w: LAP.cw, h: 5 * 30});
export const LAP_COLS = [88, 238, 85, 85];

export interface LaporanViewState {
  /** kunci -> progres isi (0 = masih {{placeholder}}, 1 = sudah nilai) */
  filled: Record<string, number>;
  chart: number;
  table: number;
  marks: string[];
  /** gulir halaman ke atas (px), supaya bagian bawah halaman naik dari zona subtitle */
  scroll: number;
  /** progres pengetikan template: title, sub, row0..row2 (1 = sudah ada; semua 1 kecuali setelah docs.reset {blank: true}) */
  built: Record<string, number>;
}

export const BUILT_KEYS = ['title', 'sub', 'row0', 'row1', 'row2'] as const;
const builtAll = (v: number): Record<string, number> => Object.fromEntries(BUILT_KEYS.map((k) => [k, v]));

/**
 * Keadaan template dari kejadian Docs: docs.fill {keys, d} (replaceText bergiliran), docs.append {what: 'chart'|'table'}
 * (appendImage/appendTable), docs.mark {keys} (sorot placeholder), docs.scroll {to} (gulir halaman), docs.reset (template kembali kosong;
 * {blank: true} = halaman putih tanpa isi template), docs.type {what: title|sub|row0|row1|row2, d} (mengetik bagian template).
 */
export const laporanState = (evs: Ev[], appId: string, f: number): LaporanViewState => {
  const st: LaporanViewState = {filled: {}, chart: 0, table: 0, marks: [], scroll: 0, built: builtAll(1)};
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    if (e.k === 'docs.reset') {
      st.filled = {};
      st.chart = 0;
      st.table = 0;
      st.scroll = 0;
      st.built = builtAll(e.blank ? 0 : 1);
    } else if (e.k === 'docs.type') {
      st.built[e.what] = prog(f, e.t, Math.max(1, e.d));
    } else if (e.k === 'docs.scroll') {
      const from = e.from ?? st.scroll;
      st.scroll = from + (e.to - from) * inOut(prog(f, e.t, Math.max(1, e.d)));
    } else if (e.k === 'docs.fill') {
      const keys = e.keys as string[];
      const per = Math.min(12, Math.max(1, e.d));
      const gap = keys.length > 1 ? Math.max(0, (e.d - per) / (keys.length - 1)) : 0;
      keys.forEach((k, i) => (st.filled[k] = prog(f, e.t + i * gap, per)));
    } else if (e.k === 'docs.append') {
      if (e.what === 'chart') st.chart = prog(f, e.t, Math.max(1, e.d));
      else st.table = prog(f, e.t, Math.max(1, e.d));
    } else if (e.k === 'docs.mark' && f < e.t + e.d) st.marks.push(...(e.keys as string[]));
  }
  return st;
};

export const LAP_FULL: LaporanViewState = {filled: {Minggu: 1, Jangkauan: 1, Interaksi: 1, Tingkat: 1}, chart: 1, table: 1, marks: [], scroll: 0, built: builtAll(1)};

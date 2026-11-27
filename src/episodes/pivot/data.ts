// Data episode L1-4 "Ringkas 5.000 baris" (naskah/l1-4-pivot.md), ditulis satu kali.
// Tabel Penjualan Kopi Senja (fiktif): 1 Des 2025 – 31 Okt 2026 = 335 hari × 3 cabang × 5 produk = 5.025 baris.
// Benang merah panjang rekap: 5.025 baris -> pivot per hari (335 baris) -> per bulan (11 baris) -> satu sel jawaban.
// Syarat jujur (diuji test/pivot.test.ts): sel terendah = Jakarta · Feb 2026 (dengan dan tanpa filter promo), dan
// penurunannya >= 35% dari rata-rata bulanan Jakarta (Februari hanya ±10% lebih pendek). Cerita fiktif di balik angka:
// cabang Jakarta renovasi 9–22 Feb 2026 (tidak diucapkan di video).
import {rng} from '../../core/ease';
import {CABANG, PRODUK} from '../xlookup/data';

export {CABANG, PRODUK};
export const DATA = 'Data';
export const REKAP = 'Rekap';
export const PIVOT = 'Pivot Table 1';
export const TABLE = 'Penjualan';
export const HEAD = ['Tanggal', 'Cabang', 'Kode', 'Nama', 'Harga', 'Jumlah', 'Promo', 'Omzet'];

// ---------- kalender (tanpa Date: 1 Des 2025 = Senin) ----------
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** [tahun, bulan 1-12, jumlah hari] dari Des 2025 sampai Okt 2026 */
const MONTHS: [number, number, number][] = [
  [2025, 12, 31],
  [2026, 1, 31],
  [2026, 2, 28],
  [2026, 3, 31],
  [2026, 4, 30],
  [2026, 5, 31],
  [2026, 6, 30],
  [2026, 7, 31],
  [2026, 8, 31],
  [2026, 9, 30],
  [2026, 10, 31],
];
export interface Day {
  /** teks tanggal seperti di sel Sheets locale Indonesia: 01/12/2025 */
  tgl: string;
  /** label kelompok Year-Month: "Des 2025" */
  bulan: string;
  y: number;
  m: number;
  d: number;
  /** 0 = Senin ... 6 = Minggu */
  dow: number;
}
const pad = (n: number) => String(n).padStart(2, '0');
export const DAYS: Day[] = [];
{
  let dow = 0;
  for (const [y, m, n] of MONTHS)
    for (let d = 1; d <= n; d++) {
      DAYS.push({tgl: `${pad(d)}/${pad(m)}/${y}`, bulan: `${BULAN[m - 1]} ${y}`, y, m, d, dow});
      dow = (dow + 1) % 7;
    }
}
export const MONTH_LABELS = MONTHS.map(([y, m]) => `${BULAN[m - 1]} ${y}`);

// ---------- baris penjualan ----------
export interface Sale {
  day: Day;
  cabang: string;
  kode: string;
  nama: string;
  harga: number;
  jumlah: number;
  promo: boolean;
  omzet: number;
}
/** rata-rata cup per hari per produk (urutan PRODUK) */
const BASE = [40, 36, 24, 18, 16];
/** ukuran cabang: Yogyakarta paling kecil (seperti L1-1) */
const CAB_F: Record<string, number> = {Bandung: 1.0, Jakarta: 1.15, Yogyakarta: 0.82};
/** musim per bulan (Des ramai libur, Jan sedikit turun) */
const SEASON: Record<number, number> = {12: 1.08, 1: 0.95, 2: 0.98, 3: 1.0, 4: 1.0, 5: 1.02, 6: 1.04, 7: 1.06, 8: 1.03, 9: 1.0, 10: 1.02};
/** Jakarta renovasi 9–22 Feb 2026: hanya take-away kecil */
const renovasi = (cab: string, day: Day) => cab === 'Jakarta' && day.y === 2026 && day.m === 2 && day.d >= 9 && day.d <= 22;

export const SALES: Sale[] = [];
{
  const r = rng(20261126);
  for (const day of DAYS)
    for (const cabang of CABANG) {
      const promo = r() < 0.2;
      const weekend = day.dow >= 5 ? 1.25 : 1;
      PRODUK.forEach((p, i) => {
        const noise = 0.85 + 0.3 * r();
        let q = BASE[i] * CAB_F[cabang] * weekend * SEASON[day.m] * (promo ? 1.2 : 1) * noise;
        if (renovasi(cabang, day)) q *= 0.12;
        const jumlah = Math.max(1, Math.round(q));
        SALES.push({day, cabang, kode: p.kode, nama: p.nama, harga: p.harga, jumlah, promo, omzet: p.harga * jumlah});
      });
    }
}
export const LAST_ROW = SALES.length + 1; // 5026 (baris 1 = kepala tabel)
export const TABLE_RANGE = `A1:H${LAST_ROW}`;

/** isi tab Data (Omzet ditulis sebagai angka: kolom rumus tabel Harga × Jumlah, nilainya diuji di test/pivot.test.ts) */
export const dataCells = (): Record<string, string> => {
  const c: Record<string, string> = {};
  'ABCDEFGH'.split('').forEach((col, i) => (c[`${col}1`] = HEAD[i]));
  SALES.forEach((s, i) => {
    const row = i + 2;
    c[`A${row}`] = s.day.tgl;
    c[`B${row}`] = s.cabang;
    c[`C${row}`] = s.kode;
    c[`D${row}`] = s.nama;
    c[`E${row}`] = String(s.harga);
    c[`F${row}`] = String(s.jumlah);
    c[`G${row}`] = s.promo ? 'TRUE' : 'FALSE';
    c[`H${row}`] = String(s.omzet);
  });
  return c;
};

// ---------- pivot ----------
export interface Pivot {
  rows: string[];
  cols: string[];
  /** cells[i][j] = SUM Omzet baris i, kolom j */
  cells: number[][];
  rowTot: number[];
  colTot: number[];
  grand: number;
}
/** Pivot SUM of Omzet: baris = tanggal ('hari') atau Year-Month ('bulan'), kolom = cabang; filter promo opsional. */
export const pivot = (group: 'hari' | 'bulan', tanpaPromo = false): Pivot => {
  const rows = group === 'hari' ? DAYS.map((d) => d.tgl) : MONTH_LABELS;
  const ri = new Map(rows.map((k, i) => [k, i]));
  const cells = rows.map(() => CABANG.map(() => 0));
  for (const s of SALES) {
    if (tanpaPromo && s.promo) continue;
    cells[ri.get(group === 'hari' ? s.day.tgl : s.day.bulan)!][CABANG.indexOf(s.cabang)] += s.omzet;
  }
  const rowTot = cells.map((r) => r.reduce((a, b) => a + b, 0));
  const colTot = CABANG.map((_, j) => cells.reduce((a, r) => a + r[j], 0));
  return {rows, cols: [...CABANG], cells, rowTot, colTot, grand: rowTot.reduce((a, b) => a + b, 0)};
};

/** sel terendah pivot bulanan */
export const lowest = (p: Pivot) => {
  let best = {i: 0, j: 0, v: Infinity};
  p.cells.forEach((r, i) => r.forEach((v, j) => v < best.v && (best = {i, j, v})));
  return {row: p.rows[best.i], col: p.cols[best.j], v: best.v, i: best.i, j: best.j};
};

// Tata letak tab pivot seperti Google Sheets:
//  hanya Rows       : A1 "Tanggal", A2.. nilai baris, lalu "Grand Total"
//  Rows + Columns   : B1 "Cabang"; baris 2 = kepala (A2 "Tanggal", B2.. cabang, kolom terakhir "Grand Total"); isi mulai baris 3
//  + Values         : A1 "SUM of Omzet", angka terisi
export const PV_FIRST = 3;
const COLS = 'BCDE';
export type PvStage = 'baris' | 'kolom' | 'nilai' | 'bulan' | 'filter';
export const pivotCells = (stage: PvStage): Record<string, string> => {
  const c: Record<string, string> = {};
  if (stage === 'baris') {
    const rows = DAYS.map((d) => d.tgl);
    c.A1 = 'Tanggal';
    rows.forEach((k, i) => (c[`A${i + 2}`] = k));
    c[`A${rows.length + 2}`] = 'Grand Total';
    return c;
  }
  const p = pivot(stage === 'kolom' || stage === 'nilai' ? 'hari' : 'bulan', stage === 'filter');
  const withVals = stage !== 'kolom';
  if (withVals) c.A1 = 'SUM of Omzet';
  c.B1 = 'Cabang';
  c.A2 = stage === 'bulan' || stage === 'filter' ? 'Tanggal - Year-Month' : 'Tanggal';
  p.cols.forEach((n, j) => (c[`${COLS[j]}2`] = n));
  c.E2 = 'Grand Total';
  p.rows.forEach((k, i) => {
    const row = PV_FIRST + i;
    c[`A${row}`] = k;
    if (withVals) {
      p.cells[i].forEach((v, j) => (c[`${COLS[j]}${row}`] = String(v)));
      c[`E${row}`] = String(p.rowTot[i]);
    }
  });
  const gt = PV_FIRST + p.rows.length;
  c[`A${gt}`] = 'Grand Total';
  if (withVals) {
    p.colTot.forEach((v, j) => (c[`${COLS[j]}${gt}`] = String(v)));
    c[`E${gt}`] = String(p.grand);
  }
  return c;
};
/** baris Grand Total pivot pada tahap tertentu */
export const pivotGrandRow = (stage: PvStage) => (stage === 'baris' ? DAYS.length + 2 : PV_FIRST + (stage === 'kolom' || stage === 'nilai' ? DAYS.length : MONTH_LABELS.length));

/** sel tab pivot untuk jawaban: Jakarta · Feb 2026 setelah filter */
export const answerRef = () => {
  const lo = lowest(pivot('bulan', true));
  return `${COLS[lo.j]}${PV_FIRST + lo.i}`;
};

// ---------- tab Rekap (cara lama: satu sel satu rumus SUMIFS) ----------
export const rekapCells = (): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Bulan', B1: 'Bandung', C1: 'Jakarta', D1: 'Yogyakarta'};
  MONTH_LABELS.forEach((m, i) => (c[`A${i + 2}`] = m));
  return c;
};
/** rumus yang mulai diketik lalu ditinggal ("keburu bubar"): tidak pernah dimasukkan ke sel, jadi tidak dievaluasi */
export const SUMIFS_DRAFT = '=SUMIFS(Penjualan[Omzet]; Penjualan[Cabang]; B$1; Penjualan[Tanggal]; ">="&$A2';

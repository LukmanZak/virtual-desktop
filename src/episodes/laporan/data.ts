// Data Long 2 "Dari Data ke Laporan" (naskah/long-2-dari-data-ke-laporan.md), ditulis satu kali.
// Satu file Kopi Senja untuk seluruh video: tabel Penjualan (SALES dari episodes/pivot/data.ts). Sabtu 31 Okt 2026 pagi
// data baru sampai 30 Okt (PAGI, 5.010 baris); sore 15 baris 31 Okt ditempel (SORE). Tab:
//  - Data      : tabel Penjualan
//  - Rekap     : cara lama (SUMIFS satu sel satu rumus), berhenti di tengah
//  - Target    : 15 baris target Oktober (episode Warna), Omzet = SUMIFS ke Data, Capaian = D/C
//  - Pivot Table 1 (muncul belakangan): tahap-tahap pivot ditempel (`pivotCells`), angka dari SALES
//  - Laporan   (muncul belakangan): =QUERY(Data!A:H; ...) dihitung mesin QUERY
// Benang merah (diuji test/laporan.test.ts): Jakarta · Feb paling sepi (dengan/tanpa promo, porsi % baris terendah,
// sel paling pucat di color scale); Matcha Latte Jakarta 21.300.000 sama di QUERY dan Target; sore Matcha nyalip
// Americano dan barisnya jadi hijau.
import {CABANG, PRODUK} from '../xlookup/data';
import {DAYS, HEAD, MONTH_LABELS, type Sale} from '../pivot/data';
import {LAST_PAGI, LAST_SORE, PAGI, SALES, SORE, dataCells, soreCells, formula, type QStage} from '../query/data';
import {CORAL, LAST, MINT, ROWS, RULE_HIJAU, RULE_LUPA, RULE_MERAH, TARGET, belum, BERGANTI, capaian, omzet, targetCells} from '../warna/data';

export {CABANG, PRODUK, HEAD, LAST_PAGI, LAST_SORE, PAGI, SALES, SORE, dataCells, soreCells, formula, CORAL, MINT, LAST, ROWS, RULE_HIJAU, RULE_LUPA, RULE_MERAH, TARGET, belum, BERGANTI, capaian, omzet, targetCells};
export type {QStage};
export const DATA = 'Data';
export const REKAP = 'Rekap';
export const PIVOT = 'Pivot Table 1';
export const LAPORAN = 'Laporan';
export const TABLE = 'Penjualan';
/** hari yang sudah ada pagi hari (1 Des 2025 – 30 Okt 2026) */
export const DAYS_PAGI = DAYS.filter((d) => !(d.y === 2026 && d.m === 10 && d.d === 31));
/** aturan conditional formatting yang salah: dolar dua (semua baris ngecek E2) dan rumus menunjuk E1 */
export const RULE_DOBEL = '=$E$2<100%';
export const RULE_E1 = '=$E1<100%';

// ---------------------------------------------------------------- pivot
export interface PvOpts {
  /** baris = tanggal per hari atau Year-Month */
  group: 'hari' | 'bulan';
  tanpaPromo?: boolean;
  /** nilai: SUM rupiah, COUNTA transaksi, atau SUM ditampilkan sebagai % of row total */
  mode?: 'sum' | 'count' | 'pct';
  sore?: boolean;
}
export interface Pivot {
  rows: string[];
  cols: string[];
  cells: number[][];
  rowTot: number[];
  colTot: number[];
  grand: number;
}
export const pivot = (o: PvOpts): Pivot => {
  const src: Sale[] = o.sore ? SALES : PAGI;
  const days = o.sore ? DAYS : DAYS_PAGI;
  const rows = o.group === 'hari' ? days.map((d) => d.tgl) : MONTH_LABELS;
  const ri = new Map(rows.map((k, i) => [k, i]));
  const cells = rows.map(() => CABANG.map(() => 0));
  for (const s of src) {
    if (o.tanpaPromo && s.promo) continue;
    cells[ri.get(o.group === 'hari' ? s.day.tgl : s.day.bulan)!][CABANG.indexOf(s.cabang)] += o.mode === 'count' ? 1 : s.omzet;
  }
  const rowTot = cells.map((r) => r.reduce((a, b) => a + b, 0));
  const colTot = CABANG.map((_, j) => cells.reduce((a, r) => a + r[j], 0));
  return {rows, cols: [...CABANG], cells, rowTot, colTot, grand: rowTot.reduce((a, b) => a + b, 0)};
};
/** sel terendah isi pivot (tanpa Grand Total) */
export const lowest = (p: Pivot) => {
  let best = {i: 0, j: 0, v: Infinity};
  p.cells.forEach((r, i) => r.forEach((v, j) => v < best.v && (best = {i, j, v})));
  return {row: p.rows[best.i], col: p.cols[best.j], v: best.v, i: best.i, j: best.j};
};
/** porsi Jakarta (% of row total) per bulan, tanpa filter */
export const porsiJakarta = () => {
  const p = pivot({group: 'bulan'});
  const j = CABANG.indexOf('Jakarta');
  return p.cells.map((r, i) => r[j] / p.rowTot[i]);
};

// Tata letak tab pivot seperti Google Sheets (lihat episodes/pivot/data.ts):
//  hanya Rows       : A1 "Tanggal", A2.. nilai baris, lalu "Grand Total"
//  Rows + Columns   : B1 "Cabang"; baris 2 = kepala; isi mulai baris 3
//  + Values         : A1 "SUM of Omzet" / "COUNTA of Omzet", angka terisi
//  swap             : Rows = Cabang, Columns = Tanggal - Year-Month (bulan ke samping)
export const PV_FIRST = 3;
const COLS = 'BCDEFGHIJKLMN';
export type PvStage = 'baris' | 'kolom' | 'nilai' | 'count' | 'bulan' | 'pct' | 'filter' | 'swap' | 'sore';
const optsOf = (st: PvStage): PvOpts => {
  switch (st) {
    case 'kolom':
    case 'nilai':
      return {group: 'hari'};
    case 'count':
      return {group: 'hari', mode: 'count'};
    case 'bulan':
      return {group: 'bulan'};
    case 'pct':
      return {group: 'bulan', mode: 'pct'};
    case 'sore':
      return {group: 'bulan', tanpaPromo: true, sore: true};
    default:
      return {group: 'bulan', tanpaPromo: true};
  }
};
export const pivotOf = (st: PvStage) => pivot(optsOf(st));
const num = (v: number) => String(v);

export const pivotCells = (st: PvStage): Record<string, string> => {
  const c: Record<string, string> = {};
  if (st === 'baris') {
    c.A1 = 'Tanggal';
    DAYS_PAGI.forEach((d, i) => (c[`A${i + 2}`] = d.tgl));
    c[`A${DAYS_PAGI.length + 2}`] = 'Grand Total';
    return c;
  }
  const o = optsOf(st);
  const p = pivot(o);
  const vals = st !== 'kolom';
  const head = o.mode === 'count' ? 'COUNTA of Omzet' : 'SUM of Omzet';
  const rowHead = o.group === 'bulan' ? 'Tanggal - Year-Month' : 'Tanggal';
  if (st === 'swap') {
    // cabang ke bawah, bulan ke samping
    c.A1 = head;
    c.B1 = rowHead;
    c.A2 = 'Cabang';
    p.rows.forEach((m, i) => (c[`${COLS[i]}2`] = m));
    const gtc = COLS[p.rows.length];
    c[`${gtc}2`] = 'Grand Total';
    p.cols.forEach((cab, j) => {
      const r = PV_FIRST + j;
      c[`A${r}`] = cab;
      p.rows.forEach((_, i) => (c[`${COLS[i]}${r}`] = num(p.cells[i][j])));
      c[`${gtc}${r}`] = num(p.colTot[j]);
    });
    const gr = PV_FIRST + p.cols.length;
    c[`A${gr}`] = 'Grand Total';
    p.rows.forEach((_, i) => (c[`${COLS[i]}${gr}`] = num(p.rowTot[i])));
    c[`${gtc}${gr}`] = num(p.grand);
    return c;
  }
  if (vals) c.A1 = head;
  c.B1 = 'Cabang';
  c.A2 = rowHead;
  p.cols.forEach((n, j) => (c[`${COLS[j]}2`] = n));
  c.E2 = 'Grand Total';
  const pct = o.mode === 'pct';
  p.rows.forEach((k, i) => {
    const row = PV_FIRST + i;
    c[`A${row}`] = k;
    if (vals) {
      p.cells[i].forEach((v, j) => (c[`${COLS[j]}${row}`] = num(pct ? v / p.rowTot[i] : v)));
      c[`E${row}`] = num(pct ? 1 : p.rowTot[i]);
    }
  });
  const gt = PV_FIRST + p.rows.length;
  c[`A${gt}`] = 'Grand Total';
  if (vals) {
    p.colTot.forEach((v, j) => (c[`${COLS[j]}${gt}`] = num(pct ? v / p.grand : v)));
    c[`E${gt}`] = num(pct ? 1 : p.grand);
  }
  return c;
};
/** baris Grand Total pivot */
export const pivotGrandRow = (st: PvStage) =>
  st === 'baris' ? DAYS_PAGI.length + 2 : st === 'swap' ? PV_FIRST + CABANG.length : PV_FIRST + (['kolom', 'nilai', 'count'].includes(st) ? DAYS_PAGI.length : MONTH_LABELS.length);
/** kolom terakhir (Grand Total) pivot */
export const pivotLastCol = (st: PvStage) => (st === 'swap' ? COLS[MONTH_LABELS.length] : 'E');
/** sel pivot (tahap bulanan) untuk cabang × bulan */
export const pvRef = (cabang: string, bulan: string) => `${COLS[CABANG.indexOf(cabang)]}${PV_FIRST + MONTH_LABELS.indexOf(bulan)}`;
export const JKT_FEB = pvRef('Jakarta', 'Feb 2026');
export const FEB_ROW = PV_FIRST + MONTH_LABELS.indexOf('Feb 2026');
export const OKT_ROW = PV_FIRST + MONTH_LABELS.indexOf('Okt 2026');
/** isi pivot bulanan (tanpa Grand Total) untuk color scale */
export const PV_BODY = `B${PV_FIRST}:D${PV_FIRST + MONTH_LABELS.length - 1}`;

// ---------------------------------------------------------------- Rekap (cara lama)
export const rekapCells = (): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Bulan', B1: 'Bandung', C1: 'Jakarta', D1: 'Yogyakarta'};
  MONTH_LABELS.forEach((m, i) => (c[`A${i + 2}`] = m));
  return c;
};
/** pola teks tanggal bulan itu (tanggal teks dd/mm/yyyy): "*\/12/2025" */
const pola = (bulan: string) => {
  const i = MONTH_LABELS.indexOf(bulan);
  const d = DAYS.find((x) => x.bulan === bulan)!;
  return i >= 0 ? `*/${String(d.m).padStart(2, '0')}/${d.y}` : '';
};
/** rumus SUMIFS satu sel rekap (kolom B..D = cabang, baris 2.. = bulan) */
export const rekapF = (col: string, row: number) => `=SUMIFS(Data!H:H; Data!B:B; ${col}$1; Data!A:A; "${pola(MONTH_LABELS[row - 2])}")`;

// ---------------------------------------------------------------- QUERY (tab Laporan)
/** rumus akhir: cabang diambil dari sel F1 (dropdown) */
export const FORMULA_F1 = formula('label').replace("B = 'Jakarta'", `B = '"&F1&"'`);
/** kilas salah: huruf kecil (hasil kosong) dan klausa tertukar (galat) */
export const FORMULA_KECIL = formula('where').replace("'Jakarta'", "'jakarta'");
export const FORMULA_TUKAR = formula('label').replace(" where B = 'Jakarta' and A >= date '2026-10-01' group by D", " group by D where B = 'Jakarta' and A >= date '2026-10-01'");

/** [nama, omzet] laporan QUERY per tahap (langsung dari SALES, untuk uji dan angka gulir) */
const sumBy = (rows: Sale[]) => {
  const m = new Map<string, number>();
  for (const s of rows) m.set(s.nama, (m.get(s.nama) ?? 0) + s.omzet);
  return m;
};
export const expectedFor = (cabang: string, st: QStage, sore = false): [string, number][] => {
  const rows = sore ? SALES : PAGI;
  if (st === 'select') return [];
  const m = sumBy(st === 'group' ? rows : rows.filter((s) => s.cabang === cabang && s.day.y === 2026 && s.day.m === 10));
  const list = [...m.entries()];
  if (st === 'group' || st === 'where') return list.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return list.sort((a, b) => b[1] - a[1]);
};

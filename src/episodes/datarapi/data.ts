// Data episode L1-1 "Data kamu berantakan bukan karena rumusnya" (naskah/l1-1-data-rapi.md), ditulis satu kali.
// Laporan Q1 Kopi Senja (fiktif): 3 bulan x 3 cabang x 3 produk. Tab `Laporan Q1` = gaya laporan cetak (blok per bulan,
// baris TOTAL, sel kuning = promo); tab `Data` = bentuk rapi (satu baris satu catatan) yang ditempel dari angka yang sama.
import {Calc} from '../../engine/formula';
import {refStr} from '../../engine/a1';
import type {CellStyle} from '../../apps/sheets/layout';

export const BULAN = ['Januari', 'Februari', 'Maret'];
export const CABANG = ['Bandung', 'Jakarta', 'Yogyakarta'];
export const PRODUK = ['Latte', 'Kopi Susu', 'Americano'];

/** JUMLAH[bulan][produk][cabang] = cangkir terjual */
export const JUMLAH = [
  [[120, 180, 90], [95, 160, 70], [60, 85, 40]],
  [[140, 175, 95], [100, 150, 80], [65, 90, 45]],
  [[130, 190, 100], [105, 155, 75], [70, 95, 50]],
];
/** promo[bulan][produk][cabang] = minggu promo (di laporan hanya ditandai warna kuning) */
const PROMO_SET = new Set(['0-0-2', '0-2-0', '1-0-0', '1-1-2', '2-2-1']);
export const isPromo = (b: number, p: number, c: number) => PROMO_SET.has(`${b}-${p}-${c}`);

// ---------- tab Laporan Q1 ----------
/** kolom pertama tiap blok bulan (A, F, K); kolom cabang = +1..+3 */
export const BLOK_COL = [0, 5, 10];
const TINT = ['#e7e0fb', '#d6f2e6', '#ffe3d4'];
export const KUNING = '#ffe066';

export const laporanCells = (): Record<string, string> => {
  const c: Record<string, string> = {A1: 'LAPORAN PENJUALAN Q1 · KOPI SENJA', A9: 'TOTAL Q1', P1: 'kuning = minggu promo'};
  BULAN.forEach((bln, b) => {
    const x = BLOK_COL[b];
    c[refStr(x + 1, 1)] = bln.toUpperCase();
    c[refStr(x, 2)] = 'Produk';
    ['Bdg', 'Jkt', 'Yog'].forEach((n, i) => (c[refStr(x + 1 + i, 2)] = n));
    PRODUK.forEach((nm, p) => {
      c[refStr(x, 3 + p)] = nm;
      CABANG.forEach((_, i) => (c[refStr(x + 1 + i, 3 + p)] = String(JUMLAH[b][p][i])));
    });
    c[refStr(x, 6)] = 'TOTAL';
    for (let i = 1; i <= 3; i++) c[refStr(x + i, 6)] = `=SUM(${refStr(x + i, 3)}:${refStr(x + i, 5)})`;
  });
  c.N9 = '=SUM(B7:D7;G7:I7;L7:N7)';
  return c;
};

export const laporanStyles = (): {range: string; style: CellStyle}[] => {
  const s: {range: string; style: CellStyle}[] = [
    {range: 'A1:N1', style: {bold: true, size: 16, bg: '#f3f0ff'}},
    {range: 'A9:N9', style: {bold: true, bg: '#2f2a45', color: '#fff'}},
    {range: 'P1', style: {italic: true, color: '#8a6d00'}},
  ];
  BULAN.forEach((_, b) => {
    const x = BLOK_COL[b];
    const L = refStr(x, 1).replace(/\d+/, '');
    const R = refStr(x + 3, 1).replace(/\d+/, '');
    const C1 = refStr(x + 1, 1).replace(/\d+/, '');
    s.push(
      {range: `${L}2:${R}2`, style: {bold: true, bg: TINT[b], align: 'center'}},
      {range: `${L}3:${R}3`, style: {bold: true, bg: TINT[b]}},
      {range: `${C1}3:${R}7`, style: {align: 'right'}},
      {range: `${L}7:${R}7`, style: {bold: true, bg: '#f1f3f4'}},
    );
    PRODUK.forEach((__, p) => CABANG.forEach((___, c) => isPromo(b, p, c) && s.push({range: refStr(x + 1 + c, 3 + p), style: {bg: KUNING}})));
  });
  return s;
};

/** Sel kuning di laporan (untuk sorotan kamera/kursor). */
export const promoRefs = (): string[] => {
  const out: string[] = [];
  BULAN.forEach((_, b) => PRODUK.forEach((__, p) => CABANG.forEach((___, c) => isPromo(b, p, c) && out.push(refStr(BLOK_COL[b] + 1 + c, 3 + p)))));
  return out;
};

// ---------- tab Data (bentuk rapi) ----------
/** baris kepala tabel = baris 2 (baris 1 untuk label nama tabel) */
export const HEAD_ROW = 2;
export const ROWS: {bulan: string; cabang: string; produk: string; jumlah: number; promo: boolean}[] = [];
BULAN.forEach((bulan, b) => PRODUK.forEach((produk, p) => CABANG.forEach((cabang, c) => ROWS.push({bulan, cabang, produk, jumlah: JUMLAH[b][p][c], promo: isPromo(b, p, c)}))));
export const LAST_ROW = HEAD_ROW + ROWS.length; // 29
export const TABLE_RANGE = `A${HEAD_ROW}:E${LAST_ROW}`;

/** isi yang ditempel bertahap (A–D, tanpa Promo) */
export const pasteCells = (): Record<string, string> => {
  const c: Record<string, string> = {A2: 'Bulan', B2: 'Cabang', C2: 'Produk', D2: 'Jumlah'};
  ROWS.forEach((r, i) => {
    const row = HEAD_ROW + 1 + i;
    c[`A${row}`] = r.bulan;
    c[`B${row}`] = r.cabang;
    c[`C${row}`] = r.produk;
    c[`D${row}`] = String(r.jumlah);
  });
  return c;
};

export const ANSWER_LABEL = 'Latte · Bandung · tanpa promo';
export const ANSWER_FORMULA = '=SUMIFS(Penjualan[Jumlah];Penjualan[Cabang];"Bandung";Penjualan[Produk];"Latte";Penjualan[Promo];"Tidak")';

/** Jawaban dihitung oleh mesin rumus (bukan diketik manual): dipakai judul layar dan uji. */
export const answerValue = (): number => {
  const data: Record<string, string> = {...pasteCells(), E2: 'Promo'};
  ROWS.forEach((r, i) => (data[`E${HEAD_ROW + 1 + i}`] = r.promo ? 'Ya' : 'Tidak'));
  const calc = new Calc({G3: ANSWER_FORMULA}, {decimalComma: true, sheet: 'Hitung', tables: {Penjualan: {sheet: 'Data', range: TABLE_RANGE}}}, {Data: data});
  return calc.value('G3') as number;
};

/** Hasil SUM kolom Bandung Januari termasuk baris TOTAL (dua kali lipat) dan tanpa TOTAL. */
export const sumDemo = () => {
  const bdg = JUMLAH[0].map((p) => p[0]).reduce((a, b) => a + b, 0);
  return {double: bdg * 2, single: bdg};
};

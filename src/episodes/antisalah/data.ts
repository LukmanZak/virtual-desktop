// Data Long 1 "Bikin Sheet Input Penjualan yang Anti-Salah" (naskah/long-1-sheet-input-anti-salah.md), ditulis satu kali.
// Satu file Kopi Senja (fiktif): tab Laporan (file cantik minggu lalu), Penjualan (tabel input), Daftar (cabang), Menu (harga).
// Benang merah (semua dihitung mesin rumus, lihat test/antisalah.test.ts):
//   bab 1  SUMIFS latte Jakarta minggu lalu (setelah tabel rapi)
//   bab 2  SUMIFS latte Jakarta minggu ini 97 -> 260 -> 300 (isian minggu ini = data Reels L1-2)
//   bab 3  total omzet: benar -> anjlok (HPP tersisip) -> benar -> #N/A (cold brew) -> benar -> + cold brew
//   bab 4  satu baris baru (Matcha Latte Yogyakarta 12 gelas) menaikkan total tepat 360.000
import {Calc, type V} from '../../engine/formula';
import {rng} from '../../core/ease';
import type {CellStyle} from '../../apps/sheets/layout';
import {ROWS as INI_ROWS, TANGGAL as INI_TANGGAL} from '../validasi/data';
import {COLD_BREW, MENU_CB_ROW, MENU_RANGE, PRODUK, menuCells} from '../xlookup/data';

export {COLD_BREW, MENU_CB_ROW, MENU_RANGE, PRODUK, menuCells, INI_ROWS, INI_TANGGAL};

export const LAPORAN = 'Laporan';
export const PJ = 'Penjualan';
export const DAFTAR = 'Daftar';
export const MENU = 'Menu';

export const CABANG = ['Bandung', 'Jakarta', 'Yogyakarta'];
/** warna chip dropdown per cabang (pastel) */
export const CHIP: Record<string, string> = {Bandung: '#e7e0fb', Jakarta: '#ffe3d4', Yogyakarta: '#d6f2e6'};
export const LALU = ['9 Nov', '10 Nov', '11 Nov', '12 Nov', '13 Nov', '14 Nov', '15 Nov'];
const KODE: Record<string, string> = Object.fromEntries([...PRODUK, COLD_BREW].map((p) => [p.nama, p.kode]));
export const kodeOf = (nama: string) => KODE[nama];

// =================== minggu lalu (9–15 Nov): tab Laporan "cantik" ===================
/** jumlah terjual minggu lalu: cabang -> produk -> 7 hari (acak tetap, seed per cabang) */
const BASE: Record<string, number[]> = {Bandung: [34, 30, 18, 15, 12], Jakarta: [48, 41, 26, 22, 17], Yogyakarta: [24, 27, 14, 11, 10]};
export const LALU_QTY: Record<string, number[][]> = {};
CABANG.forEach((c, ci) => {
  const r = rng(91 + ci * 17);
  LALU_QTY[c] = BASE[c].map((b) => LALU.map((_d, di) => Math.round(b * (0.85 + 0.3 * r() + (di >= 5 ? 0.18 : 0)))));
});
/** sel promo minggu lalu (kuning di Laporan): [cabang, produk, hari 0..6] */
export const LALU_PROMO: [string, string, number][] = [
  ['Bandung', 'Latte', 5],
  ['Bandung', 'Latte', 6],
  ['Jakarta', 'Kopi Susu', 4],
  ['Jakarta', 'Matcha Latte', 2],
  ['Yogyakarta', 'Cokelat', 5],
];
const isPromoLalu = (c: string, p: string, d: number) => LALU_PROMO.some(([a, b, x]) => a === c && b === p && x === d);

/** baris awal kotak tiap cabang di Laporan: judul cabang, kepala, 5 produk, TOTAL */
export const BOX_ROW = (ci: number) => 2 + ci * 8; // 2, 10, 18 (Laporan muat 25 baris di layar)
export const boxHead = (ci: number) => BOX_ROW(ci) + 1;
export const boxProd = (ci: number, pi: number) => BOX_ROW(ci) + 2 + pi;
export const boxTotal = (ci: number) => BOX_ROW(ci) + 7; // 9, 17, 25
export const DAY_COLS = ['B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const LAP_TITLE = 'PENJUALAN MINGGUAN · KOPI SENJA';

/** isi tab Laporan. versi 'rumus' = angka produk diganti SUMIFS yang membaca tabel Penjualan (bab 1, adegan b1k). */
export const laporanCells = (versi: 'cantik' | 'rumus' = 'cantik'): Record<string, string> => {
  const c: Record<string, string> = {A1: LAP_TITLE, J1: '9–15 Nov 2026', J3: 'kuning = promo'};
  CABANG.forEach((cab, ci) => {
    c[`A${BOX_ROW(ci)}`] = cab.toUpperCase();
    c[`A${boxHead(ci)}`] = 'Produk';
    DAY_COLS.forEach((col, di) => (c[`${col}${boxHead(ci)}`] = LALU[di]));
    PRODUK.forEach((p, pi) => {
      const row = boxProd(ci, pi);
      c[`A${row}`] = p.nama;
      DAY_COLS.forEach((col, di) => {
        c[`${col}${row}`] = versi === 'cantik' ? String(LALU_QTY[cab][pi][di]) : laporanF(cab, row, col, boxHead(ci));
      });
    });
    const tr = boxTotal(ci);
    c[`A${tr}`] = 'TOTAL';
    DAY_COLS.forEach((col) => (c[`${col}${tr}`] = `=SUM(${col}${boxProd(ci, 0)}:${col}${boxProd(ci, 4)})`));
  });
  return c;
};
export const laporanF = (cab: string, row: number, col: string, headRow: number) =>
  `=SUMIFS(Penjualan[Jumlah];Penjualan[Cabang];"${cab}";Penjualan[Produk];$A${row};Penjualan[Tanggal];${col}$${headRow})`;

/** gaya tab Laporan "cantik": judul gabung, pita cabang, kepala abu, TOTAL tebal, sel promo kuning */
export const YELLOW = '#ffe58f';
export const laporanStyles = () => {
  const st: {range: string; style: CellStyle}[] = [
    {range: 'A1:H1', style: {bg: '#d9d2fa'}},
    {range: 'A1', style: {bold: true, size: 15, align: 'center', merge: 8}},
    {range: 'J1', style: {italic: true, color: '#6b5fb5'}},
    {range: 'J3', style: {bg: YELLOW, italic: true}},
  ];
  const band = ['#e7e0fb', '#ffe3d4', '#d6f2e6'];
  CABANG.forEach((cab, ci) => {
    st.push({range: `A${BOX_ROW(ci)}:H${BOX_ROW(ci)}`, style: {bg: band[ci], bold: true}});
    st.push({range: `A${boxHead(ci)}:H${boxHead(ci)}`, style: {bg: '#f1f3f4', bold: true, color: '#5f6368'}});
    st.push({range: `A${boxTotal(ci)}:H${boxTotal(ci)}`, style: {bold: true, bg: '#fafafa'}});
    PRODUK.forEach((p, pi) =>
      DAY_COLS.forEach((col, di) => {
        if (isPromoLalu(cab, p.nama, di)) st.push({range: `${col}${boxProd(ci, pi)}`, style: {bg: YELLOW}});
      }),
    );
  });
  return st;
};

// =================== tab Penjualan ===================
export interface Baris {
  tanggal: string;
  cabang: string;
  produk: string;
  jumlah: string;
  promo: string;
}

/** minggu lalu, hasil tumpukan kotak Laporan: cabang -> hari -> produk (105 baris) */
export const LALU_ROWS: Baris[] = CABANG.flatMap((cab) =>
  LALU.flatMap((tgl, di) => PRODUK.map((p, pi) => ({tanggal: tgl, cabang: cab, produk: p.nama, jumlah: String(LALU_QTY[cab][pi][di]), promo: isPromoLalu(cab, p.nama, di) ? 'Ya' : 'Tidak'}))),
);
export const LALU_LAST = 1 + LALU_ROWS.length; // 106
export const TABLE_LALU = `A1:E${LALU_LAST}`;

/** kolom jawaban di kanan tabel */
export const ANS_LABEL = 'J1';
export const ANS = 'J2';
export const ANSWER_F = '=SUMIFS(Penjualan[Jumlah];Penjualan[Cabang];"Jakarta";Penjualan[Produk];"Latte")';
export const TOTAL_F = '=SUM(Penjualan[Omzet])';

/** tumpukan minggu lalu (sel yang ditempel bertahap, tanpa kolom Promo) */
export const laluPaste = (): Record<string, string> => {
  const c: Record<string, string> = {};
  LALU_ROWS.forEach((b, i) => {
    const r = i + 2;
    Object.assign(c, {[`A${r}`]: b.tanggal, [`B${r}`]: b.cabang, [`C${r}`]: b.produk, [`D${r}`]: b.jumlah});
  });
  return c;
};
/** kolom Promo minggu lalu */
export const laluPromo = (): Record<string, string> => Object.fromEntries(LALU_ROWS.map((b, i) => [`E${i + 2}`, b.promo]));

// ----- minggu ini (16–22 Nov): 28 baris dari Reels L1-2 (latte Jakarta diketik tidak seragam) -----
export const INI_LAST = 1 + INI_ROWS.length; // 29
export const TABLE_INI = `A1:E${INI_LAST}`;
export const iniRow = (i: number) => i + 2;
/** baris yang tulisan cabangnya salah, "40 cup", dan promo tidak seragam */
export const BAD_CABANG = INI_ROWS.map((r, i) => ({r, row: iniRow(i)})).filter((x) => x.r.ketik !== x.r.cabang);
export const BAD_JUMLAH = INI_ROWS.map((r, i) => ({r, row: iniRow(i)})).filter((x) => x.r.jumlahKetik !== String(x.r.jumlah));
export const BAD_PROMO = INI_ROWS.map((r, i) => ({r, row: iniRow(i)})).filter((x) => /^(iya|y|YA|tdk)$/.test(x.r.promoKetik));
export const JKT_LATTE = INI_ROWS.map((r, i) => ({r, row: iniRow(i)})).filter((x) => x.r.cabang === 'Jakarta' && x.r.produk === 'Latte');

/** isi minggu ini (tata letak bab 2: Tanggal | Cabang | Produk | Jumlah | Promo). fix = isian sudah dibereskan */
export const iniCells = (fix: {cabang?: boolean; jumlah?: boolean; promo?: boolean} = {}): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Tanggal', B1: 'Cabang', C1: 'Produk', D1: 'Jumlah', E1: 'Promo'};
  INI_ROWS.forEach((r, i) => {
    const row = iniRow(i);
    c[`A${row}`] = r.tanggal;
    c[`B${row}`] = fix.cabang ? r.cabang : r.ketik;
    c[`C${row}`] = r.produk;
    c[`D${row}`] = fix.jumlah ? String(r.jumlah) : r.jumlahKetik;
    c[`E${row}`] = fix.promo ? (r.promo ? 'TRUE' : 'FALSE') : r.promoKetik;
  });
  return c;
};

// ----- bab 3: harga -----
/** baris harga latte yang salah ketik (dua puluh tujuh ribu) di tata letak harga manual */
export const TYPO_ROW = JKT_LATTE[3].row;
export const hargaOf = (nama: string) => [...PRODUK, COLD_BREW].find((p) => p.nama === nama)!.harga;

/** tata letak bab 3a (harga diketik manual): Tanggal | Cabang | Produk | Harga | Jumlah | Promo | Omzet */
export const manualCells = (): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Tanggal', B1: 'Cabang', C1: 'Produk', D1: 'Harga', E1: 'Jumlah', F1: 'Promo', G1: 'Omzet'};
  INI_ROWS.forEach((r, i) => {
    const row = iniRow(i);
    Object.assign(c, {
      [`A${row}`]: r.tanggal,
      [`B${row}`]: r.cabang,
      [`C${row}`]: r.produk,
      [`D${row}`]: String(row === TYPO_ROW ? hargaOf(r.produk) - 1000 : hargaOf(r.produk)),
      [`E${row}`]: String(r.jumlah),
      [`F${row}`]: r.promo ? 'TRUE' : 'FALSE',
      [`G${row}`]: `=D${row}*E${row}`,
    });
  });
  return c;
};

export type Mode = 'kosong' | 'vlookup' | 'vlookupHpp' | 'xlookup' | 'bawaan';
export const hargaF = (row: number, mode: Mode) =>
  mode === 'vlookup'
    ? `=VLOOKUP(C${row};Menu!B:C;2;FALSE)`
    : mode === 'vlookupHpp'
      ? `=VLOOKUP(C${row};Menu!B:D;2;FALSE)`
      : mode === 'xlookup'
        ? `=XLOOKUP(C${row};Menu[Kode];Menu[Harga])`
        : `=XLOOKUP(C${row};Menu[Kode];Menu[Harga];0)`;
export const namaF = (row: number, bawaan: boolean) => (bawaan ? `=XLOOKUP(C${row};Menu[Kode];Menu[Nama];"Belum di menu")` : `=XLOOKUP(C${row};Menu[Kode];Menu[Nama])`);
export const omzetF = (row: number) => `=E${row}*F${row}`;

/** baris tambahan bab 3–4 */
export const CB_ROW = INI_LAST + 1; // 30: Cold Brew Bandung
export const CB_JUMLAH = 9;
export const NEW_ROW = CB_ROW + 1; // 31: uji coba admin Yogyakarta
export const NEW = {tanggal: '22 Nov', cabang: 'Yogyakarta', kode: 'MT01', jumlah: 12};

/**
 * Tata letak akhir bab 3: Tanggal | Cabang | Kode | Nama | Harga | Jumlah | Promo | Omzet.
 * harga/nama = rumus kolom; extra = baris cold brew (30) dan baris uji coba (31).
 */
export const kodeCells = (o: {harga: Mode; nama: Mode; cb?: boolean; baru?: boolean}): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Tanggal', B1: 'Cabang', C1: 'Kode', D1: 'Nama', E1: 'Harga', F1: 'Jumlah', G1: 'Promo', H1: 'Omzet'};
  const put = (row: number, tanggal: string, cabang: string, kode: string, jumlah: string, promo: string) => {
    Object.assign(c, {[`A${row}`]: tanggal, [`B${row}`]: cabang, [`C${row}`]: kode, [`F${row}`]: jumlah, [`G${row}`]: promo, [`H${row}`]: omzetF(row)});
    if (o.nama !== 'kosong') c[`D${row}`] = namaF(row, o.nama === 'bawaan');
    if (o.harga !== 'kosong') c[`E${row}`] = hargaF(row, o.harga);
  };
  INI_ROWS.forEach((r, i) => put(iniRow(i), r.tanggal, r.cabang, kodeOf(r.produk), String(r.jumlah), r.promo ? 'TRUE' : 'FALSE'));
  if (o.cb) put(CB_ROW, '22 Nov', 'Bandung', COLD_BREW.kode, String(CB_JUMLAH), 'FALSE');
  if (o.baru) put(NEW_ROW, NEW.tanggal, NEW.cabang, NEW.kode, String(NEW.jumlah), 'FALSE');
  return c;
};

// =================== perhitungan (mesin rumus) ===================
const tablesFor = (range: string, menuRange: string) => ({Penjualan: {sheet: PJ, range}, Menu: {sheet: MENU, range: menuRange}});
export const calcWith = (pj: Record<string, string>, range: string, menu: Record<string, string> = menuCells(false), menuRange = MENU_RANGE.awal): Calc =>
  new Calc(pj, {decimalComma: true, sheet: PJ, tables: tablesFor(range, menuRange)}, {[PJ]: pj, [MENU]: menu, [LAPORAN]: laporanCells()});

/** jawaban SUMIFS latte Jakarta di tiap tahap */
export const answerLalu = (): V => {
  const pj = {...laluPaste(), ...laluPromo(), A1: 'Tanggal', B1: 'Cabang', C1: 'Produk', D1: 'Jumlah', E1: 'Promo', [ANS]: ANSWER_F};
  return calcWith(pj, TABLE_LALU).value(ANS);
};
export const answerIni = (fix: {cabang?: boolean; jumlah?: boolean}): V => calcWith({...iniCells(fix), [ANS]: ANSWER_F}, TABLE_INI).value(ANS);

export type Tahap = 'manual' | 'vlookup' | 'hpp' | 'xlookup' | 'na' | 'bawaan' | 'coldbrew' | 'baru';
/** isi Penjualan, rentang tabel, isi Menu, dan rentang Menu pada akhir tiap tahap bab 3–4 */
export const stage = (t: Tahap): {pj: Record<string, string>; range: string; menu: Record<string, string>; menuRange: string} => {
  if (t === 'manual') return {pj: {...manualCells(), [ANS]: '=SUM(Penjualan[Omzet])'}, range: `A1:G${INI_LAST}`, menu: menuCells(false), menuRange: MENU_RANGE.awal};
  const hpp = t !== 'vlookup';
  const harga: Mode = t === 'vlookup' ? 'vlookup' : t === 'hpp' ? 'vlookupHpp' : t === 'xlookup' || t === 'na' ? 'xlookup' : 'bawaan';
  const nama: Mode = t === 'vlookup' || t === 'hpp' ? 'kosong' : t === 'xlookup' || t === 'na' ? 'xlookup' : 'bawaan';
  const cb = ['na', 'bawaan', 'coldbrew', 'baru'].includes(t);
  const baru = t === 'baru';
  const pj = {...kodeCells({harga, nama, cb, baru}), [ANS]: TOTAL_F};
  return {pj, range: `A1:H${baru ? NEW_ROW : cb ? CB_ROW : INI_LAST}`, menu: menuCells(hpp, t === 'coldbrew' || t === 'baru'), menuRange: hpp ? MENU_RANGE.hpp : MENU_RANGE.awal};
};
export const totalAt = (t: Tahap): V => {
  const s = stage(t);
  return calcWith(s.pj, s.range, s.menu, s.menuRange).value(ANS);
};

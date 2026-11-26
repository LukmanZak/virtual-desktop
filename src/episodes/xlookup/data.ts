// Data episode L1-3 "Berhenti pakai VLOOKUP" (naskah/l1-3-xlookup.md), ditulis satu kali.
// Penjualan Kopi Senja (fiktif) Senin 23 Nov 2026, tiga cabang. Harga diambil dari tab Menu.
// Benang merah sel Omzet hari ini (dihitung mesin rumus): X -> HPP (±0,4X) -> X -> #N/A -> X -> X + cold brew.
import {Calc, type V} from '../../engine/formula';

export const IN = 'Input Harian';
export const MENU = 'Menu';

export interface Produk {
  nama: string;
  kode: string;
  hpp: number;
  harga: number;
}
export const PRODUK: Produk[] = [
  {nama: 'Latte', kode: 'LT01', hpp: 11000, harga: 28000},
  {nama: 'Kopi Susu', kode: 'KS01', hpp: 9500, harga: 25000},
  {nama: 'Americano', kode: 'AM01', hpp: 7000, harga: 22000},
  {nama: 'Matcha Latte', kode: 'MT01', hpp: 12500, harga: 30000},
  {nama: 'Cokelat', kode: 'CK01', hpp: 10000, harga: 26000},
];
/** menu baru Bandung: belum ada di tab Menu sampai adegan jawaban */
export const COLD_BREW: Produk = {nama: 'Cold Brew', kode: 'CB01', hpp: 12000, harga: 32000};

export const CABANG = ['Bandung', 'Jakarta', 'Yogyakarta'];
/** jumlah terjual per cabang, urutan PRODUK */
const JUMLAH: Record<string, number[]> = {
  Bandung: [41, 36, 22, 18, 15],
  Jakarta: [64, 58, 31, 27, 20],
  Yogyakarta: [29, 33, 17, 12, 14],
};
export const CB_JUMLAH = 9;

export interface Row {
  cabang: string;
  p: Produk;
  jumlah: number;
}
export const ROWS: Row[] = CABANG.flatMap((cabang) => PRODUK.map((p, i) => ({cabang, p, jumlah: JUMLAH[cabang][i]})));

// ---------- tab Input Harian: tabel Harian A2:F18 (baris 18 = Cold Brew Bandung, diketik di adegan rehook) ----------
export const HEAD_ROW = 2;
export const rowOf = (i: number) => HEAD_ROW + 1 + i; // 3..17
export const CB_ROW = rowOf(ROWS.length); // 18
export const LAST_ROW = CB_ROW;
export const HARIAN_RANGE = `A${HEAD_ROW}:F${LAST_ROW}`;
export const TOTAL_LABEL = 'D1';
export const TOTAL = 'F1';
export const TOTAL_FORMULA = '=SUM(Harian[Omzet])';

/** Rumus kolom Harga per tahap. `B:C` -> `B:D`: kolom HPP disisipkan di Menu, rentang VLOOKUP ikut melebar (indeks tetap 2). */
export const hargaF = (row: number, mode: 'vlookup' | 'vlookupHpp' | 'xlookup' | 'bawaan') =>
  mode === 'vlookup'
    ? `=VLOOKUP(B${row};Menu!B:C;2;FALSE)`
    : mode === 'vlookupHpp'
      ? `=VLOOKUP(B${row};Menu!B:D;2;FALSE)`
      : mode === 'xlookup'
        ? `=XLOOKUP(B${row};Menu[Kode];Menu[Harga])`
        : `=XLOOKUP(B${row};Menu[Kode];Menu[Harga];0)`;
export const namaF = (row: number, bawaan: boolean) => (bawaan ? `=XLOOKUP(B${row};Menu[Kode];Menu[Nama];"Belum di menu")` : `=XLOOKUP(B${row};Menu[Kode];Menu[Nama])`);
export const omzetF = (row: number) => `=D${row}*E${row}`;

/** isi awal tab Input Harian (VLOOKUP harga, nama diketik manual karena VLOOKUP tidak bisa ambil ke kiri) */
export const inputCells = (): Record<string, string> => {
  const c: Record<string, string> = {A2: 'Cabang', B2: 'Kode', C2: 'Nama', D2: 'Harga', E2: 'Jumlah', F2: 'Omzet'};
  ROWS.forEach((r, i) => {
    const row = rowOf(i);
    c[`A${row}`] = r.cabang;
    c[`B${row}`] = r.p.kode;
    c[`C${row}`] = r.p.nama;
    c[`D${row}`] = hargaF(row, 'vlookup');
    c[`E${row}`] = String(r.jumlah);
    c[`F${row}`] = omzetF(row);
  });
  c[TOTAL_LABEL] = 'Omzet hari ini';
  c[TOTAL] = TOTAL_FORMULA;
  return c;
};

// ---------- tab Menu: tabel Menu (kepala di baris 2; baris 1 untuk catatan) ----------
export const MENU_HEAD = 2;
export const menuRow = (i: number) => MENU_HEAD + 1 + i; // 3..7
export const MENU_CB_ROW = menuRow(PRODUK.length); // 8
/** rentang tabel Menu sebelum/sesudah kolom HPP (baris 8 disiapkan untuk menu baru) */
export const MENU_RANGE = {awal: `A${MENU_HEAD}:C${MENU_CB_ROW}`, hpp: `A${MENU_HEAD}:D${MENU_CB_ROW}`};

export const menuCells = (hpp: boolean, coldBrew = false): Record<string, string> => {
  const c: Record<string, string> = {A2: 'Nama', B2: 'Kode'};
  if (hpp) Object.assign(c, {C2: 'HPP', D2: 'Harga'});
  else c.C2 = 'Harga';
  const list = coldBrew ? [...PRODUK, COLD_BREW] : PRODUK;
  list.forEach((p, i) => {
    const row = menuRow(i);
    c[`A${row}`] = p.nama;
    c[`B${row}`] = p.kode;
    if (hpp) {
      c[`C${row}`] = String(p.hpp);
      c[`D${row}`] = String(p.harga);
    } else c[`C${row}`] = String(p.harga);
  });
  return c;
};

// ---------- tahap cerita (semua dihitung mesin rumus) ----------
export type Tahap = 'awal' | 'hpp' | 'xlookup' | 'na' | 'bawaan' | 'coldbrew';

/** isi kedua tab pada akhir tiap tahap */
export const cellsAt = (tahap: Tahap): {input: Record<string, string>; menu: Record<string, string>; menuRange: string} => {
  const input = inputCells();
  const hpp = tahap !== 'awal';
  const menu = menuCells(hpp, tahap === 'coldbrew');
  const xl = ['xlookup', 'na', 'bawaan', 'coldbrew'].includes(tahap);
  const bawaan = tahap === 'bawaan' || tahap === 'coldbrew';
  const rows = ROWS.map((_r, i) => rowOf(i));
  for (const row of rows) {
    input[`D${row}`] = hargaF(row, !hpp ? 'vlookup' : !xl ? 'vlookupHpp' : bawaan ? 'bawaan' : 'xlookup');
    if (xl) input[`C${row}`] = namaF(row, bawaan);
  }
  if (['na', 'bawaan', 'coldbrew'].includes(tahap)) {
    const row = CB_ROW;
    Object.assign(input, {[`A${row}`]: 'Bandung', [`B${row}`]: COLD_BREW.kode, [`C${row}`]: namaF(row, bawaan), [`D${row}`]: hargaF(row, bawaan ? 'bawaan' : 'xlookup'), [`E${row}`]: String(CB_JUMLAH), [`F${row}`]: omzetF(row)});
  }
  return {input, menu, menuRange: hpp ? MENU_RANGE.hpp : MENU_RANGE.awal};
};

export const calcAt = (tahap: Tahap): Calc => {
  const {input, menu, menuRange} = cellsAt(tahap);
  const tables = {Harian: {sheet: IN, range: HARIAN_RANGE}, Menu: {sheet: MENU, range: menuRange}};
  return new Calc(input, {decimalComma: true, sheet: IN, tables}, {[IN]: input, [MENU]: menu});
};

export const omzetAt = (tahap: Tahap): V => calcAt(tahap).value(TOTAL);
export const STEPS: Record<Tahap, V> = {
  awal: omzetAt('awal'),
  hpp: omzetAt('hpp'),
  xlookup: omzetAt('xlookup'),
  na: omzetAt('na'),
  bawaan: omzetAt('bawaan'),
  coldbrew: omzetAt('coldbrew'),
};

/** baris latte Bandung (sel yang dibongkar di adegan 3) */
export const LATTE_ROW = rowOf(0);

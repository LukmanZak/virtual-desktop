// Data episode L1-2 "Cegah salah ketik sebelum terjadi" (naskah/l1-2-validasi-data.md), ditulis satu kali.
// Penjualan harian Kopi Senja (fiktif) minggu 16–22 Nov 2026, diisi admin tiga cabang di satu sheet bersama.
// Baris latte Jakarta sengaja diketik tidak seragam (jkt, DKI Jakarta, "Jakarta " dengan spasi, "40 cup"),
// jadi SUMIFS yang sama memberi 97 -> 260 -> 300 seiring isian dirapikan. Semua angka dihitung mesin rumus.
import {Calc} from '../../engine/formula';

export const CABANG = ['Bandung', 'Jakarta', 'Yogyakarta'];
/** warna chip dropdown per cabang (pastel) */
export const CHIP: Record<string, string> = {Bandung: '#e7e0fb', Jakarta: '#ffe3d4', Yogyakarta: '#d6f2e6'};
export const TANGGAL = ['16 Nov', '17 Nov', '18 Nov', '19 Nov', '20 Nov', '21 Nov', '22 Nov'];

export interface Row {
  tanggal: string;
  /** tulisan cabang seperti yang diketik admin */
  ketik: string;
  /** cabang resmi */
  cabang: string;
  produk: string;
  /** isi sel Jumlah seperti yang diketik */
  jumlahKetik: string;
  jumlah: number;
  /** isi sel Promo seperti yang diketik */
  promoKetik: string;
  promo: boolean;
}

/** Latte Jakarta per hari: [tulisan cabang, isi jumlah, isi promo] */
const JKT_LATTE: [string, string, string][] = [
  ['Jakarta', '52', 'Tidak'],
  ['jkt', '48', 'iya'],
  ['Jakarta', '45', 'Tidak'],
  ['DKI Jakarta', '41', 'tdk'],
  ['Jakarta ', '38', 'y'],
  ['Jakarta', '40 cup', 'YA'],
  ['Jkt', '36', 'Tidak'],
];
const BDG_LATTE = [34, 31, 36, 29, 38, 44, 41];
const YOG_LATTE = [22, 25, 21, 27, 24, 30, 28];
const JKT_SUSU = [39, 42, 37, 44, 40, 47, 45];
const BDG_PROMO = new Set([5, 6]);
const YOG_PROMO = new Set([4]);
const SUSU_PROMO = new Set([5]);

export const HEAD_ROW = 2;
export const ROWS: Row[] = [];
TANGGAL.forEach((tanggal, d) => {
  const [ketik, jk, pk] = JKT_LATTE[d];
  const promoText = (on: boolean) => (on ? 'Ya' : 'Tidak');
  ROWS.push(
    {tanggal, ketik: 'Bandung', cabang: 'Bandung', produk: 'Latte', jumlahKetik: String(BDG_LATTE[d]), jumlah: BDG_LATTE[d], promoKetik: promoText(BDG_PROMO.has(d)), promo: BDG_PROMO.has(d)},
    {tanggal, ketik, cabang: 'Jakarta', produk: 'Latte', jumlahKetik: jk, jumlah: parseInt(jk, 10), promoKetik: pk, promo: /^(iya|y|ya)$/i.test(pk)},
    {tanggal, ketik: 'Yogyakarta', cabang: 'Yogyakarta', produk: 'Latte', jumlahKetik: String(YOG_LATTE[d]), jumlah: YOG_LATTE[d], promoKetik: promoText(YOG_PROMO.has(d)), promo: YOG_PROMO.has(d)},
    {tanggal, ketik: 'Jakarta', cabang: 'Jakarta', produk: 'Kopi Susu', jumlahKetik: String(JKT_SUSU[d]), jumlah: JKT_SUSU[d], promoKetik: promoText(SUSU_PROMO.has(d)), promo: SUSU_PROMO.has(d)},
  );
});
export const LAST_ROW = HEAD_ROW + ROWS.length; // 30
export const TABLE_RANGE = `A${HEAD_ROW}:E${LAST_ROW}`;
export const rowOf = (i: number) => HEAD_ROW + 1 + i;

/** Baris (nomor sheet) yang tulisan cabangnya salah: jkt, DKI Jakarta, "Jakarta ", Jkt. */
export const BAD_CABANG = ROWS.map((r, i) => ({r, row: rowOf(i)})).filter((x) => x.r.ketik !== x.r.cabang);
/** Baris "40 cup" */
export const BAD_JUMLAH = ROWS.map((r, i) => ({r, row: rowOf(i)})).filter((x) => x.r.jumlahKetik !== String(x.r.jumlah));
/** Baris latte Jakarta (untuk sorotan kursor di adegan tanya) */
export const JKT_LATTE_ROWS = ROWS.map((r, i) => ({r, row: rowOf(i)})).filter((x) => x.r.cabang === 'Jakarta' && x.r.produk === 'Latte');

/** isi awal tab Input Harian (seperti yang diketik admin) */
export const inputCells = (): Record<string, string> => {
  const c: Record<string, string> = {A2: 'Tanggal', B2: 'Cabang', C2: 'Produk', D2: 'Jumlah', E2: 'Promo'};
  ROWS.forEach((r, i) => {
    const row = rowOf(i);
    c[`A${row}`] = r.tanggal;
    c[`B${row}`] = r.ketik;
    c[`C${row}`] = r.produk;
    c[`D${row}`] = r.jumlahKetik;
    c[`E${row}`] = r.promoKetik;
  });
  c.G2 = ANSWER_LABEL;
  c.G3 = ANSWER_FORMULA;
  return c;
};

export const daftarCells = (): Record<string, string> => {
  const c: Record<string, string> = {A1: 'Cabang'};
  CABANG.forEach((n, i) => (c[`A${i + 2}`] = n));
  return c;
};

export const ANSWER_LABEL = 'Latte · Jakarta · minggu ini';
export const ANSWER_FORMULA = '=SUMIFS(Harian[Jumlah];Harian[Cabang];"Jakarta";Harian[Produk];"Latte")';

/** Hasil rumus jawaban (mesin rumus) untuk tiga keadaan isian: awal, setelah dropdown cabang, setelah aturan angka. */
export const answerSteps = (): {awal: number; dropdown: number; angka: number} => {
  const run = (fixCabang: boolean, fixJumlah: boolean): number => {
    const cells = inputCells();
    ROWS.forEach((r, i) => {
      const row = rowOf(i);
      if (fixCabang) cells[`B${row}`] = r.cabang;
      if (fixJumlah) cells[`D${row}`] = String(r.jumlah);
    });
    const calc = new Calc(cells, {decimalComma: true, sheet: 'Input Harian', tables: {Harian: {sheet: 'Input Harian', range: TABLE_RANGE}}}, {'Input Harian': cells});
    return calc.value('G3') as number;
  };
  return {awal: run(false, false), dropdown: run(true, false), angka: run(true, true)};
};

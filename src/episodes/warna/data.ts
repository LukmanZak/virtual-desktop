// Data episode L1-6 "Biar yang penting kelihatan duluan" (naskah/l1-6-format-bersyarat.md), ditulis satu kali.
// File Kopi Senja yang sama dengan L1-4/L1-5: tab Data (SALES, pagi s/d 30 Okt, sore +15 baris 31 Okt) dan tab baru
// Target (A1:E16). Omzet = SUMIFS ke tab Data (dihitung mesin rumus), Capaian = D/C. Syarat jujur diuji
// test/warna.test.ts: pagi 7 tembus/8 belum, sore 8/7, hanya Matcha Latte Jakarta yang berganti, tidak ada 100,0%.
import {CABANG, PRODUK} from '../xlookup/data';
import {DATA, LAST_PAGI, LAST_SORE, PAGI, SALES, dataCells, soreCells} from '../query/data';

export {DATA, LAST_PAGI, LAST_SORE, dataCells, soreCells};
export const TARGET = 'Target';
export const HEAD = ['Cabang', 'Menu', 'Target', 'Omzet', 'Capaian'];

/** target omzet Oktober 2026 per cabang, urutan PRODUK (fiktif, angka bulat) */
const TARGETS: Record<string, number[]> = {
  Bandung: [38_000_000, 32_000_000, 19_000_000, 18_000_000, 15_000_000],
  Jakarta: [45_000_000, 38_000_000, 21_000_000, 22_000_000, 16_000_000],
  Yogyakarta: [30_000_000, 27_000_000, 14_000_000, 16_000_000, 13_000_000],
};

export interface TRow {
  cabang: string;
  menu: string;
  target: number;
  /** baris sheet (2..16) */
  row: number;
}
export const ROWS: TRow[] = CABANG.flatMap((cabang, ci) => PRODUK.map((p, pi) => ({cabang, menu: p.nama, target: TARGETS[cabang][pi], row: 2 + ci * PRODUK.length + pi})));
export const LAST = ROWS.length + 1; // 16
export const RANGE = `A2:E${LAST}`;

/** isi tab Target: kepala + 15 baris; Omzet = SUMIFS bulan Oktober 2026 (tanggal teks dd/mm/yyyy) */
export const targetCells = (): Record<string, string> => {
  const c: Record<string, string> = {};
  'ABCDE'.split('').forEach((col, i) => (c[`${col}1`] = HEAD[i]));
  for (const r of ROWS) {
    c[`A${r.row}`] = r.cabang;
    c[`B${r.row}`] = r.menu;
    c[`C${r.row}`] = String(r.target);
    c[`D${r.row}`] = `=SUMIFS(${DATA}!H:H; ${DATA}!B:B; A${r.row}; ${DATA}!D:D; B${r.row}; ${DATA}!A:A; "*/10/2026")`;
    c[`E${r.row}`] = `=D${r.row}/C${r.row}`;
  }
  return c;
};

// ---------- hasil yang diharapkan (langsung dari SALES, untuk uji dan angka gulir) ----------
const okt = (s: {day: {y: number; m: number}}) => s.day.y === 2026 && s.day.m === 10;
/** omzet Oktober per baris Target; sore = data 31 Okt sudah ditempel */
export const omzet = (r: TRow, sore = false): number =>
  (sore ? SALES : PAGI).filter((s) => okt(s) && s.cabang === r.cabang && s.nama === r.menu).reduce((a, s) => a + s.omzet, 0);
export const capaian = (r: TRow, sore = false) => omzet(r, sore) / r.target;
/** baris yang belum tembus target (capaian < 100%) */
export const belum = (sore = false) => ROWS.filter((r) => capaian(r, sore) < 1);
/** baris yang berganti dari belum ke tembus saat data 31 Okt masuk (harus tepat satu: Matcha Latte Jakarta) */
export const BERGANTI = ROWS.filter((r) => capaian(r) < 1 && capaian(r, true) >= 1);

// ---------- aturan conditional formatting ----------
export const CORAL = '#ffd6cc';
export const MINT = '#cdeedd';
export const RULE_MERAH = '=$E2<100%';
export const RULE_HIJAU = '=$E2>=100%';
export const RULE_LUPA = '=E2<100%';

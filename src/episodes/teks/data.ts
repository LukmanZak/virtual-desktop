// Data episode L1-8 "Rapiin teks hasil copy-paste" (naskah/l1-8-teks-berantakan.md), ditulis sekali dan dipakai video + uji.
// Tab Member: Nama (A, mentah) | HP (B, mentah) | Nama rapi (C) | WA (D) | Chat (E); label bonus di F, angka di G.
// Kolom A dan B = hasil tempel dari grup WA. B4 dan B7 diketik tanpa pemisah, jadi Sheets menyimpannya sebagai ANGKA
// (nol depan hilang, rata kanan). Nomor fiktif berpola 0000. Semua hasil di layar dihitung src/engine/formula.ts.
import {Calc, type Cells} from '../../engine/formula';

export const MEMBER = 'Member';

export interface Row {
  row: number;
  nama: string;
  /** isi sel B persis seperti tersimpan di Sheets (angka tanpa nol depan untuk B4/B7) */
  hp: string;
  /** true = tersimpan sebagai angka */
  angka?: boolean;
}

export const ROWS: Row[] = [
  {row: 2, nama: '  budi SANTOSO ', hp: '0812-0000 1001'},
  {row: 3, nama: 'SITI rahma', hp: '62 813 0000 2002'},
  {row: 4, nama: 'dewi  lestari', hp: '85600003003', angka: true},
  {row: 5, nama: 'andi wijaya', hp: '0857.0000.4004'},
  {row: 6, nama: 'RINA', hp: '(0821) 0000 5005'},
  {row: 7, nama: 'Budi Santoso', hp: '81200001001', angka: true},
  {row: 8, nama: '  agus  ', hp: '0878 0000 6006'},
  {row: 9, nama: 'maya sari PUTRI', hp: '0896-0000-7007'},
];
export const FIRST = 2;
export const LAST = ROWS[ROWS.length - 1].row;
/** dua baris yang nol depannya hilang (jadi angka) */
export const NUM_ROWS = ROWS.filter((r) => r.angka).map((r) => r.row);
/** Budi terdaftar dua kali (baris 2 dan 7) */
export const BUDI = [2, 7];

export const F_NAMA = (r: number) => `=PROPER(TRIM(A${r}))`;
/** langkah 1 (adegan 4): baris angka jadi #VALUE! */
export const F_WA1 = (r: number) => String.raw`=REGEXREPLACE(B${r}; "\D"; "")`;
/** langkah 2 (adegan 5b): &"" mengubah angka jadi teks */
export const F_WA2 = (r: number) => String.raw`=REGEXREPLACE(B${r}&""; "\D"; "")`;
/** langkah antara (adegan 6, tidak pernah disimpan): pembungkus luar baru diketik sebagian */
export const F_WA_MID = (r: number) => String.raw`=REGEXREPLACE(REGEXREPLACE(B${r}&""; "\D"; "")`;
/** langkah 3 (adegan 6): awalan 0 / 62 / kosong diseragamkan jadi 62 */
export const F_WA3 = (r: number) => String.raw`=REGEXREPLACE(REGEXREPLACE(B${r}&""; "\D"; ""); "^(62|0)?"; "62")`;
export const F_CHAT = (r: number) => `=HYPERLINK("https://wa.me/"&D${r}; "Chat")`;
export const F_UNIK_MENTAH = `=COUNTA(UNIQUE(B${FIRST}:B${LAST}))`;
export const F_UNIK_RAPI = `=COUNTA(UNIQUE(D${FIRST}:D${LAST}))`;
/** pesan galat REGEXREPLACE untuk angka (tiruan perkiraan; kata-kata persisnya belum dicek di akun Google) */
export const VALUE_MSG = (n: string) => `Function REGEXREPLACE parameter 1 expects text values. But '${n}' is a number and cannot be coerced to a text.`;

/** isi awal tab Member: kepala + kolom A dan B mentah */
export const memberCells = (): Cells => {
  const c: Cells = {A1: 'Nama', B1: 'HP', C1: 'Nama rapi', D1: 'WA', E1: 'Chat'};
  for (const r of ROWS) {
    c[`A${r.row}`] = r.nama;
    c[`B${r.row}`] = r.hp;
  }
  return c;
};

/** isi tab dengan rumus kolom C, D (langkah wa = 1 | 2 | 3), E, dan sel bonus */
export const filledCells = (wa: 1 | 2 | 3, extra: {chat?: boolean; bonus?: boolean} = {}): Cells => {
  const c = memberCells();
  const F = wa === 1 ? F_WA1 : wa === 2 ? F_WA2 : F_WA3;
  for (const r of ROWS) {
    c[`C${r.row}`] = F_NAMA(r.row);
    c[`D${r.row}`] = F(r.row);
    if (extra.chat) c[`E${r.row}`] = F_CHAT(r.row);
  }
  if (extra.bonus) {
    c.F2 = 'HP mentah';
    c.G2 = F_UNIK_MENTAH;
    c.F3 = 'WA rapi';
    c.G3 = F_UNIK_RAPI;
  }
  return c;
};

export const calcOf = (cells: Cells): Calc => new Calc(cells, {decimalComma: true, sheet: MEMBER}, {[MEMBER]: cells});

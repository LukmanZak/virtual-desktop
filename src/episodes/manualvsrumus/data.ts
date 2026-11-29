// Data Long 3 "Manual vs Rumus" (naskah/long-3-manual-vs-rumus.md), ditulis sekali dan dipakai video + uji.
// Satu file Sheets "Admin Kopi Senja" dengan tab Pesanan (data L1-7 HariKerja), Libur (25 tanggal SKB 2026),
// dan Member (data L1-8 Teks). Rumus di layar dievaluasi src/engine/formula.ts; data lama diimpor ulang, tidak disalin.
import {Calc, parseDmy, type Cells} from '../../engine/formula';
import {BONUS, F_INTL, F_KIRIM, F_SISA, INTL_REF, KAFE, LAST as P_LAST, LIBUR, LIBUR_LAST, LIBUR_RANGE, RUMAH, ROWS as P_ROWS, TODAY, WARUNG, liburCells, liburPaste} from '../harikerja/data';
import {BUDI, F_CHAT, F_NAMA, F_UNIK_MENTAH, F_WA1, F_WA2, F_WA3, F_WA_MID, LAST as M_LAST, NUM_ROWS, ROWS as M_ROWS, VALUE_MSG} from '../teks/data';

export {BONUS, BUDI, F_CHAT, F_INTL, F_KIRIM, F_NAMA, F_SISA, F_UNIK_MENTAH, F_WA1, F_WA2, F_WA3, F_WA_MID, INTL_REF, KAFE, LIBUR, LIBUR_LAST, LIBUR_RANGE, M_LAST, M_ROWS, NUM_ROWS, P_LAST, P_ROWS, RUMAH, TODAY, VALUE_MSG, WARUNG, liburPaste};

export const PESANAN = 'Pesanan';
export const MEMBER = 'Member';

// ------------------------------------------------------------------ Pesanan
/** rumus Kirim/Sisa yang dibungkus IF (bab 3: baris kosong tetap kosong) */
export const F_KIRIM_IF = (r: number) => `=IF($A${r}=""; ""; WORKDAY(B${r}; C${r}; ${LIBUR_RANGE}))`;
export const F_SISA_IF = (r: number) => `=IF($A${r}=""; ""; NETWORKDAYS(TODAY(); D${r}; ${LIBUR_RANGE}))`;
/** rumus tanpa $ (kilasan bab 1): rentang libur ikut bergeser saat ditarik */
export const F_KIRIM_LEPAS = (r: number) => `=WORKDAY(B${r}; C${r}; ${LIBUR}!A${r}:A${r + LIBUR_LAST - 2})`;
/** rumus disiapkan sampai baris ini (kasir menambah baris) */
export const PREP_LAST = 100;
/** rentang yang dikunci */
export const PROT_RANGE = `D2:E${PREP_LAST}`;

/** pesanan sore (cek hasil): diisi kasir cabang lewat file bersama */
export const SORE: {row: number; nama: string; pesan: string; hari: number; kasir: string}[] = [
  {row: 6, nama: 'Kopi Pojok', pesan: '17/12/2026', hari: 3, kasir: 'Kasir Bandung'},
  {row: 7, nama: 'Seduh Kita', pesan: '17/12/2026', hari: 4, kasir: 'Kasir Jakarta'},
  {row: 8, nama: 'Ruang Tamu', pesan: '17/12/2026', hari: 6, kasir: 'Kasir Yogya'},
];

/** tab Pesanan awal (versi manual): kolom Kirim diketik admin dari kalender, Kafe Teras belum diisi */
export const pesananCells = (): Cells => {
  const c: Cells = {A1: 'Pelanggan', B1: 'Tgl pesan', C1: 'Hari kerja', D1: 'Kirim', E1: 'Sisa'};
  for (const r of P_ROWS) {
    c[`A${r.row}`] = r.nama;
    c[`B${r.row}`] = r.pesan;
    c[`C${r.row}`] = String(r.hari);
    if (r !== KAFE) c[`D${r.row}`] = r.admin;
  }
  return c;
};
/** tab Pesanan akhir: rumus IF sampai PREP_LAST, pesanan sore bila `sore` */
export const pesananFinal = (sore = false): Cells => {
  const c = pesananCells();
  for (let r = 2; r <= PREP_LAST; r++) {
    c[`D${r}`] = F_KIRIM_IF(r);
    c[`E${r}`] = F_SISA_IF(r);
  }
  if (sore)
    for (const s of SORE) {
      c[`A${s.row}`] = s.nama;
      c[`B${s.row}`] = s.pesan;
      c[`C${s.row}`] = String(s.hari);
    }
  return c;
};

// ------------------------------------------------------------------ Member
/** member tempelan sore: Siti sudah terdaftar (baris 3), dua orang baru (satu nomornya tersimpan sebagai angka) */
export const MEMBER_SORE: {row: number; nama: string; hp: string}[] = [
  {row: 10, nama: ' sITI rahma', hp: '0813 0000 2002'},
  {row: 11, nama: 'yoga PRATAMA', hp: '0812.0000.8008'},
  {row: 12, nama: 'nur  aini', hp: '85700009009'},
];
export const SITI = [3, 10];
export const M_SORE_LAST = 12;
export const F_UNIK_RAPI_N = (last: number) => `=COUNTA(UNIQUE(D2:D${last}))`;

export const memberCells = (): Cells => {
  const c: Cells = {A1: 'Nama', B1: 'HP', C1: 'Nama rapi', D1: 'WA', E1: 'Chat'};
  for (const r of M_ROWS) {
    c[`A${r.row}`] = r.nama;
    c[`B${r.row}`] = r.hp;
  }
  return c;
};
/** isi tempelan sore (kolom A dan B baris 10–12) */
export const memberSorePaste = (): Cells => {
  const c: Cells = {};
  for (const r of MEMBER_SORE) {
    c[`A${r.row}`] = r.nama;
    c[`B${r.row}`] = r.hp;
  }
  return c;
};
/** tab Member akhir: rumus C/D/E sampai `last`, bonus F/G */
export const memberFinal = (last = M_LAST): Cells => {
  const c = memberCells();
  if (last > M_LAST) Object.assign(c, memberSorePaste());
  for (let r = 2; r <= last; r++) {
    c[`C${r}`] = F_NAMA(r);
    c[`D${r}`] = F_WA3(r);
    c[`E${r}`] = F_CHAT(r);
  }
  c.F2 = 'HP mentah';
  c.G2 = F_UNIK_MENTAH;
  c.F3 = 'WA rapi';
  c.G3 = F_UNIK_RAPI_N(last);
  return c;
};

// ------------------------------------------------------------------ mesin rumus
export const calcOf = (pesanan: Cells, member: Cells = memberCells()): Calc =>
  new Calc(pesanan, {decimalComma: true, sheet: PESANAN, dates: true, today: parseDmy(TODAY)!}, {[PESANAN]: pesanan, [LIBUR]: liburCells(), [MEMBER]: member});
export const calcMember = (member: Cells): Calc => new Calc(member, {decimalComma: true, sheet: MEMBER}, {[MEMBER]: member});

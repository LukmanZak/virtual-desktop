// Data episode L1-7 "Hitung hari kerja tanpa kalender" (naskah/l1-7-hari-kerja.md), ditulis sekali dan dipakai video + uji.
// Tab Pesanan: Pelanggan | Tgl pesan | Hari kerja | Kirim | Sisa. Tab Libur: 25 tanggal merah + cuti bersama 2026
// menurut SKB 3 Menteri (setneg.go.id). Semua tanggal kirim/sisa di layar dihitung mesin rumus (src/engine/formula.ts).
import {Calc, parseDmy, type Cells} from '../../engine/formula';

export const PESANAN = 'Pesanan';
export const LIBUR = 'Libur';
/** "hari ini" dibekukan: Kamis 17/12/2026 */
export const TODAY = '17/12/2026';

export const LIBUR_2026: {tgl: string; ket: string}[] = [
  {tgl: '01/01/2026', ket: 'Tahun Baru'},
  {tgl: '16/01/2026', ket: 'Isra Mikraj'},
  {tgl: '16/02/2026', ket: 'Cuti bersama Imlek'},
  {tgl: '17/02/2026', ket: 'Imlek'},
  {tgl: '18/03/2026', ket: 'Cuti bersama Nyepi'},
  {tgl: '19/03/2026', ket: 'Nyepi'},
  {tgl: '20/03/2026', ket: 'Cuti bersama Idulfitri'},
  {tgl: '21/03/2026', ket: 'Idulfitri'},
  {tgl: '22/03/2026', ket: 'Idulfitri'},
  {tgl: '23/03/2026', ket: 'Cuti bersama Idulfitri'},
  {tgl: '24/03/2026', ket: 'Cuti bersama Idulfitri'},
  {tgl: '03/04/2026', ket: 'Wafat Yesus Kristus'},
  {tgl: '05/04/2026', ket: 'Paskah'},
  {tgl: '01/05/2026', ket: 'Hari Buruh'},
  {tgl: '14/05/2026', ket: 'Kenaikan Yesus Kristus'},
  {tgl: '15/05/2026', ket: 'Cuti bersama Kenaikan'},
  {tgl: '27/05/2026', ket: 'Iduladha'},
  {tgl: '28/05/2026', ket: 'Cuti bersama Iduladha'},
  {tgl: '31/05/2026', ket: 'Waisak'},
  {tgl: '01/06/2026', ket: 'Hari Lahir Pancasila'},
  {tgl: '16/06/2026', ket: 'Tahun Baru Islam'},
  {tgl: '17/08/2026', ket: 'Kemerdekaan RI'},
  {tgl: '25/08/2026', ket: 'Maulid Nabi'},
  {tgl: '24/12/2026', ket: 'Cuti bersama Natal'},
  {tgl: '25/12/2026', ket: 'Natal'},
];
/** baris terakhir tab Libur (kepala di baris 1) */
export const LIBUR_LAST = LIBUR_2026.length + 1;
export const LIBUR_RANGE = `${LIBUR}!$A$2:$A$${LIBUR_LAST}`;

export interface Pesanan {
  row: number;
  nama: string;
  pesan: string;
  hari: number;
  /** tanggal yang diketik admin dari kalender (hari kerja benar, tanggal merah terlupa) */
  admin: string;
}
export const ROWS: Pesanan[] = [
  {row: 2, nama: 'Rumah Seduh', pesan: '10/12/2026', hari: 5, admin: '17/12/2026'},
  {row: 3, nama: 'Kedai Pagi', pesan: '15/12/2026', hari: 6, admin: '23/12/2026'},
  {row: 4, nama: 'Warung Lima', pesan: '16/12/2026', hari: 7, admin: '25/12/2026'},
  {row: 5, nama: 'Kafe Teras', pesan: '17/12/2026', hari: 5, admin: '24/12/2026'},
];
export const LAST = ROWS[ROWS.length - 1].row;
export const KAFE = ROWS.find((r) => r.nama === 'Kafe Teras')!;
export const WARUNG = ROWS.find((r) => r.nama === 'Warung Lima')!;
export const RUMAH = ROWS.find((r) => r.nama === 'Rumah Seduh')!;

export const F_KIRIM = (r: number) => `=WORKDAY(B${r}; C${r}; ${LIBUR_RANGE})`;
export const F_SISA = (r: number) => `=NETWORKDAYS(TODAY(); D${r}; ${LIBUR_RANGE})`;
/** sel contoh di luar tabel (adegan rehook): kantor masuk Sabtu */
export const INTL_REF = 'G2';
export const F_INTL = `=WORKDAY.INTL(B${KAFE.row}; C${KAFE.row}; "0000001"; ${LIBUR_RANGE})`;
/** aturan format bersyarat yang sudah ada sejak awal (pengingat L1-6, tanpa diucapkan): sisa tepat 1 hari kerja */
export const RULE_MEPET = '=$E2=1';
/** versi admin dihitung tanpa daftar libur (untuk uji kejujuran kesalahan admin) */
export const F_ADMIN = (r: number) => `=WORKDAY(B${r}; C${r})`;

/** kartu bonus: rumus + keterangan */
export const BONUS: {f: string; label: string}[] = [
  {f: '=EOMONTH(TODAY(); 0)', label: 'gajian'},
  {f: `=EDATE(B${KAFE.row}; 3)`, label: 'kontrak 3 bulan'},
  {f: '=DATEDIF(DATE(2023; 3; 2); TODAY(); "Y")', label: 'tahun kerja'},
];

export const liburCells = (): Cells => {
  const c: Cells = {A1: 'Tanggal', B1: 'Keterangan'};
  LIBUR_2026.forEach((l, i) => {
    c[`A${i + 2}`] = l.tgl;
    c[`B${i + 2}`] = l.ket;
  });
  return c;
};
/** isi tab Libur tanpa kepala (ditempel di adegan 3) */
export const liburPaste = (): Cells => {
  const c = liburCells();
  delete c.A1;
  delete c.B1;
  return c;
};

/** tab Pesanan di awal video: kolom Kirim berisi tanggal yang diketik admin; baris Kafe Teras belum punya tanggal kirim */
export const pesananCells = (): Cells => {
  const c: Cells = {A1: 'Pelanggan', B1: 'Tgl pesan', C1: 'Hari kerja', D1: 'Kirim', E1: 'Sisa'};
  for (const r of ROWS) {
    c[`A${r.row}`] = r.nama;
    c[`B${r.row}`] = r.pesan;
    c[`C${r.row}`] = String(r.hari);
    if (r !== KAFE) c[`D${r.row}`] = r.admin;
  }
  return c;
};

/** mesin rumus dengan kedua tab (opsi tanggal + TODAY beku), untuk uji dan nilai kartu */
export const calcWith = (pesanan: Cells): Calc => {
  const libur = liburCells();
  return new Calc(pesanan, {decimalComma: true, sheet: PESANAN, dates: true, today: parseDmy(TODAY)!}, {[PESANAN]: pesanan, [LIBUR]: libur});
};

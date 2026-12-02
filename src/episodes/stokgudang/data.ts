// Data Long 4 "Stok gudang otomatis" (naskah/long-4-stok-gudang-otomatis.md). KHUSUS episode ini (atas izin user: data boleh
// diganti): master 56 barang (5 pasang kode kembar) dan ±170 transaksi 1-15 Des 2026 supaya tabel terbaca di layar landscape.
// Cerita gelas cup/tutup cup tetap: 182 -> 162, tutup -64 -> 36, gelas 62. Ditulis SEKALI di sini, dipakai video + uji.
// Semua angka di layar dihitung mesin rumus (src/engine/formula.ts); jangan diketik manual.
import {rng} from '../../core/ease';
import {Calc, type Cells} from '../../engine/formula';

export const T = {master: 'Master', kat: 'Kategori', trans: 'Transaksi', stok: 'Stok', belanja: 'Belanja'} as const;
/** hari ini dibekukan: Selasa 15/12/2026 (hari terakhir data); tanggal 16 Des datang di bagian "cek hasil" */
export const TODAY = '15/12/2026';
export const dmy = (day: number) => `${String(day).padStart(2, '0')}/12/2026`;

// ---------- kategori, lead time (fiksi, label "contoh" di layar) ----------
export interface Kat {
  awalan: string;
  nama: string;
  lead: number;
}
export const KATEGORI: Kat[] = [
  {awalan: 'BJ', nama: 'Biji Kopi', lead: 10},
  {awalan: 'SU', nama: 'Susu & Krimer', lead: 3},
  {awalan: 'SR', nama: 'Sirup & Saus', lead: 7},
  {awalan: 'GL', nama: 'Pemanis', lead: 7},
  {awalan: 'BP', nama: 'Bubuk & Topping', lead: 7},
  {awalan: 'PK', nama: 'Kemasan', lead: 7},
  {awalan: 'AL', nama: 'Alat', lead: 21},
  {awalan: 'KB', nama: 'Kebersihan', lead: 5},
];

interface Item {
  nama: string;
  kat: string;
  satuan: string;
  /** nama barang pemilik kode yang dipakai ulang (baris kembar) */
  kembar?: string;
}
const I = (kat: string, satuan: string, names: string[]): Item[] => names.map((nama) => ({kat, satuan, nama}));
const K = (kat: string, satuan: string, nama: string, kembar: string): Item => ({kat, satuan, nama, kembar});
const URUT: Item[] = [
  ...I('BJ', 'Kg', ['Biji Arabika Gayo', 'Biji Arabika Toraja', 'Biji Robusta Lampung', 'Biji Arabika Flores', 'Biji Liberika Jambi', 'Biji Robusta Temanggung', 'Biji Arabika Kintamani']),
  ...I('SU', 'Karton', ['Susu UHT Full Cream', 'Susu UHT Low Fat', 'Oat Milk', 'Almond Milk']),
  ...I('SU', 'Pak', ['Krimer Nabati', 'Susu Kental Manis']),
  K('SU', 'Karton', 'Oat Milk Barista', 'Oat Milk'),
  ...I('SR', 'Botol', ['Sirup Vanila', 'Sirup Karamel', 'Sirup Hazelnut', 'Sirup Mawar', 'Saus Cokelat', 'Saus Karamel', 'Sirup Gula Aren']),
  ...I('GL', 'Botol', ['Gula Aren Cair', 'Madu Hutan', 'Sirup Gula']),
  ...I('GL', 'Kg', ['Gula Pasir', 'Gula Merah']),
  K('GL', 'Botol', 'Gula Aren Cair 1 L', 'Gula Aren Cair'),
  ...I('BP', 'Pak', ['Matcha Bubuk', 'Cokelat Bubuk', 'Red Velvet Bubuk', 'Taro Bubuk', 'Boba Tapioka', 'Cheese Foam Bubuk']),
  K('BP', 'Pak', 'Matcha Bubuk 500 g', 'Matcha Bubuk'),
  ...I('PK', 'Pak', ['Gelas Cup 12 oz', 'Gelas Cup 16 oz', 'Tutup Cup 16 oz', 'Sedotan Kertas', 'Kantong Kertas', 'Cup Holder', 'Kotak Kue']),
  K('PK', 'Pak', 'Tutup Cup 12 oz', 'Gelas Cup 12 oz'),
  ...I('AL', 'Pcs', ['Filter V60', 'Teko Leher Angsa', 'Timbangan Digital', 'Tamper', 'Gelas Ukur', 'Grinder Manual']),
  K('AL', 'Pak', 'Kertas Filter V60', 'Filter V60'),
  ...I('KB', 'Pak', ['Tisu Dapur', 'Sabun Cuci', 'Spons Cuci', 'Kain Lap', 'Pembersih Mesin Kopi', 'Kantong Sampah', 'Sarung Tangan']),
];

/** nomor terakhir kode unik per kategori (dihitung dari daftar) */
const AKHIR: Record<string, number> = {};
const KODE_ASAL: string[] = [];
{
  const nomor: Record<string, number> = {};
  const nama2kode = new Map<string, string>();
  for (const it of URUT) {
    if (it.kembar) continue;
    nomor[it.kat] = (nomor[it.kat] ?? 0) + 1;
    nama2kode.set(it.nama, `${it.kat}-${String(nomor[it.kat]).padStart(3, '0')}`);
  }
  Object.assign(AKHIR, nomor);
  for (const it of URUT) KODE_ASAL.push(it.kembar ? nama2kode.get(it.kembar)! : nama2kode.get(it.nama)!);
}

// ---------- urutan baris master: hasil gabungan tiga file (diacak, deterministik) ----------
const IDX_GELAS = 5;
const IDX_TUTUP = 42;
const ORDER: number[] = (() => {
  const r = rng(20261201);
  const idx = URUT.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const put = (item: number, pos: number) => {
    const from = idx.indexOf(item);
    [idx[from], idx[pos]] = [idx[pos], idx[from]];
  };
  put(URUT.findIndex((x) => x.nama === 'Gelas Cup 12 oz'), IDX_GELAS);
  put(URUT.findIndex((x) => x.nama === 'Tutup Cup 12 oz'), IDX_TUTUP);
  return idx;
})();
export interface Barang {
  kode: string;
  nama: string;
  kategori: string;
  satuan: string;
}
const katNama = (a: string) => KATEGORI.find((k) => k.awalan === a)!.nama;
/** baris master awal (kode kembar belum dibetulkan) */
export const BARANG: Barang[] = ORDER.map((i) => ({kode: KODE_ASAL[i], nama: URUT[i].nama, kategori: katNama(URUT[i].kat), satuan: URUT[i].satuan}));
export const NM = BARANG.length;
/** baris terakhir tab Master (kepala di baris 1) */
export const LAST_M = NM + 1;
export const ROW_GELAS = 2 + IDX_GELAS;
export const ROW_TUTUP = 2 + IDX_TUTUP;
export const KODE_KEMBAR = 'PK-001';
/** barang baru yang masuk lewat validasi (baris sesudah baris terakhir) */
export const ROW_BARU = LAST_M + 1;
export const BARU: Barang = {kode: 'PK-009', nama: 'Tutup Cup 22 oz', kategori: 'Kemasan', satuan: 'Pak'};
export const KODE_TUTUP_BARU = 'PK-008';

// ---------- rumus master ----------
export const F_CEK = (r: number) => `=COUNTIF($A$2:$A$500; A${r})`;
export const F_KE = (r: number) => `=COUNTIF($A$2:A${r}; A${r})`;
export const F_BARU = (r: number) => `=IF(F${r}=1; A${r}; LEFT(A${r};3)&TEXT(XLOOKUP(LEFT(A${r};2); Kategori!A:A; Kategori!C:C)+COUNTIFS($A$2:A${r}; LEFT(A${r};2)&"*"; $F$2:F${r}; ">1"); "000"))`;
export const F_DUP = `=COUNTIF(E2:E${LAST_M}; ">1")`;
export const F_CARI = '=XLOOKUP(I2; A2:A500; B2:B500; "Tidak ada")';
export const RULE_CF = '=COUNTIF($A$2:$A$500; $A2)>1';
export const RULE_DV = '=AND(COUNTIF($A$2:$A$500; A2)=1; A2=TRIM(A2))';

export const kategoriCells = (lead: boolean): Cells => {
  const c: Cells = {A1: 'Awalan', B1: 'Kategori', C1: 'Nomor terakhir'};
  KATEGORI.forEach((k, i) => {
    c[`A${i + 2}`] = k.awalan;
    c[`B${i + 2}`] = k.nama;
    c[`C${i + 2}`] = String(AKHIR[k.awalan]);
  });
  if (lead) {
    c.D1 = 'Lead time (hari)';
    KATEGORI.forEach((k, i) => (c[`D${i + 2}`] = String(k.lead)));
  }
  return c;
};
/** hanya kolom Lead time (untuk sheet.paste bernama 'lead') */
export const leadPaste = (): Cells => {
  const c: Cells = {D1: 'Lead time (hari)'};
  KATEGORI.forEach((k, i) => (c[`D${i + 2}`] = String(k.lead)));
  return c;
};

export const masterAwal = (): Cells => {
  const c: Cells = {A1: 'Kode', B1: 'Nama', C1: 'Kategori', D1: 'Satuan', E1: 'Cek', I1: 'Cari kode', I3: F_CARI};
  BARANG.forEach((b, i) => {
    const r = i + 2;
    c[`A${r}`] = b.kode;
    c[`B${r}`] = b.nama;
    c[`C${r}`] = b.kategori;
    c[`D${r}`] = b.satuan;
  });
  return c;
};
const KODE_FIX: string[] = (() => {
  const c = masterAwal();
  for (let r = 2; r <= LAST_M; r++) {
    c[`F${r}`] = F_KE(r);
    c[`G${r}`] = F_BARU(r);
  }
  const calc = new Calc(c, {decimalComma: true, sheet: T.master}, {[T.master]: c, [T.kat]: kategoriCells(false)});
  return Array.from({length: NM}, (_, i) => String(calc.value(`G${i + 2}`)));
})();
/** nilai kolom A sesudah perbaikan (Paste special -> Values only) */
export const kodeFix = (): Record<string, string> => Object.fromEntries(KODE_FIX.map((k, i) => [`A${i + 2}`, k]));
/** nilai kolom A awal (mengembalikan keadaan sesudah tur hook) */
export const kodeAwal = (): Record<string, string> => Object.fromEntries(BARANG.map((b, i) => [`A${i + 2}`, b.kode]));
/** master sesudah perbaikan, plus barang baru PK-009 */
export const masterAkhir = (): Cells => {
  const c = masterAwal();
  Object.assign(c, kodeFix());
  c[`A${ROW_BARU}`] = BARU.kode;
  c[`B${ROW_BARU}`] = BARU.nama;
  c[`C${ROW_BARU}`] = BARU.kategori;
  c[`D${ROW_BARU}`] = BARU.satuan;
  return c;
};
export const MASTER_AKHIR: Barang[] = [...BARANG.map((b, i) => ({...b, kode: KODE_FIX[i]})), BARU];
export const NB = MASTER_AKHIR.length;
/** baris terakhir tab Stok (kepala di baris 1) */
export const LAST_B = NB + 1;
export const stokRow = (kode: string) => MASTER_AKHIR.findIndex((b) => b.kode === kode) + 2;

export const GELAS = {kode: KODE_KEMBAR, nama: 'Gelas Cup 12 oz'};
export const TUTUP = {kode: KODE_TUTUP_BARU, nama: 'Tutup Cup 12 oz'};
const kodeOf = (nama: string) => MASTER_AKHIR[MASTER_AKHIR.findIndex((b) => b.nama === nama)].kode;
if (KODE_FIX[ORDER.indexOf(URUT.findIndex((x) => x.nama === 'Tutup Cup 12 oz'))] !== KODE_TUTUP_BARU) throw new Error('kode baru tutup cup bukan PK-008');

// ---------- transaksi ----------
export interface Trx {
  day: number;
  kode: string;
  jenis: 'Masuk' | 'Keluar';
  qty: number;
  ket: string;
}
export const CABANG = ['Cabang Jakarta', 'Cabang Bandung', 'Cabang Yogyakarta'] as const;
const SUPPLIER: Record<string, string> = {BJ: 'PT Sumber Kopi Nusantara', SU: 'CV Susu Segar Lembang', SR: 'CV Sirup Rasa', GL: 'UD Gula Aren Banten', BP: 'CV Bubuk Prima', PK: 'CV Kemas Jaya', AL: 'PT Alat Seduh Prima', KB: 'CV Bersih Selalu'};
/** surat jalan yang tercatat dengan kode lama (satu-satunya baris salah) */
export const SALAH: Trx = {day: 3, kode: KODE_KEMBAR, jenis: 'Masuk', qty: 100, ket: 'SJ CV Kemas Jaya: tutup cup 12 oz'};
export const BANDUNG: Trx = {day: 15, kode: KODE_KEMBAR, jenis: 'Keluar', qty: 20, ket: 'Cabang Bandung'};
export const SORE: Trx[] = [
  {day: 16, kode: KODE_KEMBAR, jenis: 'Masuk', qty: 200, ket: 'SJ CV Kemas Jaya: gelas cup 12 oz'},
  {day: 16, kode: KODE_TUTUP_BARU, jenis: 'Masuk', qty: 150, ket: 'SJ CV Kemas Jaya: tutup cup 12 oz'},
];

const r = rng(20261215);
const pick = <X,>(xs: readonly X[]) => xs[Math.floor(r() * xs.length)];
const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
/** barang dengan angka persis (naskah): [opname, keluar per hari...] */
const KHUSUS: Record<string, {opname: number; keluar: [number, number][]}> = {
  'Gelas Cup 12 oz': {opname: 140, keluar: [[1, 12], [2, 10], [2, 8], [3, 14], [4, 10], [5, 12], [6, 10], [7, 12], [8, 10], [9, 14], [10, 10], [11, 12], [12, 8], [13, 10], [14, 6]]},
  'Tutup Cup 12 oz': {opname: 60, keluar: [[1, 10], [2, 12], [3, 8], [4, 10], [5, 8], [6, 10], [7, 8], [8, 10], [9, 8], [10, 10], [11, 6], [12, 8], [13, 6], [14, 10]]},
  // kelihatan masih banyak, tapi lead time panjang: tetap Beli Lagi
  'Biji Arabika Gayo': {opname: 60, keluar: [[4, 8], [7, 10], [10, 12], [13, 10]]},
  'Kertas Filter V60': {opname: 100, keluar: [[3, 15], [6, 15], [9, 15], [12, 15]]},
  'Sirup Vanila': {opname: 40, keluar: [[2, 6], [5, 8], [8, 6], [11, 5], [14, 5]]},
  'Tisu Dapur': {opname: 30, keluar: [[2, 4], [4, 4], [6, 4], [9, 4], [11, 4], [13, 4]]},
  'Susu UHT Full Cream': {opname: 48, keluar: [[2, 6], [4, 6], [6, 6], [8, 6], [10, 6], [12, 6]]},
};
const build = (): Trx[] => {
  const opname: Trx[] = [];
  const lain: Trx[] = [];
  for (const b of MASTER_AKHIR.slice(0, NM)) {
    const kh = KHUSUS[b.nama];
    const q = kh ? kh.opname : int(4, 40) * 5;
    opname.push({day: 1, kode: b.kode, jenis: 'Masuk', qty: q, ket: 'Opname 1 Des'});
    if (kh) {
      for (const [day, qty] of kh.keluar) lain.push({day, kode: b.kode, jenis: 'Keluar', qty, ket: pick(CABANG)});
      continue;
    }
    // barang lain: pemakaian ringan (maks ±35% opname) supaya statusnya Aman
    let sisaPakai = Math.floor(q * 0.35);
    const n = r() < 0.45 ? int(1, 3) : 0;
    for (let i = 0; i < n && sisaPakai >= 2; i++) {
      const qty = Math.min(sisaPakai, int(1, Math.max(2, Math.floor(q / 12))));
      sisaPakai -= qty;
      lain.push({day: int(2, 15), kode: b.kode, jenis: 'Keluar', qty, ket: pick(CABANG)});
    }
    if (r() < 0.22 && !/tutup/i.test(b.nama)) lain.push({day: int(3, 14), kode: b.kode, jenis: 'Masuk', qty: 5 * int(3, 10), ket: `SJ ${SUPPLIER[b.kode.slice(0, 2)]}: ${b.nama.toLowerCase()}`});
  }
  // barang baru PK-009 (ditambah di bab 1) sudah punya stok awal, jadi statusnya Aman, bukan Beli Lagi
  opname.push({day: 1, kode: BARU.kode, jenis: 'Masuk', qty: 40, ket: 'Opname 1 Des'});
  lain.push({day: 5, kode: KODE_KEMBAR, jenis: 'Masuk', qty: 100, ket: 'SJ CV Kemas Jaya: gelas cup 12 oz'});
  lain.push(SALAH);
  // surat jalan tutup cup lain (untuk saringan "tutup": 3 baris, surat jalan salah paling atas)
  lain.push({day: 6, kode: kodeOf('Tutup Cup 16 oz'), jenis: 'Masuk', qty: 50, ket: 'SJ CV Kemas Jaya: tutup cup 16 oz'});
  lain.push({day: 11, kode: kodeOf('Tutup Cup 16 oz'), jenis: 'Masuk', qty: 30, ket: 'SJ CV Kemas Jaya: tutup cup 16 oz'});
  const sorted = lain.map((x, i) => ({x, i})).sort((a, b) => a.x.day - b.x.day || (a.x.jenis === b.x.jenis ? a.i - b.i : a.x.jenis === 'Masuk' ? -1 : 1)).map((o) => o.x);
  return [...opname, ...sorted];
};
export const TRANSAKSI: Trx[] = build();
export const NT = TRANSAKSI.length;
/** baris terakhir tab Transaksi (sebelum baris Bandung) */
export const LAST_T = NT + 1;
export const ROW_BANDUNG = LAST_T + 1;
export const ROW_SORE = [ROW_BANDUNG + 1, ROW_BANDUNG + 2];
/** baris yang dicoba kasir dengan kode ngawur */
export const ROW_NGAWUR = ROW_BANDUNG + 3;
export const KODE_NGAWUR = 'PK-999';
/** baris sheet surat jalan yang salah kode */
export const ROW_SALAH = TRANSAKSI.indexOf(SALAH) + 2;
/** baris sheet yang keterangannya memuat "tutup" (hasil saringan Text contains) */
export const TUTUP_ROWS = TRANSAKSI.map((x, i) => (/tutup/i.test(x.ket) ? i + 2 : 0)).filter(Boolean);
if (TUTUP_ROWS.length !== 3 || TUTUP_ROWS[0] !== ROW_SALAH) throw new Error(`saringan "tutup" harus 3 baris dengan baris salah di atas: ${TUTUP_ROWS} (salah ${ROW_SALAH})`);

// ---------- rumus stok ----------
export const F_NAMA = (row: number) => `=XLOOKUP(B${row}; Master!A:A; Master!B:B; "Kode tidak ada")`;
export const F_LIST = '=FILTER(Master!A2:B500; Master!A2:A500<>"")';
export const F_MASUK = (row: number) => `=SUMIFS(Transaksi!E:E; Transaksi!B:B; A${row}; Transaksi!D:D; "Masuk")`;
export const F_KELUAR = (row: number) => `=SUMIFS(Transaksi!E:E; Transaksi!B:B; A${row}; Transaksi!D:D; "Keluar")`;
export const F_STOK = (row: number) => `=C${row}-D${row}`;
export const F_HARI = '=MAX(Transaksi!A:A)-MIN(Transaksi!A:A)+1';
export const F_PAKAI = (r2: number) => `=D${r2}/$L$1`;
export const F_SISA = (r2: number) => `=IF(F${r2}=0; "-"; ROUND(E${r2}/F${r2}; 1))`;
export const F_TITIK = (r2: number) => `=ROUNDUP(F${r2}*XLOOKUP(LEFT(A${r2};2); Kategori!A:A; Kategori!D:D; 7); 0)`;
export const F_STATUS = (r2: number) => `=IF(E${r2}<0; "Cek data"; IF(E${r2}<=H${r2}; "Beli Lagi"; "Aman"))`;
export const F_BELANJA = '=SORT(FILTER(Stok!A2:I500; Stok!I2:I500="Beli Lagi"); 7; TRUE)';
export const RULE_MINUS = '=$E2<0';
export const RULE_TRANS_KODE = '=COUNTIF(Master!$A$2:$A$500; B2)=1';

// ---------- isi sel ----------
export interface Stage {
  /** baris Bandung (20 pak keluar) sudah dicatat */
  bandung?: boolean;
  /** surat jalan tutup cup sudah dibetulkan jadi PK-008 */
  betul?: boolean;
  /** dua baris surat jalan 16 Des sudah dicatat */
  sore?: boolean;
}
const trxRow = (c: Cells, row: number, t: Trx) => {
  c[`A${row}`] = dmy(t.day);
  c[`B${row}`] = t.kode;
  c[`C${row}`] = F_NAMA(row);
  c[`D${row}`] = t.jenis;
  c[`E${row}`] = String(t.qty);
  c[`F${row}`] = t.ket;
};
export const trxRowCells = (row: number, t: Trx): Cells => {
  const c: Cells = {};
  trxRow(c, row, t);
  return c;
};
export const transCells = (s: Stage = {}): Cells => {
  const c: Cells = {A1: 'Tanggal', B1: 'Kode', C1: 'Nama', D1: 'Jenis', E1: 'Qty', F1: 'Keterangan'};
  TRANSAKSI.forEach((t, i) => trxRow(c, i + 2, t));
  if (s.bandung || s.sore) trxRow(c, ROW_BANDUNG, BANDUNG);
  if (s.sore) SORE.forEach((t, i) => trxRow(c, ROW_SORE[i], t));
  if (s.betul || s.sore) c[`B${ROW_SALAH}`] = KODE_TUTUP_BARU;
  return c;
};
export interface StokStage {
  stok?: boolean;
  beli?: boolean;
}
export const stokAwal = (): Cells => ({A1: 'Kode', B1: 'Nama', C1: 'Masuk', D1: 'Keluar', E1: 'Stok', A2: F_LIST});
export const stokCells = (s: StokStage = {}): Cells => {
  const c = stokAwal();
  if (s.stok || s.beli)
    for (let r2 = 2; r2 <= LAST_B; r2++) {
      c[`C${r2}`] = F_MASUK(r2);
      c[`D${r2}`] = F_KELUAR(r2);
      c[`E${r2}`] = F_STOK(r2);
    }
  if (s.beli) {
    Object.assign(c, {F1: 'Pakai/hari', G1: 'Sisa hari', H1: 'Titik pesan', I1: 'Status', K1: 'Hari berjalan', L1: F_HARI});
    for (let r2 = 2; r2 <= LAST_B; r2++) {
      c[`F${r2}`] = F_PAKAI(r2);
      c[`G${r2}`] = F_SISA(r2);
      c[`H${r2}`] = F_TITIK(r2);
      c[`I${r2}`] = F_STATUS(r2);
    }
  }
  return c;
};
export const belanjaCells = (): Cells => ({A1: 'Kode', B1: 'Nama', C1: 'Masuk', D1: 'Keluar', E1: 'Stok', F1: 'Pakai/hari', G1: 'Sisa hari', H1: 'Titik pesan', I1: 'Status', A2: F_BELANJA});

/** mesin rumus untuk angka di layar (tanggal asli dibaca lewat dates: true) */
export const calcAll = (trans: Stage, stok: StokStage = {stok: true, beli: true}, master: Cells = masterAkhir()): Calc => {
  const st = stokCells(stok);
  const sheets = {[T.stok]: st, [T.trans]: transCells(trans), [T.master]: master, [T.kat]: kategoriCells(true), [T.belanja]: belanjaCells()};
  return new Calc(st, {decimalComma: true, dates: true, sheet: T.stok}, sheets);
};

// ---------- angka yang tampil (dihitung mesin rumus) ----------
const rG = stokRow(GELAS.kode);
const rT = stokRow(TUTUP.kode);
const v = (c: Calc, ref: string) => c.value(ref);
const awal = calcAll({}, {stok: true});
const gBandung = calcAll({bandung: true}, {stok: true});
const salah = calcAll({bandung: true}, {stok: true, beli: true});
const betul = calcAll({betul: true, bandung: true});
const sore = calcAll({sore: true});
export const ANGKA = {
  gelasMasuk: v(awal, `C${rG}`) as number,
  gelasKeluar: v(awal, `D${rG}`) as number,
  gelasAwal: v(awal, `E${rG}`) as number,
  gelasBandung: v(gBandung, `E${rG}`) as number,
  tutupMinus: v(salah, `E${rT}`) as number,
  tutupMasukSalah: v(salah, `C${rT}`) as number,
  tutupKeluar: v(salah, `D${rT}`) as number,
  tutup: v(betul, `E${rT}`) as number,
  gelas: v(betul, `E${rG}`) as number,
  hari: v(betul, 'L1') as number,
  gelasPakai: v(betul, `F${rG}`) as number,
  gelasSisa: v(betul, `G${rG}`) as number,
  gelasTitik: v(betul, `H${rG}`) as number,
  gelasStatus: v(betul, `I${rG}`) as string,
  tutupPakai: v(betul, `F${rT}`) as number,
  tutupSisa: v(betul, `G${rT}`) as number,
  tutupTitik: v(betul, `H${rT}`) as number,
  tutupStatus: v(betul, `I${rT}`) as string,
  hariSore: v(sore, 'L1') as number,
  gelasSore: v(sore, `E${rG}`) as number,
  tutupSore: v(sore, `E${rT}`) as number,
  gelasStatusSore: v(sore, `I${rG}`) as string,
  tutupStatusSore: v(sore, `I${rT}`) as string,
  gelasPakaiSore: v(sore, `F${rG}`) as number,
};
/** barang berstatus Beli Lagi (urut sisa hari naik) */
export const beliLagi = (c: Calc) =>
  Array.from({length: LAST_B - 1}, (_, i) => i + 2)
    .filter((r2) => c.value(`I${r2}`) === 'Beli Lagi')
    .map((r2) => ({row: r2, kode: c.value(`A${r2}`) as string, nama: c.value(`B${r2}`) as string, sisa: Number(c.value(`G${r2}`))}))
    .sort((a, b) => a.sisa - b.sisa);
export const BELANJA = beliLagi(betul);
export const BELANJA_SORE = beliLagi(sore);
export const BELI = {sebelum: BELANJA.length, sesudah: BELANJA_SORE.length};
/** baris Cek data (stok minus) sesudah pembetulan: harus kosong */
export const MINUS_SALAH = Array.from({length: LAST_B - 1}, (_, i) => i + 2).filter((r2) => Number(v(salah, `E${r2}`)) < 0);
/** jumlah baris kembar sebelum/sesudah perbaikan */
export const DUP = (() => {
  const hit = (c: Cells) => {
    const d = new Calc({...c, E1: 'Cek', ...Object.fromEntries(Array.from({length: NM}, (_, i) => [`E${i + 2}`, F_CEK(i + 2)])), I6: F_DUP}, {decimalComma: true, sheet: T.master}, {[T.master]: c});
    return d.value('I6') as number;
  };
  return {sebelum: hit(masterAwal()), sesudah: hit({...masterAwal(), ...kodeFix()})};
})();

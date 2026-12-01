// Data D2 "Stok masuk & keluar" (naskah/d2p1-stok-sekarang.md, d2p2-stok-minus.md). Ditulis SEKALI di sini, dipakai
// StokP1, StokP2, uji, dan D3. Master = hasil perbaikan D1 (kode dari pasteValues + PK-182, PK-183). Transaksi 1.500 baris:
// 1.000 opname (1 Des 2026) + 500 transaksi 1-15 Des, dibangkitkan deterministik dengan rng(seed). Satu baris salah catat:
// surat jalan tutup cup 12 oz (3 Des) tercatat dengan kode lama PK-001. Semua angka di layar dihitung mesin rumus.
import {rng} from '../../core/ease';
import {Calc, type Cells} from '../../engine/formula';
import {ADMIN, BARANG, COBA, KODE_ADMIN_BETUL, KODE_KEMBAR, KODE_TUTUP_BARU, pasteValues, rowOf} from '../master/data';

export const TRANS = 'Transaksi';
export const STOK = 'Stok';
export const MASTER = 'Master';

export const GELAS = {kode: KODE_KEMBAR, nama: 'Gelas Cup 12 oz'};
export const TUTUP = {kode: KODE_TUTUP_BARU, nama: 'Tutup Cup 12 oz'};
export const CABANG = ['Cabang Jakarta', 'Cabang Bandung', 'Cabang Yogyakarta'] as const;
export const SUPPLIER = ['CV Kemas Jaya', 'PT Sumber Kopi Nusantara', 'CV Susu Segar Lembang', 'UD Gula Aren Banten', 'PT Alat Seduh Prima', 'CV Bersih Selalu'];

export interface Barang {
  kode: string;
  nama: string;
  kategori: string;
  satuan: string;
}

/** master sesudah D1: 1.000 barang dengan kode hasil perbaikan + dua barang baru (1.002 barang) */
export const MASTER_BARANG: Barang[] = (() => {
  const pv = pasteValues();
  const rows = BARANG.map((b, i) => ({...b, kode: pv[`A${rowOf(i)}`]}));
  rows.push({kode: KODE_ADMIN_BETUL, nama: ADMIN.nama, kategori: ADMIN.kategori, satuan: ADMIN.satuan});
  rows.push({kode: COBA.kode, nama: COBA.nama, kategori: COBA.kategori, satuan: COBA.satuan});
  return rows;
})();
export const NB = MASTER_BARANG.length;
/** baris terakhir tab Master / Stok */
export const LAST_B = NB + 1;

export interface Trx {
  /** hari Desember 2026 (1..15) */
  day: number;
  kode: string;
  jenis: 'Masuk' | 'Keluar';
  qty: number;
  ket: string;
}

export const tgl = (d: number) => `${d} Des 2026`;

// ---------- barang utama: angka persis (lihat naskah) ----------
const GELAS_OPNAME = 140;
const TUTUP_OPNAME = 60;
/** keluar gelas cup per hari (jumlah 158) */
const GELAS_KELUAR: [number, number][] = [[1, 12], [2, 10], [2, 8], [3, 14], [4, 10], [5, 12], [6, 10], [7, 12], [8, 10], [9, 14], [10, 10], [11, 12], [12, 8], [13, 10], [14, 6]];
/** keluar tutup cup per hari (jumlah 124); sebelum surat jalan 3 Des hanya 22 + 8 */
const TUTUP_KELUAR: [number, number][] = [[1, 10], [2, 12], [3, 8], [4, 10], [5, 8], [6, 10], [7, 8], [8, 10], [9, 8], [10, 10], [11, 6], [12, 8], [13, 6], [14, 10]];
/** surat jalan yang tercatat dengan kode lama (satu-satunya baris salah) */
export const SALAH: Trx = {day: 3, kode: KODE_KEMBAR, jenis: 'Masuk', qty: 100, ket: 'SJ CV Kemas Jaya: tutup cup 12 oz'};
/** baris yang ditambah di Part 1 adegan bukti */
export const BANDUNG: Trx = {day: 15, kode: KODE_KEMBAR, jenis: 'Keluar', qty: 20, ket: 'Cabang Bandung'};

const r = rng(20261215);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

const build = (): Trx[] => {
  const opname: Trx[] = [];
  const stock = new Map<string, number>();
  // opname 1 Des: satu baris per barang asli D1 (PK-182, PK-183 baru, belum diopname)
  for (const b of MASTER_BARANG.slice(0, 1000)) {
    const q = b.kode === GELAS.kode ? GELAS_OPNAME : b.kode === TUTUP.kode ? TUTUP_OPNAME : int(2, 40) * 5;
    opname.push({day: 1, kode: b.kode, jenis: 'Masuk', qty: q, ket: 'Opname 1 Des'});
    stock.set(b.kode, q);
  }
  const lain: Trx[] = [];
  for (const [day, qty] of GELAS_KELUAR) lain.push({day, kode: GELAS.kode, jenis: 'Keluar', qty, ket: pick(CABANG)});
  for (const [day, qty] of TUTUP_KELUAR) lain.push({day, kode: TUTUP.kode, jenis: 'Keluar', qty, ket: pick(CABANG)});
  lain.push({day: 5, kode: GELAS.kode, jenis: 'Masuk', qty: 100, ket: 'SJ CV Kemas Jaya: gelas cup 12 oz'});
  lain.push(SALAH);
  // surat jalan lain yang menyebut tutup cup (untuk saringan "tutup" di Part 2)
  lain.push({day: 6, kode: KODE_ADMIN_BETUL, jenis: 'Masuk', qty: 50, ket: 'SJ CV Kemas Jaya: tutup cup 16 oz'});
  lain.push({day: 9, kode: COBA.kode, jenis: 'Masuk', qty: 40, ket: 'SJ CV Kemas Jaya: tutup cup 22 oz'});
  // barang lain: ±170 barang laku, penerimaan supplier + kirim ke cabang, stok tidak pernah minus
  const special = new Set([GELAS.kode, TUTUP.kode, KODE_ADMIN_BETUL, COBA.kode]);
  const pool = MASTER_BARANG.slice(0, 1000).filter((b) => !special.has(b.kode) && !/tutup cup/i.test(b.nama));
  const laku: Barang[] = [];
  while (laku.length < 170) {
    const b = pick(pool);
    if (!laku.includes(b)) laku.push(b);
  }
  const NEED = 500 + 1 - 0; // 500 transaksi Desember (baris Bandung ditambah terpisah)
  let guard = 0;
  while (lain.length < NEED && guard++ < 100000) {
    const b = pick(laku);
    const day = int(2, 15);
    if (r() < 0.12) {
      const sup = b.kategori === 'Kemasan' ? 'CV Kemas Jaya' : b.kategori === 'Biji Kopi' ? 'PT Sumber Kopi Nusantara' : b.kategori === 'Susu & Krimer' ? 'CV Susu Segar Lembang' : b.kategori === 'Pemanis' ? 'UD Gula Aren Banten' : b.kategori === 'Alat' ? 'PT Alat Seduh Prima' : 'CV Bersih Selalu';
      lain.push({day, kode: b.kode, jenis: 'Masuk', qty: int(4, 20) * 5, ket: `SJ ${sup}: ${b.nama.toLowerCase()}`});
    } else lain.push({day: int(1, 15), kode: b.kode, jenis: 'Keluar', qty: int(1, 8), ket: pick(CABANG)});
  }
  lain.length = 500;
  // urut tanggal; di hari yang sama penerimaan dulu, lalu keluar (urutan stabil)
  const sorted = lain.map((x, i) => ({x, i})).sort((a, b) => a.x.day - b.x.day || (a.x.jenis === b.x.jenis ? a.i - b.i : a.x.jenis === 'Masuk' ? -1 : 1)).map((o) => o.x);
  // stok tidak pernah minus (dengan baris salah dihitung ke tutup cup): pangkas keluar barang lain bila perlu
  const run = new Map(stock);
  const out: Trx[] = [];
  for (const t of sorted) {
    const k = t === SALAH ? TUTUP.kode : t.kode;
    const now = run.get(k) ?? 0;
    if (t.jenis === 'Keluar' && now - t.qty < 0) {
      if (special.has(t.kode)) throw new Error(`stok ${t.kode} minus di ${t.day} Des`);
      continue;
    }
    run.set(k, now + (t.jenis === 'Masuk' ? t.qty : -t.qty));
    out.push(t);
  }
  // isi kembali sampai 500 dengan keluar kecil yang aman
  while (out.length < 500) {
    const b = pick(laku);
    if ((run.get(b.kode) ?? 0) < 3) continue;
    const t: Trx = {day: 15, kode: b.kode, jenis: 'Keluar', qty: int(1, 2), ket: pick(CABANG)};
    run.set(b.kode, run.get(b.kode)! - t.qty);
    out.push(t);
  }
  return [...opname, ...out];
};

/** 1.500 transaksi (baris sheet = indeks + 2) */
export const TRANSAKSI: Trx[] = build();
export const NT = TRANSAKSI.length;
/** baris terakhir tab Transaksi (sebelum baris Bandung) */
export const LAST_T = NT + 1;
/** baris Bandung (Part 1 adegan bukti) */
export const ROW_BANDUNG = LAST_T + 1;
/** baris sheet surat jalan yang salah kode */
export const ROW_SALAH = TRANSAKSI.indexOf(SALAH) + 2;

// ---------- rumus ----------
export const F_NAMA = (row: number) => `=XLOOKUP(B${row}; Master!A:A; Master!B:B; "Kode tidak ada")`;
export const F_LIST = '=FILTER(Master!A2:B2000; Master!A2:A2000<>"")';
export const F_MASUK = (row: number) => `=SUMIFS(Transaksi!E:E; Transaksi!B:B; A${row}; Transaksi!D:D; "Masuk")`;
export const F_KELUAR = (row: number) => `=SUMIFS(Transaksi!E:E; Transaksi!B:B; A${row}; Transaksi!D:D; "Keluar")`;
export const F_STOK = (row: number) => `=C${row}-D${row}`;
export const F_CARI_NAMA = '=XLOOKUP(G2; A2:A2000; B2:B2000; "Tidak ada")';
export const F_CARI_STOK = '=XLOOKUP(G2; A2:A2000; E2:E2000; "-")';
export const RULE_MINUS = '=$E2<0';

// ---------- isi sel ----------
export const masterCells = (): Cells => {
  const c: Cells = {A1: 'Kode', B1: 'Nama', C1: 'Kategori', D1: 'Satuan'};
  MASTER_BARANG.forEach((b, i) => {
    const row = i + 2;
    c[`A${row}`] = b.kode;
    c[`B${row}`] = b.nama;
    c[`C${row}`] = b.kategori;
    c[`D${row}`] = b.satuan;
  });
  return c;
};

const trxRow = (c: Cells, row: number, t: Trx) => {
  c[`A${row}`] = tgl(t.day);
  c[`B${row}`] = t.kode;
  c[`C${row}`] = F_NAMA(row);
  c[`D${row}`] = t.jenis;
  c[`E${row}`] = String(t.qty);
  c[`F${row}`] = t.ket;
};

export interface Stage {
  /** baris Bandung sudah dicatat (Part 1 adegan bukti) */
  bandung?: boolean;
  /** baris salah sudah dibetulkan jadi PK-181 (Part 2) */
  betul?: boolean;
}

export const transCells = (s: Stage = {}): Cells => {
  const c: Cells = {A1: 'Tanggal', B1: 'Kode', C1: 'Nama', D1: 'Jenis', E1: 'Qty', F1: 'Keterangan'};
  TRANSAKSI.forEach((t, i) => trxRow(c, i + 2, t));
  if (s.bandung) trxRow(c, ROW_BANDUNG, BANDUNG);
  if (s.betul) c[`B${ROW_SALAH}`] = TUTUP.kode;
  return c;
};

/** tab Stok: daftar barang dari FILTER; `rumus` = kolom Masuk/Keluar/Stok sudah terisi sampai baris terakhir */
export const stokCells = (rumus = false): Cells => {
  const c: Cells = {A1: 'Kode', B1: 'Nama', C1: 'Masuk', D1: 'Keluar', E1: 'Stok', A2: F_LIST, G1: 'Cari kode'};
  if (rumus)
    for (let row = 2; row <= LAST_B; row++) {
      c[`C${row}`] = F_MASUK(row);
      c[`D${row}`] = F_KELUAR(row);
      c[`E${row}`] = F_STOK(row);
    }
  return c;
};

export const calcStok = (s: Stage = {}, extra: Cells = {}): Calc => {
  const st = {...stokCells(true), ...extra};
  return new Calc(st, {decimalComma: true, sheet: STOK}, {[STOK]: st, [TRANS]: transCells(s), [MASTER]: masterCells()});
};

/** baris tab Stok untuk sebuah kode */
export const stokRow = (kode: string) => MASTER_BARANG.findIndex((b) => b.kode === kode) + 2;

/** angka yang tampil di layar (dihitung mesin rumus) */
export const ANGKA = (() => {
  const a = calcStok();
  const b = calcStok({bandung: true});
  const g = stokRow(GELAS.kode);
  const t = stokRow(TUTUP.kode);
  return {
    gelas: a.value(`E${g}`) as number,
    gelasMasuk: a.value(`C${g}`) as number,
    gelasKeluar: a.value(`D${g}`) as number,
    gelasBandung: b.value(`E${g}`) as number,
    tutup: a.value(`E${t}`) as number,
    tutupMasuk: a.value(`C${t}`) as number,
    tutupKeluar: a.value(`D${t}`) as number,
  };
})();

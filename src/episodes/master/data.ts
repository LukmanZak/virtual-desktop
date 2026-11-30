// Data episode D1 "Satu kode, satu barang" (naskah/d1-master-barang.md). Ditulis SEKALI di sini, dipakai video, uji, dan D2.
// 1.000 baris master barang Gudang Kopi Senja = 985 kode unik + 15 baris yang memakai ulang kode (30 baris duplikat =
// 15 pasang). Dibangkitkan deterministik dengan rng(seed); semua angka di layar dihitung mesin rumus.
import {rng} from '../../core/ease';
import {Calc, type Cells} from '../../engine/formula';

export const MASTER = 'Master';
export const KAT = 'Kategori';
export const TRANS = 'Transaksi';
export const TABLE_NAME = 'Barang';

interface Kat {
  awalan: string;
  nama: string;
  /** nomor terakhir kode unik (001..akhir) */
  akhir: number;
  /** jumlah baris = akhir + baris yang memakai ulang kode */
  baris: number;
  satuan: string[];
  bases: string[];
  variants: string[];
}

export const KATEGORI: Kat[] = [
  {
    awalan: 'BJ', nama: 'Biji Kopi', akhir: 118, baris: 120, satuan: ['Kg'],
    bases: ['Arabika Gayo', 'Arabika Toraja', 'Arabika Flores', 'Robusta Lampung', 'Robusta Temanggung', 'Liberika Jambi', 'Excelsa Kalimantan', 'Arabika Kintamani', 'Arabika Preanger', 'Arabika Wamena', 'Robusta Dampit', 'Arabika Mandailing', 'Arabika Bajawa', 'Robusta Pagar Alam'].map((b) => `Biji ${b}`),
    variants: ['Medium Roast', 'Light Roast', 'Dark Roast', 'Green Bean 1 kg', 'Green Bean 5 kg', 'Honey Process', 'Natural Process', 'Washed Process', 'Espresso Blend', 'Decaf'],
  },
  {
    awalan: 'SU', nama: 'Susu & Krimer', akhir: 88, baris: 89, satuan: ['Liter', 'Pak', 'Karton'],
    bases: ['Susu UHT Full Cream', 'Susu UHT Low Fat', 'Oat Milk', 'Almond Milk', 'Soy Milk', 'Krimer Nabati', 'Krimer Kental Manis', 'Susu Evaporasi', 'Susu Bubuk Full Cream', 'Susu Kental Manis Putih', 'Susu Kental Manis Cokelat', 'Susu Segar Pasteurisasi'],
    variants: ['1 Liter', '250 ml', '500 ml', 'Karton 12', 'Karton 24', 'Pak 1 kg', 'Kaleng 370 g', 'Sachet 20 g'],
  },
  {
    awalan: 'SR', nama: 'Sirup & Saus', akhir: 138, baris: 141, satuan: ['Botol'],
    bases: ['Sirup Vanila', 'Sirup Karamel', 'Sirup Hazelnut', 'Sirup Mocha', 'Sirup Mawar', 'Sirup Lychee', 'Sirup Peach', 'Sirup Markisa', 'Sirup Strawberry', 'Sirup Blueberry', 'Saus Karamel', 'Saus Cokelat', 'Saus Pandan', 'Saus Kopi Susu', 'Sirup Gula Aren', 'Sirup Jahe', 'Sirup Kelapa', 'Sirup Pisang', 'Sirup Melon'],
    variants: ['250 ml', '500 ml', '750 ml', '1 Liter', 'Sugar Free 750 ml', 'Premium 1 L', 'Botol Pump', 'Galon 5 L'],
  },
  {
    awalan: 'GL', nama: 'Pemanis', akhir: 58, baris: 59, satuan: ['Botol', 'Kg'],
    bases: ['Gula Aren Cair', 'Gula Pasir', 'Gula Merah', 'Gula Palem', 'Gula Batu', 'Gula Halus', 'Madu Hutan', 'Stevia', 'Sirup Gula', 'Gula Jawa', 'Gula Semut'],
    variants: ['500 g', '1 kg', '5 kg', 'Botol 600 ml', 'Sachet 5 g', 'Karung 25 kg'],
  },
  {
    awalan: 'BP', nama: 'Bubuk & Topping', akhir: 108, baris: 110, satuan: ['Pak'],
    bases: ['Matcha Bubuk', 'Cokelat Bubuk', 'Red Velvet Bubuk', 'Taro Bubuk', 'Vanila Bubuk', 'Kopi Instan', 'Bubuk Thai Tea', 'Bubuk Cappuccino', 'Bubuk Mocha', 'Bubuk Hazelnut', 'Bubuk Kopi Susu', 'Bubuk Green Tea', 'Bubuk Pisang', 'Whipped Topping', 'Boba Tapioka', 'Jelly Kopi'],
    variants: ['100 g', '250 g', '500 g', '1 kg', 'Premium 1 kg', 'Pak 2 kg', 'Sachet 25 g'],
  },
  {
    awalan: 'PK', nama: 'Kemasan', akhir: 180, baris: 181, satuan: ['Pak'],
    bases: ['Gelas Cup', 'Tutup Cup', 'Sedotan Kertas', 'Sedotan Plastik', 'Sedotan Stainless', 'Cup Holder', 'Tas Kertas', 'Kantong Plastik', 'Kotak Kue', 'Sleeve Cup', 'Stiker Segel', 'Pengaduk Kayu', 'Tisu Saji', 'Kemasan Biji Kopi', 'Paper Cup Panas', 'Cup Dessert'],
    variants: ['8 oz', '12 oz', '16 oz', '22 oz', 'Pak 50', 'Pak 100', 'Pak 500', 'Karton 1000', 'Putih', 'Cokelat', 'Transparan', 'Hitam'],
  },
  {
    awalan: 'AL', nama: 'Alat', akhir: 150, baris: 152, satuan: ['Pcs'],
    bases: ['Filter V60', 'Teko Leher Angsa', 'Timbangan Digital', 'Tamper', 'Grinder Manual', 'Milk Jug', 'French Press', 'Moka Pot', 'Dripper', 'Kettle Listrik', 'Thermometer', 'Syringe Sirup', 'Scoop', 'Shaker', 'Blender', 'Mesin Espresso', 'Gelas Ukur', 'Knock Box', 'Siphon', 'Cold Brew Bottle'],
    variants: ['300 ml', '600 ml', 'Stainless', 'Kaca', 'Kecil', 'Besar', 'Pro', 'Mini', 'Set'],
  },
  {
    awalan: 'KB', nama: 'Kebersihan', akhir: 145, baris: 148, satuan: ['Pak'],
    bases: ['Tisu Dapur', 'Sabun Cuci', 'Spons', 'Lap Microfiber', 'Pembersih Lantai', 'Sarung Tangan', 'Kantong Sampah', 'Hand Sanitizer', 'Pel', 'Sikat', 'Pembersih Kaca', 'Desinfektan', 'Masker', 'Celemek Sekali Pakai', 'Sabun Tangan', 'Lap Meja', 'Pengharum Ruangan', 'Cairan Pembersih Mesin', 'Deterjen Gelas', 'Tisu Toilet'],
    variants: ['Pak 1', 'Pak 6', 'Pak 12', '500 ml', '1 Liter', '5 Liter', 'Besar', 'Kecil'],
  },
];

export interface Barang {
  kode: string;
  nama: string;
  kategori: string;
  satuan: string;
}

/** baris pasangan utama (nomor baris di sheet) */
export const ROW_GELAS = 7;
export const ROW_TUTUP = 641;
export const KODE_KEMBAR = 'PK-001';
/** kode baru tutup cup dari rumus (nomor terakhir PK 180 + 1) */
export const KODE_TUTUP_BARU = 'PK-181';
/** baris yang ditambah admin di adegan 6-8 */
export const ROW_ADMIN = 1002;
export const ROW_COBA = 1003;
export const ADMIN = {kode: 'PK-181 ', nama: 'Tutup Cup 16 oz', kategori: 'Kemasan', satuan: 'Pak'};
export const COBA = {kode: 'PK-182', nama: 'Tutup Cup 22 oz', kategori: 'Kemasan', satuan: 'Pak'};
export const KODE_ADMIN_BETUL = 'PK-183';

const code = (aw: string, n: number) => `${aw}-${String(n).padStart(3, '0')}`;
const seedRand = rng(20261201);
const pickInt = (lo: number, hi: number) => lo + Math.floor(seedRand() * (hi - lo + 1));
const shuffle = <T,>(xs: T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(seedRand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const RESERVED = new Set(['Gelas Cup 12 oz', 'Tutup Cup 12 oz', ADMIN.nama, COBA.nama]);

/** nama barang unik per kategori (baris = akhir + pemakai ulang) */
const namesOf = (k: Kat): string[] => {
  const all: string[] = [];
  for (const b of k.bases) for (const v of k.variants) all.push(`${b} ${v}`);
  const pool = shuffle(all.filter((n) => !RESERVED.has(n)));
  if (k.awalan === 'PK') return ['Gelas Cup 12 oz', ...pool.slice(0, k.akhir - 1), 'Tutup Cup 12 oz', ...pool.slice(k.akhir - 1, k.baris - 2)];
  if (pool.length < k.baris) throw new Error(`nama ${k.awalan} kurang: ${pool.length} < ${k.baris}`);
  return pool.slice(0, k.baris);
};

interface Item extends Barang {
  /** nomor urut kode (1..akhir) */
  n: number;
}

const build = (): {rows: Barang[]; pairs: {owner: number; dup: number}[]} => {
  const owners: Item[] = [];
  const dups: Item[] = [];
  const uniques: Item[] = [];
  for (const k of KATEGORI) {
    const names = namesOf(k);
    const ownerNs = k.awalan === 'PK' ? [1] : [];
    const nDup = k.baris - k.akhir;
    while (ownerNs.length < nDup) {
      const n = pickInt(2, k.akhir);
      if (!ownerNs.includes(n)) ownerNs.push(n);
    }
    for (let n = 1; n <= k.akhir; n++) {
      const sat = k.satuan[Math.floor(seedRand() * k.satuan.length)];
      const it: Item = {kode: code(k.awalan, n), nama: names[n - 1], kategori: k.nama, satuan: sat, n};
      (ownerNs.includes(n) ? owners : uniques).push(it);
    }
    ownerNs.forEach((n, i) => {
      const o = owners.find((x) => x.kode === code(k.awalan, n))!;
      dups.push({kode: o.kode, nama: names[k.akhir + i], kategori: k.nama, satuan: o.satuan, n});
    });
  }
  const rows: (Barang | null)[] = Array.from({length: 1000}, () => null);
  const used = new Set<number>();
  const place = (idx: number, b: Barang) => {
    rows[idx] = b;
    used.add(idx);
  };
  const pairs: {owner: number; dup: number}[] = [];
  const gelas = owners.find((x) => x.kode === KODE_KEMBAR)!;
  const tutup = dups.find((x) => x.kode === KODE_KEMBAR)!;
  place(ROW_GELAS - 2, gelas);
  place(ROW_TUTUP - 2, tutup);
  pairs.push({owner: ROW_GELAS - 2, dup: ROW_TUTUP - 2});
  const near = (i: number) => [i - 1, i, i + 1].some((x) => used.has(x));
  for (const o of owners.filter((x) => x !== gelas)) {
    const d = dups.find((x) => x.kode === o.kode)!;
    for (;;) {
      const p = pickInt(60, 900);
      const q = pickInt(p + 40, 999);
      if (near(p) || near(q)) continue;
      place(p, o);
      place(q, d);
      pairs.push({owner: p, dup: q});
      break;
    }
  }
  const rest = shuffle(uniques);
  let k = 0;
  for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = rest[k++];
  if (k !== rest.length) throw new Error('jumlah baris tidak pas');
  return {rows: rows as Barang[], pairs};
};

const built = build();
/** 1.000 baris master (baris sheet = indeks + 2) */
export const BARANG: Barang[] = built.rows.map(({kode, nama, kategori, satuan}) => ({kode, nama, kategori, satuan}));
/** pasangan kembar: indeks baris pemilik kode dan baris yang memakai ulang (baris sheet = indeks + 2) */
export const PAIRS = built.pairs;
export const NROWS = BARANG.length;
/** baris terakhir tabel `Barang` (kepala di baris 1) */
export const LAST = NROWS + 1;
export const rowOf = (i: number) => i + 2;

// ---------- rumus (dipakai video dan uji) ----------
export const F_CEK = (r: number) => `=COUNTIF($A$2:$A$2000; A${r})`;
export const F_KE = (r: number) => `=COUNTIF($A$2:A${r}; A${r})`;
export const F_BARU = (r: number) => `=IF(F${r}=1; A${r}; LEFT(A${r};3)&TEXT(XLOOKUP(LEFT(A${r};2); Kategori!A:A; Kategori!C:C)+COUNTIFS($A$2:A${r}; LEFT(A${r};2)&"*"; $F$2:F${r}; ">1"); "000"))`;
export const F_DUP = `=COUNTIF(E2:E${LAST}; ">1")`;
export const F_CARI = '=XLOOKUP(I2; A2:A2000; B2:B2000; "Tidak ada")';
export const RULE_CF = '=COUNTIF($A$2:$A$2000; $A2)>1';
export const RULE_DV = '=AND(COUNTIF($A$2:$A$2000; A2)=1; A2=TRIM(A2))';

// ---------- isi sel ----------
export const masterCells = (): Cells => {
  const c: Cells = {A1: 'Kode', B1: 'Nama', C1: 'Kategori', D1: 'Satuan', E1: 'Cek'};
  BARANG.forEach((b, i) => {
    const r = rowOf(i);
    c[`A${r}`] = b.kode;
    c[`B${r}`] = b.nama;
    c[`C${r}`] = b.kategori;
    c[`D${r}`] = b.satuan;
  });
  c.I1 = 'Cari kode';
  c.I3 = F_CARI;
  return c;
};

export const kategoriCells = (): Cells => {
  const c: Cells = {A1: 'Awalan', B1: 'Kategori', C1: 'Nomor terakhir'};
  KATEGORI.forEach((k, i) => {
    c[`A${i + 2}`] = k.awalan;
    c[`B${i + 2}`] = k.nama;
    c[`C${i + 2}`] = String(k.akhir);
  });
  return c;
};

/** tahap isi sheet: kolom Cek (adegan 3), kolom Ke- (5a), kolom Kode baru (5b) */
export interface Stage {
  cek?: boolean;
  ke?: boolean;
  baru?: boolean;
  /** kolom A sudah diganti nilai kolom G (tempel nilai) */
  tempel?: boolean;
  /** baris tambahan admin (adegan 6) */
  admin?: boolean;
}

export const stageCells = (s: Stage = {}): Cells => {
  const c = masterCells();
  if (s.cek) {
    for (let r = 2; r <= LAST; r++) c[`E${r}`] = F_CEK(r);
    c.I5 = 'Baris duplikat';
    c.I6 = F_DUP;
  }
  if (s.ke) {
    c.F1 = 'Ke-';
    for (let r = 2; r <= LAST; r++) c[`F${r}`] = F_KE(r);
  }
  if (s.baru) {
    c.G1 = 'Kode baru';
    for (let r = 2; r <= LAST; r++) c[`G${r}`] = F_BARU(r);
  }
  if (s.tempel) Object.assign(c, pasteValues());
  if (s.admin) {
    c[`A${ROW_ADMIN}`] = ADMIN.kode;
    c[`B${ROW_ADMIN}`] = ADMIN.nama;
    c[`C${ROW_ADMIN}`] = ADMIN.kategori;
    c[`D${ROW_ADMIN}`] = ADMIN.satuan;
    c[`E${ROW_ADMIN}`] = F_CEK(ROW_ADMIN);
  }
  return c;
};

export const calcOf = (cells: Cells): Calc => new Calc(cells, {decimalComma: true, sheet: MASTER, tables: {[TABLE_NAME]: {sheet: MASTER, range: `A1:E${LAST}`}}}, {[MASTER]: cells, [KAT]: kategoriCells()});

let pasteCache: Record<string, string> | null = null;
/** nilai kolom G (Kode baru) yang ditempel ke kolom A: dihitung mesin rumus (Paste special -> Values only) */
export const pasteValues = (): Record<string, string> => {
  if (pasteCache) return pasteCache;
  const c = masterCells();
  for (let r = 2; r <= LAST; r++) {
    c[`F${r}`] = F_KE(r);
    c[`G${r}`] = F_BARU(r);
  }
  const calc = calcOf(c);
  const out: Record<string, string> = {};
  for (let r = 2; r <= LAST; r++) out[`A${r}`] = String(calc.value(`G${r}`));
  pasteCache = out;
  return out;
};

/** angka yang tampil di layar, dihitung mesin rumus */
export const DUP = {
  sebelum: calcOf(stageCells({cek: true})).value('I6') as number,
  sesudah: calcOf(stageCells({cek: true, tempel: true})).value('I6') as number,
};

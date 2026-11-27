// Data episode L1-5 "Satu rumus pengganti filter, sort, dan rekap" (naskah/l1-5-query.md), ditulis satu kali.
// Memakai ulang tabel Penjualan Kopi Senja dari L1-4 (episodes/pivot/data.ts), tidak dibangkitkan ulang.
// Sabtu 31 Okt 2026 pagi: data baru sampai 30 Okt (5.010 baris, baris sheet 2..5011). Sore: 15 baris 31 Okt ditempel
// (baris 5012..5026). Syarat jujur (diuji test/query.test.ts): di Jakarta bulan Oktober, Americano > Matcha Latte
// sebelum 31 Okt, Matcha Latte > Americano sesudahnya, Latte tetap nomor 1.
import {HEAD, SALES, type Sale} from '../pivot/data';

export {HEAD, SALES};
export const DATA = 'Data';
export const LAPORAN = 'Laporan';

const is31 = (s: Sale) => s.day.y === 2026 && s.day.m === 10 && s.day.d === 31;
/** baris penjualan sampai 30 Okt (pagi) dan baris 31 Okt (ditempel sore) */
export const PAGI = SALES.filter((s) => !is31(s));
export const SORE = SALES.filter(is31);
export const LAST_PAGI = PAGI.length + 1; // 5011
export const LAST_SORE = SALES.length + 1; // 5026

const rowCells = (s: Sale, row: number, c: Record<string, string>) => {
  c[`A${row}`] = s.day.tgl;
  c[`B${row}`] = s.cabang;
  c[`C${row}`] = s.kode;
  c[`D${row}`] = s.nama;
  c[`E${row}`] = String(s.harga);
  c[`F${row}`] = String(s.jumlah);
  c[`G${row}`] = s.promo ? 'TRUE' : 'FALSE';
  c[`H${row}`] = String(s.omzet);
};
/** isi tab Data pagi hari (kepala + 5.010 baris) */
export const dataCells = (): Record<string, string> => {
  const c: Record<string, string> = {};
  'ABCDEFGH'.split('').forEach((col, i) => (c[`${col}1`] = HEAD[i]));
  PAGI.forEach((s, i) => rowCells(s, i + 2, c));
  return c;
};
/** 15 baris 31 Okt yang ditempel admin sore hari (sheet.paste set 'sore') */
export const soreCells = (): Record<string, string> => {
  const c: Record<string, string> = {};
  SORE.forEach((s, i) => rowCells(s, LAST_PAGI + 1 + i, c));
  return c;
};

// ---------- rumus QUERY per tahap (adegan 3 -> 6) ----------
export type QStage = 'select' | 'group' | 'where' | 'order' | 'label';
const Q = {
  select: 'select D, sum(H)',
  where: "where B = 'Jakarta' and A >= date '2026-10-01'",
  group: 'group by D',
  order: 'order by sum(H) desc',
  label: "label sum(H) 'Omzet Okt'",
};
const parts: Record<QStage, string[]> = {
  select: [Q.select],
  group: [Q.select, Q.group],
  where: [Q.select, Q.where, Q.group],
  order: [Q.select, Q.where, Q.group, Q.order],
  label: [Q.select, Q.where, Q.group, Q.order, Q.label],
};
/** rumus di sel A1 tab Laporan (satu baris, seperti diketik di Sheets) */
export const formula = (st: QStage) => `=QUERY(Data!A:H; "${parts[st].join(' ')}"; 1)`;
/** pembuka rumus yang diketik di adegan 2 (lalu dilanjutkan di adegan 3) */
export const OPEN = '=QUERY(';

/** baris kartu rumus (≤ 46 karakter, satu klausa per baris); `on` = klausa yang ada pada tahap itu */
export const CARD_LINES: {text: string; clause: QStage | 'open' | 'close'; tag?: string}[] = [
  {text: '=QUERY(Data!A:H; "', clause: 'open'},
  {text: 'select D, sum(H)', clause: 'select', tag: 'pilih'},
  {text: "where B = 'Jakarta'", clause: 'where', tag: 'saring'},
  {text: "  and A >= date '2026-10-01'", clause: 'where'},
  {text: 'group by D', clause: 'group', tag: 'kelompokin'},
  {text: 'order by sum(H) desc', clause: 'order', tag: 'urutin'},
  {text: "label sum(H) 'Omzet Okt'", clause: 'label', tag: 'judul'},
  {text: '"; 1)', clause: 'close'},
];
const ORDER: QStage[] = ['select', 'group', 'where', 'order', 'label'];
/** klausa yang sudah ada pada tahap `st` */
export const clausesAt = (st: QStage): QStage[] => ORDER.slice(0, ORDER.indexOf(st) + 1);

// ---------- hasil yang diharapkan (dihitung langsung dari SALES, untuk uji dan angka gulir) ----------
const sumBy = (rows: Sale[]) => {
  const m = new Map<string, number>();
  for (const s of rows) m.set(s.nama, (m.get(s.nama) ?? 0) + s.omzet);
  return m;
};
const jakartaOkt = (s: Sale) => s.cabang === 'Jakarta' && s.day.y === 2026 && s.day.m === 10;
/** [nama, omzet] per tahap; sore = data 31 Okt sudah ditempel */
export const expected = (st: QStage, sore = false): [string, number][] => {
  const rows = sore ? SALES : PAGI;
  if (st === 'select') return [];
  const m = sumBy(st === 'group' ? rows : rows.filter(jakartaOkt));
  const list = [...m.entries()];
  if (st === 'group' || st === 'where') return list.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return list.sort((a, b) => b[1] - a[1]);
};
/** kepala kolom hasil per tahap */
export const header = (st: QStage): [string, string] => ['Nama', st === 'label' ? 'Omzet Okt' : 'sum Omzet'];

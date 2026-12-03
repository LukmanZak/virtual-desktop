// Data bersama G5/G6 (Reels Sheets -> Calendar): jadwal "Kelas Sheets Komunitas", 100 sesi (baris 2-101),
// satu per hari kerja dari Senin 4 Januari 2027 sampai Jumat 21 Mei 2027. Ditulis satu kali: dipakai video, tiruan kalender, dan uji.
import {rng} from '../../core/ease';

export const TAB_JADWAL = 'Jadwal';
export const KALENDER = 'Kelas Sheets';
export const ZONA = '+07:00';
export const HEAD = ['Judul', 'Tanggal', 'Mulai', 'Selesai', 'Lokasi', 'Status', 'ID agenda'];
export const TOPIK = [
  'Pengenalan Sheets', 'Rumus Dasar', 'Format Angka', 'Format Bersyarat', 'Dropdown dan Validasi',
  'COUNTIF dan SUMIF', 'XLOOKUP', 'FILTER dan SORT', 'QUERY', 'Pivot Table',
  'Grafik', 'Dashboard', 'Tanggal dan Waktu', 'Teks Berantakan', 'IMPORTRANGE',
  'Proteksi dan Berbagi', 'Apps Script Dasar', 'Form ke Sheets', 'Template Laporan', 'Proyek Akhir',
];
export const N_AGENDA = 100;
export const MULAI_LAMA = '19:00';
export const SELESAI_LAMA = '20:30';
export const MULAI_BARU = '20:00';
export const SELESAI_BARU = '21:30';
/** baris yang diubah lewat menu (Jumat 15, Senin 18, Selasa 19 Januari) dan satu baris lewat trigger (Rabu 20 Januari) */
export const ROWS_MENU = [11, 12, 13];
export const ROW_AUTO = 14;

const pad = (n: number) => String(n).padStart(2, '0');
/** tanggal (yyyy-mm-dd) hari kerja ke-i sejak 2027-01-04 (UTC, tanpa zona waktu lokal) */
export const tanggalKe = (i: number): string => {
  const d = new Date(Date.UTC(2027, 0, 4));
  let n = 0;
  while (n < i) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) n++;
  }
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};
const hariKe = (iso: string) => new Date(iso + 'T00:00:00Z').getUTCDay();

const r = rng(2027);
const ALFA = 'abcdefghijklmnopqrstuvwxyz0123456789';
const buatId = () => Array.from({length: 26}, () => ALFA[Math.floor(r() * ALFA.length)]).join('') + '@google.com';

export interface Sesi {
  row: number; // baris di sheet (2..101)
  judul: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  lokasi: string;
  id: string;
}
export const SESI: Sesi[] = Array.from({length: N_AGENDA}, (_, i) => {
  const tanggal = tanggalKe(i);
  const hari = hariKe(tanggal);
  return {
    row: i + 2,
    judul: `Kelas ${TOPIK[i % TOPIK.length]} (Batch ${Math.floor(i / TOPIK.length) + 1})`,
    tanggal,
    mulai: MULAI_LAMA,
    selesai: SELESAI_LAMA,
    lokasi: hari === 2 || hari === 4 ? 'Ruang Melati' : 'Zoom',
    id: buatId(),
  };
});

/** jam yang berlaku untuk tiap baris: `baru` = daftar baris yang sudah dipindah ke 20.00-21.30 */
export const jamSesi = (s: Sesi, baru: number[]) => (baru.includes(s.row) ? {mulai: MULAI_BARU, selesai: SELESAI_BARU} : {mulai: s.mulai, selesai: s.selesai});

/** isi sel tab Jadwal (A1:G101); `baru` = baris yang jamnya sudah diubah di tabel */
export const jadwalCells = (baru: number[] = []): Record<string, string> => {
  const cells: Record<string, string> = {};
  HEAD.forEach((h, c) => (cells[`${'ABCDEFG'[c]}1`] = h));
  for (const s of SESI) {
    const j = jamSesi(s, baru);
    const v = [s.judul, s.tanggal, j.mulai, j.selesai, s.lokasi, 'Sudah dibuat', s.id];
    v.forEach((x, c) => (cells[`${'ABCDEFG'[c]}${s.row}`] = x));
  }
  return cells;
};
/** ID yang tampil di sel (dipotong supaya muat di kolom) */
export const idPendek = (id: string) => id.slice(0, 8) + '…';

export const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

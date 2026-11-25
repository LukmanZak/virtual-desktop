// Satu sumber data untuk video, uji, dan nilai.csv. Nama dan nilai fiktif.
export const MAPEL = ['MTK', 'IPA', 'BIND', 'BING', 'IPS'] as const;

export interface Siswa {
  nis: number;
  nama: string;
  nilai: [number, number, number, number, number]; // urutan MAPEL
}

export const SISWA: Siswa[] = [
  {nis: 2024001, nama: 'Aditya Pratama', nilai: [88, 92, 85, 90, 86]},
  {nis: 2024002, nama: 'Bunga Lestari', nilai: [95, 93, 90, 94, 92]},
  {nis: 2024003, nama: 'Cahya Ramadhan', nilai: [78, 80, 82, 75, 79]},
  {nis: 2024004, nama: 'Dewi Anggraini', nilai: [85, 88, 91, 87, 89]},
  {nis: 2024005, nama: 'Eko Prasetyo', nilai: [70, 72, 75, 68, 74]},
  {nis: 2024006, nama: 'Fitri Handayani', nilai: [90, 85, 92, 88, 91]},
  {nis: 2024007, nama: 'Galih Saputra', nilai: [65, 70, 68, 72, 66]},
  {nis: 2024008, nama: 'Hana Permata', nilai: [82, 80, 84, 79, 85]},
  {nis: 2024009, nama: 'Irfan Maulana', nilai: [80, 83, 81, 82, 84]},
  {nis: 2024010, nama: 'Jasmine Putri', nilai: [92, 90, 94, 91, 93]},
];

/** Judul kolom sheet "Nilai" (juga nama placeholder di template Docs: {{Nama}}, {{Rata-rata}} ...). */
export const HEADER = ['NIS', 'Nama', ...MAPEL, 'Rata-rata', 'Peringkat', 'Predikat'] as const;

export const FORMULA = {
  rata: '=ROUND(AVERAGE(C2:G2);1)',
  rank: '=RANK(H2;$H$2:$H$11)',
  predikat: '=IFS(H2>=90;"A";H2>=80;"B";H2>=70;"C";TRUE;"D")',
};

/** Isi awal sheet (kolom H-J kosong; diisi lewat video). Kunci = alamat sel. */
export const baseCells = (): Record<string, string> => {
  const cells: Record<string, string> = {};
  HEADER.forEach((h, i) => (cells[`${String.fromCharCode(65 + i)}1`] = h));
  SISWA.forEach((s, r) => {
    cells[`A${r + 2}`] = String(s.nis);
    cells[`B${r + 2}`] = s.nama;
    s.nilai.forEach((v, i) => (cells[`${String.fromCharCode(67 + i)}${r + 2}`] = String(v)));
  });
  return cells;
};

// ---- nilai turunan (dipakai video untuk isi PDF/pratinjau, dan oleh uji) ----
import {Calc, display} from '../../engine/formula';
import {shiftFormula} from '../../engine/fill';

/** Baris sheet "Nilai" lengkap dengan kolom turunan, sebagai teks tampilan (seperti getDisplayValues()). */
export const computeRows = (decimalComma = true): Record<string, string>[] => {
  const cells = baseCells();
  SISWA.forEach((_s, i) => {
    cells[`H${i + 2}`] = shiftFormula(FORMULA.rata, i, 0);
    cells[`I${i + 2}`] = shiftFormula(FORMULA.rank, i, 0);
    cells[`J${i + 2}`] = shiftFormula(FORMULA.predikat, i, 0);
  });
  const calc = new Calc(cells, {decimalComma});
  return SISWA.map((_s, i) => {
    const row: Record<string, string> = {};
    HEADER.forEach((h, c) => (row[h] = display(calc.value(`${String.fromCharCode(65 + c)}${i + 2}`), {decimalComma})));
    return row;
  });
};

/** Isi template Docs untuk uji tiruan: satu baris "Kunci: {{Kunci}}" per judul kolom. */
export const TEMPLATE_TEXT = HEADER.map((h) => `${h}: {{${h}}}`).join('\n');

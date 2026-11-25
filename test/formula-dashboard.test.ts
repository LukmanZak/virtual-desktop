import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, display, formatNumber, isErr, type Cells} from '../src/engine/formula';

const id = {decimalComma: true};

// Sheet Data: Minggu | Format | Judul | Jangkauan | Interaksi (baris 2-15, fiktif)
const DATA_ROWS: [number, string, string, number, number][] = [
  [11, 'Reels', 'V60 dasar', 8000, 500],
  [11, 'Carousel', '5 kesalahan', 5000, 300],
  [11, 'Story', 'Behind the scene', 2000, 100],
  [11, 'Reels', 'Latte art', 7000, 420],
  [11, 'Foto', 'Menu baru', 3000, 150],
  [11, 'Reels', 'Cold brew', 6000, 380],
  [12, 'Reels', 'Cara seduh V60', 12000, 1240],
  [12, 'Carousel', '5 kesalahan seduh', 9000, 980],
  [12, 'Reels', 'Tips grinder', 8000, 980],
  [12, 'Story', 'Poll menu', 3000, 870],
  [12, 'Foto', 'Foto promo', 4000, 640],
  [12, 'Carousel', 'Resep es kopi', 6000, 640],
  [12, 'Reels', 'Latte art pemula', 5000, 500],
  [12, 'Story', 'Jam buka', 1000, 300],
];
const makeData = (): Cells => {
  const c: Cells = {A1: 'Minggu', B1: 'Format', C1: 'Judul', D1: 'Jangkauan', E1: 'Interaksi'};
  DATA_ROWS.forEach((r, i) => {
    const row = i + 2;
    c[`A${row}`] = String(r[0]);
    c[`B${row}`] = r[1];
    c[`C${row}`] = r[2];
    c[`D${row}`] = String(r[3]);
    c[`E${row}`] = String(r[4]);
  });
  return c;
};
const dash = (cells: Cells, data = makeData(), extra: Record<string, Cells> = {}) =>
  new Calc({B1: '12', ...cells}, {...id, sheet: 'Dashboard'}, {Data: data, ...extra});

test('SUMIFS lintas sheet: kriteria angka, "*", operator, dan kolom penuh', () => {
  const c = dash({
    C1: '=SUMIFS(Data!D:D;Data!A:A;B1)',
    C2: '=SUMIFS(Data!E:E;Data!A:A;B1;Data!B:B;"*")',
    C3: '=SUMIFS(Data!E:E;Data!A:A;11)',
    C4: '=SUMIFS(Data!E:E;Data!E:E;">=900")',
    C5: '=SUM(Data!D:D)',
    C6: '=SUMIFS(Data!E:E;Data!B:B;"Reels";Data!A:A;12)',
    C7: '=SUMIFS(Data!E:E;Data!A:A;">11")',
  });
  assert.equal(c.value('C1'), 48000);
  assert.equal(c.value('C2'), 6150);
  assert.equal(c.value('C3'), 1850);
  assert.equal(c.value('C4'), 3200);
  assert.equal(c.value('C5'), 79000);
  assert.equal(c.value('C6'), 2720);
  assert.equal(c.value('C7'), 6150);
});

test('COUNTIFS, COUNTIF, AVERAGEIFS, SUMIF + wildcard + operator', () => {
  const c = dash({
    C1: '=COUNTIFS(Data!A:A;B1;Data!B:B;"Reels")',
    C2: '=AVERAGEIFS(Data!E:E;Data!A:A;B1)',
    C3: '=COUNTIF(Data!B:B;"Re*")',
    C4: '=COUNTIF(Data!B:B;"?tory")',
    C5: '=COUNTIF(Data!E:E;"<>500")',
    C6: '=SUMIF(Data!B:B;"Foto";Data!E:E)',
    C7: '=COUNTIF(Data!B:B;"reels")', // tak peka huruf besar
    C8: '=COUNT(Data!E2:E)',
    C9: '=COUNT(Data!E:E)',
    C10: '=AVERAGEIFS(Data!E:E;Data!A:A;99)',
    C11: '=COUNTIF(Data!B:B;"*")',
  });
  assert.equal(c.value('C1'), 3);
  assert.equal(c.value('C2'), 768.75);
  assert.equal(c.value('C3'), 6);
  assert.equal(c.value('C4'), 3);
  assert.equal(c.value('C5'), 13); // 15 sel (termasuk header teks) dikurangi dua sel bernilai 500
  assert.equal(c.value('C6'), 790);
  assert.equal(c.value('C7'), 6);
  assert.equal(c.value('C8'), 14);
  assert.equal(c.value('C9'), 14);
  assert.deepEqual(c.value('C10'), {err: '#DIV/0!'});
  assert.equal(c.value('C11'), 15); // semua sel teks tak kosong; angka tidak ikut
});

test('IFERROR dan rentang beda ukuran', () => {
  const c = dash({
    C1: '=IFERROR(1/0;"n/a")',
    C2: '=IFERROR(SUMIFS(Data!D:D;Data!A:A;B1);"x")',
    C3: '=SUMIFS(Data!D2:D15;Data!A2:A10;12)',
    C4: '=IFERROR(C3;0)',
    C5: '=IFERROR(AVERAGEIFS(Data!E:E;Data!A:A;99);"-")',
  });
  assert.equal(c.value('C1'), 'n/a');
  assert.equal(c.value('C2'), 48000);
  assert.deepEqual(c.value('C3'), {err: '#VALUE!'});
  assert.equal(c.value('C4'), 0);
  assert.equal(c.value('C5'), '-');
});

test('nama sheet berkutip, tak peka huruf besar, dan sheet tak dikenal => #REF!', () => {
  const c = dash(
    {
      C1: "=SUMIFS('Data Konten'!D:D;'Data Konten'!A:A;12)",
      C2: '=SUM(DATA!D2:D3)',
      C3: '=SUM(Nope!A1:A2)',
      C4: '=Nope!A1',
      C5: '=SUM(Dashboard!B1:B1)',
    },
    makeData(),
    {'Data Konten': makeData()},
  );
  assert.equal(c.value('C1'), 48000);
  assert.equal(c.value('C2'), 13000);
  assert.deepEqual(c.value('C3'), {err: '#REF!'});
  assert.deepEqual(c.value('C4'), {err: '#REF!'});
  assert.equal(c.value('C5'), 12); // nama sheet sendiri memakai cells saat ini
});

test('rentang terbuka dan kolom bersolek $ dikenali oleh tokenizer', () => {
  const c = dash({
    C1: '=SUM($D:$D)',
    C2: '=SUM(Data!$D$2:$D)',
    C3: '=MAX(Data!E2:E)',
    C4: '=SUM(Data!A:B)', // kolom teks diabaikan oleh SUM
  });
  assert.equal(c.value('C1'), 0); // $D di Dashboard kosong
  assert.equal(c.value('C2'), 79000);
  assert.equal(c.value('C3'), 1240);
  assert.equal(c.value('C4'), 11 * 6 + 12 * 8);
});

test('FILTER + SORTN top 5 mengalir (spill) ke blok 5x4, seri ditangani stabil', () => {
  const c = dash({A10: '=SORTN(FILTER(Data!B2:E;Data!A2:A=B1);5;0;4;FALSE)'});
  const expected = [
    ['Reels', 'Cara seduh V60', 12000, 1240],
    ['Carousel', '5 kesalahan seduh', 9000, 980], // seri 980: urutan asal dipertahankan
    ['Reels', 'Tips grinder', 8000, 980],
    ['Story', 'Poll menu', 3000, 870],
    ['Foto', 'Foto promo', 4000, 640], // seri 640 ke-5: yang pertama muncul
  ];
  expected.forEach((row, r) => row.forEach((v, k) => assert.equal(c.value(`${'ABCD'[k]}${10 + r}`), v, `sel ${'ABCD'[k]}${10 + r}`)));
  assert.deepEqual(c.spillAt('A10'), {anchor: 'A10', rows: 5, cols: 4});
  assert.deepEqual(c.spillAt('D14'), {anchor: 'A10', rows: 5, cols: 4});
  assert.equal(c.spillAt('E10'), null);
  assert.equal(c.spillAt('A15'), null);
  assert.equal(c.spillAt('C1'), null);
});

test('mode seri SORTN: 0 = maksimal n baris, 1 = tambah baris yang seri dengan baris ke-n', () => {
  const f = (mode: number) => dash({A10: `=SORTN(FILTER(Data!B2:E;Data!A2:A=B1);5;${mode};4;FALSE)`});
  const m0 = f(0);
  assert.deepEqual(m0.spillAt('A10'), {anchor: 'A10', rows: 5, cols: 4});
  const m1 = f(1);
  assert.deepEqual(m1.spillAt('A10'), {anchor: 'A10', rows: 6, cols: 4});
  assert.equal(m1.value('B15'), 'Resep es kopi');
  assert.equal(m1.value('D15'), 640);
  assert.equal(m1.value('A16'), undefined);
});

test('mode 2 membuang baris identik, mode 3 membuang baris dengan kunci sama', () => {
  const data: Cells = {A1: 'x', A2: 'b', B2: '1', A3: 'a', B3: '2', A4: 'b', B4: '1', A5: 'c', B5: '2'};
  const m2 = new Calc({D1: '=SORTN(Data!A2:B5;10;2;1;TRUE)'}, {...id, sheet: 'S'}, {Data: data});
  assert.deepEqual(m2.spillAt('D1'), {anchor: 'D1', rows: 3, cols: 2}); // a, b, c (b/1 ganda dibuang)
  const m3 = new Calc({D1: '=SORTN(Data!A2:B5;10;3;2;TRUE)'}, {...id, sheet: 'S'}, {Data: data});
  assert.deepEqual(m3.spillAt('D1'), {anchor: 'D1', rows: 2, cols: 2}); // satu per nilai kolom 2: 1 dan 2
});

test('FILTER dengan kondisi OR lewat penjumlahan boolean; tanpa hasil => #N/A', () => {
  const c = dash({
    A10: '=FILTER(Data!A2:E;(Data!B2:B15="Reels")+(Data!B2:B15="Carousel")>0)',
    G1: '=FILTER(Data!A2:E;Data!B2:B15="Podcast")',
    G3: '=FILTER(Data!A2:E;Data!B2:B15="Reels";Data!A2:A15=11)',
  });
  assert.deepEqual(c.spillAt('A10'), {anchor: 'A10', rows: 9, cols: 5});
  assert.equal(c.value('B10'), 'Reels');
  assert.equal(c.value('C12'), 'Latte art'); // baris ke-3 hasil: Reels/Carousel berurutan sesuai sheet Data
  assert.deepEqual(c.value('G1'), {err: '#N/A'});
  assert.deepEqual(c.spillAt('G3'), {anchor: 'G3', rows: 3, cols: 5});
});

test('sel di bawah/di atas spill merujuk sel spill dan rentang yang memuat spill', () => {
  const c = dash({
    A10: '=SORTN(FILTER(Data!B2:E;Data!A2:A=B1);5;0;4;FALSE)',
    A16: '=D12*2',
    A17: '=SUM(D10:D14)',
    A18: '=MAX(D10:D20)',
    F1: '=C13+1',
  });
  assert.equal(c.value('A16'), 1960);
  assert.equal(c.value('A17'), 4710);
  assert.equal(c.value('A18'), 1240);
  assert.equal(c.value('F1'), 3001);
});

test('jangkar spill #REF! saat blok terhalang; sel terhalang tetap miliknya', () => {
  const c = dash({A10: '=SORTN(FILTER(Data!B2:E;Data!A2:A=B1);5;0;4;FALSE)', B11: 'x'});
  assert.deepEqual(c.value('A10'), {err: '#REF!'});
  assert.equal(c.spillAt('A10'), null);
  assert.equal(c.value('B11'), 'x');
  assert.equal(c.value('A11'), undefined);
});

test('SORT stabil: menurun, menaik teks tak peka huruf besar, banyak kunci', () => {
  const desc = dash({A10: '=SORT(Data!B2:E9;4;FALSE)'});
  assert.deepEqual([10, 11, 12, 13, 14, 15, 16, 17].map((r) => desc.value(`D${r}`)), [1240, 980, 500, 420, 380, 300, 150, 100]);
  const txt = dash({A10: '=SORT(Data!B2:B15;1;TRUE)'});
  assert.equal(txt.value('A10'), 'Carousel');
  assert.equal(txt.value('A23'), 'Story');
  const multi = dash({A10: '=SORT(Data!A2:E15;1;FALSE;5;TRUE)'});
  assert.equal(multi.value('A10'), 12);
  assert.equal(multi.value('E10'), 300); // minggu 12 dulu, interaksi terkecil dulu
  assert.equal(multi.value('A18'), 11);
  assert.equal(multi.value('E18'), 100);
});

test('SORTN tanpa argumen lain: n=1 => skalar; rentang telanjang mengalir', () => {
  const c = dash({C1: '=SORTN(Data!D2:D15)', A10: '=Data!B2:B4', A20: '=Data!D2:E3*2'});
  assert.equal(c.value('C1'), 1000);
  assert.equal(c.spillAt('C1'), null);
  assert.deepEqual(c.spillAt('A10'), {anchor: 'A10', rows: 3, cols: 1});
  assert.equal(c.value('A12'), 'Story');
  assert.deepEqual(c.spillAt('A20'), {anchor: 'A20', rows: 2, cols: 2});
  assert.equal(c.value('B21'), 600);
});

test('operasi array dengan broadcast: skalar, vektor seukuran, dimensi tak cocok => #VALUE!', () => {
  const c = dash({
    A10: '=(Data!D2:D4>4000)*1',
    C1: '=SUM((Data!D2:D4>4000)*(Data!E2:E4))',
    C2: '=Data!D2:D4+Data!E2:E5',
  });
  assert.deepEqual(c.spillAt('A10'), {anchor: 'A10', rows: 3, cols: 1});
  assert.equal(c.value('A10'), 1);
  assert.equal(c.value('A11'), 1);
  assert.equal(c.value('A12'), 0);
  assert.equal(c.value('C1'), 800);
  assert.deepEqual(c.value('C2'), {err: '#VALUE!'});
});

test('rumus di sheet Data merujuk sel sendiri tanpa nama sheet', () => {
  const data = makeData();
  data.F2 = '=E2*2';
  data.F3 = '=SUM(E2:E3)';
  const c = new Calc({C1: '=Data!F2+Data!F3'}, {...id, sheet: 'Dashboard'}, {Data: data});
  assert.equal(c.value('C1'), 1000 + 800);
});

test('IFERROR pada array dan siklus antar-sheet tidak membuat loop', () => {
  const c = new Calc({A1: '=Data!A1'}, {...id, sheet: 'Dashboard'}, {Data: {A1: '=Dashboard!A1'}});
  assert.ok(isErr(c.value('A1')));
  const d = dash({A10: '=IFERROR(FILTER(Data!A2:E;Data!B2:B15="Podcast");"kosong")'});
  assert.equal(d.value('A10'), 'kosong');
});

test('kecepatan: 100 SUMIFS lintas sheet (Data 60x6) di bawah 50 ms', () => {
  const data: Cells = {A1: 'Minggu', B1: 'Format', C1: 'Judul', D1: 'Jangkauan', E1: 'Interaksi', F1: 'Catatan'};
  const fm = ['Reels', 'Carousel', 'Story', 'Foto'];
  for (let i = 0; i < 59; i++) {
    const r = i + 2;
    data[`A${r}`] = String(1 + (i % 12));
    data[`B${r}`] = fm[i % 4];
    data[`C${r}`] = `Judul ${i}`;
    data[`D${r}`] = String(1000 + i * 37);
    data[`E${r}`] = String(100 + i * 5);
    data[`F${r}`] = 'x';
  }
  const best = (() => {
    let b = Infinity;
    for (let run = 0; run < 4; run++) {
      const cells: Cells = {};
      for (let k = 0; k < 100; k++) cells[`A${k + 1}`] = `=SUMIFS(Data!E:E;Data!A:A;${1 + (k % 12)};Data!B:B;"${fm[k % 4]}")`;
      const calc = new Calc(cells, {...id, sheet: 'Dashboard'}, {Data: data});
      const t0 = performance.now();
      for (let k = 0; k < 100; k++) calc.value(`A${k + 1}`);
      b = Math.min(b, performance.now() - t0);
    }
    return b;
  })();
  assert.ok(best < 50, `terlalu lambat: ${best.toFixed(1)} ms`);
});

test('formatNumber locale id', () => {
  const f = (v: number, k: Parameters<typeof formatNumber>[1]) => formatNumber(v, k, id);
  assert.equal(f(1240, 'int'), '1.240');
  assert.equal(f(1234567, 'int'), '1.234.567');
  assert.equal(f(-1240, 'int'), '-1.240');
  assert.equal(f(999.5, 'int'), '1.000');
  assert.equal(f(12.35, 'dec1'), '12,4');
  assert.equal(f(12, 'dec1'), '12,0');
  assert.equal(f(0.081, 'pct0'), '8%');
  assert.equal(f(0.081, 'pct1'), '8,1%');
  assert.equal(f(-0.0605, 'pct1'), '-6,1%');
  assert.equal(f(48200, 'k1'), '48,2 rb');
  assert.equal(f(3900, 'k1'), '3,9 rb');
  assert.equal(f(1000, 'k1'), '1,0 rb');
  assert.equal(f(950, 'k1'), '950');
  assert.equal(f(950.5, 'k1'), '950,5');
  assert.equal(f(0.12, 'delta0'), '▲ 12%');
  assert.equal(f(-0.05, 'delta0'), '▼ 5%');
  assert.equal(f(0, 'delta0'), '0%');
  assert.equal(f(0.004, 'delta0'), '0%');
});

test('formatNumber locale en', () => {
  const en = {decimalComma: false};
  const f = (v: number, k: Parameters<typeof formatNumber>[1]) => formatNumber(v, k, en);
  assert.equal(f(1240, 'int'), '1,240');
  assert.equal(f(1234567, 'int'), '1,234,567');
  assert.equal(f(12.35, 'dec1'), '12.4');
  assert.equal(f(0.081, 'pct1'), '8.1%');
  assert.equal(f(0.081, 'pct0'), '8%');
  assert.equal(f(48200, 'k1'), '48.2 K');
  assert.equal(f(950.5, 'k1'), '950.5');
  assert.equal(f(0.12, 'delta0'), '▲ 12%');
  assert.equal(f(-0.05, 'delta0'), '▼ 5%');
  assert.equal(display(0.5, en), '0.5');
});

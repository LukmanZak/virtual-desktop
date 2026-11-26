import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, display} from '../src/engine/formula';
import {shiftFormula} from '../src/engine/fill';
import {FORMULA, SISWA, baseCells} from '../src/episodes/rapor/data';

const opts = {decimalComma: true};

// Hitungan terpisah (tanpa evaluator) sebagai pembanding.
const ref = SISWA.map((s) => {
  const avg = Math.round((s.nilai.reduce((a, b) => a + b, 0) / 5) * 10) / 10;
  return {avg};
}).map((x, _i, all) => ({
  avg: x.avg,
  rank: 1 + all.filter((y) => y.avg > x.avg).length,
  pred: x.avg >= 90 ? 'A' : x.avg >= 80 ? 'B' : x.avg >= 70 ? 'C' : 'D',
}));

test('rumus rapor: rata-rata, peringkat (seri sama), predikat', () => {
  const cells = baseCells();
  SISWA.forEach((_s, i) => {
    const r = i + 2;
    cells[`H${r}`] = shiftFormula(FORMULA.rata, i, 0);
    cells[`I${r}`] = shiftFormula(FORMULA.rank, i, 0);
    cells[`J${r}`] = shiftFormula(FORMULA.predikat, i, 0);
  });
  const calc = new Calc(cells, opts);
  SISWA.forEach((_s, i) => {
    const r = i + 2;
    assert.equal(calc.value(`H${r}`), ref[i].avg, `rata-rata baris ${r}`);
    assert.equal(calc.value(`I${r}`), ref[i].rank, `peringkat baris ${r}`);
    assert.equal(calc.value(`J${r}`), ref[i].pred, `predikat baris ${r}`);
  });
  // Hana dan Irfan sama-sama 82,0 -> sama-sama peringkat 6, berikutnya 8
  assert.equal(calc.value('I9'), 6);
  assert.equal(calc.value('I10'), 6);
  assert.equal(calc.value('I4'), 8);
  assert.equal(display(calc.value('H2'), opts), '88,2');
});

test('shiftFormula menggeser relatif dan mengunci $', () => {
  assert.equal(shiftFormula('=RANK(H2;$H$2:$H$11)', 3, 0), '=RANK(H5;$H$2:$H$11)');
  assert.equal(shiftFormula('=ROUND(AVERAGE(C2:G2);1)', 1, 0), '=ROUND(AVERAGE(C3:G3);1)');
  assert.equal(shiftFormula('=IF(A1="A1";B1;0)', 2, 1), '=IF(B3="A1";C3;0)');
  assert.equal(shiftFormula('=SUM(A1:A3)', 0, 2), '=SUM(C1:C3)');
});

test('locale: desimal koma, fungsi tak dikenal, pembagian nol, siklus', () => {
  const c = new Calc({A1: '1,5', A2: '2', A3: '=A1+A2', A4: '=FOO(A1)', A5: '=1/0', A6: '=A6+1', A7: '=ROUND(2,5;0)'}, opts);
  assert.equal(c.value('A3'), 3.5);
  assert.deepEqual(c.value('A4'), {err: '#NAME?'});
  assert.deepEqual(c.value('A5'), {err: '#DIV/0!'});
  assert.deepEqual(c.value('A6'), {err: '#REF!'});
  assert.equal(c.value('A7'), 3); // setengah dibulatkan menjauhi nol, seperti Sheets
  assert.equal(display(3.5, opts), '3,5');
  assert.equal(display(3.5, {decimalComma: false}), '3.5');
});

test('IFS tanpa kondisi benar -> #N/A, COUNT/MAX/MIN', () => {
  const c = new Calc({A1: '5', A2: '9', A3: 'x', B1: '=IFS(A1>10;"a")', B2: '=COUNT(A1:A3)', B3: '=MAX(A1:A3)', B4: '=MIN(A1:A3)'}, opts);
  assert.deepEqual(c.value('B1'), {err: '#N/A'});
  assert.equal(c.value('B2'), 2);
  assert.equal(c.value('B3'), 9);
  assert.equal(c.value('B4'), 5);
});

test('VLOOKUP persis: indeks menunjuk kolom ke-n dari kiri; kolom disisipkan -> kolom lain', () => {
  const menu = {A1: 'Nama', B1: 'Kode', C1: 'Harga', A2: 'Latte', B2: 'LT01', C2: '28000', A3: 'Kopi Susu', B3: 'KS01', C3: '25000'};
  const sisip = {A1: 'Nama', B1: 'Kode', C1: 'HPP', D1: 'Harga', A2: 'Latte', B2: 'LT01', C2: '11000', D2: '28000', A3: 'Kopi Susu', B3: 'KS01', C3: '9500', D3: '25000'};
  const input = {A1: 'ks01', B1: '=VLOOKUP(A1;Menu!B:C;2;FALSE)', C1: '=VLOOKUP(A1;Menu!B:D;2;FALSE)', D1: '=VLOOKUP(A1;Menu!B:C;3;FALSE)', E1: '=VLOOKUP("XX01";Menu!B:C;2;FALSE)'};
  const a = new Calc(input, {...opts, sheet: 'Input'}, {Input: input, Menu: menu});
  assert.equal(a.value('B1'), 25000, 'huruf besar-kecil tidak dibedakan');
  assert.deepEqual(a.value('D1'), {err: '#REF!'});
  assert.deepEqual(a.value('E1'), {err: '#N/A'});
  const b = new Calc(input, {...opts, sheet: 'Input'}, {Input: input, Menu: sisip});
  assert.equal(b.value('C1'), 9500, 'indeks 2 di rentang B:D = HPP');
});

test('XLOOKUP: ambil ke kiri, rujukan tabel, missing_value, dan #N/A ikut ke SUM', () => {
  const menu = {A1: 'Nama', B1: 'Kode', C1: 'HPP', D1: 'Harga', A2: 'Latte', B2: 'LT01', C2: '11000', D2: '28000', A3: 'Kopi Susu', B3: 'KS01', C3: '9500', D3: '25000'};
  const tables = {Menu: {sheet: 'Menu', range: 'A1:D4'}};
  const input: Record<string, string> = {
    A1: 'LT01', B1: '=XLOOKUP(A1;Menu[Kode];Menu[Nama])', C1: '=XLOOKUP(A1;Menu[Kode];Menu[Harga])',
    A2: 'CB01', B2: '=XLOOKUP(A2;Menu[Kode];Menu[Nama];"Belum di menu")', C2: '=XLOOKUP(A2;Menu[Kode];Menu[Harga];0)', D2: '=XLOOKUP(A2;Menu[Kode];Menu[Harga])',
    E1: '=SUM(C1:C2)', E2: '=SUM(C1;D2)',
  };
  const c = new Calc(input, {...opts, sheet: 'Input', tables}, {Input: input, Menu: menu});
  assert.equal(c.value('B1'), 'Latte');
  assert.equal(c.value('C1'), 28000);
  assert.equal(c.value('B2'), 'Belum di menu');
  assert.equal(c.value('C2'), 0);
  assert.deepEqual(c.value('D2'), {err: '#N/A'});
  assert.equal(c.value('E1'), 28000);
  assert.deepEqual(c.value('E2'), {err: '#N/A'});
});

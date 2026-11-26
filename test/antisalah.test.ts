// Long 1 "Sheet input anti-salah": angka cerita dihitung mesin rumus dan cocok dengan narasi.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {LALU_QTY, NEW, TABLE_LALU, answerIni, answerLalu, hargaOf, laluPaste, laluPromo, laporanCells, totalAt} from '../src/episodes/antisalah/data';
import {antisalah} from '../src/episodes/antisalah/script';

test('bab 1: SUMIFS latte Jakarta minggu lalu = jumlah kotak Jakarta baris Latte', () => {
  assert.equal(answerLalu(), LALU_QTY.Jakarta[0].reduce((a, b) => a + b, 0));
});

test('bab 1: SUM kolom yang memuat baris TOTAL jadi dua kali lipat', () => {
  const lap = laporanCells('cantik');
  const c = new Calc({...lap, J6: '=SUM(B4:B9)'}, {decimalComma: true, sheet: 'Laporan'}, {Laporan: lap});
  assert.equal(c.value('J6'), 2 * (c.value('B9') as number));
});

test('bab 1: laporan versi rumus membaca tabel Penjualan dengan angka yang sama', () => {
  const pj = {...laluPaste(), ...laluPromo(), A1: 'Tanggal', B1: 'Cabang', C1: 'Produk', D1: 'Jumlah', E1: 'Promo'};
  const cantik = laporanCells('cantik');
  const rumus = laporanCells('rumus');
  const c = new Calc(rumus, {decimalComma: true, sheet: 'Laporan', tables: {Penjualan: {sheet: 'Penjualan', range: TABLE_LALU}}}, {Penjualan: pj, Laporan: rumus});
  for (const ref of ['B4', 'H8', 'C12', 'G20', 'D24']) assert.equal(c.value(ref), Number(cantik[ref]), ref);
});

test('bab 2: rumus yang sama memberi 97 -> 260 -> 300 seiring isian dirapikan', () => {
  assert.equal(answerIni({}), 97);
  assert.equal(answerIni({cabang: true}), 260);
  assert.equal(answerIni({cabang: true, jumlah: true}), 300);
});

test('bab 3: omzet benar -> anjlok > separuh (HPP) -> benar -> #N/A -> benar -> + cold brew; bab 4 naik 360.000', () => {
  const x = totalAt('xlookup') as number;
  assert.equal(totalAt('vlookup'), x);
  assert.ok((totalAt('hpp') as number) < x / 2, 'HPP tersisip: omzet anjlok lebih dari separuh');
  assert.equal(totalAt('manual'), x - 1000 * 41, 'satu harga latte salah ketik 27.000');
  assert.deepEqual(totalAt('na'), {err: '#N/A'});
  assert.equal(totalAt('bawaan'), x, 'cold brew belum di menu: harga 0');
  assert.equal(totalAt('coldbrew'), x + 9 * 32000);
  assert.equal(totalAt('baru'), (totalAt('coldbrew') as number) + NEW.jumlah * hargaOf('Matcha Latte'));
  assert.equal(NEW.jumlah * hargaOf('Matcha Latte'), 360000);
});

test('episode Antisalah: landscape saja, ±9–10 menit, satu klip suara per adegan', () => {
  assert.deepEqual(antisalah.formats, ['16x9']);
  const min = antisalah.duration / 30 / 60;
  assert.ok(min > 8.5 && min < 10.5, `durasi ${min.toFixed(2)} menit`);
  assert.equal(antisalah.voice?.length, 47);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {CB_JUMLAH, COLD_BREW, LATTE_ROW, PRODUK, ROWS, STEPS, calcAt} from '../src/episodes/xlookup/data';

// pembanding tanpa evaluator
const X = ROWS.reduce((s, r) => s + r.p.harga * r.jumlah, 0);
const HPP = ROWS.reduce((s, r) => s + r.p.hpp * r.jumlah, 0);

test('xlookup: deret omzet X -> HPP -> X -> #N/A -> X -> X + cold brew (mesin rumus)', () => {
  assert.equal(STEPS.awal, X);
  assert.equal(STEPS.hpp, HPP);
  assert.equal(STEPS.xlookup, X);
  assert.deepEqual(STEPS.na, {err: '#N/A'});
  assert.equal(STEPS.bawaan, X);
  assert.equal(STEPS.coldbrew, X + COLD_BREW.harga * CB_JUMLAH);
});

test('xlookup: "anjlok lebih dari separuh" jujur untuk jumlah berapa pun', () => {
  assert.ok((STEPS.hpp as number) / X < 0.5, `rasio ${(STEPS.hpp as number) / X}`);
  for (const p of PRODUK) assert.ok(p.hpp / p.harga < 0.5, p.nama);
});

test('xlookup: sel yang dibongkar di layar', () => {
  assert.equal(calcAt('hpp').value(`D${LATTE_ROW}`), 11000, 'latte "cuma sebelas ribu"');
  assert.equal(calcAt('xlookup').value(`D${LATTE_ROW}`), 28000);
  assert.equal(calcAt('xlookup').value(`C${LATTE_ROW}`), 'Latte', 'ambil ke kiri');
  assert.deepEqual(calcAt('na').value('C18'), {err: '#N/A'});
  assert.equal(calcAt('bawaan').value('C18'), 'Belum di menu');
  assert.equal(calcAt('bawaan').value('D18'), 0);
  assert.equal(calcAt('coldbrew').value('C18'), 'Cold Brew');
  assert.equal(calcAt('coldbrew').value('D18'), 32000);
});

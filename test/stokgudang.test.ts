// Episode StokGudang (Long 4): angka benang merah sesuai naskah/long-4-stok-gudang-otomatis.md (data khusus episode ini).
import test from 'node:test';
import assert from 'node:assert/strict';
import {ANGKA, BELI, DUP, F_BELANJA, F_STATUS, F_TITIK, LAST_B, MINUS_SALAH, NM, ROW_BARU, ROW_SALAH, TUTUP_ROWS, calcAll} from '../src/episodes/stokgudang/data';
import {Calc} from '../src/engine/formula';
import {KEYS, S, stokGudang, subWords} from '../src/episodes/stokgudang/script';

test('stokgudang: angka benang merah', () => {
  assert.equal(NM, 56);
  assert.equal(ROW_BARU, 58);
  assert.equal(ANGKA.gelasAwal, 182);
  assert.equal(ANGKA.gelasBandung, 162);
  assert.equal(ANGKA.gelas, 62);
  assert.equal(ANGKA.tutupMinus, -64);
  assert.equal(ANGKA.tutup, 36);
  assert.equal(ANGKA.hari, 15);
  assert.equal(ANGKA.hariSore, 16);
  assert.equal(ANGKA.gelasTitik, 84);
  assert.equal(ANGKA.tutupTitik, 58);
  assert.equal(ANGKA.gelasSore, 262);
  assert.equal(ANGKA.tutupSore, 186);
});

test('stokgudang: kode kembar 10 -> 0, daftar belanja 6 -> 4, baris salah catat', () => {
  assert.deepEqual(DUP, {sebelum: 10, sesudah: 0});
  assert.deepEqual(BELI, {sebelum: 6, sesudah: 4});
  assert.equal(TUTUP_ROWS.length, 3);
  assert.ok(TUTUP_ROWS.includes(ROW_SALAH));
  assert.deepEqual(MINUS_SALAH, [44]);
  assert.ok(LAST_B > NM);
});

test('stokgudang: rumus yang tampil di layar dievaluasi mesin rumus', () => {
  assert.match(F_TITIK(2), /ROUNDUP/);
  assert.match(F_STATUS(2), /Beli Lagi/);
  assert.match(F_BELANJA, /SORT\(FILTER/);
  assert.ok(calcAll({bandung: true, betul: true}));
  const c2 = new Calc({A1: '2,01', A2: '=ROUNDUP(A1;0)', A3: '=ROUNDUP(0,0001;0)'}, {decimalComma: true});
  assert.equal(c2.value('A2'), 3);
  assert.equal(c2.value('A3'), 1);
});

test('stokgudang: episode 16x9, tanpa meme/badge bernomor, suara semua adegan terpasang', () => {
  assert.deepEqual(stokGudang.formats, ['16x9']);
  assert.equal(stokGudang.events.filter((e) => e.k === 'meme').length, 0);
  assert.equal(stokGudang.voice?.length, KEYS.length);
  const starts = KEYS.map((k) => S[k]);
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] > starts[i - 1], `adegan ${KEYS[i]} setelah ${KEYS[i - 1]}`);
  for (const e of stokGudang.events.filter((e) => e.k === 'badge')) assert.doesNotMatch(String(e.title), /\d\s*\/\s*\d/);
});

test('stokgudang: subtitle menggabungkan angka yang diucapkan jadi digit', () => {
  const ws = 'pk nol nol delapan stok seratus enam puluh dua'.split(' ').map((w, i) => ({w, t0: i, t1: i + 1}));
  assert.deepEqual(subWords(ws).map((w) => w.w), ['PK-008', 'stok', '162']);
});

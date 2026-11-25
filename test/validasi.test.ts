import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {invalidFor} from '../src/apps/sheets/state';
import {answerSteps, BAD_CABANG, BAD_JUMLAH} from '../src/episodes/validasi/data';

test('Validasi: SUMIFS yang sama memberi 97 -> 260 -> 300 seiring isian dirapikan', () => {
  assert.deepEqual(answerSteps(), {awal: 97, dropdown: 260, angka: 300});
});

test('Validasi: kriteria SUMIFS tidak memangkas spasi, tidak peka huruf besar, dan melewati teks', () => {
  const cells = {A1: 'Jakarta', A2: 'Jakarta ', A3: 'jakarta', A4: 'jkt', A5: 'Jakarta', B1: '10', B2: '20', B3: '30', B4: '40', B5: '40 cup', C1: '=SUMIFS(B1:B5;A1:A5;"Jakarta")'};
  const v = new Calc(cells, {decimalComma: true}).value('C1');
  assert.equal(v, 40); // 10 (Jakarta) + 30 (jakarta); "Jakarta " dan "40 cup" tidak ikut
});

test('Validasi: aturan validasi menandai isian yang salah', () => {
  const list = {range: 'B3:B30', kind: 'list' as const, options: ['Bandung', 'Jakarta', 'Yogyakarta'], t: 0};
  for (const b of BAD_CABANG) assert.equal(invalidFor(list, b.r.ketik), true, b.r.ketik);
  assert.equal(invalidFor(list, 'Jakarta'), false);
  const num = {range: 'D3:D30', kind: 'number' as const, min: 0, t: 0};
  assert.equal(invalidFor(num, BAD_JUMLAH[0].r.jumlahKetik), true);
  assert.equal(invalidFor(num, '40'), false);
  assert.equal(invalidFor(num, '-3'), true);
  assert.equal(BAD_CABANG.length, 4);
});

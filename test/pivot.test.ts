// Episode Pivot (L1-4): data 5.025 baris, pivot dibandingkan dengan mesin rumus, dan syarat jujur jawaban "paling sepi".
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {formatNumber} from '../src/engine/formula';
import {CABANG, DATA, DAYS, LAST_ROW, MONTH_LABELS, SALES, TABLE, TABLE_RANGE, answerRef, dataCells, lowest, pivot, pivotCells, pivotGrandRow} from '../src/episodes/pivot/data';
import {S, pivot as ep} from '../src/episodes/pivot/script';
import vo from '../src/episodes/pivot/vo.json';
import words from '../src/episodes/pivot/words.json';

const cells = dataCells();
/** evaluasi rumus lewat mesin rumus: rumus ditaruh di sel kosong J1 tab Data, lalu nilainya dibaca */
const calc = {
  evaluate: (formula: string) => {
    const c = {...cells, J1: formula};
    return new Calc(c, {decimalComma: true, sheet: DATA, tables: {[TABLE]: {sheet: DATA, range: TABLE_RANGE}}}, {[DATA]: c}).value('J1');
  },
};

test('pivot: 5.025 baris = 335 hari × 3 cabang × 5 produk, 11 bulan', () => {
  assert.equal(DAYS.length, 335);
  assert.equal(SALES.length, 5025);
  assert.equal(LAST_ROW, 5026);
  assert.equal(MONTH_LABELS.length, 11);
  assert.equal(DAYS[0].tgl, '01/12/2025');
  assert.equal(DAYS[DAYS.length - 1].tgl, '31/10/2026');
  for (const s of SALES) assert.equal(s.omzet, s.harga * s.jumlah);
});

test('pivot: sel pivot harian = SUMIFS mesin rumus (contoh beberapa hari)', () => {
  const p = pivot('hari');
  for (const i of [0, 40, 70, 75, 200, 334]) {
    CABANG.forEach((cab, j) => {
      const v = calc.evaluate(`=SUMIFS(${TABLE}[Omzet]; ${TABLE}[Tanggal]; "${p.rows[i]}"; ${TABLE}[Cabang]; "${cab}")`);
      assert.equal(v, p.cells[i][j], `${p.rows[i]} ${cab}`);
    });
  }
  assert.equal(calc.evaluate(`=SUM(${TABLE}[Omzet])`), p.grand, 'Grand Total = SUM seluruh Omzet');
});

test('pivot: total per bulan = jumlah total harian; filter promo = SUMIFS Promo FALSE', () => {
  const h = pivot('hari');
  const b = pivot('bulan');
  assert.equal(b.grand, h.grand);
  const f = pivot('bulan', true);
  CABANG.forEach((cab, j) => {
    const v = calc.evaluate(`=SUMIFS(${TABLE}[Omzet]; ${TABLE}[Cabang]; "${cab}"; ${TABLE}[Promo]; FALSE)`);
    assert.equal(v, f.colTot[j], `tanpa promo ${cab}`);
  });
});

test('pivot: jawaban jujur, Jakarta · Feb 2026 paling sepi dengan DAN tanpa filter, turun >= 35%', () => {
  for (const tanpaPromo of [false, true]) {
    const p = pivot('bulan', tanpaPromo);
    const lo = lowest(p);
    assert.equal(lo.row, 'Feb 2026');
    assert.equal(lo.col, 'Jakarta');
    const jk = p.cells.map((r) => r[1]);
    const avg = jk.reduce((a, x) => a + x, 0) / jk.length;
    assert.ok(1 - lo.v / avg >= 0.35, `turun ${(100 * (1 - lo.v / avg)).toFixed(1)}%`);
  }
  // Yogyakarta tetap cabang terkecil secara keseluruhan (seperti L1-1)
  const all = pivot('bulan');
  assert.ok(all.colTot[2] < all.colTot[0] && all.colTot[2] < all.colTot[1]);
  assert.equal(answerRef(), 'C5');
});

test('pivot: tata letak tab pivot per tahap', () => {
  assert.equal(pivotCells('baris').A1, 'Tanggal');
  assert.equal(pivotCells('baris')[`A${pivotGrandRow('baris')}`], 'Grand Total');
  assert.equal(pivotGrandRow('nilai'), 338, '335 baris tanggal + 2 kepala + Grand Total');
  assert.equal(pivotGrandRow('bulan'), 14);
  const f = pivotCells('filter');
  assert.equal(f.A5, 'Feb 2026');
  assert.equal(f.C2, 'Jakarta');
  assert.equal(Number(f.C5), lowest(pivot('bulan', true)).v);
  assert.equal(formatNumber(Number(f.C5), 'jt1', {decimalComma: true}), '61,4 jt');
});

test('pivot: adegan dari rekaman, wajah sinkron dengan suara', () => {
  const keys = Object.keys(vo);
  assert.deepEqual(keys, ['hook', 'tanya', 'buat', 'susun', 'rehook', 'kelompok', 'filter', 'jawaban', 'cta']);
  const w = words as Record<string, {w: string; t0: number; t1: number}[]>;
  for (const k of keys) {
    const d = (vo as Record<string, {dur: number}>)[k].dur;
    assert.ok(w[k].length > 0, k);
    assert.ok(w[k][w[k].length - 1].t1 <= d + 0.01, `${k}: kata terakhir di dalam klip`);
  }
  // hook dan tanya bersambung (wajah tidak terputus)
  assert.ok(Math.abs(S.tanya - (S.hook + (vo as Record<string, {dur: number}>).hook.dur)) < 1e-9);
  // klip wajah mulai tepat bersama suara adegannya
  const faces = ep.events.filter((e) => e.k === 'face');
  assert.equal(faces.length, 3);
  for (const fe of faces) for (const c of fe.clips) {
    const k = /face-(\w+)\.mp4/.exec(c.src)![1];
    const v = ep.voice!.find((x) => x.file.endsWith(`/${k}.wav`))!;
    assert.equal(c.at, v.t, `wajah ${k} mulai bersama suaranya`);
    assert.equal(c.d, v.d, `wajah ${k} sepanjang suaranya`);
  }
});

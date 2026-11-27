// Episode Pivot (L1-4): data 5.025 baris, pivot dibandingkan dengan mesin rumus, dan syarat jujur jawaban "paling sepi".
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {formatNumber} from '../src/engine/formula';
import {CABANG, DATA, DAYS, LAST_ROW, MONTH_LABELS, SALES, TABLE, TABLE_RANGE, answerRef, dataCells, lowest, pivot, pivotCells, pivotGrandRow} from '../src/episodes/pivot/data';
import {KEYS, S, pivot as ep, subWords} from '../src/episodes/pivot/script';
import vo from '../src/episodes/pivot/vo.json';
import voice from '../src/episodes/pivot/voice.json';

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

test('pivot: suara Achird per adegan, tanpa wajah/rekaman', () => {
  const v = vo as Record<string, {dur: number}>;
  assert.equal(voice.voice, 'Achird');
  assert.deepEqual(voice.scenes.map((x) => x.key), [...KEYS]);
  assert.deepEqual(Object.keys(v).sort(), [...KEYS].sort());
  assert.equal(ep.events.filter((e) => e.k === 'face').length, 0, 'tidak ada video wajah');
  assert.equal(ep.voice!.length, KEYS.length);
  for (const k of KEYS) {
    const a = ep.voice!.find((x) => x.file === `audio/pivot/vo/${k}.wav`)!;
    assert.ok(a, k);
    assert.equal(a.t, Math.round(S[k] * 30), `${k} mulai di S[${k}]`);
    assert.ok(Math.abs(a.d - v[k].dur * 30) <= 1, `${k} sepanjang suaranya`);
  }
  // adegan tidak bertumpuk
  for (let i = 1; i < KEYS.length; i++) assert.ok(S[KEYS[i]] >= S[KEYS[i - 1]] + v[KEYS[i - 1]].dur, KEYS[i]);
  // narasi menulis angka sebagai kata (dibaca benar oleh TTS)
  for (const x of voice.scenes) assert.ok(!/\d/.test(x.narration), `${x.key}: angka harus ditulis sebagai kata`);
});

test('pivot: subtitle menampilkan angka sebagai digit', () => {
  const w = (s: string) => s.split(' ').map((x, i) => ({w: x, t0: i, t1: i + 1}));
  assert.deepEqual(subWords(w('ada lima ribu baris,')).map((x) => x.w), ['ada', '5.000', 'baris,']);
  const r = subWords(w('jadi tiga puluh tiga rumus. tiga cabang'));
  assert.deepEqual(r.map((x) => x.w), ['jadi', '33', 'rumus.', 'tiga', 'cabang']);
  assert.deepEqual([r[1].t0, r[1].t1], [1, 4]);
  assert.deepEqual(subWords(w('sudah jadi sebelas deh!')).map((x) => x.w), ['sudah', 'jadi', '11', 'deh!']);
  assert.deepEqual(subWords(w('tinggal sepuluh menit')).map((x) => x.w), ['tinggal', '10', 'menit']);
});

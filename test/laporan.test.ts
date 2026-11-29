// Long 2 "Dari Data ke Laporan": syarat jujur data (benang merah antarbab), rumus QUERY dengan sel F1, aturan
// conditional formatting yang salah/benar, color scale, layar meme polos, dan durasi versi long.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, isErr, type V} from '../src/engine/formula';
import {cfColor, type CfDraft} from '../src/apps/sheets/cf';
import {parseRange, refStr} from '../src/engine/a1';
import {
  BERGANTI,
  DATA,
  FORMULA_F1,
  FORMULA_KECIL,
  FORMULA_TUKAR,
  JKT_FEB,
  LAPORAN,
  LAST,
  PAGI,
  PV_BODY,
  PIVOT,
  ROWS,
  RULE_DOBEL,
  RULE_E1,
  RULE_MERAH,
  TARGET,
  belum,
  capaian,
  dataCells,
  expectedFor,
  formula,
  lowest,
  omzet,
  pivot,
  pivotCells,
  porsiJakarta,
  soreCells,
  targetCells,
} from '../src/episodes/laporan/data';
import {MONTH_LABELS} from '../src/episodes/pivot/data';

const grid = (calc: Calc, cols = ['A', 'B']): V[][] => {
  const sp = calc.spillAt('A1');
  if (!sp) return [[calc.value('A1')]];
  const out: V[][] = [];
  for (let r = 1; r <= sp.rows; r++) out.push(cols.slice(0, sp.cols).map((c) => calc.value(`${c}${r}`)));
  return out;
};
const lap = (f: string, extra: Record<string, string> = {}, sore = false) => {
  const data = sore ? {...dataCells(), ...soreCells()} : dataCells();
  const cells = {A1: f, ...extra};
  return new Calc(cells, {decimalComma: true, sheet: LAPORAN}, {[DATA]: data, [LAPORAN]: cells});
};

test('laporan: pagi 5.010 baris; Jakarta · Feb terendah (tanpa filter, tanpa promo, sore)', () => {
  assert.equal(PAGI.length, 5010);
  for (const o of [{group: 'bulan' as const}, {group: 'bulan' as const, tanpaPromo: true}, {group: 'bulan' as const, tanpaPromo: true, sore: true}]) {
    const lo = lowest(pivot(o));
    assert.equal(lo.row, 'Feb 2026');
    assert.equal(lo.col, 'Jakarta');
  }
});

test('laporan: porsi Jakarta (% of row total) Feb ±25%, bulan lain ±38–40% ("hampir empat puluh persen")', () => {
  const p = porsiJakarta();
  const feb = MONTH_LABELS.indexOf('Feb 2026');
  assert.ok(p[feb] > 0.245 && p[feb] < 0.265, `Feb ${p[feb]}`);
  p.forEach((v, i) => {
    if (i !== feb) assert.ok(v > 0.37 && v < 0.41, `${MONTH_LABELS[i]} ${v}`);
  });
});

test('laporan: pivot per hari pagi = 334 baris (narasi "tiga ratus tiga puluh empat"), per bulan 11', () => {
  const c = pivotCells('nilai');
  assert.equal(c.A336, '30/10/2026');
  assert.equal(c.A337, 'Grand Total');
  assert.equal(pivotCells('bulan').A14, 'Grand Total');
});

test('laporan: QUERY dengan sel F1 = laporan Jakarta; Bandung berbeda; huruf kecil kosong; klausa tertukar galat', () => {
  const jkt = grid(lap(FORMULA_F1, {F1: 'Jakarta'}));
  assert.deepEqual(jkt, grid(lap(formula('label'))));
  assert.deepEqual(jkt.slice(1), expectedFor('Jakarta', 'label'));
  assert.deepEqual(grid(lap(FORMULA_F1, {F1: 'Bandung'})).slice(1), expectedFor('Bandung', 'label'));
  assert.equal(grid(lap(FORMULA_KECIL)).length, 1, 'hanya kepala kolom');
  const v = lap(FORMULA_TUKAR).value('A1');
  assert.ok(isErr(v));
});

test('laporan: Americano vs Matcha beda 40.000 pagi, Matcha nyalip sore; angka Matcha sama di QUERY dan Target', () => {
  const pagi = new Map(expectedFor('Jakarta', 'label'));
  const sore = new Map(expectedFor('Jakarta', 'label', true));
  assert.equal(pagi.get('Americano')! - pagi.get('Matcha Latte')!, 40000);
  assert.equal(pagi.get('Matcha Latte'), 21300000);
  assert.ok(sore.get('Matcha Latte')! > sore.get('Americano')!);
  assert.equal(sore.get('Matcha Latte'), 22140000);
  const m = ROWS.find((r) => r.cabang === 'Jakarta' && r.menu === 'Matcha Latte')!;
  assert.equal(omzet(m), pagi.get('Matcha Latte'));
  assert.equal(omzet(m, true), sore.get('Matcha Latte'));
  assert.deepEqual(BERGANTI.map((r) => r.row), [m.row], 'hanya satu baris yang berganti');
});

/** warna baris Target (A..E) dari aturan, pakai mesin rumus */
const targetColors = (rules: CfDraft[]) => {
  const cells = targetCells();
  const calc = new Calc(cells, {decimalComma: true, sheet: TARGET}, {[DATA]: dataCells(), [TARGET]: cells});
  const out: (string | undefined)[][] = [];
  for (let r = 1; r <= LAST - 1; r++) {
    const row: (string | undefined)[] = [];
    for (let c = 0; c < 5; c++) row.push(cfColor(rules, c, r, calc.value(refStr(c, r)) as never, (raw) => calc.evalLoose(raw) as never));
    out.push(row);
  }
  return out;
};
const rule = (value: string): CfDraft => ({id: 'r', range: `A2:E${LAST}`, cond: 'Custom formula is', value, bg: '#ffd6cc'});

test('laporan: =$E2 mewarnai 8 baris penuh, =$E$2 tidak mewarnai apa pun, =$E1 bergeser satu baris', () => {
  const benar = targetColors([rule(RULE_MERAH)]);
  const rowsOn = (g: (string | undefined)[][]) => g.map((row, i) => (row.every((x) => x) ? i + 2 : row.some((x) => x) ? -1 : 0)).filter((x) => x !== 0);
  assert.deepEqual(rowsOn(benar), belum().map((r) => r.row));
  assert.ok(capaian(ROWS[0]) >= 1, 'baris 2 sudah tembus');
  assert.deepEqual(rowsOn(targetColors([rule(RULE_DOBEL)])), []);
  const e1 = rowsOn(targetColors([rule(RULE_E1)]));
  assert.notDeepEqual(e1, rowsOn(benar));
});

test('laporan: color scale pivot (tanpa promo): Jakarta · Feb paling pucat', () => {
  const cells = pivotCells('filter');
  const calc = new Calc(cells, {decimalComma: true, sheet: PIVOT}, {[PIVOT]: cells});
  const d: CfDraft = {id: 's', range: PV_BODY, cond: 'Color scale', value: '', bg: '#8fd3b6'};
  const rg = parseRange(PV_BODY)!;
  const light = (hex: string) => [1, 3, 5].reduce((a, i) => a + parseInt(hex.slice(i, i + 2), 16), 0);
  let best = {ref: '', l: -1};
  for (let r = rg.r0; r <= rg.r1; r++)
    for (let c = rg.c0; c <= rg.c1; c++) {
      const col = cfColor([d], c, r, calc.value(refStr(c, r)) as never, (raw) => calc.evalLoose(raw) as never)!;
      assert.ok(col, `sel ${refStr(c, r)} berwarna`);
      if (light(col) > best.l) best = {ref: refStr(c, r), l: light(col)};
    }
  assert.equal(best.ref, JKT_FEB);
});

test('laporan: layar meme polos, 4 meme, durasi versi long 13–17 menit', async () => {
  const {M, laporan: ep} = await import('../src/episodes/laporan/script');
  const OVER = new Set(['ttl', 'kin', 'cap', 'qcard', 'sub', 'lottie', 'illus', 'kinbg', 'sfx', 'chapter', 'roadmap']);
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 4);
  for (const m of memes) {
    const clash = ep.events.filter((e) => OVER.has(e.k) && e.t < m.t + m.d && e.t + Math.max(e.d, 1) > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
  const end = Math.max(...ep.events.map((e) => e.t + e.d)) / 30;
  assert.ok(end > 13 * 60 && end < 17 * 60, `durasi ${(end / 60).toFixed(1)} menit`);
});

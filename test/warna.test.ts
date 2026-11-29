// Episode Warna (L1-6): syarat jujur data tab Target, aturan conditional formatting yang dievaluasi mesin rumus
// (persen literal, custom formula yang digeser per sel, kunci $), dan layar meme polos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {cfColor, cfNumber, type CfDraft} from '../src/apps/sheets/cf';
import {sheetState} from '../src/apps/sheets/state';
import {BERGANTI, CORAL, DATA, LAST, MINT, RANGE, ROWS, RULE_HIJAU, RULE_LUPA, RULE_MERAH, TARGET, belum, capaian, dataCells, omzet, soreCells, targetCells} from '../src/episodes/warna/data';

const calcFor = (sore = false) => {
  const tc = targetCells();
  const data = sore ? {...dataCells(), ...soreCells()} : dataCells();
  return new Calc(tc, {decimalComma: true, sheet: TARGET}, {[DATA]: data, [TARGET]: tc});
};
const rule = (id: string, range: string, cond: string, value: string, bg: string): CfDraft => ({id, range, cond, value, bg});
/** warna tiap sel A2:E16 -> matriks baris x kolom */
const paint = (calc: Calc, rules: CfDraft[]) =>
  ROWS.map((r) => [0, 1, 2, 3, 4].map((c) => cfColor(rules, c, r.row - 1, calc.value(`${'ABCDE'[c]}${r.row}`), (raw) => calc.evalLoose(raw))));

test('warna: omzet = SUMIFS mesin rumus, capaian sesuai naskah', () => {
  for (const sore of [false, true]) {
    const calc = calcFor(sore);
    for (const r of ROWS) {
      assert.equal(calc.value(`D${r.row}`), omzet(r, sore), `${r.cabang} ${r.menu}`);
      assert.ok(Math.abs((calc.value(`E${r.row}`) as number) - capaian(r, sore)) < 1e-12);
    }
  }
  assert.equal(LAST, 16);
  assert.equal(RANGE, 'A2:E16');
});

test('warna: syarat jujur (8/7 pagi, 7/8 sore, hanya Matcha Latte Jakarta berganti, tidak ada 100,0%)', () => {
  assert.equal(belum().length, 8);
  assert.equal(belum(true).length, 7);
  assert.deepEqual(BERGANTI.map((r) => `${r.cabang} ${r.menu}`), ['Jakarta Matcha Latte']);
  for (const sore of [false, true]) {
    for (const r of ROWS) assert.notEqual((capaian(r, sore) * 100).toFixed(1), '100.0');
    for (const cb of ['Bandung', 'Jakarta', 'Yogyakarta']) assert.ok(belum(sore).some((r) => r.cabang === cb), `${cb} punya baris merah`);
  }
  // angka Jakarta sama dengan laporan L1-5
  const j = (m: string) => ROWS.find((r) => r.cabang === 'Jakarta' && r.menu === m)!;
  assert.equal(omzet(j('Matcha Latte')), 21_300_000);
  assert.equal(omzet(j('Matcha Latte'), true), 22_140_000);
  assert.equal(omzet(j('Americano')), 21_340_000);
  assert.equal(omzet(j('Americano'), true), 22_000_000);
});

test('warna: persen literal dan nilai kotak aturan', () => {
  const calc = calcFor();
  assert.equal(calc.evalLoose('=100%'), 1);
  assert.equal(calc.evalLoose('=50%*4'), 2);
  assert.equal(calc.evalLoose('=-25%'), -0.25);
  assert.equal(cfNumber('100%'), 1);
  assert.equal(cfNumber('0,95'), 0.95);
  assert.equal(cfNumber('abc'), null);
});

test('warna: less than 100% mewarnai 8 sel Capaian saja', () => {
  const calc = calcFor();
  const g = paint(calc, [rule('r1', 'E2:E16', 'Less than', '100%', CORAL)]);
  const hot = g.flatMap((row, i) => row.map((c, j) => (c ? `${'ABCDE'[j]}${ROWS[i].row}` : null))).filter(Boolean);
  assert.deepEqual(hot, belum().map((r) => `E${r.row}`));
});

test('warna: custom formula tanpa $ -> kolom B..E merah semua, kolom A hanya baris belum tembus', () => {
  const calc = calcFor();
  const g = paint(calc, [rule('r1', 'A2:E16', 'Custom formula is', RULE_LUPA, CORAL)]);
  const belumRows = new Set(belum().map((r) => r.row));
  ROWS.forEach((r, i) => {
    assert.equal(g[i][0] === CORAL, belumRows.has(r.row), `A${r.row}`);
    for (let c = 1; c < 5; c++) assert.equal(g[i][c], CORAL, `${'ABCDE'[c]}${r.row} (cek kolom kosong ${'FGHI'[c - 1]})`);
  });
});

test('warna: dengan $ -> 8 baris koral + 7 mint; sore hanya Matcha Latte Jakarta berganti', () => {
  const rules = [rule('r1', 'A2:E16', 'Custom formula is', RULE_MERAH, CORAL), rule('r2', 'A2:E16', 'Custom formula is', RULE_HIJAU, MINT)];
  const pagi = paint(calcFor(), rules);
  const sore = paint(calcFor(true), rules);
  ROWS.forEach((r, i) => {
    const want = capaian(r) < 1 ? CORAL : MINT;
    assert.deepEqual(pagi[i], [want, want, want, want, want], `pagi baris ${r.row}`);
    const wantS = capaian(r, true) < 1 ? CORAL : MINT;
    assert.deepEqual(sore[i], [wantS, wantS, wantS, wantS, wantS], `sore baris ${r.row}`);
  });
  const changed = ROWS.filter((_, i) => pagi[i][0] !== sore[i][0]).map((r) => r.row);
  assert.deepEqual(changed, [BERGANTI[0].row]);
});

test('warna: kejadian panel menghasilkan aturan akhir seperti naskah', async () => {
  const {warna: ep, sheetCfg} = await import('../src/episodes/warna/script');
  const st = sheetState(sheetCfg, ep.events, 'sheets', ep.duration);
  const tab = st.tabs[TARGET];
  assert.deepEqual(
    tab.cfOrder.map((id) => {
      const d = tab.cf[id];
      return [d.range, d.cond, d.value, d.bg];
    }),
    [
      ['A2:E16', 'Custom formula is', RULE_MERAH, CORAL],
      ['A2:E16', 'Custom formula is', RULE_HIJAU, MINT],
    ],
  );
});

test('warna: layar meme polos (tanpa teks/overlay lain, tanpa SFX)', async () => {
  const {M, warna: ep} = await import('../src/episodes/warna/script');
  const OVER = new Set(['ttl', 'kin', 'cap', 'qcard', 'sub', 'lottie', 'illus', 'kinbg', 'sfx', 'cflesson', 'minical']);
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 3);
  for (const m of memes) {
    const clash = ep.events.filter((e) => OVER.has(e.k) && e.t < m.t + m.d && e.t + Math.max(e.d, 1) > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
});

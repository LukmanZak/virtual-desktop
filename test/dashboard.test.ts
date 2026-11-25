// Episode Dashboard: angka di layar dihitung mesin rumus dari tab Data; diperiksa terhadap hitungan terpisah dari data mentah.
import test from 'node:test';
import assert from 'node:assert/strict';
import {sheetState} from '../src/apps/sheets/state';
import {Calc, display} from '../src/engine/formula';
import {dashboard, SCENE_STARTS as S, sheetCfg} from '../src/episodes/dashboard/script';
import {FORMAT, MINGGU, POSTS} from '../src/episodes/dashboard/data';
import {sec} from '../src/core/format';

const at = (t: number) => {
  const f = sec(t);
  const st = sheetState(sheetCfg, dashboard.events, 'sheets', f);
  const calc = new Calc(st.sheets[st.tab], {decimalComma: true, sheet: st.tab}, st.sheets);
  return {st, calc};
};
const sum = (rows: typeof POSTS, k: 'jangkauan' | 'interaksi') => rows.reduce((a, p) => a + p[k], 0);

test('data: 60 postingan, 8 minggu, minggu 12 vs 11 = jangkauan naik, interaksi naik, tingkat interaksi turun', () => {
  assert.equal(POSTS.length, 60);
  assert.deepEqual([...new Set(POSTS.map((p) => p.minggu))], [...MINGGU]);
  const w = (n: number) => POSTS.filter((p) => p.minggu === n);
  assert.ok(sum(w(12), 'jangkauan') > sum(w(11), 'jangkauan'));
  assert.ok(sum(w(12), 'interaksi') > sum(w(11), 'interaksi'));
  assert.ok(sum(w(12), 'interaksi') / sum(w(12), 'jangkauan') < sum(w(11), 'interaksi') / sum(w(11), 'jangkauan'));
  // tidak ada judul kembar dalam satu minggu
  for (const n of MINGGU) assert.equal(new Set(w(n).map((p) => p.judul)).size, w(n).length, `judul kembar minggu ${n}`);
});

test('kartu KPI, tren, dan batang sama dengan hitungan terpisah (minggu 12, semua format)', () => {
  const {calc} = at(S.l4 - 0.2);
  const w12 = POSTS.filter((p) => p.minggu === 12);
  const w11 = POSTS.filter((p) => p.minggu === 11);
  assert.equal(calc.value('Q5'), sum(w12, 'jangkauan'));
  assert.equal(calc.value('R5'), sum(w11, 'jangkauan'));
  assert.equal(calc.value('Q6'), sum(w12, 'interaksi'));
  assert.equal(calc.value('R6'), sum(w11, 'interaksi'));
  assert.ok(Math.abs((calc.value('Q7') as number) - sum(w12, 'interaksi') / sum(w12, 'jangkauan')) < 1e-12);
  MINGGU.forEach((m, i) => assert.equal(calc.value(`Q${11 + i}`), sum(POSTS.filter((p) => p.minggu === m), 'jangkauan'), `tren minggu ${m}`));
  FORMAT.forEach((f, i) => assert.equal(calc.value(`Q${22 + i}`), sum(w12.filter((p) => p.format === f), 'interaksi'), `batang ${f}`));
});

test('5 postingan teratas (SORTN + FILTER) mengalir ke K5:N9 dan sesuai urutan interaksi', () => {
  const {calc, st} = at(S.l4 + 9.2);
  assert.equal(st.tab, 'Dashboard');
  const top = POSTS.filter((p) => p.minggu === 12).sort((a, b) => b.interaksi - a.interaksi).slice(0, 5);
  top.forEach((p, i) => {
    const r = 5 + i;
    assert.equal(calc.value(`K${r}`), p.format, `format baris ${r}`);
    assert.equal(calc.value(`L${r}`), p.judul, `judul baris ${r}`);
    assert.equal(calc.value(`M${r}`), p.jangkauan);
    assert.equal(calc.value(`N${r}`), p.interaksi);
  });
  assert.equal(calc.value('L5'), 'Cara seduh V60 di rumah');
  assert.equal(display(calc.value('N5'), {decimalComma: true}), String(top[0].interaksi));
});

test('dropdown: minggu 11 + Reels mengubah semua angka; setelahnya kembali ke minggu 12 + Semua', () => {
  const mid = at(S.l5 + 2.6);
  assert.equal(mid.st.tab, 'Dashboard');
  assert.equal(mid.st.cells.C3, '11');
  assert.equal(mid.st.cells.F3, 'Reels');
  const w11r = POSTS.filter((p) => p.minggu === 11 && p.format === 'Reels');
  const w10r = POSTS.filter((p) => p.minggu === 10 && p.format === 'Reels');
  assert.equal(mid.calc.value('Q5'), sum(w11r, 'jangkauan'));
  assert.equal(mid.calc.value('R5'), sum(w10r, 'jangkauan'));
  // 12 + Semua lagi sebelum adegan jawaban
  const end = at(S.jawaban + 0.2);
  assert.equal(end.st.tab, 'Dashboard');
  assert.equal(end.st.cells.C3, '12');
  assert.equal(end.st.cells.F3, 'Semua');
  assert.equal(end.st.ts.gridlines, false, 'garis kisi harus mati di adegan penutup');
  assert.equal(end.calc.value('Q5'), sum(POSTS.filter((p) => p.minggu === 12), 'jangkauan'));
});

test('urutan adegan: suara, kartu, dan objek muncul berurutan; tab Data bertabel setelah Convert to table', () => {
  const objAt = (id: string) => dashboard.events.find((e) => e.k === 'sheet.obj' && e.id === id)!.t;
  assert.ok(objAt('kpi1') < objAt('kpi2') && objAt('kpi2') < objAt('kpi3') && objAt('kpi3') < objAt('chart1') && objAt('chart1') < objAt('chart2'));
  assert.equal(dashboard.voice?.length, 10);
  for (let i = 1; i < 10; i++) assert.ok(dashboard.voice![i].t >= dashboard.voice![i - 1].t + dashboard.voice![i - 1].d, 'klip suara tidak boleh tumpang tindih');
  const before = at(S.l5 + 5.6);
  const after = at(S.l5 + 6.0);
  assert.equal(before.st.tabs.Data.table, null);
  assert.equal(after.st.tabs.Data.table?.range, 'A1:F61');
  assert.ok(dashboard.duration / 30 > 70 && dashboard.duration / 30 < 95, `durasi ${(dashboard.duration / 30).toFixed(1)} dtk di luar 70-95`);
});

test('subtitle: semua kata naskah tampil berurutan, maks 4 kata per baris, tidak tumpang tindih, dan berada di dalam adegannya', async () => {
  const voice = (await import('../src/episodes/dashboard/voice.json')).default as {scenes: {key: string; narration: string}[]};
  const subs = dashboard.events.filter((e) => e.k === 'sub');
  assert.ok(subs.length > 25, `jumlah baris subtitle ${subs.length}`);
  const spoken = subs.flatMap((e) => (e.words as {w: string}[]).map((w) => w.w)).join(' ');
  const narration = voice.scenes.map((s) => s.narration).join(' ').split(/\s+/).join(' ');
  assert.equal(spoken, narration, 'urutan/isi kata subtitle harus sama dengan naskah');
  for (const e of subs) {
    assert.ok(e.words.length <= 4, 'maks 4 kata');
    for (const w of e.words as {t0: number; t1: number}[]) assert.ok(w.t1 > w.t0, 'kata berdurasi positif');
  }
  for (let i = 1; i < subs.length; i++) assert.ok(subs[i].t >= subs[i - 1].t + subs[i - 1].d - 1, `baris subtitle ${i} tumpang tindih`);
  // tiap kata diucapkan di dalam klip suara adegannya
  for (const e of subs) {
    const first = (e.words as {t0: number}[])[0].t0;
    assert.ok(dashboard.voice!.some((v) => first >= v.t - 3 && first <= v.t + v.d), 'kata di luar klip suara');
  }
});

test('pembuka kinetik: latar dan tiga frasa mulai di awal dan selesai sebelum adegan tunda', () => {
  const bg = dashboard.events.find((e) => e.k === 'kinbg')!;
  const kin = dashboard.events.filter((e) => e.k === 'kin');
  assert.equal(bg.t, 0);
  assert.equal(kin.length, 3);
  assert.ok(kin.every((e) => e.t + e.d <= bg.t + bg.d));
  assert.ok(bg.t + bg.d <= S.tunda * 30);
});

// Episode Query (L1-5): QUERY bagian kecil di mesin rumus dibandingkan dengan SUMIFS, galat yang ditiru, dan syarat
// jujur "laporan berubah sendiri" (Matcha Latte menyalip Americano setelah data 31 Okt ditempel).
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, isErr, type V} from '../src/engine/formula';
import {DATA, LAPORAN, LAST_PAGI, LAST_SORE, PAGI, SORE, dataCells, expected, formula, header, soreCells, type QStage} from '../src/episodes/query/data';

const run = (f: string, sore = false) => {
  const data = sore ? {...dataCells(), ...soreCells()} : dataCells();
  const lap = {A1: f};
  const calc = new Calc(lap, {decimalComma: true, sheet: LAPORAN}, {[DATA]: data, [LAPORAN]: lap});
  return {calc, data};
};
/** hasil spill QUERY di A1 sebagai matriks */
const grid = (calc: Calc): V[][] => {
  const sp = calc.spillAt('A1');
  if (!sp) return [[calc.value('A1')]];
  const out: V[][] = [];
  for (let r = 1; r <= sp.rows; r++) out.push(['A', 'B'].slice(0, sp.cols).map((c) => calc.value(`${c}${r}`)));
  return out;
};

test('query: data pagi 5.010 baris (s/d 30 Okt), sore +15 baris = 5.025 seperti L1-4', () => {
  assert.equal(PAGI.length, 5010);
  assert.equal(SORE.length, 15);
  assert.equal(LAST_PAGI, 5011);
  assert.equal(LAST_SORE, 5026);
  assert.equal(Object.keys(soreCells()).length, 15 * 8);
});

test('query: select tanpa group by = galat ADD_COL_TO_GROUP_BY_OR_AGG: D (tooltip ditiru)', () => {
  const v = run(formula('select')).calc.value('A1');
  assert.ok(isErr(v));
  assert.equal(v.err, '#VALUE!');
  assert.equal(v.msg, 'Unable to parse query string for Function QUERY parameter 2: ADD_COL_TO_GROUP_BY_OR_AGG: D');
});

for (const st of ['group', 'where', 'order', 'label'] as QStage[])
  for (const sore of [false, true])
    test(`query: tahap ${st}${sore ? ' (sore)' : ''} = hasil yang diharapkan, kepala kolom benar`, () => {
      const g = grid(run(formula(st), sore).calc);
      assert.deepEqual(g[0], header(st));
      assert.deepEqual(g.slice(1), expected(st, sore));
    });

test('query: tiap angka = SUMIFS mesin rumus (Jakarta, Tanggal mulai 1 Okt)', () => {
  for (const sore of [false, true]) {
    const {calc, data} = run(formula('label'), sore);
    const g = grid(calc).slice(1);
    const last = sore ? LAST_SORE : LAST_PAGI;
    // tanggal di mesin ini teks dd/mm/yyyy: "mulai 1 Okt" = 31 tanggal Oktober dijumlahkan satu per satu
    for (const [nama, omzet] of g) {
      // satu SUMIFS per tanggal Oktober di kolom J, lalu dijumlahkan
      const cells: Record<string, string> = {...data};
      const days = sore ? 31 : 30;
      for (let d = 1; d <= days; d++) {
        const tgl = `${String(d).padStart(2, '0')}/10/2026`;
        cells[`J${d}`] = `=SUMIFS(H2:H${last}; B2:B${last}; "Jakarta"; D2:D${last}; "${nama}"; A2:A${last}; "${tgl}")`;
      }
      const c = new Calc(cells, {decimalComma: true, sheet: DATA});
      let sum = 0;
      for (let d = 1; d <= days; d++) sum += c.value(`J${d}`) as number;
      assert.equal(omzet, sum, `${nama}${sore ? ' sore' : ''}`);
    }
  }
});

test('query: Matcha Latte menyalip Americano setelah data 31 Okt, Latte tetap nomor 1', () => {
  const pagi = expected('label').map((x) => x[0]);
  const sore = expected('label', true).map((x) => x[0]);
  assert.deepEqual(pagi, ['Latte', 'Kopi Susu', 'Americano', 'Matcha Latte', 'Cokelat']);
  assert.deepEqual(sore, ['Latte', 'Kopi Susu', 'Matcha Latte', 'Americano', 'Cokelat']);
  const m = new Map(expected('label'));
  assert.equal(m.get('Americano')! - m.get('Matcha Latte')!, 40000, 'selisih pagi Rp40.000 (alasan angka tampil utuh)');
});

test('query: tanpa where = seluruh cabang dan seluruh bulan (Latte 1.238.692.000 di data penuh)', () => {
  const g = grid(run(formula('group'), true).calc);
  assert.deepEqual(g[0], ['Nama', 'sum Omzet']);
  assert.deepEqual(g.map((r) => r[0]).slice(1), ['Americano', 'Cokelat', 'Kopi Susu', 'Latte', 'Matcha Latte'], 'group by mengurutkan naik');
  assert.equal(g.find((r) => r[0] === 'Latte')![1], 1238692000);
});

test('query: perilaku bahasa query yang ditiru', () => {
  const q = (s: string) => run(`=QUERY(Data!A:H; "${s}"; 1)`).calc;
  // teks peka huruf besar-kecil
  assert.deepEqual(grid(q("select D, sum(H) where B = 'jakarta' group by D")), [['Nama', 'sum Omzet']]);
  // urutan klausa salah -> galat parse
  const bad = q('select D, sum(H) group by D where B = 1').value('A1');
  assert.ok(isErr(bad) && bad.msg!.includes('PARSE_ERROR'));
  // limit + label
  const top = grid(q("select D, sum(H) group by D order by sum(H) desc limit 2 label sum(H) 'Total'"));
  assert.deepEqual(top.map((r) => r[0]), ['Nama', 'Latte', 'Kopi Susu']);
  assert.equal(top[0][1], 'Total');
  // kolom yang tidak ada
  const nc = q('select Z').value('A1');
  assert.ok(isErr(nc) && nc.msg!.endsWith('NO_COLUMN: Z'));
});

test('query: layar meme polos (tanpa teks/overlay lain, tanpa SFX) dan sorotan ikut baris yang menyalip', async () => {
  const {M, query: ep} = await import('../src/episodes/query/script');
  const OVER = new Set(['ttl', 'kin', 'cap', 'qcard', 'sub', 'lottie', 'illus', 'kinbg', 'sfx']);
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 4);
  for (const m of memes) {
    const clash = ep.events.filter((e) => OVER.has(e.k) && e.t < m.t + m.d && e.t + Math.max(e.d, 1) > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
  assert.equal(ep.events.filter((e) => e.k === 'lottie' && e.name === 'lingkar').length, 0, 'lingkaran Lottie diganti sorotan SVG');
  const swap = ep.events.filter((e) => e.k === 'sheet.rowswap').pop()!;
  const up = ep.events.find((e) => e.k === 'sheet.mark' && e.range === 'A4:B4')!;
  assert.equal(up.from, 'A5:B5');
  assert.equal(up.t, swap.t, 'sorotan mulai bergerak bersama baris');
  assert.equal(up.move, swap.d, 'lama gerak sama');
  assert.deepEqual(swap.perm, [0, 1, 3, 2, 4]);
});

// Episode Topmodel (Top 10 model AI): data papan = naskah/top-10-model-ai.md (sumber BenchLM 27 Nov 2026),
// kartu muncul besar sebelum bergerak ke baris, baris muat di jendela, dan tidak ada ID episode di layar.
import test from 'node:test';
import assert from 'node:assert/strict';
import {MODELS, TM, rowRect} from '../src/desktop/topmodel-layout';
import {buildTopModel, M, S, KEYS} from '../src/episodes/topmodel/script';

const ep = buildTopModel();
const board = ep.events.find((e) => e.k === 'tmboard')!;

test('Topmodel: sepuluh model, peringkat 1..10 tepat satu kali, skor menurun menurut peringkat', () => {
  assert.deepEqual([...MODELS.map((m) => m.rank)].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const byRank = [...MODELS].sort((a, b) => a.rank - b.rank);
  for (let i = 1; i < byRank.length; i++) assert.ok(byRank[i - 1].score > byRank[i].score, `skor peringkat ${i} harus > peringkat ${i + 1}`);
  assert.equal(byRank[0].name, 'Claude Fable 5.2');
  assert.equal(byRank[0].score, 93.2);
});

test('Topmodel: tiap kartu muncul besar dulu (appear < fly), urut 10 -> 1, dan mendarat sebelum kartu juara', () => {
  const items = board.items as {rank: number; appear: number; fly: number; flyD: number}[];
  assert.equal(items.length, 10);
  assert.deepEqual(items.map((i) => i.rank), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  for (const i of items) assert.ok(i.fly - i.appear >= 25, `kartu ${i.rank} tampil besar < ±0,8 dtk`);
  for (let k = 1; k < items.length; k++) assert.ok(items[k].appear > items[k - 1].appear);
});

test('Topmodel: baris muat di dalam jendela papan dan tidak saling menimpa', () => {
  const win = TM.win;
  const rows = MODELS.map((m) => rowRect(m.rank)).sort((a, b) => a.y - b.y);
  for (let i = 0; i < rows.length; i++) {
    assert.ok(rows[i].y >= win.y + TM.bar && rows[i].y + rows[i].h <= win.y + win.h, `baris ${i} keluar jendela`);
    if (i) assert.ok(rows[i].y >= rows[i - 1].y + rows[i - 1].h, `baris ${i} menimpa baris sebelumnya`);
  }
  // kartu besar tidak menutup judul atas (judul berakhir ±y 420) maupun subtitle (y 1480)
  for (const b of [TM.big, TM.bigChamp]) assert.ok(b.y >= 560 && b.y + b.h <= 1400);
});

test('Topmodel: durasi di bawah 1:30, meme tidak menutup pendaratan kartu', () => {
  assert.ok(ep.duration <= 90 * 30, `durasi ${ep.duration} frame`);
  for (const i of board.items as {fly: number; flyD: number}[]) {
    const landSec = (i.fly + i.flyD) / 30;
    for (const m of Object.values(M)) assert.ok(landSec <= m.t + 0.05 || landSec >= m.t + m.d, `kartu mendarat saat meme (${landSec.toFixed(2)} dtk)`);
  }
  assert.equal(KEYS.length, 9);
  assert.ok(S.cta > S.jujur);
});

test('Topmodel: tidak ada ID episode internal di props layar', () => {
  for (const e of ep.events) assert.ok(!/\bAI\d-\d/i.test(JSON.stringify(e)), `ID episode tampil di ${e.k}`);
});

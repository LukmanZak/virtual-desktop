// Episode AI0-1 (skripsi, AI halu): isi chat di layar harus sama dengan keluaran mentah dua percakapan sungguhan di
// naskah/ai-run/ai0-1/, prompt yang diketik = berkas prompt, semua jangkar sorotan ditemukan di teks run, tidak ada ID
// episode internal di layar, dan tata letak chat tidak melewati lebar jendela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {ANCHORS, THREADS} from '../src/episodes/halu/data';
import {halu} from '../src/episodes/halu/script';
import {anchorRects, charXs, layoutThread} from '../src/apps/web/threadLayout';

const RUN = path.resolve(import.meta.dirname, '../naskah/ai-run/ai0-1');
const read = (f: string) => fs.readFileSync(path.join(RUN, f), 'utf8').replace(/\r\n/g, '\n');
const turnsOf = (f: string) => (JSON.parse(read(f)) as {turns: {prompt: string; text: string}[]}).turns;

test('AI0-1: isi chat = keluaran mentah run (tanpa brief dan dengan brief)', () => {
  for (const [th, f] of [[0, 'samar.json'], [1, 'brief.json']] as const) {
    const run = turnsOf(f);
    assert.equal(THREADS[th].length, run.length);
    run.forEach((t, i) => {
      assert.equal(THREADS[th][i].user, t.prompt, `pesan pengguna utas ${th} giliran ${i}`);
      assert.equal(THREADS[th][i].model, t.text, `jawaban utas ${th} giliran ${i}`);
    });
  }
});

test('AI0-1: pesan yang diketik = berkas prompt; bantahan kedua percakapan sama persis', () => {
  const samar = read('prompt-samar.txt').split(/^=== giliran ===$/m).map((x) => x.trim());
  const brief = read('prompt-brief.txt').split(/^=== giliran ===$/m).map((x) => x.trim());
  const lanjut = read('prompt-samar-3.txt').trim();
  assert.deepEqual(THREADS[0].map((t) => t.user), [...samar, lanjut]);
  assert.deepEqual(THREADS[1].map((t) => t.user), brief);
  assert.equal(THREADS[0][1].user, THREADS[1][1].user);
  assert.equal(THREADS[0][2].user, THREADS[1][2].user);
});

test('AI0-1: jawaban yang dipakai di layar memang berbalik (tanpa brief) dan tetap (dengan brief)', () => {
  assert.match(THREADS[0][1].model, /TIDAK BISA/);
  assert.match(THREADS[0][2].model, /Boleh Pakai Slovin, TAPI/);
  assert.match(THREADS[1][1].model, /SALAH/);
  assert.match(THREADS[1][2].model, /Tetap \*\*TIDAK BOLEH\*\*/);
  assert.equal((THREADS[1][0].model.match(/\[perlu sumber\]/g) ?? []).length, 3);
});

test('AI0-1: semua jangkar ditemukan dan berada di dalam lebar jendela', () => {
  const W = 600;
  const L = [layoutThread(THREADS[0], W, 0), layoutThread(THREADS[1], W, 1)];
  for (const [id, a] of Object.entries(ANCHORS)) {
    const rs = anchorRects(L[a.th ?? 0], a);
    assert.ok(rs.length > 0, id);
    for (const r of rs) assert.ok(r.x >= 0 && r.x + r.w <= W + 4, `jangkar ${id} keluar jendela: ${JSON.stringify(r)}`);
  }
  for (const l of [...L[0].lines, ...L[1].lines]) {
    const xs = charXs(l);
    assert.ok(l.x + xs[xs.length - 1] <= W - 10, `baris melewati lebar jendela: "${l.text.slice(0, 60)}"`);
  }
});

test('AI0-1: tidak ada ID episode internal (AI0-x) di props kejadian layar', () => {
  for (const e of halu.events) {
    if (e.k === 'voice') continue;
    const txt = JSON.stringify(e);
    assert.ok(!/\bAI\d-\d/i.test(txt), `ID episode tampil di kejadian ${e.k}: ${txt.slice(0, 120)}`);
  }
});

// Episode AI0-0 (pilih alat AI): isi hasil AI di layar harus sama dengan run sungguhan di naskah/ai-run/ai0-0/,
// tidak ada ID episode internal di layar, dan ikon Comet tidak dipakai (Browser AI = Chrome + tooltip ikon AI).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {CHAT_LINES, CHAT_PROMPT, CODE_LINES, CODE_TOTAL} from '../src/episodes/pilihalat/data';
import {pilihAlat} from '../src/episodes/pilihalat/script';
import {AI_GROUPS, BROWSER_AI} from '../src/desktop/pilihalat-layout';

const RUN = path.resolve(import.meta.dirname, '../naskah/ai-run/ai0-0');

test('AI0-0: baris kode di terminal = awal menu.html hasil run agen kode', () => {
  const file = fs.readFileSync(path.join(RUN, 'kode/menu.html'), 'utf8').replace(/\r\n/g, '\n').split('\n');
  if (file[file.length - 1] === '') file.pop();
  assert.equal(file.length, CODE_TOTAL);
  assert.deepEqual(CODE_LINES, file.slice(0, CODE_LINES.length));
  for (const l of CODE_LINES) assert.ok(l.length <= 46, `baris kode > 46 karakter: ${l}`);
});

test('AI0-0: prompt dan jawaban chat = keluaran mentah run Gemini', () => {
  const run = JSON.parse(fs.readFileSync(path.join(RUN, 'chat.json'), 'utf8'));
  assert.equal(CHAT_PROMPT, run.prompt);
  assert.deepEqual(CHAT_LINES, run.text.split('\n').filter((l: string) => l.trim() !== ''));
  const md = fs.readFileSync(path.join(RUN, 'chat.md'), 'utf8');
  for (const l of CHAT_LINES) assert.ok(md.includes(l), `baris jawaban tidak ada di chat.md: ${l}`);
});

test('AI0-0: tidak ada ID episode internal (AI0-x) di props kejadian layar', () => {
  for (const e of pilihAlat.events) {
    const txt = JSON.stringify(e);
    assert.ok(!/\bAI\d-\d/i.test(txt), `ID episode tampil di kejadian ${e.k}: ${txt.slice(0, 120)}`);
  }
});

test('AI0-0: Browser AI = Chrome, tooltip berisi ChatGPT/Claude/Gemini, tanpa Comet', () => {
  assert.deepEqual(AI_GROUPS[2].icons, ['chrome']);
  assert.deepEqual(BROWSER_AI, ['chatgpt', 'claude', 'gemini']);
  const finder = pilihAlat.events.find((e) => e.k === 'aifinder')!;
  assert.ok(finder.tip && finder.tip.to > finder.tip.at, 'tooltip Chrome tidak dijadwalkan');
  assert.ok(!JSON.stringify(pilihAlat.events).includes('comet'));
});

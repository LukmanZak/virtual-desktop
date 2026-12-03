import test from 'node:test';
import assert from 'node:assert/strict';
import {HEAD, N_AGENDA, ROWS_MENU, ROW_AUTO, SESI, TOPIK, jadwalCells, tanggalKe} from '../src/episodes/kalender/data';
import {S, kalenderGeser} from '../src/episodes/kalendergeser/script';
import {calCfg} from '../src/episodes/kalendergeser/script';

test('data: 100 agenda, ID unik, hari kerja, baris bukti sesuai naskah', () => {
  assert.equal(SESI.length, N_AGENDA);
  assert.equal(new Set(SESI.map((s) => s.id)).size, N_AGENDA);
  assert.ok(SESI.every((s) => s.id.endsWith('@google.com')));
  assert.equal(SESI[0].tanggal, '2027-01-04');
  assert.equal(SESI[99].tanggal, '2027-05-21');
  for (let i = 0; i < N_AGENDA; i++) assert.ok(![0, 6].includes(new Date(tanggalKe(i) + 'T00:00:00Z').getUTCDay()));
  assert.equal(SESI[9].judul, 'Kelas Pivot Table (Batch 1)');
  assert.equal(SESI[9].tanggal, '2027-01-15');
  assert.deepEqual(ROWS_MENU, [11, 12, 13]);
  assert.equal(SESI[ROW_AUTO - 2].tanggal, '2027-01-20');
  assert.equal(SESI[11].lokasi, 'Ruang Melati');
  assert.equal(TOPIK.length, 20);
  assert.equal(Object.keys(jadwalCells()).length, HEAD.length * (N_AGENDA + 1));
});

test('episode: portrait saja, <= 90 dtk, kalender memuat 100 agenda', () => {
  assert.deepEqual(kalenderGeser.formats, ['9x16']);
  assert.ok(kalenderGeser.duration / 30 <= 90, `durasi ${kalenderGeser.duration / 30}`);
  assert.equal(calCfg.events.length, N_AGENDA);
  assert.ok(S.s1 > S.h1 && S.c1 > S.s8);
});

// Uji episode "Dashboard terkirim tiap Senin": sinkron dengan suara, angka email = angka sel, rujukan baris kode nyata.
import test from 'node:test';
import assert from 'node:assert/strict';
import {BLOK, CODE, barisDari} from '../src/episodes/senin/code';
import {laporanNilai} from '../src/episodes/senin/data';
import {S, senin} from '../src/episodes/senin/script';
import {chunkWords, wordTimes} from '../src/core/subtitles';
import vo from '../src/episodes/senin/vo.json';
import voice from '../src/episodes/senin/voice.json';
import type {GmailCfg} from '../src/apps/gmail/layout';

const FPS = 30;

test('durasi episode memuat semua klip suara dan ada klip untuk tiap adegan', () => {
  const clips = senin.voice ?? [];
  assert.equal(clips.length, voice.scenes.length);
  const last = Math.max(...clips.map((c) => c.t + c.d));
  assert.ok(senin.duration >= last, `durasi ${senin.duration} < akhir suara ${last}`);
  for (const sc of voice.scenes) assert.ok(clips.some((c) => c.file.endsWith(`/${sc.key}.wav`)), `klip ${sc.key} hilang`);
  // adegan berurutan dan tidak tumpang tindih
  const starts = Object.values(S);
  starts.forEach((t, i) => i && assert.ok(t > starts[i - 1]));
});

test('angka di email dan laporan sama dengan angka sel Dashboard (dari mesin rumus)', () => {
  const N = laporanNilai();
  const gm = senin.apps.find((a) => a.type === 'gmail')!.cfg as GmailCfg;
  assert.deepEqual(gm.mail.lines, [['Jangkauan', N.jangkauan], ['Interaksi', N.interaksi], ['Tingkat', N.tingkat]]);
  assert.equal(gm.mail.subject, `Dashboard konten minggu ${N.minggu}`);
  assert.equal(gm.mail.attach, `Laporan minggu ${N.minggu}.pdf`);
  assert.equal(gm.report.top5.length, 5);
  assert.equal(gm.report.tren.length, 8);
});

test('rujukan baris kode: blok berurutan, di dalam berkas, dan menunjuk kode yang benar', () => {
  const lines = CODE.split('\n');
  const blok = [BLOK.penerima, BLOK.angka, BLOK.grafik, BLOK.ganti, BLOK.laporan, BLOK.kirim, BLOK.jadwal];
  blok.forEach(([a, b], i) => {
    assert.ok(a >= 1 && b <= BLOK.total && a <= b, `blok ${i} di luar berkas`);
    if (i) assert.ok(a > blok[i - 1][1], `blok ${i} tumpang tindih`);
  });
  assert.match(lines[barisDari('.atHour(') - 1], /atHour\(8\)/);
  assert.match(lines[barisDari('.onWeekDay(') - 1], /MONDAY/);
  assert.match(lines[BLOK.penerima[0] - 1], /PENERIMA/);
});

test('subtitle: tiap kata naskah punya waktu di dalam klip dan urut', () => {
  for (const sc of voice.scenes) {
    const info = (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[sc.key];
    const words = wordTimes(sc.narration, info.seg, info.dur);
    assert.equal(words.length, sc.narration.trim().split(/\s+/).length);
    words.forEach((w, i) => {
      assert.ok(w.t0 >= 0 && w.t1 <= info.dur + 1e-6, `${sc.key}: kata ${w.w} di luar klip`);
      assert.ok(w.t1 >= w.t0, `${sc.key}: kata ${w.w} terbalik`);
      if (i) assert.ok(w.t0 >= words[i - 1].t0 - 1e-6, `${sc.key}: kata ${w.w} mendahului kata sebelumnya`);
    });
    const chunks = chunkWords(words, 3);
    assert.ok(chunks.every((c) => c.words.length >= 1 && c.words.length <= 4));
  }
});

test('subtitle hook: kalimat kedua tidak muncul sebelum suaranya (tidak lebih dari 0,15 dtk lebih awal)', () => {
  const info = (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>).hook;
  const words = wordTimes(voice.scenes[0].narration, info.seg, info.dur);
  const dashboard = words.find((w) => w.w === 'dashboard')!;
  assert.ok(dashboard.t0 >= info.seg[1][0] - 0.15, `kata "dashboard" muncul ${dashboard.t0} padahal suara mulai ${info.seg[1][0]}`);
});

test('semua kejadian berada di dalam durasi episode', () => {
  for (const e of senin.events) assert.ok(e.t <= senin.duration, `${e.k} @${e.t / FPS}s melewati akhir`);
});

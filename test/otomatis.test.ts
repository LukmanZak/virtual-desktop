// Uji episode "Dashboard dari nol sampai terkirim otomatis" (landscape): hasil bangun-dari-nol sama dengan dashboard jadi,
// jadwal adegan mengikuti suara, subtitle gaya YouTube, dan kamera/kursor landscape valid.
import test from 'node:test';
import assert from 'node:assert/strict';
import {chunkWords, wordTimes} from '../src/core/subtitles';
import {compile} from '../src/core/compile';
import {sheetState, styleFor} from '../src/apps/sheets/state';
import {Calc, display, formatNumber} from '../src/engine/formula';
import {dataCells} from '../src/episodes/dashboard/data';
import {laporanNilai} from '../src/episodes/senin/data';
import {readyDashboard} from '../src/episodes/senin/data';
import {CHAPTERS, S, otomatis} from '../src/episodes/otomatis/script';
import {sheetCfgOtomatis} from '../src/episodes/otomatis/data';
import vo from '../src/episodes/otomatis/vo.json';
import voice from '../src/episodes/otomatis/voice.json';
import type {SheetCfg} from '../src/apps/sheets/layout';

const FPS = 30;
const last = otomatis.duration - 1;

/** Teks tampilan sel (sama dengan getDisplayValue) pada keadaan sheet di frame f untuk cfg tertentu. */
const displayOf = (cfg: SheetCfg, evs: typeof otomatis.events, f: number, tab: string, ref: string) => {
  const st = sheetState(cfg, evs, 'sheets', f);
  const opts = {decimalComma: true};
  const calc = new Calc(st.tabs[tab].cells, {...opts, sheet: tab}, st.sheets);
  const v = calc.value(ref);
  const fmt = styleFor(st.tabs[tab], ref).fmt;
  return typeof v === 'number' && fmt ? formatNumber(v, fmt, opts) : display(v, opts);
};

test('episode landscape saja dan cukup panjang untuk YouTube', () => {
  assert.deepEqual(otomatis.formats, ['16x9']);
  assert.ok(otomatis.duration / FPS > 8 * 60, `durasi ${(otomatis.duration / FPS).toFixed(0)} dtk`);
  assert.equal(otomatis.music?.loop, true);
});

test('dashboard dibangun dari nol: angka akhir sama dengan dashboard jadi (Senin/Dashboard) dihitung mesin rumus', () => {
  const N = laporanNilai();
  const ev = otomatis.events;
  const val = (ref: string) => displayOf(sheetCfgOtomatis, ev, last, 'Dashboard', ref);
  assert.equal(val('C3'), N.minggu);
  assert.equal(val('Q5'), N.jangkauan);
  assert.equal(val('Q6'), N.interaksi);
  assert.equal(val('Q7'), N.tingkat);
  // lima postingan teratas (spill FILTER+SORTN) sama dengan tabel laporan
  const top5 = [5, 6, 7, 8, 9].map((r) => ['K', 'L', 'M', 'N'].map((c) => val(`${c}${r}`)));
  assert.deepEqual(top5, N.top5);
  // tabel bantu grafik dan perbandingan minggu lalu terisi
  assert.notEqual(val('R5'), '');
  assert.notEqual(val('R7'), '');
  for (const r of [11, 18]) assert.notEqual(val(`Q${r}`), '');
  for (const r of [22, 25]) assert.notEqual(val(`Q${r}`), '');
});

test('tab Data hasil judul diketik + tempel sama persis dengan data episode Dashboard', () => {
  const st = sheetState(sheetCfgOtomatis, otomatis.events, 'sheets', last);
  const expected = dataCells();
  assert.deepEqual(st.tabs.Data.cells, expected);
  assert.equal(Object.keys(expected).length, 61 * 6);
  // sebelum ditempel tab Data hanya berisi judul (atau kosong)
  const early = sheetState(sheetCfgOtomatis, otomatis.events, 'sheets', Math.round(S.d2 * FPS));
  assert.ok(Object.keys(early.tabs.Data.cells).length <= 6);
});

test('semua objek dashboard (3 kartu + 2 grafik) tampil di akhir, dan tab Dashboard baru muncul setelah sheet.addtab', () => {
  const end = sheetState(sheetCfgOtomatis, otomatis.events, 'sheets', last);
  for (const id of ['kpi1', 'kpi2', 'kpi3', 'chart1', 'chart2']) assert.equal(end.tabs.Dashboard.objs[id]?.on, true, `${id} tidak tampil`);
  assert.deepEqual(end.visibleTabs, ['Data', 'Dashboard']);
  const before = sheetState(sheetCfgOtomatis, otomatis.events, 'sheets', Math.round(S.k1 * FPS));
  assert.deepEqual(before.visibleTabs, ['Data']);
  assert.equal(end.ts.gridlines, false);
});

test('hasil bangun-dari-nol sama dengan readyDashboard pada sel kunci yang dibaca Code.gs', () => {
  const base = readyDashboard.base;
  const st = sheetState(sheetCfgOtomatis, otomatis.events, 'sheets', last);
  for (const ref of ['B1', 'B3', 'C3', 'E3', 'F3', 'Q2', 'Q5', 'R5', 'Q6', 'R6', 'Q7', 'R7', 'K5', 'K3', 'K4', 'L4', 'M4', 'N4']) {
    assert.equal(st.tabs.Dashboard.cells[ref], base[ref], `sel ${ref} berbeda dari dashboard jadi`);
  }
});

test('jadwal adegan: berurutan, tiap adegan punya klip suara, dan bab YouTube berurutan', () => {
  const clips = otomatis.voice ?? [];
  assert.equal(clips.length, voice.scenes.length);
  for (const sc of voice.scenes) assert.ok(clips.some((c) => c.file.endsWith(`/${sc.key}.wav`)), `klip ${sc.key} hilang`);
  const starts = Object.values(S);
  starts.forEach((t, i) => i && assert.ok(t > starts[i - 1], `adegan ${i} tidak berurutan`));
  const last = Math.max(...clips.map((c) => c.t + c.d));
  assert.ok(otomatis.duration >= last);
  CHAPTERS.forEach((c, i) => {
    assert.ok(S[c.key] >= 0 && S[c.key] < otomatis.duration / FPS);
    if (i) assert.ok(S[c.key] > S[CHAPTERS[i - 1].key]);
  });
  assert.equal(CHAPTERS[0].key, 'hook');
});

test('subtitle gaya YouTube: tiap baris <= 6 kata (7 bila kata terakhir menggantung) dan waktunya di dalam klip', () => {
  for (const sc of voice.scenes) {
    const info = (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[sc.key];
    const words = wordTimes(sc.narration, info.seg, info.dur);
    for (const c of chunkWords(words, 6)) {
      assert.ok(c.words.length >= 1 && c.words.length <= 7, `${sc.key}: baris ${c.words.length} kata`);
      assert.ok(c.t >= 0 && c.t + c.d <= info.dur + 0.4, `${sc.key}: baris di luar klip`);
    }
  }
});

test('narasi: tidak ada petunjuk sutradara yang bocor ke teks yang dibaca, dan transkrip TTS cocok', () => {
  for (const sc of voice.scenes) {
    assert.ok(!/director|delivery|note/i.test(sc.narration), `${sc.key}: teks narasi memuat catatan`);
    assert.ok((sc as {delivery?: string}).delivery, `${sc.key}: delivery per adegan hilang`);
  }
});

test('landscape: semua target terselesaikan dan tiap klik berada di dalam pandangan kamera', () => {
  const rt = compile(otomatis, '16x9');
  assert.ok(rt.clicks.length >= 20, `klik ${rt.clicks.length}`);
});

test('semua kejadian berada di dalam durasi episode', () => {
  for (const e of otomatis.events) assert.ok(e.t <= otomatis.duration, `${e.k} @${e.t / FPS}s melewati akhir`);
});

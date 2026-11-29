// Episode Hari Kerja (L1-7): fungsi tanggal mesin rumus, syarat jujur data (naskah/l1-7-hari-kerja.md), layar meme polos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, dateSerial, fmtDmy, parseDmy, weekday} from '../src/engine/formula';
import {BONUS, F_ADMIN, F_INTL, F_KIRIM, F_SISA, KAFE, LIBUR_2026, ROWS, calcWith, pesananCells} from '../src/episodes/harikerja/data';
import {BONUS_VAL, INTL, KIRIM, M, SISA, hariKerja} from '../src/episodes/harikerja/script';

const d = (s: string) => parseDmy(s)!;
const full = () => {
  const c = pesananCells();
  for (const r of ROWS) {
    c[`D${r.row}`] = F_KIRIM(r.row);
    c[`E${r.row}`] = F_SISA(r.row);
    c[`H${r.row}`] = F_ADMIN(r.row);
  }
  c.G2 = F_INTL;
  return calcWith(c);
};

test('tanggal: angka seri sama dengan Sheets, hari, dan format dd/mm/yyyy', () => {
  assert.equal(dateSerial(1899, 12, 31), 1);
  assert.equal(dateSerial(1900, 3, 1), 61);
  assert.equal(d('17/12/2026'), 46373);
  assert.equal(weekday(d('17/12/2026')), 4); // Kamis
  assert.equal(fmtDmy(46373), '17/12/2026');
  assert.equal(parseDmy('31/02/2026'), null);
  assert.equal(dateSerial(2026, 13, 1), d('01/01/2027'));
});

test('tanggal: WORKDAY, WORKDAY.INTL, NETWORKDAYS, EOMONTH, EDATE, DATEDIF', () => {
  const o = {decimalComma: true, dates: true, today: d('17/12/2026')};
  const c = new Calc({A1: '17/12/2026', A2: '24/12/2026', A3: '25/12/2026', A4: 'teks', B1: '31/01/2026'}, o);
  const v = (f: string) => c.evalLoose(f);
  assert.equal(v('=WORKDAY(A1; 5)'), d('24/12/2026'));
  assert.equal(v('=WORKDAY(A1; 5; A2:A4)'), d('28/12/2026'));
  assert.equal(v('=WORKDAY(A1; -1)'), d('16/12/2026'));
  assert.equal(v('=WORKDAY.INTL(A1; 5; "0000001"; A2:A3)'), d('23/12/2026'));
  assert.equal(v('=WORKDAY.INTL(A1; 5; 11; A2:A3)'), d('23/12/2026'));
  assert.equal(v('=WORKDAY.INTL(A1; 5; 1; A2:A3)'), d('28/12/2026'));
  assert.deepEqual(v('=WORKDAY.INTL(A1; 5; "1111111")'), {err: '#NUM!'});
  // NETWORKDAYS menghitung kedua ujung
  assert.equal(v('=NETWORKDAYS(A1; A1)'), 1);
  assert.equal(v('=NETWORKDAYS(TODAY(); "28/12/2026"; A2:A3)'), 6);
  assert.equal(v('=NETWORKDAYS("28/12/2026"; A1; A2:A3)'), -6);
  assert.equal(v('=EOMONTH(TODAY(); 0)'), d('31/12/2026'));
  assert.equal(v('=EOMONTH(B1; 1)'), d('28/02/2026'));
  assert.equal(v('=EDATE(B1; 1)'), d('28/02/2026'));
  assert.equal(v('=EDATE(A1; 3)'), d('17/03/2027'));
  assert.equal(v('=DATEDIF(DATE(2023; 3; 2); TODAY(); "Y")'), 3);
  assert.equal(v('=DATEDIF(DATE(2023; 3; 2); TODAY(); "M")'), 45);
  assert.equal(v('=DATEDIF(DATE(2023; 3; 2); TODAY(); "YM")'), 9);
  assert.equal(v('=DATEDIF(DATE(2023; 3; 2); TODAY(); "MD")'), 15);
  assert.deepEqual(v('=DATEDIF(TODAY(); DATE(2023; 3; 2); "Y")'), {err: '#NUM!'});
});

test('tanggal: tanpa opsi dates, teks dd/mm/yyyy tetap teks (episode lama tidak berubah)', () => {
  const c = new Calc({A1: '17/12/2026'}, {decimalComma: true});
  assert.equal(c.value('A1'), '17/12/2026');
});

test('harikerja: tab Libur = 25 tanggal unik di 2026, 24/12 dan 25/12 di dua baris terakhir', () => {
  const ds = LIBUR_2026.map((l) => d(l.tgl));
  assert.equal(ds.length, 25);
  assert.equal(new Set(ds).size, 25);
  for (const x of ds) assert.ok(x >= d('01/01/2026') && x <= d('31/12/2026'));
  assert.deepEqual([...ds].sort((a, b) => a - b), ds, 'urut tanggal');
  assert.deepEqual(LIBUR_2026.slice(-2).map((l) => l.tgl), ['24/12/2026', '25/12/2026']);
});

test('harikerja: tanggal kirim, sisa, dan WORKDAY.INTL sesuai tabel naskah', () => {
  const c = full();
  const want: Record<string, [string, number]> = {'Rumah Seduh': ['17/12/2026', 1], 'Kedai Pagi': ['23/12/2026', 5], 'Warung Lima': ['29/12/2026', 7], 'Kafe Teras': ['28/12/2026', 6]};
  for (const r of ROWS) {
    assert.equal(fmtDmy(c.value(`D${r.row}`) as number), want[r.nama][0], r.nama);
    assert.equal(c.value(`E${r.row}`), want[r.nama][1], r.nama);
    assert.equal(KIRIM[r.row], c.value(`D${r.row}`));
    assert.equal(SISA[r.row], c.value(`E${r.row}`));
    // versi admin = WORKDAY tanpa daftar libur (kesalahan jujur: hanya lupa tanggal merah)
    assert.equal(fmtDmy(c.value(`H${r.row}`) as number), r.admin, `admin ${r.nama}`);
    assert.ok((c.value(`D${r.row}`) as number) <= d('31/12/2026'), 'tidak melewati 2026');
  }
  // tepat dua baris berubah saat rumus ditarik
  assert.deepEqual(ROWS.filter((r) => fmtDmy(KIRIM[r.row]) !== r.admin).map((r) => r.nama), ['Warung Lima', 'Kafe Teras']);
  // tiga jawaban Kafe Teras berbeda: 24 / 28 / 23
  assert.deepEqual([KAFE.admin, fmtDmy(KIRIM[KAFE.row]), fmtDmy(INTL)], ['24/12/2026', '28/12/2026', '23/12/2026']);
});

test('harikerja: kartu bonus dihitung mesin rumus', () => {
  assert.deepEqual(BONUS.map((b) => b.label), ['gajian', 'kontrak 3 bulan', 'tahun kerja']);
  assert.deepEqual(BONUS_VAL, ['31/12/2026', '17/03/2027', '3']);
});

test('harikerja: layar meme polos (tanpa teks/overlay lain, tanpa SFX)', () => {
  const ep = hariKerja;
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 4);
  const overlay = new Set(['ttl', 'sub', 'cap', 'hkcal', 'fxparts', 'wkcode', 'bonus', 'messy', 'illus', 'lottie', 'kinbg', 'sfx']);
  for (const m of memes) {
    const clash = ep.events.filter((e) => overlay.has(e.k) && e.t < m.t + m.d && e.t + e.d > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
});

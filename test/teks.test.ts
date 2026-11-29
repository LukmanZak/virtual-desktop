// Episode Teks (L1-8): fungsi teks mesin rumus, syarat jujur data (naskah/l1-8-teks-berantakan.md), layar meme polos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc, isErr} from '../src/engine/formula';
import {BUDI, LAST, NUM_ROWS, ROWS, calcOf, filledCells, memberCells} from '../src/episodes/teks/data';
import {ERR_ROWS, M, UNIK, WA_BUDI, teks} from '../src/episodes/teks/script';

test('teks: TRIM, PROPER, REGEXREPLACE, HYPERLINK, UNIQUE, COUNTA seperti Sheets', () => {
  const c = new Calc({A1: '  budi   SANTOSO ', A2: '85600003003', A3: 'Budi', A4: 'budi', A5: '81200001001', A6: '81200001001'}, {decimalComma: true});
  const v = (f: string) => c.evalLoose(f);
  assert.equal(v('=TRIM(A1)'), 'budi SANTOSO');
  assert.equal(v('=PROPER(TRIM(A1))'), 'Budi Santoso');
  assert.equal(v('=PROPER("maya sari PUTRI")'), 'Maya Sari Putri');
  assert.equal(v(String.raw`=REGEXREPLACE("0812-0000 1001"; "\D"; "")`), '081200001001');
  // angka -> #VALUE! (REGEX cuma mau teks), &"" menolong
  assert.deepEqual(v(String.raw`=REGEXREPLACE(A2; "\D"; "")`), {err: '#VALUE!'});
  assert.equal(v(String.raw`=REGEXREPLACE(A2&""; "\D"; "")`), '85600003003');
  assert.equal(v('=REGEXREPLACE("81200001001"; "^(62|0)?"; "62")'), '6281200001001');
  assert.equal(v('=REGEXREPLACE("6281300002002"; "^(62|0)?"; "62")'), '6281300002002');
  assert.equal(v('=REGEXREPLACE("081200001001"; "^(62|0)?"; "62")'), '6281200001001');
  assert.equal(v('=HYPERLINK("https://wa.me/62812"; "Chat")'), 'Chat');
  // UNIQUE peka huruf besar-kecil; angka sama terhitung sekali
  assert.equal(v('=COUNTA(UNIQUE(A3:A6))'), 3);
});

test('teks: data jujur sesuai naskah', () => {
  // langkah 1: tepat baris 4 dan 7 #VALUE!, dan keduanya angka di kolom B
  assert.deepEqual(ERR_ROWS, [4, 7]);
  assert.deepEqual(NUM_ROWS, [4, 7]);
  const raw = calcOf(memberCells());
  for (const r of ROWS) assert.equal(typeof raw.value(`B${r.row}`), r.angka ? 'number' : 'string', `B${r.row}`);
  // langkah 2: semua baris angka saja
  const s2 = calcOf(filledCells(2));
  for (const r of ROWS) assert.match(String(s2.value(`D${r.row}`)), /^\d+$/, `D${r.row} langkah 2`);
  // langkah 3: semua diawali 628, tiga bentuk awalan terwakili
  const fin = calcOf(filledCells(3, {chat: true, bonus: true}));
  for (const r of ROWS) {
    const d = fin.value(`D${r.row}`);
    assert.ok(!isErr(d), `D${r.row}`);
    assert.match(String(d), /^628\d{8,11}$/, `D${r.row} langkah 3`);
    assert.equal(fin.value(`E${r.row}`), 'Chat');
    const nama = String(fin.value(`C${r.row}`));
    assert.ok(!/ {2}|^ | $/.test(nama), `C${r.row} masih berspasi: "${nama}"`);
  }
  const awal = ROWS.map((r) => String(s2.value(`D${r.row}`)).slice(0, 2));
  assert.ok(awal.some((x) => x === '62') && awal.some((x) => x.startsWith('0')) && awal.some((x) => x === '85' || x === '81'), 'awalan 0, 62, dan kosong terwakili');
  // Budi dua kali: nomor sama setelah dirapikan, beda sebelum
  assert.equal(String(fin.value(`D${BUDI[0]}`)), WA_BUDI);
  assert.equal(String(fin.value(`D${BUDI[1]}`)), WA_BUDI);
  assert.notEqual(String(raw.value(`B${BUDI[0]}`)), String(raw.value(`B${BUDI[1]}`)));
  assert.deepEqual(UNIK, {mentah: 8, rapi: 7});
  assert.equal(LAST, 9);
});

test('teks: layar meme polos (tanpa teks/overlay lain, tanpa SFX)', () => {
  const ep = teks;
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 3);
  const overlay = new Set(['ttl', 'sub', 'cap', 'fxparts', 'teksba', 'jalur', 'illus', 'lottie', 'kinbg', 'sfx', 'notif']);
  for (const m of memes) {
    const clash = ep.events.filter((e) => overlay.has(e.k) && e.t < m.t + m.d && e.t + e.d > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
});

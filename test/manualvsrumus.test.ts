// Episode ManualVsRumus (Long 3): angka benang merah sesuai naskah/long-3-manual-vs-rumus.md, rumus IF, layar meme polos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fmtDmy} from '../src/engine/formula';
import {F_KIRIM, F_KIRIM_IF, KAFE, M_SORE_LAST, P_ROWS, PREP_LAST, SORE, WARUNG, calcMember, calcOf, memberFinal, pesananCells, pesananFinal} from '../src/episodes/manualvsrumus/data';
import {ERR_ROWS, KIRIM_KAFE, KIRIM_WARUNG, M, UNIK, manualVsRumus} from '../src/episodes/manualvsrumus/script';

test('manualvsrumus: tanggal kirim dan sisa hari', () => {
  const c = calcOf(pesananFinal());
  assert.equal(c.value(`B${KAFE.row}`), 46373);
  assert.equal(fmtDmy(KIRIM_KAFE), '28/12/2026');
  assert.equal(fmtDmy(KIRIM_WARUNG), '29/12/2026');
  assert.equal(KAFE.admin, '24/12/2026');
  assert.equal(WARUNG.admin, '25/12/2026');
  assert.deepEqual(P_ROWS.map((r) => c.value(`E${r.row}`)), [1, 5, 7, 6]);
  // hanya Kafe Teras dan Warung Lima yang berubah dari tanggal manual
  const changed = P_ROWS.filter((r) => r !== KAFE && fmtDmy(c.value(`D${r.row}`) as number) !== r.admin).map((r) => r.row);
  assert.deepEqual(changed, [WARUNG.row]);
});

test('manualvsrumus: IF membuat baris kosong tetap kosong; pesanan sore terisi', () => {
  const plain = pesananCells();
  plain.D20 = F_KIRIM(20);
  assert.equal(fmtDmy(calcOf(plain).value('D20') as number), '30/12/1899');
  const f = calcOf(pesananFinal(true));
  assert.equal(f.value(`D${PREP_LAST}`), '');
  assert.equal(f.value(`E${PREP_LAST}`), '');
  assert.deepEqual(SORE.map((s) => fmtDmy(f.value(`D${s.row}`) as number)), ['22/12/2026', '23/12/2026', '29/12/2026']);
  assert.match(F_KIRIM_IF(2), /^=IF\(\$A2="";/);
});

test('manualvsrumus: member 8 -> 7 -> 9', () => {
  assert.deepEqual(ERR_ROWS, [4, 7]);
  assert.deepEqual(UNIK, {mentah: 8, rapi: 7, sore: 9});
  const m = calcMember(memberFinal(M_SORE_LAST));
  assert.equal(m.value('D10'), m.value('D3'));
  for (let r = 2; r <= M_SORE_LAST; r++) assert.match(String(m.value(`D${r}`)), /^628\d{8,11}$/, `D${r}`);
});

test('manualvsrumus: layar meme polos', () => {
  const ep = manualVsRumus;
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 3);
  const overlay = new Set(['ttl', 'sub', 'cap', 'fxparts', 'illus', 'lottie', 'kinbg', 'sfx', 'notif', 'vstag', 'vsboard', 'badge']);
  for (const m of memes) {
    const clash = ep.events.filter((e) => overlay.has(e.k) && e.t < m.t + m.d && e.t + e.d > m.t);
    assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], `meme ${m.src} harus polos`);
  }
  for (const [n, r] of Object.entries(M)) assert.ok(memes.some((e) => e.t === Math.round(r.t * 30)), `meme ${n} terjadwal`);
});

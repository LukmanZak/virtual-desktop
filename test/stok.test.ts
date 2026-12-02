// Episode StokP2 (D2P2 "Stok kok minus?"): angka naskah dari mesin rumus, saringan "tutup", tanpa meme, intro satu chip, <= 90 dtk.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ANGKA2, INTRO, TUTUP_ROWS, stokP2} from '../src/episodes/stokp2/script';
import {GELAS, LAST_B, ROW_SALAH, RULE_MINUS, TUTUP, TRANSAKSI, calcStok, stokRow} from '../src/episodes/stok/data';
import {isErr} from '../src/engine/formula';

test('stokp2: tutup cup -64 sebelum, 36 sesudah; gelas cup 162 sebelum, 62 sesudah', () => {
  assert.deepEqual(
    [ANGKA2.tutupSebelum, ANGKA2.tutupMasuk, ANGKA2.tutupKeluar, ANGKA2.tutupSesudah, ANGKA2.gelasSebelum, ANGKA2.gelasSesudah],
    [-64, 60, 124, 36, 162, 62],
  );
  assert.equal(ANGKA2.tutupMasukSesudah, 160);
});

test('stokp2: sesudah dibetulkan tidak ada stok negatif; sebelum hanya tutup cup yang minus', () => {
  const minus = (c: ReturnType<typeof calcStok>) => {
    const out: string[] = [];
    for (let r = 2; r <= LAST_B; r++) {
      const v = c.value(`E${r}`);
      if (!isErr(v) && typeof v === 'number' && v < 0) out.push(`E${r}`);
    }
    return out;
  };
  assert.deepEqual(minus(calcStok({bandung: true})), [`E${stokRow(TUTUP.kode)}`]);
  assert.deepEqual(minus(calcStok({bandung: true, betul: true})), []);
});

test('stokp2: aturan alarm =$E2<0 dan baris salah memakai kode lama gelas cup', () => {
  assert.equal(RULE_MINUS, '=$E2<0');
  assert.equal(TRANSAKSI[ROW_SALAH - 2].kode, GELAS.kode);
  assert.match(TRANSAKSI[ROW_SALAH - 2].ket, /tutup cup/);
});

test('stokp2: saringan "tutup" menampilkan 3 baris, baris salah paling atas', () => {
  assert.equal(TUTUP_ROWS.length, 3);
  assert.equal(TUTUP_ROWS[0], ROW_SALAH);
});

test('stokp2: tanpa meme; durasi <= 90 dtk', () => {
  assert.equal(stokP2.events.filter((e) => e.k === 'meme').length, 0);
  assert.ok(stokP2.duration / 30 <= 90, `durasi ${(stokP2.duration / 30).toFixed(1)} dtk`);
});

test('stokp2: intro seri hanya satu chip "Stok masuk & keluar", menyala', () => {
  const seri = stokP2.events.filter((e) => e.k === 'seri');
  assert.equal(seri.length, 1);
  const p = seri[0] as unknown as {modules: string[]; lit: number; episode: string};
  assert.deepEqual(p.modules, ['Stok masuk & keluar']);
  assert.equal(p.lit, 0);
  assert.match(p.episode, /Part 2$/);
  assert.ok(INTRO.t > 0);
});

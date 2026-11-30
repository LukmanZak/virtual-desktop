// Episode D1 Master (naskah/d1-master-barang.md): fungsi baru mesin rumus, syarat jujur data, validasi rumus, meme polos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Calc} from '../src/engine/formula';
import {shiftFormula} from '../src/engine/fill';
import {
  ADMIN,
  BARANG,
  COBA,
  DUP,
  KATEGORI,
  KODE_ADMIN_BETUL,
  KODE_KEMBAR,
  KODE_TUTUP_BARU,
  LAST,
  PAIRS,
  ROW_ADMIN,
  ROW_COBA,
  ROW_GELAS,
  ROW_TUTUP,
  RULE_CF,
  RULE_DV,
  calcOf,
  masterCells,
  pasteValues,
  stageCells,
} from '../src/episodes/master/data';
import {INTRO, M, master} from '../src/episodes/master/script';

test('master: LEFT, TEXT, AND, wildcard, rentang membesar seperti Sheets', () => {
  const c = new Calc({A1: 'PK-001', A2: 'PK-002', A3: 'BJ-001', A4: 'PK-001', B1: '1', B2: '1', B3: '1', B4: '2'}, {decimalComma: true});
  const v = (f: string) => c.evalLoose(f);
  assert.equal(v('=LEFT(A1;3)'), 'PK-');
  assert.equal(v('=TEXT(7;"000")'), '007');
  assert.equal(v('=LEFT(A1;3)&TEXT(180+1;"000")'), 'PK-181');
  assert.equal(v('=AND(1=1; 2=2)'), true);
  assert.equal(v('=AND(1=1; 2=3)'), false);
  assert.equal(v('=COUNTIF(A1:A4; "PK*")'), 3);
  assert.equal(v('=COUNTIFS(A1:A4; "PK*"; B1:B4; ">1")'), 1);
  assert.equal(v('=COUNTIF(A1:A4; "pk-001")'), 2); // tak peka huruf besar-kecil
  assert.equal(v('=COUNTIF(A1:A4; "PK-001 ")'), 0); // spasi di ujung dianggap beda
  assert.equal(v('=COUNTIF(A1:A4; Z9)'), 0); // sel kriteria kosong tidak menghitung sel kosong
});

test('master: data 1.000 baris, 985 kode unik + 15 pemakai ulang = 30 baris duplikat', () => {
  assert.equal(BARANG.length, 1000);
  assert.equal(LAST, 1001);
  const codes = new Set(BARANG.map((b) => b.kode));
  assert.equal(codes.size, 985);
  assert.equal(PAIRS.length, 15);
  for (const k of KATEGORI) assert.equal(BARANG.filter((b) => b.kategori === k.nama).length, k.baris, k.awalan);
  // nama barang unik, pasangan utama di baris 7 dan 641, PK hanya punya satu duplikat
  assert.equal(new Set(BARANG.map((b) => b.nama)).size, 1000);
  assert.equal(BARANG[ROW_GELAS - 2].kode, KODE_KEMBAR);
  assert.equal(BARANG[ROW_TUTUP - 2].kode, KODE_KEMBAR);
  assert.equal(BARANG[ROW_GELAS - 2].nama, 'Gelas Cup 12 oz');
  assert.equal(BARANG[ROW_TUTUP - 2].nama, 'Tutup Cup 12 oz');
  assert.equal(BARANG.filter((b) => b.kode.startsWith('PK')).length, 181);
  // pemilik kode selalu di atas pemakai ulangnya; tak ada duplikat lain di 40 baris pertama kecuali baris 7
  for (const p of PAIRS) assert.ok(p.owner < p.dup);
  for (const p of PAIRS.filter((x) => x.owner !== ROW_GELAS - 2)) assert.ok(p.owner >= 60);
  // tidak ada kode berspasi di data awal
  for (const b of BARANG) assert.equal(b.kode, b.kode.trim());
});

test('master: kolom Cek, hitung duplikat 30 -> 0 sesudah tempel nilai', () => {
  assert.equal(DUP.sebelum, 30);
  assert.equal(DUP.sesudah, 0);
  const c = calcOf(stageCells({cek: true}));
  assert.equal(c.value(`E${ROW_GELAS}`), 2);
  assert.equal(c.value(`E${ROW_TUTUP}`), 2);
  assert.equal(c.value('E2'), 1);
  const after = calcOf(stageCells({cek: true, tempel: true}));
  for (let r = 2; r <= LAST; r += 37) assert.equal(after.value(`E${r}`), 1, `E${r}`);
});

test('master: Ke- dan Kode baru memperbaiki 15 baris, tutup cup jadi PK-181', () => {
  const c = calcOf(stageCells({cek: true, ke: true, baru: true}));
  assert.equal(c.value(`F${ROW_TUTUP}`), 2);
  assert.equal(c.value(`F${ROW_GELAS}`), 1);
  assert.equal(c.value(`G${ROW_TUTUP}`), KODE_TUTUP_BARU);
  assert.equal(c.value(`G${ROW_GELAS}`), KODE_KEMBAR);
  let dua = 0;
  for (let r = 2; r <= LAST; r++) if (c.value(`F${r}`) === 2) dua++;
  assert.equal(dua, 15);
  const paste = pasteValues();
  const baru = Object.values(paste);
  assert.equal(new Set(baru).size, 1000, 'semua kode baru unik');
  // PK hanya punya satu duplikat, jadi PK-182 dan PK-183 masih bebas
  assert.ok(!baru.includes('PK-182') && !baru.includes('PK-183'));
  // kolom lain tidak berubah
  assert.equal(String(calcOf(stageCells({tempel: true, baru: false, cek: false})).value(`B${ROW_TUTUP}`)), 'Tutup Cup 12 oz');
  // nomor baru sesudah nomor terakhir kategorinya
  for (const k of KATEGORI) {
    const baruK = BARANG.map((b, i) => ({b, i})).filter(({b, i}) => b.kategori === k.nama && paste[`A${i + 2}`] !== b.kode);
    assert.equal(baruK.length, k.baris - k.akhir, k.awalan);
    const ns = baruK.map(({i}) => parseInt(paste[`A${i + 2}`].slice(3), 10)).sort((a, b) => a - b);
    assert.deepEqual(ns, Array.from({length: k.baris - k.akhir}, (_, j) => k.akhir + 1 + j), k.awalan);
  }
});

test('master: kotak cari XLOOKUP sebelum dan sesudah tempel nilai', () => {
  assert.equal(calcOf({...stageCells(), I2: KODE_KEMBAR}).value('I3'), 'Gelas Cup 12 oz');
  assert.equal(calcOf({...stageCells({tempel: true}), I2: KODE_TUTUP_BARU}).value('I3'), 'Tutup Cup 12 oz');
  assert.equal(calcOf({...stageCells(), I2: 'XX-999'}).value('I3'), 'Tidak ada');
});

test('master: Cek lolos untuk kode berspasi; validasi rumus menolak PK-181 dan PK-181␣, menerima PK-182', () => {
  const base = stageCells({cek: true, tempel: true, admin: true});
  const c = calcOf(base);
  assert.equal(c.value(`E${ROW_ADMIN}`), 1, 'COUNTIF menganggap berspasi berbeda');
  assert.equal(c.value(`E${ROW_TUTUP}`), 1);
  const valid = (ref: string, text: string, cells = base) => {
    const cc = calcOf({...cells, [ref]: text});
    const p = /^([A-Z]+)(\d+)$/.exec(ref)!;
    return cc.evalLoose(shiftFormula(RULE_DV, Number(p[2]) - 2, 0)) === true;
  };
  assert.equal(valid(`A${ROW_COBA}`, KODE_TUTUP_BARU), false, 'kode sudah dipakai');
  assert.equal(valid(`A${ROW_COBA}`, `${KODE_TUTUP_BARU} `), false, 'kode berspasi');
  assert.equal(valid(`A${ROW_COBA}`, COBA.kode), true);
  // isian lama berspasi ditandai; sesudah dibetulkan sah
  assert.equal(valid(`A${ROW_ADMIN}`, ADMIN.kode), false);
  assert.equal(valid(`A${ROW_ADMIN}`, KODE_ADMIN_BETUL), true);
  // aturan sah untuk semua baris awal
  for (let r = 2; r <= LAST; r += 43) assert.equal(valid(`A${r}`, String(c.value(`A${r}`))), true, `A${r}`);
});

test('master: format bersyarat merah di dua baris PK-001 dan hilang sesudah tempel nilai', () => {
  const before = calcOf(stageCells({}));
  const hit = (cells: ReturnType<typeof masterCells>, r: number) => calcOf(cells).evalLoose(shiftFormula(RULE_CF, r - 2, 0)) === true;
  const cells = stageCells({});
  assert.equal(hit(cells, ROW_GELAS), true);
  assert.equal(hit(cells, ROW_TUTUP), true);
  assert.equal(hit(cells, 2), false);
  assert.equal(hit(cells, 1004), false, 'baris kosong tidak merah');
  assert.equal(hit(stageCells({tempel: true}), ROW_TUTUP), false);
  void before;
});

test('master: satu meme polos setelah adegan tanya', () => {
  const ep = master;
  const memes = ep.events.filter((e) => e.k === 'meme');
  assert.equal(memes.length, 1);
  const overlay = new Set(['ttl', 'sub', 'cap', 'fxparts', 'kin', 'kinbg', 'lottie', 'sfx', 'seri', 'qcard']);
  const clash = ep.events.filter((e) => overlay.has(e.k) && e.t < memes[0].t + memes[0].d && e.t + e.d > memes[0].t);
  assert.deepEqual(clash.map((e) => `${e.k}@${(e.t / 30).toFixed(2)}`), [], 'layar meme harus polos');
  assert.equal(memes[0].t, Math.round(M.M1.t * 30));
  // meme tepat sesudah adegan tanya dan sebelum adegan cek
  const subs = ep.events.filter((e) => e.k === 'sub');
  assert.ok(subs.length > 0);
});

test('master: intro seri Gudang & Operasional tepat sesudah meme, tanpa narasi, judul episode Data Master untuk barang', () => {
  const ep = master;
  const seri = ep.events.filter((e) => e.k === 'seri');
  assert.equal(seri.length, 1);
  assert.equal(seri[0].episode, 'Data Master untuk barang');
  assert.deepEqual(seri[0].title, ['Gudang &', 'Operasional']);
  assert.ok(seri[0].modules.length === 5 && !seri[0].modules.some((m: string) => /\d/.test(m)), 'chip modul tanpa nomor');
  const meme = ep.events.find((e) => e.k === 'meme')!;
  assert.ok(seri[0].t >= meme.t + meme.d, 'intro mulai sesudah meme');
  assert.equal(seri[0].t, Math.round(INTRO.t * 30));
  // tidak ada suara narasi selama intro
  const voice = (ep as unknown as {voice?: {t: number; d: number}[]}).voice ?? [];
  for (const v of voice) assert.ok(v.t + v.d <= seri[0].t || v.t >= seri[0].t + seri[0].d, 'narasi tidak berjalan saat intro');
  assert.ok(!ep.events.some((e) => e.k === 'sub' && e.t < seri[0].t + seri[0].d && e.t + e.d > seri[0].t), 'tanpa subtitle saat intro');
});

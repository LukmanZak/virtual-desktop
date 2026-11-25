// Uji tiruan Code.gs episode "Dashboard terkirim tiap Senin": menjalankan skrip yang sama dengan yang tampil di video
// terhadap tiruan SpreadsheetApp/DriveApp/DocumentApp/MailApp/ScriptApp. Menguji alur logika, BUKAN API Google yang sebenarnya.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {CODE} from '../src/episodes/senin/code';
import {TEMPLATE_TEKS, laporanNilai} from '../src/episodes/senin/data';

const N = laporanNilai();

interface Mail {
  to: string;
  subject: string;
  htmlBody: string;
  inlineImages: Record<string, {title: string; mime: string}>;
  attachments: {name: string; mime: string; content: string}[];
}

const makeEnv = () => {
  const mails: Mail[] = [];
  const copies: {id: string; name: string; text: string; images: string[]; tables: string[][][]; trashed: boolean}[] = [];
  const patterns: string[] = [];
  const triggers: {fn: string; chain: string[]; created: boolean}[] = [];
  let seq = 0;

  const cell = (v: string) => ({getDisplayValue: () => v, getDisplayValues: () => [[v]]});
  const values: Record<string, string> = {C3: N.minggu, Q5: N.jangkauan, Q6: N.interaksi, Q7: N.tingkat};
  const chart = (title: string) => ({getOptions: () => ({get: (k: string) => (k === 'title' ? title : undefined)}), getAs: (mime: string) => ({title, mime})});

  const sandbox = {
    SpreadsheetApp: {
      getActive: () => ({
        getSheetByName: (n: string) => {
          assert.equal(n, 'Dashboard');
          return {
            getRange: (ref: string) => (ref === 'K5:N9' ? {getDisplayValues: () => N.top5.map((r) => [...r])} : cell(values[ref])),
            getCharts: () => [chart('Jangkauan'), chart('Interaksi'), chart('Tingkat interaksi'), chart('Jangkauan naik atau turun?'), chart('Format mana yang paling disukai?')],
          };
        },
      }),
    },
    DriveApp: {
      getFileById: (id: string) => {
        assert.equal(id, 'ID_TEMPLATE_LAPORAN');
        return {
          makeCopy: (name: string) => {
            const c = {id: `doc${++seq}`, name, text: TEMPLATE_TEKS, images: [] as string[], tables: [] as string[][][], trashed: false};
            copies.push(c);
            return {
              getId: () => c.id,
              setTrashed: (t: boolean) => {
                c.trashed = t;
              },
              getAs: (mime: string) => {
                assert.equal(mime, 'application/pdf');
                const tabel = c.tables.flat().map((r) => r.join(' | ')).join('\n');
                return {name: `${c.name}.pdf`, mime, content: `${c.text}\n[gambar:${c.images.join(',')}]\n${tabel}`};
              },
            };
          },
        };
      },
    },
    DocumentApp: {
      openById: (id: string) => {
        const c = copies.find((x) => x.id === id);
        assert.ok(c, `dokumen ${id} tidak ada`);
        return {
          getBody: () => ({
            replaceText: (pattern: string, replacement: unknown) => {
              assert.equal(typeof replacement, 'string', 'replaceText butuh teks');
              patterns.push(pattern);
              c.text = c.text.replace(new RegExp(pattern, 'g'), replacement as string);
            },
            appendImage: (blob: {title: string}) => {
              c.images.push(blob.title);
            },
            appendTable: (cells: string[][]) => {
              assert.ok(Array.isArray(cells) && cells.every((r) => Array.isArray(r) && r.every((x) => typeof x === 'string')), 'appendTable butuh larik 2D berisi teks');
              c.tables.push(cells);
            },
          }),
          saveAndClose: () => undefined,
        };
      },
    },
    MailApp: {
      sendEmail: (m: Mail) => {
        mails.push(m);
      },
    },
    ScriptApp: {
      WeekDay: {MONDAY: 'MONDAY'},
      newTrigger: (fn: string) => {
        const t = {fn, chain: [] as string[], created: false};
        triggers.push(t);
        const b: Record<string, unknown> = {};
        b.timeBased = () => (t.chain.push('timeBased'), b);
        b.onWeekDay = (d: string) => (t.chain.push(`onWeekDay:${d}`), b);
        b.atHour = (h: number) => (t.chain.push(`atHour:${h}`), b);
        b.create = () => ((t.created = true), t);
        return b;
      },
    },
    MimeType: {PDF: 'application/pdf'},
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(CODE, ctx);
  return {ctx, mails, copies, patterns, triggers};
};

test('Code.gs valid secara sintaks dan baris <= 46 karakter (muat di portrait)', () => {
  new vm.Script(CODE);
  CODE.split('\n').forEach((l, i) => assert.ok(l.length <= 46, `baris ${i + 1} terlalu panjang (${l.length}): ${l}`));
});

test('angka laporan sama dengan dashboard: minggu 12, tiga kartu, lima teratas', () => {
  assert.equal(N.minggu, '12');
  assert.match(N.jangkauan, /^\d{2}\.\d{3}$/);
  assert.match(N.tingkat, /%$/);
  assert.equal(N.top5.length, 5);
  assert.equal(N.top5[0][1], 'Cara seduh V60 di rumah');
  assert.deepEqual(Object.values(N.delta).map((d) => d[0]), ['▲', '▲', '▼']);
  assert.equal(N.tren.length, 8);
});

test('kirimDashboard: 1 email ke 3 penerima, gambar grafik tren di badan, lampiran PDF berisi angka dan tabel', () => {
  const env = makeEnv();
  vm.runInContext('kirimDashboard()', env.ctx);
  assert.equal(env.mails.length, 1);
  const m = env.mails[0];
  assert.equal(m.to.split(',').length, 3, 'tiga penerima dipisah koma');
  assert.ok(m.to.split(',').every((a) => /^[\w.]+@kopisenja\.example$/.test(a)));
  assert.equal(m.subject, `Dashboard konten minggu ${N.minggu}`);
  assert.ok(m.htmlBody.includes('cid:grafik'));
  assert.ok(m.htmlBody.includes(N.jangkauan) && m.htmlBody.includes(N.interaksi) && m.htmlBody.includes(N.tingkat));
  assert.equal(m.inlineImages.grafik.title, 'Jangkauan naik atau turun?', 'harus grafik tren, bukan kartu skor');
  assert.equal(m.inlineImages.grafik.mime, 'image/png');
  assert.equal(m.attachments.length, 1);
  const pdf = m.attachments[0];
  assert.equal(pdf.mime, 'application/pdf');
  assert.equal(pdf.name, `Laporan minggu ${N.minggu}.pdf`);
  assert.ok(!pdf.content.includes('{{'), 'placeholder tersisa di PDF');
  for (const k of [N.minggu, N.jangkauan, N.interaksi, N.tingkat]) assert.ok(pdf.content.includes(k), `PDF tanpa ${k}`);
  assert.ok(pdf.content.includes('[gambar:Jangkauan naik atau turun?]'));
  for (const r of N.top5) assert.ok(pdf.content.includes(r.join(' | ')), `baris ${r[1]} tidak ada di PDF`);
});

test('salinan template dibuang dan pola regex meloloskan kurung kurawal', () => {
  const env = makeEnv();
  vm.runInContext('kirimDashboard()', env.ctx);
  assert.equal(env.copies.length, 1);
  assert.ok(env.copies.every((c) => c.trashed));
  assert.ok(env.patterns.length >= 4 && env.patterns.every((p) => p.startsWith('\\{\\{') && p.endsWith('\\}\\}')));
});

test('pasangJadwal: pemicu kirimDashboard, berbasis waktu, tiap Senin jam 8, dibuat sekali', () => {
  const env = makeEnv();
  vm.runInContext('pasangJadwal()', env.ctx);
  assert.equal(env.triggers.length, 1);
  assert.equal(env.triggers[0].fn, 'kirimDashboard');
  assert.deepEqual(env.triggers[0].chain, ['timeBased', 'onWeekDay:MONDAY', 'atHour:8']);
  assert.ok(env.triggers[0].created);
});

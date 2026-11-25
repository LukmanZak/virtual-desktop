// Uji tiruan Code.gs: menjalankan skrip yang sama dengan yang tampil di video terhadap tiruan SpreadsheetApp/DriveApp/DocumentApp.
// Ini menguji alur logika (pembacaan baris, penggantian placeholder, nama PDF, penghapusan salinan), BUKAN API Google yang sebenarnya.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {CODE} from '../src/episodes/rapor/code';
import {HEADER, SISWA, TEMPLATE_TEXT, computeRows} from '../src/episodes/rapor/data';

interface Env {
  ctx: vm.Context;
  folderFiles: {id: string; name: string; content: string}[];
  copies: {id: string; name: string; text: string; trashed: boolean}[];
  menus: {name: string; items: [string, string][]; added: boolean}[];
  alerts: string[];
  patterns: string[];
  templateText: () => string;
}

const makeEnv = (extraBlankRow = false): Env => {
  const rows = computeRows(true);
  const values: string[][] = [[...HEADER], ...rows.map((r) => HEADER.map((h) => r[h]))];
  if (extraBlankRow) values.push(HEADER.map(() => ''));
  let seq = 0;
  const tmpl = {text: TEMPLATE_TEXT};
  const env: Env = {ctx: null as unknown as vm.Context, folderFiles: [], copies: [], menus: [], alerts: [], patterns: [], templateText: () => tmpl.text};
  const docs = new Map<string, {text: string}>();

  const sandbox = {
    SpreadsheetApp: {
      getUi: () => ({
        createMenu: (name: string) => {
          const m = {name, items: [] as [string, string][], added: false};
          env.menus.push(m);
          const chain = {
            addItem: (label: string, fn: string) => {
              m.items.push([label, fn]);
              return chain;
            },
            addToUi: () => {
              m.added = true;
            },
          };
          return chain;
        },
        alert: (msg: string) => env.alerts.push(msg),
      }),
      getActive: () => ({
        getSheetByName: (n: string) => {
          assert.equal(n, 'Nilai');
          return {getDataRange: () => ({getDisplayValues: () => values.map((r) => [...r])})};
        },
      }),
    },
    DriveApp: {
      getFolderById: (id: string) => {
        assert.equal(id, 'ID_FOLDER_DRIVE');
        return {
          createFile: (blob: {name: string; content: string}) => {
            const file = {id: `pdf${++seq}`, name: blob.name, content: blob.content};
            env.folderFiles.push(file);
            return {
              setName: (n: string) => {
                file.name = n;
              },
            };
          },
        };
      },
      getFileById: (id: string) => {
        assert.equal(id, 'ID_TEMPLATE_DOCS');
        return {
          makeCopy: (name: string, folder: unknown) => {
            assert.ok(folder, 'makeCopy butuh folder tujuan');
            const copy = {id: `doc${++seq}`, name, text: tmpl.text, trashed: false};
            env.copies.push(copy);
            docs.set(copy.id, copy);
            return {
              getId: () => copy.id,
              setTrashed: (t: boolean) => {
                copy.trashed = t;
              },
              getAs: (mime: string) => {
                assert.equal(mime, 'application/pdf');
                return {name: copy.name, content: copy.text};
              },
            };
          },
        };
      },
    },
    DocumentApp: {
      openById: (id: string) => {
        const d = docs.get(id);
        assert.ok(d, `dokumen ${id} tidak ada`);
        return {
          getBody: () => ({
            replaceText: (pattern: string, replacement: unknown) => {
              assert.equal(typeof replacement, 'string', 'replaceText butuh teks, bukan angka');
              env.patterns.push(pattern);
              d.text = d.text.replace(new RegExp(pattern, 'g'), replacement as string);
            },
          }),
          saveAndClose: () => undefined,
        };
      },
    },
    MimeType: {PDF: 'application/pdf'},
  };
  env.ctx = vm.createContext(sandbox);
  vm.runInContext(CODE, env.ctx);
  return env;
};

test('Code.gs valid secara sintaks dan baris <= 46 karakter (muat di portrait)', () => {
  new vm.Script(CODE);
  CODE.split('\n').forEach((l, i) => assert.ok(l.length <= 46, `baris ${i + 1} terlalu panjang (${l.length}): ${l}`));
});

test('onOpen membuat menu Rapor yang memanggil buatSemuaRapor', () => {
  const env = makeEnv();
  vm.runInContext('onOpen()', env.ctx);
  assert.equal(env.menus.length, 1);
  assert.equal(env.menus[0].name, 'Rapor');
  assert.deepEqual(env.menus[0].items, [['Buat semua rapor (PDF)', 'buatSemuaRapor']]);
  assert.ok(env.menus[0].added);
  assert.equal(vm.runInContext('typeof buatSemuaRapor', env.ctx), 'function');
});

test('buatSemuaRapor: 1 PDF per siswa, tanpa sisa placeholder, nilai sesuai, salinan dibuang', () => {
  const env = makeEnv();
  vm.runInContext('buatSemuaRapor()', env.ctx);
  const rows = computeRows(true);
  assert.equal(env.folderFiles.length, SISWA.length);
  assert.equal(new Set(env.folderFiles.map((f) => f.name)).size, SISWA.length);
  rows.forEach((r, i) => {
    const pdf = env.folderFiles[i];
    assert.equal(pdf.name, `Rapor - ${r.Nama}.pdf`);
    assert.ok(!pdf.content.includes('{{'), `placeholder tersisa di ${pdf.name}`);
    for (const h of HEADER) assert.ok(pdf.content.includes(`${h}: ${r[h]}`), `${pdf.name}: ${h} salah`);
  });
  assert.ok(env.copies.every((c) => c.trashed), 'ada salinan Docs yang tidak dibuang');
  assert.equal(env.copies.length, SISWA.length);
  assert.equal(env.templateText(), TEMPLATE_TEXT, 'template asli tidak boleh berubah');
  assert.deepEqual(env.alerts, ['10 rapor berhasil dibuat.']);
  // pola regex ganti() harus meloloskan kurung kurawal
  assert.ok(env.patterns.every((p) => p.startsWith('\\{\\{') && p.endsWith('\\}\\}')));
  // desimal berkoma (locale id) tidak berubah jadi titik
  const aditya = env.folderFiles[0].content;
  assert.ok(aditya.includes('Rata-rata: 88,2') && aditya.includes('Peringkat: 4') && aditya.includes('Predikat: B'));
});

test('baris kosong di akhir sheet dilewati', () => {
  const env = makeEnv(true);
  vm.runInContext('buatSemuaRapor()', env.ctx);
  assert.equal(env.folderFiles.length, SISWA.length);
  assert.deepEqual(env.alerts, ['10 rapor berhasil dibuat.']);
});

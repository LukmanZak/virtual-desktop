// Uji tiruan Code.gs G6: skrip yang sama dengan yang tampil di video dijalankan terhadap tiruan SpreadsheetApp/CalendarApp/ScriptApp.
// Menguji ALUR (cari lewat ID, bandingkan jam, setTime, tidak membuat agenda baru), BUKAN API Google yang asli.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {CODE} from '../src/episodes/kalendergeser/code';
import {HEAD, KALENDER, N_AGENDA, ROW_AUTO, ROWS_MENU, SESI, jadwalCells} from '../src/episodes/kalender/data';

interface Ev {
  id: string;
  start: Date;
  end: Date;
  loc: string;
}
const makeEnv = () => {
  const table: string[][] = [HEAD.slice(), ...SESI.map((s) => [s.judul, s.tanggal, s.mulai, s.selesai, s.lokasi, 'Sudah dibuat', s.id])];
  const events = new Map<string, Ev>(SESI.map((s) => [s.id, {id: s.id, start: new Date(`${s.tanggal}T${s.mulai}:00+07:00`), end: new Date(`${s.tanggal}T${s.selesai}:00+07:00`), loc: s.lokasi}]));
  const log = {alerts: [] as string[], menus: [] as {name: string; items: [string, string][]; added: boolean}[], triggers: [] as any[], created: 0, edited: 0};
  const wrap = (e: Ev) => ({
    getStartTime: () => e.start,
    getLocation: () => e.loc,
    setTime: (a: Date, b: Date) => {
      e.start = a;
      e.end = b;
    },
    setLocation: (l: string) => {
      e.loc = l;
    },
  });
  const sheet = {getDataRange: () => ({getDisplayValues: () => table.map((r) => [...r])}), getName: () => 'Jadwal'};
  const sandbox = {
    SpreadsheetApp: {
      getUi: () => ({
        createMenu: (name: string) => {
          const m = {name, items: [] as [string, string][], added: false};
          log.menus.push(m);
          const chain = {addItem: (l: string, fn: string) => (m.items.push([l, fn]), chain), addToUi: () => void (m.added = true)};
          return chain;
        },
        alert: (msg: string) => log.alerts.push(msg),
      }),
      getActiveSheet: () => sheet,
      getActive: () => ({id: 'ss'}),
    },
    CalendarApp: {
      getCalendarsByName: (n: string) => {
        assert.equal(n, KALENDER);
        return [{getEventById: (id: string) => (events.has(id) ? wrap(events.get(id)!) : null), createEvent: () => log.created++}];
      },
    },
    ScriptApp: {
      newTrigger: (fn: string) => {
        const t: any = {fn};
        log.triggers.push(t);
        const chain: any = {forSpreadsheet: (s: unknown) => ((t.ss = s), chain), onEdit: () => ((t.type = 'onEdit'), chain), create: () => void (t.created = true)};
        return chain;
      },
    },
    Date,
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(CODE, ctx);
  const call = (fn: string, ...a: unknown[]) => (ctx as any)[fn](...a);
  const setJam = (row: number, mulai: string, selesai: string) => {
    table[row - 1][2] = mulai;
    table[row - 1][3] = selesai;
  };
  return {table, events, log, call, setJam, ctx};
};

test('onOpen menambah menu Jadwal > Perbarui agenda', () => {
  const env = makeEnv();
  env.call('onOpen');
  assert.deepEqual(env.log.menus.map((m) => [m.name, m.items, m.added]), [['Jadwal', [['Perbarui agenda', 'perbarui']], true]]);
});

test('perbarui: awal 0, tiga baris diubah -> 3, diulang -> 0, jumlah agenda tetap 100', () => {
  const env = makeEnv();
  assert.equal(env.events.size, N_AGENDA);
  env.call('perbarui');
  assert.deepEqual(env.log.alerts, ['0 agenda diperbarui']);
  for (const r of ROWS_MENU) env.setJam(r, '20:00', '21:30');
  env.call('perbarui');
  assert.equal(env.log.alerts.at(-1), '3 agenda diperbarui');
  for (const r of ROWS_MENU) {
    const ev = env.events.get(SESI[r - 2].id)!;
    assert.equal(ev.start.toISOString(), new Date(`${SESI[r - 2].tanggal}T20:00:00+07:00`).toISOString());
    assert.equal(ev.end.toISOString(), new Date(`${SESI[r - 2].tanggal}T21:30:00+07:00`).toISOString());
  }
  env.call('perbarui');
  assert.equal(env.log.alerts.at(-1), '0 agenda diperbarui');
  assert.equal(env.events.size, N_AGENDA);
  assert.equal(env.log.created, 0, 'tidak boleh membuat agenda baru');
});

test('agenda yang dihapus di kalender dilewati dan tidak dibuat ulang', () => {
  const env = makeEnv();
  env.events.delete(SESI[9].id);
  env.setJam(11, '20:00', '21:30');
  env.call('perbarui');
  assert.equal(env.log.alerts.at(-1), '0 agenda diperbarui');
  assert.equal(env.events.size, N_AGENDA - 1);
  assert.equal(env.log.created, 0);
});

test('saatDiedit menggeser tepat satu agenda (baris 14)', () => {
  const env = makeEnv();
  env.setJam(ROW_AUTO, '20:00', '21:30');
  const before = [...env.events.values()].map((e) => e.start.toISOString());
  const e = {range: {getSheet: () => ({getDataRange: () => ({getDisplayValues: () => env.table.map((r) => [...r])})}), getRow: () => ROW_AUTO}};
  env.call('saatDiedit', e);
  const after = [...env.events.values()].map((x) => x.start.toISOString());
  assert.equal(after.filter((x, i) => x !== before[i]).length, 1);
  assert.equal(env.events.get(SESI[ROW_AUTO - 2].id)!.start.toISOString(), new Date(`${SESI[ROW_AUTO - 2].tanggal}T20:00:00+07:00`).toISOString());
  assert.equal(env.events.size, N_AGENDA);
});

test('pasangTrigger memasang trigger onEdit untuk saatDiedit', () => {
  const env = makeEnv();
  env.call('pasangTrigger');
  assert.equal(env.log.triggers.length, 1);
  assert.deepEqual([env.log.triggers[0].fn, env.log.triggers[0].type, env.log.triggers[0].created], ['saatDiedit', 'onEdit', true]);
});

test('kode: tiap baris <= 46 karakter dan data sheet konsisten dengan jadwalCells', () => {
  for (const l of CODE.split('\n')) assert.ok(l.length <= 46, `terlalu panjang (${l.length}): ${l}`);
  const c = jadwalCells(ROWS_MENU);
  assert.equal(c.C11, '20:00');
  assert.equal(c.D13, '21:30');
  assert.equal(c.C14, '19:00');
});

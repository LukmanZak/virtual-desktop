// Episode contoh kecil: dua aplikasi berdampingan (Chrome + Google Sheets dan Excel) untuk menguji desktop multi-jendela.
import {Scene} from '../../core/builder';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg} from '../../apps/sheets/layout';

const data: Record<string, string> = {
  A1: 'Produk', B1: 'Jan', C1: 'Feb', D1: 'Mar', E1: 'Rata-rata',
  A2: 'Kopi', B2: '120', C2: '135', D2: '150',
  A3: 'Teh', B3: '80', C3: '95', D3: '88',
  A4: 'Susu', B4: '60', C4: '72', D4: '66',
  A5: 'Roti', B5: '45', C5: '50', D5: '58',
};

const google: SheetCfg = {
  skin: 'google', title: 'Penjualan Q1', tabs: ['Sheet1'], cols: [120, 80, 80, 80, 100], defColW: 80, base: data,
  styles: [{range: 'A1:E1', style: {bold: true, bg: '#e8f0fe', align: 'center'}}],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'], extItems: [],
};
const excel: SheetCfg = {
  skin: 'excel', title: 'Penjualan.xlsx', tabs: ['Sheet1'], cols: [120, 80, 80, 80, 100], defColW: 80, base: data,
  styles: [{range: 'A1:E1', style: {bold: true, bg: '#e2f0e8', align: 'center'}}],
  menus: ['Home', 'Insert', 'Draw', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'], extItems: [],
};

const apps: AppDef[] = [
  {id: 'gs', type: 'sheets', cfg: google},
  {id: 'xl', type: 'excel', cfg: excel},
];
const windows: WindowDef[] = [
  {id: 'chrome', kind: 'chrome', title: 'Chrome', dock: 'chrome', rect: {x: 40, y: 56, w: 930, h: 860},
    tabs: [{app: 'gs', title: 'Penjualan Q1 - Google Sheets', url: 'docs.google.com/spreadsheets/d/1xYz…/edit', icon: 'sheets.svg'}]},
  {id: 'excel', kind: 'native', title: 'Penjualan.xlsx', dock: 'excel', app: 'xl', rect: {x: 990, y: 76, w: 890, h: 840}},
];

export const buildDemo = (): Episode => {
  const s = new Scene();
  s.curSet('rect:1500,900,1,1');
  s.open('chrome', 0.5).wait(0.4);
  s.open('excel', 0.5).wait(0.8);
  s.focus('chrome');
  s.step(1, 2, 'Google Sheets', 6);
  s.cam('gs:A1:E5', 0.9, {zmaxL: 1.8});
  s.wait(0.9);
  s.cur('gs:E2', 0.8); s.click(0.08); s.ev('sheet.select', {app: 'gs', a: 'E2'}); s.wait(0.1);
  s.do('sheet.type', {app: 'gs', ref: 'E2', text: '=AVERAGE(B2:D2)'}, 1.1);
  s.cur('gs:E2', 0.5); s.click(0.05); s.ev('sheet.select', {app: 'gs', a: 'E2'});
  s.cur('gs:handle:E2', 0.4); s.click(0.05);
  s.par((b) => b.cur('gs:handle:E5', 1.0), (b) => b.ev('sheet.fill', {app: 'gs', from: 'E2', to: 'E5'}, 1.0));
  s.wait(1.0);
  s.step(2, 2, 'Excel', 6);
  s.focus('excel');
  s.cam('xl:A1:E5', 0.9, {zmaxL: 1.8});
  s.wait(0.8);
  s.cur('xl:E2', 0.9); s.click(0.08); s.ev('sheet.select', {app: 'xl', a: 'E2'}); s.wait(0.1);
  s.do('sheet.type', {app: 'xl', ref: 'E2', text: '=AVERAGE(B2:D2)'}, 1.1);
  s.cur('xl:E2', 0.5); s.click(0.05); s.ev('sheet.select', {app: 'xl', a: 'E2'});
  s.cur('xl:handle:E2', 0.4); s.click(0.05);
  s.par((b) => b.cur('xl:handle:E5', 1.0), (b) => b.ev('sheet.fill', {app: 'xl', from: 'E2', to: 'E5'}, 1.0));
  s.wait(1.2);
  s.cam('wide', 1.0);
  s.cap('Satu desktop, banyak aplikasi', 2.4);
  s.wait(2.6);
  return s.build({id: 'demo', name: 'Demo: Google Sheets + Excel', clock: 'Rab 09.41', locale: 'id', apps, windows, tail: 0.5});
};

export const demo = buildDemo();

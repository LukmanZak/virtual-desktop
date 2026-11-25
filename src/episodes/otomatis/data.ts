// Data episode "Dashboard dari nol sampai terkirim otomatis": Sheets dimulai KOSONG dan dibangun lewat kejadian.
// Angka akhirnya harus sama dengan dashboard jadi di episode Dashboard/Senin (dibuktikan test/otomatis.test.ts).
import type {CellStyle, SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {FORMULA_TOP5, dashboardTab, dataTab, sheetCfg as dashboardCfg} from '../dashboard/script';
import {HEADER, dataCells} from '../dashboard/data';

const INK = '#2f2a45';

/** Sel data (baris 2..61) yang ditempel bertahap oleh sheet.paste; judul kolom diketik terpisah. */
export const PASTE_CELLS = (() => {
  const all = dataCells();
  return Object.fromEntries(Object.entries(all).filter(([ref]) => !/^[A-F]1$/.test(ref)));
})();

export const HEADERS = [...HEADER];

/** Tab Data kosong: hanya format angka/rata tengah (tidak terlihat sampai ada isinya). */
export const dataTabZero: SheetTab = {
  ...dataTab,
  base: {},
  styles: [
    {range: 'B2:B61', style: {align: 'center'}},
    {range: 'E2:F61', style: {fmt: 'int'}},
  ],
  paste: PASTE_CELLS,
};

/** Gaya header tab Data, diberikan lewat sheet.format setelah judul kolom diketik. */
export const DATA_HEADER_STYLE: CellStyle = {bold: true, bg: '#f1f3f4'};

/** Tab Dashboard kosong, tampil di bilah tab setelah sheet.addtab. Hanya format angka yang disiapkan lebih dulu. */
export const dashTabZero: SheetTab = {
  ...dashboardTab,
  base: {},
  styles: [
    {range: 'Q5:R6', style: {fmt: 'int'}},
    {range: 'Q7:R7', style: {fmt: 'pct1'}},
    {range: 'Q11:Q18', style: {fmt: 'int'}},
    {range: 'Q22:Q25', style: {fmt: 'int'}},
    {range: 'M5:N9', style: {fmt: 'int'}},
  ],
  clutter: undefined,
  extraTabs: undefined,
  late: true,
};

/** Sel Dashboard yang diketik, sama dengan tab akhir episode Dashboard. */
export const DASH = {...dashboardTab.base} as Record<string, string>;
export const TOP5 = {K3: '5 postingan teratas minggu ini', K4: 'Format', L4: 'Judul', M4: 'Jangkauan', N4: 'Interaksi', K5: FORMULA_TOP5};

/** Gaya visual (pastel) yang diterapkan bertahap lewat sheet.format, sama dengan tab akhir episode Dashboard. */
export const STYLE = {
  titleBand: {range: 'B1:N1', style: {bg: '#ece6fd', bold: true, size: 17, color: INK} as CellStyle},
  labels: [
    {range: 'B3', style: {bold: true, color: '#6b6586'} as CellStyle},
    {range: 'E3', style: {bold: true, color: '#6b6586'} as CellStyle},
  ],
  chipWeek: {range: 'C3', style: {chip: '#e4ddfb', bold: true} as CellStyle},
  chipFormat: {range: 'F3', style: {chip: '#d6f2e6', bold: true} as CellStyle},
  helper: {range: 'P2:R25', style: {color: '#8b869f', size: 12} as CellStyle},
  top5Title: {range: 'K3', style: {bold: true, size: 15, color: INK} as CellStyle},
  top5Head: {range: 'K4:N4', style: {bold: true, bg: '#ece6fd', color: INK, size: 12} as CellStyle},
  top5Hi: {range: 'K5:N5', style: {bg: '#fff3c4', bold: true} as CellStyle},
};

export const sheetCfgOtomatis: SheetCfg = {
  ...dashboardCfg,
  title: 'Dashboard Konten Kopi Senja',
  tabs: ['Data', 'Dashboard'],
  sheets: [dataTabZero, dashTabZero],
  extItems: [{label: 'Add-ons', sub: true}, {label: 'Macros', sub: true}, {label: 'Apps Script'}],
  customMenu: undefined,
  menuItems: {
    ...dashboardCfg.menuItems,
    Insert: [
      {label: 'Cells', sub: true, children: ['Shift right', 'Shift down']},
      {label: 'Rows', sub: true, children: ['1 row above', '1 row below']},
      {label: 'Sheet'},
      {label: 'Chart'},
      {label: 'Image', sub: true, children: ['Image in cell', 'Image over cells']},
      {label: 'Function', sub: true, children: ['Math', 'Filter', 'Lookup']},
    ],
    Data: [
      {label: 'Sort sheet', sub: true, children: ['Sort sheet by column A', 'Sort sheet by column B']},
      {label: 'Create a filter'},
      {label: 'Data validation'},
      {label: 'Named ranges'},
    ],
  },
};

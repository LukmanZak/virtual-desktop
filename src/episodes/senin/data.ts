// Data episode "Dashboard terkirim tiap Senin": dashboard yang sama dengan episode Dashboard (sudah rapi dan terisi),
// angka laporan/email dihitung mesin rumus dari tab Data (bukan diketik manual).
import {sheetState, styleFor} from '../../apps/sheets/state';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {Calc, display, formatNumber} from '../../engine/formula';
import {FORMULA_TOP5, dashboardTab, dataTab, sheetCfg as dashboardCfg} from '../dashboard/script';
import {MINGGU, POSTS} from '../dashboard/data';

const INK = '#2f2a45';

/** Tab Dashboard dalam keadaan akhir episode Dashboard: semua objek tampil, lima teratas terisi, tanpa tumpukan grafik. */
export const readyDashboard: SheetTab = {
  ...dashboardTab,
  base: {
    ...dashboardTab.base,
    K3: '5 postingan teratas minggu ini',
    K4: 'Format',
    L4: 'Judul',
    M4: 'Jangkauan',
    N4: 'Interaksi',
    K5: FORMULA_TOP5,
  },
  styles: [
    ...(dashboardTab.styles ?? []),
    {range: 'K3', style: {bold: true, size: 15, color: INK}},
    {range: 'K4:N4', style: {bold: true, bg: '#ece6fd', color: INK, size: 12}},
    {range: 'K5:N5', style: {bg: '#fff3c4', bold: true}},
  ],
  objects: (dashboardTab.objects ?? []).map((o) => ({...o, hidden: false})),
  clutter: undefined,
  extraTabs: undefined,
};

export const sheetCfgSenin: SheetCfg = {...dashboardCfg, sheets: [readyDashboard, dataTab], customMenu: undefined};

export interface LaporanNilai {
  minggu: string;
  jangkauan: string;
  interaksi: string;
  tingkat: string;
  /** selisih terhadap minggu lalu, mis. "▲ 12%" */
  delta: {jangkauan: string; interaksi: string; tingkat: string};
  /** baris tabel lima teratas: [format, judul, jangkauan, interaksi] sebagai teks tampilan */
  top5: string[][];
  /** (minggu, total jangkauan) 8 minggu untuk grafik tren */
  tren: [number, number][];
}

/** Angka seperti yang tampil di sel Dashboard (getDisplayValue), dihitung dari state sheet pada frame 0. */
export const laporanNilai = (): LaporanNilai => {
  const st = sheetState(sheetCfgSenin, [], 'sheets', 0);
  const opts = {decimalComma: true};
  const calc = new Calc(st.cells, {...opts, sheet: st.tab}, st.sheets);
  const disp = (ref: string) => {
    const v = calc.value(ref);
    const fmt = styleFor(st, ref).fmt;
    return typeof v === 'number' && fmt ? formatNumber(v, fmt, opts) : display(v, opts);
  };
  const ratio = (a: string, b: string) => (calc.value(a) as number) / (calc.value(b) as number) - 1;
  const top5: string[][] = [];
  for (let r = 5; r <= 9; r++) top5.push(['K', 'L', 'M', 'N'].map((c) => disp(`${c}${r}`)));
  return {
    minggu: disp('C3'),
    jangkauan: disp('Q5'),
    interaksi: disp('Q6'),
    tingkat: disp('Q7'),
    delta: {
      jangkauan: formatNumber(ratio('Q5', 'R5'), 'delta0', opts),
      interaksi: formatNumber(ratio('Q6', 'R6'), 'delta0', opts),
      tingkat: formatNumber(ratio('Q7', 'R7'), 'delta0', opts),
    },
    top5,
    tren: MINGGU.map((m) => [m, POSTS.filter((p) => p.minggu === m).reduce((a, p) => a + p.jangkauan, 0)] as [number, number]),
  };
};

/** Isi template Docs "Laporan Konten Mingguan" untuk uji tiruan (placeholder yang diganti Code.gs). */
export const TEMPLATE_TEKS = ['Laporan Konten Mingguan', 'Minggu {{Minggu}}', 'Jangkauan: {{Jangkauan}}', 'Interaksi: {{Interaksi}}', 'Tingkat interaksi: {{Tingkat}}'].join('\n');

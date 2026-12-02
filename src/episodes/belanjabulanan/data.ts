export const NOVEMBER = '01/11/2026';
export const DECEMBER = '01/12/2026';
export const MONTHS = [NOVEMBER, DECEMBER];

const records = [
  [NOVEMBER, 'Makan', '32000'],
  ['12/11/2026', 'Transport', '18000'],
  ['23/11/2026', 'Transport', '12000'],
  ['30/11/2026', 'Makan', '45000'],
  [DECEMBER, 'Makan', '28000'],
  [DECEMBER, 'Transport', '16000'],
  [DECEMBER, 'Makan', '45000'],
  ['02/12/2026', 'Transport', '24000'],
  ['02/12/2026', 'Makan', '32000'],
];

export const newExpense = {A11: '02/12/2026', B11: 'Makan', C11: '25000'};

export const formulaLines = [
  {text: '=SUMIFS(', clause: 'open'},
  {text: '  $C$2:$C$100;', clause: 'select', tag: 'Nominal'},
  {text: '  $B$2:$B$100; E4;', clause: 'where', tag: 'Kategori'},
  {text: '  $A$2:$A$100; ">="&$F$1;', clause: 'group', tag: 'Mulai 1 Des'},
  {text: '  $A$2:$A$100; "<"&EDATE($F$1; 1)', clause: 'order', tag: 'Sebelum 1 Jan'},
  {text: ')', clause: 'close'},
];

const formula = formulaLines.map(({text}) => text.trim()).join(' ');

export const cells = {
  A1: 'Tanggal', B1: 'Kategori', C1: 'Nominal',
  E1: 'Bulan', F1: DECEMBER,
  E3: 'Kategori', F3: 'Total',
  E4: 'Makan', F4: formula,
  E5: 'Transport', F5: formula.replace(' E4;', ' E5;'),
  ...Object.fromEntries(records.flatMap(([date, category, amount], i) => [
    [`A${i + 2}`, date],
    [`B${i + 2}`, category],
    [`C${i + 2}`, amount],
  ])),
};

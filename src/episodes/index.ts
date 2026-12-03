import type {Episode} from '../core/types';
import {dashboard} from './dashboard/script';
import {demo} from './demo/script';
import {rapor} from './rapor/script';
import {otomatis} from './otomatis/script';
import {senin} from './senin/script';
import {dataRapi} from './datarapi/script';
import {validasi} from './validasi/script';
import {xlookup} from './xlookup/script';
import {antisalah} from './antisalah/script';
import {pivot} from './pivot/script';
import {query} from './query/script';
import {warna} from './warna/script';
import {laporan} from './laporan/script';
import {hariKerja} from './harikerja/script';
import {teks} from './teks/script';
import {master} from './master/script';
import {manualVsRumus} from './manualvsrumus/script';
import {stokP1} from './stokp1/script';
import {stokP2} from './stokp2/script';
import {belanjaBulanan} from './belanjabulanan/script';
import {stokGudang} from './stokgudang/script';
import {kalenderGeser} from './kalendergeser/script';

/** Daftar episode. Episode baru: buat folder src/episodes/<nama>/script.ts lalu tambahkan di sini. */
export const EPISODES: {slug: string; ep: Episode}[] = [
  {slug: 'Rapor', ep: rapor},
  {slug: 'Demo', ep: demo},
  {slug: 'Dashboard', ep: dashboard},
  {slug: 'Senin', ep: senin},
  {slug: 'Otomatis', ep: otomatis},
  {slug: 'DataRapi', ep: dataRapi},
  {slug: 'Validasi', ep: validasi},
  {slug: 'Xlookup', ep: xlookup},
  {slug: 'Antisalah', ep: antisalah},
  {slug: 'Pivot', ep: pivot},
  {slug: 'Query', ep: query},
  {slug: 'Warna', ep: warna},
  {slug: 'Laporan', ep: laporan},
  {slug: 'HariKerja', ep: hariKerja},
  {slug: 'Teks', ep: teks},
  {slug: 'Master', ep: master},
  {slug: 'ManualVsRumus', ep: manualVsRumus},
  {slug: 'StokP1', ep: stokP1},
  {slug: 'StokP2', ep: stokP2},
  {slug: 'BelanjaBulanan', ep: belanjaBulanan},
  {slug: 'StokGudang', ep: stokGudang},
  {slug: 'KalenderGeser', ep: kalenderGeser},
];

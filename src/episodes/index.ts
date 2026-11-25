import type {Episode} from '../core/types';
import {dashboard} from './dashboard/script';
import {demo} from './demo/script';
import {rapor} from './rapor/script';
import {otomatis} from './otomatis/script';
import {senin} from './senin/script';
import {dataRapi} from './datarapi/script';
import {validasi} from './validasi/script';

/** Daftar episode. Episode baru: buat folder src/episodes/<nama>/script.ts lalu tambahkan di sini. */
export const EPISODES: {slug: string; ep: Episode}[] = [
  {slug: 'Rapor', ep: rapor},
  {slug: 'Demo', ep: demo},
  {slug: 'Dashboard', ep: dashboard},
  {slug: 'Senin', ep: senin},
  {slug: 'Otomatis', ep: otomatis},
  {slug: 'DataRapi', ep: dataRapi},
  {slug: 'Validasi', ep: validasi},
];

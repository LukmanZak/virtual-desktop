import type {Episode, Rect} from '../core/types';
import {WORLD} from '../core/format';

export const MENUBAR_H = 34;
export const DOCK_ITEMS = ['folder', 'chrome', 'excel', 'terminal', 'settings'] as const;
export const DOCK_ICON = 60;
export const DOCK_GAP = 14;
export const DOCK_PAD = 14;
export const DOCK_H = DOCK_ICON + DOCK_PAD * 2 - 4;

const dockW = () => DOCK_ITEMS.length * DOCK_ICON + (DOCK_ITEMS.length - 1) * DOCK_GAP + DOCK_PAD * 2;

export const dockBox = (): Rect => ({x: (WORLD.w - dockW()) / 2, y: WORLD.h - DOCK_H - 10, w: dockW(), h: DOCK_H});

export const dockRect = (name: string, _ep: Episode): Rect => {
  const i = (DOCK_ITEMS as readonly string[]).indexOf(name);
  if (i < 0) throw new Error(`ikon dock tidak ada: ${name}`);
  const b = dockBox();
  return {x: b.x + DOCK_PAD + i * (DOCK_ICON + DOCK_GAP), y: b.y + (b.h - DOCK_ICON) / 2, w: DOCK_ICON, h: DOCK_ICON};
};

/** Kartu notifikasi macOS (kejadian `notif`, kanan atas di bawah menu bar); slot = tumpukan ke bawah. Satu sumber untuk Desktop.tsx dan target `notif:<slot>`. */
export const NOTIF = {w: 430, right: 18, gap: 14, step: 122, h: 104};
export const notifRect = (slot = 0): Rect => ({x: WORLD.w - NOTIF.w - NOTIF.right, y: MENUBAR_H + NOTIF.gap + slot * NOTIF.step, w: NOTIF.w, h: NOTIF.h});

/** Ikon file di desktop (kejadian `desk`, mulai episode Laporan): satu kolom di kanan, di bawah area notifikasi. */
export const DESK_ICON = {w: 128, h: 124, top: 540, gap: 14, right: 40};
export const deskIconRect = (i: number): Rect => ({x: WORLD.w - DESK_ICON.right - DESK_ICON.w, y: DESK_ICON.top + i * (DESK_ICON.h + DESK_ICON.gap), w: DESK_ICON.w, h: DESK_ICON.h});

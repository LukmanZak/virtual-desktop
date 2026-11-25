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

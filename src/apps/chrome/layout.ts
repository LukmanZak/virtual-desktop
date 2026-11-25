import type {Rect, WindowDef} from '../../core/types';

/** Tinggi bilah Chrome (tab 40 + toolbar 44) dan bilah judul jendela native macOS. */
export const CHROME_H = 84;
export const NATIVE_TITLE_H = 38;
export const TAB_X0 = 96;
export const TAB_W = 232;
export const TAB_STEP = 236;

/** Rect (koordinat dunia) bagian Chrome: 'tab:<appId>' atau 'omnibox'. */
export const chromeResolve = (ref: string, win: WindowDef): Rect => {
  const [what, arg] = ref.split(':');
  const {x, y, w} = win.rect;
  if (what === 'tab') {
    const i = Math.max(0, win.tabs?.findIndex((t) => t.app === arg) ?? 0);
    return {x: x + TAB_X0 + i * TAB_STEP, y: y + 6, w: TAB_W, h: 34};
  }
  if (what === 'omnibox') return {x: x + 150, y: y + 46, w: w - 150 - 120, h: 32};
  throw new Error(`target chrome tidak dikenal: ${ref}`);
};

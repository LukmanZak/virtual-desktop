import {createContext, useContext, useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {Runtime} from './types';

export const RtContext = createContext<{rt: Runtime; f: number} | null>(null);
export const useRt = () => {
  const c = useContext(RtContext);
  if (!c) throw new Error('RtContext kosong');
  return c;
};

export const F = {
  ui: "'VD Inter', 'Segoe UI', sans-serif",
  roboto: "'VD Roboto', 'Segoe UI', sans-serif",
  mono: "'VD Mono', Consolas, monospace",
};

/** Memuat font lokal (offline) dan menahan render sampai siap. */
export const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const faces = [
      new FontFace('VD Inter', `url(${staticFile('fonts/inter-var.woff2')})`, {weight: '100 900'}),
      ...[400, 500, 700].map((w) => new FontFace('VD Roboto', `url(${staticFile(`fonts/roboto-${w}.woff2`)})`, {weight: String(w)})),
      ...[400, 500, 700].map((w) => new FontFace('VD Mono', `url(${staticFile(`fonts/jbmono-${w}.woff2`)})`, {weight: String(w)})),
    ];
    Promise.all(faces.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => (document.fonts as unknown as {add(f: FontFace): void}).add(f));
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

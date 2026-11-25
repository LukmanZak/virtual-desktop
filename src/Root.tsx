import {Composition} from 'remotion';
import {FORMATS, FPS} from './core/format';
import type {FormatId} from './core/types';
import {EPISODES} from './episodes';
import {VirtualDesktop} from './VirtualDesktop';

/** Setiap episode terdaftar otomatis dalam dua format: <Slug>-16x9 dan <Slug>-9x16 (kecuali ep.formats membatasinya). */
export const Root = () => (
  <>
    {EPISODES.flatMap(({slug, ep}) =>
      (ep.formats ?? (['16x9', '9x16'] as FormatId[])).map((fid) => (
        <Composition
          key={`${slug}-${fid}`}
          id={`${slug}-${fid}`}
          component={() => <VirtualDesktop episode={ep} format={fid} />}
          durationInFrames={ep.duration}
          fps={FPS}
          width={FORMATS[fid].w}
          height={FORMATS[fid].h}
        />
      )),
    )}
  </>
);

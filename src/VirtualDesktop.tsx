import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {compile} from './core/compile';
import {RtContext, useFonts} from './core/context';
import {FORMATS, WORLD} from './core/format';
import type {Episode, FormatId} from './core/types';
import {Desktop} from './desktop/Desktop';
import {Overlay} from './desktop/Overlay';

const inTyping = (typing: [number, number][], f: number) => typing.some(([a, b]) => f >= a && f < b);

/** 1 saat tak ada suara narasi, turun ke `duck` saat narasi berbunyi (dengan rampa 8 frame di tepi). */
const duckGain = (voice: {t: number; d: number}[] | undefined, f: number, duck: number) => {
  if (!voice?.length) return 1;
  let near = 0;
  for (const v of voice) {
    const a = Math.min(1, Math.max(0, (f - (v.t - 8)) / 8));
    const b = Math.min(1, Math.max(0, (v.t + v.d + 8 - f) / 8));
    near = Math.max(near, Math.min(a, b));
  }
  return 1 - (1 - duck) * near;
};

/** Satu episode dirender pada satu format: kamera 2D di atas desktop dunia 1920x1080, lalu overlay dan audio. */
export const VirtualDesktop = ({episode, format}: {episode: Episode; format: FormatId}) => {
  useFonts();
  const f = useCurrentFrame();
  const fmt = FORMATS[format];
  const rt = compile(episode, format);
  const cam = rt.camAt(f);
  const tx = fmt.w / 2 - cam.cx * cam.z;
  const ty = fmt.h / 2 - cam.cy * cam.z;
  const music = episode.music;
  const total = episode.duration;
  return (
    <RtContext.Provider value={{rt, f}}>
      <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: WORLD.w,
            height: WORLD.h,
            transformOrigin: '0 0',
            transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`,
          }}
        >
          <Desktop />
        </div>
        <Overlay />
      </AbsoluteFill>
      {music && (
        <Audio
          src={staticFile(music.file)}
          loop={music.loop}
          loopVolumeCurveBehavior="extend"
          volume={(i) => music.volume * duckGain(episode.voice, i, music.duck ?? 1) * Math.min(1, Math.max(0, (total - i) / music.fadeOutFrames)) * Math.min(1, i / 24)}
        />
      )}
      <Audio src={staticFile('sfx/keysbed.wav')} loop volume={(i) => (inTyping(rt.typing, i) ? 0.45 * (episode.voice ? 0.5 : 1) : 0)} />
      {episode.voice?.map((v, i) => (
        <Sequence key={`vo${i}`} from={v.t} durationInFrames={v.d + 6} layout="none">
          <Audio src={staticFile(v.file)} volume={1} />
        </Sequence>
      ))}
      {rt.cues.map((c, i) => (
        <Sequence key={i} from={c.t} layout="none">
          <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </RtContext.Provider>
  );
};

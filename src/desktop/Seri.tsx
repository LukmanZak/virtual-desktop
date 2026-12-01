// Intro seri (kejadian `seri`), koordinat layar portrait 1080×1920, tampil di atas latar krem (`kinbg`).
// Ikon seri + nama seri + judul episode + daftar modul seri sebagai chip teks (tanpa nomor/lencana bernomor);
// chip episode ini menyala. Semua waktu fungsi dari frame. Props: {title: string[], episode, modules: string[], lit,
// icon?, tint?}
import {F} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import type {Ev} from '../core/types';
import {Icon} from './Teks';

const INK = '#2f2a45';
const LAVENDER = '#e4ddfb';

export const SeriIntro = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 4), 1 - prog(f, e.t + e.d - 8, 8));
  const title: string[] = e.title ?? [];
  const modules: string[] = e.modules ?? [];
  const lit: number = e.lit ?? 0;
  const tint: string = e.tint ?? '#fff1b8';
  const iconP = backOut(clamp(prog(f, e.t + 1, 14)));
  const titleP = out(prog(f, e.t + 6, 12));
  const epP = backOut(clamp(prog(f, e.t + 16, 14)));
  const chipAt = (i: number) => e.t + 26 + i * 4;
  const litAt = chipAt(modules.length - 1) + 8;
  const litP = backOut(clamp(prog(f, litAt, 14)));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: a, pointerEvents: 'none', fontFamily: F.ui}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', opacity: clamp(iconP * 2), transform: `scale(${0.6 + 0.4 * clamp(iconP, 0, 1.08)})`}}>
        <div style={{width: 170, height: 170, borderRadius: 48, background: tint, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 18px 44px rgba(70,50,130,0.2)'}}>
          <div style={{transform: 'scale(1.7)', display: 'flex'}}>
            <Icon name={e.icon ?? 'gudang'} c={INK} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 660, textAlign: 'center', opacity: titleP, transform: `translateY(${(1 - titleP) * 30}px)`}}>
        {title.map((l, i) => (
          <div key={i} style={{fontWeight: 900, fontSize: 118, lineHeight: 1.06, color: INK, letterSpacing: -3}}>
            {l}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 970, display: 'flex', justifyContent: 'center', opacity: clamp(epP * 2), transform: `translateY(${(1 - clamp(epP, 0, 1)) * 30}px) scale(${0.9 + 0.1 * clamp(epP, 0, 1.06)})`}}>
        <div style={{background: LAVENDER, borderRadius: 999, padding: '18px 56px', fontWeight: 850, fontSize: String(e.episode ?? '').length > 22 ? 48 : 58, color: INK, letterSpacing: -1, boxShadow: '0 12px 30px rgba(70,50,130,0.18)'}}>{e.episode}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
        {modules.map((name, i) => {
          const p = backOut(clamp(prog(f, chipAt(i), 12)));
          const on = i === lit;
          const k = on ? litP : 0;
          return (
            <div
              key={name}
              style={{
                width: 700,
                height: 96,
                borderRadius: 48,
                boxSizing: 'border-box',
                background: on && k > 0.4 ? tint : '#fff',
                border: `4px solid ${on && k > 0.4 ? '#f0c64a' : LAVENDER}`,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '0 36px',
                fontWeight: on && k > 0.4 ? 900 : 750,
                fontSize: 44,
                color: on && k > 0.4 ? INK : '#6b6483',
                boxShadow: on && k > 0.4 ? '0 14px 34px rgba(190,150,20,0.3)' : '0 8px 20px rgba(70,50,130,0.1)',
                opacity: clamp(p * 2),
                transform: `translateY(${(1 - clamp(p, 0, 1)) * 36}px) scale(${(0.9 + 0.1 * clamp(p, 0, 1.06)) * (1 + 0.06 * k * (1 - prog(f, litAt + 12, 10)))})`,
              }}
            >
              <div style={{width: 26, height: 26, borderRadius: 13, background: on && k > 0.4 ? '#f0c64a' : '#d9d3ee', flexShrink: 0}} />
              <span style={{whiteSpace: 'nowrap'}}>{name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

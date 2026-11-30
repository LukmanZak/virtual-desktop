import {staticFile} from 'remotion';
import {F, useRt} from '../core/context';
import {WORLD} from '../core/format';
import {backOut, clamp, prog} from '../core/ease';
import {DOCK_ICON, DOCK_ITEMS, MENUBAR_H, deskIconRect, dockBox, dockRect} from './layout';
import {DockIcon} from './icons';
import {Win, winState} from './Window';
import {AiFinderLayer} from './PilihAlat';

const MENUS: Record<string, string[]> = {
  chrome: ['File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help'],
  excel: ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Data', 'Window', 'Help'],
};

const Wallpaper = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(ellipse 60% 70% at 12% 95%, #ff8a5c 0%, rgba(255,138,92,0) 60%),' +
        'radial-gradient(ellipse 55% 65% at 88% 8%, #6f63ff 0%, rgba(111,99,255,0) 62%),' +
        'radial-gradient(ellipse 45% 50% at 58% 70%, #ff4fa3 0%, rgba(255,79,163,0) 60%),' +
        'radial-gradient(ellipse 40% 45% at 30% 20%, #35c9d8 0%, rgba(53,201,216,0) 60%),' +
        'linear-gradient(135deg, #1a2766 0%, #2b1757 55%, #4a1b5d 100%)',
    }}
  />
);

const MenuBar = () => {
  const {rt, f} = useRt();
  // jendela fokus menentukan nama app di menu bar
  let focusId: string | null = null;
  let best = -1;
  for (const w of rt.ep.windows) {
    const s = winState(w, rt.evs, f, rt.ep.windows);
    if (s.visible && s.focused && s.z > best) {
      best = s.z;
      focusId = w.id;
    }
  }
  const fw = rt.ep.windows.find((w) => w.id === focusId);
  const key = fw?.dock ?? 'chrome';
  const name = key === 'excel' ? 'Excel' : key === 'chrome' ? 'Chrome' : 'Desktop';
  const menus = fw ? MENUS[key] ?? ['File', 'Edit', 'View', 'Window', 'Help'] : ['File', 'Edit', 'View', 'Window', 'Help'];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WORLD.w, height: MENUBAR_H, zIndex: 900, background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(24px)', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 26, fontFamily: F.ui, fontSize: 15.5, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.35)'}}>
      <div style={{width: 14, height: 14, borderRadius: 4, background: '#fff', opacity: 0.9}} />
      <b style={{fontWeight: 700}}>{name}</b>
      {menus.map((m) => (
        <span key={m}>{m}</span>
      ))}
      <div style={{flex: 1}} />
      <span style={{opacity: 0.9}}>▮▮▮</span>
      <span style={{opacity: 0.9}}>◔</span>
      <span style={{fontWeight: 500}}>{[...rt.evs].reverse().find((e) => e.k === 'clock' && e.t <= f)?.text ?? rt.ep.clock}</span>
    </div>
  );
};

const Dock = () => {
  const {rt, f} = useRt();
  const box = dockBox();
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, zIndex: 880, borderRadius: 24, background: 'rgba(255,255,255,0.26)', border: '1px solid rgba(255,255,255,0.4)', backdropFilter: 'blur(26px)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}}>
      {DOCK_ITEMS.map((name) => {
        const r = dockRect(name, rt.ep);
        const wins = rt.ep.windows.filter((w) => w.dock === name);
        const running = wins.some((w) => winState(w, rt.evs, f, rt.ep.windows).visible);
        const lastOpen = Math.max(-999, ...rt.evs.filter((e) => e.k === 'open' && wins.some((w) => w.id === e.win)).map((e) => e.t));
        const bp = prog(f, lastOpen, 22);
        const bounce = lastOpen > -999 && bp < 1 ? -26 * Math.abs(Math.sin(bp * Math.PI * 2)) * (1 - bp) : 0;
        return (
          <div key={name} style={{position: 'absolute', left: r.x - box.x, top: r.y - box.y + bounce, width: DOCK_ICON, height: DOCK_ICON, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <DockIcon name={name} size={DOCK_ICON - 6} />
            {running && <div style={{position: 'absolute', bottom: -8, width: 5, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.9)'}} />}
          </div>
        );
      })}
    </div>
  );
};

/** Bilah notifikasi macOS (kanan atas, di bawah menu bar): kejadian `notif {title, when, line1, line2, icon, slot?, pressAt?}` (pressAt = frame diklik: kartu sedikit gelap). */
const Notifs = () => {
  const {rt, f} = useRt();
  return (
    <>
      {rt.evs
        .filter((e) => e.k === 'notif' && f >= e.t && f < e.t + e.d)
        .map((e, i) => {
          const inP = backOut(clamp(prog(f, e.t, 14)));
          const outP = prog(f, e.t + e.d - 10, 10);
          const x = WORLD.w - 430 - 18 + (1 - clamp(inP, 0, 1.06)) * 470 + outP * 470;
          // slot: notifikasi bertumpuk ke bawah (beberapa pesan beruntun)
          return (
            <div key={i} style={{position: 'absolute', left: x, top: MENUBAR_H + 14 + (e.slot ?? 0) * 122, width: 430, zIndex: 950, boxSizing: 'border-box', background: e.pressAt !== undefined && f >= e.pressAt ? 'rgba(226,226,234,0.97)' : 'rgba(250,250,253,0.95)', backdropFilter: 'blur(30px)', borderRadius: 24, padding: '16px 18px', display: 'flex', gap: 14, boxShadow: '0 18px 44px rgba(10,8,40,0.38)', fontFamily: F.ui}}>
              <img src={staticFile(`logos/${e.icon ?? 'gmail.svg'}`)} style={{width: 46, height: 46, objectFit: 'contain', flexShrink: 0, marginTop: 2}} />
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                  <b style={{fontSize: 17, color: '#1d1d1f', fontWeight: 700}}>{e.title}</b>
                  <span style={{fontSize: 13.5, color: '#6e6e73'}}>{e.when ?? 'sekarang'}</span>
                </div>
                <div style={{fontSize: 16, fontWeight: 650, color: '#1d1d1f', marginTop: 2}}>{e.line1}</div>
                {e.line2 && <div style={{fontSize: 15, color: '#515154', marginTop: 1}}>{e.line2}</div>}
              </div>
            </div>
          );
        })}
    </>
  );
};

/** Gambar ikon file desktop: lembar Sheets (hijau, kisi), PDF (pita merah), gambar (pemandangan). */
const FileGlyph = ({kind}: {kind: string}) => {
  const fold = 'M14 4 H44 L58 18 V72 A4 4 0 0 1 54 76 H14 A4 4 0 0 1 10 72 V8 A4 4 0 0 1 14 4 Z';
  const body = kind === 'sheets' ? '#1fa463' : '#fbfbfd';
  return (
    <svg width={68} height={80} viewBox="0 0 68 80" style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))'}}>
      <path d={fold} fill={body} />
      <path d="M44 4 V14 A4 4 0 0 0 48 18 H58 Z" fill={kind === 'sheets' ? '#0d7a43' : '#d7d9de'} />
      {kind === 'sheets' && (
        <g>
          <rect x="20" y="34" width="28" height="26" rx="2" fill="#fff" />
          <path d="M20 43 H48 M20 51.5 H48 M30 34 V60" stroke="#1fa463" strokeWidth="2.4" />
        </g>
      )}
      {kind === 'pdf' && (
        <g>
          <rect x="10" y="44" width="48" height="18" fill="#e5533d" />
          <text x="34" y="57.5" textAnchor="middle" fontFamily="Inter, Arial" fontSize="12" fontWeight="800" fill="#fff">PDF</text>
          <path d="M18 28 H48 M18 35 H40" stroke="#c4c7cc" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {kind === 'image' && (
        <g>
          <rect x="16" y="26" width="36" height="34" rx="3" fill="#cfe6fb" />
          <circle cx="42" cy="35" r="4.5" fill="#ffd36b" />
          <path d="M16 56 L28 41 L37 51 L43 45 L52 56 V57 A3 3 0 0 1 49 60 H19 A3 3 0 0 1 16 57 Z" fill="#5fb37a" />
        </g>
      )}
    </svg>
  );
};

/** Ikon file di desktop: kejadian `desk {icons: [{name, kind}], sel?, selAt?}` selama d. */
const DeskIcons = () => {
  const {rt, f} = useRt();
  const e = rt.evs.filter((x) => x.k === 'desk' && f >= x.t && f < x.t + x.d).pop();
  if (!e) return null;
  return (
    <>
      {(e.icons as {name: string; kind: string}[]).map((ic, i) => {
        const r = deskIconRect(i);
        const on = e.sel === i && e.selAt !== undefined && f >= e.selAt;
        return (
          <div key={ic.name} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
            <div style={{width: 84, height: 84, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? 'rgba(255,255,255,0.22)' : 'transparent', border: on ? '1px solid rgba(255,255,255,0.35)' : '1px solid transparent'}}>
              <FileGlyph kind={ic.kind} />
            </div>
            <div style={{maxWidth: r.w, padding: '1px 7px', borderRadius: 5, background: on ? '#2d6ee0' : 'transparent', color: '#fff', fontFamily: F.ui, fontSize: 14.5, fontWeight: 600, lineHeight: 1.25, textAlign: 'center', textShadow: on ? 'none' : '0 1px 3px rgba(0,0,0,0.7)'}}>{ic.name}</div>
          </div>
        );
      })}
    </>
  );
};

const Cursor = () => {
  const {rt, f} = useRt();
  const c = rt.cursorAt(f);
  if (!c.visible) return null;
  const z = rt.camAt(f).z;
  // ukuran kursor di layar dijaga hampir tetap saat kamera mendekat
  const k = clamp(1.5 / z, 0.55, 1.5);
  const lastClick = [...rt.clicks].reverse().find((x) => x.t <= f);
  const cp = lastClick ? prog(f, lastClick.t, 14) : 1;
  const press = lastClick && f - lastClick.t < 4 ? 0.86 : 1;
  return (
    <>
      {lastClick && cp < 1 && (
        <div style={{position: 'absolute', left: lastClick.x, top: lastClick.y, width: 0, height: 0, zIndex: 1000}}>
          <div style={{position: 'absolute', left: -50 * k, top: -50 * k, width: 100 * k, height: 100 * k, borderRadius: '50%', border: `${3 * k}px solid rgba(30,110,255,${0.55 * (1 - cp)})`, transform: `scale(${0.12 + 0.88 * cp})`}} />
        </div>
      )}
      <div style={{position: 'absolute', left: c.x, top: c.y, zIndex: 1001, transform: `scale(${k * press})`, transformOrigin: '0 0'}}>
        <svg width="24" height="34" viewBox="0 0 24 34" style={{display: 'block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.35))'}}>
          <path d="M2 2 L2 27 L8.2 21.4 L12.6 31.6 L17 29.6 L12.6 19.6 L21 19.6 Z" fill="#000" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};

export const Desktop = () => {
  const {rt} = useRt();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WORLD.w, height: WORLD.h, overflow: 'hidden'}}>
      <Wallpaper />
      <MenuBar />
      <DeskIcons />
      <AiFinderLayer />
      {rt.ep.windows.map((w) => (
        <Win key={w.id} win={w} />
      ))}
      {!rt.ep.hideDock && <Dock />}
      <Notifs />
      <Cursor />
    </div>
  );
};

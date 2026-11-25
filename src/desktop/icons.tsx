import {staticFile} from 'remotion';
import {F} from '../core/context';

/** Ikon dock: logo resmi bila ada (chrome/excel), selain itu ikon sederhana gambar sendiri. */
export const DockIcon = ({name, size}: {name: string; size: number}) => {
  if (name === 'chrome') return <img src={staticFile('logos/chrome.svg')} style={{width: size * 0.9, height: size * 0.9}} />;
  if (name === 'excel') return <img src={staticFile('logos/excel.svg')} style={{width: size * 0.9, height: size * 0.86}} />;
  if (name === 'folder')
    return (
      <div style={{width: size, height: size * 0.86, borderRadius: 13, background: 'linear-gradient(160deg,#6cc7ff,#2b7ff0)', position: 'relative', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)'}}>
        <div style={{position: 'absolute', left: 6, top: -6, width: size * 0.4, height: 10, borderRadius: '6px 6px 0 0', background: '#5bb4f5'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, top: size * 0.2, borderRadius: 13, background: 'linear-gradient(180deg,#8fd6ff,#3b8cf3)'}} />
      </div>
    );
  if (name === 'terminal')
    return (
      <div style={{width: size, height: size, borderRadius: 14, background: '#1c1c1e', boxShadow: 'inset 0 0 0 2px #555', fontFamily: F.mono, color: '#fff', fontSize: size * 0.34, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{'>_'}</div>
    );
  return (
    <div style={{width: size, height: size, borderRadius: 14, background: 'linear-gradient(160deg,#b8bcc4,#7d828b)', color: '#fff', fontSize: size * 0.6, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>⚙</div>
  );
};

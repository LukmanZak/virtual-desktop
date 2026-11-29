// Gambar UI kerja tim di Sheets (episode ManualVsRumus, Long 3): dialog Share, panel Version history, panel
// Protected sheets & ranges + dialog izin, kotak Show edit history, dan kursor kolaborator. Tiruan kode yang mirip
// Google Sheets (bukan tangkapan layar); geometri dari ./team.ts (sama dengan resolve.ts).
import type {CSSProperties, ReactNode} from 'react';
import {F} from '../../core/context';
import {backOut, clamp} from '../../core/ease';
import type {Rect} from '../../core/types';
import {cellRectL, type SheetCfg} from './layout';
import type {SheetState} from './state';
import {SHARE_GENERAL, SHARE_ROLES, editHistRect, menuItemRect, menuRect, permParts, protParts, shareParts, verParts} from './team';

const abs = (r: Rect, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', ...extra});
const TXT = '#1f1f1f';
const SUB = '#5f6368';
const BLUE = '#0b57d0';
const LINE = '#dadce0';
const POP: CSSProperties = {background: '#fff', borderRadius: 8, boxShadow: '0 4px 18px rgba(0,0,0,0.24)', fontFamily: F.roboto};

/** lingkaran inisial (avatar akun fiktif) */
const Avatar = ({name, color, size = 32}: {name: string; color: string; size?: number}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: color, color: '#fff', fontFamily: F.roboto, fontWeight: 500, fontSize: size * 0.45, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{name.slice(0, 1).toUpperCase()}</div>
);

const Btn = ({r, children, kind, press, hover}: {r: Rect; children: ReactNode; kind: 'fill' | 'line'; press?: boolean; hover?: boolean}) => (
  <div
    style={abs(r, {
      borderRadius: r.h / 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: F.roboto,
      fontWeight: 500,
      fontSize: 14.5,
      background: kind === 'fill' ? (press ? '#0842a0' : BLUE) : hover || press ? '#e8f0fe' : '#fff',
      color: kind === 'fill' ? '#fff' : BLUE,
      border: kind === 'line' ? `1px solid ${LINE}` : 'none',
    })}
  >
    {children}
  </div>
);

const Menu = ({anchor, items, hover, current, w = 230}: {anchor: Rect; items: string[]; hover: string | null; current: string; w?: number}) => {
  const m = menuRect(anchor, items.length, w);
  return (
    <div style={abs(m, {...POP, zIndex: 3})}>
      {items.map((it, i) => {
        const r = menuItemRect(anchor, items.length, i, w);
        return (
          <div key={it} style={abs({x: r.x - m.x, y: r.y - m.y, w: r.w, h: r.h}, {borderRadius: 6, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', fontSize: 14.5, color: TXT, background: hover === it ? '#e8eaed' : 'transparent'})}>
            <span style={{width: 16, color: BLUE, fontWeight: 700}}>{current === it ? '✓' : ''}</span>
            {it}
          </div>
        );
      })}
    </div>
  );
};

const Dd = ({r, text, bold, open}: {r: Rect; text: string; bold?: boolean; open?: boolean}) => (
  <div style={abs(r, {display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', borderRadius: 6, background: open ? '#e8eaed' : 'transparent', fontFamily: F.roboto, fontSize: 14.5, fontWeight: bold ? 500 : 400, color: TXT})}>
    <span>{text}</span>
    <span style={{color: SUB, fontSize: 11}}>▼</span>
  </div>
);

export const TeamLayer = ({cfg, st, tc, w, h}: {cfg: SheetCfg; st: SheetState; tc: SheetCfg; w: number; h: number}) => {
  const share = st.share;
  const ver = st.versions;
  const prot = st.protect;
  const eh = st.edithist;
  return (
    <>
      {/* kursor kolaborator: bingkai sel + label nama */}
      {st.collabs.map((c, i) => {
        const r = cellRectL(tc, c.ref);
        return (
          <div key={`co${i}`} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, pointerEvents: 'none', zIndex: 9, opacity: c.p}}>
            <div style={abs({x: r.x - 1, y: r.y - st.scroll - 1, w: r.w + 2, h: r.h + 2}, {border: `2.5px solid ${c.color}`})} />
            <div style={{position: 'absolute', left: r.x - 1, top: r.y - st.scroll - 21, height: 20, padding: '0 7px', background: c.color, color: '#fff', fontFamily: F.roboto, fontSize: 12.5, fontWeight: 500, display: 'flex', alignItems: 'center', borderRadius: '4px 4px 4px 0', whiteSpace: 'nowrap'}}>{c.name}</div>
          </div>
        );
      })}

      {/* kotak Show edit history */}
      {eh &&
        (() => {
          const r = editHistRect(tc, eh.ref, st.scroll);
          return (
            <div style={abs(r, {...POP, zIndex: 22, padding: '14px 16px', opacity: eh.p, transform: `translateY(${(1 - eh.p) * -6}px)`})}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <Avatar name={eh.who} color={eh.color} />
                <div>
                  <div style={{fontSize: 14.5, fontWeight: 500, color: TXT}}>{eh.who}</div>
                  <div style={{fontSize: 12.5, color: SUB}}>{eh.when}</div>
                </div>
              </div>
              <div style={{marginTop: 10, fontSize: 13.5, color: TXT, lineHeight: '19px'}}>
                Replaced <span style={{fontFamily: F.mono, background: '#f1f3f4', borderRadius: 3, padding: '0 3px', fontSize: 12.5}}>{eh.prev}</span>
                <br />
                with <span style={{fontFamily: F.mono, background: '#fce8e6', borderRadius: 3, padding: '0 3px', fontSize: 12.5}}>{eh.now}</span>
              </div>
            </div>
          );
        })()}

      {/* panel Version history */}
      {ver &&
        (() => {
          const V = verParts(cfg, w, h);
          const pr = V.panel;
          return (
            <>
              {/* sel yang diubah editor tampil berwarna selama versi terbaru dilihat */}
              {ver.pick === 0 &&
                ver.hl.map((x, i) => {
                  const r = cellRectL(tc, x.ref);
                  return <div key={`vh${i}`} style={abs({x: r.x, y: r.y - st.scroll, w: r.w, h: r.h}, {background: x.color, opacity: 0.32 * ver.p, zIndex: 8, pointerEvents: 'none'})} />;
                })}
              <div style={abs({x: pr.x + (1 - ver.p) * pr.w * 0.4, y: pr.y, w: pr.w, h: pr.h}, {opacity: ver.p, background: '#fff', borderLeft: `1px solid ${LINE}`, boxShadow: '-8px 0 26px rgba(0,0,0,0.14)', zIndex: 25, fontFamily: F.roboto})}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px 0', fontSize: 18, fontWeight: 500, color: TXT}}>
                  <span>Version history</span>
                  <span style={{color: SUB}}>✕</span>
                </div>
                {ver.pick > 0 && <Btn r={{x: V.restore.x - pr.x, y: V.restore.y - pr.y, w: V.restore.w, h: V.restore.h}} kind="fill" press={ver.hover === 'restore'}>Restore this version</Btn>}
                {ver.items.map((it, i) => {
                  const r = V.item(i);
                  const on = ver.pick === i;
                  return (
                    <div key={i} style={abs({x: r.x - pr.x, y: r.y - pr.y, w: r.w, h: r.h}, {borderRadius: 8, padding: '10px 14px', background: on ? '#e8f0fe' : ver.hover === `v${i}` ? '#f1f3f4' : 'transparent'})}>
                      <div style={{fontSize: 14.5, fontWeight: 500, color: TXT}}>{it.when}</div>
                      <div style={{display: 'flex', alignItems: 'center', gap: 7, marginTop: 5, fontSize: 13, color: SUB}}>
                        <span style={{width: 10, height: 10, borderRadius: 5, background: it.color}} />
                        {it.who}
                        {i === 0 && <span style={{marginLeft: 6, fontStyle: 'italic'}}>Current version</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}

      {/* panel Protected sheets & ranges + dialog izin */}
      {prot &&
        (() => {
          const P = protParts(cfg, w, h);
          const pr = P.panel;
          const loc = (r: Rect): Rect => ({x: r.x - pr.x, y: r.y - pr.y, w: r.w, h: r.h});
          const field = (r: Rect, text: string, ph?: boolean) => (
            <div style={abs(loc(r), {border: `1px solid ${LINE}`, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 14.5, color: ph ? '#80868b' : TXT})}>{text}</div>
          );
          const perm = prot.perm;
          const D = permParts(w, h);
          const dl = (r: Rect): Rect => ({x: r.x - D.box.x, y: r.y - D.box.y, w: r.w, h: r.h});
          const radio = (r: Rect, on: boolean, text: string, hover: boolean) => (
            <div style={abs(dl(r), {display: 'flex', alignItems: 'center', gap: 12, padding: '0 10px', borderRadius: 6, background: hover ? '#f1f3f4' : 'transparent', fontSize: 15, color: TXT})}>
              <span style={{width: 18, height: 18, borderRadius: 9, border: `2px solid ${on ? BLUE : SUB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>{on && <span style={{width: 9, height: 9, borderRadius: 5, background: BLUE}} />}</span>
              {text}
            </div>
          );
          return (
            <>
              <div style={abs({x: pr.x + (1 - prot.p) * pr.w * 0.4, y: pr.y, w: pr.w, h: pr.h}, {opacity: prot.p, background: '#fff', borderLeft: `1px solid ${LINE}`, boxShadow: '-8px 0 26px rgba(0,0,0,0.14)', zIndex: 25, fontFamily: F.roboto})}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px 0', fontSize: 18, fontWeight: 500, color: TXT}}>
                  <span>Protected sheets & ranges</span>
                  <span style={{color: SUB}}>✕</span>
                </div>
                <div style={{position: 'absolute', left: 20, top: 66, display: 'flex', gap: 22, fontSize: 14, fontWeight: 500}}>
                  <span style={{color: BLUE, borderBottom: `3px solid ${BLUE}`, paddingBottom: 6}}>Range</span>
                  <span style={{color: SUB}}>Sheet</span>
                </div>
                {field(P.desc, prot.desc || 'Enter a description', !prot.desc)}
                <div style={{position: 'absolute', left: 20, top: 172, fontSize: 12.5, color: SUB}}>Range</div>
                {field(P.range, prot.range)}
                <Btn r={loc(P.setperm)} kind="fill" press={prot.hover === 'setperm'}>Set permissions</Btn>
              </div>
              {perm && (
                <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: `rgba(0,0,0,${0.32 * perm.p})`, zIndex: 31}}>
                  <div style={abs(D.box, {background: '#fff', borderRadius: 10, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', opacity: perm.p, transform: `scale(${0.92 + 0.08 * clamp(backOut(perm.p), 0, 1.04)})`, fontFamily: F.roboto})}>
                    <div style={{padding: '22px 26px 0', fontSize: 18, fontWeight: 500, color: TXT}}>Range editing permissions</div>
                    {radio(D.warn, perm.pick === 'warn', 'Show a warning when editing this range', perm.hover === 'warn')}
                    {radio(D.restrict, perm.pick !== 'warn', 'Restrict who can edit this range', perm.hover === 'restrict')}
                    <div style={abs(dl(D.who), {border: `1px solid ${LINE}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontSize: 14.5, color: perm.pick === 'warn' ? '#bdc1c6' : TXT})}>
                      <span>Only you</span>
                      <span style={{color: SUB, fontSize: 11}}>▼</span>
                    </div>
                    <Btn r={dl(D.done)} kind="fill" press={perm.hover === 'done'}>Done</Btn>
                  </div>
                </div>
              )}
            </>
          );
        })()}

      {/* dialog Share */}
      {share &&
        (() => {
          const S = shareParts(w, h);
          const d = S.box;
          const dl = (r: Rect): Rect => ({x: r.x - d.x, y: r.y - d.y, w: r.w, h: r.h});
          const anyone = share.general !== 'Restricted';
          const people = [{name: 'Kamu', email: 'admin@kopisenja.id', role: 'Owner'}, ...share.people];
          return (
            <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: `rgba(0,0,0,${0.32 * share.p})`, zIndex: 30}}>
              <div style={abs(d, {background: '#fff', borderRadius: 12, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', opacity: share.p, transform: `scale(${0.92 + 0.08 * clamp(backOut(share.p), 0, 1.04)})`, fontFamily: F.roboto})}>
                <div style={{padding: '22px 24px 0', fontSize: 21, color: TXT}}>Share “{cfg.title}”</div>
                <div style={abs(dl(S.input), {border: `1px solid ${LINE}`, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 15, color: '#80868b'})}>Add people, groups, and calendar events</div>
                <div style={{position: 'absolute', left: 24, top: 124, fontSize: 15, fontWeight: 500, color: TXT}}>People with access</div>
                {people.slice(0, 4).map((p, i) => {
                  const r = dl(S.person(i));
                  return (
                    <div key={p.email} style={abs(r, {display: 'flex', alignItems: 'center', gap: 12})}>
                      <Avatar name={p.name} color={i === 0 ? '#7a5fd3' : ['#e37400', '#1e8e3e', '#d93025'][(i - 1) % 3]} size={30} />
                      <div style={{flex: 1, minWidth: 0}}>
                        <div style={{fontSize: 14, color: TXT}}>{p.name}{i === 0 ? ' (you)' : ''}</div>
                        <div style={{fontSize: 12.5, color: SUB}}>{p.email}</div>
                      </div>
                      <div style={{fontSize: 13.5, color: i === 0 ? SUB : TXT}}>{p.role}{i > 0 ? ' ▾' : ''}</div>
                    </div>
                  );
                })}
                <div style={{position: 'absolute', left: 24, top: S.genY - d.y, fontSize: 15, fontWeight: 500, color: TXT}}>General access</div>
                <div style={{position: 'absolute', left: 24, top: S.genY - d.y + 30, width: 38, height: 38, borderRadius: 19, background: anyone ? '#c4eed0' : '#e8eaed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, color: anyone ? '#0d652d' : SUB}}>{anyone ? '◍' : '⊘'}</div>
                <Dd r={dl(S.general)} text={share.general} bold open={share.menu === 'general' || share.hover === 'general'} />
                <div style={{position: 'absolute', left: 86, top: S.genY - d.y + 62, fontSize: 12.5, color: SUB}}>{anyone ? `Anyone on the internet with the link can ${share.role === 'Editor' ? 'edit' : share.role === 'Commenter' ? 'comment' : 'view'}` : 'Only people with access can open with the link'}</div>
                {anyone && <Dd r={dl(S.role)} text={share.role} open={share.menu === 'role' || share.hover === 'role'} />}
                <Btn r={dl(S.copy)} kind="line" press={share.press === 'copy'}>{share.copied ? 'Link copied' : 'Copy link'}</Btn>
                <Btn r={dl(S.done)} kind="fill" press={share.press === 'done'}>Done</Btn>
                {share.menu === 'general' && (
                  <div style={{position: 'absolute', left: 0, top: 0}}>
                    <Menu anchor={dl(S.general)} items={SHARE_GENERAL} hover={share.hover} current={share.general} />
                  </div>
                )}
                {share.menu === 'role' && (
                  <div style={{position: 'absolute', left: 0, top: 0}}>
                    <Menu anchor={dl(S.role)} items={SHARE_ROLES} hover={share.hover} current={share.role} w={170} />
                  </div>
                )}
              </div>
            </div>
          );
        })()}
    </>
  );
};

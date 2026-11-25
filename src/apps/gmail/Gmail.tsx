import type {CSSProperties} from 'react';
import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {backOut, clamp, out, prog} from '../../core/ease';
import type {AppDef} from '../../core/types';
import {LAP_FULL} from '../docs/laporan';
import {LaporanPage} from '../docs/LaporanPage';
import {TrenChart} from '../docs/TrenChart';
import {CHIP, LIST_Y, MAIL, NAV_W, NEW_H, PANE_X, PDF_SCALE, ROW_H, SUBJ_X, TABS_H, TOP_H, pdfPageRect, type GmailCfg, type GmailRow} from './layout';
import {gmailState} from './state';

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, ...extra});

const PdfIcon = ({s = 20}: {s?: number}) => (
  <div style={{width: s, height: s * 1.15, flex: 'none', borderRadius: 3, background: '#d93025', color: '#fff', fontFamily: F.ui, fontWeight: 800, fontSize: s * 0.32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>PDF</div>
);

const COLORS = ['#f29b7b', '#8b7de0', '#4fb08a', '#6aa7e8', '#e0a93b'];

const Row = ({row, y, h, paneW, flash = 0, chip}: {row: GmailRow; y: number; h: number; paneW: number; flash?: number; chip?: string}) => {
  const bold = row.unread ? 700 : 400;
  return (
    <div style={{...abs(PANE_X, y, paneW, h), background: flash > 0 ? `rgba(194,231,255,${0.9 * flash})` : row.unread ? '#fff' : '#f2f6fc', borderBottom: '1px solid #eceff1', fontFamily: F.roboto, fontSize: 15, color: '#1f1f1f'}}>
      <div style={abs(22, 18, 16, 16, {border: '2px solid #747775', borderRadius: 3, boxSizing: 'border-box'})} />
      <div style={abs(58, 12, 24, 28, {color: '#c0c4c9', fontSize: 21, lineHeight: '28px'})}>☆</div>
      <div style={abs(96, 0, 168, ROW_H, {display: 'flex', alignItems: 'center', fontWeight: bold, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'})}>{row.from}</div>
      <div style={abs(SUBJ_X - PANE_X, 0, 760, ROW_H, {display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden'})}>
        <span style={{fontWeight: bold}}>{row.subject}</span>
        <span style={{color: '#5f6368', margin: '0 6px'}}>-</span>
        <span style={{color: '#5f6368', overflow: 'hidden', textOverflow: 'ellipsis'}}>{row.snippet}</span>
      </div>
      <div style={abs(paneW - 110, 0, 86, ROW_H, {display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 13, fontWeight: bold, color: row.unread ? '#1f1f1f' : '#5f6368'})}>{row.time}</div>
      {chip && (
        <div style={abs(SUBJ_X - PANE_X, CHIP.y - LIST_Y, CHIP.w, CHIP.h, {border: '1px solid #dadce0', borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', boxSizing: 'border-box', fontSize: 13, color: '#1f1f1f'})}>
          <PdfIcon s={16} />
          <span style={{whiteSpace: 'nowrap'}}>{chip}</span>
        </div>
      )}
    </div>
  );
};

export const GmailApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as GmailCfg;
  const st = gmailState(rt.evs, app.id, f);
  const paneW = w - PANE_X - 16;
  const m = cfg.mail;
  const unread = cfg.inbox.filter((r) => r.unread).length + (st.hasMail ? 1 : 0);
  const arr = out(st.arriveP);
  const listOpacity = st.view === 'list' ? out(st.viewP) : 1 - out(st.viewP * 1.5);
  const mailOpacity = st.view === 'mail' ? out(st.viewP) : 1 - out(st.viewP * 1.5);
  const pdfRect = pdfPageRect(w, h);
  const newRow: GmailRow = {from: m.from, subject: m.subject, snippet: m.snippet, time: st.time, unread: true};
  const flash = st.hasMail ? 1 - prog(f, st.arriveAt + 8, 50) : 0;

  return (
    <div style={{position: 'relative', width: w, height: h, background: '#f6f8fc', overflow: 'hidden', fontFamily: F.roboto}}>
      {/* bilah atas */}
      <div style={abs(18, 16, 30, 32, {color: '#5f6368', fontSize: 24, lineHeight: '32px'})}>≡</div>
      <img src={staticFile('logos/gmail.svg')} style={{position: 'absolute', left: 72, top: 15, width: 44, height: 33}} />
      <div style={abs(124, 14, 120, 36, {fontSize: 22, color: '#5f6368', lineHeight: '36px'})}>Gmail</div>
      <div style={abs(PANE_X + 24, 10, 720, 44, {borderRadius: 22, background: '#e9eef6', color: '#5f6368', fontSize: 16, display: 'flex', alignItems: 'center', padding: '0 20px', boxSizing: 'border-box'})}>Search mail</div>
      <div style={abs(w - 58, 14, 36, 36, {borderRadius: 18, background: '#6aa7e8', color: '#fff', fontWeight: 500, fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>{cfg.user[0]}</div>

      {/* navigasi kiri */}
      <div style={abs(12, 78, 150, 56, {borderRadius: 16, background: '#c2e7ff', color: '#001d35', fontSize: 15, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10})}>
        <span style={{fontSize: 18}}>✎</span> Compose
      </div>
      {['Inbox', 'Starred', 'Snoozed', 'Sent', 'Drafts'].map((t, i) => (
        <div key={t} style={abs(0, 152 + i * 36, NAV_W - 16, 36, {borderRadius: '0 18px 18px 0', background: i === 0 ? '#d3e3fd' : 'transparent', color: i === 0 ? '#001d35' : '#444746', fontSize: 14, fontWeight: i === 0 ? 700 : 400, display: 'flex', alignItems: 'center', padding: '0 20px 0 28px', boxSizing: 'border-box', justifyContent: 'space-between'})}>
          <span>{t}</span>
          {i === 0 && <span style={{fontSize: 13}}>{unread}</span>}
        </div>
      ))}

      {/* panel utama */}
      <div style={abs(PANE_X, TOP_H, paneW, h - TOP_H, {background: '#fff', borderRadius: '16px 16px 0 0', overflow: 'hidden'})} />

      {/* daftar */}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: listOpacity, pointerEvents: 'none', display: listOpacity <= 0.001 ? 'none' : 'block'}}>
        {['Primary', 'Promotions', 'Social'].map((t, i) => (
          <div key={t} style={abs(PANE_X + 24 + i * 200, TOP_H, 190, TABS_H, {display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 500, color: i === 0 ? '#0b57d0' : '#5f6368', borderBottom: i === 0 ? '3px solid #0b57d0' : '3px solid transparent', boxSizing: 'border-box'})}>
            <span style={{fontSize: 17}}>{['▣', '◈', '◉'][i]}</span>
            {t}
          </div>
        ))}
        {cfg.inbox.map((r, i) => (
          <Row key={i} row={r} y={LIST_Y + i * ROW_H + (st.hasMail ? NEW_H * arr : 0)} h={ROW_H} paneW={paneW} />
        ))}
        {st.hasMail && (
          <div style={{opacity: clamp(st.arriveP * 2.2), transform: `translateY(${(1 - arr) * -26}px)`}}>
            <Row row={newRow} y={LIST_Y} h={NEW_H} paneW={paneW} flash={flash} chip={m.attach} />
          </div>
        )}
      </div>

      {/* email terbuka */}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: mailOpacity, display: mailOpacity <= 0.001 ? 'none' : 'block'}}>
        <div style={abs(PANE_X + 22, 70, 36, 36, {color: '#444746', fontSize: 24, lineHeight: '36px', textAlign: 'center'})}>←</div>
        <div style={abs(PANE_X + 84, 70, 300, 36, {color: '#5f6368', fontSize: 18, lineHeight: '36px', letterSpacing: 18})}>▭⌫✉</div>
        <div style={abs(PANE_X + 44, MAIL.subjectY, 760, 44, {display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: '#1f1f1f', whiteSpace: 'nowrap'})}>
          {m.subject}
          <span style={{background: '#e8eaed', color: '#444746', borderRadius: 6, fontSize: 12, padding: '3px 8px'}}>Inbox ×</span>
        </div>
        <div style={abs(PANE_X + 44, MAIL.senderY, 40, 40, {borderRadius: 20, background: COLORS[0], color: '#fff', fontWeight: 500, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>{m.from[0]}</div>
        <div style={abs(MAIL.x, MAIL.senderY - 2, 640, 24, {fontSize: 15, color: '#1f1f1f', whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 8})}>
          <b>{m.from}</b>
          <span style={{fontSize: 13, color: '#5f6368'}}>&lt;{m.fromAddr}&gt;</span>
        </div>
        <div style={abs(MAIL.x, MAIL.senderY + 22, 400, 20, {fontSize: 13, color: '#5f6368', whiteSpace: 'nowrap'})}>to {m.to} ▾</div>
        <div style={abs(PANE_X + paneW - 330, MAIL.senderY - 2, 300, 24, {fontSize: 13, color: '#5f6368', textAlign: 'right'})}>{st.time}</div>

        {/* badan email: HTML dari kode (judul + tiga baris + gambar) */}
        <div style={abs(MAIL.x, MAIL.numsY, MAIL.imgW, MAIL.numsH, {fontSize: 17, lineHeight: '28px', color: '#202124', fontFamily: F.roboto})}>
          <div style={{fontSize: 21, fontWeight: 700, lineHeight: '36px', marginBottom: 14}}>{m.heading}</div>
          {m.lines.map(([k, v]) => (
            <div key={k}>
              {k} {v}
            </div>
          ))}
        </div>
        <div style={abs(MAIL.x, MAIL.imgY, MAIL.imgW, MAIL.imgH)}>
          <TrenChart w={MAIL.imgW} h={MAIL.imgH} tren={cfg.report.tren} uid="mail" />
        </div>
        {/* kartu lampiran */}
        <div style={abs(MAIL.x, MAIL.attachY, MAIL.attachW, MAIL.attachH, {border: '1px solid #dadce0', borderRadius: 8, background: '#fff', overflow: 'hidden', boxSizing: 'border-box'})}>
          <div style={abs(0, 0, MAIL.attachW, 110, {overflow: 'hidden', background: '#f1f3f4'})}>
            <div style={{width: 600, height: 760, transform: `scale(${(MAIL.attachW - 2) / 600})`, transformOrigin: '0 0'}}>
              <LaporanPage data={cfg.report} view={LAP_FULL} />
            </div>
          </div>
          <div style={abs(0, 110, MAIL.attachW, 48, {borderTop: '1px solid #dadce0', display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', boxSizing: 'border-box', fontSize: 13, color: '#1f1f1f'})}>
            <PdfIcon s={18} />
            <div style={{minWidth: 0}}>
              <div style={{fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: 160}}>{m.attach}</div>
              <div style={{fontSize: 11, color: '#5f6368'}}>{m.size}</div>
            </div>
          </div>
        </div>
      </div>

      {/* pratinjau PDF */}
      {st.pdf && (
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: `rgba(32,33,36,${0.93 * st.pdf.p})`, zIndex: 20}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 56, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', color: '#fff', fontSize: 16, opacity: st.pdf.p}}>
            <span style={{fontSize: 20}}>←</span>
            <PdfIcon s={20} />
            <span>{m.attach}</span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: (w - 600) / 2,
              top: pdfRect.y,
              width: 600,
              height: 760,
              transform: `scale(${PDF_SCALE * (0.94 + 0.06 * backOut(st.pdf.p))})`,
              transformOrigin: '50% 0',
              opacity: st.pdf.p,
              boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
            }}
          >
            <LaporanPage data={cfg.report} view={LAP_FULL} />
          </div>
        </div>
      )}
    </div>
  );
};

import {F} from '../../core/context';
import {clamp, out} from '../../core/ease';
import {LAP, LAP_COLS, LAP_ROWS, LAP_ROW_GAP, LAP_ROW_H, LAP_VAL_X, lapChartRect, lapField, lapTableRect, type LaporanData, type LaporanViewState} from './laporan';
import {TrenChart} from './TrenChart';

const INK = '#2f2a45';

/** Teks nilai: {{Kunci}} berubah menjadi nilai saat p naik; sorotan kuning pada placeholder bertanda, kilatan mint saat terisi. */
const Slot = ({name, value, p, marked, size, color, w}: {name: string; value: string; p: number; marked: boolean; size: number; color: string; w?: number}) => {
  const k = clamp(p * 2.5);
  const flash = p > 0 && p < 1 ? 1 - p : 0;
  return (
    <span style={{position: 'relative', display: 'inline-block', height: size * 1.3, minWidth: w}}>
      <span style={{position: 'absolute', left: -6, right: -6, top: 0, bottom: 0, borderRadius: 6, background: flash > 0 ? `rgba(130,226,180,${0.85 * flash})` : marked && p === 0 ? '#ffe36e' : 'transparent'}} />
      <span style={{position: 'relative', opacity: 1 - k, whiteSpace: 'nowrap'}}>{`{{${name}}}`}</span>
      <span style={{position: 'absolute', left: 0, top: 0, opacity: k, whiteSpace: 'nowrap', color}}>{value}</span>
    </span>
  );
};

/**
 * Halaman laporan 600x760. Template: placeholder {{Minggu}} {{Jangkauan}} {{Interaksi}} {{Tingkat}}; setelah Apps Script berjalan
 * nilainya terisi, lalu grafik (appendImage) dan tabel lima teratas (appendTable) ditambahkan di bawahnya.
 */
export const LaporanPage = ({data, view}: {data: LaporanData; view: LaporanViewState}) => {
  const val: Record<string, string> = {Minggu: data.minggu, Jangkauan: data.jangkauan, Interaksi: data.interaksi, Tingkat: data.tingkat};
  const slot = (key: string, size: number, color = INK, w?: number) => (
    <Slot name={key} value={val[key]} p={view.filled[key] ?? 0} marked={view.marks.includes(key)} size={size} color={color} w={w} />
  );
  const cr = lapChartRect();
  const tr = lapTableRect();
  const colX = LAP_COLS.reduce<number[]>((a, w, i) => [...a, i === 0 ? 0 : a[i - 1] + LAP_COLS[i - 1]], []);
  const b = view.built;
  const typed = (s: string, p: number) => s.slice(0, Math.ceil(s.length * Math.min(1, p)));
  const caret = (p: number) => (p > 0 && p < 1 ? <span style={{display: 'inline-block', width: 2, height: '1.05em', background: '#1a73e8', verticalAlign: 'text-bottom', marginLeft: 1}} /> : null);
  return (
    <div style={{position: 'relative', width: LAP.w, height: LAP.h, background: '#fff', color: '#111', fontFamily: F.roboto}}>
      {b.title > 0 && (
        <div style={{position: 'absolute', left: LAP.x, top: 34, fontWeight: 700, fontSize: 27, color: INK, letterSpacing: -0.3, whiteSpace: 'nowrap'}}>
          {typed('Laporan Konten Mingguan', b.title)}
          {caret(b.title)}
        </div>
      )}
      {b.sub >= 1 ? (
        <>
          <div style={{position: 'absolute', left: LAP.x, top: 78, fontSize: 16, color: '#5f5a78', lineHeight: '26px'}}>Kopi Senja · Minggu</div>
          <div style={{position: 'absolute', left: lapField('Minggu')!.x + 6, top: 78, fontSize: 16, fontWeight: 700, color: INK, lineHeight: '26px'}}>{slot('Minggu', 16)}</div>
        </>
      ) : (
        b.sub > 0 && (
          <div style={{position: 'absolute', left: LAP.x, top: 78, fontSize: 16, color: '#5f5a78', lineHeight: '26px', whiteSpace: 'nowrap'}}>
            {typed('Kopi Senja · Minggu {{Minggu}}', b.sub)}
            {caret(b.sub)}
          </div>
        )
      )}
      {b.title > 0 && <div style={{position: 'absolute', left: LAP.x, top: 112, width: LAP.cw * Math.min(1, b.title * 1.5), height: 2, background: '#ece6fd'}} />}

      {LAP_ROWS.map((r, i) => {
        const y = 128 + i * (LAP_ROW_H + LAP_ROW_GAP);
        const bp = b[`row${i}`];
        if (bp <= 0) return null;
        return (
          <div key={r.key} style={{position: 'absolute', left: LAP.x, top: y, width: LAP.cw, height: LAP_ROW_H, borderRadius: 14, background: r.tint, opacity: clamp(bp * 4)}}>
            <div style={{position: 'absolute', left: 18, top: 0, height: LAP_ROW_H, display: 'flex', alignItems: 'center', fontSize: 17, fontWeight: 600, color: INK}}>{typed(r.label, bp * 2)}</div>
            <div style={{position: 'absolute', left: LAP_VAL_X - LAP.x, top: 0, height: LAP_ROW_H, display: 'flex', alignItems: 'center', fontSize: 25, fontWeight: 800, color: INK, letterSpacing: -0.4, whiteSpace: 'nowrap'}}>
              {bp >= 1 ? slot(r.key, 25, r.ink) : (
                <>
                  {typed(`{{${r.key}}}`, bp * 2 - 1)}
                  {caret(bp)}
                </>
              )}
            </div>
          </div>
        );
      })}

      {view.chart > 0 && (
        <div style={{position: 'absolute', left: cr.x, top: cr.y, opacity: clamp(view.chart * 2), transform: `translateY(${(1 - out(view.chart)) * 18}px)`}}>
          <TrenChart w={cr.w} h={cr.h} tren={data.tren} draw={view.chart} uid="lap" />
        </div>
      )}

      {view.table > 0 && (
        <div style={{position: 'absolute', left: tr.x, top: tr.y, width: tr.w, opacity: clamp(view.table * 2), transform: `translateY(${(1 - out(view.table)) * 14}px)`}}>
          {data.top5.map((row, ri) => (
            <div key={ri} style={{position: 'relative', height: 30, borderTop: ri === 0 ? '1px solid #5f6368' : undefined, borderBottom: '1px solid #5f6368'}}>
              {row.map((cell, ci) => (
                <div
                  key={ci}
                  style={{
                    position: 'absolute',
                    left: colX[ci],
                    top: 0,
                    width: LAP_COLS[ci],
                    height: 29,
                    borderLeft: '1px solid #5f6368',
                    borderRight: ci === row.length - 1 ? '1px solid #5f6368' : undefined,
                    boxSizing: 'border-box',
                    padding: '0 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: ci >= 2 ? 'flex-end' : 'flex-start',
                    fontSize: 13,
                    color: '#202124',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  {cell}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

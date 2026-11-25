import {F} from '../../core/context';
import {FIELDS, PAGE, ROWS, type DocsCfg} from './layout';

const line = (x: number, y: number, w: number, c = '#000', t = 1) => <div style={{position: 'absolute', left: x, top: y, width: w, height: t, background: c}} />;

/**
 * Halaman rapor 600x664. values = null menampilkan placeholder {{Kunci}} (template Docs);
 * dengan values menampilkan isi nyata (hasil PDF). mark = kunci placeholder yang disorot kuning.
 */
export const ReportCard = ({cfg, values, mark = []}: {cfg: DocsCfg; values: Record<string, string> | null; mark?: string[]}) => {
  const txt = (key: string) => (values ? values[key] ?? '' : `{{${key}}}`);
  const field = (key: string, align: 'left' | 'center' = 'left', bold = false) => {
    const r = FIELDS[key];
    const hl = mark.includes(key) && !values;
    return (
      <div
        key={key}
        style={{
          position: 'absolute',
          left: r.x,
          top: r.y,
          width: r.w,
          height: r.h,
          display: 'flex',
          alignItems: 'center',
          justifyContent: align === 'center' ? 'center' : 'flex-start',
          fontFamily: F.roboto,
          fontSize: 15,
          fontWeight: bold ? 700 : 400,
          color: '#111',
          background: hl ? '#ffe36e' : 'transparent',
          borderRadius: 3,
          padding: align === 'left' ? '0 2px' : 0,
        }}
      >
        {txt(key)}
      </div>
    );
  };
  const label = (x: number, y: number, w: number, h: number, text: string, bold = false, align: 'left' | 'center' | 'right' = 'left') => (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start', fontFamily: F.roboto, fontSize: 15, fontWeight: bold ? 700 : 400, color: '#111'}}>{text}</div>
  );
  return (
    <div style={{position: 'relative', width: PAGE.w, height: PAGE.h, background: '#fff', color: '#111'}}>
      <div style={{position: 'absolute', left: 0, top: 36, width: PAGE.w, textAlign: 'center', fontFamily: F.roboto, fontWeight: 700, fontSize: 23, letterSpacing: 0.5}}>RAPOR HASIL BELAJAR</div>
      <div style={{position: 'absolute', left: 0, top: 68, width: PAGE.w, textAlign: 'center', fontFamily: F.roboto, fontSize: 13, color: '#555'}}>{cfg.school}</div>
      {line(52, 94, PAGE.w - 104, '#111', 2)}

      {label(52, 108, 130, ROWS.kv, 'Nama')}
      {label(172, 108, 14, ROWS.kv, ':')}
      {field('Nama')}
      {label(52, 134, 130, ROWS.kv, 'NIS')}
      {label(172, 134, 14, ROWS.kv, ':')}
      {field('NIS')}
      {label(52, ROWS.kelasY, 130, ROWS.kv, 'Kelas')}
      {label(172, ROWS.kelasY, 14, ROWS.kv, ':')}
      {label(190, ROWS.kelasY, 330, ROWS.kv, cfg.kelas)}
      {label(52, ROWS.semY, 130, ROWS.kv, 'Semester')}
      {label(172, ROWS.semY, 14, ROWS.kv, ':')}
      {label(190, ROWS.semY, 330, ROWS.kv, cfg.semester)}

      {/* tabel nilai */}
      <div style={{position: 'absolute', left: 52, top: ROWS.tableHdrY, width: PAGE.w - 104, height: ROWS.tr, background: '#e8eaed'}} />
      {label(60, ROWS.tableHdrY, 300, ROWS.tr, 'Mata Pelajaran', true)}
      {label(404, ROWS.tableHdrY, 144, ROWS.tr, 'Nilai', true, 'center')}
      {cfg.mapel.map(([key, name], i) => (
        <div key={key}>
          {label(60, ROWS.mapelY0 + i * ROWS.tr, 300, ROWS.tr, name)}
          {field(key, 'center')}
          {line(52, ROWS.mapelY0 + (i + 1) * ROWS.tr - 1, PAGE.w - 104, '#d0d0d0')}
        </div>
      ))}
      {label(60, ROWS.sumY0, 300, ROWS.tr, 'Rata-rata', true)}
      {field('Rata-rata', 'center', true)}
      {label(60, ROWS.sumY0 + ROWS.tr, 300, ROWS.tr, 'Peringkat di kelas', true)}
      {field('Peringkat', 'center', true)}
      {label(60, ROWS.sumY0 + ROWS.tr * 2, 300, ROWS.tr, 'Predikat', true)}
      {field('Predikat', 'center', true)}
      {line(52, ROWS.sumY0 - 1, PAGE.w - 104, '#111', 1.5)}
      {line(52, ROWS.sumY0 + ROWS.tr * 3, PAGE.w - 104, '#111', 1.5)}

      <div style={{position: 'absolute', left: 52, top: ROWS.noteY, width: PAGE.w - 104, fontFamily: F.roboto, fontSize: 13, color: '#333', lineHeight: '19px'}}>
        <b>Catatan wali kelas:</b> {cfg.catatan}
      </div>
      <div style={{position: 'absolute', left: 380, top: ROWS.signY, width: 168, textAlign: 'center', fontFamily: F.roboto, fontSize: 13, color: '#333'}}>
        Wali Kelas
        <div style={{height: 28}} />
        ______________
      </div>
    </div>
  );
};

import {idxToCol, parseRef} from './a1';

/**
 * Menggeser referensi relatif di dalam rumus (seperti seret-isi di Sheets/Excel).
 * Referensi bertanda $ tidak bergeser. Teks di dalam tanda kutip ganda tidak disentuh.
 */
export const shiftFormula = (raw: string, dRow: number, dCol: number): string => {
  if (!raw.startsWith('=')) return raw;
  const parts = raw.split('"');
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = parts[i].replace(/(^|[^A-Za-z0-9_.$])(\$?[A-Za-z]{1,3}\$?\d{1,5})(?![A-Za-z0-9_(])/g, (_m, pre: string, ref: string) => {
      const p = parseRef(ref);
      if (!p) return pre + ref;
      const c = p.absC ? p.c : p.c + dCol;
      const r = p.absR ? p.r : p.r + dRow;
      if (c < 0 || r < 0) return pre + '#REF!';
      return `${pre}${p.absC ? '$' : ''}${idxToCol(c)}${p.absR ? '$' : ''}${r + 1}`;
    });
  }
  return parts.join('"');
};

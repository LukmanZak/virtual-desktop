// Penyorot sintaks JavaScript sangat kecil (cukup untuk Apps Script): satu baris -> deretan token berwarna.
export interface Tok {
  text: string;
  color: string;
  italic?: boolean;
}

const KEYWORDS = new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'of', 'in', 'new', 'this', 'true', 'false', 'null', 'undefined', 'try', 'catch', 'throw']);
const BUILTINS = new Set(['SpreadsheetApp', 'DriveApp', 'DocumentApp', 'MailApp', 'ScriptApp', 'MimeType', 'Logger', 'Utilities', 'String', 'Math', 'Session']);

export const C = {
  kw: '#a626a4',
  str: '#2e7d32',
  num: '#b45309',
  com: '#80868b',
  fn: '#1a62d6',
  builtin: '#b8860b',
  id: '#202124',
  punct: '#5f6368',
};

const RE = /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][A-Za-z0-9_$]*)|(\s+)|(.)/g;

export const highlight = (line: string): Tok[] => {
  const out: Tok[] = [];
  RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RE.exec(line))) {
    if (m[1]) out.push({text: m[1], color: C.com, italic: true});
    else if (m[2]) out.push({text: m[2], color: C.str});
    else if (m[3]) out.push({text: m[3], color: C.num});
    else if (m[4]) {
      const id = m[4];
      const next = line[RE.lastIndex];
      if (KEYWORDS.has(id)) out.push({text: id, color: C.kw});
      else if (BUILTINS.has(id)) out.push({text: id, color: C.builtin});
      else if (next === '(') out.push({text: id, color: C.fn});
      else out.push({text: id, color: C.id});
    } else if (m[5]) out.push({text: m[5], color: C.id});
    else out.push({text: m[6], color: C.punct});
  }
  return out;
};

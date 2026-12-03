export type Rect = {x: number; y: number; w: number; h: number};
export type FormatId = '16x9' | '9x16';

export interface Fmt {
  id: FormatId;
  w: number;
  h: number;
  portrait: boolean;
  /** zoom kamera terkecil yang masih menutup seluruh kanvas dengan desktop (tanpa pita kosong). */
  minZoom: number;
  maxZoom: number;
  /** area aman (koordinat kanvas) tempat fokus kamera diletakkan; sisanya dipakai caption. */
  safe: Rect;
}

/** Satu kejadian di garis waktu. t dan d dalam frame. k = jenis; app = id instans aplikasi (bila relevan). */
export interface Ev {
  t: number;
  d: number;
  k: string;
  app?: string;
  [key: string]: any;
}

export type AppType = 'sheets' | 'docs' | 'script' | 'drive' | 'excel' | 'gmail' | 'web' | 'calendar';

export interface AppDef {
  id: string;
  type: AppType;
  cfg: any;
}

export interface TabDef {
  app: string;
  title: string;
  url: string;
  icon: string; // nama berkas di public/logos
}

export interface WindowDef {
  id: string;
  kind: 'chrome' | 'native';
  title: string;
  rect: Rect;
  /** chrome: daftar tab (aplikasi web di dalamnya). */
  tabs?: TabDef[];
  /** native: id aplikasi yang mengisi jendela. */
  app?: string;
  /** nama ikon dock untuk animasi lompat saat jendela dibuka. */
  dock?: string;
}

export interface Episode {
  id: string;
  name: string;
  clock: string;
  locale: 'id' | 'en';
  apps: AppDef[];
  windows: WindowDef[];
  events: Ev[];
  /** total frame */
  duration: number;
  music?: {file: string; volume: number; fadeOutFrames: number; /** pengali volume saat ada suara narasi (0..1) */ duck?: number; /** ulang musik sampai video selesai (berkas harus loop mulus) */ loop?: boolean};
  /** format yang didaftarkan (bawaan: keduanya). Episode landscape-only memakai ['16x9']. */
  formats?: FormatId[];
  /** klip suara narasi: berkas di public/, frame mulai, dan durasi frame */
  voice?: {file: string; t: number; d: number}[];
  /** sembunyikan dock (mis. episode portrait-only agar jendela bisa memenuhi tinggi layar) */
  hideDock?: boolean;
  /** tes tata letak (test/layout.test.ts): kursor, klik, dan data yang ditunjuk tidak boleh tertutup judul ttl atau subtitle */
  layoutCheck?: boolean;
  /** uji bingkai (test/layout.test.ts): sasaran kamera dan sorotan sheet.mark harus utuh di dalam layar (episode StokP1+) */
  frameCheck?: boolean;
}

export interface CamState {
  cx: number;
  cy: number;
  z: number;
}

export interface Audience {
  rt: Runtime;
  f: number;
}

/** Hasil kompilasi episode untuk satu format (murni, tanpa efek samping). */
export interface Runtime {
  ep: Episode;
  fmt: Fmt;
  evs: Ev[];
  appRect(appId: string): Rect;
  winOf(appId: string): WindowDef | undefined;
  resolve(target: string, f: number): Rect;
  camAt(f: number): CamState;
  cursorAt(f: number): {x: number; y: number; visible: boolean};
  clicks: {t: number; x: number; y: number}[];
  cues: {t: number; name: string; vol: number}[];
  typing: [number, number][];
}

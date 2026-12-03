import type {FC} from 'react';
import type {AppDef, AppType, Rect} from '../core/types';
import {CalendarApp} from './calendar/Calendar';
import {calResolve} from './calendar/state';
import {DocsApp} from './docs/Docs';
import {docsResolve} from './docs/resolve';
import {DriveApp, driveResolve} from './drive/Drive';
import {GmailApp} from './gmail/Gmail';
import {gmailResolve} from './gmail/state';
import {ScriptApp} from './script/ScriptEditor';
import {scriptResolve} from './script/resolve';
import {SheetsApp} from './sheets/Sheets';
import {WebApp, webResolve} from './web/Web';
import {sheetsResolve, type ResolveCtx} from './sheets/resolve';

export interface AppModule {
  Component: FC<{app: AppDef; w: number; h: number}>;
  /** target 'appId:<ref>' -> rect lokal (relatif konten aplikasi). */
  resolve: (ref: string, app: AppDef, ctx: ResolveCtx) => Rect | null;
}

export const appModules: Record<AppType, AppModule> = {
  sheets: {Component: SheetsApp, resolve: sheetsResolve},
  excel: {Component: SheetsApp, resolve: sheetsResolve},
  docs: {Component: DocsApp, resolve: docsResolve},
  script: {Component: ScriptApp, resolve: scriptResolve},
  drive: {Component: DriveApp, resolve: driveResolve},
  gmail: {Component: GmailApp, resolve: gmailResolve},
  web: {Component: WebApp, resolve: webResolve},
  calendar: {Component: CalendarApp, resolve: calResolve},
};

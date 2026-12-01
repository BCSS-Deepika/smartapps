/* The four EduGenie engines. One place for their names, line icons and colour hooks, so the
   hero map, the engine cards and the industry workflows always agree. */
export type EngineKey = 'lms' | 'hrms' | 'erp' | 'crm';

export const ENGINES: Record<EngineKey, { verb: string; name: string; icon: string }> = {
  lms: {
    verb: 'Learn',
    name: 'LMS',
    icon: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  },
  hrms: {
    verb: 'People',
    name: 'HRMS',
    icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  },
  erp: {
    verb: 'Operate',
    name: 'ERP',
    icon: '<path d="M3 21h18"/><path d="M5 21V10M9.5 21V10M14.5 21V10M19 21V10"/><path d="M12 3 21 8H3z"/>',
  },
  crm: {
    verb: 'Engage',
    name: 'CRM',
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  },
};

/** The shared record that every engine reads and writes. */
export const RECORD_ICON =
  '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>';

/** A system outside EduGenie (hospital EHR, government finance, ...). */
export const EXTERNAL_ICON =
  '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14h3"/>';

/** Sets --e (hue) and --et (readable tint) for one engine, or neutral for an outside system. */
export const engineVars = (k: EngineKey | 'external') =>
  k === 'external'
    ? '--e: var(--color-line-strong); --et: var(--color-ink-2)'
    : `--e: var(--color-eng-${k}); --et: var(--color-eng-${k}-text)`;

export const SVG_ATTRS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.8',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
} as const;

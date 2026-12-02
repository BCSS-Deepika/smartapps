/* Shared vocabulary for the EduGenie page: the four engines, the four industries, the four
   capability pillars, and the status labels. One place for names, line icons and colour hooks.
   Colour carries one meaning only: an industry. Engines and pillars use the EduGenie accent. */
import type { Maturity } from '@/types/product';

export type EngineKey = 'lms' | 'hrms' | 'erp' | 'crm';
export type IndustryKey = 'health' | 'gov' | 'edu' | 'ent';
export type PillarKey = 'people' | 'process' | 'resource' | 'bi';

const USERS =
  '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>';

export const ENGINES: Record<EngineKey, { verb: string; name: string; icon: string }> = {
  lms: {
    verb: 'Learn',
    name: 'LMS',
    icon: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  },
  hrms: { verb: 'People', name: 'HRMS', icon: USERS },
  erp: {
    verb: 'Operate',
    name: 'ERP',
    icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  },
  crm: {
    verb: 'Engage',
    name: 'CRM',
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  },
};

export const INDUSTRIES: Record<IndustryKey, { label: string; icon: string }> = {
  health: { label: 'Healthcare', icon: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>' },
  gov: { label: 'Government', icon: '<path d="M3 21h18"/><path d="M5 21V10M9.5 21V10M14.5 21V10M19 21V10"/><path d="M12 3 21 8H3z"/>' },
  edu: { label: 'Education', icon: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>' },
  ent: {
    label: 'Enterprise',
    icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
  },
};

export const PILLAR_ICONS: Record<PillarKey, string> = {
  people: USERS,
  process: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/>',
  resource: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  bi: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
};

/** The shared record that every engine reads and writes. */
export const RECORD_ICON =
  '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>';

/** A system outside EduGenie (hospital EHR, government finance, ...). */
export const EXTERNAL_ICON =
  '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14h3"/>';

/** --e (hue) and --et (readable tint) for an industry; neutral for an outside system. */
export const industryVars = (k: IndustryKey | 'external') =>
  k === 'external'
    ? '--e: var(--color-line-strong); --et: var(--color-ink-2)'
    : `--e: var(--color-ind-${k}); --et: var(--color-ind-${k}-text)`;

/** Engines and pillars use the EduGenie accent, so colour stays reserved for industries. */
export const ACCENT_VARS = '--e: var(--accent); --et: var(--accent-text)';

/** One vocabulary for claim status, everywhere on the page. */
export const BADGE: Record<Maturity, string> = {
  established: 'EduGenie capability',
  integration: 'Integration required',
  proposed: 'Example workflow',
};

export const SVG_ATTRS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.8',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
} as const;

/** A walkthrough request for one industry's workflow, pre-filled. Used by the story and the close. */
export const discussHref = (label: string) => {
  const subject = `EduGenie walkthrough: the ${label.toLowerCase()} workflow`;
  const body = `Industry: ${label}\nThe workflow we want to see:\nSystems we use today:\nWho should join the walkthrough:\n`;
  return `mailto:smartapps@bluecloudsoftech.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

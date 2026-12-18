/* Shared vocabulary for the EduGenie page: the four engines, the four industries, the status labels
   and the module counts. One place for names, line icons and colour hooks. Colour carries one
   meaning only: an industry. Engines use the EduGenie accent. */
import type { Maturity, ModuleItem } from '@/types/product';

export type EngineKey = 'lms' | 'hrms' | 'erp' | 'crm';
export type IndustryKey = 'health' | 'gov' | 'edu' | 'ent';

const USERS =
  '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>';

/** The four engines, in the order the page shows them; groups are the engine's catalogue groups. */
export const ENGINES: Record<EngineKey, { verb: string; name: string; groups: string[]; icon: string }> = {
  lms: {
    verb: 'Learn',
    name: 'LMS',
    groups: ['Learning (LMS)'],
    icon: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  },
  hrms: { verb: 'People', name: 'HRMS', groups: ['HRMS'], icon: USERS },
  erp: {
    verb: 'Operate',
    name: 'ERP',
    groups: ['ERP', 'Internal services'],
    icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  },
  crm: {
    verb: 'Engage',
    name: 'CRM',
    groups: ['CRM'],
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  },
};
export const ENGINE_KEYS = Object.keys(ENGINES) as EngineKey[];

/** The optional Centre of Excellence programme: its parts sit in the catalogue but are not modules. */
const COE_GROUP = 'Centre of Excellence programme';

/** Module counts, computed from the catalogue so they can never drift from it. The build fails if a
    module sits outside the four engines and the Centre of Excellence programme. */
export const moduleCounts = (modules: ModuleItem[]) => {
  const known = [COE_GROUP, ...ENGINE_KEYS.flatMap((k) => ENGINES[k].groups)];
  const unknown = modules.filter((m) => !known.includes(m.group));
  if (unknown.length) throw new Error(`EduGenie: modules outside the four engines and the CoE: ${unknown.map((m) => m.id).join(', ')}`);
  const count = (groups: string[]) => modules.filter((m) => groups.includes(m.group)).length;
  const coe = count([COE_GROUP]);
  return { coe, core: modules.length - coe, engine: (k: EngineKey) => count(ENGINES[k].groups) };
};

/** The one way the page states the catalogue's size: "39 core modules + a 10-part CoE programme". */
export const catalogueLine = (modules: ModuleItem[]) => {
  const n = moduleCounts(modules);
  return `${n.core} core modules + a ${n.coe}-part CoE programme`;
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

/** --e (hue) and --et (readable tint) for an industry. */
export const industryVars = (k: IndustryKey) => `--e: var(--color-ind-${k}); --et: var(--color-ind-${k}-text)`;

/** One industry workflow: a stage runs on one or more engines, or on a system outside EduGenie (who).
    users names the roles that work the stage; module links to the catalogue module it uses. */
export interface Stage {
  short: string;
  title: string;
  engines: (EngineKey | 'external')[];
  text: string;
  maturity: Maturity;
  module?: string;
  who?: string;
  users: string;
}

/** One industry's world: who it is for, its workflow, and what stays in other systems. */
export interface World {
  id: string;
  industry: IndustryKey;
  short: string;
  subject: string;
  headline: string;
  scenario: string;
  outcome: string;
  note?: string;
  /** A concept visual of the workspace, shown when the workflow is opened. key names
      /images/products/edugenie-ws-{key}-{760|1200}.webp; caption is shown beneath it. */
  visual?: { key: string; alt: string; caption: string };
  stages: Stage[];
  more?: {
    outside?: { title: string; items: string[] };
    caution?: { title: string; text: string };
  };
}

/** What does a stage's work, as a short label: "ERP + HRMS", or the outside system's name. */
export const stageEngines = (s: Pick<Stage, 'engines' | 'who'>) =>
  s.engines.map((e) => (e === 'external' ? s.who ?? 'External system' : ENGINES[e].name)).join(' + ');

/** A list position as the page numbers it: 0 -> "01". */
export const idx = (i: number) => String(i + 1).padStart(2, '0');

/** One vocabulary for claim status, everywhere on the page (legend, stages and footer): the label and
    what it means. */
export const BADGE: Record<Maturity, string> = {
  established: 'EduGenie capability',
  integration: 'Integration required',
  proposed: 'Example workflow',
};
export const BADGE_MEANS: Record<Maturity, string> = {
  established: 'in the product today',
  integration: 'depends on another system, connected by scoped integration',
  proposed: 'configured per deployment, not yet a standard feature',
};

/** The one definition of a pilot, used wherever the page says "pilot". */
export const PILOT =
  'A pilot is a scoped deployment on your own users and records, measured against what you asked it to change. No figure on this page is a pilot result.';

/** Where a walkthrough is booked. */
export const BOOK_HREF = '/contact/';

export const SVG_ATTRS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.8',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
} as const;

/** A walkthrough request, pre-filled. With an industry label, it asks for that industry's workflow. */
export const discussHref = (label?: string) => {
  const subject = label ? `EduGenie walkthrough: the ${label.toLowerCase()} workflow` : 'EduGenie walkthrough';
  const body = `${label ? `Industry: ${label}` : 'Organisation:'}\nThe workflow we want to see:\nSystems we use today:\nWho should join the walkthrough:\n`;
  return `mailto:smartapps@bluecloudsoftech.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

/** A request for one of the walkthroughs (demo sequences), pre-filled with its name. */
export const demoHref = (name: string) => {
  const subject = `EduGenie walkthrough: ${name}`;
  const body = 'Organisation:\nThe problem we want to solve:\nSystems we use today:\nWho should join the walkthrough:\n';
  return `mailto:smartapps@bluecloudsoftech.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

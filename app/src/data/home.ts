/**
 * Portfolio copy: the homepage and the pages it links to (About, Workflows, Technology,
 * Industries, Demonstrations). Copied word for word from the live index.html (main @ 7082f0d);
 * changes from the live wording are marked CHANGED with the reason.
 */
import type { Accent, Maturity } from '@/types/product';

// CHANGED: the hero's ecosystem shows the three platforms and GARUDA around the SmartApps hub, each
// with its logo drawn for the dark site, one line (from its directory and GARUDA text) and its tags.
// `side` places the card left or right of the hub on wide screens, as in the approved concept.
export const heroPlatforms: {
  slug: string;
  logo: string;
  alt: string;
  /** Logo height in px: GARUDA's edges fade out, so it is drawn taller to match the others. */
  logoH: number;
  text: string;
  tags: string[];
  side: 'left' | 'right';
}[] = [
  {
    slug: 'access-genie',
    logo: '/logos/access-genie.webp',
    alt: 'Access Genie',
    logoH: 38,
    text: 'AI video and operational intelligence on the cameras, records and workflows you already run.',
    tags: ['Video AI', 'AIoT', 'Enterprise'],
    side: 'left',
  },
  {
    slug: 'blura-saga',
    logo: '/logos/blura-saga-on-dark.webp',
    alt: 'Blura SAGA',
    logoH: 44,
    text: 'Digital intelligence across public conversation on the surface, deep and dark web.',
    tags: ['OSINT', 'Social media', 'Digital intelligence'],
    side: 'right',
  },
  {
    slug: 'edugenie',
    logo: '/logos/edugenie-on-dark.webp',
    alt: 'EduGenie',
    logoH: 44,
    text: 'People, processes, finance and customers on one shared record.',
    tags: ['Education', 'Healthcare', 'Enterprise'],
    side: 'left',
  },
  {
    slug: 'garuda',
    logo: '/logos/garuda.webp',
    alt: 'GARUDA',
    logoH: 60,
    text: 'Thirteen policing products behind one front door: one login, one alert feed, one search box.',
    tags: ['Public safety', 'Policing', 'Governance'],
    side: 'right',
  },
];

// NEW: the homepage's platform showcase. Each picture is a screen from that platform's own interactive
// demonstration (EduGenie's from its overview film), so the page shows the products rather than stock art.
export const showcase: {
  slug: string;
  kicker: string;
  text: string;
  shot: string;
  size: [number, number];
  shotAlt: string;
  more: { label: string; href: string };
}[] = [
  {
    slug: 'access-genie',
    kicker: 'AI video & AIoT intelligence',
    text: 'Turns the cameras, records and workflows you already run into alerts, evidence and decisions, across policing, retail, logistics and campuses.',
    shot: '/images/home/access-genie.webp',
    size: [1140, 600],
    shotAlt: 'Traffic AI Analytics: a camera wall of twelve city junctions with live vehicle counts',
    more: { label: 'Try the traffic demo', href: '/demos/traffic-analytics/' },
  },
  {
    slug: 'blura-saga',
    kicker: 'OSINT & digital intelligence',
    text: 'One intelligence engine across four workspaces, reading public conversation on the surface, deep and dark web.',
    shot: '/images/home/blura-saga.webp',
    size: [660, 420],
    shotAlt: 'The Blura SAGA workspace: mentions, threat indicators, conversation volume and sentiment',
    more: { label: 'Try the SAGA demo', href: '/demos/blura-saga/' },
  },
  {
    slug: 'edugenie',
    kicker: 'Enterprise operations',
    text: 'Four engines, LMS, HRMS, ERP and CRM, on one shared record for education, healthcare, government and enterprise.',
    shot: '/images/home/edugenie.webp',
    size: [1100, 492],
    shotAlt: 'EduGenie: the LMS, HRMS, ERP and CRM engines around one shared record',
    more: { label: 'Watch the 40-second overview', href: '/products/edugenie/#overview' },
  },
  {
    slug: 'garuda',
    kicker: 'Policing ecosystem',
    text: 'Thirteen policing products behind one front door: one login, one alert feed, one search box.',
    shot: '/images/home/garuda.webp',
    size: [800, 690],
    shotAlt: 'The GARUDA ecosystem: thirteen products in four groups around the GARUDA emblem',
    more: { label: 'Try the GARUDA demo', href: '/demos/garuda/' },
  },
];

// NEW: the sectors the portfolio serves, from the hero's row and the "Where it matters" section.
// Each line restates what the linked platform pages already say.
export const sectors: {
  id: string;
  icon: 'shield' | 'landmark' | 'building' | 'book';
  title: string;
  text: string;
  platforms: string[];
}[] = [
  {
    id: 'public-safety',
    icon: 'shield',
    title: 'Public Safety',
    text: 'Policing, investigation and traffic enforcement: cameras, records and calls turned into alerts and evidence that hold up in court.',
    platforms: ['garuda', 'access-genie', 'blura-saga'],
  },
  {
    id: 'government',
    icon: 'landmark',
    title: 'Government',
    text: 'Citizen services and digital governance: grievances to closure, an AI helpline agent, and data kept on infrastructure the department owns.',
    platforms: ['garuda', 'edugenie'],
  },
  {
    id: 'enterprise',
    icon: 'building',
    title: 'Enterprise',
    text: 'Retail estates, logistics, healthcare and critical infrastructure: measured KPIs from video, and operations on one shared record.',
    platforms: ['access-genie', 'edugenie'],
  },
  {
    id: 'education',
    icon: 'book',
    title: 'Education',
    text: "Campus safety and operations, and the institution's people, processes and finance in one place.",
    platforms: ['edugenie', 'access-genie'],
  },
];

// NEW: the capabilities underneath the platforms, each restating the Technology and product pages.
export const capabilities: { icon: 'cpu' | 'globe' | 'radio' | 'database' | 'workflow' | 'network'; title: string; text: string }[] = [
  {
    icon: 'cpu',
    title: 'Artificial intelligence & machine learning',
    text: 'Language, faces, documents, plates and behaviour, read in the languages people actually use.',
  },
  {
    icon: 'globe',
    title: 'OSINT & digital intelligence',
    text: 'One engine reading public conversation across the surface, deep and dark web.',
  },
  {
    icon: 'radio',
    title: 'AIoT & connected systems',
    text: 'The cameras and sensors already installed become live signals, at the edge or centrally.',
  },
  {
    icon: 'database',
    title: 'Data engineering & analytics',
    text: 'Records, calls and video correlated into one search, one map and measured KPIs.',
  },
  {
    icon: 'workflow',
    title: 'Workflow automation',
    text: 'FIRs, memos and reports drafted by AI, then reviewed and approved by a person.',
  },
  {
    icon: 'network',
    title: 'Enterprise integration & deployment',
    text: 'On-premise, private cloud or hybrid, with one identity model across the products.',
  },
];

export const pillars: { title: string; text: string; accent: Accent }[] = [
  {
    title: 'See it',
    text: 'Cameras, calls, records and public conversation become signals the moment they occur, not entries someone reviews later.',
    accent: 'watch',
  },
  {
    title: 'Understand it',
    text: 'AI reads language, faces, documents, plates and behaviour — in the languages people actually use — and puts a name to what it found.',
    accent: 'invest',
  },
  {
    title: 'Decide on it',
    text: 'A finding reaches the one person accountable for it, with the evidence attached and a record of who decided what.',
    accent: 'draft',
  },
  {
    title: 'Prove it',
    text: 'Every search, match, draft and disclosure is logged, hashed and traceable, so the work holds up in court, in audit and in RTI.',
    accent: 'field',
  },
];

export const industries = [
  {
    title: 'Airports & transport',
    text: 'Aviation and transit surveillance: perimeter monitoring, crowd density, unattended baggage, restricted-area access and vehicle movement across terminals and depots.',
  },
  {
    title: 'Critical infrastructure',
    text: 'Data centres and server rooms: unauthorised access detection around the clock, thermal monitoring for equipment safety, tailgating and piggybacking detection.',
  },
  {
    title: 'Smart communities',
    text: 'Gated communities and public spaces: visitor pre-screening and authentication, resident and vehicle access, perimeter surveillance and intrusion alerts.',
  },
  {
    title: 'Healthcare',
    text: 'Hospitals and clinics: unauthorised ward and intensive-care entry, overcrowding alerts, equipment theft or misuse, and staff shift adherence.',
  },
  {
    title: 'Finance & banking',
    text: 'Branch and cash-handling environments: queue and footfall analytics, restricted-zone access, after-hours monitoring and incident evidence.',
  },
  {
    title: 'Education',
    text: 'Campus safety and operations: entry and exit monitoring, restricted-area access, attendance support and incident response — and the link into EduGenie.',
  },
];

export interface Step {
  who: string;
  title: string;
  text: string;
  maturity: Maturity;
  label: string;
}
export interface Scenario {
  n: string;
  title: string;
  path: string;
  steps: Step[];
  note?: { strong: string; text: string };
}

export const scenarios: Scenario[] = [
  {
    n: '01',
    title: 'Digital signal to field action',
    path: 'Blura SAGA → GARUDA → SmartCOP',
    steps: [
      {
        who: 'Blura SAGA',
        title: 'A digital signal is identified',
        text: 'Public posts, videos, comments and news from configured sources are collected. AI reads language, tone and intent, and the item is scored critical, high, medium or low.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'GARUDA',
        title: 'The finding is reviewed and escalated',
        text: "The alert lands in GARUDA's feed against the subject's GARUDA ID, with the evidence attached and the source, timestamp and hash preserved.",
        maturity: 'integration',
        label: 'Integration level 3 · data exchange',
      },
      {
        who: 'Geo Intelligence',
        title: 'Placed on the map',
        text: 'Where the signal has a location, it joins the hotspot, beat and geo-fence layers so a commander sees where to act.',
        maturity: 'integration',
        label: 'Integration level 2 · deep link',
      },
      {
        who: 'SmartCOP',
        title: 'The field officer receives the task',
        text: "A task is pushed to the officer's phone with the alert context. The officer accepts, acts, captures geotagged evidence and updates the status, which returns to GARUDA.",
        maturity: 'established',
        label: 'Established in product',
      },
    ],
  },
  {
    n: '02',
    title: 'Citizen call to documentation',
    path: 'BluVaani → AI CopWriter → FIR Automation',
    steps: [
      {
        who: 'BluVaani',
        title: 'A citizen calls',
        text: 'The call is answered in whichever language the citizen speaks, transcribed with speakers separated, and scored for intent, urgency, place and names.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'BluVaani',
        title: 'Routed and handed off',
        text: 'Dispatched to the right station, unit or patrol by jurisdiction and availability. A complaint is handed to the documentation products with the transcript attached.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'AI CopWriter',
        title: 'Structured into a draft',
        text: "The complaint is translated and placed into the report's five Ws and one H. Missing elements are flagged rather than left silently blank.",
        maturity: 'integration',
        label: 'Handoff defined, per-deployment integration',
      },
      {
        who: 'FIR Automation',
        title: 'Verified and registered',
        text: 'Statutory sections are suggested with reasons; the station house officer checks, edits and approves, and only then is it registered in the crime records system.',
        maturity: 'proposed',
        label: 'Proposed · validate the records interface per state',
      },
    ],
    note: {
      strong: 'A human approves before registration.',
      text: "Section suggestions are decision support. Nothing is registered on the AI's own output.",
    },
  },
  {
    n: '03',
    title: 'Grievance to resolution',
    path: 'SAGA / BluVaani → Grievance → SmartCOP',
    steps: [
      {
        who: 'SAGA / BluVaani',
        title: 'A grievance is received',
        text: 'From public conversation detected by Blura SAGA, from a petition at the desk, or from a citizen call handled by BluVaani.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'Grievance Management',
        title: 'Classified and routed',
        text: 'Sorted into complaint, criticism, suggestion or query, assigned a category and station, and routed with a response-time timer.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'Grievance / SmartCOP',
        title: 'The responsible desk acts',
        text: 'Remarks are required at every step. Where field action is needed, the task reaches the officer on SmartCOP.',
        maturity: 'integration',
        label: 'Integration level 2 · deep link',
      },
      {
        who: 'GARUDA',
        title: 'Resolution and closure tracked',
        text: "The citizen is updated, closure is recorded, and grievance trends by station and category feed GARUDA's dashboard.",
        maturity: 'integration',
        label: 'Integration level 3 · data exchange',
      },
    ],
  },
  {
    n: '04',
    title: 'Retail floor to management',
    path: 'Access Genie Retail → Analytics → Leadership',
    steps: [
      {
        who: 'Store cameras',
        title: 'Feeds are analysed',
        text: 'Streams are decoded at the edge or in the cluster, and models run against the zones, time windows and thresholds the chain has set.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'Correlation engine',
        title: 'Events are identified',
        text: 'A detection becomes a sales, risk or operations event against one of the sixteen KPIs, correlated over time rather than fired per frame.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'Dispatch',
        title: 'Evidence and alerts are generated',
        text: 'Local siren and strobe where the event warrants it, plus an encrypted alert payload to messaging, mail and the live dashboard. Every clip and snapshot is hash-stamped.',
        maturity: 'established',
        label: 'Established in product',
      },
      {
        who: 'Leadership',
        title: 'Performance reviewed across stores',
        text: 'A nightly executive scorecard delivers store-wise KPIs, violation logs and conversion metrics, so the picture does not depend on anyone compiling it.',
        maturity: 'established',
        label: 'Established in product',
      },
    ],
  },
];

export const deployOptions: { n: string; title: string; text: string; accent: Accent }[] = [
  {
    n: 'Option 01',
    title: 'Fully on-premise',
    text: "Everything runs on servers inside the organisation's premises. Video, records and evidence never leave. Language and AI models run on local GPU servers.",
    accent: 'field',
  },
  {
    n: 'Option 02',
    title: 'Private cloud',
    text: 'A dedicated cluster the organisation controls, with elastic compute for peak load. Suited to estates with many sites and variable inference demand.',
    accent: 'watch',
  },
  {
    n: 'Option 03',
    title: 'Hybrid',
    text: 'Inference at the edge with central correlation and reporting. Only metadata, vectors and alert snapshots cross the network — not video.',
    accent: 'draft',
  },
];

export const security = [
  [
    'Sovereign processing',
    "AI runs on servers inside the organisation's premises where the deployment requires it.",
  ],
  ['Zero-trust access', 'identity-based, multi-factor, least privilege, micro-segmented.'],
  ['Encryption', "at rest and in transit, with key management under the organisation's control."],
  [
    'Role-based access',
    'what a person sees depends on their rank, unit and jurisdiction; access is removed in one click on transfer.',
  ],
  [
    'Immutable audit',
    'every search, view, download, approval and AI draft recorded with who, when and why, exportable for audit or court.',
  ],
  [
    'Sensitive data masked',
    'identifiers and victim details masked by default; revealing them needs a reason, and is logged.',
  ],
];
export const evidence = [
  ['Hashed on capture', 'evidence is hashed at the moment of capture, before upload.'],
  [
    'Chain of custody',
    'every step from capture to report is logged, with statutory certificates produced for digital records.',
  ],
  ['Geotag and timestamp', 'location and time watermarked onto field evidence.'],
  [
    'Provenance travels with the finding',
    'source, timestamp and hash stay attached, because an AI assessment is not admissible alone.',
  ],
  [
    'AI suggests, a human decides',
    'face matches, risk scores, section suggestions and drafted documents are reviewed and approved before any action.',
  ],
  [
    'Forensic soundness',
    'seized-device data is imaged write-protected with the original untouched.',
  ],
];

export const proof = [
  ['2', 'state police forces running the platform'],
  ['7', 'police programmes live across those forces'],
  ['20 lakh+', 'traffic challans generated (over 2 million)'],
  ['8,500+', 'helpline calls handled by the AI voice agent in ten operating days'],
  ['1,500+', 'potential financial-fraud cases identified from those calls'],
  ['56', 'stores in the retail intelligence deployment'],
  ['1,000+', 'camera endpoints continuously monitored'],
  ['24', 'districts covered by statewide traffic enforcement on existing CCTV'],
];

/** The homepage's proof strip: the three strongest figures, each with its context in the label.
    CHANGED: the homepage shows three; About shows all of them with the before-and-after table. */
export const proofHighlights = ['2', '56', '1,000+'].map((v) => {
  const f = proof.find(([value]) => value === v);
  if (!f) throw new Error(`proofHighlights: no proof figure "${v}"`);
  return f;
});

export const beforeAfter = [
  [
    'Road coverage',
    'Spot checks at a few points, for a few hours',
    'Every lane watched, around the clock',
  ],
  [
    'Night evidence',
    'Plates and seatbelts hard to read after dark',
    'Two images per violation, readable at night',
  ],
  [
    'Helpline calls',
    'Notes taken by hand; detail lost between the call and the file',
    'Every call transcribed, classified and turned into a structured case',
  ],
  [
    'Supervision memos',
    'Days to draft, and repeat lapses went unseen',
    'Drafts within minutes, with automatic escalation after three warnings',
  ],
  [
    'Offender registry',
    'One person scattered across three systems',
    'One master profile with linked cases and routed release alerts',
  ],
  [
    'Store monitoring',
    'A passive archive reviewed hours or days later',
    'Sixteen measured KPIs with evidence against each',
  ],
];

export const companyFacts = [
  ['1991', 'founded, headquartered in Hyderabad'],
  ['10', 'countries of presence'],
  ['BSE + NSE', 'listed · 539607 and BLUECLOUDS'],
  ['ISO', '9001:2015 and 27001:2022'],
];

export const engagement = [
  [
    'Assess',
    'Site survey of cameras, recorders and network; the problems that matter most; integrations and approvals mapped.',
  ],
  [
    'Pilot',
    'A scoped deployment on your own feeds and records, measured against what you asked it to change.',
  ],
  [
    'Deploy',
    'Rollout to the units and sites where the pilot proved out, with training and handover.',
  ],
  [
    'Scale',
    'Additional modules, sites or verticals added onto the same platform and the same identity model.',
  ],
];

/**
 * Demonstrations: NEW section asked for by the plan. Every entry is an existing demo on the
 * live site; the line under each is that demo page's own headline.
 */
export const demos: { path: string; slug: string; title: string; line: string }[] = [
  {
    path: '/demos/traffic-analytics/',
    slug: 'access-genie',
    title: 'Traffic AI Analytics',
    line: 'Live demo · 40 cameras' /* CHANGED: the demo page says 21 analytics but runs 20; fixed at Gate 5 */,
  },
  {
    path: '/demos/garuda/',
    slug: 'garuda',
    title: 'GARUDA Ecosystem',
    line: 'One front door. Thirteen products. Working as one.',
  },
  {
    path: '/demos/blura-saga/',
    slug: 'blura-saga',
    title: 'Blura SAGA',
    line: 'One engine. Four intelligence workspaces.',
  },
  {
    path: '/demos/smartcop/',
    slug: 'smartcop',
    title: 'SmartCOP',
    line: 'One platform. From the beat to command.',
  },
  {
    path: '/demos/bluvaani/',
    slug: 'bluvaani',
    title: 'BluVaani',
    line: 'One citizen call. Understood, recorded, acted on.',
  },
  {
    path: '/demos/ai-copwriter/',
    slug: 'ai-copwriter',
    title: 'AI CopWriter',
    line: 'Complaint in ਪੰਜਾਬੀ. FIR draft in English.',
  },
  {
    path: '/demos/women-safety-portal/',
    slug: 'women-safety-portal',
    title: 'Women Safety Portal',
    line: 'One registry. Two doors. One limit.',
  },
  {
    path: '/demos/geo-intelligence/',
    slug: 'geo-intelligence',
    title: 'Geo Intelligence',
    line: 'Any state. Layer by layer.',
  },
  {
    path: '/demos/memo-generator/',
    slug: 'memo-generator',
    title: 'Compliant Memo Generator',
    line: "Last night's raids. This morning's memos.",
  },
  {
    path: '/demos/bluflow/',
    slug: 'bluflow',
    title: 'BluFlow',
    line: 'Scattered financial records. One connected picture. For every industry.',
  },
  {
    path: '/demos/access-genie-retail/',
    slug: 'access-genie-retail',
    title: 'Access Genie Retail',
    line: 'Unified Intelligence. 56 Jewellery Stores. 16 Critical KPIs.',
  },
];

/**
 * Enquiry options. CHANGED: the live list offered "Access Genie — policing (GARUDA)" and left out
 * eight products. GARUDA is now its own option and every product is listed; existing labels are kept.
 */
export const enquiryOptions = [
  "GARUDA – Blue Cloud's Policing Operational Ecosystem",
  'Access Genie — retail',
  'Access Genie — another industry',
  'BluGo',
  'Blura SAGA',
  'EduGenie',
  'SmartCOP',
  'BluVaani — the sovereign AI call dispatcher',
  'AI CopWriter',
  'FIR Automation',
  'Compliant Memo Generator',
  'Women Safety Portal',
  'Drug Offender Portal',
  'BluFlow',
  'Digital Forensics',
  'Trap Case Management',
  'Grievance Management',
  'Geo Intelligence',
  'The whole portfolio',
];

/**
 * Portfolio copy: the homepage and the pages it links to (About, Workflows, Technology,
 * Industries, Demonstrations). Copied word for word from the live index.html (main @ 7082f0d);
 * changes from the live wording are marked CHANGED with the reason.
 */
import type { Accent, Maturity } from '@/types/product';

// The homepage copy below is the approved wording from the homepage redesign brief.

/** Our platforms: each with its logo (shown on a neutral tile), its illustration
    (src/components/illustrations) and the brief's line. */
export const platforms: {
  slug: string;
  logo: string;
  /** The logo version drawn on the dark platform cards (no light plate behind it). */
  logoDark: string;
  alt: string;
  /** Logo height in px: GARUDA's edges fade out, so it is drawn taller to match the others. */
  logoH: number;
  /** What the card's product clip shows, in up to three words. */
  clip: string;
  /** What the platform does, in one sentence. Kept to a similar length on all four. */
  text: string;
  /** Who the platform is for, in one short line. */
  for: string;
  accent: 'blue';
}[] = [
  {
    slug: 'access-genie',
    logo: '/logos/access-genie.webp',
    logoDark: '/logos/access-genie.webp',
    alt: 'Access Genie',
    logoH: 44,
    clip: 'Live camera wall',
    text: 'Connect cameras, sensors and devices to help teams understand activity across sites.',
    for: 'Organisations managing connected spaces and operations.',
    accent: 'blue',
  },
  {
    slug: 'blura-saga',
    logo: '/logos/blura-saga.webp',
    logoDark: '/logos/blura-saga-on-dark.webp',
    alt: 'Blura SAGA',
    logoH: 52,
    clip: 'Sentiment alerts',
    text: 'Turn digital conversation into intelligence across police, political, brand and celebrity workspaces.',
    for: 'Teams monitoring public conversation and reputation.',
    accent: 'blue',
  },
  {
    slug: 'edugenie',
    logo: '/logos/edugenie.webp',
    logoDark: '/logos/edugenie-on-dark.webp',
    alt: 'EduGenie',
    logoH: 52,
    clip: 'Shared records',
    text: 'Bring learning, institution management and business operations into one connected ecosystem.',
    for: 'Education institutions and organisations managing complex operations.',
    accent: 'blue',
  },
  {
    slug: 'garuda',
    logo: '/logos/garuda-tile.webp',
    logoDark: '/logos/garuda-tile.webp',
    alt: 'GARUDA',
    logoH: 66,
    clip: 'Incident map',
    text: 'Connect policing work across detection, investigation, decision-making and citizen services.',
    for: 'Police forces and public safety teams.',
    accent: 'blue',
  },
];

/** Homepage lead-in: what organisations need, with one example per flagship platform. */
export const needs = {
  eyebrow: 'What organisations need',
  title: 'Turn disconnected work into clear next steps.',
  text: 'Organisations already have data, people and systems in place. SMARTAPPS helps them connect what they know to the work that needs to happen next, from operating a site to supporting a learner, understanding public conversation or coordinating a police response.',
  examples: [
    { area: 'Connected operations', text: 'Bring cameras, sensors and site activity into a view teams can act on.' },
    { area: 'Digital intelligence', text: 'Understand public conversation and reputation signals across four workspaces.' },
    { area: 'Education and operations', text: 'Connect learning, institution management and business operations.' },
    { area: 'Public safety', text: 'Coordinate intelligence, investigation, documentation and field response.' },
  ],
};

/**
 * Homepage "How SMARTAPPS works": four steps that hold for every platform. Each visual shows one
 * example, so `example` names it and says what the same step looks like elsewhere in the portfolio.
 * alt: a screen-reader description of the visual.
 */
export const steps: { title: string; text: string; example: string; alt: string }[] = [
  {
    title: 'Connect',
    text: 'Bring together the systems, data and activity relevant to the work.',
    example: 'Shown: devices on a connected site. It could equally be public posts, student records or case files.',
    alt: 'Illustration: five devices on a desk, each cabled to one central hub, with light travelling along the cables to the hub.',
  },
  {
    title: 'Understand',
    text: 'Surface patterns, context and items that need attention.',
    example: 'Shown: an investigation desk. It could equally be the tone of public conversation or a learner’s progress.',
    alt: 'Illustration: an investigation dashboard on a desk monitor. CCTV frames mark a person and a vehicle, a receipt is read line by line, and new events arrive in a list for review.',
  },
  {
    title: 'Act',
    text: 'Help the right team review, decide and carry out the next step.',
    example: 'Shown: a facilities team handling an exception. It could equally be a communications, admissions or police team.',
    alt: 'Illustration: an operations dashboard. A facility exception arrives with sensor readings, video, device health, location, a 24-hour trend and a service record attached. It is routed to the Facilities Operations Team, and a lead records the decision with that evidence.',
  },
  {
    title: 'Account',
    text: 'Keep the evidence, decisions and outcomes traceable.',
    example: 'Shown: one item, from signal to recorded outcome. The same trail suits a site event, an approval or a case.',
    alt: 'Illustration: an item moves through signal, review, action and outcome. Each stage adds to an evidence pack, where source, timestamp, hash, human review, decision and outcome are checked. The pack is sealed only after a team lead signs off the review.',
  },
];

/** Solutions: the four sectors. */
export const solutions: { id: string; icon: 'shield' | 'file-check' | 'chart' | 'book'; title: string; text: string }[] = [
  { id: 'public-safety', icon: 'shield', title: 'Public safety', text: 'Investigation, prevention and operational intelligence.' },
  { id: 'government', icon: 'file-check', title: 'Government', text: 'Digital services, governance and joined-up departments.' },
  { id: 'enterprise', icon: 'chart', title: 'Enterprise', text: 'Operational intelligence, analytics and automation.' },
  { id: 'education', icon: 'book', title: 'Education', text: 'Campus management, academic operations and digital learning.' },
];

/** Our technology: the six capabilities. */
export const capabilities: { icon: 'cpu' | 'globe' | 'radio' | 'database' | 'workflow' | 'network'; title: string; text: string }[] = [
  { icon: 'cpu', title: 'AI and machine learning', text: 'Build, train and deploy AI for real-world impact.' },
  { icon: 'globe', title: 'OSINT and digital intelligence', text: 'Monitor, analyse and act on open-source and social data.' },
  { icon: 'radio', title: 'AIoT and connected systems', text: 'Unify devices, data and operations across the field.' },
  { icon: 'database', title: 'Data engineering and analytics', text: 'Turn multi-source data into actionable intelligence.' },
  { icon: 'workflow', title: 'Workflow automation', text: 'Digitise, orchestrate and scale operational processes.' },
  { icon: 'network', title: 'Enterprise integration and deployment', text: 'Secure, scalable and adaptable for complex environments.' },
];

/** The operational idea on the About page. The homepage's own steps are `steps` above. */
export const pillars: { title: string; text: string; accent: Accent }[] = [
  {
    title: 'See it',
    text: 'Cameras, calls, records and public conversation become signals the moment they occur, not entries someone reviews later.',
    accent: 'watch',
  },
  {
    title: 'Understand it',
    text: 'AI reads language, documents, plates and behaviour, in the languages people actually use, and suggests matches, face matches included, as leads for a person to verify.',
    accent: 'invest',
  },
  {
    title: 'Decide on it',
    text: 'A finding reaches the one person accountable for it, with the evidence attached and a record of who decided what.',
    accent: 'draft',
  },
  {
    title: 'Prove it',
    text: 'Every search, match, draft and disclosure is logged, hashed and traceable, so the record is there when the work is examined in court, in audit or under RTI.',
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
    text: "Everything runs on servers inside the organisation's premises. Video, records and evidence stay on those servers, and language and AI models run on local GPU servers.",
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
    text: 'Inference at the edge, with central correlation and reporting. What crosses the network, whether metadata, alert snapshots or video, is agreed for each deployment.',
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
    'every step from capture to report is logged, and the statutory certificate for digital records comes drafted and ready for the officer’s signature.',
  ],
  ['Geotag and timestamp', 'location and time watermarked onto field evidence.'],
  [
    'Provenance travels with the finding',
    'source, timestamp and hash stay attached, because an AI assessment should never stand alone as evidence.',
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
  ['ISO', '9001:2015 and 27001:2022 company certifications'],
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
    line: 'Interactive dashboard · 40 sample cameras',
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

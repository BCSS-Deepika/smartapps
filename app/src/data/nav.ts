import { divisions, garudaProducts, productUrl, bySlug, demoUrl } from './products';
import type { Accent } from '@/types/product';

export interface NavLink {
  label: string;
  href: string;
  note?: string;
  accent?: Accent;
}
export interface NavGroup {
  heading: string;
  links: NavLink[];
}
export interface NavItem {
  label: string;
  href?: string;
  groups?: NavGroup[];
  mega?: boolean;
  /** The mega-menu's labelled sections, by group index; grid 2 lays a section's groups out 2×2. */
  sections?: { label: string; groups: number[]; grid?: 2 }[];
}

const link = (slug: string, note?: string): NavLink => {
  const p = bySlug(slug);
  return { label: p.name, href: productUrl(slug), note: note ?? p.line, accent: p.accent };
};

/** Four entries and the demonstration button: Platforms holds every product (the four platforms,
    the Access Genie family and GARUDA's thirteen by division), Solutions the ways they are applied. */
export const nav: NavItem[] = [
  {
    label: 'Platforms',
    mega: true,
    sections: [
      { label: 'SmartApps platforms', groups: [0, 1] },
      { label: 'GARUDA policing ecosystem', groups: [2, 3, 4, 5], grid: 2 },
    ],
    groups: [
      {
        heading: 'Our platforms',
        links: [
          link('access-genie', 'AI video and operational intelligence'),
          link('blura-saga', 'Digital intelligence · OSINT'),
          link('edugenie', 'AI platform · education, workforce, enterprise'),
          link('garuda', 'Policing ecosystem · thirteen products'),
        ],
      },
      {
        heading: 'Access Genie family',
        links: [
          link('access-genie-retail'),
          link('blugo'),
          {
            label: 'Traffic AI Analytics',
            href: demoUrl('/demos/traffic-analytics/'),
            note: 'Interactive dashboard · 40 sample cameras',
            accent: 'watch',
          },
        ],
      },
      ...divisions.map((d) => ({
        heading: `GARUDA · ${d.name}`,
        // Blura SAGA is listed once, under Our platforms, not again in its GARUDA division.
        links: garudaProducts(d.key)
          .filter((p) => p.slug !== 'blura-saga')
          .map((p) => link(p.slug)),
      })),
    ],
  },
  {
    label: 'Solutions',
    groups: [
      {
        heading: 'Sectors and workflows',
        links: [
          { label: 'Sectors we serve', href: '/#solutions', note: 'Public safety, government, enterprise, education' },
          { label: 'Connected workflows', href: '/workflows/', note: 'How the products hand work to each other' },
          { label: 'Access Genie across industries', href: '/industries/', note: 'Six more sectors and BluGo' },
        ],
      },
    ],
  },
  { label: 'Technology', href: '/technology/' },
  {
    label: 'Company',
    groups: [
      {
        heading: 'Blue Cloud Softech Solutions',
        links: [
          { label: 'About us', href: 'https://bluecloudsoftech.com', note: 'The company, on bluecloudsoftech.com' },
          { label: 'Proof from deployments', href: '/about/', note: 'Figures from live deployments' },
          { label: 'Interactive demonstrations', href: '/demos/', note: 'Try the products in your browser' },
          { label: 'Contact', href: '/contact/', note: 'Talk to the SmartApps team' },
        ],
      },
    ],
  },
];

/** The compact footer's one row of links. */
export const footerLinks: NavLink[] = [
  { label: 'Platforms', href: '/#platforms' },
  { label: 'Solutions', href: '/#solutions' },
  { label: 'Technology', href: '/technology/' },
  { label: 'Company', href: 'https://bluecloudsoftech.com' },
  { label: 'Demonstrations', href: '/demos/' },
  { label: 'Contact', href: '/contact/' },
];

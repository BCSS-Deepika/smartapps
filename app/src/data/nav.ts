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
  /** Group indexes per desktop column, so the mega-menu stays balanced. */ columns?: number[][];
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
    columns: [[0, 1], [2, 4], [3], [5]],
    groups: [
      {
        heading: 'Our platforms',
        links: [
          link('access-genie', 'AI video and operational intelligence'),
          link('blura-saga', 'Digital intelligence · OSINT'),
          link('edugenie', 'Enterprise operations on one record'),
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
            note: 'Live demo · 40 cameras',
            accent: 'watch',
          },
        ],
      },
      ...divisions.map((d) => ({
        heading: `GARUDA · ${d.name}`,
        links: garudaProducts(d.key).map((p) =>
          link(
            p.slug,
            d.key === 'watch' && p.slug === 'blura-saga'
              ? 'Social media & web intelligence'
              : undefined,
          ),
        ),
      })),
    ],
  },
  {
    label: 'Solutions',
    groups: [
      {
        heading: 'Where it matters',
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
          { label: 'About us', href: '/about/', note: 'Proof from live deployments, and the company' },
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
  { label: 'Company', href: '/about/' },
  { label: 'Demonstrations', href: '/demos/' },
  { label: 'Contact', href: '/contact/' },
];

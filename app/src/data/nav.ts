import { productUrl, bySlug } from './products';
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
}

const link = (slug: string, note: string): NavLink => {
  const p = bySlug(slug);
  return { label: p.name, href: productUrl(slug), note, accent: p.accent };
};

/** Four entries and the demonstration button: Platforms holds the four platforms only (the other
    products are reached from their platform's page), Solutions the ways they are applied. */
export const nav: NavItem[] = [
  {
    label: 'Platforms',
    groups: [
      {
        heading: 'Our platforms',
        links: [
          link('access-genie', 'AI video and operational intelligence'),
          link('blura-saga', 'Digital intelligence · OSINT'),
          link('edugenie', 'One shared record · education to enterprise'),
          link('garuda', 'Policing ecosystem · thirteen products'),
        ],
      },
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

export const ecosystemNav: NavItem[] = [
  { ...nav[0], label: 'Platform' },
  { label: 'Products', groups: [{ heading: 'Featured products', links: [
    link('access-genie', 'Connected cameras and devices'),
    link('bluflow', 'Financial intelligence'),
    link('blura-saga', 'Digital intelligence'),
  ] }] },
  nav[1],
  { label: 'Industries', href: '/industries/' },
  { label: 'Resources', groups: [{ heading: 'Explore', links: [
    { label: 'Interactive demos', href: '/demos/' },
    { label: 'Technology', href: '/technology/' },
    { label: 'Deployment results', href: '/about/' },
  ] }] },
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

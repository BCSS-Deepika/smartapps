import type { Accent } from '@/types/product';

/** A product or division accent. Components read --accent (rules, dots) and --accent-text (words); global.css
    resolves them on each element from these, taking the --dk-* values inside dark bands. */
export const accentStyle = (a: Accent) =>
  `--acc: var(--color-${a}); --acc-text: var(--color-${a}-text); --acc-dk: var(--dk-${a}); --acc-text-dk: var(--dk-${a}-text);`;

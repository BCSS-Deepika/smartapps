/**
 * Draft content: anything written for the site that has not been signed off carries
 * `approved: false`. Drafts show in `astro dev` so they can be reviewed in place, and are dropped
 * from every production build.
 */
export type Approvable = { approved: boolean };

export const showDrafts: boolean = import.meta.env.DEV;

/** The entries that may render in this build. */
export const visible = <T extends Approvable>(items: readonly T[]): T[] =>
  items.filter((x) => x.approved || showDrafts);

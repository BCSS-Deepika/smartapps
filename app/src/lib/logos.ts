/** Intrinsic sizes of the logo files, so plates reserve their space before the image loads. */
export const logoSize: Record<string, [number, number]> = {
  '/logos/access-genie.webp': [487, 150],
  '/logos/access-genie-retail.webp': [487, 150],
  '/logos/blue-cloud.webp': [415, 150],
  '/logos/blue-cloud-mark.webp': [220, 203],
  '/logos/bluflow.webp': [725, 150],
  '/logos/blugo.webp': [507, 150],
  '/logos/blura-saga.webp': [400, 150],
  '/logos/blura-saga-on-dark.webp': [400, 150],
  '/logos/bluvaani.webp': [558, 150],
  '/logos/edugenie.webp': [386, 150],
  '/logos/edugenie-on-dark.webp': [386, 150],
  '/logos/garuda.webp': [1000, 408],
  '/logos/garuda-tile.webp': [361, 144],
  '/logos/garuda-ecosystem.webp': [1600, 900],
  '/logos/smartcop.svg': [64, 64],
};

/** Logos drawn for dark backgrounds (their edges fade to transparent), shown without the white plate.
    garuda.webp is built by scripts/logos/garuda.cjs. */
export const onDark = new Set(['/logos/garuda.webp', '/logos/garuda-tile.webp']);

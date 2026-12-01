/**
 * OGE UI Pro commercial terms shown on the docs site — one place to change
 * when the price or the store moves.
 */

/** Price per developer per year, in US dollars. */
export const PRO_PRICE_USD = 299;

/**
 * The site's own checkout route (`api/license/checkout.mjs`): it opens a
 * Polar checkout for the chosen seat count and redirects the buyer there.
 * Turn `PRO_STORE_OPEN` on once the Polar store is live and the Vercel
 * project holds the production `POLAR_*` variables (docs/POLAR-SETUP.md).
 * While it is off the "Buy" buttons fall back to email.
 */
export const PRO_STORE_CHECKOUT = '/api/license/checkout';
// On since 2026-12-01: the route falls back to email until the Vercel
// project holds the production POLAR_* variables.
const PRO_STORE_OPEN = true;
export const PRO_CHECKOUT_URL = PRO_STORE_OPEN ? PRO_STORE_CHECKOUT : '';

/** The checkout link for a number of seats (the seat-based Polar price). */
export function proCheckoutUrl(seats: number): string {
  if (!PRO_CHECKOUT_URL) return '';
  const query = new URLSearchParams({
    seats: String(Math.max(1, Math.round(seats))),
  });
  return `${PRO_CHECKOUT_URL}?${query}`;
}

/** Where buyers write for invoices, volume pricing or offline purchase. */
export const PRO_SALES_EMAIL = 'license@ogeui.com';

/** The seven families an OGE UI Pro license covers. */
export const PRO_FAMILIES = [
  { name: 'Pivot Grid', pkg: 'pivot' },
  { name: 'Gantt', pkg: 'gantt' },
  { name: 'Scheduler', pkg: 'scheduler' },
  { name: 'Kanban', pkg: 'kanban' },
  { name: 'Charts', pkg: 'charts' },
  { name: 'BPMN Editor', pkg: 'bpmn' },
  { name: 'Spreadsheet', pkg: 'spreadsheet' },
] as const;

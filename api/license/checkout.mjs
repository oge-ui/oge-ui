/**
 * GET /api/license/checkout?seats=N — opens a Polar checkout for N seats of
 * OGE UI Pro and redirects the buyer to it. Vercel serverless function (Node
 * runtime).
 *
 * The product carries a one-time, seat-based price, so the order records the
 * seat count (`order.seats`) and the license functions read it from there.
 * After paying, Polar sends the buyer to `/license/claim?checkout_id=…`,
 * where the key appears at once; the purchase webhook also emails it.
 *
 * Environment: `POLAR_ACCESS_TOKEN` (needs `checkouts:write`),
 * `POLAR_PRODUCT_ID`, `POLAR_SERVER` — see `_polar.mjs`. When the store is not
 * configured the buyer is sent to email instead of an error page.
 */
import { polar } from './_polar.mjs';

const SITE = 'https://www.ogeui.com';
const FALLBACK = 'mailto:license@ogeui.com?subject=OGE%20UI%20Pro%20license';
const MAX_SEATS = 1000;

function redirect(res, location) {
  res
    .status(303)
    .setHeader('Location', location)
    .setHeader('Cache-Control', 'no-store')
    .end();
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET.' });
  }
  const { POLAR_ACCESS_TOKEN, POLAR_PRODUCT_ID } = process.env;
  if (!POLAR_ACCESS_TOKEN || !POLAR_PRODUCT_ID) {
    return redirect(res, FALLBACK);
  }
  const requested = Math.round(Number(req.query?.seats ?? 1));
  const seats = Number.isFinite(requested)
    ? Math.min(MAX_SEATS, Math.max(1, requested))
    : 1;
  try {
    const checkout = await polar('/v1/checkouts/', {
      method: 'POST',
      body: JSON.stringify({
        products: [POLAR_PRODUCT_ID],
        seats,
        min_seats: 1,
        success_url: `${SITE}/license/claim?checkout_id={CHECKOUT_ID}`,
        return_url: `${SITE}/pricing`,
      }),
    });
    return redirect(res, checkout.url);
  } catch (error) {
    console.error('[license checkout]', error?.message ?? error);
    return redirect(res, FALLBACK);
  }
}

/**
 * POST /api/license/claim — exchanges a Polar order for an OGE UI Pro license
 * key. Vercel serverless function (Node runtime).
 *
 * Body: `{ "order": "<order id>", "email": "buyer@example.com" }` — the order
 * id from the license email or the Polar receipt — or
 * `{ "checkout": "<checkout id>", "email": … }`, which the claim page sends
 * when Polar redirects the buyer back after paying. The id and the email the
 * order was placed with are the proof of purchase; the same order always
 * yields an equivalent key, so a lost key is simply claimed again.
 *
 * Environment: `POLAR_ACCESS_TOKEN`, `POLAR_PRODUCT_ID`, `POLAR_SERVER` (see
 * `_polar.mjs`) and `OGE_LICENSE_PRIVATE_KEY` — the Ed25519 PKCS#8 PEM that
 * signs keys.
 *
 * A key covers releases up to one year after the purchase day (plus a short
 * grace period); it never stops working for those releases.
 */
import {
  isUuid,
  licenseForOrder,
  orderEmail,
  polar,
  signLicense,
} from './_polar.mjs';

function reply(res, status, body) {
  res.status(status).setHeader('Cache-Control', 'no-store').json(body);
}

/** The order behind an order id or a checkout id; `null` when there is none. */
async function findOrder({ order, checkout }) {
  if (order) {
    try {
      return await polar(`/v1/orders/${order}`);
    } catch (error) {
      if (error.status === 404 || error.status === 422) return null;
      throw error;
    }
  }
  const query = new URLSearchParams({ checkout_id: checkout, limit: '10' });
  const { items = [] } = await polar(`/v1/orders/?${query}`);
  return items[0] ?? null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, 405, { error: 'Use POST.' });
  }
  const { POLAR_ACCESS_TOKEN, OGE_LICENSE_PRIVATE_KEY } = process.env;
  if (!POLAR_ACCESS_TOKEN || !OGE_LICENSE_PRIVATE_KEY) {
    return reply(res, 503, {
      error: 'License claiming is not configured yet. Email license@ogeui.com.',
    });
  }

  const body =
    typeof req.body === 'string' ? safeJson(req.body) : (req.body ?? {});
  const order = String(body.order ?? '')
    .trim()
    .replace(/^#/, '');
  const checkout = String(body.checkout ?? '').trim();
  const email = String(body.email ?? '')
    .trim()
    .toLowerCase();
  const ids = isUuid(order)
    ? { order }
    : isUuid(checkout)
      ? { checkout }
      : null;
  if (ids === null || !email.includes('@') || email.length > 254) {
    return reply(res, 400, {
      error: 'Enter the order ID and the email you bought with.',
    });
  }

  let found;
  try {
    found = await findOrder(ids);
  } catch {
    return reply(res, 502, {
      error: 'The store did not answer. Try again in a minute.',
    });
  }
  // The same answer for "no such order" and "wrong email", so the endpoint
  // never confirms that an order id exists.
  if (found === null || orderEmail(found) !== email) {
    return reply(res, 404, { error: 'No order with that ID and email.' });
  }
  const result = licenseForOrder(found);
  if (result.error) {
    return reply(res, result.status, { error: result.error });
  }
  const info = result.info;
  try {
    const key = signLicense(info);
    return reply(res, 200, { key, order: found.id, ...info });
  } catch {
    return reply(res, 500, {
      error: 'Could not sign the key. Email license@ogeui.com.',
    });
  }
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

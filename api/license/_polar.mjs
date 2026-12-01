/**
 * Polar (merchant of record) plumbing shared by the license functions:
 * API access, Standard Webhooks signature checks, and what a paid order is
 * worth — so the purchase webhook (`webhook.mjs`) and the claim page
 * (`claim.mjs`) always issue the same key for the same order. Not a route:
 * Vercel does not turn files starting with `_` into functions.
 *
 * Environment (Vercel project settings, never in the repository):
 * - `POLAR_ACCESS_TOKEN` — organization access token (`polar_oat_…`) with
 *   `orders:read` and `checkouts:write`.
 * - `POLAR_PRODUCT_ID` — the OGE UI Pro product (one-time, seat-based price);
 *   orders for any other product carry no license.
 * - `POLAR_SERVER` — `sandbox` to talk to sandbox-api.polar.sh while testing;
 *   unset in production. Sandbox and production are separate accounts with
 *   separate tokens, so a production token never sees a sandbox order.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  day,
  issueLicenseKey,
  loadPrivateKey,
  oneYearAfter,
} from '../../tools/license/sign.mjs';

/** Days added to the one-year update window, so a late renewal loses nothing. */
export const GRACE_DAYS = 14;

/** Webhooks older or newer than this are rejected as replays. */
const TOLERANCE_SECONDS = 5 * 60;

export function polarApiBase(env = process.env) {
  return env.POLAR_SERVER === 'sandbox'
    ? 'https://sandbox-api.polar.sh'
    : 'https://api.polar.sh';
}

/** Calls the Polar API; throws on a non-2xx answer (`error.status` set). */
export async function polar(path, init = {}, env = process.env) {
  const response = await fetch(`${polarApiBase(env)}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const error = new Error(`Polar ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

/** A UUID, as Polar uses for order, checkout and product ids. */
export function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    String(value ?? ''),
  );
}

/**
 * The HMAC keys a Polar `whsec_…` secret may stand for. Endpoints created
 * since September 2026 follow Standard Webhooks (the part after `whsec_` is
 * the base64 key); older ones sign with the UTF-8 bytes of the whole secret.
 * Trying both keeps either kind of endpoint working.
 */
function signingKeys(secret) {
  const keys = [Buffer.from(secret, 'utf8')];
  if (secret.startsWith('whsec_')) {
    const decoded = Buffer.from(secret.slice('whsec_'.length), 'base64');
    if (decoded.length > 0) keys.unshift(decoded);
  }
  return keys;
}

/**
 * Checks a Standard Webhooks signature: `webhook-signature` holds one or more
 * space-separated `v1,<base64 HMAC-SHA256>` entries over
 * `${webhook-id}.${webhook-timestamp}.${body}`.
 */
export function validWebhook(body, headers, secret, nowSeconds) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures || !secret) return false;
  const now = nowSeconds ?? Math.floor(Date.now() / 1000);
  const sent = Number(timestamp);
  if (!Number.isFinite(sent) || Math.abs(now - sent) > TOLERANCE_SECONDS) {
    return false;
  }
  const content = `${id}.${timestamp}.${body}`;
  const given = String(signatures)
    .split(' ')
    .map((entry) => entry.split(','))
    .filter(([version, value]) => version === 'v1' && value)
    .map(([, value]) => Buffer.from(value, 'base64'));
  return signingKeys(secret).some((key) => {
    const expected = createHmac('sha256', key).update(content).digest();
    return given.some(
      (sig) => sig.length === expected.length && timingSafeEqual(sig, expected),
    );
  });
}

/**
 * Checks a Polar order and returns the license it carries, or
 * `{ error, status }` when it carries none.
 */
export function licenseForOrder(
  order,
  productId = process.env.POLAR_PRODUCT_ID,
) {
  if (order.status !== 'paid' || order.paid === false) {
    return {
      status: 409,
      error: `This order is ${order.status}; only paid orders carry a license.`,
    };
  }
  if (productId && String(order.product_id) !== String(productId)) {
    return { status: 404, error: 'That order is not for OGE UI Pro.' };
  }
  const purchased = new Date(order.created_at);
  const customer = order.customer ?? {};
  return {
    info: {
      id: `polar-${order.id}`,
      licensee: customer.name || customer.email,
      seats: Math.max(1, Number(order.seats) || 1),
      families: ['all'],
      issued: day(purchased),
      expires: oneYearAfter(purchased, GRACE_DAYS),
    },
  };
}

/** The buyer's email on an order, lower-cased; `''` when the order has none. */
export function orderEmail(order) {
  return String(order?.customer?.email ?? '')
    .trim()
    .toLowerCase();
}

/** Signs a license with `OGE_LICENSE_PRIVATE_KEY`. Throws when the key is unusable. */
export function signLicense(info) {
  return issueLicenseKey(
    loadPrivateKey(process.env.OGE_LICENSE_PRIVATE_KEY),
    info,
  );
}

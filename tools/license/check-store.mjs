#!/usr/bin/env node
/**
 * Checks the Polar setup behind the OGE UI Pro checkout and `/license/claim`
 * before it goes live, and can run a real claim against an order (sandbox or
 * production) without deploying.
 *
 *   POLAR_ACCESS_TOKEN=… POLAR_PRODUCT_ID=… [POLAR_SERVER=sandbox] \
 *     node tools/license/check-store.mjs [--order <order id> --email buyer@example.com]
 *
 * The private key comes from `OGE_LICENSE_PRIVATE_KEY`, else
 * `~/.oge-license/private-key.pem` — the same lookup as `issue.mjs`.
 *
 * Checks, in order:
 *  1. the signing key matches the public key embedded in `@oge-ui/core`
 *     (a mismatch means every claimed key would be rejected as invalid);
 *  2. the access token works against the chosen server (sandbox or
 *     production) and can read orders;
 *  3. the product exists, is not archived, is a one-time purchase (renewals
 *     of a subscription would not yield a new dated key) and carries a
 *     seat-based price (the seat count becomes the license's seats);
 *  4. with `--order/--email`, the claim endpoint itself answers for that
 *     order, exactly as the docs site would.
 *
 * Nothing is written anywhere.
 */
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { loadPrivateKey, publicKeyOf } from './sign.mjs';
import { polar, polarApiBase } from '../../api/license/_polar.mjs';

const { values } = parseArgs({
  options: { order: { type: 'string' }, email: { type: 'string' } },
});

let failures = 0;
const ok = (msg) => console.log(`  ✔ ${msg}`);
const bad = (msg) => {
  failures += 1;
  console.log(`  ✖ ${msg}`);
};
const note = (msg) => console.log(`  • ${msg}`);

// 1. signing key ↔ embedded public key
console.log('Signing key');
const pem =
  process.env.OGE_LICENSE_PRIVATE_KEY ??
  (() => {
    try {
      return readFileSync(
        join(homedir(), '.oge-license', 'private-key.pem'),
        'utf8',
      );
    } catch {
      return '';
    }
  })();
const coreSource = readFileSync(
  new URL(
    '../../packages/core/src/lib/license/license-key.ts',
    import.meta.url,
  ),
  'utf8',
);
const embedded = coreSource.match(/OGE_LICENSE_PUBLIC_KEY =\s*'([^']+)'/)?.[1];
if (!pem) {
  bad(
    'no private key: set OGE_LICENSE_PRIVATE_KEY or create ~/.oge-license/private-key.pem',
  );
} else {
  try {
    const derived = publicKeyOf(loadPrivateKey(pem));
    if (derived === embedded)
      ok('matches the public key embedded in @oge-ui/core');
    else bad(`does NOT match @oge-ui/core (${derived} ≠ ${embedded})`);
  } catch (error) {
    bad(`unreadable private key: ${error.message}`);
  }
}

// 2–3. Polar
console.log('\nPolar');
const { POLAR_ACCESS_TOKEN, POLAR_PRODUCT_ID, POLAR_SERVER } = process.env;
note(
  POLAR_SERVER === 'sandbox'
    ? `SANDBOX (${polarApiBase()}) — test orders, no real money`
    : `PRODUCTION (${polarApiBase()}) — real orders`,
);
if (!POLAR_ACCESS_TOKEN || !POLAR_PRODUCT_ID) {
  bad('POLAR_ACCESS_TOKEN and POLAR_PRODUCT_ID are required');
} else {
  try {
    await polar('/v1/orders/?limit=1');
    ok('access token works and can read orders');
  } catch (error) {
    bad(
      `cannot read orders (${error.message}) — the token needs orders:read and must belong to this server`,
    );
  }
  try {
    const product = await polar(`/v1/products/${POLAR_PRODUCT_ID}`);
    ok(`product ${product.id}: ${product.name}`);
    if (product.is_archived) bad('product is archived — unarchive it');
    if (product.is_recurring) {
      bad('product is a subscription — make it a one-time purchase');
    } else {
      ok('one-time purchase');
    }
    const prices = (product.prices ?? []).filter((p) => !p.is_archived);
    const seatPrice = prices.find((p) => p.amount_type === 'seat_based');
    if (seatPrice) {
      const tiers = seatPrice.seat_tiers?.tiers ?? [];
      const first = tiers[0]?.price_per_seat;
      ok(
        `seat-based price${first !== undefined ? `: $${(first / 100).toFixed(2)} per seat` : ''}`,
      );
    } else {
      bad(
        `no seat-based price (found: ${prices.map((p) => p.amount_type).join(', ') || 'none'}) — every order would be one seat`,
      );
    }
  } catch (error) {
    bad(`product ${POLAR_PRODUCT_ID}: ${error.message}`);
  }
}

// 4. a real claim, through the same handler the docs site runs
if (values.order && values.email) {
  console.log(`\nClaim for order ${values.order} / ${values.email}`);
  if (!process.env.OGE_LICENSE_PRIVATE_KEY && pem) {
    process.env.OGE_LICENSE_PRIVATE_KEY = pem;
  }
  const { default: handler } = await import('../../api/license/claim.mjs');
  const res = {
    statusCode: 0,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader() {
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  await handler(
    { method: 'POST', body: { order: values.order, email: values.email } },
    res,
  );
  if (res.statusCode === 200) {
    ok(
      `key issued: ${res.body.seats} seat(s), licensee "${res.body.licensee}", expires ${res.body.expires}`,
    );
    note(res.body.key);
  } else {
    bad(`HTTP ${res.statusCode}: ${res.body?.error}`);
  }
}

console.log(
  failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`,
);
process.exitCode = failures === 0 ? 0 : 1;

# Selling OGE UI Pro on Polar — setup runbook

ADR 0004 picked a merchant of record and a self-service claim page for keys. Lemon Squeezy wound
down before our store was approved (it stopped accepting new stores in November 2026), so the store
moved to [Polar](https://polar.sh). The code side is done:

- `api/license/checkout.mjs` opens a Polar checkout for the chosen number of seats.
- `api/license/webhook.mjs` emails the key to the buyer through Resend the moment an order is paid.
- `api/license/claim.mjs` turns the same order into the same key on demand.
- `/license/claim` is the page buyers land on after paying, and use to get the key again.
- `PRO_STORE_OPEN` in `apps/dev-app/src/app/shared/pro-license.ts` switches the pricing buttons
  from "Get a quote" to "Buy OGE UI Pro".

This runbook is what is left to do in the Polar and Vercel dashboards, in order, with a check after
each step.

> **Product shape matters.** A key is dated from the order's `created_at` and its seat count is the
> order's `seats`. Sell OGE UI Pro as a **one-time purchase** with a **seat-based price** of $299 per
> seat that buyers buy again to renew. A subscription would leave renewing customers on their first
> key; a fixed price would make every order one seat.

## 1. Sandbox first

Polar's sandbox (`sandbox.polar.sh`) is a separate account with its own organization, products and
tokens, and no real money. Do steps 2–5 there first, then repeat them on polar.sh for production.

## 2. Organization and product

1. Sign up and create an organization **OGE UI** (support email `license@ogeui.com`, website
   `https://www.ogeui.com`, logo `apps/dev-app/public/favicon-192.png`).
2. Products → New product: **OGE UI Pro**.
   - Description: "Commercial license for the OGE UI Pro families — Pivot Grid, Gantt, Scheduler,
     Kanban, Charts, BPMN Editor and Spreadsheet — for Angular and React. One seat per developer.
     Includes 12 months of updates; every version released in that window stays licensed forever."
   - Pricing: **One-time purchase**, price type **Seats**, **$299 per seat** (one tier, no upper
     limit).
   - No benefits are needed: the key comes from our webhook, not from Polar.
3. Copy the product ID (a UUID) — this is `POLAR_PRODUCT_ID`.

## 3. Access token and webhook

1. Settings → Developers → New token, scopes **`orders:read`** and **`checkouts:write`**, no
   expiry. This is `POLAR_ACCESS_TOKEN` (`polar_oat_…`).
2. Settings → Webhooks → Add endpoint: `https://www.ogeui.com/api/license/webhook`, format **Raw**,
   event **`order.paid`**. Copy its secret (`whsec_…`) — this is `POLAR_WEBHOOK_SECRET`. For the
   sandbox, point a sandbox endpoint at a Preview deployment URL.

## 4. Check everything locally

```bash
POLAR_SERVER=sandbox POLAR_ACCESS_TOKEN=… POLAR_PRODUCT_ID=… \
  node tools/license/check-store.mjs
```

It verifies that the signing key matches the public key embedded in `@oge-ui/core`, that the token
can read orders, and that the product is a one-time purchase with a seat-based price. Then buy two
seats in the sandbox (test card `4242 4242 4242 4242`, any future date, any CVC) and run the same
command with `--order <order id> --email <buyer email>` — it calls the real claim handler and must
print a key with 2 seats.

## 5. Wire the docs site

1. In the Vercel project that serves www.ogeui.com, add `POLAR_ACCESS_TOKEN`, `POLAR_PRODUCT_ID`,
   `POLAR_WEBHOOK_SECRET`, `OGE_LICENSE_PRIVATE_KEY` (the full PEM from
   `~/.oge-license/private-key.pem`, newlines kept or written as `\n`), `RESEND_API_KEY` and
   optionally `LICENSE_EMAIL_FROM` (default `OGE UI <license@ogeui.com>`). Never commit any of
   them.
   - **Production:** the production token, product and webhook secret; no `POLAR_SERVER`.
   - **Preview (for testing):** the sandbox values plus `POLAR_SERVER=sandbox`.
   - Remove the old `LEMONSQUEEZY_*` variables.
2. Set `PRO_STORE_OPEN` to `true` in `apps/dev-app/src/app/shared/pro-license.ts`
   so the buttons go to `/api/license/checkout`, push, and wait for the deploy.
3. On a Preview deployment, click "Buy", pay with the test card: Polar must send you back to
   `/license/claim?checkout_id=…`, where your email shows the key, and the license email must
   arrive with the same key and the order ID. `/license/claim` with the order ID and a wrong email
   answers "No order with that ID and email."; a refunded order answers that only paid orders carry
   a license.

## 6. Go live

1. On polar.sh (production), complete the organization's account review and identity
   verification, and connect payouts (Polar pays out through Stripe Connect Express; Turkey is on
   Polar's payout list).
2. Repeat steps 2–3 on production, put the production values into Vercel (Production), re-run
   `check-store.mjs` without `POLAR_SERVER` (it prints `PRODUCTION`), buy one seat yourself, claim
   it, then refund it from the Orders page.

## 7. Day to day

- **New sale:** nothing to do; the buyer sees the key after paying and gets it by email. A buyer
  who lost it claims it again on `/license/claim` with the order ID from the email.
- **Webhook failures:** Polar retries a delivery that does not answer 2xx within 10 seconds, up to
  10 times; Resend's idempotency key (the order ID) keeps a retry from mailing twice. Polar
  disables an endpoint after 10 consecutive failed events — re-enable it from the Webhooks page.
- **Renewal:** the buyer buys again; the new order yields a key dated from the new purchase.
- **More seats:** a new order with the extra seats, or a manual key with the total
  (`node tools/license/issue.mjs --licensee … --seats …`).
- **Refunds:** refund in Polar; the claim page stops issuing keys for that order. Keys already
  issued keep verifying (they are offline), which is the accepted trade-off of ADR 0004.
- **Invoices, purchase orders, volume pricing:** arrive at `license@ogeui.com`; issue keys by hand
  with `issue.mjs` and record the `--id` you used.
- **Keys sold through Lemon Squeezy** (`ls-…` ids) stay valid; nothing about verification changed.

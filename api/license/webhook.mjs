/**
 * POST /api/license/webhook — Polar calls this for subscribed events; a paid
 * OGE UI Pro order (`order.paid`) gets its license key emailed to the buyer
 * through Resend. Vercel serverless function (Node runtime).
 *
 * The claim page (`claim.mjs`) stays the way to get a key again: both paths
 * share `_polar.mjs`, so the emailed key and a claimed key are the same.
 *
 * Environment (Vercel project settings, never in the repository):
 * - `POLAR_WEBHOOK_SECRET` — the endpoint's `whsec_…` secret from Polar;
 *   every request is checked against its Standard Webhooks signature.
 * - `POLAR_PRODUCT_ID` — only orders for that product carry a license.
 * - `OGE_LICENSE_PRIVATE_KEY` — the Ed25519 PKCS#8 PEM that signs keys.
 * - `RESEND_API_KEY` — sends the email; `ogeui.com` is a verified Resend domain.
 * - `LICENSE_EMAIL_FROM` — optional sender, default `OGE UI <license@ogeui.com>`.
 *
 * Polar retries a delivery that does not answer 2xx within 10 seconds, so
 * failures a retry can fix (signing, email) answer 500; events that will
 * never carry a license (other types, unpaid, other product) answer 202 and
 * are skipped. Resend's `Idempotency-Key` (the order id) keeps a retried or
 * redelivered order from mailing twice.
 */
import { licenseForOrder, signLicense, validWebhook } from './_polar.mjs';

const CLAIM_URL = 'https://www.ogeui.com/license/claim';
const SETUP_URL = 'https://www.ogeui.com/license';

function reply(res, status, body) {
  res.status(status).setHeader('Cache-Control', 'no-store').json(body);
}

/** The untouched request body — the signature is over these exact bytes. */
async function rawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** The license email, as HTML and plain text. */
export function licenseEmail({ key, info, orderId }) {
  const seats = `${info.seats} ${info.seats === 1 ? 'seat' : 'seats'}`;
  const setup = `import { ogeSetLicenseKey } from '@oge-ui/core';\n\nogeSetLicenseKey('${key}');`;
  const text = [
    `Thank you for buying OGE UI Pro.`,
    ``,
    `Your license key (${seats}, updates until ${info.expires}):`,
    ``,
    key,
    ``,
    `Register it once, before the first Pro component renders — in main.ts (Angular) or at the top of your React entry:`,
    ``,
    setup,
    ``,
    `The key is checked offline and is safe to ship in your bundle.`,
    `Lost it? Get it again at ${CLAIM_URL} with order ID ${orderId} and this email address.`,
    `Full terms: ${SETUP_URL}`,
    ``,
    `Using an AI coding assistant (Claude Code, Cursor, Copilot, Windsurf)?`,
    `Run the official MCP server: npx -y @oge-ui/mcp`,
    `Docs reference for LLMs: https://www.ogeui.com/llms.txt`,
    ``,
    `Questions, invoices, more seats: reply to this email.`,
    `— OGE UI`,
  ].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:Inter,Segoe UI,Roboto,Arial,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px">
<tr><td style="padding:28px 32px 8px">
<p style="margin:0;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#6366f1">OGE UI Pro</p>
<h1 style="margin:8px 0 0;font-size:22px;line-height:1.3">Your license key is ready</h1>
<p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#475569">Thank you for your purchase. This key covers <strong>${escapeHtml(seats)}</strong> and every OGE UI release published until <strong>${escapeHtml(info.expires)}</strong> — those versions stay licensed forever.</p>
</td></tr>
<tr><td style="padding:16px 32px">
<p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#475569">License key</p>
<div style="padding:12px 14px;border:1px solid #c7d2fe;border-radius:10px;background:#eef2ff;font-family:JetBrains Mono,Consolas,monospace;font-size:12px;line-height:1.5;word-break:break-all">${escapeHtml(key)}</div>
</td></tr>
<tr><td style="padding:4px 32px 8px">
<p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#475569">Register it once, before the first Pro component renders</p>
<pre style="margin:0;padding:12px 14px;border-radius:10px;background:#0f172a;color:#e2e8f0;font-family:JetBrains Mono,Consolas,monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-all">${escapeHtml(setup)}</pre>
<p style="margin:10px 0 0;font-size:13px;line-height:1.6;color:#475569">The key is checked offline and is safe to ship in your bundle.</p>
<p style="margin:8px 0 0;font-size:12px;line-height:1.5;color:#64748b">AI assistant tip: Run <code>npx -y &#64;oge-ui/mcp</code> in Cursor or Claude Code for accurate code generation.</p>
</td></tr>
<tr><td style="padding:16px 32px 28px">
<a href="${SETUP_URL}" style="display:inline-block;padding:10px 18px;border-radius:9px;background:#4f46e5;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none">Read the license guide</a>
<p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#64748b">Lost the key? Get it again at <a href="${CLAIM_URL}" style="color:#4f46e5">ogeui.com/license/claim</a> with order ID <code>${escapeHtml(orderId)}</code> and this email address. Questions, invoices or more seats — just reply.</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { text, html };
}

async function sendEmail({ to, key, info, orderId }) {
  const { text, html } = licenseEmail({ key, info, orderId });
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `oge-license-${orderId}`,
    },
    body: JSON.stringify({
      from: process.env.LICENSE_EMAIL_FROM || 'OGE UI <license@ogeui.com>',
      to: [to],
      reply_to: 'license@ogeui.com',
      subject: 'Your OGE UI Pro license key',
      text,
      html,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend ${response.status}: ${await response.text()}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, 405, { error: 'Use POST.' });
  }
  const { POLAR_WEBHOOK_SECRET, OGE_LICENSE_PRIVATE_KEY, RESEND_API_KEY } =
    process.env;
  if (!POLAR_WEBHOOK_SECRET || !OGE_LICENSE_PRIVATE_KEY || !RESEND_API_KEY) {
    return reply(res, 503, { error: 'License emails are not configured.' });
  }

  const body = await rawBody(req);
  if (!validWebhook(body, req.headers, POLAR_WEBHOOK_SECRET)) {
    return reply(res, 403, { error: 'Invalid signature.' });
  }

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return reply(res, 400, { error: 'Invalid JSON.' });
  }
  if (event?.type !== 'order.paid') {
    return reply(res, 202, { skipped: `event ${event?.type}` });
  }

  const order = event.data ?? {};
  const result = licenseForOrder(order);
  if (result.error) {
    return reply(res, 202, { skipped: result.error });
  }
  const to = order.customer?.email;
  if (!to) {
    return reply(res, 202, { skipped: 'The order has no customer email.' });
  }

  try {
    const key = signLicense(result.info);
    await sendEmail({ to, key, info: result.info, orderId: order.id });
    return reply(res, 200, { sent: true, seats: result.info.seats });
  } catch (error) {
    console.error('[license webhook]', error?.message ?? error);
    return reply(res, 500, {
      error: 'Could not issue or send the key; Polar will retry.',
    });
  }
}

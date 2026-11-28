// GET /api/admin/list-orders — admin-key gated.
// Query: limit (default 100, max 500), offset (default 0).
// Returns { ok, orders, total, kvEnabled, diag }. diag is exposed only on
// this admin-gated endpoint so the UI can show server-side env var state
// when KV is misconfigured.

const crypto = require('crypto');
const { enabled, listOrders, diagnose } = require('../_lib/orders');

function keyMatches(given) {
  const expected = process.env.ADMIN_EMAIL_KEY;
  if (!expected || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.ADMIN_EMAIL_KEY) {
    return res.status(503).json({ error: 'ADMIN_EMAIL_KEY is not configured on the server' });
  }
  if (!keyMatches(req.headers['x-admin-key'])) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const limit = Number(url.searchParams.get('limit')) || 100;
  const offset = Number(url.searchParams.get('offset')) || 0;

  const kvEnabled = enabled();
  const diag = diagnose();
  if (!kvEnabled) {
    return res.status(200).json({ ok: true, orders: [], total: 0, kvEnabled: false, diag });
  }

  try {
    const { orders, total, error } = await listOrders({ limit, offset });
    return res.status(200).json({ ok: true, orders, total, kvEnabled: true, diag, error });
  } catch (err) {
    console.error('list-orders failed:', err.message);
    return res.status(500).json({ error: 'Could not list orders', detail: err.message, diag });
  }
};

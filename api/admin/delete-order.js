// POST /api/admin/delete-order — admin-key gated.
// Body: { orderNumber }
// Only clears the KV record. Does NOT un-send any emails already sent.

const crypto = require('crypto');
const { readJson } = require('../_lib/email');
const { deleteOrder, enabled } = require('../_lib/orders');

function keyMatches(given) {
  const expected = process.env.ADMIN_EMAIL_KEY;
  if (!expected || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.ADMIN_EMAIL_KEY) {
    return res.status(503).json({ error: 'ADMIN_EMAIL_KEY is not configured on the server' });
  }
  if (!keyMatches(req.headers['x-admin-key'])) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }
  if (!enabled()) {
    return res.status(503).json({ error: 'Order storage is not configured' });
  }

  let body;
  try { body = await readJson(req); } catch { return res.status(400).json({ error: 'Invalid JSON body' }); }

  const orderNumber = body && body.orderNumber ? String(body.orderNumber).trim() : '';
  if (!orderNumber) return res.status(400).json({ error: 'orderNumber is required' });

  const out = await deleteOrder(orderNumber);
  if (!out.ok) return res.status(500).json({ error: out.reason || 'Delete failed' });
  return res.status(200).json({ ok: true, orderNumber });
};

// POST /api/admin/send-email — gated on the x-admin-key header.
// template: "tracking" | "followup" | "refund-approved"

const crypto = require('crypto');
const { readJson, sendEmail, isEmail } = require('../_lib/email');
const { tracking, followup, refundApproved, CARRIER_URL } = require('../_lib/templates');
const { updateOrder, deleteOrder } = require('../_lib/orders');

function keyMatches(given) {
  const expected = process.env.ADMIN_EMAIL_KEY;
  if (!expected || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const TEMPLATES = {
  tracking: {
    build: tracking,
    validate: (d) => {
      if (!d.trackingNumber || !String(d.trackingNumber).trim()) return 'A tracking number is required';
      if (d.carrier && !CARRIER_URL[d.carrier]) return `Unknown carrier: ${d.carrier}`;
      return null;
    },
  },
  followup: { build: followup, validate: () => null },
  'refund-approved': { build: refundApproved, validate: () => null },
};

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

  let body;
  try {
    body = await readJson(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  const tpl = TEMPLATES[body.template];
  if (!tpl) {
    return res.status(400).json({ error: `Unknown template. Use one of: ${Object.keys(TEMPLATES).join(', ')}` });
  }
  if (!isEmail(body.email)) {
    return res.status(400).json({ error: 'A valid customer email is required' });
  }
  const problem = tpl.validate(body);
  if (problem) return res.status(400).json({ error: problem });

  try {
    const { subject, html } = tpl.build(body);
    const sent = await sendEmail({ to: String(body.email).trim(), subject, html });

    // Terminal step: lost-in-transit → clear the record so storage doesn't
    // grow forever. Non-terminal templates get patched in place instead.
    let archived = false;
    const orderNumber = body.orderNumber ? String(body.orderNumber).trim() : '';
    if (orderNumber) {
      try {
        if (body.template === 'followup') {
          const out = await deleteOrder(orderNumber);
          archived = !!out.ok;
        } else if (body.template === 'tracking') {
          await updateOrder(orderNumber, {
            tracking: {
              carrier: CARRIER_URL[body.carrier] ? body.carrier : 'USPS',
              number: String(body.trackingNumber).trim(),
              sentAt: new Date().toISOString(),
              emailId: sent.id,
            },
          });
        }
      } catch (err) {
        console.error(`admin/send-email (${body.template}) post-send persist failed:`, err.message);
      }
    }

    return res.status(200).json({ ok: true, id: sent.id, subject, archived });
  } catch (err) {
    console.error(`admin/send-email (${body.template}) failed:`, err.message, err.detail || '');
    const status = err.code === 'NO_API_KEY' ? 503 : 502;
    return res.status(status).json({ error: 'Could not send the email', detail: err.message });
  }
};

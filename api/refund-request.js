// POST /api/refund-request — public. Emails the request to the store and sends
// the customer their own copy, so a submitted request always reaches a human.

const { BRAND } = require('./_lib/brand');
const { readJson, sendEmail, isEmail } = require('./_lib/email');
const { refundRequestReceived, refundRequestOwner } = require('./_lib/templates');

const clean = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  const data = {
    orderId: clean(body.orderId, 60),
    firstName: clean(body.firstName, 80),
    lastName: clean(body.lastName, 80),
    email: clean(body.email, 160),
    reason: clean(body.reason, 120),
  };

  if (!data.orderId) return res.status(400).json({ error: 'Order ID is required' });
  if (!data.firstName) return res.status(400).json({ error: 'First name is required' });
  if (!data.lastName) return res.status(400).json({ error: 'Last name is required' });
  if (!isEmail(data.email)) return res.status(400).json({ error: 'A valid email address is required' });

  try {
    // The store's copy must succeed — that is what makes this a real request.
    const owner = refundRequestOwner(data);
    const sent = await sendEmail({
      to: BRAND.supportEmail,
      subject: owner.subject,
      html: owner.html,
      replyTo: data.email,
    });

    // The customer's receipt is best-effort; the request is already recorded.
    let customerId = null;
    try {
      const copy = refundRequestReceived(data);
      const c = await sendEmail({ to: data.email, subject: copy.subject, html: copy.html });
      customerId = c.id;
    } catch (err) {
      console.error('refund-request customer copy failed:', err.message);
    }

    return res.status(200).json({ ok: true, id: sent.id, customerCopyId: customerId });
  } catch (err) {
    console.error('refund-request failed:', err.message, err.detail || '');
    const status = err.code === 'NO_API_KEY' ? 503 : 502;
    return res.status(status).json({ error: 'Could not submit your refund request', detail: err.message });
  }
};

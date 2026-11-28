// POST /api/refund-request — public. Fires ONE customer email approving the
// refund request. Honeypot: a non-empty "website" field returns 200 silently
// so scrapers don't retry.

const { readJson, sendEmail, isEmail } = require('./_lib/email');
const { refundOnSubmit } = require('./_lib/templates');

const clean = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body;
  try { body = await readJson(req); } catch { return res.status(400).json({ error: 'Invalid JSON body' }); }

  // Honeypot: real users leave this blank; bots fill every input. Return 200
  // so scrapers think it worked, log it for review, send nothing.
  if (clean(body.website, 500)) {
    console.warn('refund-request: honeypot triggered from', req.headers['x-forwarded-for'] || 'unknown');
    return res.status(200).json({ ok: true });
  }

  const data = {
    orderNumber: clean(body.orderNumber || body.orderId, 60),
    firstName: clean(body.firstName, 80),
    lastName: clean(body.lastName, 80),
    email: clean(body.email, 160),
    reason: clean(body.reason, 120),
  };

  if (!data.orderNumber) return res.status(400).json({ error: 'Order number is required' });
  if (!data.firstName) return res.status(400).json({ error: 'First name is required' });
  if (!data.lastName) return res.status(400).json({ error: 'Last name is required' });
  if (!isEmail(data.email)) return res.status(400).json({ error: 'A valid email address is required' });

  // One customer email. Best-effort: the on-page promise is "we received your
  // request," not "we delivered an email." Still return 200 on send failure so
  // the customer doesn't retry; log for investigation.
  try {
    const { subject, html } = refundOnSubmit(data);
    await sendEmail({ to: data.email, subject, html });
  } catch (err) {
    console.error('refund-request: customer email failed:', err.message, err.detail || '');
  }

  return res.status(200).json({ ok: true });
};

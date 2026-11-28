// POST /api/send-confirmation — public. Sends the order confirmation email.
// The confirmation is a nice-to-have: failures are reported but never block the
// customer, and the client retries on reload.

const { readJson, sendEmail, isEmail } = require('./_lib/email');
const { confirmation } = require('./_lib/templates');
const { saveOrder } = require('./_lib/orders');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let order;
  try {
    order = await readJson(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }

  if (!order || !isEmail(order.email)) {
    return res.status(400).json({ error: 'A valid customer email is required' });
  }
  if (!Array.isArray(order.lines) || order.lines.length === 0) {
    return res.status(400).json({ error: 'Order has no line items' });
  }

  try {
    const { subject, html } = confirmation(order);
    const sent = await sendEmail({ to: order.email.trim(), subject, html });

    // Persist the order so the admin Orders tab can see it. Not fatal if it
    // fails — the email already went, that's the main job.
    try {
      await saveOrder(order);
    } catch (err) {
      console.error('send-confirmation: saveOrder threw:', err.message);
    }

    return res.status(200).json({ ok: true, id: sent.id });
  } catch (err) {
    console.error('send-confirmation failed:', err.message, err.detail || '');
    const status = err.code === 'NO_API_KEY' ? 503 : 502;
    return res.status(status).json({ error: 'Could not send confirmation email', detail: err.message });
  }
};

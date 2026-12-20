// POST /api/checkout/pay — public. Charges the card via Authorize.net using
// the opaqueData token from Accept.js, then (on approval) saves the order and
// fires the confirmation email so the thank-you page doesn't have to.
//
// Server-side amount check prevents a client from submitting a tampered total.

const { readJson, sendEmail, isEmail } = require('../_lib/email');
const { confirmation } = require('../_lib/templates');
const { saveOrder } = require('../_lib/orders');
const { chargeOpaque } = require('../_lib/authorize');

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

// Pricing truth — must match the client's STORE in assets/app.js.
const PRICING = {
  unitPrice: 37.99,
  addonPrice: 5.00,
  expressShipping: 14.95,
  accessories: { 'v2-mini': 26.99, 'app-control': 55.99, 'supply-kit': 62.99, 'resell-access': 60.00, 'longer-battery': 73.99 },
  packs: { 1: 37.99, 2: 59.99, 3: 75.99, 5: 119.99, 10: 219.99 }, // bulk packs: units → pack price
  codes: { WELCOME5: 5 },
};

function expectedTotal(order) {
  const subtotal = round2((order.lines || []).reduce((n, l) => {
    const qty = Number(l.qty) || 0;
    if (l.acc) {
      const accPrice = PRICING.accessories[l.acc];
      if (!accPrice) throw new Error(`Unknown accessory: ${l.acc}`);
      return n + qty * accPrice;
    }
    if (!l.pack) return n + qty * PRICING.unitPrice;
    const price = PRICING.packs[l.pack];
    if (!price) throw new Error(`Unknown pack size: ${l.pack}`);
    return n + qty * price;
  }, 0));
  const addons = (order.addons || []).length * PRICING.addonPrice;
  const shipping = order.ship?.id === 'express' ? PRICING.expressShipping : 0;
  const discount = PRICING.codes[order.totals?.code] || 0;
  return round2(subtotal + addons + shipping - discount);
}

function billToFromOrder(order, fallback = {}) {
  const b = order.billTo || {};
  return {
    firstName: (b.firstName || order.first || '').slice(0, 50),
    lastName: (b.lastName || order.last || '').slice(0, 50),
    address: (b.address || fallback.address || '').slice(0, 60),
    city: (b.city || fallback.city || '').slice(0, 40),
    state: (b.state || fallback.state || '').slice(0, 40),
    zip: (b.zip || fallback.zip || '').slice(0, 20),
    country: 'US',
    phoneNumber: (order.phone || '').slice(0, 25),
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body;
  try { body = await readJson(req); } catch { return res.status(400).json({ error: 'Invalid JSON body' }); }

  const { opaqueData, order, billing } = body || {};
  if (!order || !isEmail(order.email)) return res.status(400).json({ error: 'A valid email is required' });
  if (!Array.isArray(order.lines) || !order.lines.length) return res.status(400).json({ error: 'Cart is empty' });
  if (!opaqueData) return res.status(400).json({ error: 'Payment token is missing' });

  // Amount sanity check: the client's total must match what the server computes.
  let expected;
  try { expected = expectedTotal(order); } catch (err) { return res.status(400).json({ error: err.message }); }
  const claimed = Number(order.totals?.total || 0);
  if (Math.abs(expected - claimed) > 0.01) {
    console.warn(`checkout/pay: amount mismatch — claimed ${claimed}, expected ${expected}`);
    return res.status(400).json({ error: `Order total mismatch (expected $${expected.toFixed(2)})` });
  }

  // Charge it.
  let charge;
  try {
    charge = await chargeOpaque({
      opaqueData,
      order: {
        amount: expected,
        invoiceNumber: order.number,
        description: `${order.productTitle || 'PawGlow'} order ${order.number}`,
        email: order.email,
        billTo: billToFromOrder(order, billing || {}),
      },
    });
  } catch (err) {
    console.error('checkout/pay: Authorize.net request failed:', err.message);
    const status = err.code === 'NO_CREDENTIALS' ? 503 : 502;
    return res.status(status).json({ error: err.message });
  }

  if (!charge.ok) {
    return res.status(402).json({ error: charge.error, errors: charge.errors });
  }

  // Approved. Stamp the order with the transaction info so the receipt + KV
  // record reflect what actually happened.
  const chargedOrder = {
    ...order,
    payment: `Credit card ${charge.accountType || ''} ${charge.accountNumber || ''}`.trim(),
    transaction: {
      provider: 'authorize.net',
      transactionId: charge.transactionId,
      authCode: charge.authCode,
      accountNumber: charge.accountNumber,
      accountType: charge.accountType,
      chargedAt: new Date().toISOString(),
    },
  };

  // Email + KV are both best-effort: if either fails, the customer has already
  // paid and we don't want to roll that back. Log, keep going.
  let emailId = null;
  try {
    const { subject, html } = confirmation(chargedOrder);
    const sent = await sendEmail({ to: chargedOrder.email.trim(), subject, html });
    emailId = sent.id;
  } catch (err) {
    console.error('checkout/pay: confirmation email failed:', err.message, err.detail || '');
  }

  try { await saveOrder(chargedOrder); } catch (err) {
    console.error('checkout/pay: saveOrder threw:', err.message);
  }

  return res.status(200).json({
    ok: true,
    transactionId: charge.transactionId,
    authCode: charge.authCode,
    accountNumber: charge.accountNumber,
    accountType: charge.accountType,
    emailId,
    order: chargedOrder,
  });
};

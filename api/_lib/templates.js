// Email templates. Each returns { subject, html }.

const { BRAND, COLORS, FONT, siteUrl, money, escapeHtml } = require('./brand');
const { shell, card, h1, h2, p, tag, button, rows, notice } = require('./email');

const CARRIER_URL = {
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  DHL: (n) => `https://www.dhl.com/en/express/tracking.html?AWB=${encodeURIComponent(n)}`,
};
const trackingUrl = (carrier, number) => (CARRIER_URL[carrier] || CARRIER_URL.USPS)(number);

const greet = (first) => (first ? `Hi ${escapeHtml(first)},` : 'Hi there,');
const emailImg = (img) => `${siteUrl()}/img/email/${String(img).split('/').pop()}.png`;

/* ------------------------------------------------------------------ A. Confirmation */
function confirmation(order) {
  const t = order.totals || {};
  const num = order.number ? String(order.number) : '';
  const subject = num ? `Order ${num} confirmed` : `Your ${BRAND.name} order is confirmed`;

  const items = (order.lines || []).map((l) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px">
      <tr>
        <td width="72" valign="top" style="padding-right:14px">
          <img src="${emailImg(l.img)}" alt="${escapeHtml(l.name)} ${escapeHtml(BRAND.name)} projector" width="72" height="72" style="display:block;width:72px;height:72px;border:1px solid ${COLORS.line};border-radius:8px;background:${COLORS.bg}">
        </td>
        <td valign="top" style="font-family:${FONT};font-size:15px;line-height:1.5">
          <strong style="color:${COLORS.ink}">${escapeHtml(order.productTitle || 'PawGlow 3D Dog Projector')}</strong><br>
          <span style="color:${COLORS.muted};font-size:14px">${escapeHtml(l.name)} &middot; Qty ${Number(l.qty) || 1}</span>
        </td>
        <td valign="top" align="right" style="font-family:${FONT};font-size:15px;font-weight:600;color:${COLORS.ink}">${money(l.price)}</td>
      </tr>
    </table>`).join('');

  const addonRows = (order.addons || []).map((a) => [a.name, money(a.price)]);
  const shipCell = Number(t.ship) > 0
    ? money(t.ship)
    : `<span style="color:${COLORS.ok}">Free</span>`;

  const breakdown = rows([
    ['Subtotal', money(t.subtotal)],
    ['Shipping', shipCell],
    ...addonRows,
    t.codeOff ? [`Discount${t.code ? ` · ${t.code}` : ''}`, `&minus;${money(t.codeOff)}`] : null,
    Number(t.tax) ? ['Tax', money(t.tax)] : null,
  ]);

  const total = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:4px;border-top:2px solid ${COLORS.ink};font-family:${FONT}">
      <tr>
        <td style="padding:12px 0;font-size:17px;font-weight:700;color:${COLORS.ink}">Total</td>
        <td align="right" style="padding:12px 0;font-size:19px;font-weight:700;color:${COLORS.ink}">${money(t.total)}</td>
      </tr>
    </table>`;

  const address = Array.isArray(order.address) && order.address.length
    ? `${h2('Shipping address')}${p(order.address.map(escapeHtml).join('<br>'), `color:${COLORS.muted}`)}`
    : '';

  const shipMethod = order.ship?.name
    ? `${h2('Shipping method')}${p(escapeHtml(order.ship.name) + (order.ship.carrier && !String(order.ship.name).includes(order.ship.carrier) ? ` (${escapeHtml(order.ship.carrier)})` : ''), `color:${COLORS.muted}`)}`
    : '';

  const body = [
    card(`
      ${num ? tag(`Order confirmation · ${num}`) : tag('Order confirmation')}
      ${h1('Thanks for your order!')}
      ${p(`${greet(order.first)} we've got your order and we're getting it ready.`)}
      ${p(`We'll email you tracking once your order ships.`, `margin-bottom:0;color:${COLORS.muted}`)}
    `),
    card(`${h2('Your order')}${items}${breakdown}${total}`),
    (address || shipMethod) ? card(`${address}${shipMethod}`) : '',
  ].join('');

  return { subject, html: shell({ preview: `Thanks for your order${num ? ` — ${num}` : ''}. We'll email tracking once it ships.`, body }) };
}

/* ------------------------------------------------------------------ B. Tracking */
function tracking(d) {
  const num = d.orderNumber ? String(d.orderNumber).trim() : '';
  const carrier = CARRIER_URL[d.carrier] ? d.carrier : 'USPS';
  const url = trackingUrl(carrier, d.trackingNumber);
  const subject = num ? `Your ${BRAND.name} order ${num} has shipped` : `Your ${BRAND.name} order has shipped`;

  const info = [
    d.estimatedDelivery ? ['Estimated delivery', escapeHtml(d.estimatedDelivery)] : null,
    d.shippingAddress ? ['Shipping to', escapeHtml(d.shippingAddress).replace(/\n/g, '<br>')] : null,
  ].filter(Boolean);

  const body = [
    card(`
      ${num ? tag(`Order ${num}`) : tag('Shipping update')}
      ${h1('Your order is on the way!')}
      ${p(`${greet(d.firstName)} your order has left our warehouse and is with the carrier.`)}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.bg};border:1px solid ${COLORS.line};border-radius:10px;margin:4px 0 18px">
        <tr><td align="center" style="padding:20px;font-family:${FONT}">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${COLORS.muted}">${escapeHtml(carrier)} tracking number</p>
          <p style="margin:0;font-size:20px;font-weight:700;letter-spacing:.02em;color:${COLORS.ink};word-break:break-all">${escapeHtml(d.trackingNumber)}</p>
        </td></tr>
      </table>
      <div style="text-align:center">${button('Track Your Package', url)}</div>
      ${p(`Tracking can take a few hours to show its first scan after the label is created.`, `margin-bottom:0;color:${COLORS.muted};font-size:14px`)}
    `),
    info.length ? card(rows(info)) : '',
  ].join('');

  return { subject, html: shell({ preview: `${carrier} ${d.trackingNumber} — track your ${BRAND.name} order.`, body }) };
}

/* ------------------------------------------------------------------ C. Follow-up (fixed) */
function followup(d) {
  const num = d.orderNumber ? String(d.orderNumber).trim() : '';
  const subject = `[${BRAND.upper}] Important Update Regarding Your ${BRAND.name} Order`;

  const body = card(`
    ${num ? tag(`Regarding Order ${num}`) : ''}
    ${h1('An update on your order')}
    ${p(`${greet(d.firstName)}`)}
    ${p(`We regret to inform you that your order appears to have been lost during transit. Unfortunately, the shipping carrier has not provided us with a reason for the loss. While we sincerely apologize for this inconvenience, shipping-related incidents are outside of our direct control and depend on the carrier's handling and delivery processes.`)}
    ${p(`Please rest assured that you are eligible for a full refund. To proceed, please submit a refund request through the button below:`)}
    <div style="text-align:center">${button('Submit Refund Request', `${siteUrl()}/refund-request`)}</div>
    ${p(`Additionally, as compensation for the inconvenience, we have issued you a $${BRAND.storeCredit} store credit. Your store credit coupon can be applied once your refund request has been successfully submitted.`)}
    ${p(`Once again, we sincerely apologize for this experience and appreciate your understanding. We hope to have the opportunity to serve you again in the future.`)}
    ${p(`Regards,<br>${BRAND.upper} LLC`, 'margin-bottom:0')}
  `);

  return { subject, html: shell({ preview: `An important update about your ${BRAND.name} order — refund available.`, body }) };
}

/* ------------------------------------------------------------------ D. Refund approved */
function refundApproved(d) {
  const num = d.orderNumber ? String(d.orderNumber).trim() : '';
  const subject = num ? `Your refund for order ${num} has been approved` : `Your ${BRAND.name} refund has been approved`;

  const body = card(`
    ${num ? tag(`Regarding Order ${num}`) : tag('Refund update')}
    ${h1('Your refund is approved')}
    ${p(`${greet(d.firstName)} good news — your refund request has been reviewed and approved.`)}
    ${p(`We have initiated the refund to your original payment method. It is on its way to you.`)}
    ${notice(`<strong style="color:${COLORS.ink}">Please note:</strong> your bank or payment provider may take up to ${BRAND.refundBankDays} days to show the refund on your statement. That timing is set by them, not by us, so if it hasn't appeared yet it is still being processed on their side.`)}
    ${p(`You don't need to do anything else. If the refund hasn't reached you after ${BRAND.refundBankDays} days, reply to this email and we'll chase it up with you.`)}
    ${p(`Thank you for your patience, and we're sorry for the trouble.`)}
    ${p(`Regards,<br>${BRAND.upper} LLC`, 'margin-bottom:0')}
  `);

  return { subject, html: shell({ preview: `Your refund has been approved and is on its way back to your original payment method.`, body }) };
}

/* ------------------------------------------------------------------ Refund request: customer copy */
function refundRequestReceived(d) {
  const num = d.orderId ? String(d.orderId).trim() : '';
  const subject = num ? `We've received your refund request for ${num}` : `We've received your refund request`;

  const body = card(`
    ${num ? tag(`Regarding Order ${num}`) : tag('Refund request')}
    ${h1('Refund request received')}
    ${p(`${greet(d.firstName)} thanks for sending this over. Your refund request has been submitted and our team will review it shortly.`)}
    ${rows([
      num ? ['Order ID', escapeHtml(num)] : null,
      [d.lastName ? 'Name' : 'First name', escapeHtml([d.firstName, d.lastName].filter(Boolean).join(' '))],
      ['Email', escapeHtml(d.email)],
      d.reason ? ['Reason', escapeHtml(d.reason)] : null,
    ])}
    ${p(`We'll email you again as soon as it's been reviewed. If you need to add anything, just reply to this message.`, `margin:16px 0 0;color:${COLORS.muted};font-size:14px`)}
  `);

  return { subject, html: shell({ preview: `Your refund request is in — our team will review it shortly.`, body }) };
}

/* ------------------------------------------------------------------ Refund request: owner copy */
function refundRequestOwner(d) {
  const num = d.orderId ? String(d.orderId).trim() : '(none given)';
  const body = card(`
    ${tag('New refund request')}
    ${h1('Refund request')}
    ${rows([
      ['Order ID', escapeHtml(num)],
      ['Name', escapeHtml([d.firstName, d.lastName].filter(Boolean).join(' ')) || '—'],
      ['Email', `<a href="mailto:${escapeHtml(d.email)}" style="color:${COLORS.ink}">${escapeHtml(d.email)}</a>`],
      ['Reason', escapeHtml(d.reason || 'Not given')],
      ['Submitted', new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })],
    ])}
  `);
  return { subject: `Refund request — ${num}`, html: shell({ preview: `New refund request from ${d.email}`, body }) };
}

module.exports = { confirmation, tracking, followup, refundApproved, refundRequestReceived, refundRequestOwner, trackingUrl, CARRIER_URL };

// Shared email chrome + Resend delivery. Table-based, inline styles, no external
// images in the header/footer (Unicode glyphs only) so Outlook and Apple Mail
// render the same thing.

const { BRAND, COLORS, FONT, FONT_DISPLAY, siteUrl, fromAddress, escapeHtml } = require('./brand');

/** Hidden preview line shown in the inbox list under the subject. */
function preheader(text) {
  return `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${COLORS.bg};opacity:0">${escapeHtml(text)}</div>`;
}

function header() {
  return `
  <tr>
    <td align="center" style="padding:28px 24px 20px">
      <a href="${siteUrl()}" style="text-decoration:none;font-family:${FONT_DISPLAY};font-size:30px;line-height:1;letter-spacing:.02em;text-transform:uppercase">
        <span style="color:${COLORS.accent};font-weight:700">&#10022;</span>
        <span style="color:${COLORS.ink};font-weight:700">&nbsp;${BRAND.wordmark[0]}</span>
        <span style="color:${COLORS.muted};font-weight:400">&nbsp;${BRAND.wordmark[1]}</span>
      </a>
    </td>
  </tr>`;
}

function footer() {
  return `
  <tr>
    <td style="padding:0 0 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.footer};border-radius:12px">
        <tr>
          <td style="padding:26px 28px;font-family:${FONT};color:${COLORS.footerText};font-size:14px;line-height:1.6">
            <p style="margin:0 0 4px;color:#ffffff;font-size:15px;font-weight:700">Need a hand?</p>
            <p style="margin:0 0 16px">${escapeHtml(BRAND.supportHours)} &mdash; text us for the fastest reply.</p>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="background:${COLORS.accent};border-radius:8px">
                  <a href="sms:${BRAND.supportPhoneRaw}" style="display:inline-block;padding:12px 22px;font-family:${FONT};font-size:14px;font-weight:700;color:${COLORS.ink};text-decoration:none">Text us &nbsp;${escapeHtml(BRAND.supportPhone)}</a>
                </td>
              </tr>
            </table>
            <p style="margin:16px 0 0">Or email <a href="mailto:${BRAND.supportEmail}" style="color:#ffffff">${BRAND.supportEmail}</a></p>
          </td>
        </tr>
      </table>
      <p style="margin:18px 0 0;text-align:center;font-family:${FONT};font-size:12px;color:${COLORS.muted}">
        &copy; ${new Date().getFullYear()} ${escapeHtml(BRAND.name)}. All rights reserved.
      </p>
    </td>
  </tr>`;
}

/** Wraps body content in the shared chrome. */
function shell({ preview, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>${escapeHtml(BRAND.name)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.bg};-webkit-font-smoothing:antialiased">
${preheader(preview || '')}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.bg}">
  <tr>
    <td align="center" style="padding:0 12px">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
        ${header()}
        ${body}
        ${footer()}
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** White card the body sections sit on. */
const card = (inner, pad = '28px') => `
  <tr>
    <td style="padding:0 0 18px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.card};border:1px solid ${COLORS.line};border-radius:12px">
        <tr><td style="padding:${pad};font-family:${FONT};color:${COLORS.ink2};font-size:15px;line-height:1.6">${inner}</td></tr>
      </table>
    </td>
  </tr>`;

const h1 = (text) => `<h1 style="margin:0 0 10px;font-family:${FONT_DISPLAY};font-size:32px;line-height:1.1;font-weight:700;text-transform:uppercase;color:${COLORS.ink}">${escapeHtml(text)}</h1>`;
const h2 = (text) => `<h2 style="margin:0 0 12px;font-family:${FONT};font-size:17px;font-weight:700;color:${COLORS.ink}">${escapeHtml(text)}</h2>`;
const p = (html, extra = '') => `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:1.65;color:${COLORS.ink2};${extra}">${html}</p>`;
const tag = (text) => `<p style="margin:0 0 16px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${COLORS.accentInk}">${escapeHtml(text)}</p>`;

/** Bulletproof-ish centred button. */
const button = (label, href) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px">
    <tr>
      <td align="center" style="background:${COLORS.accent};border-radius:8px">
        <a href="${href}" style="display:inline-block;padding:16px 34px;font-family:${FONT};font-size:15px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:${COLORS.ink};text-decoration:none">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;

/** Label/value rows separated by hairlines. */
const rows = (items) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:${FONT};font-size:14px">
    ${items.filter(Boolean).map(([label, value], i) => `
    <tr>
      <td style="padding:10px 0;${i ? `border-top:1px solid ${COLORS.line};` : ''}color:${COLORS.muted}">${escapeHtml(label)}</td>
      <td align="right" style="padding:10px 0;${i ? `border-top:1px solid ${COLORS.line};` : ''}color:${COLORS.ink};font-weight:600">${value}</td>
    </tr>`).join('')}
  </table>`;

const notice = (inner, bg = COLORS.tint, borderColor = COLORS.accent) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${bg};border-left:3px solid ${borderColor};border-radius:6px;margin:0 0 16px">
    <tr><td style="padding:14px 16px;font-family:${FONT};font-size:14px;line-height:1.6;color:${COLORS.ink2}">${inner}</td></tr>
  </table>`;

/** POST to the Resend REST API. No SDK, so the static site needs no build step. */
async function sendEmail({ to, subject, html, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    const err = new Error('RESEND_API_KEY is not set');
    err.code = 'NO_API_KEY';
    throw err;
  }
  const payload = { from: fromAddress(), to: Array.isArray(to) ? to : [to], subject, html };
  if (replyTo) payload.reply_to = replyTo;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Resend responded ${res.status}`);
    err.status = res.status;
    err.detail = data;
    throw err;
  }
  return data; // { id }
}

/** Shared request helpers. */
function readJson(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON body')); } });
    req.on('error', reject);
  });
}

const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

module.exports = { shell, card, h1, h2, p, tag, button, rows, notice, sendEmail, readJson, isEmail };

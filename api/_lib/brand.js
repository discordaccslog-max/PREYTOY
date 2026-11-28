// Brand constants for the email flow. Colours and fonts mirror assets/styles.css.
// Files in /api starting with "_" are not routed as serverless functions.

const BRAND = {
  key: 'pawglow',
  name: 'PawGlow Toys',
  legal: 'PAWGLOW TOYS LLC',
  upper: 'PAWGLOW',
  wordmark: ['PAWGLOW', 'TOYS'],
  domain: 'pawglowtoys.com',
  supportEmail: 'hello@pawglowtoys.com',
  // Reserved 555-01xx range: swap for the real support line before going live.
  supportPhone: '+1 (555) 014-7732',
  supportPhoneRaw: '+15550147732',
  supportHours: 'Monday to Friday, replies within 1 business day',
  returnsDays: 30,
  refundBankDays: 14,
  storeCredit: 50,
};

const COLORS = {
  ink: '#141414',
  ink2: '#2b2b2b',
  muted: '#5d5f63',
  line: '#e7e3dc',
  bg: '#f7f5f1',
  tint: '#fff5ec',
  card: '#ffffff',
  accent: '#ff7a1a',
  accentInk: '#b14a00',
  ok: '#157a3d',
  okBg: '#e8f5ec',
  sale: '#c8261b',
  footer: '#141414',
  footerText: '#c9c9c9',
};

const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_DISPLAY = "'Barlow Condensed', 'Arial Narrow', Helvetica, Arial, sans-serif";

const siteUrl = () => (
  process.env.NEXT_PUBLIC_SITE_URL
  || process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  || 'https://preytoy.vercel.app'
).replace(/\/$/, '');

const fromAddress = () => process.env.PAWGLOW_FROM_EMAIL || `${BRAND.name} <orders@${BRAND.domain}>`;

const money = (n) => `$${(Math.round((Number(n) + Number.EPSILON) * 100) / 100).toFixed(2)}`;

const escapeHtml = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

module.exports = { BRAND, COLORS, FONT, FONT_DISPLAY, siteUrl, fromAddress, money, escapeHtml };

// Brand constants for the email flow. Colours and fonts mirror assets/styles.css.
// Files in /api starting with "_" are not routed as serverless functions.

const BRAND = {
  key: 'pawglow',
  name: 'PawGlow Toys',
  legal: 'PAWGLOW TOYS LLC',
  upper: 'PAWGLOW',
  wordmark: ['PAWGLOW', 'TOYS'],
  domain: 'pawglowtoys.com',
  supportEmail: 'orders@pawglowtoys.com',
  supportPhone: '(954) 289-1648',
  supportPhoneRaw: '+19542891648',
  supportHours: 'Available via text only, 24/7',
  returnsDays: 30,
  refundBankDays: 14,
  storeCredit: 50,
};

// Exact strings mirrored on refund-request.html. Keep them identical: the
// submitted screen and the email must read the same wording verbatim.
const REFUND_COPY = {
  note: "Your refund may take up to 14 days to appear on your original payment method, depending on your bank or payment processor. Please understand that we have no control over these processing times, as they depend entirely on your bank or payment provider and how quickly they process the refund — we thank you for your understanding.",
  credit: "Your $50 store credit will be emailed to the email on file after your refund has finished finalizing to your original payment method.",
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
  || `https://www.${BRAND.domain}`
).replace(/\/$/, '');

const fromAddress = () => process.env.PAWGLOW_FROM_EMAIL || `${BRAND.name} <orders@${BRAND.domain}>`;

const money = (n) => `$${(Math.round((Number(n) + Number.EPSILON) * 100) / 100).toFixed(2)}`;

const escapeHtml = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

module.exports = { BRAND, COLORS, FONT, FONT_DISPLAY, REFUND_COPY, siteUrl, fromAddress, money, escapeHtml };

/* PawGlow Toys demo store — shared config, cart, delivery dates, header/footer, cart drawer. */

const STORE = {
  name: 'PawGlow Toys',
  wordmark: ['PawGlow', 'Toys'], // [brand, suffix] as shown in the logo
  email: 'orders@pawglowtoys.com',
  currency: 'USD',
  rating: 4.7,
  ratingWord: 'Excellent',
  reviewCount: 2148,
  ratingBreakdown: [1718, 301, 86, 21, 22], // 5★ → 1★, sums to reviewCount, averages 4.7
  returnsDays: 30,
  supportReplyDays: 1,
  product: {
    id: 'preytoy-3d-dog-projector',
    title: 'PawGlow 3D Dog Projector',
    short: 'PawGlow',
    tagline: 'A squirrel hunt for your dog',
    price: 3.99,
    compareAt: 64.99,
    colors: [
      { id: 'orange', name: 'Orange', hex: '#F07A1F', img: 'img/dog-orange' },
      { id: 'red', name: 'Red', hex: '#D7332B', img: 'img/dog-red' },
      { id: 'blue', name: 'Blue', hex: '#2F8EE0', img: 'img/dog-blue' },
    ],
  },
  addons: [
    { id: 'protection', name: 'Shipping Protection', desc: 'Cover for your order if it is lost, stolen or damaged in transit', price: 5 },
    { id: 'warranty', name: '1-Year Warranty', desc: 'Extends fault cover from 30 days to a full year', price: 5 },
  ],
  discountCodes: { WELCOME5: 5 },
  shipping: {
    cutoffHour: 14, // 2 PM in the shopper's own timezone
    processingDays: 1,
    standard: { id: 'standard', name: 'Standard USPS Shipping', carrier: 'USPS', price: 0, min: 3, max: 4, logo: 'img/carriers/usps.webp' },
    express: { id: 'express', name: 'Express FedEx Shipping', carrier: 'FedEx', price: 12.99, min: 1, max: 3, logo: 'img/carriers/fedex.webp', badge: 'FASTEST' },
  },
  sale: { name: 'Black Friday', end: new Date(2026, 10, 30, 23, 59, 59) },
};

/* ---------- reviews (carousel, featured quotes) ---------- */
const REVIEWS = [
  { name: 'Megan R.', rating: 5, date: '2026-11-21', color: 'orange', featured: true, title: 'Rainy day saver', text: "My lab refuses to go out when it's pouring, so this has been a lifesaver. He stalks the little squirrels like it's his actual job lol" },
  { name: 'Daniel K.', rating: 5, date: '2026-11-18', color: 'orange', cartQuote: true, photo: 'img/dog-review-4', title: 'Better than another squeaky toy', text: 'We have a whole basket of toys he ignores. This one he actually cares about. Watching him tilt his head at the floor is the best part of my evening.' },
  { name: 'Priya S.', rating: 4, date: '2026-11-15', color: 'red', title: 'Great, just needs a dark room', text: 'Works really well once the lights are low. In a bright room the squirrels are hard to see, so we use it after dinner. Our beagle is obsessed.' },
  { name: 'jess m.', rating: 5, date: '2026-11-09', color: 'red', photo: 'img/dog-review-2', title: 'both my dogs go nuts', text: 'bought it for the puppy but my 9 yr old collie joins in every single time i switch it on. did not expect that at all' },
  { name: 'Tom W.', rating: 5, date: '2026-11-03', color: 'blue', photo: 'img/dog-review-3', title: 'Takes the edge off my husky', text: "Ten minutes of this and she's calmer than after a walk. Not a replacement for exercise obviously, but on my late shifts it's been great." },
  { name: 'Carla D.', rating: 3, date: '2026-10-28', color: 'red', title: 'Cute, delivery ran a day late', text: 'The projector is great and my dog loves it. It arrived one day after the estimate, but the tracking was accurate the whole way. Would still buy again.' },
  { name: 'Ashley P.', rating: 5, date: '2026-10-22', color: 'orange', checkoutQuote: true, title: 'Bought one for my sister too', text: "Ordered an orange one for us and a blue one for my sister's corgi. Both dogs love it! The colors look even better when they're glowing." },
  { name: 'Marcus L.', rating: 4, date: '2026-10-16', color: 'blue', title: 'Solid, wish the cable was longer', text: 'Does exactly what it says. My only wish is a longer power cable so I could put it in the middle of the room instead of by the wall.' },
  { name: 'Hannah B.', rating: 5, date: '2026-10-09', color: 'blue', photo: 'img/dog-review-1', title: "My Jack Russell's favorite thing", text: 'He hears me pick it up and sprints to the living room. 10/10, no notes.' },
];

/* ---------- money ---------- */
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n) => '$' + round2(n).toFixed(2);

/* ---------- delivery dates (business days, skips weekends + US carrier holidays) ---------- */
const Delivery = (() => {
  const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const cache = {};
  function holidays(y) {
    if (cache[y]) return cache[y];
    const nth = (m, dow, n) => { const f = new Date(y, m, 1); return new Date(y, m, 1 + ((dow - f.getDay() + 7) % 7) + 7 * (n - 1)); };
    const last = (m, dow) => { const l = new Date(y, m + 1, 0); return new Date(y, m, l.getDate() - ((l.getDay() - dow + 7) % 7)); };
    cache[y] = new Set([new Date(y, 0, 1), last(4, 1), new Date(y, 6, 4), nth(8, 1, 1), nth(10, 4, 4), new Date(y, 11, 25)].map(key));
    return cache[y];
  }
  const isBiz = (d) => d.getDay() !== 0 && d.getDay() !== 6 && !holidays(d.getFullYear()).has(key(d));
  function addBiz(d, n) { const r = new Date(d); while (n > 0) { r.setDate(r.getDate() + 1); if (isBiz(r)) n--; } return r; }

  function estimate(now = new Date()) {
    const s = STORE.shipping;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const afterCutoff = now.getHours() >= s.cutoffHour;
    const start = (!isBiz(today) || afterCutoff) ? addBiz(today, 1) : today;
    const ready = addBiz(start, s.processingDays);
    return {
      ordered: today,
      afterCutoff,
      ready,
      standard: [addBiz(start, s.standard.min), addBiz(start, s.standard.max)],
      express: [addBiz(start, s.express.min), addBiz(start, s.express.max)],
    };
  }
  const fmt = (d, opts = { month: 'short', day: 'numeric' }) => d.toLocaleDateString('en-US', opts);
  const fmtLong = (d) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' });
  const range = (a, b, f = fmt) => (key(a) === key(b) ? f(a) : `${f(a)} – ${f(b)}`);
  const s = STORE.shipping;
  const p = s.processingDays;
  const windowText = (m) => (m.min === m.max ? `${m.min} business days` : `${m.min}–${m.max} business days`);
  return { estimate, isBiz, fmt, fmtLong, range, windowText };
})();

/* ---------- sale window (Black Friday, then a rolling weekend sale) ---------- */
function saleWindow(now = new Date()) {
  if (now < STORE.sale.end) return { label: STORE.sale.name, name: `${STORE.sale.name} Sale`, end: STORE.sale.end };
  const end = new Date(now); end.setDate(end.getDate() + ((7 - end.getDay()) % 7)); end.setHours(23, 59, 59, 0);
  return { label: 'Weekend', name: 'Weekend Sale', end };
}
const salePct = () => Math.round((1 - STORE.product.price / STORE.product.compareAt) * 100);
const pad2 = (n) => String(n).padStart(2, '0');
function renderCountdown(ids, now = new Date()) {
  const w = saleWindow(now);
  const ms = Math.max(0, w.end - now);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set(ids.name, w.name);
  set(ids.ends, `Ends ${Delivery.fmtLong(w.end)}`);
  set(ids.d, pad2(Math.floor(ms / 864e5)));
  set(ids.h, pad2(Math.floor(ms / 36e5) % 24));
  set(ids.m, pad2(Math.floor(ms / 6e4) % 60));
  set(ids.s, pad2(Math.floor(ms / 1e3) % 60));
}

const cutoffLabel = () => { const h = STORE.shipping.cutoffHour; return `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`; };

/* ---------- storage (never required for the page to render) ---------- */
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ---------- cart ---------- */
const Cart = (() => {
  let state = store.get('pt-cart', { lines: [], addons: [] });
  const listeners = [];
  const save = () => { store.set('pt-cart', state); listeners.forEach((fn) => fn(state)); };
  const color = (id) => STORE.product.colors.find((c) => c.id === id) || STORE.product.colors[0];

  function totals() {
    const qty = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = round2(qty * STORE.product.price);
    const compare = round2(qty * STORE.product.compareAt);
    const addons = STORE.addons.filter((a) => state.addons.includes(a.id));
    const addonTotal = addons.reduce((n, a) => n + a.price, 0);
    return { qty, subtotal, compare, addons, addonTotal };
  }
  return {
    get state() { return state; },
    color,
    totals,
    onChange(fn) { listeners.push(fn); },
    add(colorId, qty = 1) {
      const line = state.lines.find((l) => l.color === colorId);
      if (line) line.qty += qty; else state.lines.push({ color: colorId, qty });
      save();
    },
    setQty(colorId, qty) {
      state.lines = state.lines.map((l) => (l.color === colorId ? { ...l, qty } : l)).filter((l) => l.qty > 0);
      save();
    },
    remove(colorId) { state.lines = state.lines.filter((l) => l.color !== colorId); save(); },
    toggleAddon(id, on) {
      state.addons = on ? [...new Set([...state.addons, id])] : state.addons.filter((a) => a !== id);
      save();
    },
    clear() { state = { lines: [], addons: [] }; save(); },
  };
})();

/* ---------- icons (Lucide, ISC) ---------- */
const ICONS = {
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'bag-check': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="m9 14 2 2 4-4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  returns: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  sparkles: '<path d="M9.94 14.06 4 20"/><path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
};
const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.className); });
}

const PAW = '<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="7.5" cy="13" rx="3.2" ry="4" fill="currentColor"/><ellipse cx="13" cy="7.5" rx="3.2" ry="4.2" fill="currentColor"/><ellipse cx="19.5" cy="7.5" rx="3.2" ry="4.2" fill="currentColor"/><ellipse cx="25" cy="13" rx="3.2" ry="4" fill="currentColor"/><path d="M16.2 14.5c-4.6 0-9 5.6-9 9.4 0 2.6 2.2 3.6 4.4 3.1 1.8-.4 3-1 4.6-1s2.8.6 4.6 1c2.2.5 4.4-.5 4.4-3.1 0-3.8-4.4-9.4-9-9.4Z" fill="currentColor"/></svg>';
const SEAL = '<svg class="seal" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M20 2.5l3.1 2.3 3.8-.6 1.8 3.4 3.6 1.3.1 3.8 2.8 2.7-1.5 3.6 1.5 3.6-2.8 2.7-.1 3.8-3.6 1.3-1.8 3.4-3.8-.6L20 37.5l-3.1-2.3-3.8.6-1.8-3.4-3.6-1.3-.1-3.8-2.8-2.7L6.3 21 4.8 17.4l2.8-2.7.1-3.8 3.6-1.3 1.8-3.4 3.8.6z"/><g fill="currentColor" transform="translate(11.2 11.2) scale(.55)"><ellipse cx="7.5" cy="13" rx="3.2" ry="4"/><ellipse cx="13" cy="7.5" rx="3.2" ry="4.2"/><ellipse cx="19.5" cy="7.5" rx="3.2" ry="4.2"/><ellipse cx="25" cy="13" rx="3.2" ry="4"/><path d="M16.2 14.5c-4.6 0-9 5.6-9 9.4 0 2.6 2.2 3.6 4.4 3.1 1.8-.4 3-1 4.6-1s2.8.6 4.6 1c2.2.5 4.4-.5 4.4-3.1 0-3.8-4.4-9.4-9-9.4Z"/></g></svg>';
const logoHTML = () => `${PAW}<span class="logo-word">${STORE.wordmark[0]}<span class="logo-suffix">${STORE.wordmark[1]}</span></span>`;
const logoLink = (attrs = '') => `<a class="logo" href="index.html" aria-label="${STORE.name} home"${attrs}>${logoHTML()}</a>`;
/* ---------- shared trust blocks (cart drawer + checkout) ---------- */
const reviewCountText = () => STORE.reviewCount.toLocaleString('en-US');
const quoteOf = (r, n = 2) => r.text.match(new RegExp(`^(?:.*?[.!?](?:\\s|$)){1,${n}}`))[0].trim(); // first n sentences, verbatim
const tpLogosHTML = (logoW = 98) => `<img src="img/trustpilot/logo.svg" alt="Trustpilot" width="${logoW}" height="${Math.round(logoW * 21 / 98)}"><img src="img/trustpilot/stars-4.5.svg" alt="4.5 out of 5 stars" width="${Math.round(logoW * 96 / 98)}" height="${Math.round(logoW * 18 / 98)}">`;
function tpCardHTML(review, attrs = '', cls = '') {
  return `<a class="tp-card ${cls}" href="index.html#reviews" ${attrs} aria-label="Rated ${STORE.rating} out of 5 on Trustpilot from ${reviewCountText()} reviews. Read reviews">
    <span class="tp-card-top">${tpLogosHTML()}<strong>${STORE.ratingWord}</strong></span>
    <span class="tp-card-meta">TrustScore ${STORE.rating} | ${reviewCountText()} reviews</span>
    <span class="tp-card-quote"><q>${quoteOf(review)}</q><span class="tp-card-by">— ${review.name}, verified buyer ${icon('circle-check')}</span></span>
  </a>`;
}
// Trustpilot-style star blocks: white star on a square, coloured by rating (5 green, 4 light green, 3 yellow, 2 orange, 1 red)
const TP_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 7.2h7.6l-6.1 4.5 2.3 7.3L12 17l-6.4 4.5 2.3-7.3-6.1-4.5h7.6z"/></svg>';
const tpStarsHTML = (n, cls = '') => `<span class="tps tps-${n} ${cls}" role="img" aria-label="Rated ${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">${TP_STAR}</span>`).join('')}</span>`;
const guaranteeHTML = () => `<div class="guarantee">${SEAL}<p><strong>${STORE.returnsDays}-day money-back guarantee</strong><span>Not a hit with your dog? Send it back free. We email you a prepaid label.</span></p></div>`;
const replyText = () => `${STORE.supportReplyDays} business day${STORE.supportReplyDays === 1 ? '' : 's'}`;

const PAY_ICONS = ['master', 'american_express', 'apple_pay', 'google_pay', 'shopify_pay', 'discover', 'visa'];
const PAY_NAMES = { master: 'Mastercard', american_express: 'American Express', apple_pay: 'Apple Pay', google_pay: 'Google Pay', shopify_pay: 'Shop Pay', discover: 'Discover', visa: 'Visa' };
const payIconsHTML = (cls = 'pay-icons') => `<ul class="${cls}" aria-label="Accepted payment methods">${PAY_ICONS.map((p) => `<li><img src="img/pay/${p}.svg" alt="${PAY_NAMES[p]}" width="38" height="24"></li>`).join('')}</ul>`;
const starsHTML = (n, cls = 'stars') => `<span class="${cls}" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('')}</span>`;

/* ---------- header, announcement, footer ---------- */
function renderChrome() {
  const est = Delivery.estimate();
  const P = STORE.product;
  const ann = [
    `${saleWindow().label} sale – save ${salePct()}%`,
    'Squirrels that pop up for your dog to catch',
    'Orange, Red or Blue',
    `Free tracked shipping – ${Delivery.windowText(STORE.shipping.standard)}`,
    `${STORE.returnsDays}-day money-back guarantee`,
  ];
  const annItems = ann.map((t) => `<span>${t}</span>`).join('');
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <div class="announce" aria-label="Store announcements"><div class="announce-track">${annItems}${annItems}</div></div>
      <div class="header-bar">
        <div class="container header-inner">
          <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
          ${logoLink()}
          <nav class="main-nav" aria-label="Main">
            <a href="index.html#buy">Shop</a><a href="index.html#how">How it works</a><a href="index.html#reviews">Reviews</a><a href="index.html#faq">FAQ</a><a href="catalog.html">Catalog</a>
          </nav>
          <div class="header-actions">
            <a class="btn btn-sm btn-dark shop-now" href="index.html#buy">Shop now</a>
            <button class="icon-btn cart-btn" aria-label="Open cart">${icon('bag')}<span class="cart-count" hidden>0</span></button>
          </div>
        </div>
      </div>
      <div class="mobile-nav" id="mobile-nav" hidden>
        <div class="scrim" data-close></div>
        <nav class="mobile-nav-panel" aria-label="Mobile">
          <div class="mobile-nav-head">${logoLink()}<button class="icon-btn" data-close aria-label="Close menu">${icon('x')}</button></div>
          <a href="index.html#buy" data-close>Shop</a><a href="index.html#how" data-close>How it works</a><a href="index.html#reviews" data-close>Reviews</a><a href="index.html#faq" data-close>FAQ</a><a href="catalog.html" data-close>Catalog</a><a href="policies.html#contact" data-close>Contact</a>
        </nav>
      </div>`;
  }
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container footer-grid">
        <div class="footer-brand">
          ${logoLink()}
          <p>Projected squirrels for your dog to stalk, chase and pounce on. Nothing to chew, swallow or lose.</p>
        </div>
        <div><h3>Shop</h3><a href="index.html#buy">${STORE.product.title}</a><a href="index.html#how">How it works</a><a href="index.html#reviews">Reviews</a><a href="catalog.html">Catalog</a></div>
        <div><h3>Help</h3><a href="policies.html#shipping">Shipping</a><a href="policies.html#returns">Returns & refunds</a><a href="policies.html#warranty">Warranty</a><a href="policies.html#contact">Contact us</a></div>
        <div><h3>Legal</h3><a href="policies.html#privacy">Privacy policy</a><a href="policies.html#terms">Terms of service</a></div>
      </div>
      <div class="container footer-bottom">
        <p>© ${new Date().getFullYear()} ${STORE.name}. All rights reserved.</p>
        ${payIconsHTML('pay-icons pay-icons-sm')}
      </div>`;
  }
  return est;
}

/* ---------- dialogs (focus trap, Escape, scrim) ---------- */
function openLayer(el, opener) {
  el.hidden = false;
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => el.classList.add('open'));
  const focusables = () => [...el.querySelectorAll('a[href],button:not([disabled]),input,select,textarea')].filter((n) => n.offsetParent !== null);
  (focusables()[0] || el).focus();
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  };
  const onClick = (e) => {
    const trigger = e.target.closest('[data-close]');
    if (!trigger) return;
    close();
    // same-page anchor: scroll once the scroll lock is released
    const a = trigger.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href);
    const page = (p) => p.replace(/index\.html$/, '');
    if (page(url.pathname) !== page(location.pathname)) return;
    const target = document.querySelector(url.hash);
    if (!target) return;
    e.preventDefault();
    history.replaceState(null, '', url.hash);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  function close() {
    el.classList.remove('open');
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', onKey);
    el.removeEventListener('click', onClick);
    setTimeout(() => { el.hidden = true; }, 250);
    opener && opener.focus();
  }
  document.addEventListener('keydown', onKey);
  el.addEventListener('click', onClick);
  el._close = close;
}

/* ---------- cart drawer ---------- */
function renderCartDrawer() {
  let drawer = document.getElementById('cart-drawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.className = 'drawer';
    drawer.hidden = true;
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Your cart');
    document.body.appendChild(drawer);
  }
  const t = Cart.totals();
  const lines = Cart.state.lines;
  const P = STORE.product;
  const est = Delivery.estimate();
  const saved = round2(t.compare - t.subtotal); // add-ons never count as savings
  drawer.innerHTML = `
    <div class="scrim" data-close></div>
    <div class="drawer-panel">
      <div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" data-close aria-label="Close cart">${icon('x')}</button></div>
      ${lines.length === 0 ? `
        <div class="cart-empty">${icon('bag')}<p>Your cart is empty</p><a class="btn btn-primary" href="index.html#buy" data-close>Shop the ${STORE.product.short}</a></div>` : `
        <div class="drawer-scroll">
          <p class="cart-ship">${icon('truck')}<span>Free tracked shipping · Arrives <strong>${Delivery.range(est.standard[0], est.standard[1])}</strong></span></p>
          <ul class="cart-lines">${lines.map((l) => { const c = Cart.color(l.color); return `
            <li class="cart-line">
              <a href="index.html?color=${c.id}#buy" class="cart-thumb"><img src="${c.img}-480.webp" alt="${P.short} in ${c.name}" width="72" height="72"></a>
              <div class="cart-line-info">
                <p class="cart-line-title">${P.short} – ${c.name}</p>
                <div class="cart-line-row">
                  <div class="qty" role="group" aria-label="Quantity for ${c.name}">
                    <button data-qty="${c.id}" data-d="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                    <span aria-live="polite">${l.qty}</span>
                    <button data-qty="${c.id}" data-d="1" aria-label="Increase quantity">${icon('plus')}</button>
                  </div>
                  <button class="link-btn" data-remove="${c.id}">Remove</button>
                </div>
              </div>
              <p class="cart-line-price">${money(l.qty * P.price)}${P.compareAt > P.price ? `<s>${money(l.qty * P.compareAt)}</s>` : ''}</p>
            </li>`; }).join('')}
          </ul>
          <div class="cart-section">
            <p class="cart-eyebrow" id="protect-label">Protect your order</p>
            <div class="addons" role="group" aria-labelledby="protect-label">${STORE.addons.map((a) => `
              <label class="addon"><input type="checkbox" data-addon="${a.id}" ${Cart.state.addons.includes(a.id) ? 'checked' : ''}><span class="addon-box">${icon('check')}</span><span class="addon-text"><strong>${a.name}</strong><small>${a.desc}</small></span><span class="addon-price">+${money(a.price)}</span></label>`).join('')}
            </div>
          </div>
          ${tpCardHTML(REVIEWS.find((r) => r.cartQuote), 'data-close')}
          ${guaranteeHTML()}
        </div>
        <div class="drawer-foot">
          ${saved > 0 ? `<p class="cart-savings">${icon('gift')} You save ${money(saved)}${new Date() < STORE.sale.end ? ` with the ${STORE.sale.name} price` : ''}</p>` : ''}
          <div class="cart-total"><span>Subtotal (${t.qty} item${t.qty > 1 ? 's' : ''})</span><span>${t.compare > t.subtotal ? `<s>${money(t.compare + t.addonTotal)}</s>` : ''}<strong>${money(t.subtotal + t.addonTotal)}</strong></span></div>
          <a class="btn btn-primary btn-block" href="checkout.html">${icon('lock')} Checkout</a>
          ${payIconsHTML('pay-icons pay-icons-xs')}
          <p class="cart-secure">${icon('lock')} Secure, encrypted checkout</p>
        </div>`}
    </div>`;
  drawer.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
    const line = Cart.state.lines.find((l) => l.color === b.dataset.qty);
    Cart.setQty(b.dataset.qty, Math.max(0, line.qty + Number(b.dataset.d)));
  }));
  drawer.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => Cart.remove(b.dataset.remove)));
  drawer.querySelectorAll('[data-addon]').forEach((b) => b.addEventListener('change', () => Cart.toggleAddon(b.dataset.addon, b.checked)));
}

function updateCartCount() {
  const n = Cart.totals().qty;
  document.querySelectorAll('.cart-count').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
}

function openCart() {
  const drawer = document.getElementById('cart-drawer');
  const wasOpen = !drawer.hidden;
  if (!wasOpen) openLayer(drawer, document.querySelector('.cart-btn'));
}

/* ---------- reveal on scroll ---------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

/* ---------- names in static copy ---------- */
function fillNames(root = document) {
  const names = { store: STORE.name, title: STORE.product.title, short: STORE.product.short };
  root.querySelectorAll('[data-name]').forEach((el) => { el.textContent = names[el.dataset.name]; });
  root.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoHTML(); el.setAttribute('aria-label', `${STORE.name} home`); });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  fillNames();
  hydrateIcons();
  renderCartDrawer();
  updateCartCount();
  Cart.onChange(() => {
    const drawer = document.getElementById('cart-drawer');
    const focusedKey = document.activeElement && (document.activeElement.dataset.qty ? `[data-qty="${document.activeElement.dataset.qty}"][data-d="${document.activeElement.dataset.d}"]` : document.activeElement.dataset.addon ? `[data-addon="${document.activeElement.dataset.addon}"]` : null);
    renderCartDrawer();
    updateCartCount();
    if (!drawer.hidden) {
      const again = focusedKey && drawer.querySelector(focusedKey);
      (again || drawer.querySelector('.drawer-panel button')).focus();
    }
  });
  document.querySelector('.cart-btn')?.addEventListener('click', openCart);
  const menuBtn = document.querySelector('.menu-btn');
  const mnav = document.getElementById('mobile-nav');
  menuBtn?.addEventListener('click', () => { menuBtn.setAttribute('aria-expanded', 'true'); openLayer(mnav, menuBtn); });
  mnav?.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) menuBtn.setAttribute('aria-expanded', 'false'); });
  initReveal();
});

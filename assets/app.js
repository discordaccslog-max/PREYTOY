/* PawGlow Toys demo store — shared config, cart, delivery dates, header/footer, cart drawer. */

const STORE = {
  name: 'PawGlow Toys',
  wordmark: ['PawGlow', 'Toys'], // [brand, suffix] as shown in the logo
  email: 'orders@pawglowtoys.com',
  currency: 'USD',
  returnsDays: 30,
  supportReplyDays: 1,
  product: {
    id: 'preytoy-3d-dog-projector',
    title: 'PawGlow 3D Dog Projector',
    short: 'PawGlow',
    tagline: 'A squirrel hunt for your dog',
    price: 37.99,
    colors: [
      { id: 'orange', name: 'Orange', hex: '#F07A1F', img: 'img/dog-orange' },
      { id: 'red', name: 'Red', hex: '#D7332B', img: 'img/dog-red' },
      { id: 'blue', name: 'Blue', hex: '#2F8EE0', img: 'img/dog-blue' },
    ],
  },
  // bulk packs (bulk.html): units per pack → pack price. Mirrored in api/checkout/pay.js PRICING.packs
  packs: [
    { size: 1, price: 37.99 },
    { size: 2, price: 59.99 },
    { size: 3, price: 75.99 },
    { size: 5, price: 119.99 },
    { size: 10, price: 219.99 },
  ],
  // accessory listings (accessory.html?id=…). Prices mirrored in api/checkout/pay.js PRICING.accessories
  accessories: [
    { id: 'v2-mini', name: 'PawGlow V2 Mini Version', price: 26.99, img: 'img/acc-v2-mini', desc: "A smaller version of the PawGlow. It projects the same glowing holes and popping squirrels for your dog to chase, from a compact projector that's easy to move from room to room.", points: ["Same squirrel hunt as the full-size PawGlow", "Compact size for small rooms and apartments", "All light, nothing to chew or swallow"] },
    { id: 'app-control', name: 'PawGlow App Control Accessory', price: 55.99, img: 'img/acc-app-control', desc: "Control your PawGlow from your phone. Switch the projection on and off from the couch without getting up.", points: ["Turn PawGlow on and off from your phone", "Works with your PawGlow projector", "No need to reach the projector mid-chase"] },
    { id: 'supply-kit', name: 'PawGlow Extra Full Supply Kit', price: 62.99, img: 'img/acc-supply-kit', desc: "A full kit of extra supplies for your PawGlow, so you have spares on hand and everything you need in one box.", points: ["Extra supplies for your PawGlow", "Everything packed in one kit", "Handy as a backup or for a second room"] },
    { id: 'resell-access', name: 'PawGlow Bulk Buy Resell Access', price: 60.00, img: 'img/acc-resell-access', desc: "For pet shops and resellers who want to stock PawGlow. Gives you access to bulk buying so you can resell PawGlow to your own customers.", points: ["Access to bulk buying for resale", "Made for pet shops and online sellers", "Questions? Email orders@pawglowtoys.com"] },
    { id: 'longer-battery', name: 'Longer Battery PawGlow Toy 1x', price: 73.99, img: 'img/acc-longer-battery', desc: "One PawGlow projector with a longer-lasting battery, so playtime can keep going without being tied to an outlet.", points: ["1 PawGlow projector", "Longer-lasting battery", "Same glowing squirrel hunt your dog loves to chase"] },
  ],
  addons: [
    { id: 'protection', name: 'Shipping Protection', desc: 'Cover for your order if it is lost, stolen or damaged in transit', price: 5 },
    { id: 'warranty', name: '1-Year Warranty', desc: 'Extends fault cover from 30 days to a full year', price: 5 },
  ],
  discountCodes: { WELCOME5: 5 },
  shipping: {
    cutoffHour: 14, // 2 PM in the shopper's own timezone
    processingDays: 1,
    standard: { id: 'standard', name: 'Standard Tracked', carrier: 'USPS', price: 0, min: 2, max: 4 },
    express: { id: 'express', name: 'Express FedEx', carrier: 'FedEx', price: 14.95, min: 1, max: 1 },
  },
};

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
      standard: [addBiz(ready, s.standard.min), addBiz(ready, s.standard.max)],
      express: [addBiz(ready, s.express.min), addBiz(ready, s.express.max)],
    };
  }
  const fmt = (d, opts = { month: 'short', day: 'numeric' }) => d.toLocaleDateString('en-US', opts);
  const fmtLong = (d) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' });
  const range = (a, b, f = fmt) => (key(a) === key(b) ? f(a) : `${f(a)} – ${f(b)}`);
  const s = STORE.shipping;
  const p = s.processingDays;
  const windowText = (m) => (m.min === m.max ? `${p + m.min} business days` : `${p + m.min}–${p + m.max} business days`);
  return { estimate, isBiz, fmt, fmtLong, range, windowText };
})();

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
  // a line is a single unit ({color, qty}), a bulk pack ({color, qty, pack}) or an accessory ({acc, qty})
  const accessory = (id) => STORE.accessories.find((a) => a.id === id);
  const key = (l) => (l.acc ? `acc-${l.acc}` : l.pack ? `${l.color}-${l.pack}pc` : l.color);
  const linePrice = (l) => round2(l.qty * (l.acc ? accessory(l.acc).price : l.pack ? STORE.packs.find((p) => p.size === l.pack).price : STORE.product.price));
  const lineName = (l) => (l.acc ? '' : l.pack ? `${color(l.color).name} · ${l.pack}pc pack` : color(l.color).name);
  const lineTitle = (l) => (l.acc ? accessory(l.acc).name : STORE.product.title);
  const lineImg = (l) => (l.acc ? accessory(l.acc).img : color(l.color).img);
  const lineHref = (l) => (l.acc ? `accessory.html?id=${l.acc}` : l.pack ? 'bulk.html' : `product.html?color=${l.color}#buy`);
  // only accessory lines that still exist in the config
  state.lines = state.lines.filter((l) => !l.acc || accessory(l.acc));

  function totals() {
    const qty = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = round2(state.lines.reduce((n, l) => n + linePrice(l), 0));
    const addons = STORE.addons.filter((a) => state.addons.includes(a.id));
    const addonTotal = addons.reduce((n, a) => n + a.price, 0);
    return { qty, subtotal, addons, addonTotal };
  }
  return {
    get state() { return state; },
    color,
    key,
    accessory,
    linePrice,
    lineName,
    lineTitle,
    lineImg,
    lineHref,
    totals,
    onChange(fn) { listeners.push(fn); },
    add(colorId, qty = 1, pack = 0) {
      const k = key({ color: colorId, pack });
      const line = state.lines.find((l) => key(l) === k);
      if (line) line.qty += qty; else state.lines.push(pack ? { color: colorId, qty, pack } : { color: colorId, qty });
      save();
    },
    setQty(k, qty) {
      state.lines = state.lines.map((l) => (key(l) === k ? { ...l, qty } : l)).filter((l) => l.qty > 0);
      save();
    },
    addAcc(id, qty = 1) {
      const line = state.lines.find((l) => l.acc === id);
      if (line) line.qty += qty; else state.lines.push({ acc: id, qty });
      save();
    },
    remove(k) { state.lines = state.lines.filter((l) => key(l) !== k); save(); },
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
const guaranteeHTML = () => `<div class="guarantee">${SEAL}<p><strong>${STORE.returnsDays}-day money-back guarantee</strong><span>Not a hit with your dog? Send it back free. We email you a prepaid label.</span></p></div>`;
const replyText = () => `${STORE.supportReplyDays} business day${STORE.supportReplyDays === 1 ? '' : 's'}`;

const PAY_ICONS = ['master', 'american_express', 'discover', 'visa'];
const PAY_NAMES = { master: 'Mastercard', american_express: 'American Express', discover: 'Discover', visa: 'Visa' };
const payIconsHTML = (cls = 'pay-icons') => `<ul class="${cls}" aria-label="Accepted payment methods">${PAY_ICONS.map((p) => `<li><img src="img/pay/${p}.svg" alt="${PAY_NAMES[p]}" width="38" height="24"></li>`).join('')}</ul>`;
const starsHTML = (n, cls = 'stars') => `<span class="${cls}" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('')}</span>`;

/* ---------- header, announcement, footer ---------- */
function renderChrome() {
  const est = Delivery.estimate();
  const P = STORE.product;
  const ann = [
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
            <a href="product.html#buy">Shop</a><a href="product.html#how">How it works</a><a href="product.html#faq">FAQ</a><a href="index.html">Catalog</a>
          </nav>
          <div class="header-actions">
            <a class="btn btn-sm btn-dark shop-now" href="product.html#buy">Shop now</a>
            <button class="icon-btn cart-btn" aria-label="Open cart">${icon('bag')}<span class="cart-count" hidden>0</span></button>
          </div>
        </div>
      </div>
      <div class="mobile-nav" id="mobile-nav" hidden>
        <div class="scrim" data-close></div>
        <nav class="mobile-nav-panel" aria-label="Mobile">
          <div class="mobile-nav-head">${logoLink()}<button class="icon-btn" data-close aria-label="Close menu">${icon('x')}</button></div>
          <a href="product.html#buy" data-close>Shop</a><a href="product.html#how" data-close>How it works</a><a href="product.html#faq" data-close>FAQ</a><a href="index.html" data-close>Catalog</a><a href="policies.html#contact" data-close>Contact</a>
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
        <div><h3>Shop</h3><a href="product.html#buy">${STORE.product.title}</a><a href="product.html#how">How it works</a><a href="index.html">Catalog</a></div>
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
  drawer.innerHTML = `
    <div class="scrim" data-close></div>
    <div class="drawer-panel">
      <div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" data-close aria-label="Close cart">${icon('x')}</button></div>
      ${lines.length === 0 ? `
        <div class="cart-empty">${icon('bag')}<p>Your cart is empty</p><a class="btn btn-primary" href="product.html#buy" data-close>Shop the ${STORE.product.short}</a></div>` : `
        <div class="drawer-scroll">
          <p class="cart-ship">${icon('truck')}<span>Free tracked shipping · Arrives <strong>${Delivery.range(est.standard[0], est.standard[1])}</strong></span></p>
          <ul class="cart-lines">${lines.map((l) => { const c = Cart.color(l.color); const k = Cart.key(l); return `
            <li class="cart-line">
              <a href="${Cart.lineHref(l)}" class="cart-thumb"><img src="${Cart.lineImg(l)}-480.webp" alt="" width="72" height="72"></a>
              <div class="cart-line-info">
                <p class="cart-line-title">${l.acc ? Cart.lineTitle(l) : `${P.short} – ${Cart.lineName(l)}`}</p>
                <div class="cart-line-row">
                  <div class="qty" role="group" aria-label="Quantity for ${l.acc ? Cart.lineTitle(l) : Cart.lineName(l)}">
                    <button data-qty="${k}" data-d="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                    <span aria-live="polite">${l.qty}</span>
                    <button data-qty="${k}" data-d="1" aria-label="Increase quantity">${icon('plus')}</button>
                  </div>
                  <button class="link-btn" data-remove="${k}">Remove</button>
                </div>
              </div>
              <p class="cart-line-price">${money(Cart.linePrice(l))}</p>
            </li>`; }).join('')}
          </ul>
          <div class="cart-section">
            <p class="cart-eyebrow" id="protect-label">Protect your order</p>
            <div class="addons" role="group" aria-labelledby="protect-label">${STORE.addons.map((a) => `
              <label class="addon"><input type="checkbox" data-addon="${a.id}" ${Cart.state.addons.includes(a.id) ? 'checked' : ''}><span class="addon-box">${icon('check')}</span><span class="addon-text"><strong>${a.name}</strong><small>${a.desc}</small></span><span class="addon-price">+${money(a.price)}</span></label>`).join('')}
            </div>
          </div>
          ${guaranteeHTML()}
        </div>
        <div class="drawer-foot">
          <div class="cart-total"><span>Subtotal (${t.qty} item${t.qty > 1 ? 's' : ''})</span><span><strong>${money(t.subtotal + t.addonTotal)}</strong></span></div>
          <a class="btn btn-primary btn-block" href="checkout.html">${icon('lock')} Checkout</a>
          ${payIconsHTML('pay-icons pay-icons-xs')}
          <p class="cart-secure">${icon('lock')} Secure, encrypted checkout</p>
        </div>`}
    </div>`;
  drawer.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
    const line = Cart.state.lines.find((l) => Cart.key(l) === b.dataset.qty);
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

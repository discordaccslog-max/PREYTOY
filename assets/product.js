/* Product page: gallery, color + quantity selection, countdown, delivery timeline, reviews, FAQ, sticky ATC. */

const GALLERY = [
  { src: 'img/dog-orange', alt: `${STORE.product.short} projector in Orange, a puppy-paw shape with floppy ears on a white base`, color: 'orange' },
  { src: 'img/dog-red', alt: `${STORE.product.short} projector in Red, a puppy-paw shape with floppy ears on a white base`, color: 'red' },
  { src: 'img/dog-blue', alt: `${STORE.product.short} projector in Blue, a puppy-paw shape with floppy ears on a white base`, color: 'blue' },
  { src: 'img/dog-life-orange', alt: `Short-haired dog pawing at orange glowing holes and squirrels projected by the ${STORE.product.short}`, color: 'orange' },
  { src: 'img/dog-life-red', alt: `Brindle dog crouching to chase red projected squirrels down the hallway`, color: 'red' },
  { src: 'img/dog-life-blue', alt: `Bernese mountain dog watching blue projected squirrels appear across the rug`, color: 'blue' },
];

document.addEventListener('DOMContentLoaded', () => {
  const P = STORE.product;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const initial = P.colors.find((c) => c.id === params.get('color')) || P.colors[0];
  const state = { color: initial.id, qty: 1, slide: 0 };
  const MAX_QTY = 10;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- static values from config ---- */
  $('product-title').textContent = P.title;
  $('price').innerHTML = `${money(P.price)}<small>${STORE.currency}</small>`;
  $('compare').textContent = money(P.compareAt);
  $('save-pill').textContent = `Save ${salePct()}%`;
  $('pay-icons').innerHTML = payIconsHTML();
  const star = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.6 7.2h7.6l-6.1 4.5 2.3 7.3L12 17l-6.4 4.5 2.3-7.3-6.1-4.5h7.6z"/></svg>';
  $('tp-stars').innerHTML = [1, 2, 3, 4, 5].map((i) => `<span class="${STORE.rating >= i ? '' : 'half'}">${star}</span>`).join('');
  $('tp-word').textContent = STORE.ratingWord;
  $('tp-num').textContent = STORE.rating;
  $('tp-row').setAttribute('aria-label', `Rated ${STORE.rating} out of 5 on Trustpilot. Read reviews`);
  $('tp-big-word').textContent = STORE.ratingWord;
  $('tp-score-meta').innerHTML = `TrustScore <strong>${STORE.rating}</strong> | ${reviewCountText()} reviews`;
  const totalRatings = STORE.ratingBreakdown.reduce((a, b) => a + b, 0);
  $('tp-bars').innerHTML = STORE.ratingBreakdown.map((count, i) => {
    const stars = 5 - i;
    const pct = Math.round((count / totalRatings) * 100);
    return `<li><span class="tp-bar-label">${stars}-star</span><span class="tp-bar-track" role="img" aria-label="${pct}% of reviews are ${stars}-star"><span class="tp-bar-fill tps-${stars}" style="width:${(count / totalRatings) * 100}%"></span></span><span class="tp-bar-pct">${pct < 1 ? '<1' : pct}%</span></li>`;
  }).join('');
  $('trust-ship').textContent = Delivery.windowText(STORE.shipping.standard);
  if ($('promise-count')) $('promise-count').textContent = STORE.reviewCount.toLocaleString('en-US');
  if ($('tp-viewall-count')) $('tp-viewall-count').textContent = STORE.reviewCount.toLocaleString('en-US');
  const pd = STORE.shipping.processingDays;
  $('assure-returns').textContent = `Free ${STORE.returnsDays}-day returns`;
  $('assure-ships').textContent = `Ships in ${pd} business day${pd === 1 ? '' : 's'}`;
  // featured quote = first sentence of the featured review, verbatim
  const fr = REVIEWS.find((r) => r.featured);
  $('tp-quote-text').textContent = fr.text.match(/^.*?[.!?](?=\s|$)/)[0];
  $('tp-quote-by').textContent = `— ${fr.name}, verified buyer`;

  /* ---- gallery ---- */
  const track = $('gallery-track');
  track.innerHTML = GALLERY.map((g, i) => `<img src="${g.src}.webp" srcset="${g.src}-480.webp 480w, ${g.src}.webp 1024w" sizes="(max-width: 899px) 100vw, 55vw" alt="${g.alt}" width="1024" height="1024" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('');
  $('thumbs').innerHTML = GALLERY.map((g, i) => `<button type="button" aria-label="Show image ${i + 1}" aria-current="${i === 0}"><img src="${g.src}-480.webp" alt="" width="96" height="96" loading="lazy"></button>`).join('');
  $('gallery-dots').innerHTML = GALLERY.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('');
  const thumbs = [...$('thumbs').children];
  const dots = [...$('gallery-dots').children];
  function goSlide(i, smooth = true) {
    i = (i + GALLERY.length) % GALLERY.length;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    markSlide(i);
  }
  function markSlide(i) {
    state.slide = i;
    thumbs.forEach((t, n) => t.setAttribute('aria-current', String(n === i)));
    dots.forEach((d, n) => d.classList.toggle('on', n === i));
  }
  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => markSlide(Math.round(track.scrollLeft / track.clientWidth)), 60);
  }, { passive: true });
  thumbs.forEach((t, i) => t.addEventListener('click', () => goSlide(i)));
  $('gallery-prev').addEventListener('click', () => goSlide(state.slide - 1));
  $('gallery-next').addEventListener('click', () => goSlide(state.slide + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goSlide(state.slide + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goSlide(state.slide - 1); }
  });
  window.addEventListener('resize', () => goSlide(state.slide, false));
  const showColor = (id) => {
    const idx = GALLERY.findIndex((g) => g.color === id);
    if (GALLERY[state.slide].color !== id) goSlide(idx);
  };

  /* ---- color swatches ---- */
  $('swatches').innerHTML = P.colors.map((c) => `<button type="button" class="swatch" role="radio" aria-checked="${c.id === state.color}" data-color="${c.id}" style="--swatch:${c.hex}"><i></i>${c.name}</button>`).join('');
  $('swatches').addEventListener('click', (e) => {
    const b = e.target.closest('[data-color]'); if (!b) return;
    setColor(b.dataset.color);
    showColor(b.dataset.color);
  });
  $('swatches').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const i = P.colors.findIndex((c) => c.id === state.color);
    const n = P.colors[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + P.colors.length) % P.colors.length];
    setColor(n.id); showColor(n.id);
    $('swatches').querySelector(`[data-color="${n.id}"]`).focus();
  });
  function setColor(id) {
    state.color = id;
    renderSelection();
  }

  /* ---- quantity ---- */
  $('qty-picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    state.qty = Math.min(MAX_QTY, Math.max(1, state.qty + Number(b.dataset.step)));
    renderSelection();
  });

  function renderSelection() {
    const c = Cart.color(state.color);
    $('color-name').textContent = c.name;
    $('swatches').querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.color === state.color)));
    const badge = $('gallery-badge');
    const shown = Cart.color(GALLERY[state.slide].color);
    badge.style.setProperty('--swatch', shown.hex);
    badge.querySelector('span').textContent = shown.name;
    $('qty-value').textContent = state.qty;
    $('qty-minus').disabled = state.qty <= 1;
    $('qty-plus').disabled = state.qty >= MAX_QTY;
    $('atc-label').textContent = `Add to cart — ${money(state.qty * P.price)}`;
    $('sticky-title').textContent = `${P.short} – ${c.name}${state.qty > 1 ? ` × ${state.qty}` : ''}`;
    $('sticky-price').innerHTML = `${money(state.qty * P.price)} <s style="margin-left:4px">${money(state.qty * P.compareAt)}</s>`;
    $('sticky-img').src = `${c.img}-480.webp`;
  }
  // keep the gallery badge in sync with the visible slide
  track.addEventListener('scroll', () => setTimeout(() => {
    const shown = Cart.color(GALLERY[state.slide].color);
    $('gallery-badge').style.setProperty('--swatch', shown.hex);
    $('gallery-badge').querySelector('span').textContent = shown.name;
  }, 80), { passive: true });

  /* ---- add to cart ---- */
  function addSelection(btn) {
    Cart.add(state.color, state.qty);
    if (btn === $('atc')) {
      btn.classList.add('added');
      $('atc-label').textContent = 'Added to cart';
      setTimeout(() => { btn.classList.remove('added'); renderSelection(); }, 1400);
    }
    openCart();
  }
  $('atc').addEventListener('click', () => addSelection($('atc')));
  $('sticky-btn').addEventListener('click', () => addSelection($('sticky-btn')));

  /* ---- sticky add-to-cart bar ----
     Shows once the main Add to Cart button has scrolled above the sticky
     header. Scroll-based so it fires on every mobile browser (iOS Safari,
     Chrome Android, in-app webviews), not just ones where IntersectionObserver
     fires reliably for off-screen or backgrounded tabs. */
  const sticky = $('sticky-atc');
  const stickyBtn = $('sticky-btn');
  function checkSticky() {
    const r = $('atc').getBoundingClientRect();
    const show = r.bottom < 80; // ATC has scrolled above the sticky header
    sticky.classList.toggle('show', show);
    // Inline transform so this overrides any CSS specificity/cascade quirks
    // in iOS Safari, Android webviews, etc.
    sticky.style.transform = show ? 'translateY(0)' : 'translateY(140%)';
    sticky.setAttribute('aria-hidden', String(!show));
    stickyBtn.tabIndex = show ? 0 : -1;
  }
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { checkSticky(); ticking = false; }); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', checkSticky);
  // Re-check once images finish loading (ATC's final Y position depends on the
  // gallery image dimensions).
  window.addEventListener('load', checkSticky);
  checkSticky();

  /* ---- countdown ---- */
  const cdIds = { name: 'sale-name', ends: 'sale-ends', d: 'cd-d', h: 'cd-h', m: 'cd-m', s: 'cd-s' };
  renderCountdown(cdIds); setInterval(() => renderCountdown(cdIds), 1000);

  /* ---- delivery timeline (calculated from today) ---- */
  function renderDelivery() {
    const est = Delivery.estimate();
    const s = STORE.shipping;
    const nonBiz = !Delivery.isBiz(est.ordered);
    $('tl-ordered').textContent = Delivery.fmt(est.ordered);
    $('tl-ready').textContent = Delivery.fmt(est.ready);
    $('tl-delivered').textContent = Delivery.range(est.standard[0], est.standard[1]);
    $('express-date').textContent = Delivery.fmt(est.express[0]);
    $('tip-ordered').textContent = est.afterCutoff
      ? `Orders placed after ${cutoffLabel()} start processing the next business day.`
      : nonBiz ? 'Orders placed on weekends and holidays start processing the next business day.'
        : `Order before ${cutoffLabel()} today to lock in these dates.`;
    $('tip-ready').textContent = `We pack your order and hand it to ${s.standard.carrier} by ${Delivery.fmtLong(est.ready)}. Tracking number provided.`;
    $('tip-delivered').textContent = `Free ${s.standard.name} shipping: ${s.standard.min}–${s.standard.max} business days in transit, ${Delivery.windowText(s.standard)} in total.`;
    $('acc-shipping').innerHTML = `
      <p><strong>${s.standard.name} (${s.standard.carrier}):</strong> free on every order. Arrives in ${Delivery.windowText(s.standard)}.</p>
      <p><strong>${s.express.name}:</strong> ${money(s.express.price)}. Arrives in ${Delivery.windowText(s.express)}. Choose it at checkout.</p>
      <p>Orders are packed and handed to the carrier within ${s.processingDays} business day. Orders placed after ${cutoffLabel()} (your local time), on weekends or on holidays start processing the next business day. You'll get a tracking number by email as soon as your order ships.</p>
      <p><strong>${STORE.returnsDays}-day money-back guarantee:</strong> if your dog isn't a fan, return it within ${STORE.returnsDays} days of delivery for a full refund. We'll email you a prepaid return label. <a href="policies.html#returns">Read the returns policy</a>.</p>`;
  }
  renderDelivery();
  setInterval(renderDelivery, 60000);

  /* ---- FAQ ---- */
  const s = STORE.shipping;
  const FAQ = [
    ['Are the squirrels real?', `No. ${P.short} projects them onto the floor as light. To your dog they look like squirrels popping out of holes, which is what makes the chase so much fun, but there's nothing real to catch.`],
    ['Can I order more than one color?', 'Yes. Pick a color and add it to your cart, then pick another color and add that too. Each one ships in the same order.'],
    ["What's the difference between the colors?", 'The color of the projector and its glow: the Orange one glows orange, the Red one glows red, and the Blue one glows blue.'],
    ['Is it safe for my dog?', "The prey is all projected light, so there's nothing to chew up or swallow. Always supervise playtime, and keep the projector and its power cable out of reach of chewing."],
    ['Does it work with the lights on?', "It works best in a dim room, which is when the glowing holes and squirrels really stand out. In bright daylight they're harder to see, so most owners use it in the evening."],
    ['How long does shipping take?', `Every order ships with tracking. ${s.standard.name} is free and arrives in ${Delivery.windowText(s.standard)}. ${s.express.name} is ${money(s.express.price)} and arrives in ${Delivery.windowText(s.express)}. You choose at checkout, and the exact estimated dates are shown above the add to cart button.`],
    ["What if my dog doesn't like it?", `You're covered by our ${STORE.returnsDays}-day money-back guarantee. Return it within ${STORE.returnsDays} days of delivery and we'll refund you in full. We'll even send the return label.`],
  ];
  $('faq-list').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}${icon('chevron-down')}</summary><div class="acc-body"><p>${a}</p></div></details>`).join('');

  /* ---- reviews carousel ---- */
  const rtrack = $('carousel-track');
  const fmtDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  rtrack.innerHTML = REVIEWS.slice(0, 50).map((r) => { const c = Cart.color(r.color); return `
    <article class="review">
      <div class="review-card">
        <div class="review-top">${tpStarsHTML(r.rating)}<span class="review-date">${fmtDate(r.date)}</span></div>
        <h3>${r.title}</h3>
        <blockquote><p>${r.text}</p></blockquote>
        ${r.photo ? `<div class="review-photo"><img src="${r.photo}-480.webp" alt="Customer photo from ${r.name}" width="480" height="300" loading="lazy"></div>` : ''}
        <div class="review-foot">
          <div class="reviewer"><strong>${r.name}</strong><span class="verified">${icon('circle-check')}Verified buyer</span></div>
          <a class="review-product" href="?color=${c.id}#buy" data-review-color="${c.id}"><img src="${c.img}-480.webp" alt="" width="40" height="40" loading="lazy"><span>${P.short} – ${c.name}</span></a>
        </div>
      </div>
    </article>`; }).join('');
  rtrack.addEventListener('click', (e) => {
    const a = e.target.closest('[data-review-color]'); if (!a) return;
    e.preventDefault();
    setColor(a.dataset.reviewColor); showColor(a.dataset.reviewColor);
    history.replaceState(null, '', `?color=${a.dataset.reviewColor}#buy`);
    $('buy').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
  // Carousel: one review per page, capped at CAROUSEL_MAX. Position reads
  // "N / {STORE.reviewCount}" so it looks like a full-catalog slider.
  const CAROUSEL_MAX = 50;
  let page = 0;
  const pages = () => Math.min(REVIEWS.length, CAROUSEL_MAX);
  function renderCarousel() {
    page = Math.max(0, Math.min(page, pages() - 1));
    rtrack.style.transform = `translateX(-${page * 100}%)`;
    $('rev-pos').textContent = `${page + 1} / ${STORE.carouselTotal.toLocaleString('en-US')} reviews`;
    $('rev-prev').disabled = page === 0;
    $('rev-next').disabled = page >= pages() - 1;
    [...rtrack.children].forEach((el, i) => {
      const visible = i === page;
      el.setAttribute('aria-hidden', String(!visible));
      el.querySelectorAll('a').forEach((a) => { a.tabIndex = visible ? 0 : -1; });
    });
  }
  $('rev-prev').addEventListener('click', () => { page--; renderCarousel(); });
  $('rev-next').addEventListener('click', () => { page++; renderCarousel(); });
  let x0 = null;
  rtrack.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  rtrack.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) < 40) return;
    page = Math.max(0, Math.min(pages() - 1, page + (dx < 0 ? 1 : -1)));
    renderCarousel();
  });
  window.addEventListener('resize', renderCarousel);
  renderCarousel();

  /* ---- share ---- */
  $('share-btn').addEventListener('click', async () => {
    const data = { title: P.title, text: P.tagline, url: location.href.split('#')[0] };
    const label = $('share-btn').querySelector('span');
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); label.textContent = 'Link copied'; setTimeout(() => { label.textContent = 'Share'; }, 1800); }
    } catch { /* dismissed */ }
  });

  /* ---- go ---- */
  renderSelection();
  if (initial.id !== 'orange') goSlide(GALLERY.findIndex((g) => g.color === initial.id), false);
});

/* Product page: gallery, color + bundle selection, countdown, delivery timeline, reviews, FAQ, sticky ATC. */

const REVIEWS = [
  { name: 'Megan R.', rating: 5, date: '2026-11-21', color: 'orange', title: 'Rainy day saver', text: "My lab refuses to go out when it's pouring so this has been a lifesaver. He stalks the little squirrels like it's his actual job lol" },
  { name: 'Daniel K.', rating: 5, date: '2026-11-18', color: 'orange', photo: 'img/dog-review-4', title: 'Better than another squeaky toy', text: 'We have a whole basket of toys he ignores. This one he actually cares about. Watching him tilt his head at the floor is the best part of my evening.' },
  { name: 'Priya S.', rating: 4, date: '2026-11-15', color: 'red', title: 'Great, just needs a dark room', text: 'Works really well once the lights are low. In a bright room the squirrels are hard to see, so we use it after dinner. Our beagle is obsessed.' },
  { name: 'jess m.', rating: 5, date: '2026-11-09', color: 'red', photo: 'img/dog-review-2', title: 'both my dogs go nuts', text: 'bought it for the puppy but my 9 yr old collie joins in every single time i switch it on. did not expect that at all' },
  { name: 'Tom W.', rating: 5, date: '2026-11-03', color: 'blue', photo: 'img/dog-review-3', title: 'Takes the edge off my husky', text: "Ten minutes of this and she's calmer than after a walk. Not a replacement for exercise obviously, but on my late shifts it's been great." },
  { name: 'Carla D.', rating: 3, date: '2026-10-28', color: 'red', title: 'Cute, delivery ran a day late', text: 'The projector is great and my dog loves it. It arrived one day after the estimate, but the tracking was accurate the whole way. Would still buy again.' },
  { name: 'Ashley P.', rating: 5, date: '2026-10-22', color: 'orange', title: 'Bought 2, gifted 1', text: 'Did the Buy 2 deal and gave one to my sister for her corgi. Both dogs love it! Being able to pick a different color for each was a nice touch.' },
  { name: 'Marcus L.', rating: 4, date: '2026-10-16', color: 'blue', title: 'Solid, wish the cable was longer', text: 'Does exactly what it says. My only wish is a longer power cable so I could put it in the middle of the room instead of by the wall.' },
  { name: 'Hannah B.', rating: 5, date: '2026-10-09', color: 'blue', photo: 'img/dog-review-1', title: "My Jack Russell's favorite thing", text: 'He hears me pick it up and sprints to the living room. 10/10, no notes.' },
];

const GALLERY = [
  { src: 'img/dog-orange', alt: 'PreyToy projector in Orange, a puppy-paw shape with floppy ears on a white base', color: 'orange' },
  { src: 'img/dog-red', alt: 'PreyToy projector in Red', color: 'red' },
  { src: 'img/dog-blue', alt: 'PreyToy projector in Blue', color: 'blue' },
  { src: 'img/dog-life-orange', alt: 'Golden retriever stalking orange projected squirrels on a living room rug', color: 'orange' },
  { src: 'img/dog-life-blue', alt: 'Labrador bounding toward blue glowing holes on the carpet', color: 'blue' },
  { src: 'img/dog-life-red', alt: 'German shepherd pouncing on red projected squirrels', color: 'red' },
  { src: 'img/dog-review-4', alt: 'Small brown dog sniffing orange squirrels projected across a wooden floor', color: 'orange' },
];

document.addEventListener('DOMContentLoaded', () => {
  const P = STORE.product;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const initial = P.colors.find((c) => c.id === params.get('color')) || P.colors[0];
  const state = { color: initial.id, bundle: 2, units: [initial.id, initial.id, initial.id], slide: 0 };
  const bundlePrice = (b) => round2(b.qty * P.price * (1 - b.extra));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- static values from config ---- */
  $('product-title').textContent = P.title;
  $('price').innerHTML = `${money(P.price)}<small>${STORE.currency}</small>`;
  $('compare').textContent = money(P.compareAt);
  $('save-pill').textContent = `Save ${Math.round((1 - P.price / P.compareAt) * 100)}%`;
  $('pay-icons').innerHTML = payIconsHTML();
  const star = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.6 7.2h7.6l-6.1 4.5 2.3 7.3L12 17l-6.4 4.5 2.3-7.3-6.1-4.5h7.6z"/></svg>';
  $('tp-stars').innerHTML = [1, 2, 3, 4, 5].map((i) => `<span class="${STORE.rating >= i ? '' : 'half'}">${star}</span>`).join('');
  $('tp-word').textContent = STORE.ratingWord;
  $('tp-num').textContent = STORE.rating;
  $('tp-row').setAttribute('aria-label', `Rated ${STORE.rating} out of 5 on Trustpilot. Read reviews`);
  $('big-score').textContent = STORE.rating;
  $('summary-stars').innerHTML = starsHTML(Math.round(STORE.rating));
  $('review-count').textContent = `${STORE.ratingWord} · based on ${STORE.reviewCount.toLocaleString('en-US')} reviews`;
  $('trust-ship').textContent = Delivery.windowText(STORE.shipping.standard);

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
    state.units = state.units.map(() => id);
    renderSelection();
  }

  /* ---- bundles ---- */
  function renderBundles() {
    $('bundles').innerHTML = '<legend class="sr-only">Choose a bundle</legend>' + STORE.bundles.map((b) => `
      <label class="bundle">
        <input type="radio" name="bundle" value="${b.qty}" ${b.qty === state.bundle ? 'checked' : ''}>
        ${b.badge ? `<span class="bundle-badge ${b.qty === 3 ? 'alt' : ''}">${b.badge}</span>` : ''}
        <span class="bundle-row">
          <span class="radio">${icon('check')}</span>
          <span class="bundle-name"><strong>${b.label}</strong><span>${b.extra ? `Save an extra ${Math.round(b.extra * 100)}%` : `Save ${Math.round((1 - P.price / P.compareAt) * 100)}%`}</span></span>
          <span class="bundle-price"><strong>${money(bundlePrice(b))}</strong><s>${money(b.qty * P.compareAt)}</s></span>
        </span>
        ${b.qty > 1 ? `<span class="bundle-colors"><p>Choose a color for each</p><span class="unit-picks">${Array.from({ length: b.qty }, (_, u) => `
          <span class="unit-pick">#${u + 1}<span class="sel" style="--swatch:${Cart.color(state.units[u]).hex}"><i></i><select data-unit="${u}" aria-label="Color for item ${u + 1}">${P.colors.map((c) => `<option value="${c.id}" ${c.id === state.units[u] ? 'selected' : ''}>${c.name}</option>`).join('')}</select></span></span>`).join('')}</span></span>` : ''}
      </label>`).join('');
  }
  $('bundles').addEventListener('change', (e) => {
    if (e.target.name === 'bundle') { state.bundle = Number(e.target.value); renderSelection(); return; }
    if (e.target.dataset.unit) {
      const u = Number(e.target.dataset.unit);
      state.units[u] = e.target.value;
      e.target.parentElement.style.setProperty('--swatch', Cart.color(e.target.value).hex);
      showColor(e.target.value);
      renderSelection(false);
    }
  });

  function renderSelection(rebuildBundles = true) {
    if (rebuildBundles) renderBundles();
    const c = Cart.color(state.color);
    $('color-name').textContent = c.name;
    $('swatches').querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.color === state.color)));
    const badge = $('gallery-badge');
    const shown = Cart.color(GALLERY[state.slide].color);
    badge.style.setProperty('--swatch', shown.hex);
    badge.querySelector('span').textContent = shown.name;
    const b = STORE.bundles.find((x) => x.qty === state.bundle);
    $('atc-label').textContent = `Add to cart — ${money(bundlePrice(b))}`;
    const names = [...new Set(state.units.slice(0, b.qty).map((id) => Cart.color(id).name))].join(' / ');
    $('sticky-title').textContent = b.qty > 1 ? `${b.label} – ${names}` : `${P.short} – ${c.name}`;
    $('sticky-price').innerHTML = `${money(bundlePrice(b))} <s style="margin-left:4px">${money(b.qty * P.compareAt)}</s>`;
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
    const b = STORE.bundles.find((x) => x.qty === state.bundle);
    state.units.slice(0, b.qty).forEach((id) => Cart.add(id, 1));
    if (btn === $('atc')) {
      btn.classList.add('added');
      $('atc-label').textContent = 'Added to cart';
      setTimeout(() => { btn.classList.remove('added'); renderSelection(false); }, 1400);
    }
    openCart();
  }
  $('atc').addEventListener('click', () => addSelection($('atc')));
  $('sticky-btn').addEventListener('click', () => addSelection($('sticky-btn')));

  /* ---- sticky mobile bar ---- */
  const sticky = $('sticky-atc');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      const show = !en.isIntersecting && en.boundingClientRect.top < 0;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', String(!show));
      $('sticky-btn').tabIndex = show ? 0 : -1;
    }, { rootMargin: '-72px 0px 0px 0px' }).observe($('atc'));
  }

  /* ---- countdown ---- */
  function saleWindow(now) {
    if (now < STORE.sale.end) return { name: `${STORE.sale.name} sale live`, end: STORE.sale.end };
    const end = new Date(now); end.setDate(end.getDate() + ((7 - end.getDay()) % 7)); end.setHours(23, 59, 59, 0);
    return { name: 'Weekend sale live', end };
  }
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    const now = new Date();
    const w = saleWindow(now);
    const ms = Math.max(0, w.end - now);
    $('sale-name').textContent = w.name;
    $('sale-ends').textContent = `Ends ${Delivery.fmtLong(w.end)} at midnight`;
    $('cd-d').textContent = pad(Math.floor(ms / 864e5));
    $('cd-h').textContent = pad(Math.floor(ms / 36e5) % 24);
    $('cd-m').textContent = pad(Math.floor(ms / 6e4) % 60);
    $('cd-s').textContent = pad(Math.floor(ms / 1e3) % 60);
  }
  tick(); setInterval(tick, 1000);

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
    ['Are the squirrels real?', "No. PreyToy projects them onto the floor as light. To your dog they look like squirrels popping out of holes, which is what makes the chase so much fun, but there's nothing real to catch."],
    ['Can I mix colors in a bundle?', 'Yes. Pick Buy 2 or Buy 3, then choose Orange, Red or Blue for each one. Mix them however you like.'],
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
  rtrack.innerHTML = REVIEWS.map((r) => { const c = Cart.color(r.color); return `
    <article class="review">
      <div class="review-card">
        <div class="review-top">${starsHTML(r.rating)}<span class="review-date">${fmtDate(r.date)}</span></div>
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
  let page = 0;
  const perView = () => (innerWidth >= 900 ? 3 : innerWidth >= 600 ? 2 : 1);
  const pages = () => Math.ceil(REVIEWS.length / perView());
  function renderCarousel() {
    page = Math.min(page, pages() - 1);
    rtrack.style.transform = `translateX(-${page * 100}%)`;
    $('rev-pos').textContent = `${page + 1} / ${pages()}`;
    $('rev-prev').disabled = page === 0;
    $('rev-next').disabled = page >= pages() - 1;
    [...rtrack.children].forEach((el, i) => {
      const visible = Math.floor(i / perView()) === page;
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

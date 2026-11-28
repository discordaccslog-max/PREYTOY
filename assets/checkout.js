/* Checkout: summary, shipping method cards, discount code, validation, demo order placement. */

const US_STATES = 'AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC District of Columbia|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'
  .split('|').map((s) => [s.slice(0, 2), s.slice(3)]);

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const P = STORE.product;
  const S = STORE.shipping;
  const est = Delivery.estimate();
  const methods = [S.standard, S.express];
  const co = { ship: 'standard', code: null };

  $('card-icons').innerHTML = payIconsHTML('pay-icons pay-icons-sm');
  $('card-icons').querySelectorAll('li').forEach((li, i) => { if (![0, 1, 5, 6].includes(i)) li.remove(); });
  $('state').innerHTML = '<option value="" disabled selected></option>' + US_STATES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  $('assure-returns').textContent = `Free ${STORE.returnsDays}-day returns`;

  if (Cart.totals().qty === 0) {
    $('co-form').hidden = true;
    $('co-empty').hidden = false;
  }

  /* ---- shipping cards ---- */
  const arrival = (m) => (m.id === 'express' ? est.express : est.standard);
  function renderShipping() {
    $('ship-options').innerHTML = methods.map((m) => {
      const [a, b] = arrival(m);
      const on = co.ship === m.id;
      return `
      <button type="button" class="ship-card ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-ship="${m.id}" tabindex="${on ? 0 : -1}">
        <span class="ship-ico">${icon(m.id === 'express' ? 'zap' : 'truck')}</span>
        <span class="ship-body">
          <span class="ship-top"><strong>${m.name}</strong>${m.price ? `<span class="ship-price">${money(m.price)}</span>` : '<span class="ship-free">FREE</span>'}</span>
          <span class="ship-line">${Delivery.windowText(m)} · ${m.carrier}</span>
          <span class="ship-line">Estimated arrival: <b>${Delivery.range(a, b, Delivery.fmtLong)}</b></span>
          <span class="ship-line">Tracking number provided</span>
        </span>
        <span class="radio ${on ? 'on' : ''}">${icon('check')}</span>
      </button>`;
    }).join('');
    const [a, b] = arrival(methods.find((m) => m.id === co.ship));
    $('assure-ship').textContent = `Arrives ${Delivery.range(a, b)}`;
  }
  $('ship-options').addEventListener('click', (e) => {
    const c = e.target.closest('[data-ship]'); if (!c) return;
    co.ship = c.dataset.ship; renderShipping(); renderSummary();
    $('ship-options').querySelector(`[data-ship="${co.ship}"]`).focus();
  });
  $('ship-options').addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    co.ship = co.ship === 'standard' ? 'express' : 'standard';
    renderShipping(); renderSummary();
    $('ship-options').querySelector(`[data-ship="${co.ship}"]`).focus();
  });

  /* ---- totals (single source for summary, pay button, order) ---- */
  function calc() {
    const t = Cart.totals();
    const codeOff = co.code ? Math.min(STORE.discountCodes[co.code], t.subtotal) : 0;
    const ship = methods.find((m) => m.id === co.ship).price;
    const total = round2(t.subtotal + t.addonTotal - codeOff + ship);
    const saleOff = round2(t.compare - t.subtotal);
    const saved = round2(saleOff + codeOff);
    return { ...t, codeOff, ship, total, saleOff, saved };
  }

  function renderSummary() {
    const c = calc();
    $('sum-lines').innerHTML = Cart.state.lines.map((l) => { const col = Cart.color(l.color); return `
      <li class="sum-line">
        <span class="sum-thumb"><img src="${col.img}-480.webp" alt="${P.short} in ${col.name}" width="64" height="64"><span class="sum-qty" aria-label="Quantity ${l.qty}">${l.qty}</span></span>
        <span class="sum-name"><strong>${P.title}</strong><small>${col.name}</small></span>
        <span class="sum-price"><s>${money(l.qty * P.compareAt)}</s>${money(l.qty * P.price)}</span>
      </li>`; }).join('') + c.addons.map((a) => `
      <li class="sum-line sum-line-addon">
        <span class="sum-thumb sum-thumb-ico">${icon(a.id === 'protection' ? 'shield-check' : 'circle-check')}</span>
        <span class="sum-name"><strong>${a.name}</strong><small>${a.desc}</small></span>
        <span class="sum-price">${money(a.price)}</span>
      </li>`).join('');
    const items = `${c.qty} item${c.qty === 1 ? '' : 's'}`;
    $('sum-totals').innerHTML = `
      <div><dt>Subtotal · ${items}</dt><dd>${money(c.compare + c.addonTotal)}</dd></div>
      ${c.saleOff ? `<div class="save"><dt>${saleWindow().label} discount (${salePct()}% off)</dt><dd>−${money(c.saleOff)}</dd></div>` : ''}
      ${c.codeOff ? `<div class="save"><dt>Discount · ${co.code} <button type="button" class="link-btn" id="code-remove">Remove</button></dt><dd>−${money(c.codeOff)}</dd></div>` : ''}
      <div><dt>Shipping · ${methods.find((m) => m.id === co.ship).name}</dt><dd>${c.ship ? money(c.ship) : 'Free'}</dd></div>
      <div class="sum-arrive"><dt>${icon('truck')}<span class="sr-only">Estimated arrival</span></dt><dd>Arrives ${Delivery.range(...arrival(methods.find((m) => m.id === co.ship)), Delivery.fmtLong)}</dd></div>
      <div class="grand"><dt>Total</dt><dd><small>${STORE.currency}</small>${money(c.total)}</dd></div>
      ${c.saved > 0 ? `<div class="saved"><dt>${icon('gift')} Total savings</dt><dd>${money(c.saved)}</dd></div>` : ''}`;
    $('toggle-total').textContent = money(c.total);
    $('toggle-save').hidden = !(c.saleOff > 0);
    $('toggle-save').textContent = `You save ${money(c.saleOff)}`;
    fitSticky();
    $('pay-label').textContent = `Pay ${money(c.total)}`;
    $('code-remove')?.addEventListener('click', () => { co.code = null; $('discount-msg').textContent = ''; renderSummary(); });
  }

  /* ---- discount ---- */
  $('discount-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('code').value.trim().toUpperCase();
    const msg = $('discount-msg');
    if (!v) { msg.textContent = 'Enter a discount code'; msg.className = 'discount-msg err'; return; }
    if (STORE.discountCodes[v]) {
      co.code = v; $('code').value = '';
      msg.textContent = `${v} applied: ${money(STORE.discountCodes[v])} off`; msg.className = 'discount-msg ok';
    } else {
      msg.textContent = "This discount code isn't valid"; msg.className = 'discount-msg err';
    }
    renderSummary();
  });

  /* ---- mobile summary toggle ---- */
  const toggle = $('summary-toggle');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    $('co-summary').classList.toggle('open', open);
    $('toggle-text').textContent = open ? 'Hide order summary' : 'Show order summary';
  });

  /* ---- input formatting ---- */
  $('cc-number').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '); });
  $('cc-exp').addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
  });
  $('cc-csc').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

  /* ---- validation ---- */
  const form = $('co-form');
  const fields = [...form.querySelectorAll('input[required], select[required]')];
  const validate = (el) => { const bad = !el.checkValidity(); el.closest('.fl')?.classList.toggle('invalid', bad); el.setAttribute('aria-invalid', String(bad)); return !bad; };
  fields.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value) validate(el); });
    el.addEventListener('input', () => { if (el.closest('.fl')?.classList.contains('invalid')) validate(el); });
    el.addEventListener('change', () => { if (el.closest('.fl')?.classList.contains('invalid')) validate(el); });
  });

  function placeOrder(payment) {
    const c = calc();
    const fd = new FormData(form);
    const m = methods.find((x) => x.id === co.ship);
    const order = {
      number: `PG-${Math.floor(10000 + Math.random() * 90000)}`,
      placed: new Date().toISOString(),
      productTitle: P.title,
      payment,
      email: fd.get('email') || '',
      first: fd.get('first') || '',
      last: fd.get('last') || '',
      phone: fd.get('phone') || '',
      address: fd.get('address1') ? [fd.get('first') + ' ' + fd.get('last'), fd.get('address1'), fd.get('address2'), `${fd.get('city')}, ${fd.get('state')} ${fd.get('zip')}`, 'United States'].filter(Boolean) : null,
      lines: Cart.state.lines.map((l) => ({ ...l, name: Cart.color(l.color).name, img: Cart.color(l.color).img, price: round2(l.qty * P.price) })),
      addons: c.addons.map((a) => ({ name: a.name, price: a.price })),
      ship: { id: m.id, name: m.name, carrier: m.carrier, price: m.price, window: Delivery.windowText(m) },
      totals: { subtotal: c.subtotal, compare: c.compare, saleOff: c.saleOff, saleLabel: `${saleWindow().label} discount (${salePct()}% off)`, code: co.code, codeOff: c.codeOff, ship: c.ship, total: c.total, qty: c.qty },
    };
    try { sessionStorage.setItem('pt-order', JSON.stringify(order)); } catch { /* ignore */ }
    try { localStorage.setItem('pt-last-order', JSON.stringify(order)); } catch { /* ignore */ }
    // Stash for the confirmation email, and clear the sent flag so every order sends.
    try {
      localStorage.setItem('pawglow_pending_order', JSON.stringify(order));
      sessionStorage.removeItem('pawglow_pending_order_sent');
    } catch { /* ignore */ }
    Cart.clear();
    location.href = 'thank-you.html';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((el) => !validate(el));
    if (bad.length) { bad[0].focus(); return; }
    const btn = $('pay-btn');
    btn.disabled = true;
    $('pay-label').textContent = 'Processing…';
    setTimeout(() => placeOrder('Credit card'), 900);
  });
  form.querySelectorAll('[data-express]').forEach((b) => b.addEventListener('click', () => placeOrder(b.dataset.express)));

  /* ---- trust content in the summary + above Pay ---- */
  $('sum-trust').innerHTML = `
    ${guaranteeHTML()}
    ${tpCardHTML(REVIEWS.find((r) => r.checkoutQuote), 'target="_blank" rel="noopener"', 'tp-card-white')}
    <p class="sum-support">${icon('chat')}<span>Questions? <a href="mailto:${STORE.email}">${STORE.email}</a> · we reply within ${replyText()}</span></p>`;
  $('co-tp-row').innerHTML = `${tpLogosHTML(84)}<span>${STORE.rating} · ${reviewCountText()} reviews</span>`;
  $('co-tp-row').setAttribute('aria-label', `Rated ${STORE.rating} out of 5 on Trustpilot from ${reviewCountText()} reviews. Opens reviews in a new tab`);

  // keep the summary sticky, but never cut off its bottom when it is taller than the window
  const inner = document.querySelector('.co-summary-inner');
  function fitSticky() { inner.style.top = `${Math.min(24, innerHeight - inner.offsetHeight - 24)}px`; }
  window.addEventListener('resize', fitSticky);

  const cdIds = { name: 'co-sale-name', d: 'co-cd-d', h: 'co-cd-h', m: 'co-cd-m', s: 'co-cd-s' };
  $('co-sale-pct').textContent = `${salePct()}% off`;
  renderCountdown(cdIds); setInterval(() => renderCountdown(cdIds), 1000);

  renderShipping();
  renderSummary();
  Cart.onChange(renderSummary);
});

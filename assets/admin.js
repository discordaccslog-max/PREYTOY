/* Admin: Orders (primary), Sent (local history), Manual Send (fallback). */

(() => {
  const KEY_STORE = 'pawglow_admin_key';
  const LOG_STORE = 'pawglow_admin_tracking_log';
  const ENDPOINT_SEND = '/api/admin/send-email';
  const ENDPOINT_LIST = '/api/admin/list-orders';
  const ENDPOINT_DELETE = '/api/admin/delete-order';
  const CACHE_TTL_MS = 30000;

  const CARRIERS = ['USPS', 'FedEx', 'UPS', 'DHL'];
  const CARRIER_URL = {
    USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`,
    FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
    UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
    DHL: (n) => `https://www.dhl.com/en/express/tracking.html?AWB=${encodeURIComponent(n)}`,
  };

  const $ = (id) => document.getElementById(id);
  const get = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const esc = (v) => String(v == null ? '' : v).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const time = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const clock = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');
  const money = (n) => `$${(Math.round((Number(n) + Number.EPSILON) * 100) / 100).toFixed(2)}`;
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

  let adminKey = get(KEY_STORE, '');
  let sentLog = get(LOG_STORE, []);

  // Orders cache: { at: timestamp, data: { orders, total, kvEnabled, diag } }
  let ordersCache = null;
  const invalidateCache = () => { ordersCache = null; };

  /* ---------- post ---------- */
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      method: opts.method || 'GET',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey, ...(opts.headers || {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { lock('That admin key was rejected. Try again.'); throw new Error('Invalid admin key'); }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  /* ---------- toasts ---------- */
  function toast(msg, { kind = 'ok', ms = 4000 } = {}) {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = msg;
    el.style.pointerEvents = 'auto';
    $('ad-toasts').appendChild(el);
    setTimeout(() => el.remove(), ms);
  }

  /* ---------- lock / unlock ---------- */
  function unlock() {
    $('lockscreen').hidden = true;
    $('app').hidden = false;
    $('lock-btn').hidden = false;
    renderSentLog();
    loadOrders();
  }
  function lock(message) {
    adminKey = '';
    try { localStorage.removeItem(KEY_STORE); } catch { /* ignore */ }
    $('lockscreen').hidden = false;
    $('app').hidden = true;
    $('lock-btn').hidden = true;
    const err = $('lock-err');
    err.hidden = !message;
    if (message) err.textContent = message;
    $('admin-key').value = '';
    invalidateCache();
  }
  $('unlock-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('admin-key').value.trim();
    if (!v) return;
    adminKey = v;
    set(KEY_STORE, v);
    $('lock-err').hidden = true;
    unlock();
  });
  $('lock-btn').addEventListener('click', () => lock(''));

  /* ---------- tabs ---------- */
  const TABS = [['tab-orders', 'pane-orders'], ['tab-sent', 'pane-sent'], ['tab-manual', 'pane-manual']];
  TABS.forEach(([t, p]) => $(t).addEventListener('click', () => {
    TABS.forEach(([t2, p2]) => {
      const on = t2 === t;
      $(t2).classList.toggle('on', on);
      $(t2).setAttribute('aria-selected', String(on));
      $(p2).hidden = !on;
    });
    if (t === 'tab-orders') loadOrders();
  }));

  /* ====================================================================
                              ORDERS TAB
     ==================================================================== */
  const search = $('orders-search');
  const filter = $('orders-filter');
  const refreshBtn = $('orders-refresh');
  const list = $('orders-list');
  const diag = $('orders-diag');

  search.addEventListener('input', () => renderOrders());
  filter.addEventListener('change', () => renderOrders());
  refreshBtn.addEventListener('click', () => { invalidateCache(); loadOrders(); });

  async function loadOrders() {
    if (ordersCache && Date.now() - ordersCache.at < CACHE_TTL_MS) {
      renderOrders();
      return;
    }
    list.innerHTML = '<p class="orders-empty">Loading orders…</p>';
    try {
      const data = await api(ENDPOINT_LIST);
      ordersCache = { at: Date.now(), data };
      renderOrders();
    } catch (err) {
      list.innerHTML = `<p class="orders-empty">Could not load orders: ${esc(err.message)}</p>`;
    }
  }

  function statusOf(o) {
    if (o.followUp) return 'done';
    if (o.tracking) return 'sent';
    return 'needs';
  }
  const STATUS_LABEL = { needs: 'Needs tracking', sent: 'Tracking sent', done: 'Follow-up sent' };

  function renderOrders() {
    if (!ordersCache) return;
    const { orders, kvEnabled, diag: d } = ordersCache.data;

    diag.hidden = kvEnabled;
    if (!kvEnabled) {
      const seen = (d && d.matchingEnvKeys && d.matchingEnvKeys.length) ? d.matchingEnvKeys : null;
      diag.innerHTML = `
        <h3>Order storage is not connected</h3>
        <p>Add an Upstash Redis integration in <strong>Vercel → Storage</strong> and redeploy. The code auto-detects any of these env var pairs:</p>
        <ul>
          <li><code>UPSTASH_REDIS_REST_URL</code> + <code>UPSTASH_REDIS_REST_TOKEN</code> (official Upstash)</li>
          <li><code>KV_REST_API_URL</code> + <code>KV_REST_API_TOKEN</code> (legacy KV)</li>
          <li>Any <code>&lt;prefix&gt;_REST_API_URL</code> + <code>&lt;prefix&gt;_REST_API_TOKEN</code></li>
          <li>Any <code>&lt;name&gt;_URL</code> containing <code>upstash.io</code> + <code>&lt;name&gt;_TOKEN</code></li>
        </ul>
        <p style="margin-top:12px">Env vars the server currently sees that look like KV: ${seen ? seen.map((k) => `<code>${esc(k)}</code>`).join(', ') : '<em>none</em>'}</p>`;
    }

    // Count badge shows orders that still need tracking
    const needsCount = orders.filter((o) => statusOf(o) === 'needs').length;
    $('orders-count').textContent = needsCount;

    const q = search.value.trim().toLowerCase();
    const f = filter.value;
    const visible = orders.filter((o) => {
      const st = statusOf(o);
      if (f === 'needs' && st !== 'needs') return false;
      if (f === 'sent' && st !== 'sent') return false;
      if (!q) return true;
      return (o.customer?.email || '').toLowerCase().includes(q)
          || (o.orderNumber || '').toLowerCase().includes(q);
    });

    if (!orders.length) {
      list.innerHTML = kvEnabled
        ? '<p class="orders-empty">No orders yet. Place a test order and come back — it will show here within a refresh.</p>'
        : '';
      return;
    }
    if (!visible.length) {
      list.innerHTML = '<p class="orders-empty">No orders match the current filter.</p>';
      return;
    }
    list.innerHTML = visible.map(orderCard).join('');
  }

  function orderCard(o) {
    const st = statusOf(o);
    const num = esc(o.orderNumber || '');
    const name = [o.customer?.firstName, o.customer?.lastName].filter(Boolean).join(' ');
    const email = o.customer?.email || '';
    const phone = o.customer?.phone || '';
    const address = Array.isArray(o.address) ? o.address.map(esc).join('<br>') : '';
    const items = (o.items || []).map((l) => `${l.qty || 1} × ${esc(l.name || '')} ${esc(l.title || o.productTitle || '')}`.trim()).join('<br>');
    const total = o.totals?.total != null ? money(o.totals.total) : '';

    const right = st === 'needs'
      ? trackingMiniForm(o)
      : st === 'sent'
        ? trackingView(o)
        : followupView(o);

    return `
      <article class="order-card" data-order="${num}">
        <div class="order-head">
          <div class="order-head-id">
            <strong>${num}</strong>
            <time datetime="${new Date(o.createdAt).toISOString()}">${esc(time(o.createdAt))}</time>
          </div>
          <div class="order-head-right">
            <span class="pill pill-${st}">${STATUS_LABEL[st]}</span>
            <button type="button" class="order-delete" data-delete="${num}" aria-label="Remove order ${num} from storage" title="Remove from storage">×</button>
          </div>
        </div>
        <div class="order-body">
          <div class="order-col">
            <h4>Customer</h4>
            <p>
              ${name ? esc(name) + '<br>' : ''}
              ${email ? `<a href="mailto:${esc(email)}">${esc(email)}</a><br>` : ''}
              ${phone ? esc(phone) : ''}
            </p>
            ${address ? `<h4>Ship to</h4><p>${address}</p>` : ''}
            ${items ? `<h4>Order</h4><p>${items}${total ? `<br><strong>${total}</strong>` : ''}</p>` : ''}
          </div>
          <div class="order-col">
            ${right}
          </div>
        </div>
        <p class="order-row-msg" data-msg="${num}" hidden></p>
      </article>`;
  }

  function trackingMiniForm(o) {
    const num = esc(o.orderNumber || '');
    return `
      <h4>Send tracking</h4>
      <form class="order-track-form" data-send-tracking="${num}">
        <div class="ad-row-2">
          <div class="fl fl-select">
            <select name="carrier">${CARRIERS.map((c) => `<option>${c}</option>`).join('')}</select>
            <label>Carrier</label>
          </div>
          <div class="fl">
            <input name="trackingNumber" placeholder=" " autocomplete="off" required>
            <label>Tracking number</label>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Send Tracking Email</button>
      </form>`;
  }

  function trackingView(o) {
    const carrier = o.tracking?.carrier || 'USPS';
    const number = o.tracking?.number || '';
    const url = (CARRIER_URL[carrier] || CARRIER_URL.USPS)(number);
    const num = esc(o.orderNumber || '');
    return `
      <h4>Tracking</h4>
      <div class="order-tracking-view">
        <strong>${esc(carrier)}</strong>
        <a href="${esc(url)}" target="_blank" rel="noopener">${esc(number)}</a>
        <time>Sent ${esc(time(o.tracking.sentAt))}</time>
      </div>
      <div class="order-actions">
        <button type="button" class="btn btn-outline" data-followup="${num}">Send Follow-up</button>
      </div>`;
  }

  function followupView(o) {
    return `
      <h4>Follow-up</h4>
      <div class="order-tracking-view">
        <strong>Lost-in-transit email sent</strong>
        <time>${esc(time(o.followUp.sentAt))}</time>
      </div>`;
  }

  /* ---- Orders tab event delegation ---- */
  list.addEventListener('click', async (ev) => {
    const del = ev.target.closest('[data-delete]');
    if (del) return handleDelete(del.dataset.delete);
    const fu = ev.target.closest('[data-followup]');
    if (fu) return handleFollowup(fu.dataset.followup, fu);
  });
  list.addEventListener('submit', async (ev) => {
    const form = ev.target.closest('[data-send-tracking]');
    if (!form) return;
    ev.preventDefault();
    const orderNumber = form.dataset.sendTracking;
    const fd = new FormData(form);
    const carrier = fd.get('carrier');
    const trackingNumber = String(fd.get('trackingNumber') || '').trim();
    if (!trackingNumber) return;

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Sending…';

    const order = ordersCache?.data.orders.find((o) => o.orderNumber === orderNumber);
    try {
      const data = await api(ENDPOINT_SEND, {
        method: 'POST',
        body: {
          template: 'tracking',
          email: order?.customer?.email,
          firstName: order?.customer?.firstName,
          orderNumber,
          carrier,
          trackingNumber,
          shippingAddress: Array.isArray(order?.address) ? order.address.join('\n') : '',
        },
      });
      // Mirror into the local Sent log so the Sent tab shows it too.
      sentLog.unshift({
        email: order?.customer?.email,
        firstName: order?.customer?.firstName,
        orderNumber,
        carrier,
        trackingNumber,
        id: data.id,
        sentAt: new Date().toISOString(),
      });
      set(LOG_STORE, sentLog);
      renderSentLog();
      // Patch the in-memory cache so the UI flips without a round-trip.
      if (order) order.tracking = { carrier, number: trackingNumber, sentAt: new Date().toISOString(), emailId: data.id };
      renderOrders();
      toast(`Tracking email sent to ${order?.customer?.email || 'customer'}.`);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = original;
      toast(err.message, { kind: 'err', ms: 6000 });
    }
  });

  async function handleDelete(orderNumber) {
    if (!orderNumber) return;
    if (!confirm(`Remove order #${orderNumber} from storage?\n\nThis does NOT un-send any emails already sent to the customer — it only clears the record from the admin list.`)) return;
    const card = list.querySelector(`[data-order="${orderNumber}"]`);
    card?.classList.add('is-deleting');
    try {
      await api(ENDPOINT_DELETE, { method: 'POST', body: { orderNumber } });
      if (ordersCache) ordersCache.data.orders = ordersCache.data.orders.filter((o) => o.orderNumber !== orderNumber);
      renderOrders();
      toast(`Order #${orderNumber} removed from storage.`);
    } catch (err) {
      card?.classList.remove('is-deleting');
      toast(err.message, { kind: 'err', ms: 6000 });
    }
  }

  async function handleFollowup(orderNumber, btn) {
    const order = ordersCache?.data.orders.find((o) => o.orderNumber === orderNumber);
    const email = order?.customer?.email;
    if (!email) { toast('No email on file for this order', { kind: 'err' }); return; }
    if (!confirm(`Send the "lost in transit" email to ${email}?\n\nIt tells the customer their order was lost and that they can claim a full refund. Only send this if the carrier has confirmed the package is lost.`)) return;

    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Sending…';
    try {
      const data = await api(ENDPOINT_SEND, {
        method: 'POST',
        body: { template: 'followup', email, firstName: order?.customer?.firstName, orderNumber },
      });
      if (data.archived) {
        if (ordersCache) ordersCache.data.orders = ordersCache.data.orders.filter((o) => o.orderNumber !== orderNumber);
        renderOrders();
        toast(`Follow-up sent to ${email} — order archived from storage.`, { ms: 6000 });
      } else {
        // KV delete failed but email succeeded — mark the card instead of removing.
        if (order) order.followUp = { sentAt: new Date().toISOString(), emailId: data.id };
        renderOrders();
        toast(`Follow-up sent to ${email} (record kept — storage delete failed).`, { kind: 'err', ms: 6000 });
      }
    } catch (err) {
      btn.disabled = false;
      btn.textContent = original;
      toast(err.message, { kind: 'err', ms: 6000 });
    }
  }

  /* ====================================================================
                              SENT TAB
     ==================================================================== */
  const FOLLOWUPS = {
    followup: {
      label: 'Send Follow-up',
      sentKey: 'followUpSentAt',
      sentLabel: 'Follow-up sent',
      confirm: (e) => `Send the "lost in transit" email to ${e.email}?\n\nIt tells the customer their order was lost and that they can claim a full refund. Only send this if the carrier has confirmed the package is lost.`,
    },
    'refund-approved': {
      label: 'Refund Approved',
      sentKey: 'refundApprovedSentAt',
      sentLabel: 'Refund email sent',
      confirm: (e) => `Send the "refund approved" email to ${e.email}?\n\nIt tells the customer you have issued their refund and it is on its way back to their original payment method. Only send this once the refund has actually been issued.`,
    },
  };

  function renderSentLog() {
    $('sent-count').textContent = sentLog.length;
    const el = $('sent-list');
    if (!sentLog.length) {
      el.innerHTML = `<p class="ad-empty">No tracking emails sent yet. Send one from the Orders tab or Manual Send and it'll appear here.</p>`;
      return;
    }
    el.innerHTML = sentLog.map((e, i) => `
      <article class="ad-entry">
        <div class="ad-entry-top">
          <strong>${esc(e.email)}</strong>
          <span class="ad-entry-date">${esc(time(e.sentAt))}</span>
        </div>
        <div class="ad-meta">
          ${e.firstName ? `<span>Name <b>${esc(e.firstName)}</b></span>` : ''}
          ${e.orderNumber ? `<span>Order <b>${esc(e.orderNumber)}</b></span>` : ''}
          <span>Carrier <b>${esc(e.carrier)}</b></span>
          <span>Tracking <b>${esc(e.trackingNumber)}</b></span>
        </div>
        <div class="ad-entry-actions">
          ${Object.entries(FOLLOWUPS).map(([tpl, cfg]) => (e[cfg.sentKey]
            ? `<span class="ad-sent">✓ ${cfg.sentLabel} at ${esc(clock(e[cfg.sentKey]))}</span>`
            : `<button type="button" class="btn btn-outline" data-send="${tpl}" data-i="${i}">${cfg.label}</button>`)).join('')}
          <button type="button" class="link-btn" data-del="${i}">Remove from log</button>
        </div>
        <p class="ad-row-msg" data-msg="${i}" hidden></p>
      </article>`).join('');
  }

  $('sent-list').addEventListener('click', async (ev) => {
    const del = ev.target.closest('[data-del]');
    if (del) {
      sentLog.splice(Number(del.dataset.del), 1);
      set(LOG_STORE, sentLog);
      renderSentLog();
      return;
    }
    const btn = ev.target.closest('[data-send]');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    const tpl = btn.dataset.send;
    const cfg = FOLLOWUPS[tpl];
    const entry = sentLog[i];
    if (!confirm(cfg.confirm(entry))) return;

    const msg = $('sent-list').querySelector(`[data-msg="${i}"]`);
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Sending…';
    msg.hidden = true;
    try {
      const data = await api(ENDPOINT_SEND, {
        method: 'POST',
        body: { template: tpl, email: entry.email, firstName: entry.firstName, orderNumber: entry.orderNumber },
      });
      entry[cfg.sentKey] = new Date().toISOString();
      set(LOG_STORE, sentLog);
      renderSentLog();
      // Bust the Orders cache so the row disappears over there on next look.
      if (tpl === 'followup' && data.archived) invalidateCache();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = original;
      msg.textContent = err.message;
      msg.className = 'ad-row-msg err';
      msg.hidden = false;
    }
  });

  /* ====================================================================
                              MANUAL SEND TAB
     ==================================================================== */
  const form = $('tracking-form');
  const flag = (id, bad) => { $(id).closest('.fl').classList.toggle('invalid', bad); return !bad; };
  ['t-email', 't-tracking'].forEach((id) => $(id).addEventListener('input', () => flag(id, false)));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = [flag('t-email', !isEmail($('t-email').value)), flag('t-tracking', !$('t-tracking').value.trim())];
    if (!ok.every(Boolean)) return;

    const entry = {
      email: $('t-email').value.trim(),
      firstName: $('t-first').value.trim(),
      orderNumber: $('t-order').value.trim(),
      carrier: $('t-carrier').value,
      trackingNumber: $('t-tracking').value.trim(),
      estimatedDelivery: $('t-eta').value.trim(),
      shippingAddress: $('t-address').value.trim(),
    };

    const btn = $('send-btn');
    const msg = $('send-msg');
    btn.disabled = true; btn.textContent = 'Sending…'; msg.hidden = true;
    try {
      const data = await api(ENDPOINT_SEND, { method: 'POST', body: { ...entry, template: 'tracking' } });
      sentLog.unshift({ ...entry, id: data.id, sentAt: new Date().toISOString() });
      set(LOG_STORE, sentLog);
      renderSentLog();
      form.reset();
      $('t-carrier').value = 'USPS';
      msg.textContent = `Tracking email sent to ${entry.email}.`;
      msg.className = 'ad-msg ok'; msg.hidden = false;
      invalidateCache(); // in case the order was in KV
    } catch (err) {
      msg.textContent = err.message;
      msg.className = 'ad-msg err'; msg.hidden = false;
    } finally {
      btn.disabled = false; btn.textContent = 'Send tracking email';
    }
  });

  /* ---------- go ---------- */
  if (adminKey) unlock(); else lock('');
})();

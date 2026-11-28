/* Admin email sender: tracking, lost-in-transit follow-up, refund approved.
   The log lives in this browser's localStorage only. */

(() => {
  const KEY_STORE = 'pawglow_admin_key';
  const LOG_STORE = 'pawglow_admin_tracking_log';
  const ENDPOINT = '/api/admin/send-email';

  const $ = (id) => document.getElementById(id);
  const get = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const esc = (v) => String(v == null ? '' : v).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const time = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const clock = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '');

  let adminKey = get(KEY_STORE, '');
  let log = get(LOG_STORE, []);

  /* ---------- post ---------- */
  async function send(payload) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { lock('That admin key was rejected. Try again.'); throw new Error('Invalid admin key'); }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  /* ---------- lock / unlock ---------- */
  function unlock() {
    $('lockscreen').hidden = true;
    $('app').hidden = false;
    $('lock-btn').hidden = false;
    render();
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
  const tabs = [['tab-send', 'pane-send'], ['tab-log', 'pane-log']];
  tabs.forEach(([t, p]) => $(t).addEventListener('click', () => {
    tabs.forEach(([t2, p2]) => {
      const on = t2 === t;
      $(t2).classList.toggle('on', on);
      $(t2).setAttribute('aria-selected', String(on));
      $(p2).hidden = !on;
    });
  }));

  /* ---------- send tracking ---------- */
  const form = $('tracking-form');
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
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
      const data = await send({ ...entry, template: 'tracking' });
      log.unshift({ ...entry, id: data.id, sentAt: new Date().toISOString() });
      set(LOG_STORE, log);
      render();
      form.reset();
      $('t-carrier').value = 'USPS';
      msg.textContent = `Tracking email sent to ${entry.email}.`;
      msg.className = 'ad-msg ok'; msg.hidden = false;
    } catch (err) {
      msg.textContent = err.message;
      msg.className = 'ad-msg err'; msg.hidden = false;
    } finally {
      btn.disabled = false; btn.textContent = 'Send tracking email';
    }
  });

  /* ---------- log ---------- */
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

  function render() {
    $('log-count').textContent = log.length;
    const list = $('log-list');
    if (!log.length) {
      list.innerHTML = `<p class="ad-empty">No tracking emails sent yet. Send one from the first tab and it'll appear here.</p>`;
      return;
    }
    list.innerHTML = log.map((e, i) => `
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

  $('log-list').addEventListener('click', async (ev) => {
    const del = ev.target.closest('[data-del]');
    if (del) {
      log.splice(Number(del.dataset.del), 1);
      set(LOG_STORE, log);
      render();
      return;
    }
    const btn = ev.target.closest('[data-send]');
    if (!btn) return;

    const i = Number(btn.dataset.i);
    const tpl = btn.dataset.send;
    const cfg = FOLLOWUPS[tpl];
    const entry = log[i];
    if (!confirm(cfg.confirm(entry))) return;

    const msg = $('log-list').querySelector(`[data-msg="${i}"]`);
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Sending…';
    msg.hidden = true;
    try {
      await send({ template: tpl, email: entry.email, firstName: entry.firstName, orderNumber: entry.orderNumber });
      entry[cfg.sentKey] = new Date().toISOString();
      set(LOG_STORE, log);
      render();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = original;
      msg.textContent = err.message;
      msg.className = 'ad-row-msg err';
      msg.hidden = false;
    }
  });

  /* ---------- go ---------- */
  if (adminKey) unlock(); else lock('');
})();

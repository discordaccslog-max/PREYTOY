/* Refund request flow: 4 steps, inline validation, then a real submission. */

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const BANK_DAYS = 14;
  const CREDIT = 50;
  const LAST_STEP = 4;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // values that also live in the store settings
  document.querySelectorAll('[data-rf]').forEach((el) => {
    const v = { returnsDays: STORE.returnsDays, bankDays: BANK_DAYS, credit: `$${CREDIT}` }[el.dataset.rf];
    if (v != null) el.textContent = v;
  });

  const steps = [...document.querySelectorAll('.rf-steps li')];
  const panels = [...document.querySelectorAll('.rf-panel')];
  let current = 1;

  function show(step) {
    const key = String(step);
    panels.forEach((p) => {
      const match = p.dataset.panel === key;
      p.hidden = !match;
      if (match && !reduced) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
    });
    const n = step === 'done' ? LAST_STEP + 1 : step;
    steps.forEach((li, i) => {
      const num = i + 1;
      li.classList.toggle('done', num < n);
      li.classList.toggle('active', num === n);
      li.setAttribute('aria-current', num === n ? 'step' : 'false');
    });
    if (step !== 1) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    const focusable = panels.find((p) => !p.hidden)?.querySelector('input, select, a, button');
    if (step !== 1) setTimeout(() => focusable?.focus({ preventScroll: true }), reduced ? 0 : 320);
  }

  /* ---- validation ---- */
  const field = (id) => $(id).closest('.fl');
  function setError(id, on) {
    field(id).classList.toggle('invalid', on);
    $(id).setAttribute('aria-invalid', String(on));
    return !on;
  }
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  const RULES = {
    1: () => setError('orderId', !$('orderId').value.trim()),
    2: () => {
      const ok = [
        setError('firstName', !$('firstName').value.trim()),
        setError('lastName', !$('lastName').value.trim()),
        setError('email', !isEmail($('email').value)),
      ];
      return ok.every(Boolean);
    },
    3: () => true, // reason is optional
    4: () => true,
  };

  // errors clear as soon as the customer starts fixing them
  ['orderId', 'firstName', 'lastName', 'email'].forEach((id) => {
    $(id).addEventListener('input', () => { if (field(id).classList.contains('invalid')) setError(id, false); });
  });

  /* ---- navigation ---- */
  document.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => {
    const from = Number(b.dataset.next);
    if (!RULES[from]()) {
      panels.find((p) => p.dataset.panel === String(from)).querySelector('.fl.invalid input, .fl.invalid select')?.focus();
      return;
    }
    current = from + 1;
    if (current === LAST_STEP) renderSummary();
    show(current);
  }));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => {
    current = Number(b.dataset.back) - 1;
    show(current);
  }));

  const values = () => ({
    orderNumber: $('orderId').value.trim(),
    firstName: $('firstName').value.trim(),
    lastName: $('lastName').value.trim(),
    email: $('email').value.trim(),
    reason: $('reason').value,
    website: $('rf-website') ? $('rf-website').value : '',
  });

  function renderSummary() {
    const v = values();
    $('rf-summary').innerHTML = [
      ['Order ID', v.orderNumber],
      ['Name', `${v.firstName} ${v.lastName}`],
      ['Email', v.email],
      ['Reason', v.reason || 'Not given'],
    ].map(([k, val]) => `<div><dt>${k}</dt><dd>${val.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</dd></div>`).join('');
  }

  /* ---- submit ---- */
  const submit = $('rf-submit');
  submit.addEventListener('click', async () => {
    const err = $('rf-submit-err');
    err.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Submitting…';
    try {
      const res = await fetch('/api/refund-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      show('done');
    } catch (e) {
      err.textContent = `${e.message}. Your request was not submitted — please try again, or email ${STORE.email}.`;
      err.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Submit Request';
    }
  });

  show(1);
});

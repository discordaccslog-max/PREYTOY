// Order persistence via Upstash Redis.
//
// Env var auto-detection (CRITICAL — marketplace integrations and legacy KV
// use different names, both must work out of the box):
//   1. UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN  (official Upstash)
//   2. KV_REST_API_URL + KV_REST_API_TOKEN                (legacy @vercel/kv)
//   3. Any *_REST_API_URL + matching *_REST_API_TOKEN     (prefixed marketplace)
//   4. Any *_URL containing "upstash.io" + matching *_TOKEN
//
// Degrades silently: when no env vars resolve, every function is a no-op so
// the rest of the flow (emails, admin send) keeps working.

const KEY_ORDER = (n) => `order:${n}`;
const KEY_INDEX = 'orders:index';

function pickEnv() {
  const env = process.env;
  // 1. Upstash official
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    return { url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN, matched: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'] };
  }
  // 2. Legacy KV
  if (env.KV_REST_API_URL && env.KV_REST_API_TOKEN) {
    return { url: env.KV_REST_API_URL, token: env.KV_REST_API_TOKEN, matched: ['KV_REST_API_URL', 'KV_REST_API_TOKEN'] };
  }
  // 3. Any *_REST_API_URL + matching *_REST_API_TOKEN
  for (const key of Object.keys(env)) {
    if (key.endsWith('_REST_API_URL')) {
      const prefix = key.slice(0, -'_REST_API_URL'.length);
      const tokenKey = `${prefix}_REST_API_TOKEN`;
      if (env[tokenKey]) return { url: env[key], token: env[tokenKey], matched: [key, tokenKey] };
    }
  }
  // 4. Any *_URL value containing upstash.io + matching *_TOKEN
  for (const key of Object.keys(env)) {
    if (key.endsWith('_URL') && typeof env[key] === 'string' && env[key].includes('upstash.io')) {
      const prefix = key.slice(0, -'_URL'.length);
      const tokenKey = `${prefix}_TOKEN`;
      if (env[tokenKey]) return { url: env[key], token: env[tokenKey], matched: [key, tokenKey] };
    }
  }
  return null;
}

let _client = null;
let _init = false;
function client() {
  if (_init) return _client;
  _init = true;
  const picked = pickEnv();
  if (!picked) return null;
  try {
    const { Redis } = require('@upstash/redis');
    _client = new Redis({ url: picked.url, token: picked.token });
  } catch (err) {
    console.error('orders: failed to initialise Upstash client:', err.message);
    _client = null;
  }
  return _client;
}

const enabled = () => client() !== null;

/** Never leaks values. Lists key NAMES that look relevant so the admin UI
    can show exactly what the server sees without exposing secrets. */
function diagnose() {
  const env = process.env;
  const names = [];
  for (const key of Object.keys(env)) {
    if (/_(REST_API_URL|REST_API_TOKEN|URL|TOKEN)$/.test(key) &&
        (/UPSTASH|KV|REDIS/i.test(key) || (env[key] && typeof env[key] === 'string' && env[key].includes('upstash.io')))) {
      names.push(key);
    }
  }
  const picked = pickEnv();
  return {
    detected: !!picked,
    matchedEnvKeys: picked ? picked.matched : [],
    matchingEnvKeys: names.sort(),
    expectedPairs: [
      ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
      ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
      ['<prefix>_REST_API_URL', '<prefix>_REST_API_TOKEN'],
      ['<any>_URL (containing upstash.io)', '<any>_TOKEN'],
    ],
  };
}

/** Normalises the checkout order into the admin-friendly shape. Keeps the
    original fields so the confirmation email still has what it needs. */
function normalise(order) {
  return {
    orderNumber: order.number,
    createdAt: order.placed ? Date.parse(order.placed) : Date.now(),
    customer: {
      firstName: order.first || '',
      lastName: order.last || '',
      email: order.email || '',
      phone: order.phone || '',
    },
    address: order.address || null,
    items: order.lines || [],
    addons: order.addons || [],
    shipping: order.ship || {},
    totals: order.totals || {},
    payment: order.payment || '',
    productTitle: order.productTitle || '',
    tracking: null,
    followUp: null,
  };
}

async function saveOrder(order) {
  const r = client();
  if (!r || !order || !order.number) return { ok: false, reason: 'disabled' };
  try {
    const record = normalise(order);
    await r.set(KEY_ORDER(order.number), record);
    await r.zadd(KEY_INDEX, { score: record.createdAt, member: order.number });
    return { ok: true };
  } catch (err) {
    console.error('saveOrder failed:', err.message);
    return { ok: false, reason: err.message };
  }
}

async function getOrder(orderNumber) {
  const r = client();
  if (!r || !orderNumber) return null;
  try {
    return await r.get(KEY_ORDER(orderNumber));
  } catch (err) {
    console.error('getOrder failed:', err.message);
    return null;
  }
}

/** Patch in place, merging new fields over existing ones. */
async function updateOrder(orderNumber, patch) {
  const r = client();
  if (!r || !orderNumber) return { ok: false, reason: 'disabled' };
  try {
    const current = await r.get(KEY_ORDER(orderNumber));
    if (!current) return { ok: false, reason: 'not found' };
    const next = { ...current, ...patch };
    await r.set(KEY_ORDER(orderNumber), next);
    return { ok: true, order: next };
  } catch (err) {
    console.error('updateOrder failed:', err.message);
    return { ok: false, reason: err.message };
  }
}

async function deleteOrder(orderNumber) {
  const r = client();
  if (!r || !orderNumber) return { ok: false, reason: 'disabled' };
  try {
    await Promise.all([
      r.del(KEY_ORDER(orderNumber)),
      r.zrem(KEY_INDEX, orderNumber),
    ]);
    return { ok: true };
  } catch (err) {
    console.error('deleteOrder failed:', err.message);
    return { ok: false, reason: err.message };
  }
}

async function listOrders({ limit = 100, offset = 0 } = {}) {
  const r = client();
  if (!r) return { orders: [], total: 0 };
  try {
    const cap = Math.min(Math.max(1, Number(limit) || 100), 500);
    const off = Math.max(0, Number(offset) || 0);
    const total = await r.zcard(KEY_INDEX);
    if (!total) return { orders: [], total: 0 };
    // zrange rev:true returns newest first
    const ids = await r.zrange(KEY_INDEX, off, off + cap - 1, { rev: true });
    if (!ids || !ids.length) return { orders: [], total };
    const keys = ids.map(KEY_ORDER);
    const records = await r.mget(...keys);
    const orders = records.filter(Boolean);
    return { orders, total };
  } catch (err) {
    console.error('listOrders failed:', err.message);
    return { orders: [], total: 0, error: err.message };
  }
}

module.exports = { enabled, diagnose, saveOrder, getOrder, updateOrder, deleteOrder, listOrders };

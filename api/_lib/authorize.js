// Authorize.net sandbox/production helper.
// Charges an opaqueData token from Accept.js so card numbers never touch
// our server. Returns { ok, transactionId, authCode, accountNumber } on
// approval, or { ok: false, error, errors[] } on decline/error.

const SANDBOX = 'https://apitest.authorize.net/xml/v1/request.api';
const PRODUCTION = 'https://api.authorize.net/xml/v1/request.api';

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const money = (n) => round2(n).toFixed(2);

function env() {
  return (process.env.AUTHORIZENET_ENV || 'sandbox').toLowerCase() === 'production' ? 'production' : 'sandbox';
}

function endpoint() {
  return env() === 'production' ? PRODUCTION : SANDBOX;
}

/** Public config safe for the browser (no transaction key). */
function publicConfig() {
  return {
    apiLoginID: process.env.AUTHORIZENET_API_LOGIN_ID || '',
    clientKey: process.env.AUTHORIZENET_CLIENT_KEY || '',
    env: env(),
    acceptJsUrl: env() === 'production'
      ? 'https://js.authorize.net/v1/Accept.js'
      : 'https://jstest.authorize.net/v1/Accept.js',
  };
}

function missingServerEnv() {
  const missing = [];
  if (!process.env.AUTHORIZENET_API_LOGIN_ID) missing.push('AUTHORIZENET_API_LOGIN_ID');
  if (!process.env.AUTHORIZENET_TRANSACTION_KEY) missing.push('AUTHORIZENET_TRANSACTION_KEY');
  return missing;
}

/** Trims the UTF-8 BOM that Authorize.net responses sometimes include. */
async function parseAuthorizeResponse(res) {
  const text = (await res.text()).replace(/^﻿/, '').trim();
  try { return JSON.parse(text); } catch { throw new Error('Authorize.net returned non-JSON'); }
}

/**
 * Submit an authCaptureTransaction using an opaque token from Accept.js.
 * `order` must include: amount, invoiceNumber, description, email, billTo{...}
 */
async function chargeOpaque({ opaqueData, order }) {
  const missing = missingServerEnv();
  if (missing.length) {
    const err = new Error(`Missing env vars: ${missing.join(', ')}`);
    err.code = 'NO_CREDENTIALS';
    throw err;
  }
  if (!opaqueData || !opaqueData.dataDescriptor || !opaqueData.dataValue) {
    const err = new Error('Payment token is missing');
    err.code = 'NO_TOKEN';
    throw err;
  }

  const payload = {
    createTransactionRequest: {
      merchantAuthentication: {
        name: process.env.AUTHORIZENET_API_LOGIN_ID,
        transactionKey: process.env.AUTHORIZENET_TRANSACTION_KEY,
      },
      refId: String(order.invoiceNumber || Date.now()).slice(0, 20),
      transactionRequest: {
        transactionType: 'authCaptureTransaction',
        amount: money(order.amount),
        payment: {
          opaqueData: {
            dataDescriptor: opaqueData.dataDescriptor,
            dataValue: opaqueData.dataValue,
          },
        },
        order: {
          invoiceNumber: String(order.invoiceNumber || '').slice(0, 20),
          description: String(order.description || '').slice(0, 255),
        },
        // Order matters: Authorize.net's XSD requires `customer` BEFORE `billTo`
        // BEFORE `shipTo`. The JSON API serializes to XML in the given key order.
        customer: order.email ? { email: order.email } : undefined,
        billTo: order.billTo || undefined,
        shipTo: order.shipTo || undefined,
      },
    },
  };

  const res = await fetch(endpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await parseAuthorizeResponse(res);
  const tr = data.transactionResponse || {};
  const topMessages = data.messages || {};

  // responseCode "1" = approved. Anything else is a decline or error.
  if (tr.responseCode === '1') {
    return {
      ok: true,
      transactionId: tr.transId,
      authCode: tr.authCode,
      accountNumber: tr.accountNumber, // masked last-4
      accountType: tr.accountType,
    };
  }

  // Build a readable error. transactionResponse.errors is what we want to
  // surface; fall back to the top-level messages when the token itself was
  // rejected before the transaction was even attempted.
  const errors = (tr.errors || []).map((e) => ({ code: e.errorCode, text: e.errorText }));
  if (!errors.length && Array.isArray(topMessages.message)) {
    topMessages.message.forEach((m) => errors.push({ code: m.code, text: m.text }));
  }
  return {
    ok: false,
    error: errors[0]?.text || 'Payment declined.',
    errors,
  };
}

module.exports = { chargeOpaque, publicConfig, missingServerEnv, env };

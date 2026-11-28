// GET /api/checkout/config — returns the public bits the Accept.js script
// needs (API Login ID + Public Client Key + sandbox/prod flag). No secrets.

const { publicConfig, missingServerEnv } = require('../_lib/authorize');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const cfg = publicConfig();
  const missingServer = missingServerEnv();
  const missingClient = cfg.clientKey ? [] : ['AUTHORIZENET_CLIENT_KEY'];
  const ready = cfg.apiLoginID && cfg.clientKey && !missingServer.length;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    apiLoginID: cfg.apiLoginID,
    clientKey: cfg.clientKey,
    env: cfg.env,
    acceptJsUrl: cfg.acceptJsUrl,
    ready,
    missing: [...missingServer, ...missingClient],
  });
};

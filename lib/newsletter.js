'use strict';

function configuration(env) {
  let origin;
  try { origin = new URL(env.SITE_URL).origin; } catch { return null; }
  const listId = Number(env.BREVO_LIST_ID);
  const templateId = Number(env.BREVO_DOI_TEMPLATE_ID);
  if (!env.BREVO_API_KEY || !Number.isSafeInteger(listId) || listId < 1 ||
      !Number.isSafeInteger(templateId) || templateId < 1) return null;
  if (!origin.startsWith('https://') && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return null;
  const challengeRequired = env.NODE_ENV === 'production';
  if (challengeRequired && (!env.TURNSTILE_SECRET_KEY || !env.TURNSTILE_SITE_KEY)) return null;
  return { origin, listId, templateId, key: env.BREVO_API_KEY, challengeRequired,
    challengeKey: env.TURNSTILE_SITE_KEY, challengeSecret: env.TURNSTILE_SECRET_KEY,
    whatsapp: env.BREVO_WHATSAPP_READY === 'true' };
}

function normalizePhone(value) {
  const input = String(value || '').trim();
  if (input.length > 32 || /[^+\d\s().-]/.test(input)) return null;
  let digits = input.replace(/\D/g, '');
  if (!input.startsWith('+')) {
    if ([10, 11].includes(digits.length)) digits = '55' + digits;
    else if (!/^55\d{10,11}$/.test(digits)) return null;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : null;
}

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (name.length < 2 || name.length > 100 || /[\x00-\x1f<>]/.test(name)) return null;
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
  const emailConsent = body.emailConsent === true;
  const whatsappConsent = body.whatsappConsent === true;
  if (!emailConsent && !whatsappConsent) return null;
  const phone = whatsappConsent ? normalizePhone(body.phone) : null;
  if (whatsappConsent && !phone) return null;
  return { name, email, phone, emailConsent, whatsappConsent };
}

function makeHandler({ env = process.env, fetchImpl = globalThis.fetch, now = Date.now } = {}) {
  // Best-effort local throttling; public deployments should also use Vercel's firewall.
  const attempts = new Map();
  return async function subscribe(req, res) {
    const send = (status, data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.statusCode = status;
      res.end(JSON.stringify(data));
    };
    const config = configuration(env);
    if (req.method === 'GET') return send(200, { enabled: !!config, whatsapp: !!config?.whatsapp, ...(config?.challengeRequired ? { challengeSiteKey: config.challengeKey } : {}) });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return send(405, { error: 'MÃ©todo nÃ£o permitido.' }); }
    if (!config) return send(503, { error: 'O cadastro ainda estÃ¡ sendo ativado. Tente novamente mais tarde.' });
    let origin;
    try { origin = new URL(req.headers.origin).origin; } catch { return send(403, { error: 'Origem nÃ£o autorizada.' }); }
    const local = env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (origin !== config.origin && !local) return send(403, { error: 'Origem nÃ£o autorizada.' });
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return send(415, { error: 'Formato invÃ¡lido.' });
    let body;
    try {
      if (req.body !== undefined) {
        if (Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) > 4096) throw new Error();
        body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      } else {
        const chunks = []; let bytes = 0;
        for await (const chunk of req) { bytes += Buffer.byteLength(chunk); if (bytes > 4096) throw new Error(); chunks.push(Buffer.from(chunk)); }
        body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      }
    } catch { return send(400, { error: 'NÃ£o foi possÃ­vel ler o cadastro.' }); }
    if (body?.website) return send(400, { error: 'NÃ£o foi possÃ­vel processar o cadastro.' });
    const contact = validate(body);
    if (!contact) return send(400, { error: 'Confira nome, e-mail, canais escolhidos e nÃºmero de WhatsApp.' });
    if (contact.whatsappConsent && !config.whatsapp) return send(503, { error: 'O WhatsApp ainda estÃ¡ sendo ativado. VocÃª pode escolher receber por e-mail.' });
    const timestamp = now();
    for (const [id, entry] of attempts) if (entry.until <= timestamp) attempts.delete(id);
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const attempt = attempts.get(ip) || { count: 0, until: timestamp + 600000 };
    if (attempt.count >= 5 || (!attempts.has(ip) && attempts.size >= 1000)) { res.setHeader('Retry-After', '600'); return send(429, { error: 'Aguarde alguns minutos antes de tentar novamente.' }); }
    attempt.count++; attempts.set(ip, attempt);
    if (config.challengeRequired) {
      const token = typeof body.challengeToken === 'string' ? body.challengeToken : '';
      if (!token || token.length > 2048) return send(400, { error: 'Conclua a verificação de segurança e tente novamente.' });
      try {
        const verification = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ secret: config.challengeSecret, response: token }),
          signal: AbortSignal.timeout(10000)
        });
        const result = verification.ok ? await verification.json() : {};
        if (result.success !== true || result.hostname !== new URL(config.origin).hostname || result.action !== 'newsletter')
          return send(400, { error: 'A verificação de segurança expirou ou falhou. Tente novamente.' });
      } catch { return send(503, { error: 'A verificação de segurança está indisponível. Tente novamente mais tarde.' }); }
    }
    const attributes = { LUCCA_NOME: contact.name, LUCCA_EMAIL: contact.emailConsent,
      LUCCA_WHATSAPP: contact.whatsappConsent, LUCCA_CONSENT_AT: new Date(timestamp).toISOString(),
      LUCCA_FONTE: 'site-lucca-v1' };
    if (contact.phone) attributes.WHATSAPP = contact.phone;
    try {
      const response = await fetchImpl('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
        method: 'POST', headers: { 'api-key': config.key, 'Content-Type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ email: contact.email, includeListIds: [config.listId], templateId: config.templateId,
          redirectionUrl: config.origin + '/cadastro-confirmado', attributes, contactPixelTrackingConsent: false }),
        signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) return send(502, { error: 'NÃ£o foi possÃ­vel concluir o pedido agora. Tente novamente mais tarde.' });
      return send(202, { message: 'Pedido recebido. Confira seu e-mail e clique no link para confirmar o cadastro. Verifique tambÃ©m a pasta de spam.' });
    } catch { return send(502, { error: 'O serviÃ§o de cadastro estÃ¡ indisponÃ­vel no momento. Tente novamente mais tarde.' }); }
  };
}
module.exports = { makeHandler, configuration, validate, normalizePhone };

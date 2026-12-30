'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeHandler, normalizePhone } = require('../lib/newsletter');
const env = { SITE_URL: 'https://lucca.example', BREVO_API_KEY: 'test-key', BREVO_LIST_ID: '11', BREVO_DOI_TEMPLATE_ID: '22', BREVO_WHATSAPP_READY: 'true', NODE_ENV: 'test' };
const valid = { name: 'Pessoa de teste', email: ' Pessoa@example.com ', phone: '(11) 99999-9999', emailConsent: true, whatsappConsent: true };
async function call(handler, body = valid, overrides = {}) {
  const req = { method: 'POST', headers: { origin: env.SITE_URL, 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.1' }, body, ...overrides };
  let data; const res = { headers: {}, setHeader(k,v) { this.headers[k] = v; }, end(raw) { data = JSON.parse(raw); } };
  await handler(req, res); return { code: res.statusCode, data, headers: res.headers };
}
test('stores selected channels through DOI, with confirmation and no unselected phone', async () => {
  let payload; let headers;
  const handler = makeHandler({ env, now: () => 0, fetchImpl: async (url, options) => {
    assert.equal(url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation'); payload = JSON.parse(options.body); headers = options.headers;
    return { ok: true };
  } });
  const result = await call(handler);
  assert.equal(result.code, 202); assert.match(result.data.message, /confirmar/);
  assert.equal(payload.email, 'pessoa@example.com'); assert.equal(payload.attributes.WHATSAPP, '+5511999999999');
  assert.equal(payload.attributes.LUCCA_EMAIL, true); assert.equal(payload.attributes.LUCCA_WHATSAPP, true);
  assert.equal(payload.attributes.LUCCA_CONSENT_AT, '1970-01-01T00:00:00.000Z');
  assert.deepEqual(payload.includeListIds, [11]); assert.equal(payload.templateId, 22);
  assert.equal(payload.redirectionUrl, 'https://lucca.example/cadastro-confirmado'); assert.equal(payload.contactPixelTrackingConsent, false);
  assert.equal(headers['api-key'], env.BREVO_API_KEY); assert.ok(!JSON.stringify(result).includes(env.BREVO_API_KEY));
  await call(handler, { ...valid, whatsappConsent: false }); assert.ok(!('WHATSAPP' in payload.attributes));
});
test('rejects invalid consent, email, phone, body and cross-origin submissions before sending', async () => {
  let calls = 0; const handler = makeHandler({ env, fetchImpl: async () => { calls++; return { ok: true }; } });
  for (const body of [null, [], { ...valid, emailConsent: false, whatsappConsent: false }, { ...valid, email: 'not-email' }, { ...valid, phone: '123' }, { ...valid, website: 'bot' }, { ...valid, name: 'x'.repeat(5000) }]) assert.equal((await call(handler, body)).code, 400);
  assert.equal((await call(handler, valid, { headers: { origin: 'https://other.example', 'content-type': 'application/json' } })).code, 403);
  assert.equal((await call(handler, valid, { headers: { origin: env.SITE_URL, 'content-type': 'text/plain' } })).code, 415);
  assert.equal(calls, 0);
});
test('unconfigured status is honest; WhatsApp remains disabled until authorized', async () => {
  const handler = makeHandler({ env: {} });
  assert.deepEqual((await call(handler, undefined, { method: 'GET' })).data, { enabled: false, whatsapp: false });
  assert.equal((await call(handler)).code, 503);
  const emailOnly = makeHandler({ env: { ...env, BREVO_WHATSAPP_READY: 'false' } });
  assert.equal((await call(emailOnly)).code, 503);
});
test('provider failures never produce fake success or expose provider error text', async () => {
  const failure = makeHandler({ env, fetchImpl: async () => ({ ok: false }) }); assert.equal((await call(failure)).code, 502);
  const timeout = makeHandler({ env, fetchImpl: async () => { throw new Error('secret-provider-error'); } });
  const result = await call(timeout); assert.equal(result.code, 502); assert.ok(!JSON.stringify(result).includes('secret-provider-error'));
});
test('throttle limits repeat requests without forwarding another email', async () => {
  let count = 0; const handler = makeHandler({ env, fetchImpl: async () => { count++; return { ok: true }; } });
  for (let i = 0; i < 5; i++) assert.equal((await call(handler)).code, 202);
  assert.equal((await call(handler)).code, 429); assert.equal(count, 5);
});
test('normalizes Brazilian and explicit international phone numbers', () => {
  assert.equal(normalizePhone('11 99999-9999'), '+5511999999999');
  assert.equal(normalizePhone('+44 7700 900123'), '+447700900123');
  assert.equal(normalizePhone('abc+5511999999999'), null);
});
const production = { ...env, NODE_ENV: 'production', TURNSTILE_SITE_KEY: 'public-test-key', TURNSTILE_SECRET_KEY: 'private-test-secret' };
test('production signup stays closed without antirrobot configuration', async () => {
  const handler = makeHandler({ env: { ...env, NODE_ENV: 'production' } });
  assert.equal((await call(handler)).code, 503);
  assert.deepEqual((await call(handler, undefined, {method:'GET'})).data, {enabled:false,whatsapp:false});
});
test('production verifies challenge success, hostname and action before Brevo', async () => {
  for (const outcome of [{success:false}, {success:true,hostname:'other.example',action:'newsletter'}, {success:true,hostname:'lucca.example',action:'other'}, {success:true,hostname:'lucca.example',action:'newsletter'}]) {
    let sends=0;
    const handler=makeHandler({env:production,fetchImpl:async (url,options)=>{
      if (url.includes('siteverify')) { assert.equal(JSON.parse(options.body).secret,production.TURNSTILE_SECRET_KEY); return {ok:true,json:async()=>outcome}; }
      sends++;return {ok:true};
    }});
    assert.equal((await call(handler)).code,400);
    const result=await call(handler,{...valid,challengeToken:'single-use-token'});
    const allowed=outcome.success && outcome.hostname==='lucca.example' && outcome.action==='newsletter';
    assert.equal(result.code,allowed?202:400);assert.equal(sends,allowed?1:0);
    const status=await call(handler,undefined,{method:'GET'});
    assert.equal(status.data.challengeSiteKey,production.TURNSTILE_SITE_KEY);
    assert.ok(!JSON.stringify(status).includes(production.TURNSTILE_SECRET_KEY));
  }
});
test('verification outage never forwards a signup',async()=>{
  const handler=makeHandler({env:production,fetchImpl:async()=>{throw new Error('private-test-secret');}});
  const result=await call(handler,{...valid,challengeToken:'single-use-token'});
  assert.equal(result.code,503);assert.ok(!JSON.stringify(result).includes('private-test-secret'));
});

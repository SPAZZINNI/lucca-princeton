'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const os=require('node:os');
const{createLocalSetup}=require('../scripts/local-setup');
async function call(handler,{method='GET',host='127.0.0.1:8766',origin='http://127.0.0.1:8766',body=''}={}){let html;const req={method,headers:{host,origin,'content-type':'application/x-www-form-urlencoded'},async *[Symbol.asyncIterator](){yield Buffer.from(body);}};const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(value){html=value;}};await handler(req,res);return{code:res.statusCode,html,headers:res.headers};}
test('local secret intake rejects non-local hosts, cross-origin posts and invalid nonce',async()=>{
 const handler=createLocalSetup({nonce:'a'.repeat(64)});
 assert.equal((await call(handler,{host:'evil.example'})).code,403);
 assert.equal((await call(handler,{method:'POST',origin:'https://evil.example'})).code,403);
 assert.equal((await call(handler,{method:'POST',origin:'null'})).code,403);
 assert.equal((await call(handler,{method:'POST',body:'nonce=incorrect'})).code,403);
 assert.equal((await call(handler,{method:'POST',body:'nonce='+encodeURIComponent('é'.repeat(64))})).code,403);
});
test('Turnstile intake validates both keys and preserves the Brevo configuration',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lucca-turnstile-test-'));const file=path.join(dir,'.env.local');
 const nonce='c'.repeat(64),site='TEST_SITE_'+'x'.repeat(30),secret='TEST_SECRET_'+'y'.repeat(30);
 try{
  fs.writeFileSync(file,'BREVO_API_KEY=existing_test_key\n');const handler=createLocalSetup({envFile:file,nonce});
  const invalid=await call(handler,{method:'POST',body:new URLSearchParams({nonce,service:'turnstile',turnstileSite:site}).toString()});
  assert.equal(invalid.code,400);assert.equal(fs.readFileSync(file,'utf8'),'BREVO_API_KEY=existing_test_key\n');
  const result=await call(handler,{method:'POST',body:new URLSearchParams({nonce,service:'turnstile',turnstileSite:site,turnstileSecret:secret}).toString()});
  assert.equal(result.code,200);assert.ok(!result.html.includes(secret));
  const saved=fs.readFileSync(file,'utf8');assert.ok(saved.includes('TURNSTILE_SECRET_KEY='+secret));assert.ok(saved.includes('BREVO_API_KEY=existing_test_key'));
  assert.ok(!(await call(handler)).html.includes(secret));
 }finally{fs.unlinkSync(file);fs.rmdirSync(dir);}
});
test('local key stays in ignored configuration and is never echoed in responses',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lucca-setup-test-'));const file=path.join(dir,'.env.local');
 const nonce='b'.repeat(64),key='TEST_ONLY_NOT_A_REAL_KEY_'+'x'.repeat(40);
 try{
  fs.writeFileSync(file,'SITE_URL=https://example.com\n');const handler=createLocalSetup({envFile:file,nonce});
  const result=await call(handler,{method:'POST',body:new URLSearchParams({nonce,key}).toString()});
  assert.equal(result.code,200);assert.ok(!result.html.includes(key));assert.equal(result.headers['Cache-Control'],'no-store');
  const saved=fs.readFileSync(file,'utf8');assert.ok(saved.includes('BREVO_API_KEY='+key));assert.ok(saved.includes('SITE_URL=https://example.com'));
  const page=await call(handler);assert.ok(!page.html.includes(key));assert.match(page.headers['Content-Security-Policy'],/frame-ancestors 'none'/);
  assert.equal(page.headers['Referrer-Policy'],'same-origin');
 }finally{fs.unlinkSync(file);fs.rmdirSync(dir);}
});

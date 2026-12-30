'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {makeHandler,validate,configuration}=require('../lib/content');
const env={SUPABASE_URL:'https://project-test.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',SITE_URL:'https://lucca.example',NODE_ENV:'production'};
const id='11111111-1111-4111-8111-111111111111';
const entry={kind:'news',title:'Notícia de teste',body:'Texto sem interpretação de HTML.',event_date:'2026-12-30',venue:'',school:'',media_path:'',poster_path:'',status:'draft'};
async function call(handler,opts={}){let data;const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(text){data=JSON.parse(text);}};await handler({url:'/api/content',method:'GET',headers:{},...opts},res);return{code:res.statusCode,data,headers:res.headers};}
test('config never exposes secret keys and is unavailable without real configuration',async()=>{
 assert.equal(configuration({...env,SUPABASE_PUBLISHABLE_KEY:'sb_secret_not-public'}),null);
 assert.equal(configuration({...env,SUPABASE_URL:'https://evil.example'}),null);
 const result=await call(makeHandler({env:{}}),{url:'/api/content?config=1'});assert.deepEqual(result.data,{enabled:false});
});
test('public feed always queries published entries; private view requires authorization',async()=>{
 const routes=[];const handler=makeHandler({env,fetchImpl:async(url)=>{routes.push(url);return{ok:true,json:async()=>[]};}});
 assert.equal((await call(handler)).code,200);assert.match(routes[0],/status=eq.published/);
 assert.equal((await call(handler,{url:'/api/content?view=admin'})).code,401);assert.equal(routes.length,1);
});
test('valid session without administrator membership cannot read or change content',async()=>{
 const routes=[];const handler=makeHandler({env,fetchImpl:async(url)=>{routes.push(url);return{ok:true,json:async()=>url.endsWith('/user')?{id}:[]};}});
 for(const method of ['GET','POST','PATCH'])assert.equal((await call(handler,{method,url:'/api/content?view=admin',headers:{authorization:'Bearer user-token'},body:entry})).code,403);
 assert.ok(routes.every(url=>!url.includes('site_entries')));
});
test('administrator writes require matching origin, valid fields and exact revision',async()=>{
 let writes=0;const handler=makeHandler({env,fetchImpl:async(url,options)=>{
  if(url.endsWith('/user'))return{ok:true,json:async()=>({id})};if(url.includes('admin_members'))return{ok:true,json:async()=>[{user_id:id}]};
  writes++;assert.equal(options.method,'PATCH');assert.match(url,/updated_at=eq\./);return{ok:true,json:async()=>[]};
 }});
 const headers={authorization:'Bearer user-token',origin:env.SITE_URL,'content-type':'application/json'};
 assert.equal((await call(handler,{method:'POST',headers:{...headers,origin:'https://other.example'},body:entry})).code,403);
 assert.equal((await call(handler,{method:'POST',headers,body:{...entry,media_path:'javascript:alert(1)'}})).code,400);
 assert.equal((await call(handler,{method:'PATCH',headers,body:{...entry,id,updated_at:'2026-12-30T00:00:00.000Z'}})).code,409);assert.equal(writes,1);
});
test('validates dates and local media paths; ignores attempts to assign ownership',()=>{
 assert.equal(validate({...entry,event_date:'2026-02-30'}),null);
 assert.equal(validate({...entry,media_path:'/media/../private.mp4'}),null);
 assert.equal(validate({...entry,media_path:'//other.example/test.mp4'}),null);
 assert.equal(validate({...entry,user_id:'forged'}).user_id,undefined);
});

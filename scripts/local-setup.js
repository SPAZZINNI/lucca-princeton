'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomBytes,timingSafeEqual}=require('node:crypto');
function createLocalSetup({envFile=path.resolve(__dirname,'../.env.local'),nonce=randomBytes(32).toString('hex')}={}) {
 return async function setup(req,res){
  const send=(status,text)=>{res.statusCode=status;res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");res.end(text);};
  const host=req.headers.host || '';
  if(!/^(127\.0\.0\.1|localhost):\d+$/.test(host))return send(403,'Acesso permitido somente na prévia local.');
  if(req.method==='GET')return send(200,`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Configuração local | Lucca</title><link rel="stylesheet" href="/admin/styles.css"></head><body><main><section id="login"><p class="eyebrow">Somente neste computador</p><h1>Conectar a Brevo.</h1><p>Cole aqui a chave que você criou na Brevo. Ela será salva apenas no arquivo local de configuração, fora do Git. Não envie a chave pelo chat.</p><form action="/__setup" method="post" autocomplete="off"><input type="hidden" name="nonce" value="${nonce}"><label for="key">Chave API Brevo</label><input id="key" name="key" type="password" required minlength="32" maxlength="512" autocomplete="off" spellcheck="false"><button type="submit">Salvar chave neste computador</button></form><p>Nenhum e-mail ou WhatsApp será enviado por esta página.</p><h2>Proteção do cadastro</h2><p>Depois de criar o widget na Cloudflare, salve as duas chaves aqui. Não envie a chave secreta pelo chat.</p><form action="/__setup" method="post" autocomplete="off"><input type="hidden" name="nonce" value="${nonce}"><input type="hidden" name="service" value="turnstile"><label for="turnstileSite">Chave do site Turnstile</label><input id="turnstileSite" name="turnstileSite" required minlength="20" maxlength="512" autocomplete="off" spellcheck="false"><label for="turnstileSecret">Chave secreta Turnstile</label><input id="turnstileSecret" name="turnstileSecret" type="password" required minlength="20" maxlength="512" autocomplete="off" spellcheck="false"><button type="submit">Salvar proteção neste computador</button></form><a href="/admin/">Voltar ao painel</a></section></main></body></html>`);
  if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return send(405,'Método não permitido.');}
  if(req.headers.origin!=='http://'+host || !/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type'] || ''))return send(403,'Pedido inválido. Reabra a configuração local.');
  let body;
  try{let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>2048)throw new Error();}body=new URLSearchParams(raw);}catch{return send(400,'Não foi possível ler a configuração.');}
  const received=body.get('nonce') || '';
  if(Buffer.byteLength(received)!==Buffer.byteLength(nonce) || !timingSafeEqual(Buffer.from(received),Buffer.from(nonce)))return send(403,'Sessão inválida. Reabra a configuração local.');
  const key=(body.get('key') || '').trim();
  const turnstileSite=(body.get('turnstileSite') || '').trim();
  const turnstileSecret=(body.get('turnstileSecret') || '').trim();
  const settings=body.get('service')==='turnstile'
   ? {TURNSTILE_SITE_KEY:turnstileSite,TURNSTILE_SECRET_KEY:turnstileSecret}
   : {BREVO_API_KEY:key,BREVO_SENDER_EMAIL:'lucca.cardoso.arte@gmail.com'};
  if(body.get('service')!=='turnstile' && !/^[A-Za-z0-9_-]{32,512}$/.test(key))return send(400,'Confira a chave copiada da Brevo.');
  if(Object.values(settings).some(value=>!(/^[A-Za-z0-9_-]{20,512}$/.test(value)||value==='lucca.cardoso.arte@gmail.com')))return send(400,'Confira as chaves copiadas e tente novamente.');
  try{
   let text=fs.existsSync(envFile)?fs.readFileSync(envFile,'utf8'):'';
   for(const [name,value]of Object.entries(settings)){
    const pattern=new RegExp('^'+name+'=.*$','m');text=pattern.test(text)?text.replace(pattern,()=>name+'='+value):text.trimEnd()+'\n'+name+'='+value+'\n';
   }
   fs.writeFileSync(envFile,text,{mode:0o600});
   return send(200,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Configuração salva</title><link rel="stylesheet" href="/admin/styles.css"><main><h1>Chave salva localmente.</h1><p>Avise no chat que concluiu esta etapa. A integração ainda será verificada antes da ativação.</p><a href="/admin/">Voltar ao painel</a></main></html>');
  }catch{return send(500,'Não foi possível salvar a configuração. Nenhuma chave é exibida nesta página.');}
 };
}
module.exports={createLocalSetup};

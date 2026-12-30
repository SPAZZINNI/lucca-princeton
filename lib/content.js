'use strict';
const fields = 'id,kind,title,body,event_date,venue,school,media_path,poster_path,status,updated_at';
function configuration(env) {
  try {
    const url = new URL(env.SUPABASE_URL);
    const key = env.SUPABASE_PUBLISHABLE_KEY || '';
    if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) || url.pathname !== '/' || url.username || url.password || url.port) return null;
    // Never publish a service-role JWT or a Supabase secret key.
    if (!key.startsWith('sb_publishable_')) return null;
    return { url: url.origin, key };
  } catch { return null; }
}
function validate(body) {
  if (!body || Array.isArray(body) || typeof body !== 'object') return null;
  const out = {};
  for (const [field, max] of Object.entries({ title:160, body:10000, venue:180, school:250, media_path:500, poster_path:500 })) {
    if (typeof body[field] !== 'string') return null;
    out[field] = body[field].trim();
    if (out[field].length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(out[field])) return null;
  }
  if (!out.title || !out.body || !['news','event','presentation'].includes(body.kind) || !['draft','published','archived'].includes(body.status)) return null;
  for (const field of ['media_path','poster_path']) if (out[field] && (!/^\/(?:media|site-cinematografico\/media)\/[a-zA-Z0-9/_\-.]+$/.test(out[field]) || out[field].includes('..'))) return null;
  if (out.media_path && !/\.(mp4|jpg|jpeg|png|webp)$/i.test(out.media_path)) return null;
  if (out.poster_path && !/\.(jpg|jpeg|png|webp)$/i.test(out.poster_path)) return null;
  if (body.event_date !== '' && (typeof body.event_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.event_date) || !Number.isFinite(Date.parse(body.event_date)) || new Date(body.event_date).toISOString().slice(0,10) !== body.event_date)) return null;
  return {...out,kind:body.kind,status:body.status,event_date:body.event_date || null};
}
function makeHandler({env=process.env,fetchImpl=globalThis.fetch}={}) {
  return async function content(req,res) {
    const send=(code,data)=>{res.statusCode=code;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(data));};
    const config=configuration(env);
    const url=new URL(req.url || '/api/content','https://local.invalid');
    if (url.searchParams.get('config')==='1' && req.method==='GET') return send(200,config?{enabled:true,url:config.url,key:config.key}:{enabled:false});
    if (!config) return send(503,{error:'O painel ainda está em configuração.'});
    if (!['GET','POST','PATCH'].includes(req.method)) {res.setHeader('Allow','GET, POST, PATCH');return send(405,{error:'Método não permitido.'});}
    const admin=req.method!=='GET' || url.searchParams.get('view')==='admin';
    let token=config.key;
    async function api(route,method='GET',body) {
      return fetchImpl(config.url+route,{method,headers:{apikey:config.key,...(admin?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',Prefer:'return=representation'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000)});
    }
    try {
      if (admin) {
        token=(req.headers.authorization || '').replace(/^Bearer /,'');
        if (!token || token===config.key || token.length>10000) return send(401,{error:'Entre com sua conta de administrador.'});
        const identity=await api('/auth/v1/user');
        if (!identity.ok) return send(401,{error:'Sua sessão expirou. Entre novamente.'});
        const user=await identity.json();
        if (!/^[0-9a-f-]{36}$/i.test(user.id || '')) return send(401,{error:'Sessão inválida.'});
        const permission=await api('/rest/v1/admin_members?select=user_id&user_id=eq.'+user.id);
        if (!permission.ok || !(await permission.json()).some(row=>row.user_id===user.id)) return send(403,{error:'Sua conta não tem permissão para administrar o site.'});
      }
      if (req.method==='GET') {
        const response=await api('/rest/v1/site_entries?select='+fields+(admin?'':'&status=eq.published')+'&order=event_date.desc.nullslast,created_at.desc&limit=500');
        if (!response.ok) throw new Error();
        return send(200,{entries:await response.json()});
      }
      let origin;
      try {origin=new URL(req.headers.origin).origin;} catch {return send(403,{error:'Origem inválida.'});}
      const local=env.NODE_ENV!=='production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (!local && origin!==new URL(env.SITE_URL).origin) return send(403,{error:'Origem inválida.'});
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return send(415,{error:'Formato inválido.'});
      let body;
      try {
        if (req.body!==undefined) {const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(Buffer.byteLength(raw)>16000)throw new Error();body=JSON.parse(raw);}
        else {let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>16000)throw new Error();}body=JSON.parse(raw);}
      } catch {return send(400,{error:'Não foi possível ler o conteúdo.'});}
      const entry=validate(body);if(!entry)return send(400,{error:'Confira os campos do conteúdo.'});
      let route='/rest/v1/site_entries';
      if(req.method==='PATCH'){
        if(!/^[0-9a-f-]{36}$/i.test(body.id || '') || !/^\d{4}-\d{2}-\d{2}T[\d:.+Z-]+$/.test(body.updated_at || '')) return send(400,{error:'Referência do conteúdo inválida.'});
        route+='?id=eq.'+body.id+'&updated_at=eq.'+encodeURIComponent(body.updated_at);
      }
      const response=await api(route,req.method,entry);
      if(!response.ok)throw new Error();
      const saved=await response.json();
      if(!saved.length)return send(409,{error:'Este conteúdo mudou em outra sessão. Atualize a lista antes de editar.'});
      return send(200,{entry:saved[0]});
    }catch{return send(502,{error:'Não foi possível acessar o conteúdo agora. Tente novamente.'});}
  };
}
module.exports={configuration,validate,makeHandler};

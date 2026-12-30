import { createClient } from '@supabase/supabase-js';
const $=id=>document.getElementById(id);
let client,session,entries=[],editing=null;
const names={news:'Notícia',event:'Agenda',presentation:'Apresentação',draft:'Rascunho',published:'Publicado',archived:'Arquivado'};
async function api(method='GET',body){
 const response=await fetch('/api/content?view=admin',{method,headers:{Authorization:'Bearer '+session.access_token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store'});
 const data=await response.json();if(!response.ok)throw new Error(data.error || 'Não foi possível concluir a operação.');return data;
}
function render(){
 $('entries').replaceChildren();
 const selected=entries.filter(item=>$('filter').value==='all'||item.kind===$('filter').value);
 $('listStatus').textContent=selected.length?`${selected.length} conteúdo(s)`:'Nenhum conteúdo nesta seleção.';
 for(const item of selected){const article=document.createElement('article');article.className='entry';const meta=document.createElement('p');meta.textContent=`${names[item.kind]} · ${names[item.status]}${item.event_date?' · '+item.event_date.split('-').reverse().join('/'):''}`;const title=document.createElement('h3');title.textContent=item.title;const edit=document.createElement('button');edit.type='button';edit.textContent='Editar';edit.addEventListener('click',()=>openEditor(item));article.append(meta,title,edit);$('entries').append(article);}
}
async function load(){entries=(await api()).entries;render();}
function openEditor(item=null){editing=item;$('editor').reset();$('editorTitle').textContent=item?'Editar conteúdo':'Novo conteúdo';for(const key of ['kind','title','body','event_date','venue','school','media_path','poster_path','status'])if(item)$(key).value=item[key]||'';$('saveStatus').textContent='';$('editor').hidden=false;$('title').focus();}
async function enter(next){
 session=next;
 if(!session){$('workspace').hidden=true;$('login').hidden=false;$('logout').hidden=true;entries=[];$('entries').replaceChildren();$('editor').hidden=true;return;}
 try{await load();$('login').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;}
 catch(error){$('loginStatus').textContent=error.message;$('workspace').hidden=true;$('login').hidden=false;await client.auth.signOut();}
}
$('loginForm').addEventListener('submit',async event=>{event.preventDefault();$('loginButton').disabled=true;try{const {error}=await client.auth.signInWithOtp({email:$('email').value.trim(),options:{shouldCreateUser:false,emailRedirectTo:location.origin+'/admin/'}});if(error)throw error;$('loginStatus').textContent='Se este e-mail estiver autorizado, você receberá um link de acesso. Confira também o spam.';}catch{$('loginStatus').textContent='Não foi possível solicitar o acesso. Confira a configuração e tente novamente.';}finally{$('loginButton').disabled=false;}});
$('logout').addEventListener('click',async()=>{await client.auth.signOut();await enter(null);});
$('newEntry').addEventListener('click',()=>openEditor());$('filter').addEventListener('change',render);$('cancel').addEventListener('click',()=>{$('editor').hidden=true;});
$('editor').addEventListener('submit',async event=>{
 event.preventDefault();if(!session)return;
 if($('status').value==='published' && !window.confirm('Publicar este conteúdo no site? Nenhuma mensagem será enviada à lista.'))return;
 $('save').disabled=true;$('saveStatus').textContent='Salvando…';
 const data=Object.fromEntries(new FormData($('editor')));
 if(editing){data.id=editing.id;data.updated_at=editing.updated_at;}
 try{const result=await api(editing?'PATCH':'POST',data);editing=result.entry;$('saveStatus').textContent='Conteúdo salvo.';await load();}catch(error){$('saveStatus').textContent=error.message;}finally{$('save').disabled=false;}
});
async function boot(){
 try{
  const response=await fetch('/api/content?config=1',{cache:'no-store'});if(!response.ok)throw new Error();const config=await response.json();if(!config.enabled)throw new Error();
  client=createClient(config.url,config.key,{auth:{flowType:'pkce',storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  $('email').disabled=false;$('loginButton').disabled=false;$('loginStatus').textContent='O acesso é exclusivo às contas autorizadas.';
  client.auth.onAuthStateChange((_event,next)=>{setTimeout(()=>enter(next),0);});
  const {data}=await client.auth.getSession();await enter(data.session);
  const media=await fetch('/admin/media.json').then(r=>r.json());for(const item of media){const option=document.createElement('option');option.value=item;$('mediaPaths').append(option);if(!item.endsWith('.mp4'))$('posterPaths').append(option.cloneNode());}
 }catch{$('loginStatus').textContent='O painel ainda está sendo configurado. O acesso será liberado após a conexão da conta e a autorização do administrador.';}
}
boot();

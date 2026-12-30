(() => {
 'use strict';
 const labels={news:'Notícias',event:'Agenda',presentation:'Novos registros'};
 const dates=new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 fetch('/api/content',{cache:'no-store'}).then(async response=>{
  if(!response.ok)return;
  const {entries}=await response.json();if(!Array.isArray(entries))return;
  for(const [kind,title] of Object.entries(labels)){
   const rows=entries.filter(item=>item.kind===kind && item.status==='published');if(!rows.length)continue;
   const section=document.createElement('section');section.className='content-feed wrap';const heading=document.createElement('h2');heading.textContent=title;section.append(heading);
   for(const item of rows){
    const article=document.createElement('article');article.className='content-feed-entry';
    const h=document.createElement('h3');h.textContent=item.title;article.append(h);
    const facts=[item.event_date?dates.format(new Date(item.event_date+'T12:00:00Z')):'',item.venue,item.school].filter(Boolean);
    if(facts.length){const meta=document.createElement('p');meta.className='content-feed-meta';meta.textContent=facts.join(' · ');article.append(meta);}
    const text=document.createElement('p');text.className='content-feed-body';text.textContent=item.body;article.append(text);
    const allowed=path=>typeof path==='string' && /^\/(?:media|site-cinematografico\/media)\/[a-zA-Z0-9/_\-.]+$/.test(path) && !path.includes('..');
    if(allowed(item.media_path)){
     if(item.media_path.endsWith('.mp4')){const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';video.src=item.media_path;if(allowed(item.poster_path))video.poster=item.poster_path;video.setAttribute('aria-label',item.title);video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();}));article.append(video);}
     else if(/\.(jpg|jpeg|png|webp)$/i.test(item.media_path)){const image=document.createElement('img');image.src=item.media_path;image.alt=item.title;image.loading='lazy';article.append(image);}
    }
    section.append(article);
   }
   const anchor=document.getElementById(kind==='presentation'?'movimento':'noticias');
   if(anchor)anchor.after(section);
  }
 }).catch(()=>{});
})();

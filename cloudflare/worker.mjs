import { renderPage, initialContent, schema, seo, assetVersion } from './generated.mjs';
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const isHTTPSOrigin=value=>{try{const u=new URL(value);return u.protocol==='https:'&&u.origin===value&&!u.username&&!u.password;}catch{return false;}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const part=s=>JSON.parse(new TextDecoder().decode(decode(s)));
async function identity(request,env){
  try {
    if(!env.ACCESS_TEAM || !env.ACCESS_AUD || !env.ADMIN_ROLES || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_TEAM)) return null;
    const token=request.headers.get('Cf-Access-Jwt-Assertion'); if(!token||token.length>16000)return null;
    const pieces=token.split('.'); if(pieces.length!==3)return null;
    const [header,payload,signature]=pieces,h=part(header),p=part(payload),issuer='https://'+env.ACCESS_TEAM;
    const now=Math.floor(Date.now()/1000);
    if(h.alg!=='RS256'||p.iss!==issuer||!Array.isArray(p.aud)||!p.aud.includes(env.ACCESS_AUD)||!Number.isFinite(p.exp)||p.exp<=now||(p.nbf&&p.nbf>now)||typeof p.email!=='string')return null;
    const r=await fetch(issuer+'/cdn-cgi/access/certs',{cf:{cacheTtl:300,cacheEverything:true}});if(!r.ok)return null;
    const key=(await r.json()).keys.find(k=>k.kid===h.kid&&k.kty==='RSA');if(!key)return null;
    const publicKey=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',publicKey,decode(signature),new TextEncoder().encode(header+'.'+payload)))return null;
    const email=p.email.toLowerCase(),roles=JSON.parse(env.ADMIN_ROLES),role=Object.hasOwn(roles,email)?roles[email]:null;
    return ['super','leadership','editor'].includes(role)?{email,role}:null;
  }catch{return null;}
}
const editorKeys=new Set(['SERVICE_SCHEDULE','UPCOMING_EVENTS','MINISTRIES']);
const superKeys=new Set(['CHURCH','CONTACT_TOPICS']);
function canEdit(role,key){return role==='super'||(!superKeys.has(key)&&(role==='leadership'||editorKeys.has(key)));}
function checkField(obj,fields){
  if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).length!==fields.length||Object.keys(obj).some(k=>!fields.some(f=>f.name===k)))throw Error('Unexpected content fields');
  for(const f of fields){const v=obj[f.name]; const primitive=x=>{if(typeof x!=='string'||x.length>12000||/[<>\u0000]/.test(x)|| (f.required&&!x.trim()))throw Error('Invalid '+f.label);};
    if(f.list){if(!Array.isArray(v)||v.length>100)throw Error('Invalid '+f.label);v.forEach(x=>f.type==='object'?checkField(x,f.fields):primitive(x));}
    else if(f.type==='object')checkField(v,f.fields);else primitive(v);
  }
}
function validate(candidate,old,role){
  if(!candidate||Object.keys(candidate).length!==schema.length)throw Error('Invalid sections');
  const out=structuredClone(initialContent);
  for(const c of schema){const v=candidate[c.siteKey];if(!canEdit(role,c.siteKey)&&JSON.stringify(v)!==JSON.stringify(old[c.siteKey]))throw Error('No permission for '+c.label);
    if(c.list){if(!Array.isArray(v)||v.length>100||(c.fixedCount&&v.length!==c.fixedCount))throw Error('Invalid '+c.label);v.forEach(x=>checkField(x,c.fields));}else checkField(v,c.fields);out[c.siteKey]=v;
  }
  if(out.CHURCH.address!==initialContent.CHURCH.address||out.CHURCH.email!==initialContent.CHURCH.email)throw Error('Address and email routing require deployment review');
  const allowedURL=(value,hosts)=>{if(!value)return true;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(!hosts||hosts.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)));}catch{return false;}};
  if(!out.CHURCH.facebookUrl.trim()||!allowedURL(out.CHURCH.facebookUrl,['facebook.com','fb.com','fb.watch'])||!allowedURL(out.CHURCH.givingUrl,['tithe.ly','tithely.com'])||!allowedURL(out.LEADERSHIP.pastor.videoUrl))throw Error('Invalid verified HTTPS link');
  if(out.LEADERSHIP.team.some(x=>!x.name.trim()||!x.title.trim()))throw Error('Every team member needs a name and official title');
  if(out.CHURCH.phone&&!/^[+\d().\s-]{7,30}$/.test(out.CHURCH.phone))throw Error('Invalid phone');
  const approvedPhotos=new Set([initialContent.LEADERSHIP.pastor,...initialContent.LEADERSHIP.team].map(x=>x.photo).filter(Boolean));
  for(const x of [out.LEADERSHIP.pastor,...out.LEADERSHIP.team])if(x.photo&&!approvedPhotos.has(x.photo))throw Error('Use approved existing photo paths; upload through local Admin Center');
  if(out.SERVICE_SCHEDULE.some(x=>x.time&&!/^(?:[1-9]|1[0-2]):[0-5]\d [AP]M$/.test(x.time)))throw Error('Times use h:mm AM/PM');
  if(out.UPCOMING_EVENTS.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||new Date(x.date).toISOString().slice(0,10)!==x.date))throw Error('Use valid event dates');
  const ids=out.WORD_STUDIES.map(x=>x.id), topics=out.CONTACT_TOPICS.flatMap(x=>x.topics.map(t=>t.id));
  if(ids.length!==initialContent.WORD_STUDIES.length||initialContent.WORD_STUDIES.some(t=>ids.filter(x=>x===t.id).length!==1)||new Set(topics).size!==topics.length||topics.some(x=>!/^[-a-z0-9]+$/.test(x))||initialContent.CONTACT_TOPICS.flatMap(x=>x.topics).some(t=>!topics.includes(t.id)))throw Error('Preserve study and contact identifiers');
  if(out.BIBLICAL_THEMES.some((x,i)=>x.title!==initialContent.BIBLICAL_THEMES[i].title))throw Error('Preserve the seven foundation titles and order');
  if(JSON.stringify(out).length>140000)throw Error('Content is too large');
  return out;
}
const editable=content=>Object.fromEntries(schema.map(c=>[c.siteKey,content[c.siteKey]]));
async function state(env){const row=await env.DB.prepare('SELECT version, payload FROM site_state WHERE id=1').first();return row?{version:row.version,...JSON.parse(row.payload)}:{version:0,published:initialContent,draft:null,history:[]};}
async function writeState(env,expected,next){
  const {version,...payload}=next; const data=JSON.stringify(payload);if(data.length>1500000)throw Error('Revision storage limit reached');
  const r=await env.DB.prepare('UPDATE site_state SET version=version+1,payload=? WHERE id=1 AND version=?').bind(data,expected).run();
  if(r.meta.changes!==1)throw Error('Someone else edited the site. Reload and try again.');
}
function publicBrowserContent(content) {
  const { WORD_STUDIES: archivedStudies, BIBLICAL_THEMES: archivedFoundations, ...publicContent } = content;
  const { tongues: archivedTongues, ...publicTeaching } = publicContent.SPIRITUAL_TEACHING;
  publicContent.SPIRITUAL_TEACHING = { ...publicTeaching, heading: "Water Baptism & Receiving the Holy Spirit" };
  const { word: archivedIntro, ...publicPageCopy } = publicContent.PAGE_COPY;
  return { ...publicContent, PAGE_COPY: publicPageCopy };
}
function publicResponse(content,page,request,env,preview=false){
  const [title,desc]=seo[page]; const rendered=renderPage(content,page);
  const contentScript=JSON.stringify(publicBrowserContent(content)).replace(/</g,'\\u003c');
  const head=`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#164C52"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/styles.css?v=${assetVersion}"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Lato:wght@400;500;700;900&display=swap" rel="stylesheet">`;
  const canonical=isHTTPSOrigin(env.SITE_URL)?`<link rel="canonical" href="${esc(env.SITE_URL+(page==='home'?'/':'/'+page+'/'))}">`:'';
  const social=preview?'':`<meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:type" content="website"><meta property="og:site_name" content="Open Door Church"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${canonical?`<meta property="og:url" content="${esc(env.SITE_URL+(page==='home'?'/':'/'+page+'/'))}"><meta property="og:image" content="${esc(env.SITE_URL+'/assets/images/church-exterior.webp')}"><meta name="twitter:image" content="${esc(env.SITE_URL+'/assets/images/church-exterior.webp')}">`:''}`;
  const scripts=preview?'':`<script>const SITE_CONTENT=${contentScript};window.OPEN_DOOR_DIRECT=${JSON.stringify(env.TURNSTILE_SITE_KEY&&env.TURNSTILE_SECRET&&env.EMAIL&&env.FROM_EMAIL&&env.TO_EMAIL?{siteKey:env.TURNSTILE_SITE_KEY}:null).replace(/</g,'\\u003c')};try{if(localStorage.getItem('open-door-effects-paused')==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('divine-paused')}catch(e){}</script><script defer src="/email-config.js?v=${assetVersion}"></script><script defer src="/script.js?v=${assetVersion}"></script><script defer src="/interactions.js?v=${assetVersion}"></script><script defer src="/direct-contact.js"></script>`;
  const html=`<!doctype html><html lang="en"><head>${head}${canonical}${social}${preview?'<meta name="robots" content="noindex"><style>*{animation:none!important;transition:none!important}a,button,input,textarea,select{pointer-events:none!important}</style>':''}${scripts}</head><body><a class="skip-link" href="#main">Skip to content</a><div id="app">${rendered}</div></body></html>`;
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()',...(preview?{'Content-Security-Policy':"default-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data:; font-src https://fonts.gstatic.com; form-action 'none'; frame-ancestors 'self'"}:{'X-Frame-Options':'SAMEORIGIN'})}});
}
async function parse(req,max=180000){
  if(!req.body)throw Error('Missing request body');
  const length=Number(req.headers.get('Content-Length'));if(length>max)throw Error('Request too large');
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('Request too large');}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();return JSON.parse(text);}finally{reader.releaseLock();}
}
async function contact(req,env){
  if(!env.EMAIL||!env.TURNSTILE_SECRET||!env.FROM_EMAIL||!env.TO_EMAIL)return json({error:'Direct submission is not configured. Please use email.'},503);
  let d;try{d=await parse(req,16000);}catch{return json({error:'Invalid or oversized form submission.'},400);}if(!d||typeof d!=="object"||Array.isArray(d)||Object.values(d).some(v=>typeof v!=='string'))return json({error:"Invalid form submission."},400);const email=String(d.email||'').trim();const type=d.type;const topic=String(d.topic||'');const method=String(d.method||'email');const name=String(d.name||'').trim(),message=String(d.message||'').trim(),phone=String(d.phone||'').trim();
  if(!['contact','visit','prayer'].includes(type)||!['email','phone','either'].includes(method)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||/[\r\n]/.test(email)||name.length>100||phone.length>30||message.length>4000||((type!=='prayer'&&!(type==='contact'&&topic==='prayer'))&&!name)||((type!=='visit'&&!(type==='contact'&&topic==='first-visit'))&&message.length<5)||(message.length>0&&message.length<5)||(method==='phone'&&!phone)||d.website)return json({error:'Please check the required fields.'},400);
  const s=await state(env), topics=s.published.CONTACT_TOPICS.flatMap(x=>x.topics);const t=topics.find(x=>x.id===topic);if((type==='contact'&&!t)||(type==='prayer'&&!['prayer','holy-spirit','baptism','tongues','deliverance','healing'].includes(topic))||(type==='visit'&&topic))return json({error:'Choose a valid topic.'},400);
  const visitFields=type==='visit'||(type==='contact'&&topic==='first-visit');const date=String(d.visitDate||'');const guests=String(d.guests||'');
  if(visitFields&&((date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))||(guests&&(!/^\d+$/.test(guests)||Number(guests)<1||Number(guests)>30))))return json({error:'Please check the visit date and guest count.'},400);
  const params=new URLSearchParams({secret:env.TURNSTILE_SECRET,response:String(d.token||'')});
  const verified=await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:params})).json();
  if(!verified.success||verified.action!=='church-contact'||verified.hostname!==new URL(req.url).hostname)return json({error:'Verification failed. Please try again.'},400);
  const subject=String(d.subject||t?.label||(type==='visit'?'First-time visit':'Prayer request')).replace(/[\r\n]/g,' ').slice(0,120);
  await env.EMAIL.send({from:env.FROM_EMAIL,to:env.TO_EMAIL,replyTo:email,subject:'[Open Door Church] '+subject,text:`Topic: ${t?.label||type}\nName: ${name||'Not provided'}\nEmail: ${email}\nPhone: ${phone||'Not provided'}\nPreferred contact: ${method}${visitFields?'\nVisit date: '+(date||'Not specified')+'\nGuests: '+(guests||'Not specified'):''}\n\n${message}`});
  return json({ok:true});
}
const adminHTML=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Open Door Admin Center</title><style>body{font:16px system-ui;background:#eee6d9;color:#164c52;margin:0}header{background:#164c52;color:white;padding:1.5rem}main{max-width:1000px;margin:auto;padding:1rem}label{display:block;margin:.7rem 0}input,textarea,select{display:block;width:100%;box-sizing:border-box;padding:.65rem;font:inherit;border:1px solid #82583f;border-radius:4px}textarea{min-height:5rem}fieldset{border:1px solid #b89a55;margin:.75rem 0;padding:1rem}button,a.button{padding:.65rem;margin:.3rem;background:#164c52;color:white;border:0;border-radius:4px;cursor:pointer}iframe{width:100%;height:650px;border:1px solid #82583f}#status{min-height:1.5rem}button:disabled{opacity:.5}*{box-sizing:border-box}main{width:100%;padding:clamp(1rem,3vw,2rem)}fieldset{min-width:0;border-radius:8px}button,a.button{min-height:44px;overflow-wrap:anywhere}iframe{max-width:100%;height:clamp(360px,70vh,650px)}@media(max-width:480px){button{width:100%;margin:.3rem 0}}</style><script defer src="/admin/editor.js"></script></head><body><header><h1>Open Door Church · Admin Center</h1><p id="identity"></p><a style="color:white" href="/cdn-cgi/access/logout">Sign out</a></header><main><p>Changes are private until a leader publishes them. Keep a local copy before making major changes.</p><label>Section<select id="sections"></select></label><div id="fields"></div><p id="status" role="status"></p><button id="save">Save private draft</button><button id="publish">Publish saved draft</button><label>Preview page<select id="pages"></select></label><button id="preview">Preview current changes</button><iframe id="frame" title="Private website preview" sandbox=""></iframe><h2>Revision history</h2><div id="history"></div></main></body></html>`;
export default {async fetch(req,env){
  const url=new URL(req.url),p=url.pathname;
  try{
    if(p==='/api/contact'){if(req.method!=='POST'||req.headers.get('Origin')!==url.origin)return json({error:'Not allowed'},403);return await contact(req,env);}
    if(p==='/admin'||p.startsWith('/admin/')){
      const user=await identity(req,env);if(!user)return new Response('Access denied. Configure Cloudflare Access and authorized roles.',{status:403,headers:{'Cache-Control':'no-store'}});
      if(p==='/admin'||p==='/admin/')return new Response(adminHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src 'self' about:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
      if(p==='/admin/editor.js')return new Response(ADMIN_JS,{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
      const s=await state(env);
      if(p==='/admin/state'&&req.method==='GET')return json({user,version:s.version,schema:schema.filter(c=>canEdit(user.role,c.siteKey)),data:editable(s.draft||s.published),history:s.history.map(({at,by,id})=>({at,by,id})),hasDraft:!!s.draft,pages:Object.keys(seo)});
      if(req.method!=='POST'||req.headers.get('Origin')!==url.origin)return json({error:'Not allowed'},403);
      const b=await parse(req);if(b.version!==s.version)return json({error:'Content changed. Reload before editing.'},409);
      if(p==='/admin/preview'){const content=validate(b.data,s.draft||s.published,user.role);if(!Object.hasOwn(seo,b.page))throw Error('Invalid page');return publicResponse(content,b.page,req,env,true);}
      if(p==='/admin/draft'){s.draft=validate(b.data,s.draft||s.published,user.role);await writeState(env,b.version,s);return json({ok:true});}
      if(p==='/admin/publish'||p==='/admin/restore'){
        if(user.role==='editor'||(p==='/admin/restore'&&user.role!=='super'))return json({error:'Permission denied'},403);
        const content=p==='/admin/restore'?s.history.find(x=>x.id===b.id)?.content:s.draft;if(!content)throw Error('No saved revision to publish');
        validate(editable(content),s.published,user.role);
        s.history=[{id:crypto.randomUUID(),at:new Date().toISOString(),by:user.email,content:s.published},...s.history].slice(0,8);s.published=content;s.draft=null;await writeState(env,b.version,s);return json({ok:true});
      }
      return json({error:'Not found'},404);
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
    const page=p==='/'||p==='/index.html'?'home':p.replace(/^\//,'').replace(/\/index\.html$|\/$/,'');
    if(Object.hasOwn(seo,page)){const s=await state(env);return publicResponse(s.published,page,req,env);}
    if(p==='/sitemap.xml'&&isHTTPSOrigin(env.SITE_URL)){return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(seo).map(k=>'<url><loc>'+esc(env.SITE_URL+(k==='home'?'/':'/'+k+'/'))+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}});}
    if(p==='/robots.txt'&&isHTTPSOrigin(env.SITE_URL))return new Response('User-agent: *\nDisallow: /admin\nSitemap: '+env.SITE_URL+'/sitemap.xml\n',{headers:{'Content-Type':'text/plain'}});
    if(p==='/direct-contact.js')return new Response(CONTACT_JS,{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}});
    if(p==='/site-content.js'){const s=await state(env);return new Response('const SITE_CONTENT = '+JSON.stringify(publicBrowserContent(s.published)).replace(/</g,'\\u003c')+';',{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}});}
    return env.ASSETS.fetch(req);
  }catch(e){if(p.startsWith('/admin/'))return json({error:String(e.message||'Request failed').slice(0,300)},400);if(p==='/api/contact')return json({error:'Your message could not be sent. Please try again or contact the church directly.'},503);return new Response('Website service temporarily unavailable.',{status:503});}
}};
const ADMIN_JS=`
let state;const $=id=>document.getElementById(id);const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
function status(t){$('status').textContent=t}function button(parent,label,fn){const b=el('button',label);b.type='button';b.onclick=fn;parent.append(b)}
function blank(fields){return Object.fromEntries(fields.map(f=>[f.name,f.list?[]:f.type==='object'?blank(f.fields):'']))}
function fields(parent,obj,defs){for(const f of defs){if(f.list){const fs=el('fieldset');fs.append(el('legend',f.label));const a=obj[f.name];a.forEach((v,i)=>{const row=el('fieldset');row.append(el('legend',f.label+' '+(i+1)+(v.name?' — '+v.name:'')));fs.append(row);if(f.type==='object')fields(row,v,f.fields);else{const x=el('textarea');x.value=v;x.oninput=()=>a[i]=x.value;row.append(x)}if(i>0)button(row,'Move up',()=>{[a[i-1],a[i]]=[a[i],a[i-1]];draw()});if(i<a.length-1)button(row,'Move down',()=>{[a[i+1],a[i]]=[a[i],a[i+1]];draw()});button(row,'Remove',()=>{a.splice(i,1);draw()})});button(fs,f.name==='team'?'Add leader':'Add',()=>{a.push(f.type==='object'?blank(f.fields):'');draw()});parent.append(fs)}else if(f.type==='object'){const fs=el('fieldset');fs.append(el('legend',f.label));fields(fs,obj[f.name],f.fields);parent.append(fs)}else{const l=el('label',f.label+(f.required?' *':'')),x=el(f.type==='text'?'textarea':'input');x.value=obj[f.name];x.readOnly=!!f.readonly;x.oninput=()=>obj[f.name]=x.value;l.append(x);parent.append(l)}}}
function draw(){const c=state.schema.find(x=>x.siteKey===$('sections').value),box=$('fields');box.replaceChildren();if(!c)return;const v=state.data[c.siteKey];if(c.list){v.forEach((r,i)=>{const fs=el('fieldset');fs.append(el('legend',c.label+' '+(i+1)));fields(fs,r,c.fields);if(!c.fixedCount)button(fs,'Remove',()=>{v.splice(i,1);draw()});box.append(fs)});if(!c.fixedCount)button(box,'Add entry',()=>{v.push(blank(c.fields));draw()})}else fields(box,v,c.fields)}
async function call(path,body){const r=await fetch('/admin/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:state.version,...body})});if(!r.ok){const x=await r.json();throw Error(x.error)}return r}
async function load(){const r=await fetch('/admin/state');if(!r.ok)throw Error('Unable to load admin state');state=await r.json();$('identity').textContent=state.user.email+' · '+state.user.role;$('sections').replaceChildren(...state.schema.map(x=>new Option(x.label,x.siteKey)));$('pages').replaceChildren(...state.pages.map(x=>new Option(x,x)));$('publish').disabled=state.user.role==='editor'||!state.hasDraft;$('history').replaceChildren();state.history.forEach(h=>{const p=el('p',h.at+' · '+h.by);if(state.user.role==='super')button(p,'Restore',()=>act(async()=>{if(confirm('Restore this published version?')){await call('restore',{id:h.id});await load();status('Restored.')}}));$('history').append(p)});draw()}
async function act(fn){try{await fn()}catch(e){status(e.message)}}
$('sections').onchange=draw;$('save').onclick=()=>act(async()=>{await call('draft',{data:state.data});await load();status('Private draft saved.')});$('publish').onclick=()=>act(async()=>{if(confirm('Publish the last saved draft to the public website?')){await call('publish',{});await load();status('Published.')}});$('preview').onclick=()=>act(async()=>{const r=await call('preview',{data:state.data,page:$('pages').value});$('frame').srcdoc=await r.text();status('Private preview updated.')});act(load);
`;
const CONTACT_JS=`
if(window.OPEN_DOOR_DIRECT){
const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
script.onload=()=>document.querySelectorAll('.church-form').forEach(form=>{const status=form.querySelector('.form-status'),button=form.querySelector('button[type=submit]'),box=document.createElement('div');form.querySelector('fieldset').insertBefore(box,button);let token='',widget;try{widget=turnstile.render(box,{sitekey:OPEN_DOOR_DIRECT.siteKey,action:'church-contact',callback:t=>token=t,'expired-callback':()=>token=''});}catch{box.remove();status.textContent='Direct sending is unavailable. You can still open your email app.';return}button.textContent='Send Message';const fallback=form.querySelector('.form-email-fallback');if(fallback)fallback.hidden=false;form.closest('.form-layout').querySelector('.form-privacy-note').textContent='Send your request directly to the church. Please avoid highly sensitive details. This form is not monitored for emergencies.';form.addEventListener('submit',async e=>{e.preventDefault();e.stopImmediatePropagation();if(!form.reportValidity()||!checkChurchFormText(form))return;if(!token){status.textContent='Please complete the verification.';return}button.disabled=true;try{const data=Object.fromEntries(new FormData(form));const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,type:form.dataset.formType,token})});const x=await r.json();if(!r.ok)throw Error(x.error);status.textContent='Your message was accepted for delivery to the church. Thank you.';form.reset();form.querySelector('[name=category]')?.dispatchEvent(new Event('change'));form.querySelector('[name=method]')?.dispatchEvent(new Event('change'));}catch(err){status.textContent=err.message||'Unable to send. Please try again.'}finally{button.disabled=false;token='';turnstile.reset(widget)}},true)});script.onerror=()=>document.querySelectorAll('.church-form .form-status').forEach(status=>{status.textContent='Direct sending is unavailable. You can still open your email app.'});document.head.append(script);}
`;

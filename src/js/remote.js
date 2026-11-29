/* ================= database sync =================
   When the site runs on Vercel with the database set up (Upstash Redis + ADMIN_PASSWORD),
   the catalogue and settings load from /api/db for every visitor, the admin signs in with
   a password and every admin change is saved to the database, and orders, sign-ups,
   enquiries and appointments from shoppers reach the admin. Without the database (or when
   opened as a file) the site keeps working from this browser's storage, as before. */
const PRIV=['orders','customers','enquiries','appointments'],RKINDS=[...PRIV,'media'];
const SEED_IDS=['u1','u2','u3','u4','o1001','o1002','o1003','o1004','e1','e2','a1'];
const REM={on:false,admin:false,ready:false,ver:0,snap:null,t:0,busy:false,again:false,state:'',me:null,gate:false,err:'',why:{},cloud:false,
  demo:(()=>{try{return sessionStorage.getItem('tfdemo')==='1'}catch(e){return false}})(),
  token:(()=>{try{return sessionStorage.getItem('tfadm')||''}catch(e){return ''}})()};
function API(path,o={}){const h={'content-type':'application/json'};if(REM.token)h.authorization='Bearer '+REM.token;
  return fetch('/api/'+path,Object.assign({cache:'no-store'},o,{headers:h})).then(async r=>{let j=null;try{j=await r.json()}catch(e){}
    if(!r.ok){const er=new Error((j&&j.error)||('Server error '+r.status));er.status=r.status;throw er}return j})}
/* the same email gives the same customer id on any device */
function custId(email){let a=0x811c9dc5,b=5381;const s=String(email||'').trim().toLowerCase();for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)+c)>>>0}return 'u_'+a.toString(36)+b.toString(36)}
/* send record changes in batches that stay under the database's ~1 MB request limit */
async function sendOps(ops){let batch=[],size=0;const go=async()=>{if(batch.length)await API('records',{method:'POST',body:JSON.stringify({ops:batch})});batch=[];size=0};
  for(const o of ops){const n=JSON.stringify(o).length;if(batch.length&&(size+n>700000||batch.length>=150))await go();batch.push(o);size+=n}await go()}
function catOf(d){const o={};for(const k in d)if(!RKINDS.includes(k)&&k!=='seq'&&k[0]!=='_')o[k]=d[k];return o}
/* the catalogue as saved: stock and sales are separate counters on the server */
function catNoCounts(d){const c=catOf(d);c.products=(c.products||[]).map(p=>{const q=Object.assign({},p);delete q.stock;delete q.sales;return q});return c}
function stockOf(d){const m={};(d.products||[]).forEach(p=>m[p.id]=Math.max(0,Math.round(+p.stock||0)));return m}
function snapOf(d){const s={cat:JSON.stringify(catNoCounts(d)),stock:stockOf(d),k:{}};RKINDS.forEach(k=>{s.k[k]={};(d[k]||[]).forEach(x=>{if(x&&x.id)s.k[k][x.id]=JSON.stringify(x)})});return s}
function applyCat(cat){Object.keys(cat).forEach(k=>{if(k!=='v'&&!RKINDS.includes(k))DB[k]=cat[k]});DB.v=4;normalizeDB()}
const byNewest=(a,b)=>String(b.date||b.joined||'').localeCompare(String(a.date||a.joined||''))||String(b.no||'').localeCompare(String(a.no||''),undefined,{numeric:true});
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function rerender(){if(typeof cur==='undefined')return;if(cur==='admin'){if(typeof drawView==='function'&&REM.admin)setView(aView)}else{curKey='';route();counts&&counts()}}

/* ---------- start-up: load the published shop ---------- */
/* Served from a website, the admin needs the database: without it (not set up, or not answering)
   the admin shows a setup screen instead of quietly keeping business data in this browser.
   Demo mode (this browser only) is an explicit choice on that screen. Opened as a file, the
   site is the offline prototype. Shoppers always see the last copy of the shop they loaded. */
async function remoteBoot(force){if(location.protocol==='file:'&&!window.TF_API_TEST)return;let j;
  try{j=await Promise.race([API('db'),new Promise((_,r)=>setTimeout(()=>r(new Error('The database did not answer within 8 seconds')),8000))])}
  catch(e){REM.ready=true;REM.err=e.message||'The database could not be reached';REM.gate=true;modeBadge();if(typeof cur!=='undefined'&&cur==='admin'&&!REM.demo)setupView();return}
  REM.ready=true;REM.err='';if(!j||!j.configured){REM.on=false;REM.gate=true;modeBadge();if(typeof cur!=='undefined'&&cur==='admin'&&!REM.demo)setupView();return}
  REM.gate=false;DB._cpnUsed=j.cpnUsed||{};
  const first=!REM.on;REM.on=true;
  if(!REM.admin){/* shoppers keep only what they created in this browser */PRIV.forEach(k=>DB[k]=(DB[k]||[]).filter(x=>!SEED_IDS.includes(x.id)))}
  if(j.cat){const changed=force||j.ver!==DB._ver;applyCat(j.cat);DB.media=j.media||[];DB._ver=REM.ver=j.ver;saveLocal();
    S.bag=S.bag.filter(x=>DB.products.some(p=>p.id===x.id));save();if(changed&&!REM.admin)rerender()}
  if(!REM.admin)REM.snap=snapOf(DB);
  if(first&&REM.token)await adminLoad().catch(()=>{dropToken()});
  modeBadge();if(typeof cur!=='undefined'&&cur==='admin'){if(!REM.admin)loginView();else if(first)setView(aView)}}

/* ---------- admin sign-in ---------- */
function dropToken(){REM.token='';REM.admin=false;try{sessionStorage.removeItem('tfadm')}catch(e){}}
async function adminLoad(){const j=await API('admin');REM.admin=true;REM.me=j.me||{uid:'owner',role:'owner',name:'Owner'};DB._cpnUsed=j.cpnUsed||{};
  API('upload').then(r=>REM.cloud=!!r.cloud).catch(()=>{});
  if(!j.cat){await publishAll();return}
  applyCat(j.cat);RKINDS.forEach(k=>DB[k]=(j[k]||[]).slice().sort(byNewest));if(typeof buildAdminNav==='function')buildAdminNav();DB.seq=Math.max(+j.seq||0,DB.seq||0);DB._ver=REM.ver=j.ver;saveLocal();REM.snap=snapOf(DB)}
/* first sign-in on an empty database: publish this browser's shop (sample orders and customers left out) */
async function publishAll(){PRIV.forEach(k=>DB[k]=(DB[k]||[]).filter(x=>!SEED_IDS.includes(x.id)));
  const r=await API('db',{method:'PUT',body:JSON.stringify({cat:catOf(DB),base:REM.ver||0})});DB._ver=REM.ver=r.ver;
  const ops=[];RKINDS.forEach(k=>(DB[k]||[]).forEach(x=>x&&x.id&&ops.push({kind:k,op:'put',id:x.id,item:x})));
  await sendOps(ops);
  saveLocal();REM.snap=snapOf(DB);toast('Your shop is now published to the database')}
function loginView(){const b=$('#aBody');if(!b)return;aTitle.textContent='Admin sign-in';aTopAct.innerHTML='';document.title='Sign in · Admin — Triyaksh';
  b.innerHTML=`<form class="adm-login" id="alForm" novalidate><p class="label">Admin</p><h2 class="d3">Sign in to manage the shop</h2><p class="muted">Changes you make here are saved to the shop’s database and shown to every visitor.</p>
<div class="f"><label for="alUser">User name</label><input id="alUser" autocomplete="username" placeholder="Leave empty for the owner" spellcheck="false" autocapitalize="off"></div><div class="f"><label for="alPw">Password</label><input type="password" id="alPw" autocomplete="current-password" required></div><p class="err" id="alErr" role="alert" aria-live="assertive"></p>
<button class="btn solid" type="submit" id="alGo">Sign in${arrow}</button><p class="fnote">The owner’s password is ADMIN_PASSWORD in Vercel › Settings › Environment Variables. Managers and staff use the user name and password the owner gave them.</p></form>`;
  const pw=$('#alPw');setTimeout(()=>pw.focus(),50);
  $('#alForm').onsubmit=async e=>{e.preventDefault();const er=$('#alErr'),go=$('#alGo');er.textContent='';if(!pw.value){er.textContent='Enter your password.';pw.focus();return}
    go.disabled=true;go.setAttribute('aria-busy','true');
    try{const r=await API('login',{method:'POST',body:JSON.stringify({user:$('#alUser').value.trim(),password:pw.value})});REM.token=r.token;try{sessionStorage.setItem('tfadm',r.token)}catch(x){}
      await adminLoad();modeBadge();toast('Signed in');setView(aView==='login'?'overview':aView)}
    catch(x){go.disabled=false;go.removeAttribute('aria-busy');er.textContent=x.message||'Could not sign in';pw.select()}}}
function adminSignOut(){dropToken();REM.me=null;REM.snap=snapOf(DB);PRIV.forEach(k=>DB[k]=[]);saveLocal();modeBadge();toast('Signed out of admin');loginView()}

/* ---------- saving: every saveDB() sends what changed ---------- */
function remoteQueue(){if(!REM.on||!REM.snap)return false;clearTimeout(REM.t);REM.t=setTimeout(remoteFlush,450);modeBadge('saving');return true}
async function remoteFlush(){if(REM.busy){REM.again=true;return}REM.busy=true;const now=snapOf(DB);
  let savedCat=null;
  try{if(REM.admin&&now.cat!==REM.snap.cat)savedCat=await saveCat(now);
    const ops=[];
    if(REM.admin){const a=REM.snap.stock,b=now.stock;for(const id in b)if(a[id]!==b[id]){ops.push({kind:'stock',op:'put',id,item:{qty:b[id],reason:REM.why[id]||'Stock count updated'}});delete REM.why[id]}for(const id in a)if(!(id in b))ops.push({kind:'stock',op:'del',id})}RKINDS.forEach(k=>{if(!REM.admin&&!['customers','enquiries','appointments'].includes(k))return;const a=REM.snap.k[k],b=now.k[k];
      for(const id in b)if(a[id]!==b[id])ops.push({kind:k,op:'put',id,item:JSON.parse(b[id])});if(REM.admin)for(const id in a)if(!(id in b))ops.push({kind:k,op:'del',id})});
    await sendOps(ops);
    REM.snap=savedCat?Object.assign(now,{cat:savedCat}):now;modeBadge('saved');if(savedCat&&savedCat!==JSON.stringify(catNoCounts(DB)))remoteQueue()}
  catch(e){modeBadge('error',e.message);if(e.status===401&&REM.admin){dropToken();toast('Your admin session ended — sign in again. Unsaved changes are kept in this browser.');if(cur==='admin')loginView()}else toast('Not saved to the database: '+e.message)}
  finally{REM.busy=false;if(REM.again){REM.again=false;remoteFlush()}}}
/* save the catalogue against the version it was loaded from; if another admin window saved
   first, merge: their sections stay, ours replace only what we changed (pieces merge one by one).
   Returns the catalogue text now on the server. */
async function saveCat(now){let mine=JSON.parse(now.cat);const base=JSON.parse(REM.snap.cat);
  for(let tries=0;tries<3;tries++){
    try{const r=await API('db',{method:'PUT',body:JSON.stringify({cat:mine,base:REM.ver})});DB._ver=REM.ver=r.ver;saveLocal();return JSON.stringify(mine)}
    catch(e){if(e.status!==409)throw e}
    const j=await API('admin'),server=j.cat||{},theirs=catNoCounts(server),clash=[];
    Object.keys(mine).forEach(k=>{const m=JSON.stringify(mine[k]),b=JSON.stringify(base[k]);if(m===b)return;
      if(k==='products'&&Array.isArray(theirs.products)){const bp=Object.fromEntries((base.products||[]).map(p=>[p.id,JSON.stringify(p)]));
        (mine.products||[]).forEach(p=>{if(bp[p.id]===JSON.stringify(p))return;const i=theirs.products.findIndex(x=>x.id===p.id);
          if(i>=0){if(JSON.stringify(theirs.products[i])!==bp[p.id])clash.push(p.name);theirs.products[i]=p}else theirs.products.push(p)});
        Object.keys(bp).forEach(id=>{if(!(mine.products||[]).some(p=>p.id===id))theirs.products=theirs.products.filter(p=>p.id!==id)})}
      else{if(JSON.stringify(theirs[k])!==b)clash.push(k);theirs[k]=mine[k]}});
    mine=theirs;REM.ver=j.ver;
    /* show the merged shop; stock: ours where we changed it, otherwise the server's counter */
    const srv=Object.fromEntries((server.products||[]).map(p=>[p.id,p]));applyCat(JSON.parse(JSON.stringify(mine)));
    DB.products.forEach(p=>{const changed=now.stock[p.id]!==REM.snap.stock[p.id];p.stock=changed?now.stock[p.id]:(srv[p.id]?srv[p.id].stock:now.stock[p.id]||0);p.sales=srv[p.id]?srv[p.id].sales:0});
    toast(clash.length?'Another admin window saved at the same time — kept both; your version of '+clash.slice(0,3).join(', ')+' replaced theirs':'Another admin window saved at the same time — both sets of changes were kept');
    if(typeof cur!=='undefined'&&cur==='admin')setTimeout(()=>setView(aView),0)}
  throw new Error('The shop keeps changing in another window — reload to continue')}
function remoteRetry(){if(REM.on&&REM.snap)remoteFlush()}

/* ---------- status line in the admin header ---------- */
function modeBadge(st,msg){if(st)REM.state=st;const el=$('#aMode');if(!el)return;
  if(!REM.on){el.innerHTML=REM.gate?'Demo mode · data is saved in this browser only · <button type="button" class="ul" data-setup>Connect the database</button>':'Prototype · data is saved in this browser only';return}
  const s=REM.state,txt=!REM.admin?'Database connected · sign in to edit':s==='saving'?'Saving to database…':s==='error'?'Not saved — <button type="button" class="ul" data-retry>Retry</button>':'Saved to database';
  el.innerHTML=`<span class="dbst ${s==='error'?'bad':s==='saving'?'busy':'ok'}" role="status">${txt}</span>${REM.admin&&REM.me?' · '+esc(REM.me.name)+' ('+esc(REM.me.role)+')':''}${REM.admin?' · <button type="button" class="ul" data-signout>Sign out</button>':''}`}
document.addEventListener('click',e=>{if(e.target.closest('#aMode [data-setup]')){REM.demo=false;try{sessionStorage.removeItem('tfdemo')}catch(x){}setupView()}else if(e.target.closest('#aMode [data-retry]'))remoteRetry();else if(e.target.closest('#aMode [data-signout]'))adminSignOut()});
addEventListener('beforeunload',e=>{if(REM.busy||REM.state==='saving'){e.preventDefault();e.returnValue=''}});
setTimeout(()=>remoteBoot(),0);

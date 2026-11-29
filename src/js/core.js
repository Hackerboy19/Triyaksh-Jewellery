/* ================= v3 · core, shell, overlays, bag ================= */
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
if(G)gsap.registerPlugin(ScrollTrigger);
if(!G&&!RM)document.documentElement.classList.add('io');
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const EASE='cubic-bezier(.22,1,.36,1)';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* titles may carry <em>; strip everything else */
const rich=s=>esc(s).replace(/&lt;em&gt;/g,'<em>').replace(/&lt;\/em&gt;/g,'</em>');
const plain=s=>String(s||'').replace(/<[^>]+>/g,'');
const arrow='<span class="arr"><svg><use href="#a"/></svg><svg><use href="#a"/></svg></span>';
const XICO='<svg viewBox="0 0 12 12" style="width:12px"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" fill="none"/></svg>';
const HEART='<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>';
const TICK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path class="tick" d="M3 8.5l3.2 3L13 4.5"/></svg>';
const html=document.documentElement,hdr=$('#hdr'),main=$('#main'),ftr=$('#ftr');
let menuOpen=false,cur='',curKey='';

function roll(box,txt,dir=1){const old=box.lastElementChild;if(!old||old.textContent===String(txt))return;[...box.children].forEach(c=>{if(c!==old)c.remove()});const n=document.createElement('span');n.textContent=txt;box.append(n);
  if(RM||!n.animate){old.remove();return}
  n.animate([{transform:`translateY(${dir*100}%)`,opacity:0},{transform:'none',opacity:1}],{duration:450,easing:EASE});
  old.animate([{transform:'none',opacity:1},{transform:`translateY(${-dir*100}%)`,opacity:0}],{duration:450,easing:EASE,fill:'forwards'}).onfinish=()=>old.remove()}
function countUp(el,to,dur=900,fmt){const from=+(el.dataset.v||0);el.dataset.v=to;const f=fmt||(n=>Math.round(n).toLocaleString('en-IN'));
  if(RM||from===to){el.textContent=f(to);return}
  const t0=performance.now();(function s(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=f(from+(to-from)*e);if(p<1)requestAnimationFrame(s)})(t0)}
const adminMode=()=>document.body.classList.contains('is-admin');
const today=()=>new Date().toISOString().slice(0,10);
const dfmt=d=>{try{return new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}catch(e){return d}};
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function fieldErr(inp,msg){const f=inp.closest('.f');f.classList.toggle('bad',!!msg);let e=f.querySelector('.err');if(!e){e=document.createElement('span');e.className='err';f.append(e)}e.textContent=msg||'';inp.setAttribute('aria-invalid',!!msg)}
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('input,textarea,select')&&t.closest('.f.bad')&&String(t.value).trim()!=='')fieldErr(t,'')});

/* ---------- toasts ---------- */
function toast(msg,act){const w=$('#toasts');const old=[...w.children].find(t=>t.dataset.m===msg&&!t.classList.contains('out'));if(old){clearTimeout(old._t);old.remove()}
  const t=document.createElement('div');t.className='toast';t.dataset.m=msg;t.innerHTML=`<span>${esc(msg)}</span>`;
  const rm=()=>{t.classList.add('out');setTimeout(()=>t.remove(),520)};
  if(act){const b=document.createElement('button');b.type='button';b.textContent=act.label;b.onclick=()=>{act.fn();rm()};t.append(b)}
  w.append(t);t._t=setTimeout(rm,adminMode()?2600:3800);while(w.children.length>3)w.firstElementChild.remove()}

/* ---------- overlay manager ---------- */
const OV=[];const scrimEl=$('#scrim');
function openOv(el,o={}){if(menuOpen)setMenu(false);if(OV.some(x=>x.el===el))return;
  const scrim=o.scrim!==false;OV.push({el,scrim,prev:document.activeElement});
  el.classList.add('open');el.setAttribute('aria-hidden','false');if(scrim)scrimEl.classList.add('on');document.body.style.overflow='hidden';
  setTimeout(()=>{(o.focus||el.querySelector('[data-autofocus]')||el.querySelector('button,a[href],input'))?.focus({preventScroll:true})},80)}
function closeOv(el){const i=OV.findIndex(o=>o.el===el);if(i<0)return;const [o]=OV.splice(i,1);
  el.classList.remove('open');el.setAttribute('aria-hidden','true');
  if(!OV.some(x=>x.scrim))scrimEl.classList.remove('on');if(!OV.length&&!menuOpen)document.body.style.overflow='';
  if(o.prev&&o.prev.focus&&document.contains(o.prev))o.prev.focus({preventScroll:true})}
function closeAll(){[...OV].reverse().forEach(o=>closeOv(o.el));closeMega(true)}
scrimEl.addEventListener('click',()=>{const t=[...OV].reverse().find(o=>o.scrim);t&&closeOv(t.el)});
document.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c){const ov=c.closest('.drawer,.modal,.search');ov&&closeOv(ov)}});
addEventListener('keydown',e=>{if(!OV.length)return;const top=OV[OV.length-1].el;
  if(e.key==='Escape'){e.preventDefault();closeOv(top);return}
  if(e.key==='Tab'){const f=$$('a[href],button:not([disabled]),input:not([disabled]):not([type=file]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])',top).filter(x=>x.getClientRects().length&&!x.closest('[hidden]'));
    if(!f.length)return;const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
function confirmBox(title,msg,okLabel,fn,danger){const b=$('#cfBox');b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><h2 class="d3" id="cfT" style="margin-top:6px">${esc(title)}</h2><p class="confirm-txt">${esc(msg)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ${danger?'dng':'solid'}" type="button" id="cfOk">${esc(okLabel)}</button><button class="btn" type="button" data-close>Cancel</button></div>`;
  openOv($('#mConfirm'));$('#cfOk').onclick=()=>{closeOv($('#mConfirm'));fn()}}

/* ---------- photo slots (cropped, lazy) ---------- */
function loadPh(p){const s=p.dataset.src,t=p.querySelector('.ph-img');if(!s||!t||p.dataset.ld)return;p.dataset.ld=1;const im=new Image();im.onload=()=>{t.style.backgroundImage=`url("${s}")`;p.classList.add('loaded')};im.onerror=()=>{p.classList.add('failed')};im.src=s}
const lazy=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){loadPh(en.target);lazy.unobserve(en.target)}}),{rootMargin:'700px'});
const phHtml=(i,cls='',attrs='')=>{i=i||{};const src=rsrc(i.src),has=!!src;return `<div class="ph${has?' has-img':''} ${cls}" ${has?`data-src="${esc(src)}" style="--fx:${+i.fx||50}%;--fy:${+i.fy||50}%;--z:${+i.z||1}"${i.fit==='contain'?' data-fit="contain"':''} role="img" aria-label="${esc(i.alt||'')}"`:'data-cap="No image yet"'} ${attrs}></div>`};
function initSlots(root=document){$$('.ph',root).forEach(p=>{if(p.querySelector(':scope>.ph-in'))return;const s=document.createElement('span');s.className='ph-in';s.innerHTML='<i class="ph-img"></i>';p.prepend(s);if(p.dataset.src){if(p.hasAttribute('data-eager'))loadPh(p);else lazy.observe(p)}})}
function splitWords(el){if(el.dataset.done)return;el.dataset.done=1;
  const wrapNode=n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.append(' ');return}const w=document.createElement('span');w.className='w';const i=document.createElement('span');i.textContent=t;w.append(i);f.append(w)});n.replaceWith(f)}
    else if(n.nodeType===1&&n.tagName==='EM'){const w=document.createElement('span');w.className='w';const i=document.createElement('span');n.replaceWith(w);i.append(n);w.append(i)}
    else if(n.nodeType===1)[...n.childNodes].forEach(wrapNode)};
  [...el.childNodes].forEach(wrapNode)}
const prep=root=>{initSlots(root);$$('[data-split]',root).forEach(splitWords)};

/* ---------- product card ---------- */
const isWish=id=>S.wish.includes(id);
function priceHtml(p){const c=calc(p);if(!c)return `<b>${esc(porLbl())}</b>`;return (c.mrp>c.total+1&&DB.display.strike!==false?`<s>${inr(c.mrp)}</s>`:'')+`<b>${inr(c.total)}</b>`}
function tagList(p){const t=[];if(p.tags.includes('new'))t.push(['','New']);if(p.tags.includes('bridal'))t.push(['','Bridal']);if(+p.disc>0)t.push(['sale',p.disc+'% off']);if(p.stock<=0)t.push(['','Sold out']);return t}
function card(p){const a=p.imgs[0],b=p.imgs[1]||a,tg=tagList(p);
  return `<article class="card${p.stock<=0?' oos':''}" data-pid="${p.id}"><div class="cm"><a class="cmedia" href="#product-${p.id}" data-pid="${p.id}" tabindex="-1" aria-hidden="true"><div class="card-media">${phHtml(a,'',`data-id="${p.id}"`)}${phHtml(b,'alt')}<span class="gb"></span><span class="glint"></span></div></a>
${tg.length?`<div class="tg">${tg.map(([c,t])=>`<i class="${c}">${esc(t)}</i>`).join('')}</div>`:''}
<button class="fav" data-id="${p.id}" aria-pressed="${isWish(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${HEART}</button>
<button class="cmpb" type="button" data-cmp="${p.id}" aria-pressed="${isCmp(p.id)}" aria-label="Compare ${esc(p.name)}">${CMPICO}</button>
<button class="quick" type="button" data-quick="${p.id}" aria-label="Quick view ${esc(p.name)}"><span class="q1">Quick view</span><span class="q2">${TICK} Added</span></button></div>
<a class="cinfo" href="#product-${p.id}" data-pid="${p.id}"><div class="card-meta"><span class="card-name">${esc(p.name)}</span><span class="card-price">${priceHtml(p)}</span></div><span class="card-cat">${esc(specLine(p))}</span>${p.stock>0&&p.stock<=2?`<span class="stk">Only ${p.stock} left</span>`:''}</a></article>`}

/* ---------- WhatsApp & enquiries ---------- */
function waLink(text){const n=String(DB.site.whatsapp||'').replace(/\D/g,'');return `https://wa.me/${n}?text=${encodeURIComponent(text)}`}
function logEnquiry(type,o){DB.enquiries.unshift({id:uid('e'),type,name:o.name||(S.user&&S.user.name)||'Visitor',contact:o.contact||(S.user&&S.user.email)||'',msg:o.msg||'',date:today(),status:'new',pid:o.pid||''});saveDB()}
const waText=p=>`Hello Triyaksh, I'd like to ask about ${p.name} (${p.sku}) — ${location.origin&&location.href.split('#')[0]}#product-${p.id}`;

/* ---------- header, nav, mega, menu ---------- */
const navHref=n=>'#shop'+(n.q?'?'+n.q:'');
const annHtml=A=>`<span>${esc(A.text)}</span>${A.link?`<a href="${esc(A.link)}">${esc(A.cta||'Learn more')}</a>`:''}<button class="ann-x" type="button" aria-label="Dismiss announcement">${XICO}</button>`;
function buildAnn(){const a=$('#ann'),A=DB.announce;let dis=false;try{dis=sessionStorage.getItem('tfann')===A.text}catch(e){}
  if(!A.on||dis||!A.text){a.style.display='none';hdr.classList.remove('has-ann')}else{a.style.display='';hdr.classList.add('has-ann');a.innerHTML=annHtml(A);
    $('.ann-x',a).onclick=()=>{try{sessionStorage.setItem('tfann',A.text)}catch(e){}a.style.display='none';hdr.classList.remove('has-ann');setHH()}}
  setHH()}
function setHH(){const nav=innerWidth>1024?118:72,ann=$('#ann').style.display==='none'?0:($('#ann').offsetHeight||38);html.style.setProperty('--hh0',(nav+Math.max(ann,0)+4)+'px');html.style.setProperty('--hh1',nav+'px')}
function buildNav(){$('#navrow').innerHTML=DB.nav.map(n=>`<a href="${navHref(n)}" data-nav="${n.id}" aria-haspopup="true" aria-expanded="false">${esc(n.label)}</a>`).join('');
  $('#menuNav').innerHTML=DB.nav.map((n,i)=>`<a href="${navHref(n)}" data-i="${i}"><span>${esc(n.label)}</span></a>`).join('');
  $('#menuMedia').innerHTML=DB.nav.map((n,i)=>phHtml(n.imgs[0]&&n.imgs[0].img,'d'+(i===0?' on':''))).join('');initSlots($('#menuMedia'));
  const site=DB.site;$('#menuSub').innerHTML=[['#stores','Stores'],['#help?tab=faq','FAQs'],['#help?tab=care','Care guides'],['#contact','Contact'],['#collections','Collections']].map(([h,t])=>`<a href="${h}">${t}</a>`).join('');
  $('#menuFoot').innerHTML=`<span>${esc(site.name)}</span><span><a href="#contact" class="ul">Book an appointment</a></span><a href="#admin" class="ul">Admin</a>`;
  const links=$$('#menuNav a'),mph=$$('#menuMedia .ph');links.forEach(l=>{const f=()=>mph.forEach((p,i)=>p.classList.toggle('on',i===+l.dataset.i));l.addEventListener('mouseenter',f);l.addEventListener('focus',f)});
  $$('a',$('#menu')).forEach(a=>a.addEventListener('click',()=>setMenu(false)))}
function megaHtml(n){const mk=(h,items)=>`<div><h4>${h}</h4><ul>${items.map((x,i)=>`<li><a href="#shop?${x[1]}" style="--i:${i}">${esc(x[0])}</a></li>`).join('')}</ul></div>`;
  const base=n.q?n.q+'&':'';
  const cats=DB.cats.filter(c=>c.visible).map(c=>[c.name,base+'cat='+c.id]),occ=DB.occasions.filter(c=>c.visible).slice(0,5).map(o=>[o.name,(n.q&&/occ=/.test(n.q)?n.q.replace(/&?occ=[^&]*/,'')+'&':base)+'occ='+o.id]),pr=DB.bands.map(b=>[b.label,base+'price='+b.id]);
  return mk('Shop by category',[['All '+n.label.toLowerCase().replace('all ',''),n.q||''],...cats].map(x=>[x[0],x[1]]))+mk('Shop by occasion',occ)+mk('Shop by price',pr)+
   `<div class="mg-tiles">${(n.imgs||[]).slice(0,2).map(t=>`<a href="#shop?${t.q||''}">${phHtml(t.img,'')}<span>${esc(t.t)}<small>Shop</small></span></a>`).join('')}</div>`}
function buildMega(n){$('#megaIn').innerHTML=megaHtml(n);initSlots($('#megaIn'))}
const mega=$('#mega');let mTimer,mCur=null;
function openMega(id){if(innerWidth<=1024)return;const n=DB.nav.find(x=>x.id===id);if(!n)return;clearTimeout(mTimer);
  if(mCur!==id){buildMega(n);mCur=id;$$('#navrow a').forEach(a=>a.setAttribute('aria-expanded',a.dataset.nav===id))}
  mega.classList.add('open');hdr.classList.add('solid','mega-on');hdr.classList.remove('up')}
function closeMega(now){clearTimeout(mTimer);const f=()=>{mega.classList.remove('open');mCur=null;$$('#navrow a').forEach(a=>a.setAttribute('aria-expanded','false'));hdr.classList.remove('mega-on');hdr.classList.toggle('solid',scrollY>40)};now?f():mTimer=setTimeout(f,240)}
{const nr=$('#navrow');
  nr.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const a=e.target.closest('a[data-nav]');a&&openMega(a.dataset.nav)});
  nr.addEventListener('focusin',e=>{const a=e.target.closest('a[data-nav]');a&&openMega(a.dataset.nav)});
  [nr,mega].forEach(el=>el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')closeMega()}));
  mega.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')clearTimeout(mTimer)});
  nr.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){const a=e.target.closest('a[data-nav]');if(a){e.preventDefault();openMega(a.dataset.nav);mega.querySelector('a')?.focus()}}if(e.key==='Escape')closeMega(true)});
  mega.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMega(true);$('#navrow a')?.focus()}});
  mega.addEventListener('click',e=>{if(e.target.closest('a'))closeMega(true)});
  nr.addEventListener('click',()=>closeMega(true));
  document.addEventListener('focusin',e=>{if(mega.classList.contains('open')&&!mega.contains(e.target)&&!nr.contains(e.target))closeMega(true)})}

/* scroll behaviour */
let lastY=0;
addEventListener('scroll',()=>{const y=scrollY;if(!mega.classList.contains('open'))hdr.classList.toggle('solid',y>40);hdr.classList.toggle('up',y>lastY&&y>300&&!menuOpen&&!mega.classList.contains('open')&&!OV.length);lastY=y},{passive:true});
{const b=$('#btt'),pg=$('#bttP');
  const upd=()=>{const h=document.documentElement.scrollHeight-innerHeight,p=h>0?scrollY/h:0;b.classList.toggle('on',scrollY>700);pg.style.strokeDashoffset=String(1-Math.min(1,p))};
  addEventListener('scroll',upd,{passive:true});upd();
  b.addEventListener('click',()=>{if(RM||!G){scrollTo({top:0,behavior:RM?'auto':'smooth'});return}const o={y:scrollY};gsap.to(o,{y:0,duration:Math.min(2,.9+scrollY/5000),ease:'power3.inOut',onUpdate:()=>scrollTo(0,o.y)})})}

/* full-screen menu (mobile / tablet) */
const menu=$('#menu'),mbtn=$('#mbtn');
function setMenu(o){if(o===menuOpen)return;menuOpen=o;mbtn.setAttribute('aria-expanded',o);mbtn.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);$('.t',mbtn).textContent=o?'Close':'Menu';
  document.body.style.overflow=o?'hidden':'';hdr.classList.remove('up');hdr.classList.toggle('menu-on',o);
  const links=$$('#menuNav a');
  if(o){menu.style.display='block';hdr.style.color='var(--ivory)';hdr.classList.remove('solid')}else{hdr.style.color='';hdr.classList.toggle('solid',scrollY>40)}
  if(!G){menu.style.clipPath=o?'inset(0)':'inset(0 0 100% 0)';if(!o)menu.style.display='none';if(o)links[0]&&links[0].focus();return}
  gsap.killTweensOf([menu,links.map(l=>l.querySelector('span'))]);
  if(o){gsap.to(menu,{clipPath:'inset(0 0 0% 0)',duration:.9,ease:'power3.inOut'});gsap.fromTo(links.map(l=>l.querySelector('span')),{yPercent:105},{yPercent:0,duration:1.1,ease:'expo.out',stagger:.06,delay:.35});gsap.fromTo('.menu-foot,.menu-media,#menuSub',{opacity:0},{opacity:1,duration:.8,delay:.6});setTimeout(()=>links[0]&&links[0].focus(),400)}
  else gsap.to(menu,{clipPath:'inset(0 0 100% 0)',duration:.6,ease:'power3.inOut',onComplete:()=>menu.style.display='none'})}
mbtn.addEventListener('click',()=>setMenu(!menuOpen));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen){setMenu(false);mbtn.focus()}});
addEventListener('resize',()=>{if(innerWidth>1024&&menuOpen)setMenu(false);setHH()});

/* ---------- wishlist, bag, drawer ---------- */
const drawer=$('#drawer');let dTab='bag';
const bagLines=()=>S.bag.map(r=>({r,p:pById(r.id)})).filter(x=>x.p);
function counts(b){const n=S.bag.reduce((a,x)=>a+x.q,0),w=S.wish.length;
  [['bBdg',n],['wBdg',w]].forEach(([id,v])=>{const el=$('#'+id),was=+el.textContent;el.textContent=v;el.classList.toggle('on',v>0);if(b&&v!==was){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});
  $('#bagN').textContent=n;$('#wishN').textContent=w}
function rowHtml(p,i,kind,r){const rm=`<button class="rm-b" data-rm="${kind}" data-id="${p.id}" aria-label="Remove ${esc(p.name)}"><svg viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11"/></svg></button>`;
  const mid=kind==='bag'?`<div class="qty"><button type="button" data-q="-1" data-id="${p.id}" aria-label="Decrease quantity of ${esc(p.name)}">−</button><span class="qv" aria-live="polite"><span>${r.q}</span></span><button type="button" data-q="1" data-id="${p.id}" aria-label="Increase quantity of ${esc(p.name)}">+</button></div>`
    :(p.stock>0?`<button class="btn" type="button" data-tobag="${p.id}" style="min-height:44px;padding:0 18px">Move to bag</button>`:'<span class="label">Sold out</span>');
  return `<div class="dr-row" style="--i:${i}" data-row="${p.id}">${phHtml(p.imgs[0],'sm')}<div><a href="#product-${p.id}" class="dr-n">${esc(p.name)}</a><span class="label">${esc(specLine(p))}${r&&r.sz?' · '+esc(p.sizeLabel||'Size')+' '+esc(r.sz):''}</span><span class="pr">${priceHtml(p)}</span>${mid}</div>${rm}</div>`}
function bagTotals(){return totals(S.bag.map(r=>({pid:r.id,q:r.q})),DB,S.offer)}
function renderFoot(){const f=$('#drFoot'),t=bagTotals();
  if(dTab==='wish'){f.innerHTML=`<a href="#shop" class="btn" style="width:100%">Continue exploring${arrow}</a>`;return}
  if(!S.bag.length){f.innerHTML='';return}
  f.innerHTML=`<div class="cpn"><label class="sr" for="cpnIn">Offer code</label><input id="cpnIn" placeholder="Offer code" value="${esc(S.offer||'')}" autocomplete="off"><button type="button" id="cpnBtn">Apply</button></div><p class="cpn-n" id="cpnN" aria-live="polite"></p>
<div class="dr-sum"><div><span>Subtotal (incl. GST)</span><span>${inr(t.sub)}</span></div>${t.disc?`<div><span>Offer ${esc(S.offer.toUpperCase())}</span><span>−${inr(t.disc)}</span></div>`:''}${t.ship?`<div><span>Shipping</span><span>${inr(t.ship)}</span></div>`:''}<div class="t"><span>Total</span><span>${inr(t.total)}</span></div></div>${t.est?'<p class="pkind est">Includes estimated prices — confirmed by the boutique before you pay.</p>':''}
${t.por?`<p class="fnote">${t.por} piece${t.por>1?'s are':' is'} price-on-request and not included in the total.</p>`:''}
<a href="#checkout" class="btn solid" style="width:100%">Checkout${arrow}</a>`;
  const n=$('#cpnN');if(S.offer){const o=offerAmt(S.offer,t.sub+t.disc);n.className='cpn-n '+(o.ok?'ok':'no');n.textContent=o.ok?o.o.label:(o.min?`Valid on orders above ${inr(o.min)}.`:'This code is not valid.')}}
function renderDrawer(){
  const L=bagLines();
  $('#pBag').innerHTML=L.length?L.map((x,i)=>rowHtml(x.p,i,'bag',x.r)).join(''):'<p class="dr-empty">Your bag is empty.<br>Pieces you add appear here.</p>';
  const W=S.wish.map(pById).filter(Boolean);
  $('#pWish').innerHTML=W.length?W.map((p,i)=>rowHtml(p,i,'wish')).join(''):'<p class="dr-empty">Nothing saved yet.<br>Tap the heart on any piece.</p>';
  initSlots(drawer);renderFoot();
  $('#pBag').hidden=dTab!=='bag';$('#pWish').hidden=dTab!=='wish';
  $$('.tabs [role=tab]',drawer).forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===dTab));
  const b=$(`.tabs [data-tab="${dTab}"]`),ind=$('.tab-ind');ind.style.setProperty('--x',b.offsetLeft+'px');ind.style.setProperty('--w',b.offsetWidth+'px')}
function openDrawer(tab){dTab=tab;renderDrawer();$('#toasts').replaceChildren();openOv(drawer)}
function toggleWish(id,btn){const on=!isWish(id);if(on)S.wish.push(id);else S.wish=S.wish.filter(x=>x!==id);save();
  $$(`.fav[data-id="${id}"],[data-wish="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',on));
  if(btn&&on){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
  counts(true);toast(on?'Saved to your pieces':'Removed from saved',on?{label:'View',fn:()=>openDrawer('wish')}:null)}
function addBag(id,q=1,quiet,sz){const p=pById(id);if(!p||p.stock<=0||isPor(p)){toast(p&&isPor(p)?'This piece is price on request — enquire on WhatsApp.':'Sorry, this piece is sold out.');return false}
  if(String(p.sizes||'').trim()&&!sz){toast(`Please choose a ${(p.sizeLabel||'size').toLowerCase()} on the piece page first.`);if(curP&&curP.id===id){const z=$('#pdp .psize');z&&z.scrollIntoView({block:'center'})}return false}
  const r=S.bag.find(x=>x.id===id),have=r?r.q:0;if(have+q>p.stock){toast(`Only ${p.stock} available.`);return false}
  if(r){r.q+=q;if(sz)r.sz=sz}else S.bag.push(sz?{id,q,sz}:{id,q});save();counts(true);if(!quiet)toast('Added to your bag',{label:'View bag',fn:()=>openDrawer('bag')});return true}
function flash(b){b.classList.add('done');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('done'),2200)}
function dropRow(row,after){row.style.height=row.offsetHeight+'px';void row.offsetHeight;row.classList.add('rm');setTimeout(()=>{row.remove();after&&after()},RM?0:800)}
drawer.addEventListener('click',e=>{
  const rm=e.target.closest('[data-rm]');
  if(rm){const id=rm.dataset.id,row=rm.closest('.dr-row');if(rm.dataset.rm==='bag')S.bag=S.bag.filter(x=>x.id!==id);else{S.wish=S.wish.filter(x=>x!==id);$$(`.fav[data-id="${id}"],[data-wish="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',false))}
    save();counts(true);dropRow(row,renderDrawer);return}
  const q=e.target.closest('[data-q]');
  if(q){const id=q.dataset.id,r=S.bag.find(x=>x.id===id),p=pById(id),d=+q.dataset.q,n=r.q+d;if(n<1||n>9)return;if(n>p.stock){toast(`Only ${p.stock} available.`);return}r.q=n;save();counts(true);roll($('.qv',q.parentElement),n,d>0?1:-1);renderFoot();return}
  const tb=e.target.closest('[data-tobag]');
  if(tb){const id=tb.dataset.tobag;if(addBag(id,1,true)){S.wish=S.wish.filter(x=>x!==id);save();$$(`.fav[data-id="${id}"],[data-wish="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',false));counts(true);dropRow(tb.closest('.dr-row'),renderDrawer);toast('Moved to your bag')}return}
  const tab=e.target.closest('[data-tab]');if(tab){dTab=tab.dataset.tab;renderDrawer();return}
  if(e.target.closest('#cpnBtn')){S.offer=$('#cpnIn').value.trim();save();renderFoot();return}
  if(e.target.closest('a[href^="#"]'))closeOv(drawer)});
drawer.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cpnIn'){e.preventDefault();$('#cpnBtn').click()}});

/* ---------- search ---------- */
const sp=$('#search'),si=$('#sInput');
function searchProducts(q){q=q.trim().toLowerCase();if(!q)return live().slice().sort((a,b)=>b.sales-a.sales).slice(0,4);
  const terms=q.split(/\s+/);return live().map(p=>{const hay=[p.name,p.sub,p.sku,catName(p.cat),p.metal,p.purity,p.gems.join(' '),p.occ.map(occName).join(' '),colName(p.col),p.tags.join(' ')].join(' ').toLowerCase();let s=0;terms.forEach(t=>{if(hay.includes(t))s+=p.name.toLowerCase().includes(t)?3:1;else s-=99});return{p,s}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).map(x=>x.p)}
function renderSearch(q){const r=searchProducts(q);
  $('#sRes').innerHTML=r.map((p,i)=>`<a href="#product-${p.id}" data-pid="${p.id}" style="--i:${i}">${phHtml(p.imgs[0],'sm')}<span>${esc(p.name)}</span><small>${calc(p)?inr(priceOf(p)):esc(porLbl())} · ${esc(catName(p.cat))}</small></a>`).join('');
  $('#sLbl').textContent=q.trim()?(r.length?`${r.length} piece${r.length===1?'':'s'}`:'No pieces match your search.'):'Popular pieces';initSlots($('#sRes'));
  const all=q.trim()&&r.length?`<a href="#shop?q=${encodeURIComponent(q.trim())}" class="tlink" style="grid-column:1/-1"><span class="ul rest">See all results in the shop</span>${arrow}</a>`:'';if(all)$('#sRes').insertAdjacentHTML('beforeend',all)}
function openSearch(){closeMega(true);$('#sSug').innerHTML=DB.nav.slice(1).map(n=>`<a class="chip" href="${navHref(n)}">${esc(n.label)}</a>`).join('');renderSearch(si.value);openOv(sp,{focus:si})}
si.addEventListener('input',()=>renderSearch(si.value));
si.addEventListener('keydown',e=>{if(e.key==='Enter'&&si.value.trim()){closeOv(sp);location.hash='#shop?q='+encodeURIComponent(si.value.trim())}});
sp.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))closeOv(sp)});

/* ---------- account modal ---------- */
function openAuth(){const b=$('#auBox'),u=S.user;
  if(u){b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><p class="label">Signed in</p><h2 class="d3" id="auT">${esc(u.name)}</h2><p class="muted" style="margin:6px 0 22px">${esc(u.email)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a href="#account" class="btn solid" data-close>Your account${arrow}</a><button class="btn" type="button" id="auOut">Sign out</button></div>`;
    $('#auOut',b).onclick=()=>{S.user=null;save();closeOv($('#mAuth'));toast('Signed out')}}
  else{b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><p class="label">Account</p><h2 class="d3" id="auT">Sign in or register</h2><p class="muted" style="margin:6px 0 0">Prototype: no password. Your details save an order history and prefill checkout.</p>
<form id="auForm" novalidate><div class="fg2"><div class="f full"><label for="auN">Full name</label><input id="auN" autocomplete="name" data-autofocus></div><div class="f"><label for="auE">Email</label><input id="auE" type="email" autocomplete="email"></div><div class="f"><label for="auP">Phone</label><input id="auP" type="tel" autocomplete="tel"></div></div><button class="btn solid" type="submit">Continue${arrow}</button></form>`;
    $('#auForm',b).addEventListener('submit',e=>{e.preventDefault();const n=$('#auN'),m=$('#auE'),ph=$('#auP');let ok=true;
      [[n,n.value.trim().length>1,'Please enter your name.'],[m,validEmail(m.value),'Please enter a valid email.']].forEach(([i,t,msg])=>{fieldErr(i,t?'':msg);if(!t&&ok){i.focus();ok=false}});if(!ok)return;
      let c=DB.customers.find(x=>x.email.toLowerCase()===m.value.trim().toLowerCase());if(!c){c={id:custId(m.value),name:n.value.trim(),email:m.value.trim(),phone:ph.value.trim(),city:'',joined:today()};DB.customers.push(c)}else{c.name=n.value.trim();if(ph.value.trim())c.phone=ph.value.trim()}
      saveDB();S.user={id:c.id,name:c.name,email:c.email,phone:c.phone};save();closeOv($('#mAuth'));toast('Welcome, '+c.name.split(' ')[0]);if(cur==='account')renderAccount()})}
  openOv($('#mAuth'))}

/* ---------- appointment modal ---------- */
function openAppt(pid){const b=$('#apBox'),p=pid&&pById(pid),u=S.user||{};
  const t=new Date();t.setDate(t.getDate()+1);const min=t.toISOString().slice(0,10);
  b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><p class="label">Appointment</p><h2 class="d3" id="apT" style="margin-top:6px">Book a private viewing</h2>${p?`<p class="muted" style="margin:6px 0 0">For: ${esc(p.name)}</p>`:''}
<form id="apForm" novalidate><div class="fg2">
<div class="f"><label for="apN">Full name</label><input id="apN" autocomplete="name" value="${esc(u.name||'')}" data-autofocus></div>
<div class="f"><label for="apP">Phone</label><input id="apP" type="tel" autocomplete="tel" value="${esc(u.phone||'')}"></div>
<div class="f"><label for="apS">Boutique</label><select id="apS">${DB.stores.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc(s.city)}</option>`).join('')}</select></div>
<div class="f"><label for="apK">Visit type</label><select id="apK"><option>Private viewing</option><option>Bridal consultation</option><option>Resizing / repair</option><option>Gold or stone enquiry</option></select></div>
<div class="f"><label for="apD">Preferred date</label><input id="apD" type="date" min="${min}"></div>
<div class="f"><label for="apT2">Preferred time</label><select id="apT2"><option>Morning (10–13)</option><option>Afternoon (13–17)</option><option>Evening (17–20)</option></select></div>
<div class="f full"><label for="apM">Anything we should prepare? (optional)</label><textarea id="apM" rows="2"></textarea></div></div>
<button class="btn solid" type="submit">Request appointment${arrow}</button></form>
<div class="m-ok" id="apOk" role="status"><h3 class="d3" style="margin:24px 0 10px">Request received.</h3><p class="muted" id="apOkT" style="margin:0"></p></div>`;
  $('#apForm',b).addEventListener('submit',e=>{e.preventDefault();const n=$('#apN'),ph=$('#apP'),d=$('#apD');let ok=true;
    [[n,n.value.trim().length>1,'Please enter your name.'],[ph,ph.value.trim().replace(/\D/g,'').length>=7,'Please add a phone number.'],[d,d.value>=min,'Please choose a future date.']].forEach(([i,t,msg])=>{fieldErr(i,t?'':msg);if(!t&&ok){i.focus();ok=false}});if(!ok)return;
    DB.appointments.unshift({id:uid('a'),name:n.value.trim(),phone:ph.value.trim(),date:d.value,time:$('#apT2').value,store:$('#apS').value,kind:$('#apK').value,note:$('#apM').value.trim(),status:'requested',pid:pid||''});saveDB();
    $('#apForm',b).hidden=true;$('#apOk').classList.add('on');$('#apOkT').textContent=`${dfmt(d.value)}, ${$('#apT2').value.split(' (')[0].toLowerCase()} — the boutique will confirm by phone. Prototype: nothing is sent outside this browser.`});
  openOv($('#mAppt'))}

/* ---------- quick view ---------- */
function openQuick(id){const p=pById(id);if(!p)return;const b=$('#qvBox');let gi=0;
  const c=calc(p);
  b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><div class="qv-g"><div><div id="qvMain">${phHtml(p.imgs[0],'')}</div><div class="qv-th">${p.imgs.map((im,i)=>`<button type="button" data-g="${i}" aria-current="${i===0}" aria-label="Image ${i+1}">${phHtml(im,'')}</button>`).join('')}</div></div>
<div><p class="label">${esc(catName(p.cat))}${p.col?' · '+esc(colName(p.col)):''}</p><h2 id="qvT">${esc(p.name)}</h2><p class="pp"><span>${priceHtml(p).replace(/<b>/,'<b style="font:400 32px/1 var(--serif)">')}</span></p><p class="psub">${c?'Inclusive of GST · ':''}${esc(specLine(p))}</p>
<p class="pdesc" style="margin:0 0 18px">${esc(p.desc)}</p>
<div style="display:grid;gap:10px"><div style="display:flex;gap:10px;flex-wrap:wrap">${isPor(p)?`<a class="btn solid wa-b" data-wa="${p.id}" target="_blank" rel="noopener" href="${esc(waLink(waText(p)))}">Enquire on WhatsApp${arrow}</a>`:`<button class="btn solid" type="button" id="qvAdd" ${p.stock<=0?'disabled':''}>${p.stock<=0?'Sold out':'Add to bag'}${arrow}</button>`}<button class="btn" type="button" data-wishb="${p.id}" aria-pressed="${isWish(p.id)}">${isWish(p.id)?'Saved':'Save'}</button></div>
<a href="#product-${p.id}" class="tlink" data-close><span class="ul rest">View full details</span>${arrow}</a></div></div></div>`;
  const main=$('#qvMain',b);initSlots(b);
  $$('.qv-th button',b).forEach(t=>t.addEventListener('click',()=>{gi=+t.dataset.g;main.innerHTML=phHtml(p.imgs[gi],'');initSlots(main);$$('.qv-th button',b).forEach(x=>x.setAttribute('aria-current',x===t))}));
  const add=$('#qvAdd',b);add&&add.addEventListener('click',()=>{if(addBag(p.id,1,true)){add.innerHTML=TICK+' Added';setTimeout(()=>{closeOv($('#mQuick'));openDrawer('bag')},500)}});
  $('[data-wishb]',b).addEventListener('click',e=>{toggleWish(p.id);const on=isWish(p.id);e.currentTarget.textContent=on?'Saved':'Save';e.currentTarget.setAttribute('aria-pressed',on)});
  openOv($('#mQuick'))}

/* ---------- global click delegation ---------- */
document.addEventListener('click',e=>{
  const fav=e.target.closest('.fav');if(fav){e.preventDefault();toggleWish(fav.dataset.id,fav);return}
  const wt=e.target.closest('[data-wish]');if(wt){toggleWish(wt.dataset.wish,wt);return}
  const qk=e.target.closest('[data-quick]');if(qk){e.preventDefault();openQuick(qk.dataset.quick);return}
  const cb=e.target.closest('[data-cmp]');if(cb){e.preventDefault();toggleCmp(cb.dataset.cmp);return}
  const cx=e.target.closest('[data-cmp-rm]');if(cx){e.preventDefault();removeCmp(cx.dataset.cmpRm);return}
  if(e.target.closest('[data-cmp-open]')){openCompare();return}
  if(e.target.closest('[data-cmp-clear]')){S.cmp=[];save();syncCmp();return}
  const sh=e.target.closest('[data-share]');if(sh){shareProduct(sh.dataset.share);return}
  const wa=e.target.closest('[data-wa]');if(wa){const p=pById(wa.dataset.wa);logEnquiry('whatsapp',{msg:'WhatsApp enquiry about '+(p?p.name:''),pid:wa.dataset.wa});if(!String(DB.site.whatsapp).replace(/\D/g,''))toast('No WhatsApp number is set yet — add it in Admin › Settings. Enquiry saved.')}
  const ap=e.target.closest('[data-appt]');if(ap){e.preventDefault();openAppt(ap.dataset.appt||'');return}
  const cm=e.target.closest('a.cmedia,a.cinfo');if(cm&&G&&!e.metaKey&&!e.ctrlKey){const c=cm.closest('.card'),m=c&&$('.card-media',c);if(m)pendingShared=m}
});
let pendingShared=null;
$('#sBtn').addEventListener('click',openSearch);$('#sPill').addEventListener('click',openSearch);
$('#bBtn').addEventListener('click',()=>openDrawer('bag'));$('#wBtn').addEventListener('click',()=>openDrawer('wish'));$('#uBtn').addEventListener('click',()=>{if(S.user&&!adminMode()){location.hash='#account'}else openAuth()});

/* ---------- hover polish: tilt, magnetic, glow ---------- */
if(FINE&&!RM){
  let tiltEl=null;
  document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const m=e.target.closest&&e.target.closest('.cmedia');
    if(tiltEl&&(!m||m.firstElementChild!==tiltEl)){tiltEl.style.transform='';tiltEl=null}
    if(!m)return;const c=m.firstElementChild,r=c.getBoundingClientRect();tiltEl=c;
    const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    c.style.transform=`rotateY(${(px-.5)*7}deg) rotateX(${(.5-py)*7}deg)`;c.style.setProperty('--gx',px*100+'%');c.style.setProperty('--gy',py*100+'%')},{passive:true});
  const g=$('#glow');let tx=0,ty=0,gx=0,gy=0,run=false,first=true;
  const loop=()=>{gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;g.style.transform=`translate3d(${gx}px,${gy}px,0)`;if(Math.abs(tx-gx)+Math.abs(ty-gy)>.5)requestAnimationFrame(loop);else run=false};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(first){gx=tx;gy=ty;first=false}g.classList.add('on');if(!run){run=true;requestAnimationFrame(loop)}},{passive:true});
  document.documentElement.addEventListener('mouseleave',()=>g.classList.remove('on'));
  if(G){let mg=null;const rs=el=>gsap.to(el,{x:0,y:0,duration:.7,ease:'power3.out',overwrite:'auto'});
    document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest('.btn:not(.sm),.rnd,.ib');
      if(mg&&mg!==el){rs(mg);mg=null}if(!el)return;mg=el;const r=el.getBoundingClientRect();
      gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.28,y:(e.clientY-r.top-r.height/2)*.28,duration:.5,ease:'power3.out',overwrite:'auto'})},{passive:true})}
}

/* ---------- horizontal tracks ---------- */
function wireTrack(t){if(!t||t.dataset.w)return;t.dataset.w=1;const bar=document.createElement('div');bar.className='tprog';bar.innerHTML='<i></i>';t.after(bar);
  const upd=()=>{const max=t.scrollWidth-t.clientWidth,p=max>0?t.scrollLeft/max:0,w=Math.max(.12,t.clientWidth/t.scrollWidth);bar.style.setProperty('--w',w*100+'%');bar.firstChild.style.setProperty('--x',p*(1/w-1)*100+'%');bar.hidden=max<=0};
  let raf=0;t.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);setTimeout(upd,80);
  t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();t.scrollBy({left:(e.key==='ArrowRight'?1:-1)*t.clientWidth*.8,behavior:RM?'auto':'smooth'})}});
  if(FINE){let down=false,sx=0,sl=0,moved=0;t.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('button'))return;down=true;moved=0;sx=e.clientX;sl=t.scrollLeft});
    addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-sx;moved=Math.abs(d);if(moved>6){t.classList.add('drag');t.scrollLeft=sl-d}});
    addEventListener('pointerup',()=>{if(down){down=false;setTimeout(()=>t.classList.remove('drag'),0)}})}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b)return;const t=document.getElementById(b.dataset.for);t&&t.scrollBy({left:+b.dataset.tr*t.clientWidth*.8,behavior:RM?'auto':'smooth'})});

/* ---------- loader ---------- */
function loader(done){const L=$('#loader');
  if(!L||RM){L&&(L.style.display='none');done();return}
  $('.ld-mark',L).innerHTML=[...'TRIYAKSH'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
  const bar=$('.ld-line b',L),pct=$('.ld-pct',L),t0=performance.now(),MIN=1500,MAX=3200;let ready=false,p=0;
  Promise.race([Promise.all([document.fonts?document.fonts.ready:0,new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}))]),new Promise(r=>setTimeout(r,MAX))]).then(()=>ready=true);
  (function tick(now){const el=now-t0,target=ready?Math.min(1,el/MIN):Math.min(.85,el/MIN*.85);p+=(target-p)*.14;
    bar.style.transform=`scaleX(${p})`;pct.textContent=Math.round(p*100);
    if(ready&&el>=MIN&&p>.985){bar.style.transform='scaleX(1)';pct.textContent='100';setTimeout(()=>{L.classList.add('out');done();setTimeout(()=>L.classList.add('gone'),1250)},260);return}
    requestAnimationFrame(tick)})(t0)}

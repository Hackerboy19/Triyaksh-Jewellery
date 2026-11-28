/* ================= admin · live preview =================
   Every edit form shows the storefront as it will look with the unsaved changes.
   Previews are drawn with the shop's own templates (heroHtml, SEC, pdpHtml, storyHtml…)
   inside an isolated iframe that carries the site's stylesheet, so phone and desktop
   media queries respond to the real width. Nothing is saved until the form is saved. */
const PV={dev:(()=>{let v=null;try{v=localStorage.getItem('tfpvd')}catch(e){}return v||(innerWidth<700?'mob':'desk')})(),css:null,links:null};
const PV_W={desk:1280,mob:390};
const PV_FIX=`html,body{margin:0;background:var(--ivory);overflow:hidden}
*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
[data-reveal],[data-split],.w>span,.ln,.wd,[data-mask],[data-par],.ph,.ph-in,.mega li a{opacity:1!important;transform:none!important;clip-path:none!important;visibility:visible!important}
.ph-in{inset:0!important}a,button,input,select,textarea,label{pointer-events:none!important}
.hdr{position:relative!important;transform:none!important}.mega{position:relative!important;top:0!important}
.pv-cap{font:600 11px/1 Manrope,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6B655E;padding:22px var(--pad) 10px;margin:0}
.pv-ratepop{position:static!important;margin:24px var(--pad);max-width:340px}
.pdp{margin-top:0!important;padding-top:8px!important}`;
function pvAssets(){if(PV.css==null){PV.css=$$('style').map(s=>s.textContent).join('\n');PV.links=$$('link[rel=stylesheet]').map(l=>`<link rel="stylesheet" href="${esc(l.href)}">`).join('')}}
/* turn lazy image slots into ready-to-paint ones (the iframe runs no scripts) */
function pvPrep(html){const d=document.createElement('div');d.innerHTML=html;
  $$('.ph',d).forEach(p=>{if(p.querySelector(':scope>.ph-in'))return;const s=p.dataset.src;
    p.insertAdjacentHTML('afterbegin',`<span class="ph-in"><i class="ph-img"${s?` style="background-image:url(&quot;${esc(s)}&quot;)"`:''}></i></span>`);if(s)p.classList.add('loaded')});
  return d.innerHTML}
/* run a storefront template against a patched copy of DB, then put DB back */
function withDB(patch,fn){const saved={};const set=(k,v)=>{if(!(k in saved))saved[k]=DB[k];DB[k]=v};
  try{patch(set);return fn()}finally{Object.keys(saved).forEach(k=>DB[k]=saved[k])}}
const listWith=(arr,i,w,isNew)=>{const c=arr.slice();if(isNew||i==null)c.push(w);else c[i]=w;return c};
const secOf=type=>DB.home.find(s=>s.type===type)||{title:'',sub:''};
const pvCap=t=>`<p class="pv-cap">${esc(t)}</p>`;
/* the site header, with the announcement, menu row or an open mega-menu swapped in */
function pvHeader(o={}){const h=$('#hdr').cloneNode(true);h.classList.remove('scrolled','hide');
  const a=$('#ann',h),A=o.ann||DB.announce;
  if(A.on&&A.text){a.style.display='';h.classList.add('has-ann');a.innerHTML=annHtml(A)}else{a.style.display='none';h.classList.remove('has-ann')}
  if(o.nav){const r=$('#navrow',h);if(r)r.innerHTML=o.nav.map(n=>`<a href="${navHref(n)}" aria-expanded="${o.mega&&n===o.mega?'true':'false'}">${esc(n.label)}</a>`).join('')}
  const m=$('#mega',h);if(m){if(o.mega){m.classList.add('open');$('#megaIn',m).innerHTML=megaHtml(o.mega)}else m.classList.remove('open')}
  return h.outerHTML}

/* ---------- the panel ---------- */
function pvMount(host,render){host.innerHTML=`<div class="lpv" data-lpv><div class="lpv-h"><span class="lpv-t">Live preview</span><span class="lpv-note" data-pvnote></span><div class="lpv-dev" role="group" aria-label="Preview size"><button type="button" data-pvd="desk">Desktop</button><button type="button" data-pvd="mob">Phone</button></div><a class="lpv-open" data-pvlink target="_blank" rel="noopener" hidden>Open page ↗</a><button type="button" class="lpv-tg" data-pvt aria-expanded="true">Hide</button></div><div class="lpv-stage" data-pvstage><iframe title="Live preview of the shop" tabindex="-1"></iframe></div></div>`;
  const el=host.firstElementChild,ctl={el,render,t:0,ready:false,dev:null};
  ctl.update=()=>{clearTimeout(ctl.t);ctl.t=setTimeout(()=>pvDraw(ctl),140)};
  el.addEventListener('click',e=>{const d=e.target.closest('[data-pvd]');
    if(d){e.stopPropagation();PV.dev=d.dataset.pvd;try{localStorage.setItem('tfpvd',PV.dev)}catch(x){}pvDraw(ctl);return}
    const t=e.target.closest('[data-pvt]');if(t){e.stopPropagation();const min=el.classList.toggle('min');t.textContent=min?'Show':'Hide';t.setAttribute('aria-expanded',String(!min));if(!min)pvFit(ctl)}});
  if('ResizeObserver' in window){let lw=0;ctl.ro=new ResizeObserver(()=>{const w=el.clientWidth;if(w!==lw){lw=w;pvFit(ctl)}});ctl.ro.observe(el)}
  pvDraw(ctl);return ctl}
function pvDraw(ctl){if(!ctl.el.isConnected)return;pvAssets();let r;
  try{r=ctl.render()||{}}catch(e){console.error(e);r={html:'<p style="padding:32px;font:15px Manrope,sans-serif">The preview could not be drawn for this change.</p>'}}
  const el=ctl.el,dev=PV.dev;el.classList.toggle('mob',dev==='mob');
  $$('[data-pvd]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pvd===dev)));
  const n=$('[data-pvnote]',el);n.textContent=r.note||'';n.classList.toggle('warn',!!r.warn);
  const l=$('[data-pvlink]',el);if(r.link){l.hidden=false;l.href=r.link}else l.hidden=true;
  ctl.V=PV_W[dev];ctl.fixed=r.h==='screen'?(dev==='mob'?760:800):(r.h||0);
  const ifr=$('iframe',el),body=pvPrep(r.html||'');
  if(ctl.ready&&ctl.dev===dev){try{const d=ifr.contentDocument;d.body.className=r.cls||'';d.body.innerHTML=body;pvFit(ctl);return}catch(e){}}
  ctl.dev=dev;ctl.ready=false;ifr.style.width=ctl.V+'px';
  ifr.onload=()=>{ctl.ready=true;pvFit(ctl);try{ifr.contentDocument.fonts.ready.then(()=>pvFit(ctl))}catch(e){}setTimeout(()=>pvFit(ctl),500)};
  ifr.srcdoc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=${ctl.V}">${PV.links}<style>${PV.css}</style><style>${PV_FIX}</style></head><body class="${esc(r.cls||'')}">${body}</body></html>`}
function pvFit(ctl){const el=ctl.el;if(!el.isConnected||el.classList.contains('min'))return;const st=$('[data-pvstage]',el),ifr=$('iframe',st);
  const avail=el.clientWidth-(ctl.dev==='mob'?12:2);if(avail<=0)return;const sc=Math.min(1,avail/ctl.V);let H=ctl.fixed;
  if(!H){try{const d=ifr.contentDocument;if(!d||!d.body)return;ifr.style.height='40px';H=Math.min(4000,Math.max(80,d.documentElement.scrollHeight))}catch(e){H=640}}
  ifr.style.height=H+'px';ifr.style.transform=`scale(${sc})`;st.style.height=Math.ceil(H*sc)+'px';st.style.width=ctl.dev==='mob'?Math.ceil(ctl.V*sc)+'px':''}

/* ---------- what each editor previews ---------- */
const pvHidden=(on,what)=>on?'':`Hidden — ${what} is not shown in the shop until it is switched on.`;
function pvHelp(tab,inner){return `<div class="phead"><div class="wrap"><div class="crumbs"><span>Help</span></div></div></div><div class="wrap">${inner}</div>`}
function pvOpenAcc(html,q){const d=document.createElement('div');d.innerHTML=html;const b=$$('.acc-b',d).find(x=>x.textContent.trim()===String(q||'').trim());if(b){b.setAttribute('aria-expanded','true');b.nextElementSibling.classList.add('on');b.closest('.acc-i').style.outline='2px solid var(--champ)'}return d.innerHTML}
const PVS={
  banners:(w,i,isNew)=>({html:withDB(s=>s('banners',[Object.assign({},w,{visible:true})]),heroHtml),h:'screen',note:pvHidden(w.visible,'this banner'),warn:!w.visible,link:'#home'}),
  campaigns:w=>({html:withDB(s=>s('campaigns',[Object.assign({},w,{id:'__pv',visible:true})]),()=>SEC.campaign({ref:'__pv'})),note:pvHidden(w.visible,'this campaign')||'Shown wherever a homepage campaign section points to it.',warn:!w.visible,link:'#home'}),
  trust:(w,i,n)=>({html:withDB(s=>s('trust',listWith(DB.trust,i,w,n)),()=>SEC.trust(secOf('trust'))),link:'#home'}),
  gallery:(w,i,n)=>{const L=listWith(DB.gallery,i,w,n),k=n?L.length-1:i;return {html:withDB(s=>s('gallery',k>5?[w,...L.filter(x=>x!==w)]:L),()=>SEC.gallery(secOf('gallery'))),note:k>5?'The homepage shows the first six; this image is shown first here so you can see it.':'',link:'#lookbook'}},
  cats:(w,i,n)=>({html:withDB(s=>s('cats',listWith(DB.cats,i,Object.assign({},w,{visible:true}),n)),()=>SEC.categories(secOf('categories'))),note:pvHidden(w.visible,'this category'),warn:!w.visible,link:'#home'}),
  collections:(w,i,n)=>({html:withDB(s=>s('collections',listWith(DB.collections,i,Object.assign({},w,{visible:true}),n)),()=>SEC.collections(secOf('collections'))),note:pvHidden(w.visible,'this collection'),warn:!w.visible,link:'#collections'}),
  occasions:(w,i,n)=>{const L=listWith(DB.occasions,i,Object.assign({},w,{visible:true}),n);return {html:withDB(s=>s('occasions',L),()=>pvHeader({nav:DB.nav,mega:DB.nav[0]})+(w.id==='wedding'?SEC.bridal(secOf('bridal')):'')),note:(pvHidden(w.visible,'this occasion')||'The menu lists the first five occasions.'),warn:!w.visible,link:'#shop?occ='+(w.id||'')}},
  bands:(w,i,n)=>({html:withDB(s=>s('bands',listWith(DB.bands,i,w,n)),()=>pvHeader({nav:DB.nav,mega:DB.nav[0]})),note:'Price bands appear in the menu and as a shop filter.',link:'#shop'}),
  nav:(w,i,n)=>{const L=listWith(DB.nav,i,w,n);return {html:pvHeader({nav:L,mega:w}),note:'Menu as it opens on desktop. Phones show the labels in the slide-out menu.',link:navHref(w)}},
  stores:(w,i,n)=>{const ST=listWith(DB.stores,i,w,n);return {html:`<div class="wrap" style="padding-top:28px"><div class="stores"><div><div class="st-list">${ST.map(s=>`<div class="st" aria-current="${s===w}"><h3>${esc(s.name)}</h3><p>${esc(s.city)} · ${esc(s.hours||'Hours to be supplied')}</p>${s.placeholder?'<span class="tagp">PLACEHOLDER — EDIT IN ADMIN</span>':''}</div>`).join('')}</div></div><div><div class="st-d"><p class="label">Selected boutique</p><h3 class="d3">${esc(w.name||'Boutique name')}</h3><p style="margin:0">${esc(w.addr||'')}${w.pin?' — '+esc(w.pin):''}<br>${esc(w.city||'')}</p><p class="muted" style="margin:0">${esc(w.hours||'Hours to be supplied')}${w.phone?' · '+esc(w.phone):''}</p><div class="row"><a class="btn solid sb">Book an appointment${arrow}</a><a class="btn sb">Directions${arrow}</a>${w.phone?'<a class="btn sb">Call</a>':''}</div></div></div></div></div>`,link:'#stores'}},
  faqs:(w,i,n)=>({html:pvOpenAcc(withDB(s=>s('faqs',listWith(DB.faqs,i,w,n)),()=>pvHelp('faq',helpBodyHtml('faq'))),w.q),note:'The question you are editing is shown open and outlined.',link:'#help?tab=faq'}),
  guides:(w,i,n)=>({html:withDB(s=>s('guides',listWith(DB.guides,i,w,n)),()=>pvHelp('care',helpBodyHtml('care'))),link:'#help?tab=care'}),
  offers:w=>{const o=Object.assign({},w,{id:'__pv',active:true,value:+w.value||0,cap:+w.cap||0,min:+w.min||0}),code=String(w.code||'CODE').trim()||'CODE';
    const rows=withDB(s=>s('offers',[Object.assign(o,{code})]),()=>[50000,200000,600000].map(v=>{const r=offerAmt(code,v);return `<div><span>Order of ${inr(v)}</span><span>${r.ok?'−'+inr(r.amt)+' → '+inr(v-r.amt):r.min?'Needs '+inr(r.min)+' or more':'Not applied'}</span></div>`}).join(''));
    return {html:`${pvCap('On a piece page')}<div class="wrap"><div class="offers"><div><code>${esc(code)}</code><span>${esc(w.label||'')}</span></div></div></div>${pvCap('In the bag, at different order values')}<div class="wrap"><div class="dr-sum" style="max-width:520px">${rows}</div></div>`,note:w.active?'':'Switched off — customers cannot use this code yet.',warn:!w.active}},
  product:w=>{const p=Object.assign({},w,{id:w.id||'__pv',imgs:(w.imgs||[]).filter(i=>i&&i.src).length?w.imgs.filter(i=>i&&i.src):[blankImg()],gems:w.gems||[],occ:w.occ||[],tags:w.tags||[]});
    const html=withDB(s=>s('products',[p,...DB.products.filter(x=>x.id!==p.id)]),()=>`${pvCap('Shop card')}<div class="wrap"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,320px))">${card(p)}</div></div>${pvCap('Piece page')}<div class="wrap"><div class="pdp">${pdpHtml(p)}</div></div>`);
    return {html,note:p.status==='live'?'':(p.status==='draft'?'Draft':'Archived')+' — hidden from the shop until its status is Live.',warn:p.status!=='live',link:w.id?'#product-'+w.id:''}},
  homeSection:w=>{const f=SEC[w.type];if(!f)return {html:''};const html=w.type==='hero'?heroHtml():withDB(s=>s('home',DB.home.map(x=>x.id===w.id?w:x)),()=>f(w));return {html,h:w.type==='hero'?'screen':0,note:pvHidden(w.visible,'this section'),warn:!w.visible,link:'#home'}},
  story:w=>({html:withDB(s=>s('cms',Object.assign({},DB.cms,{story:w})),storyHtml),link:'#story'}),
  craft:w=>({html:withDB(s=>s('cms',Object.assign({},DB.cms,{craft:w})),craftHtml),link:'#craft'}),
  announce:w=>({html:pvHeader({ann:w})+'<div style="height:140px"></div>',note:w.on?'':'Switched off — the bar is hidden.',warn:!w.on,link:'#home'}),
  philosophy:w=>({html:withDB(s=>s('cms',Object.assign({},DB.cms,{philosophy:w.philosophy})),()=>SEC.philosophy(secOf('philosophy'))),link:'#home'}),
  site:w=>{const site=Object.assign({},DB.site,w,{social:Object.assign({},DB.site.social,w.social||{})});
    return {html:withDB(s=>s('site',site),()=>`${pvCap('Contact page')}<div class="wrap">${contactHtml()}</div>${pvCap('Footer')}<footer class="ftr"><div class="wrap ftr-in"><div class="ftr-grid">${footerHtml()}</div><div class="ftr-base"><span>© 2026 ${esc(site.name)}</span></div></div></footer>`),link:'#contact'}},
  delivery:w=>{const D={def:w.def,rules:(w.rules||[]).filter(r=>String(r.p||'').trim()).map(r=>({p:String(r.p).trim(),days:r.days||w.def.days,note:r.note||''})),blocked:String(w.blockedTxt||'').split(',').map(x=>x.trim()).filter(Boolean)};
    const pins=['302001','110001','400001','560001','700001',...D.rules.map(r=>(r.p+'000000').slice(0,6))].filter((x,i,a)=>a.indexOf(x)===i);
    return {html:withDB(s=>s('delivery',D),()=>pvHelp('shipping',helpBodyHtml('shipping'))+`${pvCap('What customers see for these PIN codes')}<div class="wrap" style="padding-bottom:28px">${pins.map(v=>{const r=checkPin(v);return `<p class="pinres ${r.bad?'no':'ok'}" style="margin:0 0 6px">${esc(r.msg)}</p>`}).join('')}</div>`),link:'#help?tab=shipping'}},
  rates:w=>{const R=Object.assign({},DB.rates,w.r,{updated:dfmt(today()),note:w.note});const L=DB.products.filter(p=>!p.por&&p.metal&&p.status!=='archived').slice(0,8);
    const rows=L.map(p=>{const before=priceOf(p),after=withDB(s=>{s('rates',R);s('site',Object.assign({},DB.site,{gst:+w.gst||0}))},()=>priceOf(p));return `<div><span>${esc(p.name)}</span><span>${inr(before)} → <b>${inr(after)}</b></span></div>`}).join('');
    return {html:`${pvCap('Gold rate button in the header')}<div class="ratepop pv-ratepop">${ratesHtml(R)}</div>${pvCap('Prices in the shop')}<div class="wrap" style="padding-bottom:28px">${rows?`<div class="dr-sum" style="max-width:620px">${rows}</div>`:'<p class="muted">Every piece is price on request, so no shop prices change. Pieces priced by weight reprice from these rates.</p>'}</div>`}},
  states:w=>{const adj={};STATES.forEach((n,i)=>{const g=+w.adj[i].g||0,sv=+w.adj[i].s||0;if(g||sv)adj[n]={g,s:sv}});const SR={on:true,def:w.def||'',adj},R=DB.rates;
    const html=withDB(s=>s('rates',Object.assign({},R,{states:SR})),()=>{const L=Object.keys(adj),rows=['',...L].map(st=>`<tr><td>${esc(st||'India (national rate)')}</td>${['24K','22K','18K','925'].map(k=>`<td>${R[k]?inr(+R[k]+stateAdj(k,st)):'—'}</td>`).join('')}</tr>`).join('');
      const p=DB.products.find(x=>!x.por&&x.metal&&!(+x.fixed>0)&&x.status==='live');
      return `${pvCap('Gold rate menu in the header')}<div class="ratepop pv-ratepop">${ratesHtml(R,w.def||'')}</div>${pvCap('Rates per gram by state')}<div class="wrap"><div class="tbl-w"><table class="tbl v3"><thead><tr><th>Where</th><th>24K</th><th>22K</th><th>18K</th><th>Silver 925</th></tr></thead><tbody>${rows}</tbody></table></div></div>${p?pvCap('Example piece: '+p.name)+`<div class="wrap" style="padding-bottom:24px"><div class="dr-sum" style="max-width:520px">${['',...L.slice(0,6)].map(st=>{let v;const S0=S.state;try{S.state=st;DB.rates.states.def='';v=priceOf(p)}finally{S.state=S0}return `<div><span>${esc(st||'India')}</span><span>${inr(v)}</span></div>`}).join('')}</div></div>`:pvCap('Every piece is price on request, so shop prices do not change until a piece is priced by weight.')}`});
    return {html,note:w.on?(Object.keys(adj).length?(Object.keys(adj).length===1?'1 state differs':Object.keys(adj).length+' states differ')+' from the India rate. Rates per state are shown below.':'All states use the India rate.'):'Switched off — every shopper sees the India rate.',warn:!w.on}},
  customer:w=>({html:`${pvCap('On their order page and packing slip')}<div class="wrap" style="padding-bottom:28px;max-width:640px"><div class="info-b"><h3>Delivering to</h3><p>${esc(w.name||'Customer name')}<br>${esc(w.city||'City')}</p></div><div class="info-b"><h3>Contact</h3><p>${esc(w.email||'')}${w.phone?'<br>'+esc(w.phone):''}</p></div></div>`}),
  order:o=>{const h=$('#okHead'),b=$('#okBody'),ph=h.innerHTML,pb=b.innerHTML,t=document.title;let html='';
    try{renderOrder(o.no);html=`<div class="phead" style="padding-bottom:36px"><div class="wrap">${h.innerHTML}</div></div><div class="wrap">${b.innerHTML}</div>`}finally{h.innerHTML=ph;b.innerHTML=pb;document.title=t}
    return {html,note:'The customer’s order page. It updates when you change the status.',link:'#order-'+o.no}}
};

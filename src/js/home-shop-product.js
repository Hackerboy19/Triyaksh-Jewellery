/* ================= v3 · home, shop, product ================= */
const titleHtml=t=>{t=String(t||'');if(/<em>/.test(t))return rich(t);const w=t.trim().split(/\s+/);const last=w.pop();return (w.length?esc(w.join(' '))+' ':'')+'<em>'+esc(last)+'</em>'};
const secHead=(t,sub,link,lbl='View all')=>`<div class="sec-head sm"><div><h2 class="d2" data-split><span class="ln">${titleHtml(t)}</span></h2>${sub?`<p class="sub" data-reveal>${esc(sub)}</p>`:''}</div>${link?`<a href="${link}" class="tlink" data-reveal><span class="ul rest">${lbl}</span>${arrow}</a>`:''}</div>`;
const countIn=(f)=>live().filter(f).length;
const byTag=(tag,n)=>{let l=live().filter(p=>p.tags.includes(tag)).sort((a,b)=>tag==='new'?b.created.localeCompare(a.created):b.sales-a.sales);if(l.length<Math.min(3,n)){const ids=new Set(l.map(p=>p.id));l=l.concat(live().filter(p=>!ids.has(p.id)).sort((a,b)=>tag==='new'?b.created.localeCompare(a.created):b.sales-a.sales))}return l.slice(0,n)};
const trackBtns=id=>`<div class="track-ctl" data-reveal><button class="rnd" data-tr="-1" data-for="${id}" aria-label="Previous pieces"><svg viewBox="0 0 22 10" style="transform:scaleX(-1)"><use href="#a"/></svg></button><button class="rnd" data-tr="1" data-for="${id}" aria-label="Next pieces"><svg viewBox="0 0 22 10"><use href="#a"/></svg></button></div>`;

/* ---------- home ---------- */
function heroHtml(){const B=DB.banners.filter(b=>b.visible);if(!B.length)return '';
  return `<div class="hs" id="hs" role="region" aria-roledescription="carousel" aria-label="Featured collections">${B.map((b,i)=>`<div class="hs-slide${b.layout==='split'?' split':''}${i===0?' on':''}" data-theme="${esc(b.theme)}" role="group" aria-roledescription="slide" aria-label="${i+1} of ${B.length}">${phHtml(b.img,'',i<2?'data-eager':'')}<span class="hs-flat"></span><div class="hs-copy"><div class="wrap"><div><span class="hs-eyebrow">${esc(b.eyebrow)}</span><div class="hs-t" role="heading" aria-level="2">${rich(b.title)}</div></div><div class="hs-side"><p>${esc(b.body)}</p><a href="${esc(b.link)}" class="btn ${b.layout==='split'?'solid':'light'}">${esc(b.cta)}${arrow}</a></div></div></div></div>`).join('')}
<div class="hs-ctl"><div class="wrap"><div class="hs-bars">${B.map((b,i)=>`<button type="button" data-hsi="${i}" aria-label="Show slide ${i+1}: ${esc(plain(b.title))}" aria-current="${i===0}"><i><b></b></i></button>`).join('')}</div><span class="hs-num" aria-hidden="true">01 / ${String(B.length).padStart(2,'0')}</span>
<div class="hs-btns"><button class="rnd" type="button" data-hs="pp" aria-label="Pause slideshow"><svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor"><rect x="2.500" y="1.500" width="2.400" height="9"/><rect x="7.100" y="1.500" width="2.400" height="9"/></svg></button><button class="rnd" type="button" data-hs="-1" aria-label="Previous slide"><svg viewBox="0 0 22 10" style="transform:scaleX(-1)"><use href="#a"/></svg></button><button class="rnd" type="button" data-hs="1" aria-label="Next slide"><svg viewBox="0 0 22 10"><use href="#a"/></svg></button></div></div></div></div>`}
const SEC={
  hero:heroHtml,
  categories:s=>`<section class="hsec"><div class="wrap">${secHead(s.title,s.sub,'#shop','Shop all')}<div class="ct-row">${DB.cats.filter(c=>c.visible).map(c=>`<a class="cat-tile" href="#shop?cat=${c.id}" data-reveal>${phHtml(c.img,'')}<span class="sh"></span><span class="nm"><b>${esc(c.name)}</b><span>${countIn(p=>p.cat===c.id)} pieces</span></span></a>`).join('')}</div></div></section>`,
  trending:s=>`<section class="hsec tight"><div class="wrap">${secHead(s.title,s.sub,'#shop?tag=trending')}<div class="track" id="trTrack" tabindex="0" aria-label="Trending pieces">${byTag('trending',8).map(card).join('')}</div>${trackBtns('trTrack')}</div></section>`,
  new:s=>`<section class="hsec"><div class="wrap">${secHead(s.title,s.sub,'#shop?tag=new')}<div class="grid" id="newGrid">${byTag('new',3).map(card).join('')}</div></div></section>`,
  campaign:s=>{const c=DB.campaigns.find(x=>x.id===s.ref&&x.visible);if(!c)return '';return `<div class="camp camp-sm">${phHtml(c.img,'d','data-par="16" data-zoom')}<span class="hs-flat" style="display:block"></span><div class="camp-copy" style="z-index:3"><div class="wrap"><div><span class="hs-eyebrow" data-reveal>${esc(c.eyebrow)}</span><h2 class="d2" data-split><span class="ln">${rich(c.title)}</span></h2><p data-reveal style="margin:14px 0 0;max-width:40ch;color:rgba(247,245,240,.82)">${esc(c.body)}</p></div><a href="${esc(c.link)}" class="btn light" data-reveal>${esc(c.cta)}${arrow}</a></div></div></div>`},
  bridal:s=>{const o=DB.occasions.find(x=>x.id==='wedding')||DB.occasions[0],ps=live().filter(p=>p.occ.includes('wedding')||p.tags.includes('bridal')).sort((a,b)=>b.sales-a.sales).slice(0,2);
    return `<section class="hsec"><div class="wrap"><div class="bridal"><div class="big"><a href="#shop?occ=wedding" aria-label="Shop wedding and bridal">${phHtml(o&&o.img,'',' data-mask data-par')}</a></div><div class="rest"><p class="label" data-reveal>${esc(s.sub||'')}</p><h2 class="d2" data-split><span class="ln">${titleHtml(s.title)}</span></h2><p class="lede" data-reveal>${esc(o?o.blurb:'')}</p>${ps.length?`<div class="mini">${ps.map(card).join('')}</div>`:''}<div style="margin-top:28px" data-reveal><a href="#shop?occ=wedding" class="btn">Shop wedding & bridal${arrow}</a></div></div></div></div></section>`},
  collections:s=>`<section class="hsec"><div class="wrap">${secHead(s.title,s.sub,'#collections','All collections')}<div class="col-grid">${DB.collections.filter(c=>c.visible).map(c=>`<a class="coll" href="#shop?col=${c.id}" data-reveal>${phHtml(c.img,'')}<div class="coll-meta"><h3>${esc(c.name)}</h3><span class="label">${countIn(p=>p.col===c.id)} pieces</span></div><p class="muted" style="margin:6px 0 0;font-size:14px">${esc(c.blurb)}</p></a>`).join('')}</div></div></section>`,
  philosophy:s=>`<section class="hsec"><div class="wrap"><div class="phil"><p class="label" data-reveal>Philosophy</p><div><p class="big" id="philText">${esc(DB.cms.philosophy)}</p><div class="phil-foot" data-reveal><a href="#story" class="tlink"><span class="ul rest">Our story</span>${arrow}</a><a href="#craft" class="tlink"><span class="ul rest">The craft</span>${arrow}</a></div></div></div></div></section>`,
  craft:s=>{const st=DB.cms.craft.steps.slice(0,4);return `<div class="craft" id="craftPin"><div class="pin"><div><div class="steps">${st.map((x,i)=>`<div class="step">${phHtml(x.img,'d ph-m')}<span class="label">${String(i+1).padStart(2,'0')} · ${esc(x.t)}</span><h2 class="d2">${titleHtml(x.t)}</h2><p>${esc(x.d)}</p></div>`).join('')}</div><div class="prog" aria-hidden="true">${st.map(()=>'<i><b></b></i>').join('')}</div></div><div class="imgs" aria-hidden="true">${st.map(x=>phHtml(x.img,'d')).join('')}</div></div></div>`},
  trust:s=>`<section class="hsec tight"><div class="wrap">${secHead(s.title,'','')}<div class="trust">${DB.trust.map((t,i)=>`<div data-reveal><span class="no">${String(i+1).padStart(2,'0')}</span><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p></div>`).join('')}</div></div></section>`,
  story:s=>{const c=DB.cms.story.chapters[0]||{};return `<section class="hsec"><div class="wrap"><div class="story">${phHtml(c.img,'s',' data-mask data-par')}<div class="txt"><p class="label" data-reveal>Our story</p><h2 class="d2" data-split><span class="ln">${titleHtml(c.title||'Our story')}</span></h2><p data-reveal>${esc(c.body||'')}</p><a href="#story" class="tlink" data-reveal><span class="ul rest">Read our story</span>${arrow}</a></div></div></div></section>`},
  gallery:s=>`<section class="hsec tight"><div class="wrap"><div class="rule" data-rule style="margin-bottom:32px"></div>${secHead(s.title,s.sub,'#lookbook','Lookbook')}<div class="gal-row">${DB.gallery.slice(0,6).map(g=>`<a href="#lookbook" aria-label="${esc(g.cap||'Gallery image')}" data-reveal>${phHtml(g.img,'')}</a>`).join('')}</div><p class="imgnote">${esc(DB.site.imageNote)}</p></div></section>`
};
function renderHome(){const root=$('#homeBody');root.innerHTML=DB.home.filter(s=>s.visible).map(s=>(SEC[s.type]||(()=>''))(s)).join('');prep(root);$$('.track',root).forEach(wireTrack);
  const t=$('#philText');if(t)t.innerHTML=t.textContent.split(' ').map(w=>`<span class="wd">${esc(w)}</span>`).join(' ');
  wireHero()}

/* hero slider */
let heroState=null;
function wireHero(){heroState&&heroState.kill();heroState=null;const hs=$('#hs');if(!hs){document.body.classList.remove('on-dark');return}
  const slides=$$('.hs-slide',hs),n=slides.length,bars=$$('.hs-bars button i b',hs),num=$('.hs-num',hs),ctl=$('.hs-ctl',hs);let i=0,anim=false,paused=false,hover=false,tw=null;
  const apply=k=>{const light=slides[k].dataset.theme==='light';if(cur==='home')document.body.classList.toggle('on-dark',!light);ctl.classList.toggle('dark',light);num.textContent=String(k+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
    $$('.hs-bars button',hs).forEach((b,j)=>b.setAttribute('aria-current',j===k));slides.forEach((s,j)=>s.setAttribute('aria-hidden',j!==k))};
  const barRun=()=>{tw&&tw.kill();bars.forEach((b,j)=>{b.style.transform=j<i?'scaleX(1)':'scaleX(0)'});if(!G||n<2)return;tw=gsap.to(bars[i],{scaleX:1,duration:6.5,ease:'none',paused:paused||hover,onComplete:()=>go(i+1,1)})};
  function go(k,dir=1,instant){k=(k+n)%n;if(anim||k===i||n<2)return;const from=slides[i],to=slides[k];
    if(!G||instant){from.classList.remove('on');to.classList.add('on');i=k;apply(k);barRun();return}
    anim=true;to.classList.add('on');to.style.zIndex=3;
    gsap.fromTo(to,{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)',duration:1.3,ease:'power3.inOut',onComplete:()=>{from.classList.remove('on');gsap.set([from,to],{clearProps:'clipPath,zIndex'});anim=false}});
    gsap.fromTo($('.ph-in',to),{scale:1.25},{scale:1.06,duration:2.6,ease:'expo.out'});
    gsap.fromTo($$('.hs-copy .hs-eyebrow,.hs-copy .hs-t,.hs-copy .hs-side>*',to),{y:34,opacity:0},{y:0,opacity:1,duration:1.1,ease:'expo.out',stagger:.09,delay:.55,clearProps:'transform,opacity'});
    i=k;apply(k);barRun()}
  hs.addEventListener('click',e=>{const b=e.target.closest('[data-hs],[data-hsi]');if(!b)return;
    if(b.dataset.hsi!==undefined){go(+b.dataset.hsi,+b.dataset.hsi>i?1:-1);return}
    if(b.dataset.hs==='pp'){paused=!paused;b.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');b.innerHTML=paused?'<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor"><path d="M2.500 1.500l8 4.500-8 4.500z"/></svg>':'<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor"><rect x="2.500" y="1.500" width="2.400" height="9"/><rect x="7.100" y="1.500" width="2.400" height="9"/></svg>';tw&&(paused?tw.pause():(!hover&&tw.resume()));return}
    go(i+ +b.dataset.hs,+b.dataset.hs)});
  hs.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;tw&&tw.pause()}});hs.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;tw&&!paused&&tw.resume()}});
  hs.addEventListener('focusin',()=>{hover=true;tw&&tw.pause()});hs.addEventListener('focusout',()=>{hover=false;tw&&!paused&&tw.resume()});
  let sx=0;hs.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});hs.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)go(i+(d<0?1:-1),d<0?1:-1)},{passive:true});
  const vis=()=>{if(!tw)return;document.hidden?tw.pause():(!paused&&!hover&&tw.resume())};document.addEventListener('visibilitychange',vis);
  apply(0);barRun();heroState={kill(){tw&&tw.kill();document.removeEventListener('visibilitychange',vis)}}}

/* ---------- shop ---------- */
const MULTI=['cat','price','metal','clr','purity','gem','gen','occ','col','tag'];
function parseQ(qs){const p=new URLSearchParams(qs||''),Q={sort:p.get('sort')||'pop',stock:p.get('stock')||'',q:p.get('q')||'',min:p.get('min')||'',max:p.get('max')||''};MULTI.forEach(k=>{Q[k]=(p.get(k)||'').split(',').map(x=>x.trim()).filter(Boolean)});return Q}
function buildQ(Q){const p=new URLSearchParams();MULTI.forEach(k=>Q[k].length&&p.set(k,Q[k].join(',')));if(Q.stock)p.set('stock','1');if(Q.q)p.set('q',Q.q);if(Q.min)p.set('min',Q.min);if(Q.max)p.set('max',Q.max);if(Q.sort&&Q.sort!=='pop')p.set('sort',Q.sort);return p.toString().replace(/%2C/g,',').replace(/\+/g,'%20')}
let SQ=parseQ('');let shopLimit=12;
function inBand(pr,id){const b=DB.bands.find(x=>x.id===id);return b&&pr>=b.min&&(b.max==null||pr<b.max)}
function matches(p,Q,skip){
  if(skip!=='cat'&&Q.cat.length&&!Q.cat.includes(p.cat))return false;
  if(skip!=='price'&&(Q.price.length||Q.min||Q.max)){const pr=priceOf(p);if(pr==null)return false;if(Q.price.length&&!Q.price.some(b=>inBand(pr,b)))return false;if(Q.min&&pr<+Q.min)return false;if(Q.max&&pr>+Q.max)return false}
  if(skip!=='metal'&&Q.metal.length&&!Q.metal.includes(p.metal))return false;
  if(skip!=='purity'&&Q.purity.length&&!Q.purity.includes(p.purity))return false;
  if(skip!=='clr'&&Q.clr.length&&!Q.clr.includes(p.colour))return false;
  if(skip!=='gen'&&Q.gen.length&&!(Q.gen.includes(p.gender)||(p.gender==='Unisex'&&Q.gen.some(g=>g==='Women'||g==='Men'))))return false;
  if(skip!=='gem'&&Q.gem.length&&!p.gems.some(g=>Q.gem.includes(g)))return false;
  if(skip!=='occ'&&Q.occ.length&&!p.occ.some(o=>Q.occ.includes(o)))return false;
  if(skip!=='col'&&Q.col.length&&!Q.col.includes(p.col))return false;
  if(skip!=='tag'&&Q.tag.length&&!Q.tag.some(t=>p.tags.includes(t)))return false;
  if(skip!=='stock'&&Q.stock&&p.stock<=0)return false;
  if(Q.q){const ids=searchProducts(Q.q).map(x=>x.id);if(!ids.includes(p.id))return false}
  return true}
const results=Q=>{const l=live().filter(p=>matches(p,Q));const s=Q.sort;
  return l.sort((a,b)=>s==='new'?b.created.localeCompare(a.created):s==='asc'?(priceOf(a)??1e12)-(priceOf(b)??1e12):s==='desc'?(priceOf(b)??-1)-(priceOf(a)??-1):b.sales-a.sales)};
const facet=(g,test)=>live().filter(p=>matches(p,SQ,g)&&test(p)).length;
function optHtml(g,val,label,n,on){return `<label class="opt${n===0&&!on?' z':''}"><input type="checkbox" data-f="${g}" value="${esc(val)}" ${on?'checked':''}><span>${esc(label)}</span><em>${n}</em></label>`}
function filtersHtml(){const L=live(),uniq=f=>[...new Set(L.flatMap(f).filter(Boolean))];
  const grp=(t,body,open=true)=>body?`<details class="fg" ${open?'open':''}><summary>${t}</summary><div class="opts">${body}</div></details>`:'';
  const clrs=COLOURS.filter(m=>L.some(p=>p.colour===m)),gens=GENDERS.filter(m=>L.some(p=>p.gender===m));
  const metals=METALS.filter(m=>L.some(p=>p.metal===m)),purs=PURITIES.filter(m=>L.some(p=>p.purity===m)),gems=GEMS.filter(m=>L.some(p=>p.gems.includes(m)));
  return `<h2>Filter by</h2>`+
   grp('Category',DB.cats.filter(c=>c.visible).map(c=>optHtml('cat',c.id,c.name,facet('cat',p=>p.cat===c.id),SQ.cat.includes(c.id))).join(''))+
   grp('Price',DB.bands.map(b=>optHtml('price',b.id,b.label,facet('price',p=>{const x=priceOf(p);return x!=null&&inBand(x,b.id)}),SQ.price.includes(b.id))).join('')+`<div class="prr"><div><label for="pMin">Min ₹</label><input id="pMin" inputmode="numeric" value="${esc(SQ.min)}" placeholder="0"></div><div><label for="pMax">Max ₹</label><input id="pMax" inputmode="numeric" value="${esc(SQ.max)}" placeholder="Any"></div><button type="button" data-prr>Go</button></div>`)+
   grp('Metal',metals.map(m=>optHtml('metal',m,m,facet('metal',p=>p.metal===m),SQ.metal.includes(m))).join(''))+
   grp('Metal colour',clrs.map(m=>optHtml('clr',m,m,facet('clr',p=>p.colour===m),SQ.clr.includes(m))).join(''))+
   grp('Purity',purs.map(m=>optHtml('purity',m,m+(HALL[m]?` (${HALL[m]})`:''),facet('purity',p=>p.purity===m),SQ.purity.includes(m))).join(''),false)+
   grp('Gemstone',gems.map(m=>optHtml('gem',m,m,facet('gem',p=>p.gems.includes(m)),SQ.gem.includes(m))).join(''))+
   grp('Gender',gens.map(m=>optHtml('gen',m,m,facet('gen',p=>p.gender===m),SQ.gen.includes(m))).join(''),false)+
   grp('Occasion',DB.occasions.filter(o=>o.visible).map(o=>optHtml('occ',o.id,o.name,facet('occ',p=>p.occ.includes(o.id)),SQ.occ.includes(o.id))).join(''),false)+
   grp('Collection',DB.collections.filter(c=>c.visible).map(c=>optHtml('col',c.id,c.name,facet('col',p=>p.col===c.id),SQ.col.includes(c.id))).join(''),false)+
   grp('Availability',`<label class="opt"><input type="checkbox" data-f="stock" value="1" ${SQ.stock?'checked':''}><span>In stock only</span><em>${facet('stock',p=>p.stock>0)}</em></label>`)}
function shopContext(){const Q=SQ,one=k=>Q[k].length===1&&Q[k][0];let title='All Jewellery',lede='',crumb='',banner='';
  if(Q.q){title=`Results for “${Q.q}”`}
  else if(one('col')&&Q.cat.length+Q.occ.length+Q.gem.length+Q.metal.length===0){const c=DB.collections.find(x=>x.id===Q.col[0]);if(c){title=c.name;lede=c.blurb;crumb=`<a href="#collections" class="ul">Collections</a><span>/</span><span>${esc(c.name)}</span>`;banner=`<div class="col-hero">${phHtml(c.wide||c.img,'d')}<span class="hs-flat"></span><div class="in"><span class="hs-eyebrow">Collection</span><h2>${esc(c.name)}</h2></div></div>`}}
  else if(one('cat')&&Q.occ.length+Q.gem.length+Q.metal.length+Q.col.length===0){const c=DB.cats.find(x=>x.id===Q.cat[0]);if(c){title=c.name;lede=c.blurb}}
  else if(one('occ')&&Q.cat.length+Q.gem.length+Q.metal.length+Q.col.length===0){const o=DB.occasions.find(x=>x.id===Q.occ[0]);if(o){title=o.name;lede=o.blurb}}
  else if(Q.tag.length===1){title=Q.tag[0]==='new'?'New arrivals':Q.tag[0]==='trending'?'Trending now':Q.tag[0]==='bridal'?'Bridal':'Gifting'}
  else if(Q.gem.length===1&&Q.gem[0]==='Diamond'&&Q.cat.length+Q.occ.length===0){title='Diamond jewellery'}
  else if(Q.metal.length&&Q.metal.every(m=>/Gold/.test(m))&&Q.metal.length>=1&&Q.cat.length+Q.occ.length+Q.gem.length===0){title=Q.metal.length===1?Q.metal[0]+' jewellery':'Gold jewellery'}
  return{title,lede,crumb,banner}}
function chipList(){const c=[];const lab=(k,v)=>k==='cat'?catName(v):k==='occ'?occName(v):k==='col'?colName(v):k==='price'?(DB.bands.find(b=>b.id===v)||{}).label:k==='tag'?({new:'New',trending:'Trending',bridal:'Bridal',gift:'Gifting'}[v]||v):v;
  MULTI.forEach(k=>SQ[k].forEach(v=>c.push({k,v,t:lab(k,v)})));if(SQ.stock)c.push({k:'stock',v:'1',t:'In stock'});if(SQ.min||SQ.max)c.push({k:'range',v:'',t:`₹${SQ.min||0} – ${SQ.max?'₹'+SQ.max:'any'}`});if(SQ.q)c.push({k:'q',v:'',t:`“${SQ.q}”`});return c}
function renderShop(animate){
  const ctx=shopContext(),res=results(SQ);
  $('#shTitle').textContent=ctx.title;$('#shLede').textContent=ctx.lede;$('#shLede').style.display=ctx.lede?'':'none';$('#shBanner').innerHTML=ctx.banner;if(ctx.banner)initSlots($('#shBanner'));
  $('#shCrumbs').innerHTML=`<a href="#home" class="ul">Home</a><span>/</span>${ctx.crumb?`<a href="#shop" class="ul">All Jewellery</a><span>/</span>${ctx.crumb.replace(/<a href="#collections" class="ul">Collections<\/a><span>\/<\/span>/,'')}`:`<span>${ctx.title==='All Jewellery'?'All Jewellery':`<a href="#shop" class="ul">All Jewellery</a></span><span>/</span><span>${esc(ctx.title)}`}</span>`}`;
  const fh=filtersHtml();const openSet=new Set($$('#flSide details[open] summary').map(s=>s.textContent));
  $('#flSide').innerHTML=fh;if($('#flSide').dataset.had)$$('#flSide details').forEach(d=>d.open=openSet.has(d.querySelector('summary').textContent));$('#flSide').dataset.had=1;
  if(OV.some(o=>o.el.id==='fDrawer')){$('#fBody').innerHTML=fh}
  $('#shSort').value=SQ.sort;$('#shCount').textContent=`${res.length} piece${res.length===1?'':'s'}`;
  const chips=chipList(),n=chips.length;$('#fN').textContent=n?` (${n})`:'';
  $('#shAfl').innerHTML=chips.length?chips.map(c=>`<button class="chip" type="button" data-rmf="${c.k}" data-v="${esc(c.v)}" aria-label="Remove filter ${esc(c.t)}">${esc(c.t)}<svg viewBox="0 0 10 10"><path d="M1 1l8 8M9 1L1 9"/></svg></button>`).join('')+'<button class="clr" type="button" data-clr>Clear all</button>':'';
  $('#fApplyL').textContent=`Show ${res.length} piece${res.length===1?'':'s'}`;
  const shown=res.slice(0,shopLimit);
  $('#shGrid').innerHTML=shown.length?shown.map(card).join('')+(res.length>shown.length?`<div style="grid-column:1/-1;text-align:center"><button class="btn" type="button" data-more>Show more (${res.length-shown.length})${arrow}</button></div>`:''):`<p class="empty" style="grid-column:1/-1">No pieces match these filters.<br><button class="btn" type="button" data-clr style="margin-top:16px">Clear filters${arrow}</button></p>`;
  initSlots($('#shGrid'));
  const sim=!res.length||res.length<3?live().filter(p=>!res.includes(p)).sort((a,b)=>b.sales-a.sales).slice(0,4):[];
  $('#shSim').innerHTML=sim.length?`<div class="sec-head sm" style="margin-top:72px"><h2 class="d3">You may also <em>like</em></h2></div><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${sim.map(card).join('')}</div>`:'';initSlots($('#shSim'));
  if(animate&&G){gsap.fromTo($$('#shGrid .card,#shSim .card'),{opacity:0,y:30},{opacity:1,y:0,duration:.9,ease:'expo.out',stagger:.05,clearProps:'transform,opacity'});ScrollTrigger.refresh()}}
function setQ(patch,replace){SQ=Object.assign({},SQ,patch);const s=buildQ(SQ);shopLimit=12;const h='#shop'+(s?'?'+s:'');if(location.hash===h)renderShop(true);else if(replace)history.replaceState(null,'',h),route(false);else location.hash=h}
function shopEvents(){
  const on=(root,fn)=>root.addEventListener('change',fn);
  const chg=e=>{const i=e.target.closest('input[data-f]');if(!i)return;const k=i.dataset.f;if(k==='stock'){setQ({stock:i.checked?'1':''},true);return}const a=SQ[k].slice();const j=a.indexOf(i.value);if(i.checked&&j<0)a.push(i.value);if(!i.checked&&j>=0)a.splice(j,1);setQ({[k]:a},true)};
  on($('#flSide'),chg);on($('#fBody'),chg);
  const clk=e=>{const pr=e.target.closest('[data-prr]');if(pr){const r=pr.closest('.prr');setQ({min:$('#pMin',r.parentElement).value.replace(/\D/g,''),max:$('#pMax',r.parentElement).value.replace(/\D/g,'')},true)}};
  $('#flSide').addEventListener('click',clk);$('#fBody').addEventListener('click',clk);
  [$('#flSide'),$('#fBody')].forEach(r=>r.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.prr')){e.preventDefault();$('[data-prr]',r).click()}}));
  $('#shAfl').addEventListener('click',e=>{const b=e.target.closest('[data-rmf]');if(b){const k=b.dataset.rmf,v=b.dataset.v;if(k==='stock')setQ({stock:''},true);else if(k==='range')setQ({min:'',max:''},true);else if(k==='q')setQ({q:''},true);else setQ({[k]:SQ[k].filter(x=>x!==v)},true)}});
  document.addEventListener('click',e=>{if(e.target.closest('[data-clr]')&&cur==='shop'){setQ(parseQ(''),true)}if(e.target.closest('[data-more]')){shopLimit+=12;renderShop(false)}});
  $('#shSort').addEventListener('change',e=>setQ({sort:e.target.value},true));
  $('#fOpen').addEventListener('click',()=>{$('#fBody').innerHTML=filtersHtml();openOv($('#fDrawer'))})}

/* ---------- product page ---------- */
let curP=null,gi=0,pqty=1,psz='',pinEcho='';
const sizeList=p=>String(p.sizes||'').split(',').map(x=>x.trim()).filter(Boolean);
const dimTxt=p=>p.height||p.width?[p.height&&p.height+' mm high',p.width&&p.width+' mm wide'].filter(Boolean).join(' × '):p.dims;
function assureHtml(p){const b=[];if(p.bis)b.push(['BIS hallmarked',p.huid?'HUID '+p.huid:'Purity certified by BIS']);if(p.cert&&!/to be confirmed/i.test(p.cert))b.push(['Certified',p.cert]);if(+p.returnDays>0)b.push([p.returnDays+'-day returns','Return in original condition']);if(p.exchange)b.push(['Lifetime exchange','Exchange at the current gold value']);if(p.buyback)b.push(['Buyback','Sell it back to Triyaksh']);if(p.custom)b.push(['Can be customised','Ask about stones, size or metal']);if(p.mto)b.push(['Made to order',p.mto]);
  return b.length?`<ul class="assure" aria-label="Assurances">${b.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ul>`:''}
function sizeHtml(p,sel){const L=sizeList(p);if(!L.length)return '';return `<div class="psize" role="group" aria-label="${esc(p.sizeLabel||'Size')}"><span class="label">${esc(p.sizeLabel||'Size')}${sel?': <b>'+esc(sel)+'</b>':' — choose one'}</span><div class="sz">${L.map(x=>`<button type="button" class="chip" data-size="${esc(x)}" aria-pressed="${x===sel}">${esc(x)}</button>`).join('')}</div></div>`}
/* estimated (from today's rates) vs verified (a retail quotation the boutique checked) — said plainly wherever a price is shown */
function priceKind(c){return c.verified?`<p class="pkind ok">Verified retail price${c.verifiedOn?' · checked '+esc(dfmt(c.verifiedOn)):''}</p>`:`<p class="pkind est">Estimated price — worked out from today’s ${c.rate?'metal rate':'listed values'}; the boutique confirms the final price before you pay</p>`}
function breakupHtml(p){const c=calc(p);if(!c)return '';
  const row=(a,b,s)=>`<tr><td>${a}${s?`<small>${s}</small>`:''}</td><td>${b}</td></tr>`;
  if(c.fixed)return `<table>${row(c.verified?'Verified retail price (inclusive of GST)':'Listed price (inclusive of GST)',inr(c.mrp))}${c.disc?row(`${c.why==='promo'?esc(c.promo.name):'Discount'} (${c.disc}%)`,'−'+inr(c.mrp-c.total)):''}${c.saleOn?row('Sale price','−'+inr(c.mrp-c.total)):''}<tr class="tot"><td>Total</td><td>${inr(c.total)}</td></tr></table>`;
  return `<table>${row('Metal value',inr(c.metal),`${p.net} g × ${inr(c.rate)}/g (${esc(p.purity||p.metal)})`)}${row(`Making charges (${c.makingPct}%)`,inr(c.making),'On metal value')}${row('Stone & diamond value',inr(c.stone),c.dia?`Diamonds ${esc(p.diamond.ct)} ct at the ${esc((DB.rates.dia.grades.find(g=>g.id===p.diamond.grade)||{}).name||'')} rate`:'')}${row('Subtotal',inr(c.sub))}${row(`GST (${DB.site.gst}%)`,inr(c.gst))}${c.disc?row(`${c.why==='promo'?esc(c.promo.name):'Discount'} (${c.disc}%)`,'−'+inr(c.mrp-c.total)):''}${c.saleOn?row('Sale price','−'+inr(c.mrp-c.total)):''}<tr class="tot"><td>Estimated total</td><td>${inr(c.total)}</td></tr></table><p class="fnote">Estimated price — ${stateNow()?esc(stateNow())+' rate, ':statesOn()?'India rate, ':'Gold rate '}as set on ${esc(DB.rates.updated)}. ${esc(DB.rates.note)}</p>${p.sample?'<p class="smp">Sample figures — weights, making and stone value are placeholders until set in Admin › Pieces.</p>':''}`}
const tbc=v=>v&&!/to be confirmed/i.test(v)?esc(v):'<span class="tbc">To be confirmed</span>';
function specHtml(p){const dd=(a,b)=>b?`<dt>${a}</dt><dd>${b}</dd>`:'',tc=(a,v)=>`<dt>${a}</dt><dd class="${v&&!/to be confirmed/i.test(v)?'':'tbc'}">${v&&!/to be confirmed/i.test(v)?esc(v):'To be confirmed'}</dd>`;
  const dm=p.diamond,sz=sizeList(p);return `<span class="spec-h">Piece</span><dl class="spec">${dd('Product code',esc(p.sku))}${dd('Jewellery type',esc(p.type))}${dd('Category',esc(catName(p.cat)))}${dd('Collection',esc(colName(p.col)))}${dd('Gender',esc(p.gender))}${dd('Occasion',esc(p.occ.map(occName).join(', ')))}${sz.length?dd(esc(p.sizeLabel||'Sizes'),esc(sz.join(', '))):''}${tc('Dimensions',dimTxt(p))}</dl>
${p.metal||p.colour?`<span class="spec-h">Metal & purity</span><dl class="spec">${dd('Metal',esc(p.metal))}${dd('Metal colour',esc(p.colour))}${dd('Purity',p.purity?esc(p.purity)+(HALL[p.purity]?' · '+HALL[p.purity]+' hallmark standard':''):'')}${dd('Gross weight',p.gross?p.gross+' g':'')}${dd('Net metal weight',p.net?p.net+' g':'')}${p.metal?dd('BIS hallmark',p.bis?'Yes'+(p.huid?' · HUID '+esc(p.huid):''):''):''}</dl>`:''}
<span class="spec-h">Stones</span><dl class="spec">${dd('Stones',esc(p.gems.join(', ')))}${dd('Description',esc(p.stoneNote))}${dd('Gemstone count',esc(p.gemCount))}${dd('Gemstone weight',p.gemWt?esc(p.gemWt)+' ct':'')}${dd('Gemstone shape',esc(p.gemShape))}${dm?tc('Diamond weight',dm.ct)+dd('Diamond count',esc(dm.count))+dd('Diamond shape',esc(dm.shape))+tc('Clarity',dm.clarity)+tc('Colour',dm.colour)+dd('Setting',esc(dm.setting)):''}${tc('Certification',p.cert)}</dl>`}
/* product page markup, shared by the shop and the admin live preview */
function pdpHtml(p){const c=calc(p),stk=p.stock<=0?['out','Sold out']:p.stock<=2?['low',`Only ${p.stock} left`]:['','In stock'];const offers=DB.offers.filter(o=>o.active);
  return `<div class="pleft"><div class="gal"><div class="thumbs" id="thumbs" role="tablist" aria-label="Product images">${p.imgs.map((im,i)=>`<button class="thumb" role="tab" aria-current="${i===0}" aria-label="Image ${i+1}: ${esc(im.alt||'')}" data-g="${i}">${phHtml(im,'')}</button>`).join('')}</div>
<div class="stage" id="stage" tabindex="0" aria-label="Product image. Hover to magnify, click or press Enter to zoom; arrow keys change image."><span class="stage-hint">Hover to magnify · click to zoom</span><div class="lens" id="lens" aria-hidden="true"><div class="lens-in" id="lensIn"></div></div>${p.imgs.map((im,i)=>phHtml(im,i===0?'on':'')).join('')}</div></div>
<div class="more">${p.imgs.slice(1,3).map((im,i)=>phHtml(im,i?'s':'',' data-mask data-par')).join('')}</div><p class="pgal-note">${esc(DB.site.imageNote)}</p></div>
<div class="pinfo"><div class="crumbs"><a href="#home" class="ul">Home</a><span>/</span><a href="#shop" class="ul">Jewellery</a><span>/</span><a href="#shop?cat=${p.cat}" class="ul">${esc(catName(p.cat))}</a></div>
<p class="label">${esc(colName(p.col)||catName(p.cat))}${p.sample?'<span class="sample-pill">Sample</span>':''}</p><h1>${esc(p.name)}</h1><p class="psub">${esc(p.sub)}</p>
<div class="pp">${c?`${c.mrp>c.total+1&&DB.display.strike!==false?`<s>${inr(c.mrp)}</s>`:''}<b>${inr(c.total)}</b>${c.disc?`<span class="off">${c.disc}% off</span>`:''}${c.saleOn?'<span class="off">Sale</span>':''}`:`<b>${esc(porLbl())}</b>`}</div>${c?priceKind(c):''}<p class="psub">${c?'Inclusive of GST · ':''}<span class="stk-l ${stk[0]}">${stk[1]}</span></p>${c&&!c.fixed&&p.metal?stateSel('on-pdp'):''}
<p class="pdesc">${esc(p.desc)}</p>
${sizeHtml(p,'')}<div class="acts"><div class="qrow"><div class="qty lg" id="pQ"><button type="button" data-d="-1" aria-label="Decrease quantity">−</button><span class="qv" aria-live="polite" aria-atomic="true"><span>1</span></span><button type="button" data-d="1" aria-label="Increase quantity">+</button></div>
${isPor(p)?`<a class="btn solid" data-wa="${p.id}" target="_blank" rel="noopener" href="${esc(waLink(waText(p)))}" style="flex:1;justify-content:space-between">Get a price on WhatsApp${arrow}</a>`:`<button class="btn solid addbtn" id="addBtn" type="button" ${p.stock<=0?'disabled':''}><span class="ab a">${p.stock<=0?'Sold out':'Add to bag'}</span><span class="ab b">${TICK}Added to your bag</span></button>`}</div>
<div class="acts2">${isPor(p)?'':`<button class="btn" type="button" id="buyBtn" ${p.stock<=0?'disabled':''}>Buy now${arrow}</button>`}${isPor(p)?'':`<a class="btn wa" data-wa="${p.id}" target="_blank" rel="noopener" href="${esc(waLink(waText(p)))}">WhatsApp enquiry${arrow}</a>`}<button class="btn" type="button" data-appt="${p.id}">Book a viewing${arrow}</button><button class="btn" id="pWish" type="button" data-wish="${p.id}" aria-pressed="${isWish(p.id)}"><span>${isWish(p.id)?'Saved':'Save to wishlist'}</span></button><button class="btn" type="button" data-cmp="${p.id}" aria-pressed="${isCmp(p.id)}"><span class="cl">${isCmp(p.id)?'In compare':'Compare'}</span></button><button class="btn" type="button" data-share="${p.id}"><span>Share</span></button></div></div>
${assureHtml(p)}<div class="pinchk"><label class="label" for="pinIn" style="display:block;margin-bottom:6px">Delivery availability</label><div class="row"><input id="pinIn" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit PIN code" autocomplete="postal-code"><button type="button" id="pinBtn">Check</button></div><p class="pinres" id="pinRes" role="status"></p></div>
${c&&DB.display.breakup!==false?`<button class="pbk-b" id="pbkB" aria-expanded="false" type="button">Price breakup<span class="pm"></span></button><div class="pbk" id="pbk"><div>${breakupHtml(p)}</div></div>`:''}
${offers.length?`<div class="offers" aria-label="Offers">${offers.map(o=>`<div><code>${esc(o.code)}</code><span>${esc(o.label)}</span></div>`).join('')}</div>`:''}
<div class="acc" id="acc" style="margin-top:18px"><div class="acc-i"><button class="acc-b" aria-expanded="true">Product details<span class="pm"></span></button><div class="acc-p on"><div><div class="in">${specHtml(p)}</div></div></div></div>
<div class="acc-i"><button class="acc-b" aria-expanded="false">Care<span class="pm"></span></button><div class="acc-p"><div><div class="in">${p.care?`<p>${esc(p.care)}</p>`:''}<p style="margin:0">General guidance for gold, diamonds and coloured stones is in the <a href="#help?tab=care" class="ul rest">care guides</a>.</p></div></div></div></div>
<div class="acc-i"><button class="acc-b" aria-expanded="false">Delivery &amp; returns<span class="pm"></span></button><div class="acc-p"><div><div class="in"><p>${esc(DB.delivery.def.note)} · ${esc(DB.delivery.def.days)}.</p><p style="margin:0">${esc(DB.site.shipNote)} See <a href="#help?tab=shipping" class="ul rest">shipping &amp; returns</a>.</p></div></div></div></div></div></div>`}
function renderPDP(id){const p=pById(id);const box=$('#pdp');
  if(!p||(p.status!=='live'&&!adminPreview)){curP=null;document.title='Piece not found — Triyaksh Fine Jewellery';box.innerHTML=`<div style="grid-column:1/-1;padding:40px 0"><h1 class="d2">Piece not <em>found</em></h1><p class="lede" style="margin:16px 0 24px">This piece is no longer in the catalogue.</p><a class="btn" href="#shop">Back to the shop${arrow}</a></div>`;$('#pdBands').innerHTML='';return}
  curP=p;gi=0;pqty=1;psz='';S.recent=[p.id,...(S.recent||[]).filter(x=>x!==p.id)].slice(0,8);save();
  const c=calc(p),stk=p.stock<=0?['out','Sold out']:p.stock<=2?['low',`Only ${p.stock} left`]:['','In stock'];
  const offers=DB.offers.filter(o=>o.active);
  box.innerHTML=pdpHtml(p);
  const sb=$('#stickyBuy');if(sb)sb.remove();
  document.body.insertAdjacentHTML('beforeend',`<div class="sticky-buy" id="stickyBuy"><div><b>${c?inr(c.total):'On request'}</b></div>${isPor(p)?`<a class="btn solid" data-wa="${p.id}" target="_blank" rel="noopener" href="${esc(waLink(waText(p)))}">Enquire</a>`:`<button class="btn solid" type="button" id="stkAdd" ${p.stock<=0?'disabled':''}>Add to bag</button>`}</div>`);
  prep(box);
  /* related */
  const score=q=>(q.cat===p.cat?3:0)+(q.col===p.col?2:0)+q.gems.filter(g=>p.gems.includes(g)).length+q.occ.filter(o=>p.occ.includes(o)).length+(q.metal===p.metal?1:0);
  const rel=live().filter(q=>q.id!==p.id).sort((a,b)=>score(b)-score(a)||b.sales-a.sales).slice(0,6);
  const rec=(S.recent||[]).filter(x=>x!==p.id).map(pById).filter(x=>x&&x.status==='live').slice(0,5);
  $('#pdBands').innerHTML=`<div class="wrap"><div class="sec-head sm"><h2 class="d3" data-split><span class="ln">Similar <em>pieces</em></span></h2></div><div class="track" id="related" tabindex="0" aria-label="Similar pieces">${rel.map(card).join('')}</div>${rec.length?`<div class="sec-head sm" style="margin-top:80px"><h2 class="d3" data-split><span class="ln">Recently <em>viewed</em></span></h2></div><div class="track" id="recent" tabindex="0" aria-label="Recently viewed">${rec.map(card).join('')}</div>`:''}</div>`;
  prep($('#pdBands'));$$('.track',$('#pdBands')).forEach(wireTrack);
  const bw=$('#pinIn');try{const lp=localStorage.getItem('tfpin');if(lp){bw.value=lp;if(pinEcho===lp){const r=checkPin(lp),el=$('#pinRes');el.textContent=r.msg;el.className='pinres '+(r.bad?'no':'ok')}}}catch(e){}pinEcho='';
  document.title=p.name+' — Triyaksh Fine Jewellery';seo(p)}
let adminPreview=false;
const framesOf=()=>$$('#stage>.ph'),thumbsOf=()=>$$('#thumbs .thumb');
function setG(i){const f=framesOf(),t=thumbsOf();if(!f.length)return;gi=(i+f.length)%f.length;f.forEach((x,k)=>x.classList.toggle('on',k===gi));t.forEach((x,k)=>x.setAttribute('aria-current',k===gi));$('#stage').classList.remove('zoom')}
function checkPin(v){v=String(v||'').trim();if(!/^\d{6}$/.test(v)||DB.delivery.blocked.includes(v[0]))return{ok:false,msg:'Please enter a valid 6-digit Indian PIN code.',bad:true};
  const r=DB.delivery.rules.find(x=>x.p&&v.startsWith(x.p));const d=r||DB.delivery.def;return{ok:true,msg:`Delivery to ${v} is available — ${d.days}. ${d.note||''}`}}
function pdpEvents(){const box=$('#pdp');
  box.addEventListener('click',e=>{
    const th=e.target.closest('.thumb');if(th){setG(+th.dataset.g);return}
    const qd=e.target.closest('#pQ button');if(qd){const d=+qd.dataset.d,n=Math.max(1,Math.min(Math.min(9,curP.stock||1),pqty+d));if(n===pqty)return;roll($('#pQ .qv'),n,d>0?1:-1);pqty=n;return}
    const szb=e.target.closest('[data-size]');if(szb){psz=szb.dataset.size;const w=szb.closest('.psize');w.outerHTML=sizeHtml(curP,psz);$$('#pdp [data-wa]').forEach(a=>a.href=waLink(waText(curP)+' — '+(curP.sizeLabel||'size')+' '+psz));return}
    if(e.target.closest('#addBtn')){if(addBag(curP.id,pqty,false,psz))flash($('#addBtn'));return}
    if(e.target.closest('#buyBtn')){if(addBag(curP.id,pqty,true,psz))location.hash='#checkout';return}
    if(e.target.closest('#pinBtn')){const pv=$('#pinIn').value,r=checkPin(pv);if(!r.bad&&statesOn()&&!S.state){const ps=pinState(pv);if(ps){try{localStorage.setItem('tfpin',pv.trim())}catch(x){}pinEcho=pv.trim();if(setShopState(ps,true)){toast('Prices shown for '+ps+' — from your PIN code');return}pinEcho=''}}const el=$('#pinRes');el.textContent=r.msg;el.className='pinres '+(r.bad?'no':'ok');if(!r.bad)try{localStorage.setItem('tfpin',$('#pinIn').value.trim())}catch(x){};return}
    const pb=e.target.closest('#pbkB');if(pb){const o=pb.getAttribute('aria-expanded')!=='true';pb.setAttribute('aria-expanded',o);$('#pbk').classList.toggle('on',o);if(G)setTimeout(()=>ScrollTrigger.refresh(),700);return}
    const ab=e.target.closest('.acc-b');if(ab){const o=ab.getAttribute('aria-expanded')!=='true';ab.setAttribute('aria-expanded',o);ab.nextElementSibling.classList.toggle('on',o);if(G)setTimeout(()=>ScrollTrigger.refresh(),750);return}
    if(e.target.closest('#stage')&&!e.target.closest('.lens'))$('#stage').classList.toggle('zoom')});
  box.addEventListener('keydown',e=>{if(e.target.id==='pinIn'&&e.key==='Enter'){e.preventDefault();$('#pinBtn').click()}
    if(e.target.id==='stage'){if(e.key==='ArrowRight')setG(gi+1);else if(e.key==='ArrowLeft')setG(gi-1);else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.classList.toggle('zoom')}}});
  box.addEventListener('mousemove',e=>{const st=e.target.closest('#stage');if(!st)return;const r=st.getBoundingClientRect(),f=framesOf()[gi];f&&(f.querySelector('.ph-in').style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`)});
  box.addEventListener('mouseleave',e=>{$('#stage')&&$('#stage').classList.remove('zoom')},true);
  {const LR=84,LZ=2.4;let lf=null;
   box.addEventListener('pointermove',e=>{const st=e.target.closest&&e.target.closest('#stage');const lens=$('#lens');if(!st||!lens)return;if(e.pointerType!=='mouse'||!FINE||st.classList.contains('zoom'))return;const lin=$('#lensIn'),r=st.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,fr=framesOf()[gi];
     if(lf!==fr){lin.innerHTML='';const c=fr.cloneNode(true);c.classList.add('on');c.removeAttribute('role');lin.append(c);lf=fr}
     lin.style.width=r.width+'px';lin.style.height=r.height+'px';lin.style.transform=`translate(${LR-x*LZ}px,${LR-y*LZ}px) scale(${LZ})`;lens.style.translate=`${x-LR}px ${y-LR}px`;lens.classList.add('on')});
   box.addEventListener('pointerleave',e=>{const l=$('#lens');l&&l.classList.remove('on');lf=null},true);
   box.addEventListener('pointerdown',()=>{const l=$('#lens');l&&l.classList.remove('on')})}
  {let sx=0;box.addEventListener('touchstart',e=>{if(e.target.closest('#stage'))sx=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',e=>{if(!e.target.closest('#stage'))return;const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)setG(gi+(d<0?1:-1))},{passive:true})}
  document.addEventListener('click',e=>{if(e.target.closest('#stkAdd')&&curP&&cur==='product'){addBag(curP.id,1)}});
  addEventListener('scroll',()=>{const sb=$('#stickyBuy');if(sb)sb.classList.toggle('on',cur==='product'&&scrollY>520)},{passive:true})}

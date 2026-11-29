/* ================= v3.1 · compare, gold rates, share, SEO ================= */

/* ---------- compare (up to 3 pieces, side by side) ---------- */
const CMP_MAX=3;
const CMPICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13M14 5l3 3-3 3M20 16H7M10 13l-3 3 3 3" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const isCmp=id=>(S.cmp||[]).includes(id);
const cmpList=()=>(S.cmp||[]).map(pById).filter(p=>p&&p.status==='live');
function toggleCmp(id){
  S.cmp=cmpList().map(p=>p.id);
  if(isCmp(id))S.cmp=S.cmp.filter(x=>x!==id);
  else{if(S.cmp.length>=CMP_MAX){toast(`You can compare up to ${CMP_MAX} pieces. Remove one first.`);return}S.cmp.push(id)}
  save();syncCmp()}
function removeCmp(id){
  S.cmp=(S.cmp||[]).filter(x=>x!==id);save();syncCmp();
  const m=$('#mCompare');if(m.classList.contains('open')){cmpList().length<2?closeOv(m):openCompare()}}
function syncCmp(){
  S.cmp=cmpList().map(p=>p.id);
  $$('[data-cmp]').forEach(b=>{const on=isCmp(b.dataset.cmp);b.setAttribute('aria-pressed',on);const l=b.querySelector('.cl');if(l)l.textContent=on?'In compare':'Compare'});
  renderTray()}
function renderTray(){
  let t=$('#cmpTray');
  if(!t){t=document.createElement('div');t.id='cmpTray';t.className='cmp-tray';t.setAttribute('role','region');t.setAttribute('aria-label','Compare pieces');document.body.append(t)}
  const L=cmpList();t.classList.toggle('on',L.length>0);t.inert=!L.length;
  t.innerHTML=`<div class="ct-l">${L.map(p=>`<div class="ct"><div class="ct-i">${phHtml(p.imgs[0],'')}</div><span>${esc(p.name)}</span><button type="button" data-cmp-rm="${p.id}" aria-label="Remove ${esc(p.name)} from compare">${XICO}</button></div>`).join('')}</div><div class="ct-r"><span class="ct-n" aria-live="polite">${L.length<2?'Add one more piece':L.length+' of '+CMP_MAX+' chosen'}</span><button class="ct-go" type="button" data-cmp-open ${L.length<2?'disabled':''}>Compare</button><button type="button" class="ct-c" data-cmp-clear>Clear</button></div>`;
  initSlots(t)}
function openCompare(){
  const L=cmpList();if(L.length<2){toast('Choose at least two pieces to compare.');return}
  const b=$('#cmpBox'),priced=L.map(priceOf).filter(x=>x!=null),min=Math.min(...priced);
  const row=(h,f)=>`<tr><th scope="row">${h}</th>${L.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`;
  const avail=p=>p.por?'Price on request':p.stock<=0?'Sold out':p.stock<=2?`Only ${p.stock} left`:'In stock';
  b.innerHTML=`<button class="rnd m-x" data-close aria-label="Close">${XICO}</button><p class="label">Side by side</p><h2 id="cmpT" class="cmp-h">Compare pieces</h2>
<div class="cmp-w"><table class="cmp" style="--n:${L.length}"><thead><tr><td></td>${L.map(p=>`<th scope="col"><a href="#product-${p.id}" data-close class="cmp-p"><div class="cmp-i">${phHtml(p.imgs[0],'')}</div><span class="cmp-n">${esc(p.name)}</span></a><button type="button" class="cmp-x" data-cmp-rm="${p.id}">Remove</button></th>`).join('')}</tr></thead><tbody>
${row('Price',p=>priceHtml(p)+(priced.length>1&&priceOf(p)===min?'<i class="cmp-low">Lowest</i>':''))}
${row('Type',p=>esc(p.type||catName(p.cat)))}
${row('Metal',p=>esc([p.metal,p.colour&&!p.metal?p.colour+' metal':p.colour&&p.colour+' colour'].filter(Boolean).join(' · ')||'None'))}
${row('Purity',p=>p.purity?esc(p.purity)+(HALL[p.purity]?' · '+HALL[p.purity]:''):'None')}
${row('Net weight',p=>p.net?p.net+' g':'None')}
${row('Gemstones',p=>esc((p.gems||[]).join(', ')||'None'))}
${row('Sizes',p=>sizeList(p).length?esc((p.sizeLabel||'Size')+': '+sizeList(p).join(', ')):'One size')}
${row('Occasions',p=>esc((p.occ||[]).map(occName).join(', ')||'None'))}
${row('Availability',avail)}
</tbody><tfoot><tr><td></td>${L.map(p=>`<td>${p.por?`<a class="btn sb" href="#product-${p.id}" data-close>View piece</a>`:`<button class="btn solid sb" type="button" data-cmp-add="${p.id}" ${p.stock<=0?'disabled':''}>Add to bag</button>`}</td>`).join('')}</tr></tfoot></table></div>`;
  initSlots(b);openOv($('#mCompare'))}
$('#cmpBox').addEventListener('click',e=>{const a=e.target.closest('[data-cmp-add]');if(a&&addBag(a.dataset.cmpAdd,1,true)){closeOv($('#mCompare'));openDrawer('bag')}});

/* ---------- gold-rate popover (header) ---------- */
const rateBtn=$('#rateBtn');let ratePop=null;
function closeRate(){if(!ratePop)return;ratePop.remove();ratePop=null;rateBtn.setAttribute('aria-expanded','false')}
const statesOn=()=>!!(DB.rates.states&&DB.rates.states.on);
function stateSel(cls){const st=stateNow();return statesOn()?`<label class="stsel ${cls||''}"><span>Prices for</span><select data-state aria-label="Show prices for a state"><option value="">India (national rate)</option>${STATES.map(n=>`<option${n===st?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`:''}
function ratesHtml(R,st){st=st===undefined?stateNow():st;const rows=[['24K','24 karat gold'],['22K','22 karat gold'],['18K','18 karat gold'],['14K','14 karat gold'],['925','Silver 925']].filter(([k])=>+R[k]>0);
  return `<p class="label">${st?esc(st)+' rates':statesOn()?'India rates':'Indicative rates'}</p>${stateSel('in-pop')}<dl>${rows.map(([k,l])=>`<div><dt>${l}</dt><dd>${inr((+R[k])+stateAdj(k,st))}<small> / g</small></dd></div>`).join('')}</dl><p class="rp-n">Updated ${esc(R.updated||'')}. The price on each piece is worked out from the day’s rate for its purity.</p>`}
function openRate(){
  closeRate();
  ratePop=document.createElement('div');ratePop.className='ratepop';ratePop.setAttribute('role','dialog');ratePop.setAttribute('aria-label','Gold rates');
  ratePop.innerHTML=ratesHtml(DB.rates||{});
  document.body.append(ratePop);
  const r=rateBtn.getBoundingClientRect();ratePop.style.top=(r.bottom+8)+'px';ratePop.style.right=Math.max(12,innerWidth-r.right-8)+'px';
  rateBtn.setAttribute('aria-expanded','true')}
rateBtn.addEventListener('click',e=>{e.stopPropagation();ratePop?closeRate():openRate()});
document.addEventListener('click',e=>{if(ratePop&&!e.target.closest('.ratepop,#rateBtn'))closeRate()});
/* shopper picks a state: every weight-priced piece reprices with that state's rate */
function setShopState(st,quiet){st=STATES.includes(st)?st:'';if((S.state||'')===st)return false;S.state=st;save();
  const pop=!!ratePop;if(typeof cur!=='undefined'&&cur!=='admin'&&cur!=='checkout'){curKey='';route()}if(pop)openRate();
  if(!quiet)toast(st?'Prices shown for '+st:'Prices shown at the India rate');return true}
document.addEventListener('change',e=>{const s=e.target.closest('[data-state]');if(s&&!e.target.closest('#adm'))setShopState(s.value)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&ratePop){closeRate();rateBtn.focus()}});
addEventListener('scroll',closeRate,{passive:true});addEventListener('resize',closeRate);

/* ---------- share ---------- */
async function shareProduct(id){
  const p=pById(id);if(!p)return;const url=location.href.split('#')[0]+'#product-'+id;
  try{if(navigator.share){await navigator.share({title:p.name+' — '+DB.site.name,text:p.sub||p.name,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);toast('Link copied')}
  catch(e){const t=document.createElement('textarea');t.value=url;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();try{document.execCommand('copy');toast('Link copied')}catch(x){toast(url)}t.remove()}}

/* ---------- search-engine and share tags ---------- */
const META_DEF=$('meta[name=description]').content;
function seo(p){
  const d=$('meta[name=description]'),ot=$('meta[property="og:title"]'),od=$('meta[property="og:description"]');let ld=$('#ldjson');
  if(!p){d.content=META_DEF;ot.content='Triyaksh Fine Jewellery';od.content=META_DEF;if(ld)ld.remove();return}
  const c=calc(p),desc=String(p.seoDesc||p.desc||p.sub||p.name).replace(/\s+/g,' ').slice(0,300),title=p.seoTitle||p.name;
  d.content=desc;ot.content=title+' — Triyaksh Fine Jewellery';od.content=desc;if(p.seoTitle)setTimeout(()=>{if(curP===p)document.title=p.seoTitle+' — Triyaksh Fine Jewellery'},0);
  const imgs=(p.imgs||[]).map(i=>rsrc(i.src)).filter(s=>/^https?:/.test(s));
  const j={'@context':'https://schema.org','@type':'Product',name:p.name,description:desc,sku:p.sku,gtin:/^\d{8,14}$/.test(p.barcode||'')?p.barcode:undefined,category:catName(p.cat),brand:{'@type':'Brand',name:DB.site.name},image:imgs.length?imgs:undefined,
    offers:(c&&!p.sample)?{'@type':'Offer',priceCurrency:'INR',price:Math.round(c.total),availability:'https://schema.org/'+(p.stock>0?'InStock':'OutOfStock'),itemCondition:'https://schema.org/NewCondition'}:undefined};
  if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='ldjson';document.head.append(ld)}
  ld.textContent=JSON.stringify(j).replace(/</g,'\\u003c')}

renderTray();

/* ---------- live metal rates ----------
   International spot prices (US$/troy oz) from gold-api.com, converted with the day's
   USD→INR rate from open.er-api.com; xaus.com is the fallback. Indian market rates sit
   above international spot (import duty, local premium), so the admin sets a premium %
   once, checked against a bullion dealer or the IBJA rate. */
const OZ_G=31.1034768;
async function fetchSpot(){const j=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()});
  try{const [au,ag,pt,fx]=await Promise.all([j('https://api.gold-api.com/price/XAU'),j('https://api.gold-api.com/price/XAG'),j('https://api.gold-api.com/price/XPT').catch(()=>null),j('https://open.er-api.com/v6/latest/USD')]);
    const inr=fx&&fx.rates&&+fx.rates.INR;if(!(au.price>0&&ag.price>0&&inr>0))throw new Error('incomplete');
    return {gold:au.price*inr/OZ_G,silver:ag.price*inr/OZ_G,plat:pt&&pt.price>0?pt.price*inr/OZ_G:0,usdInr:inr,usdOz:au.price,at:au.updatedAt||new Date().toISOString(),src:'gold-api.com · open.er-api.com'}}
  catch(e){const x=await j('https://xaus.com/api/v1/spot?currency=INR&unit=gram');const inr=+x.fx_rate;if(!(x.xau&&x.xau.price>0&&inr>0))throw new Error('No live rate source answered');
    return {gold:+x.xau.price,silver:x.silver_usd_oz>0?x.silver_usd_oz*inr/OZ_G:0,plat:0,usdInr:inr,usdOz:+x.spot_usd_oz,at:x.price_as_of||x.updated_at||new Date().toISOString(),src:'xaus.com'}}}
/* per-gram shop rates from spot and the two premiums */
function ratesFromSpot(sp,gp,spp){const g=sp.gold*(1+(+gp||0)/100),s=sp.silver*(1+(+spp||0)/100),pl=sp.plat*(1+(+spp||0)/100),r=Math.round;
  const o={};['24K','22K','18K','14K'].forEach(k=>o[k]=r(g*PUR_FR[k]));if(s>0)o['925']=r(s*0.925);if(pl>0)o.Platinum=r(pl*0.95);return o}
function spotLine(sp){if(!sp)return 'No live rates fetched yet.';const t=new Date(sp.at);
  return `International spot ${isNaN(t)?'':'at '+t.toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}: gold ${inr(sp.gold)}/g (US$${Math.round(sp.usdOz).toLocaleString('en-IN')}/oz)${sp.silver?' · silver '+inr(sp.silver)+'/g':''}${sp.plat?' · platinum '+inr(sp.plat)+'/g':''} · US$1 = ₹${(+sp.usdInr).toFixed(2)}. Source: ${sp.src}.`}
/* once a day, when switched on in Admin › Pricing */
async function autoRates(){const L=DB.rates.live;if(!L||!L.auto||L.gp===''||L.gp==null||L.last===today())return;
  try{const sp=await fetchSpot();if(REM.on&&!REM.admin)return;/* shoppers use the rates the admin published, so the server prices orders the same */Object.assign(DB.rates,ratesFromSpot(sp,L.gp,L.sp),{updated:dfmt(today())});L.last=today();L.spot=sp;saveDB();
    if(typeof cur!=='undefined'&&cur!=='admin'&&DB.products.some(p=>!p.por&&p.metal&&p.status==='live')){curKey='';route()}}catch(e){console.warn('Live rates unavailable:',e.message)}}
setTimeout(autoRates,1500);

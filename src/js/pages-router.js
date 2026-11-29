/* ================= v3 · pages, footer, motion, router ================= */
const ph0=(i,c,a)=>phHtml(i,c,a);
function pageHead(crumb,h1,lede){return `<div class="phead"><div class="wrap"><div><div class="crumbs"><a href="#home" class="ul">Home</a><span>/</span><span>${crumb}</span></div><h1 class="d1" data-split>${h1}</h1></div>${lede?`<p class="lede" data-reveal>${esc(lede)}</p>`:''}</div></div>`}
const em2=(a,b)=>`<span class="ln">${a}</span><span class="ln"><em>${b}</em></span>`;

/* collections */
function renderCollections(){$('#colPage').innerHTML=DB.collections.filter(c=>c.visible).map(c=>`<a class="coll" href="#shop?col=${c.id}" data-reveal>${phHtml(c.img,'')}<div class="coll-meta"><h3>${esc(c.name)}</h3><span class="label">${countIn(p=>p.col===c.id)} pieces</span></div><p class="muted" style="margin:6px 0 0;font-size:14px">${esc(c.blurb)}</p></a>`).join('');prep($('#colPage'))}

/* story / craft / lookbook */
function storyHtml(){const S0=DB.cms.story;return pageHead('Our Story',em2('Our','story'),S0.lede)+`<div class="wrap">${phHtml(S0.open,'wide-ph',' data-mask data-par')}</div><div class="band"><div class="wrap">${S0.chapters.map((c,i)=>`<div class="chap ${i%2?'b':'a'}">${phHtml(c.img,i%2?'':'s',' data-mask data-par')}<div class="txt"><p class="label" data-reveal>${esc(c.label)}</p><h2 class="d2" data-split><span class="ln">${titleHtml(c.title)}</span></h2><p data-reveal>${esc(c.body)}</p></div></div>`).join('')}<p class="quote" data-split><span class="ln">${esc(S0.quote)}</span></p><p class="label" style="text-align:center;margin-top:20px" data-reveal>${esc(S0.cite)}</p><p class="imgnote" style="text-align:center">${esc(DB.site.imageNote)}</p></div></div>`}
function renderStory(){$('#storyBody').innerHTML=storyHtml();prep($('#storyBody'))}
function craftHtml(){const C=DB.cms.craft;return pageHead('Craftsmanship',em2('The','craft'),C.lede)+`<div class="band" style="padding-top:0"><div class="wrap">${C.steps.map((s,i)=>`<div class="chap ${i%2?'b':'a'}">${phHtml(s.img,'d',' data-mask data-par')}<div class="txt"><p class="label" data-reveal>Stage ${i+1}</p><h2 class="d2" data-split><span class="ln">${titleHtml(s.t)}</span></h2><p data-reveal>${esc(s.d)}</p></div></div>`).join('')}<div style="text-align:center" data-reveal><a href="#stores" class="btn">Visit a boutique${arrow}</a></div></div></div>`}
function renderCraft(){$('#craftBody').innerHTML=craftHtml();prep($('#craftBody'))}
function renderLook(){const cls=['p','sq','l','p','sq','l'];$('#lookBody').innerHTML=`<div class="lb-pin" id="lbPin"><div class="lb-track" id="lbTrack"><div class="lb-item lb-intro"><div class="crumbs"><a href="#home" class="ul">Home</a><span>/</span><span>Lookbook</span></div><h1 class="d1" data-split>${em2('Look','book')}</h1><p class="lede" style="margin-top:20px">Close crops from the catalogue. Manage this gallery in Admin › Homepage.</p></div>${DB.gallery.map((g,i)=>`<figure class="lb-item ${cls[i%6]}" style="margin:0${i%3===1?';align-self:flex-start':i%3===2?';align-self:flex-end':''}">${phHtml(g.img,i%2?'s':'d')}<figcaption><span>${esc(g.cap||'Look '+(i+1))}</span></figcaption></figure>`).join('')}<div class="lb-item" style="padding:0 6vw"><a href="#shop" class="btn">Shop the pieces${arrow}</a></div></div></div>`;prep($('#lookBody'))}

/* stores */
let selStore=null;
function renderStores(){const ST=DB.stores,box=$('#storesBody');if(!selStore||!ST.some(s=>s.id===selStore))selStore=ST[0]&&ST[0].id;
  const pos=[[24,38],[58,26],[70,62],[38,70],[82,34],[16,72],[50,50],[64,80]];
  box.innerHTML=`<div class="stores"><div><div class="a-tools" style="margin-bottom:14px"><label class="sr" for="stQ">Search stores</label><input type="search" id="stQ" placeholder="City, PIN code or boutique name" style="flex:1;font:15px var(--sans);min-height:48px;border:1px solid var(--line);padding:0 14px;background:var(--ivory);color:var(--char);border-radius:0;outline:none"></div><div class="st-list" id="stList"></div></div><div><div class="st-map" id="stMap" role="group" aria-label="Boutiques, schematic map"><svg viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden="true"><g stroke="rgba(41,39,37,.1)" stroke-width=".2" fill="none">${Array.from({length:9},(_,i)=>`<path d="M${i*12.5} 0V75M0 ${i*9.4}H100"/>`).join('')}<path d="M0 60C20 52 28 58 44 44S70 40 100 18" stroke="rgba(41,39,37,.22)" stroke-width=".5"/></g></svg>${ST.map((s,i)=>`<button class="pin" data-st="${s.id}" aria-label="${esc(s.name)}, ${esc(s.city)}" style="left:${pos[i%pos.length][0]}%;top:${pos[i%pos.length][1]}%" aria-current="${s.id===selStore}"><i></i></button>`).join('')}<span class="cap">Schematic — not to scale</span></div><div class="st-d" id="stD"></div></div></div>`;
  const draw=()=>{const q=($('#stQ').value||'').toLowerCase().trim();const L=ST.filter(s=>!q||[s.name,s.city,s.addr,s.pin].join(' ').toLowerCase().includes(q));
    $('#stList').innerHTML=L.length?L.map(s=>`<div class="st" tabindex="0" role="button" data-st="${s.id}" aria-current="${s.id===selStore}"><h3>${esc(s.name)}</h3><p>${esc(s.city)} · ${esc(s.hours||'Hours to be supplied')}</p>${s.placeholder?'<span class="tagp">PLACEHOLDER — EDIT IN ADMIN</span>':''}</div>`).join(''):'<p class="muted">No boutiques match that search.</p>';
    const s=ST.find(x=>x.id===selStore);$$('#stMap .pin').forEach(b=>b.setAttribute('aria-current',b.dataset.st===selStore));
    $('#stD').innerHTML=s?`<p class="label">Selected boutique</p><h3 class="d3">${esc(s.name)}</h3><p style="margin:0">${esc(s.addr)}${s.pin?' — '+esc(s.pin):''}<br>${esc(s.city)}</p><p class="muted" style="margin:0">${esc(s.hours||'Hours to be supplied')}${s.phone?' · '+esc(s.phone):''}</p><div class="row"><button class="btn solid sb" type="button" data-appt="">Book an appointment${arrow}</button><a class="btn sb" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([s.name,s.addr,s.city].join(', '))}">Directions${arrow}</a>${s.phone?`<a class="btn sb" href="tel:${esc(s.phone.replace(/[^\d+]/g,''))}">Call</a>`:''}</div>`:''};
  draw();$('#stQ').addEventListener('input',draw);
  box.addEventListener('click',e=>{const s=e.target.closest('[data-st]');if(s){selStore=s.dataset.st;draw()}});box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.st')){e.preventDefault();selStore=e.target.dataset.st;draw()}});
  prep(box)}

/* contact */
function contactHtml(){const s=DB.site,tb=v=>v?esc(v):'<span class="muted">To be added in Admin › Settings</span>',wa=String(s.whatsapp||'').replace(/\D/g,'');
  return `<div class="ct"><div><form class="form" id="ctForm" novalidate><div class="f"><label for="cn">Name</label><input id="cn" autocomplete="name" value="${esc((S.user||{}).name||'')}"></div><div class="f"><label for="ce">Email</label><input id="ce" type="email" autocomplete="email" value="${esc((S.user||{}).email||'')}"></div><div class="f full"><label for="ct">Topic</label><select id="ct"><option>A piece in the catalogue</option><option>Custom or bridal design</option><option>Gold rate or pricing</option><option>Repair or resizing</option><option>Something else</option></select></div><div class="f full"><label for="cm">Message</label><textarea id="cm" rows="5"></textarea></div><div class="full" style="grid-column:1/-1"><button class="btn solid" type="submit">Send message${arrow}</button></div></form><div class="done" id="ctDone" role="status"><h3 class="d3" style="margin:24px 0 10px">Thank you.</h3><p class="muted" style="margin:0">Saved as an enquiry in this browser’s admin. Prototype: nothing was emailed.</p></div></div>
<div><div class="info-b" style="border-top:0;padding-top:0"><h3>WhatsApp</h3><p style="margin-bottom:12px">${wa?'Message the boutique directly.':'WhatsApp number to be added in Admin › Settings.'}</p><a class="btn wa" data-wa="" target="_blank" rel="noopener" href="${esc(waLink('Hello Triyaksh, I have a question.'))}">Open WhatsApp${arrow}</a></div>
<div class="info-b"><h3>Appointments</h3><p style="margin-bottom:12px">See pieces in person with a private viewing.</p><button class="btn" type="button" data-appt="">Book an appointment${arrow}</button></div>
<div class="info-b"><h3>Contact details</h3><p>${tb(s.phone)}<br>${tb(s.email)}<br>${tb(s.address)}<br>${tb(s.hours)}</p></div>
<div class="info-b"><h3>More help</h3><p><a class="ul rest" href="#help?tab=faq">FAQs</a> · <a class="ul rest" href="#help?tab=shipping">Shipping &amp; returns</a> · <a class="ul rest" href="#help?tab=care">Care guides</a> · <a class="ul rest" href="#stores">Find a boutique</a></p></div></div></div>`}
function renderContact(){$('#contactBody').innerHTML=contactHtml();
  $('#ctForm').addEventListener('submit',e=>{e.preventDefault();const n=$('#cn'),m=$('#ce'),t=$('#cm');let ok=true;[[n,n.value.trim().length>1,'Please enter your name.'],[m,validEmail(m.value),'Please enter a valid email.'],[t,t.value.trim().length>4,'Please add a short message.']].forEach(([i,c,msg])=>{fieldErr(i,c?'':msg);if(!c&&ok){i.focus();ok=false}});if(!ok)return;
    logEnquiry('contact',{name:n.value.trim(),contact:m.value.trim(),msg:$('#ct').value+': '+t.value.trim()});$('#ctForm').hidden=true;$('#ctDone').classList.add('on')});
  prep($('#contactBody'))}

/* help */
function helpBodyHtml(tab){let body='';
  if(tab==='faq'){const g=[...new Set(DB.faqs.map(f=>f.grp))];body=`<div class="hlp">${g.map(x=>`<h2>${esc(x)}</h2><div class="acc">${DB.faqs.filter(f=>f.grp===x).map(f=>`<div class="acc-i"><button class="acc-b" aria-expanded="false">${esc(f.q)}<span class="pm"></span></button><div class="acc-p"><div><div class="in">${esc(f.a)}</div></div></div></div>`).join('')}</div>`).join('')}</div>`}
  else if(tab==='shipping'){body=`<div class="hlp"><h2>Delivery</h2><p class="muted">${esc(DB.delivery.def.note)} · ${esc(DB.delivery.def.days)}.</p><div class="pinchk"><label class="label" for="pinIn2" style="display:block;margin-bottom:6px">Check your PIN code</label><div class="row"><input id="pinIn2" inputmode="numeric" maxlength="6" placeholder="6-digit PIN code"><button type="button" id="pinBtn2">Check</button></div><p class="pinres" id="pinRes2" role="status"></p></div><h2>Shipping, insurance &amp; returns</h2><p class="muted">${esc(DB.site.shipNote)}</p><p class="muted">Each of these is an editable placeholder: Admin › Settings › Shipping note.</p></div>`}
  else body=`<div class="hlp" style="max-width:1000px"><div class="guides">${DB.guides.map(g=>`<article><h3>${esc(g.t)}</h3><p>${esc(g.body)}</p></article>`).join('')}</div></div>`;
  return body}
function renderHelp(tab){tab=['faq','shipping','care'].includes(tab)?tab:'faq';
  const tabs=[['faq','FAQs'],['shipping','Shipping & returns'],['care','Care guides']];const body=helpBodyHtml(tab);
  $('#helpBody').innerHTML=`<div class="help-tabs" role="tablist">${tabs.map(([k,t])=>`<a class="chip" role="tab" href="#help?tab=${k}" aria-pressed="${k===tab}" aria-selected="${k===tab}">${t}</a>`).join('')}</div>${body}`;
  const b=$('#pinBtn2');if(b)b.onclick=()=>{const r=checkPin($('#pinIn2').value),el=$('#pinRes2');el.textContent=r.msg;el.className='pinres '+(r.bad?'no':'ok')};
  $$('.acc-b',$('#helpBody')).forEach(x=>x.addEventListener('click',()=>{const o=x.getAttribute('aria-expanded')!=='true';x.setAttribute('aria-expanded',o);x.nextElementSibling.classList.toggle('on',o)}));
  prep($('#helpBody'));document.title=({faq:'FAQs',shipping:'Shipping & returns',care:'Care guides'})[tab]+' — Triyaksh Fine Jewellery'}

/* checkout */
/* payment methods come from Admin › Settings › Payments */
const payList=(total)=>{const P=DB.payments||{};return [P.boutique!==false&&{id:'boutique',t:'Reserve now, pay at the boutique',d:'The boutique confirms availability and holds the piece for you.'},P.transfer!==false&&{id:'transfer',t:'Bank transfer or UPI after confirmation',d:'Payment details are shared once the order is confirmed.'},P.cod&&{id:'cod',t:'Cash on delivery',d:+P.codMax&&total>+P.codMax?'Available on orders up to '+inr(+P.codMax)+'.':'Pay when the parcel arrives.',dis:!!(+P.codMax&&total>+P.codMax)},{id:'online',t:'Pay online by card or UPI',d:'Not available yet.',dis:true}].filter(Boolean)};
function sumHtml(){const L=bagLines(),t=bagTotals();return `<h2 style="margin:0 0 14px;font:500 14px var(--sans);color:var(--mute)">Order summary</h2>${statesOn()&&L.some(({p})=>!isPor(p)&&p.metal&&!(+p.fixed>0))?`<p class="fnote" style="margin:-6px 0 14px">Prices at the ${esc(stateNow()||'India')} rate. Enter your state below to update them.</p>`:''}${L.map(({r,p})=>`<div class="dr-row">${phHtml(p.imgs[0],'sm')}<div><span class="dr-n">${esc(p.name)}</span><span class="label">Qty ${r.q} · ${esc(specLine(p))}</span></div><span>${isPor(p)?'On request':inr(priceOf(p)*r.q)}</span></div>`).join('')}
<div class="cpn" style="margin-top:18px"><label class="sr" for="coCpn">Offer code</label><input id="coCpn" placeholder="Offer code" value="${esc(S.offer||'')}"><button type="button" id="coCpnB">Apply</button></div><p class="cpn-n" id="coCpnN" aria-live="polite"></p>
<div class="dr-sum" style="margin-top:8px"><div><span>Subtotal (incl. GST)</span><span>${inr(t.sub)}</span></div>${t.disc?`<div><span>Offer ${esc(S.offer.toUpperCase())}</span><span>−${inr(t.disc)}</span></div>`:''}<div><span>Shipping${DB.shipping&&DB.shipping.insured?' (insured)':''}</span><span>${t.ship?inr(t.ship):(DB.delivery.def.note.includes('sample')?'To be confirmed':'Free')}</span></div><div class="t"><span>Total</span><span>${inr(t.total)}</span></div></div>${t.est?`<p class="pkind est">${t.est===L.length?'Prices are estimates':'Some prices are estimates'} from today’s metal rate. The boutique confirms the final price before you pay — nothing is charged now.</p>`:''}${DB.shipping&&+DB.shipping.freeAbove&&t.ship?`<p class="fnote">Free shipping on orders above ${inr(+DB.shipping.freeAbove)}.</p>`:''}`}
/* one place that turns checkout details into an order — used by the checkout form and the concierge.
   F: {email, phone, name, addr, city, state, pin, payId, gift}. Returns {ok, o} or {ok:false, err, status}. */
async function placeOrder(F){const v=k=>String(F[k]||'').trim();
  const t=bagTotals(),LL=bagLines();if(!LL.length)return{ok:false,err:'Your bag is empty'};
  let c=S.user&&DB.customers.find(x=>x.id===S.user.id)||DB.customers.find(x=>x.email.toLowerCase()===v('email').toLowerCase());
  if(!c){c={id:custId(v('email')),name:v('name'),email:v('email'),phone:v('phone'),city:v('city'),joined:today()};DB.customers.push(c)}else{c.phone=c.phone||v('phone');c.city=c.city||v('city')}
  const PAYS=payList(t.total).filter(x=>!x.dis),pay=PAYS.find(x=>x.id===F.payId)||PAYS[0];
  const o={id:uid('o'),no:'TF-'+(++DB.seq),date:today(),cid:c.id,priceState:stateNow()||(statesOn()?'India':''),items:LL.map(({r,p})=>{const c=calc(p);return Object.assign({pid:p.id,q:r.q,price:c?c.total:null,est:!!(c&&c.est)},r.sz?{sz:r.sz}:{})}),status:'pending',pay:pay.t,payStatus:'unpaid',paid:0,est:t.est,log:[{at:new Date().toISOString(),by:F.via||'Shopper',t:'Order placed'+(F.via?' via '+F.via:'')}],ship:{name:v('name'),addr:v('addr'),city:v('city'),state:v('state'),pin:v('pin'),phone:v('phone'),email:v('email')},offer:t.offer.ok?S.offer.toUpperCase():'',sub:t.sub,disc:t.disc,shipFee:t.ship,gstPct:+DB.site.gst||0,gst:0,total:t.total,gift:F.gift||null};
  if(REM.on){try{const r=await API('order',{method:'POST',body:JSON.stringify({order:o,customer:c})});Object.assign(o,r.order||{},{no:r.no});if(o.offer)DB._cpnUsed[o.offer]=(DB._cpnUsed[o.offer]||0)+1;DB.seq=Math.max(DB.seq,+String(r.no).replace(/\D/g,'')||0)}
    catch(err){DB.seq--;return{ok:false,err:err.message,status:err.status}}}
  DB.orders.unshift(o);LL.forEach(({r,p})=>{p.stock=Math.max(0,p.stock-r.q)});saveDB();S.user={id:c.id,name:c.name,email:c.email,phone:c.phone};S.bag=[];S.offer='';save();counts(true);return{ok:true,o}}
function renderCheckout(){const L=bagLines(),box=$('#coBody');
  if(!L.length){box.innerHTML=`<div style="padding-bottom:96px"><p class="lede" style="margin-bottom:20px">Your bag is empty.</p><a class="btn" href="#shop">Continue shopping${arrow}</a></div>`;return}
  const u=S.user||{};
  box.innerHTML=`<div class="co"><form id="coForm" novalidate><h2>Contact</h2><div class="form"><div class="f"><label for="coE">Email</label><input id="coE" type="email" autocomplete="email" value="${esc(u.email||'')}"></div><div class="f"><label for="coP">Phone</label><input id="coP" type="tel" autocomplete="tel" value="${esc(u.phone||'')}"></div></div>
<h2>Shipping address</h2><div class="form"><div class="f full"><label for="coN">Full name</label><input id="coN" autocomplete="name" value="${esc(u.name||'')}"></div><div class="f full"><label for="coA">Address</label><input id="coA" autocomplete="street-address"></div><div class="f"><label for="coC">City</label><input id="coC" autocomplete="address-level2"></div><div class="f"><label for="coS">State</label><input id="coS" autocomplete="address-level1" list="stList"><datalist id="stList">${STATES.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div><div class="f"><label for="coZ">PIN code</label><input id="coZ" inputmode="numeric" maxlength="6" autocomplete="postal-code" value="${esc((()=>{try{return localStorage.getItem('tfpin')||''}catch(e){return ''}})())}"></div></div>
<h2>Gifting</h2><div class="form"><label class="chk"><input type="checkbox" id="coGift"><span>This is a gift. Add a note, and leave prices off the packing slip.</span></label><div class="f full" id="coGiftW" hidden><label for="coGiftM">Gift message</label><textarea id="coGiftM" maxlength="240" rows="3" placeholder="Up to 240 characters"></textarea></div></div>
<h2>Payment</h2><div class="form"><div class="pay" role="radiogroup" aria-label="Payment method">${payList(bagTotals().total).map((x,i)=>`<label class="${x.dis?'dis':''}"><input type="radio" name="pay" value="${x.id}" ${i===0?'checked':''} ${x.dis?'disabled':''}><span><b>${x.t}</b><small>${x.d}</small></span></label>`).join('')}</div></div>
<p class="fnote" style="margin:18px 0">Prototype — no payment is taken and nothing leaves this browser. Placing an order creates it in Admin › Orders.</p><button class="btn solid" type="submit" style="min-width:260px;justify-content:space-between">Place order${arrow}</button></form><aside class="sum" id="coSum">${sumHtml()}</aside></div>`;
  $('#coGift').addEventListener('change',e=>{$('#coGiftW').hidden=!e.target.checked;if(e.target.checked)$('#coGiftM').focus()});
  $('#coForm').addEventListener('submit',async e=>{e.preventDefault();const g=id=>$('#'+id);let ok=true;
    [[g('coE'),validEmail(g('coE').value),'Please enter a valid email.'],[g('coP'),g('coP').value.replace(/\D/g,'').length>=7,'Please enter a phone number.'],[g('coN'),g('coN').value.trim().length>1,'Please enter the recipient’s name.'],[g('coA'),g('coA').value.trim().length>4,'Please enter the address.'],[g('coC'),g('coC').value.trim().length>1,'Please enter the city.'],[g('coS'),g('coS').value.trim().length>1,'Please enter the state.'],[g('coZ'),/^\d{6}$/.test(g('coZ').value)&&!DB.delivery.blocked.includes(g('coZ').value[0]),'Please enter a valid 6-digit PIN code.']].forEach(([i,c,m])=>{fieldErr(i,c?'':m);if(!c&&ok){i.focus();ok=false}});if(!ok)return;
    const sb=$('#coForm button[type=submit]');sb.disabled=true;sb.setAttribute('aria-busy','true');
    const r=await placeOrder({email:g('coE').value,phone:g('coP').value,name:g('coN').value,addr:g('coA').value,city:g('coC').value,state:g('coS').value,pin:g('coZ').value,payId:($('input[name=pay]:checked')||{}).value,gift:g('coGift').checked?{msg:g('coGiftM').value.trim().slice(0,240)}:null});
    if(!r.ok){sb.disabled=false;sb.removeAttribute('aria-busy');toast(r.err||'Could not place the order — please try again');if(r.status===409)remoteBoot(true).then(()=>{if(cur==='checkout'){const sm=$('#coSum');if(sm){sm.innerHTML=sumHtml();initSlots(sm)}}});return}
    location.hash='#order-'+r.o.no});
  const sum=$('#coSum');$('#coS').addEventListener('change',()=>{const m=matchState($('#coS').value);if(!m)return;$('#coS').value=m;if(statesOn()&&setShopState(m,true)){sum.innerHTML=sumHtml();toast('Prices updated for '+m)}});sum.addEventListener('click',e=>{if(e.target.closest('#coCpnB')){S.offer=$('#coCpn').value.trim();save();sum.innerHTML=sumHtml();const t=bagTotals(),n=$('#coCpnN');if(S.offer){const o=offerAmt(S.offer,t.sub+t.disc);n.className='cpn-n '+(o.ok?'ok':'no');n.textContent=o.ok?o.o.label:(o.min?`Valid on orders above ${inr(o.min)}.`:'This code is not valid.')}initSlots(sum)}});
  sum.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='coCpn'){e.preventDefault();$('#coCpnB').click()}});prep(box)}

/* order confirmation */
const tlHtml=st=>{const i=ORDER_FLOW.indexOf(st);return st==='cancelled'?'<li class="now">Cancelled</li>':ORDER_FLOW.map((s,k)=>`<li class="${k<i?'done':k===i?'now':''}">${ORDER_LBL[s]}</li>`).join('')};
function renderOrder(no){const o=DB.orders.find(x=>x.no===no),h=$('#okHead'),b=$('#okBody');
  if(!o){h.innerHTML='<h1 class="d2">Order not <em>found</em></h1>';b.innerHTML='<p class="lede" style="margin-bottom:20px">We could not find that order in this browser.</p><a class="btn" href="#shop">Back to the shop</a>';return}
  const c=DB.customers.find(x=>x.id===o.cid)||{};
  h.innerHTML=`<div class="crumbs"><a href="#home" class="ul">Home</a><span>/</span><span>Order</span></div><h1 class="d2">Thank you${c.name?', <em>'+esc(c.name.split(' ')[0])+'</em>':''}.</h1><p class="lede" style="margin-top:14px">Order <b>${esc(o.no)}</b> was placed on ${dfmt(o.date)}. The boutique will confirm availability and next steps by phone or email.</p>`;
  b.innerHTML=`<div class="ok-box"><ol class="tl" aria-label="Order progress" style="margin:0 0 36px">${tlHtml(o.status)}</ol>${o.items.map(i=>{const p=pById(i.pid);return p?`<div class="dr-row" style="animation:none">${phHtml(p.imgs[0],'sm')}<div><a href="#product-${p.id}" class="dr-n">${esc(p.name)}</a><span class="label">Qty ${i.q}${i.sz?' · '+esc(p.sizeLabel||'Size')+' '+esc(i.sz):''}</span></div><span>${inr((i.price||priceOf(p)||0)*i.q)}</span></div>`:''}).join('')}
<div class="dr-sum" style="margin:18px 0 28px"><div><span>Subtotal (incl. GST)</span><span>${inr(o.sub)}</span></div>${o.disc?`<div><span>Offer ${esc(o.offer)}</span><span>−${inr(o.disc)}</span></div>`:''}<div class="t"><span>Total</span><span>${inr(o.total)}</span></div></div>
${o.gift?`<div class="info-b"><h3>Gift note</h3><p>${o.gift.msg?esc(o.gift.msg):'Marked as a gift, no message.'}</p></div>`:''}<div class="info-b"><h3>Payment</h3><p>${esc(o.pay)}${o.payStatus==='paid'?' — paid, thank you.':' — nothing has been charged.'}</p>${/transfer|UPI/i.test(o.pay||'')&&o.status!=='pending'&&o.status!=='cancelled'&&o.payStatus!=='paid'&&(DB.payments.upi||DB.payments.bank)?`<p>${DB.payments.upi?'UPI: <b>'+esc(DB.payments.upi)+'</b><br>':''}${esc(DB.payments.bank||'').replace(/\n/g,'<br>')}<br>Please use ${esc(o.no)} as the reference.</p>`:/transfer|UPI/i.test(o.pay||'')&&o.status==='pending'?'<p class="muted">Payment details are shared once the boutique confirms your order.</p>':''}${o.est&&!o.priceConfirmed&&o.status==='pending'?'<p class="pkind est">Your order includes estimated prices. The boutique will confirm the final price with you before any payment.</p>':''}</div>${o.shipInfo&&o.shipInfo.awb?`<div class="info-b"><h3>Shipping</h3><p>${esc(o.shipInfo.carrier||'')} ${esc(o.shipInfo.awb)}${o.shipInfo.url?` · <a class="ul" href="${esc(o.shipInfo.url)}" target="_blank" rel="noopener">Track</a>`:''}</p></div>`:''}<div class="info-b"><h3>Delivering to</h3><p>${esc(o.ship.name)}<br>${esc(o.ship.addr)}, ${esc(o.ship.city)}${o.ship.state?', '+esc(o.ship.state):''} — ${esc(o.ship.pin)}</p></div><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px"><a class="btn solid" href="#shop">Continue shopping${arrow}</a><a class="btn" href="#account?tab=orders">All orders${arrow}</a></div></div>`;prep(b);document.title='Order '+o.no+' — Triyaksh Fine Jewellery'}

/* account */
let acTab='orders';
function renderAccount(tab){if(tab)acTab=['orders','saved','details'].includes(tab)?tab:'orders';const u=S.user,box=$('#acBody');
  if(!u){box.innerHTML='<div style="padding-bottom:96px"><p class="lede" style="margin-bottom:20px">Sign in to see your orders and saved pieces.</p><button class="btn solid" type="button" id="acIn">Sign in or register</button></div>';$('#acIn').onclick=openAuth;return}
  $('#acTitle').innerHTML=`Hello, <em>${esc(u.name.split(' ')[0])}</em>`;
  const O=DB.orders.filter(o=>o.cid===u.id),W=S.wish.map(pById).filter(Boolean);
  let body='';
  if(acTab==='orders')body=O.length?O.map(o=>`<div class="ord"><div class="ord-h"><b>${esc(o.no)}</b><span>${dfmt(o.date)}</span><span class="pill">${ORDER_LBL[o.status]}</span><span>${inr(o.total)}</span></div><p class="muted" style="margin:0 0 12px">${o.items.map(i=>{const p=pById(i.pid);return p?esc(p.name)+(i.q>1?' ×'+i.q:''):''}).join(', ')}</p><a href="#order-${o.no}" class="tlink"><span class="ul rest">View order</span>${arrow}</a></div>`).join(''):'<p class="muted">No orders yet.</p>';
  else if(acTab==='saved')body=W.length?`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))" id="acGrid">${W.map(card).join('')}</div>`:'<p class="muted">Nothing saved yet.</p>';
  else body=`<form id="acForm" class="form" novalidate style="max-width:560px"><div class="f full"><label for="aN">Full name</label><input id="aN" value="${esc(u.name)}"></div><div class="f"><label for="aE">Email</label><input id="aE" type="email" value="${esc(u.email)}"></div><div class="f"><label for="aP">Phone</label><input id="aP" value="${esc(u.phone||'')}"></div><div class="full" style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn solid" type="submit">Save details${arrow}</button><button class="btn" type="button" id="acOut">Sign out</button></div></form>`;
  box.innerHTML=`<div class="acct"><nav aria-label="Account">${[['orders','Orders'],['saved','Saved pieces'],['details','Details']].map(([k,t])=>`<button type="button" data-ac="${k}" aria-current="${k===acTab}">${t}</button>`).join('')}</nav><div>${body}</div></div>`;
  $$('[data-ac]',box).forEach(b=>b.onclick=()=>{acTab=b.dataset.ac;renderAccount()});
  const f=$('#acForm');if(f){f.addEventListener('submit',e=>{e.preventDefault();const n=$('#aN'),m=$('#aE');let ok=true;[[n,n.value.trim().length>1,'Please enter your name.'],[m,validEmail(m.value),'Please enter a valid email.']].forEach(([i,c,msg])=>{fieldErr(i,c?'':msg);if(!c&&ok){i.focus();ok=false}});if(!ok)return;
      const c=DB.customers.find(x=>x.id===u.id);if(c){c.name=n.value.trim();c.email=m.value.trim();c.phone=$('#aP').value.trim()}saveDB();S.user={id:u.id,name:n.value.trim(),email:m.value.trim(),phone:$('#aP').value.trim()};save();toast('Details saved');renderAccount()});
    $('#acOut').onclick=()=>{S.user=null;save();toast('Signed out');renderAccount()}}
  prep(box)}

/* footer */
function footerHtml(){const s=DB.site,wa=String(s.whatsapp||'').replace(/\D/g,'');const soc=s.social||{};
  const sv=(h,l,svg)=>`<a href="${soc[h]?esc(soc[h]):'#contact'}" ${soc[h]?'target="_blank" rel="noopener"':''} aria-label="${l}">${svg}</a>`;
  return `<div><h3 class="d3" style="max-width:14ch">New collections, private previews, nothing else.</h3><form class="nl" id="nl" novalidate><label for="nle" class="label" style="position:absolute;left:-9999px">Email address</label><input id="nle" type="email" placeholder="Your email address" autocomplete="email"><button type="submit" aria-label="Subscribe"><span class="arr"><svg><use href="#a"/></svg><svg><use href="#a"/></svg></span></button></form><p class="note" id="nlNote" role="status"></p></div>
<div><h4>Shop</h4><ul>${DB.nav.filter(n=>n.id!=='all').map(n=>`<li><a href="${navHref(n)}" class="ul">${esc(n.label)}</a></li>`).join('')}<li><a href="#collections" class="ul">Collections</a></li></ul></div>
<div><h4>Client care</h4><ul><li><a href="#stores" class="ul">Stores &amp; appointments</a></li><li><a href="#contact" class="ul">Contact &amp; WhatsApp</a></li><li><a href="#help?tab=care" class="ul">Care guides</a></li><li><a href="#help?tab=faq" class="ul">FAQs</a></li><li><a href="#help?tab=shipping" class="ul">Shipping &amp; returns</a></li><li><a href="#account" class="ul">Your account</a></li><li><a href="#story" class="ul">Our story</a></li><li><a href="#admin" class="ul">Admin</a></li></ul></div>
<div><h4>Boutique</h4><p class="loc">${esc(s.address||'Address to be added in Admin › Settings.')}<br>${esc(s.phone||'')}${s.phone?'<br>':''}${esc(s.email||'')}</p><div class="social" aria-label="Social links">${sv('instagram','Instagram','<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/></svg>')}${sv('pinterest','Pinterest','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M11 8.500c3.200-.8 5 1.600 4.200 4-.7 2-2.800 2.400-3.700 1.400M10.500 10.500L8.800 17.500"/></svg>')}<a href="${esc(waLink('Hello Triyaksh'))}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M4 20l1.200-4.100A8 8 0 1 1 8.300 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8c-1-.4-1.800-1.200-2.200-2.200l.8-1-1-2z"/></svg></a></div></div>`}
function renderFooter(){const s=DB.site;$('#ftrGrid').innerHTML=footerHtml();
  $('#ftrCopy').textContent='© 2026 '+s.name;
  const m=$('#ftrMark');m.innerHTML=[...'TRIYAKSH'].map(c=>`<span>${c}</span>`).join('');
  $('#nl').addEventListener('submit',e=>{e.preventDefault();const v=$('#nle').value;$('#nlNote').textContent=validEmail(v)?'Prototype — in production this subscribes you. Nothing was sent.':'Please enter a valid email.'})}
function footer(){const desk=innerWidth>1024&&G&&cur!=='admin';ftr.classList.toggle('fixed',desk);main.style.marginBottom=desk?ftr.offsetHeight+'px':''}
addEventListener('resize',footer);

/* ---------- motion ---------- */
let io=null,mm=null,pendingFilter=null,booted=false,prevPage='';
const CLR='.w>span,[data-reveal],[data-mask],#lbTrack,.step,.imgs .ph,.prog b,#ftrMark span,.card,[data-rule],.ftr-grid>*,.ftr-line,.hs-slide,.hs-copy,#craftPin,.camp-copy,.pinfo>*';
function reveals(root){
  if(root.dataset.page==='admin')return;
  if(!G){if(RM)return;io&&io.disconnect();io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{rootMargin:'0px 0px -10% 0px'});$$('[data-reveal],[data-rule]',root).forEach(el=>io.observe(el));return}
  const once=el=>({trigger:el,start:'top 90%',once:true});
  $$('[data-reveal]',root).forEach(el=>gsap.from(el,{y:40,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:once(el),clearProps:'transform,opacity'}));
  $$('[data-split]',root).forEach(el=>{gsap.from($$('.w>span',el),{yPercent:110,duration:1.2,ease:'expo.out',stagger:.06,scrollTrigger:once(el)})});
  $$('[data-mask]',root).forEach(el=>{gsap.fromTo(el,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.4,ease:'power3.inOut',scrollTrigger:once(el)});const pi=el.querySelector('.ph-in');pi&&gsap.from(pi,{scale:1.15,duration:2,ease:'expo.out',scrollTrigger:once(el)})});
  $$('[data-rule]',root).forEach(el=>gsap.fromTo(el,{scaleX:0},{scaleX:1,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 94%',once:true}}));
  $$('.track,.grid,.ct-row,.col-grid',root).forEach(c=>{const cs=$$('.card,.cat-tile,.coll',c);if(cs.length&&!cs.every(x=>x.hasAttribute('data-reveal')))gsap.from(cs,{opacity:0,y:56,duration:1.2,ease:'expo.out',stagger:.09,scrollTrigger:once(c),clearProps:'transform,opacity'})});
  mm.add('(min-width: 821px)',()=>{
    $$('[data-par]',root).forEach(el=>{const a=+el.dataset.par||8,pi=el.querySelector('.ph-in');pi&&gsap.fromTo(pi,{yPercent:-a},{yPercent:a,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}})});
    $$('[data-zoom]',root).forEach(el=>{const pi=el.querySelector('.ph-in');pi&&gsap.fromTo(pi,{scale:1.3},{scale:1,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}})})});
  const trg=ftr.classList.contains('fixed')?{trigger:main,start:'bottom 92%',once:true}:{trigger:ftr,start:'top 92%',once:true};
  gsap.from('.ftr-grid>*',{y:36,opacity:0,duration:1.2,ease:'expo.out',stagger:.1,scrollTrigger:trg});
  gsap.fromTo('.ftr-line',{scaleX:0},{scaleX:1,duration:1.8,ease:'expo.out',scrollTrigger:trg});
  gsap.from('#ftrMark span',{yPercent:100,opacity:0,duration:1.2,ease:'expo.out',stagger:.04,scrollTrigger:trg})}
function homeMotion(intro){if(!G)return;
  const hs=$('#hs');
  if(hs){const first=$('.hs-slide.on',hs),tl=gsap.timeline({delay:intro?.1:0});
    tl.fromTo(first,{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.6,ease:'power3.inOut',clearProps:'clipPath'},0)
      .fromTo($('.ph-in',first),{scale:1.3},{scale:1.06,duration:3.2,ease:'expo.out'},.1)
      .from($$('.hs-copy .hs-eyebrow,.hs-copy .hs-t,.hs-copy .hs-side>*',first),{y:36,opacity:0,duration:1.2,ease:'expo.out',stagger:.1,clearProps:'transform,opacity'},.8)
      .from('.hs-ctl',{opacity:0,duration:1,ease:'power2.out'},1.4)
      .fromTo('#hdr .hdr-in',{opacity:0,y:-16},{opacity:1,y:0,duration:1,ease:'expo.out',clearProps:'transform,opacity'},1.1);
    mm.add('(min-width: 821px)',()=>{gsap.to('#hs .hs-slide .ph-in',{yPercent:6,ease:'none',scrollTrigger:{trigger:'#hs',start:'top top',end:'bottom top',scrub:true}})});
    gsap.to('.hs-slide .hs-copy',{y:-60,opacity:0,ease:'none',scrollTrigger:{trigger:'#hs',start:'25% top',end:'bottom 25%',scrub:true}})}
  if($('#philText'))gsap.fromTo('#philText .wd',{opacity:.14},{opacity:1,stagger:.05,ease:'none',scrollTrigger:{trigger:'#philText',start:'top 80%',end:'bottom 40%',scrub:true}});
  if($('#craftPin')){gsap.fromTo('#craftPin',{clipPath:'inset(7% 3% 0% 3%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:'#craftPin',start:'top 98%',end:'top top',scrub:true}});
    mm.add('(min-width: 821px)',()=>{const steps=$$('.step'),imgs=$$('.imgs .ph'),bars=$$('.prog b');if(steps.length<2)return;
      const t=gsap.timeline({scrollTrigger:{trigger:'#craftPin',start:'top top',end:'+=300%',pin:true,scrub:.8}});
      for(let i=1;i<steps.length;i++){t.to(steps[i-1],{opacity:0,y:-20,duration:.4},i).fromTo(imgs[i],{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1,ease:'power2.inOut'},i).fromTo(imgs[i].querySelector('.ph-in'),{scale:1.2},{scale:1,duration:1,ease:'power2.out'},i).fromTo(steps[i],{opacity:0,y:20},{opacity:1,y:0,duration:.4},i+.45).to(bars[i],{scaleX:1,duration:1,ease:'none'},i)}})}}
function lookMotion(){if(!G)return;mm.add('(min-width: 821px)',()=>{const tr=$('#lbTrack');if(!tr)return;const dist=()=>tr.scrollWidth-innerWidth;gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'#lbPin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:1,invalidateOnRefresh:true}})})}

/* ---------- router ---------- */
const PAGES=$$('[data-page]').map(s=>s.dataset.page);const veil=$('#veil');
function parse(){const raw=location.hash.slice(1)||'home',[path,qs='']=raw.split('?');let id=path,arg=null,m;
  if(m=path.match(/^product-(.+)$/)){id='product';arg=decodeURIComponent(m[1])}else if(m=path.match(/^order-(.+)$/)){id='order';arg=decodeURIComponent(m[1])}
  if(!PAGES.includes(id))id='home';return{id,arg,qs,key:id+(arg||'')+(['shop','help','account'].includes(id)?'':'')}}
function refreshChrome(){buildAnn();buildNav();renderFooter();counts()}
const TITLES={collections:'Collections',story:'Our Story',craft:'Craftsmanship',lookbook:'Lookbook',stores:'Stores',contact:'Contact',checkout:'Checkout',account:'Account',shop:'Jewellery',admin:'Admin',system:'Design system'};
function renderPage(id,arg,qs){
  if(id==='home')renderHome();
  else if(id==='shop'){SQ=parseQ(qs);shopLimit=12;renderShop(false)}
  else if(id==='product')renderPDP(arg);
  else if(id==='collections')renderCollections();
  else if(id==='story')renderStory();else if(id==='craft')renderCraft();else if(id==='lookbook')renderLook();
  else if(id==='stores')renderStores();else if(id==='contact')renderContact();
  else if(id==='help')renderHelp(new URLSearchParams(qs).get('tab'));
  else if(id==='checkout')renderCheckout();else if(id==='order')renderOrder(arg);
  else if(id==='account')renderAccount(new URLSearchParams(qs).get('tab'));
  else if(id==='admin')adminEnter()}
function markNav(id,qs){const key=id==='shop'?buildQ(parseQ(qs)):'';$$('#navrow a').forEach(a=>{const n=DB.nav.find(x=>x.id===a.dataset.nav);a.classList.toggle('cur',id==='shop'&&n&&buildQ(parseQ(n.q))===key)})}
function enter(id,first,shared,arg,qs){
  if(G){mm&&mm.revert();mm=gsap.matchMedia();ScrollTrigger.getAll().forEach(t=>t.kill());gsap.set($$(CLR),{clearProps:'all'});gsap.set($$('.ph-in'),{clearProps:'transform'})}
  if(id!=='product')adminPreview=false;
  seo(null);
  const wasAdmin=prevPage==='admin';prevPage=id;if(wasAdmin||first)refreshChrome();
  $$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==id);cur=id;curKey=id+(arg||'')+(qs||'');scrollTo(0,0);
  document.body.classList.toggle('is-admin',id==='admin');document.body.classList.remove('on-dark');
  const sb=$('#stickyBuy');if(sb&&id!=='product')sb.remove();
  markNav(id,qs);
  renderPage(id,arg,qs);
  const root=$(`[data-page="${id}"]`);
  if(id==='home')homeMotion(first);if(id==='lookbook')lookMotion();
  if(G&&!['home','admin','product'].includes(id))gsap.from($$('.phead [data-split] .w>span, .lb-intro [data-split] .w>span',root),{yPercent:110,duration:1.3,ease:'expo.out',stagger:.08,delay:.15});
  if(G&&id==='product'&&!shared)gsap.from($$('.pinfo>*',root),{y:30,opacity:0,duration:1,ease:'expo.out',stagger:.06,delay:.2,clearProps:'transform,opacity'});
  footer();reveals(root);if(G)ScrollTrigger.refresh();
  if(G&&!first&&id!=='admin')gsap.fromTo(root,{opacity:0},{opacity:1,duration:1,ease:'power2.out',delay:.15,clearProps:'opacity'});
  if(id==='shop'||id==='home'||id==='admin'||!['product','help','order'].includes(id))document.title=(id==='home'?'':(id==='shop'?($('#shTitle').textContent+' — '):(TITLES[id]?TITLES[id]+' — ':'')))+'Triyaksh Fine Jewellery'}
function sharedGo(id,arg,src,qs){
  const r=src.getBoundingClientRect(),c=src.cloneNode(true);c.removeAttribute('data-tilt');c.style.transform='none';c.classList.add('sx');
  Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',zIndex:'85',pointerEvents:'none',transition:'none'});
  document.body.append(c);
  enter(id,false,true,arg,qs);
  const st=$('#stage');if(!st){c.remove();return}const r2=st.getBoundingClientRect();gsap.set(st,{opacity:0});
  gsap.to(c,{left:r2.left,top:r2.top,width:r2.width,height:r2.height,duration:1.15,ease:'power3.inOut',onComplete:()=>{gsap.set(st,{clearProps:'opacity'});gsap.to(c,{opacity:0,duration:.4,onComplete:()=>c.remove()})}})}
function route(first){const {id,arg,qs}=parse();const key=id+(arg||'')+qs;if(key===curKey&&!first)return;
  const inPage=!first&&id===cur&&['shop','help','account'].includes(id);
  if(inPage&&id==='shop'&&OV.some(o=>o.el.id==='fDrawer'))closeMega(true);else closeAll();
  if(inPage){curKey=key;if(id==='shop'){SQ=parseQ(qs);shopLimit=12;markNav(id,qs);renderShop(true);$('#shTitle')&&(document.title=$('#shTitle').textContent+' \u2014 Triyaksh Fine Jewellery')}else renderPage(id,arg,qs);return}
  if(first||!G){enter(id,first,false,arg,qs);return}
  if(pendingShared&&id==='product'&&cur!=='product'){const s=pendingShared;pendingShared=null;sharedGo(id,arg,s,qs);return}
  pendingShared=null;
  gsap.timeline().set(veil,{display:'grid',yPercent:100}).to(veil,{yPercent:0,duration:.7,ease:'power3.inOut'}).add(()=>enter(id,false,false,arg,qs)).to(veil,{yPercent:-100,duration:.8,ease:'power3.inOut',delay:.1}).set(veil,{display:'none'})}
addEventListener('hashchange',()=>{if(booted)route(false)});
document.fonts&&document.fonts.ready.then(()=>G&&ScrollTrigger.refresh());

/* ---------- boot ---------- */
buildAnn();buildNav();renderFooter();counts();shopEvents();pdpEvents();setHH();
loader(()=>{booted=true;route(true)});

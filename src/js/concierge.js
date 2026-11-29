/* ================= concierge =================
   A chat assistant in the shop for questions, search and ordering. It answers from the shop's own
   data — pieces, prices (estimated or verified), stock, FAQs, boutiques, delivery, rates, offers —
   adds pieces to the bag, takes a shopper through checkout in the chat (the same placeOrder() the
   checkout page uses, so the server prices it), tracks orders and hands over to a person.
   With ANTHROPIC_API_KEY set on the server (and AI answers on in Admin › Settings › Concierge),
   open-ended questions go to Claude, grounded in the same published catalogue. */
const CC={open:false,log:[],flow:null,ai:null,busy:false,last:[]};
try{const s=JSON.parse(sessionStorage.getItem('tfcc')||'null');if(s){CC.log=s.log||[];CC.flow=s.flow||null;CC.last=s.last||[];CC.lastF=s.lastF||null}}catch(e){}
const ccSave=()=>{try{sessionStorage.setItem('tfcc',JSON.stringify({log:CC.log.slice(-80),flow:CC.flow,last:CC.last,lastF:CC.lastF}))}catch(e){}};
const ASD={on:true,name:'Triyaksh Concierge',greeting:'Welcome to Triyaksh. I can find a piece for you, answer questions about prices, delivery and care, place an order or track one.',chips:['Engagement rings','Gifts under ₹1 lakh','Track my order','Today’s gold rate','Book a boutique visit'],ai:true,wa:true};
const AS=()=>Object.assign({},ASD,DB.assistant||{});
const ccRM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const CCI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z"/></svg>';

/* ---------- shell ---------- */
const ccRoot=document.createElement('div');ccRoot.className='cc';ccRoot.id='cc';
ccRoot.innerHTML=`<button class="cc-fab" id="ccBtn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="ccPanel">${CCI}<span class="cc-fl" id="ccFl">Concierge</span></button>
<section class="cc-p" id="ccPanel" role="dialog" aria-modal="false" aria-labelledby="ccTitle" hidden><header class="cc-h"><span class="cc-mk">${CCI}</span><div><h2 id="ccTitle"></h2><p>Search · questions · orders</p></div><button type="button" class="cc-x" id="ccMin" aria-label="Close concierge">${XICO}</button></header>
<div class="cc-log" id="ccLog" aria-live="polite" aria-relevant="additions"></div>
<form class="cc-f" id="ccForm" autocomplete="off" novalidate><label class="sr" for="ccIn">Message the concierge</label><input id="ccIn" placeholder="Ask about a piece, delivery or your order" maxlength="400" enterkeyhint="send"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>
<p class="cc-n" id="ccNote"></p></section>`;
document.body.append(ccRoot);
const ccLog=$('#ccLog'),ccIn=$('#ccIn');
function ccVisible(){const on=AS().on&&!/^#admin/.test(location.hash);ccRoot.hidden=!on;if(!on&&CC.open)ccClose(true)}
function ccPaint(){$('#ccTitle').textContent=AS().name;$('#ccFl').textContent=AS().name.replace(/^Triyaksh\s+/,'')||'Concierge';
  $('#ccNote').textContent=CC.ai?'Answers come from our catalogue and policies. Prices marked “estimated” are confirmed by the boutique before you pay.':'Answers come from our catalogue and policies. Prices marked “estimated” are confirmed before you pay.'}
function ccOpen(){if(CC.open)return;CC.open=true;ccPaint();const p=$('#ccPanel');p.hidden=false;ccRoot.classList.add('on');$('#ccBtn').setAttribute('aria-expanded','true');
  if(!CC.log.length)ccGreet();else ccRender();requestAnimationFrame(()=>{p.classList.add('in');ccIn.focus();ccLog.scrollTop=ccLog.scrollHeight});
  if(CC.ai===null)ccCheckAI()}
function ccClose(quiet){if(!CC.open)return;CC.open=false;const p=$('#ccPanel');p.classList.remove('in');ccRoot.classList.remove('on');$('#ccBtn').setAttribute('aria-expanded','false');
  setTimeout(()=>{if(!CC.open)p.hidden=true},ccRM()?0:320);if(!quiet)$('#ccBtn').focus()}
async function ccCheckAI(){if(!REM.ready)return;CC.ai=false;if(!REM.on||!AS().ai)return;try{CC.ai=!!(await API('chat')).ai;ccPaint()}catch(e){}}

/* ---------- messages ---------- */
const ccText=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()};
function ccPush(m){CC.log.push(m);if(CC.log.length>80)CC.log.splice(0,CC.log.length-80);ccSave();ccRender()}
const bot=(html,extra)=>ccPush(Object.assign({from:'bot',html,t:ccText(html)},extra||{}));
function cardsHtml(ids){return `<div class="cc-cards">${ids.map(id=>{const p=pById(id);if(!p)return '';const c=calc(p),out=p.stock<=0;
  return `<article class="cc-card"><a class="cc-ph" href="#product-${p.id}" tabindex="-1" aria-hidden="true">${phHtml(p.imgs[0],'')}</a><div class="cc-ci"><a class="cc-nm" href="#product-${p.id}">${esc(p.name)}</a><span class="cc-pr">${c?inr(c.total):esc(porLbl())}</span><small>${c?(c.verified?'Verified price':'Estimated price'):'Enquire for the price'}${out?' · sold out':p.stock<=lowAt()?' · only '+p.stock+' left':''}</small>
<div class="cc-ca">${c&&!out?`<button type="button" class="cc-b solid" data-cc="add:${p.id}">Add to bag</button>`:`<a class="cc-b" href="${esc(waLink('Hello, I would like to know more about '+p.name+' ('+p.sku+').'))}" target="_blank" rel="noopener">Enquire</a>`}<a class="cc-b" href="#product-${p.id}">View</a></div></div></article>`}).join('')}</div>`}
function ccRender(){ccLog.innerHTML=CC.log.map((m,i)=>m.from==='me'?`<div class="cc-m me"><p>${esc(m.text)}</p></div>`:`<div class="cc-m bot">${m.html?`<div class="cc-t">${m.html}</div>`:''}${m.cards&&m.cards.length?cardsHtml(m.cards):''}${m.chips&&m.chips.length&&i===CC.log.length-1?`<div class="cc-chips">${m.chips.map(([l,a])=>/^(go|wa|ext):/.test(a)?`<a class="cc-chip" href="${esc(a.replace(/^(go|ext):/,''))}"${/^ext:http/.test(a)?' target="_blank" rel="noopener"':''}>${esc(l)}</a>`:`<button type="button" class="cc-chip" data-cc="${esc(a)}">${esc(l)}</button>`).join('')}</div>`:''}</div>`).join('')+(CC.busy?'<div class="cc-m bot cc-typing" aria-label="The concierge is typing"><i></i><i></i><i></i></div>':'');
  initSlots(ccLog);ccLog.scrollTop=ccLog.scrollHeight;
  const st=CC.flow&&CC.flow.k==='co'&&CO_STEPS[CC.flow.step];ccIn.type=st&&st.type==='email'?'email':'text';ccIn.inputMode=st&&st.mode||'text';ccIn.autocomplete=st&&st.ac||'off'}
function ccGreet(){const A=AS(),chips=A.chips.map(c=>[c,'say:'+c]);
  if(cur==='product'&&curP)chips.unshift(['About '+curP.name.split(' ').slice(0,3).join(' '),'say:Tell me about this piece']);
  bot(`<p>${esc(A.greeting)}</p>`,{chips:chips.concat([['Talk to someone','human']])})}
const MAIN_CHIPS=()=>[['New arrivals','say:Show me new arrivals'],['Track my order','say:Track my order'],['Talk to someone','human']];

async function ccSend(text){text=String(text||'').trim();if(!text||CC.busy)return;ccPush({from:'me',text});CC.busy=true;ccRender();
  const wait=ccRM()?0:380+Math.min(500,text.length*6);await new Promise(r=>setTimeout(r,wait));
  try{await ccAnswer(text)}catch(e){console.error(e);bot('<p>Something went wrong on my side. Please try again, or talk to the boutique.</p>',{chips:[['Talk to someone','human']]})}
  CC.busy=false;ccRender()}

/* ---------- understanding ---------- */
const STOP=new Set('a an the i me my we our you your is are am do does can could would should will to of for in on at by with and or any some show find see looking look want need please something piece pieces jewellery jewelry have has get give tell about under below above over less more than between from up upto within budget price rs inr lakh lakhs lac k this that it what which how much there their'.split(' '));
const words=q=>q.toLowerCase().replace(/[^a-z0-9₹\s-]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
const SYN={earrings:['earring','earrings','studs','stud','jhumka','jhumkas','drops','chandbali'],necklaces:['necklace','necklaces','chain','chains','haar','choker'],rings:['ring','rings','solitaire','band','bands'],pendants:['pendant','pendants','locket'],bracelets:['bracelet','bracelets','bangle','bangles','kada']};
const num=(n,u)=>{n=+String(n).replace(/,/g,'');u=String(u||'').toLowerCase();if(/^(cr|crore)/.test(u))return n*1e7;if(/^(l|lakh|lac)/.test(u))return n*1e5;if(/^k/.test(u))return n*1e3;return n<100?n*1e5:n};
function parseQuery(q){q=q.toLowerCase();const f={cats:[],gems:[],metal:'',occ:'',col:'',min:0,max:0,gender:'',instock:/in stock|available now|ready/.test(q),facets:0};
  DB.cats.forEach(c=>{const syn=SYN[c.id]||[c.name.toLowerCase(),c.name.toLowerCase().replace(/s$/,'')];if(syn.some(w=>new RegExp('\\b'+w+'\\b').test(q)))f.cats.push(c.id)});
  if(/\bengagement\b/.test(q)&&!f.cats.length)f.cats.push('rings');
  GEMS.filter(g=>g!=='Other').forEach(g=>{const w=g.toLowerCase();if(new RegExp('\\b'+w+'s?\\b').test(q)||(w==='diamond'&&/\bdiamonds?\b/.test(q)))f.gems.push(g)});
  const m=q.match(/\b(white gold|rose gold|yellow gold|platinum|silver|gold)\b/);if(m)f.metal=m[1];
  DB.occasions.forEach(o=>{const n=o.name.toLowerCase(),stem=o.id.slice(0,4);if(q.includes(n)||new RegExp('\\b'+stem).test(q)||(o.id==='wedding'&&/\b(bridal|bride|marriage|shaadi)\b/.test(q))||(o.id==='gifting'&&/\b(gift|present|for (my )?(wife|mother|mom|sister|daughter|her))\b/.test(q)))f.occ=o.id});
  DB.collections.forEach(c=>{if(q.includes(c.name.toLowerCase()))f.col=c.id});
  if(/\b(men|man|him|husband|father|dad)\b/.test(q)&&!/women/.test(q))f.gender='Men';
  const U='(k|thousand|lakhs?|lacs?|l|cr|crores?)?';
  let r=q.match(new RegExp('between\\s*(?:₹|rs\\.?|inr)?\\s*([\\d.,]+)\\s*'+U+'\\s*(?:and|to|-)\\s*(?:₹|rs\\.?|inr)?\\s*([\\d.,]+)\\s*'+U));
  if(r){f.min=num(r[1],r[2]||r[4]);f.max=num(r[3],r[4])}
  else{r=q.match(new RegExp('(?:under|below|less than|upto|up to|within|max|budget(?: of)?|around)\\s*(?:₹|rs\\.?|inr)?\\s*([\\d.,]+)\\s*'+U));if(r)f.max=num(r[1],r[2])*(/around/.test(r[0])?1.2:1);
    r=q.match(new RegExp('(?:above|over|more than|from|min|at least)\\s*(?:₹|rs\\.?|inr)?\\s*([\\d.,]+)\\s*'+U));if(r)f.min=num(r[1],r[2])}
  if(/\b(new arrivals?|new in|latest|newest)\b/.test(q))f.tag='new';else if(/\b(trending|popular|best ?sellers?|bestselling)\b/.test(q))f.tag='trending';
  f.words=words(q).filter(w=>!/^\d/.test(w)&&!/^(new|arrivals?|latest|trending|popular)$/.test(w));
  f.facets=f.cats.length+f.gems.length+(f.metal?1:0)+(f.occ?1:0)+(f.col?1:0)+(f.min||f.max?1:0)+(f.gender?1:0)+(f.tag?1:0);return f}
function searchPieces(f){const L=live().map(p=>{const c=calc(p),price=c?c.total:null,hay=(p.name+' '+p.sub+' '+(p.type||'')+' '+(p.stoneNote||'')+' '+(p.desc||'')).toLowerCase();
    if(f.cats.length&&!f.cats.includes(p.cat))return null;if(f.gems.length&&!f.gems.some(g=>(p.gems||[]).includes(g)))return null;
    if(f.metal&&!String(p.metal||'').toLowerCase().includes(f.metal)&&!(f.metal==='gold'&&/gold/i.test(p.metal||'')))return null;
    if(f.occ&&!(p.occ||[]).includes(f.occ))return null;if(f.col&&p.col!==f.col)return null;if(f.gender&&p.gender&&p.gender!==f.gender&&p.gender!=='Unisex')return null;
    if((f.min||f.max)&&(price==null||(f.min&&price<f.min)||(f.max&&price>f.max)))return null;if(f.instock&&p.stock<=0)return null;if(f.tag&&!(p.tags||[]).includes(f.tag))return null;
    const hits=f.words.filter(w=>hay.includes(w)).length;if(!f.facets&&!hits)return null;
    return{p,s:hits*3+(p.stock>0?2:0)+(c?1:0)+Math.min(2,(p.sales||0)/5)}}).filter(Boolean).sort((a,b)=>b.s-a.s);return L}
function faqMatch(q){const W=words(q);if(!W.length)return null;let best=null;
  [...DB.faqs.map(f=>({q:f.q,a:f.a})),...(DB.guides||[]).map(g=>({q:g.title||g.t||'',a:g.body||g.d||g.text||''}))].forEach(f=>{const qw=words(f.q),aw=words(f.a),s=W.filter(w=>qw.some(x=>x.startsWith(w.slice(0,5)))).length*2+W.filter(w=>aw.includes(w)).length*.5;if(s>(best?best.s:0))best={f,s}});
  return best&&best.s>=Math.min(2.5,W.length*2)?best.f:null}
const isQ=q=>/\?$|^(how|can|do|does|is|are|what|why|when|which|where|will|should|could|would)\b/.test(q.trim());
const lastPiece=()=>(cur==='product'&&curP)||pById(CC.last[0]);

/* ---------- answers ---------- */
async function ccAnswer(t){const q=t.toLowerCase().trim();
  if(CC.flow)return flowStep(t);
  const no=(t.match(/\bTF[-\s]?(\d{3,})\b/i)||[])[1];
  if(no||/\b(track|tracking|where('?s| is) my (order|parcel)|order status|status of my order|my order)\b/.test(q))return trackStart(no?'TF-'+no:'');
  const pin=(q.match(/\b(\d{6})\b/)||[])[1];
  if(pin&&(/(deliver|ship|pin|reach|courier|send)/.test(q)||q.replace(/\s/g,'').length<=8))return pinAns(pin);
  if(/\b(add (this|it)|add to (my )?(bag|cart)|buy this|i('ll| will) take it)\b/.test(q)){const p=lastPiece();if(p)return addPiece(p.id)}
  if(/\b(checkout|check out|place (an |my |the )?order|complete (my )?(order|purchase)|buy now|order now|i want to (buy|order)|pay now)\b/.test(q))return checkoutStart();
  if(/\b(my bag|my cart|basket|in my bag|bag total)\b/.test(q))return bagAns();
  if(/\b(gold|silver|platinum|metal|today'?s?)\b.*\brates?\b|\brates?\b.*\b(gold|silver|today)\b|\bgold price\b|\bprice of gold\b/.test(q))return ratesAns();
  const code=(t.match(/\b(?:apply|use|code|coupon)\s+([A-Za-z0-9]{3,20})\b/i)||[])[1];
  if(code&&!/^(code|coupon|the|this|offer)$/i.test(code))return couponApply(code);
  if(/\b(coupons?|offers?|discounts?|promo|sale)\b/.test(q)&&!parseQuery(q).facets)return offersAns();
  if(/\b(appointment|book (a )?(visit|slot)|consultation|try (it |them )?on|visit the (store|boutique))\b/.test(q))return apptAns();
  if(/\b(stores?|boutiques?|showroom|address|located|location|hours|timings?|open (on|today|now)|where are you)\b/.test(q))return storeAns();
  if(/\b(human|person|someone|agent|executive|call me|call back|whatsapp|speak|talk to)\b/.test(q))return humanAns();
  if(/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(q))return bot(`<p>Namaste! How may I help you today?</p>`,{chips:AS().chips.map(c=>[c,'say:'+c])});
  if(/^(thanks|thank you|ty|great|perfect|ok(ay)?)\b/.test(q))return bot('<p>It’s a pleasure. Is there anything else I can find for you?</p>',{chips:MAIN_CHIPS()});
  if(/\b(this|it)\b/.test(q)&&lastPiece()&&/\b(about|price|cost|weight|stock|available|certif|size|deliver|detail|made|gold|stone)\b/.test(q))return pieceAns(lastPiece(),q);
  const f=parseQuery(q),fq=faqMatch(q);
  if(fq&&(isQ(q)||!f.facets))return bot(`<p>${esc(fq.a)}</p>`,{chips:[['Ask something else','say:What else can you help with?'],['Talk to someone','human']]});
  if(f.facets){const L=searchPieces(f);return searchAns(f,L,q)}
  if(CC.ai===null)await ccCheckAI();if(CC.ai&&await aiAns(t))return;
  const L=searchPieces(f);if(L.length)return searchAns(f,L,q);
  bot(`<p>I don’t have an answer for that in our shop details. I can search the collection, check delivery to your PIN, share today’s gold rate, place or track an order — or put you in touch with the boutique.</p>`,{chips:[['Browse rings','say:Show me rings'],['Gifts under ₹1 lakh','say:Gifts under 1 lakh'],['Talk to someone','human']]})}
function filterLine(f){const bits=[f.cats.map(catName).join(' or '),f.gems.join(' or '),f.metal,f.occ&&occName(f.occ),f.col&&colName(f.col),f.gender==='Men'&&'for men',f.min&&f.max?'between '+lakh(f.min)+' and '+lakh(f.max):f.max?'under '+lakh(f.max):f.min?'above '+lakh(f.min):''].filter(Boolean);return bits.join(', ')}
function shopLink(f,q){const P=new URLSearchParams();if(f.cats.length===1)P.set('cat',f.cats[0]);if(f.gems.length===1)P.set('gem',f.gems[0]);if(f.occ)P.set('occ',f.occ);if(f.min)P.set('min',Math.round(f.min));if(f.max)P.set('max',Math.round(f.max));if(!f.facets&&f.words.length)P.set('q',f.words.join(' '));return '#shop?'+P.toString()}
function searchAns(f,L,q){const fl=filterLine(f);
  if(!L.length){const loose=searchPieces(Object.assign({},f,{min:0,max:0}));
    return bot(`<p>I couldn’t find ${fl?esc(fl):'that'} in the collection right now.${loose.length&&(f.min||f.max)?' Here are the closest pieces outside that budget.':''}</p>`,{cards:loose.slice(0,3).map(x=>x.p.id),chips:[['See the full collection','go:#shop'],['Ask the boutique','human']]})}
  const ids=L.slice(0,4).map(x=>x.p.id);CC.last=ids;CC.lastF=f;const por=L.filter(x=>isPor(x.p)).length;
  bot(`<p>${L.length===1?'I found one piece':'I found '+L.length+' pieces'}${fl?' — '+esc(fl):''}.${por?' Some are priced on request; I can ask the boutique for you.':''}</p>`,{cards:ids,chips:[...(L.length>4?[['See all '+L.length+' in the shop','go:'+shopLink(f,q)]]:[]),...(f.instock?[]:[['Only in stock','stock']]),['Talk to someone','human']]})}
function pieceAns(p,q){const c=calc(p),sz=sizeList(p);CC.last=[p.id];
  const lines=[c?`<b>${inr(c.total)}</b> — ${c.verified?'a verified retail price'+(c.verifiedOn?' (checked '+esc(dfmt(c.verifiedOn))+')':''):'an estimated price from today’s '+(c.rate?'metal rate':'listed values')+'; the boutique confirms it before you pay'}, GST included.`:'This piece is <b>price on request</b> — the boutique shares a quotation on WhatsApp.',
    [p.purity&&p.purity+' '+(p.metal||''),p.net&&p.net+' g metal',(p.gems||[]).join(', ')].filter(Boolean).map(esc).join(' · '),
    p.stock>0?(p.stock<=lowAt()?'Only '+p.stock+' left.':'In stock.'):'Sold out at the moment.',
    sz.length?'Available sizes: '+esc(sz.join(', '))+'.':'',p.cert&&!/to be confirmed/i.test(p.cert)?'Certification: '+esc(p.cert)+'.':'',p.bis?'BIS hallmarked'+(p.huid?' · HUID '+esc(p.huid):'')+'.':''].filter(Boolean);
  bot(`<p><b>${esc(p.name)}</b></p><p>${lines.join('<br>')}</p>`,{cards:[p.id],chips:[['Check delivery','say:Can you deliver to my PIN?'],['Book a visit to see it','appt:'+p.id]]})}
function pinAns(pin){const r=checkPin(pin);bot(`<p>${esc(r.msg)}</p>${r.ok&&DB.shipping?`<p>${DB.shipping.fee?'Shipping is '+inr(DB.shipping.fee)+(DB.shipping.freeAbove?', free on orders above '+inr(DB.shipping.freeAbove):'')+'.':'Shipping is free.'} ${esc(DB.shipping.note||'')}</p>`:''}`,{chips:r.ok?[['Shop now','go:#shop'],...(S.bag.length?[['Checkout here','checkout']]:[])]:[['Try another PIN','say:Can you deliver to my PIN?']]})}
function ratesAns(){const R=DB.rates,k=['24K','22K','18K','14K'].filter(x=>+R[x]);bot(`<p>Today’s ${statesOn()&&stateNow()?esc(stateNow())+' ':''}rates per gram (set ${esc(R.updated||'')}):</p><table class="cc-tb">${k.map(x=>`<tr><td>${x} gold</td><td>${inr(rateOf({metal:'Yellow Gold',purity:x}))}</td></tr>`).join('')}${+R['925']?`<tr><td>Silver 925</td><td>${inr(rateOf({metal:'Silver'}))}</td></tr>`:''}${+R.Platinum?`<tr><td>Platinum</td><td>${inr(rateOf({metal:'Platinum'}))}</td></tr>`:''}</table><p class="cc-s">${esc(R.note||'')} Prices worked out from these rates are shown as estimates.</p>`,{chips:[['Gold pieces','say:Show me gold pieces'],['Talk to someone','human']]})}
function offersAns(){const O=DB.offers.filter(o=>o.active&&TFX.inWindow(o.from,o.to,today())),P=(DB.promos||[]).filter(o=>o.active&&TFX.inWindow(o.from,o.to,today()));
  if(!O.length&&!P.length)return bot('<p>There are no offers running at the moment.</p>',{chips:MAIN_CHIPS()});
  bot(`${P.length?`<p>Running now: ${P.map(o=>esc(o.name)+' — '+o.value+'% off').join('; ')} (already in the prices).</p>`:''}${O.length?`<p>Codes for checkout:</p><ul class="cc-ul">${O.map(o=>`<li><b>${esc(o.code)}</b> — ${esc(o.label)}${o.min?' · orders above '+inr(o.min):''}</li>`).join('')}</ul>`:''}`,{chips:O.slice(0,3).map(o=>['Apply '+o.code,'say:Apply '+o.code])})}
function couponApply(code){const t=bagTotals(),r=offerAmt(code,t.sub);
  if(r.ok){S.offer=code.toUpperCase();save();counts();const t2=bagTotals();return bot(`<p>Code <b>${esc(code.toUpperCase())}</b> applied — ${esc(r.o.label)}. ${S.bag.length?'Your bag total is now <b>'+inr(t2.total)+'</b>.':'It will apply when you check out.'}</p>`,{chips:S.bag.length?[['Checkout here','checkout'],['View bag','bag']]:MAIN_CHIPS()})}
  bot(`<p>${r.used?'That code has been used up.':r.expired?'That code has expired.':r.min?'That code works on orders above '+inr(r.min)+'.':S.bag.length||!r.o?'That code isn’t valid.':'Add a piece to your bag first.'}</p>`,{chips:[['See current offers','say:What offers do you have?']]})}
function storeAns(){bot(DB.stores.map(s=>`<p><b>${esc(s.name)}</b><br>${esc(s.addr)}<br>${esc(s.hours)}<br><a class="ul" href="tel:${esc(String(s.phone).replace(/\s/g,''))}">${esc(s.phone)}</a></p>`).join(''),{chips:[['Book a visit','appt:'],['Directions','go:#stores'],['WhatsApp us','wa']]})}
function apptAns(){const p=lastPiece();bot(`<p>I’ll open the appointment form${p?' for the '+esc(p.name):''} — choose a day and time and the boutique will confirm.</p>`,{chips:[['Open the form','appt:'+(p?p.id:'')],['Boutique details','say:Where is your boutique?']]})}
function humanAns(){const A=AS();bot(`<p>Of course. ${A.wa?'You can message the boutique on WhatsApp now, or':'You can'} leave a message here and we’ll get back to you.</p>`,{chips:[...(A.wa?[['WhatsApp the boutique','wa']]:[]),['Leave a message','msg'],['Call','ext:tel:'+String(DB.site.phone||'').replace(/\s/g,'')]]})}
function bagAns(){const L=bagLines(),t=bagTotals();if(!L.length)return bot('<p>Your bag is empty. Shall I find something for you?</p>',{chips:AS().chips.slice(0,3).map(c=>[c,'say:'+c])});
  bot(`<p>In your bag:</p><ul class="cc-ul">${L.map(({r,p})=>`<li>${esc(p.name)}${r.sz?' · size '+esc(r.sz):''} × ${r.q} — ${isPor(p)?'on request':inr(priceOf(p)*r.q)}</li>`).join('')}</ul><p>Total <b>${inr(t.total)}</b>${t.ship?' including '+inr(t.ship)+' shipping':''}${t.disc?' after '+inr(t.disc)+' off':''}.${t.est?' Includes estimated prices, confirmed before you pay.':''}</p>`,{chips:[['Checkout here','checkout'],['Checkout page','go:#checkout'],['Keep browsing','go:#shop']]})}
function addPiece(id,sz){const p=pById(id);if(!p)return;const sizes=sizeList(p);
  if(sizes.length&&!sz)return bot(`<p>Which ${esc((p.sizeLabel||'size').toLowerCase())} for the ${esc(p.name)}?</p>`,{chips:sizes.map(s=>[s,'size:'+id+'|'+s]).concat([['Not sure — help me','say:How do I find my ring size?']])});
  const n=S.bag.reduce((a,x)=>a+x.q,0);addBag(id,1,true,sz);if(S.bag.reduce((a,x)=>a+x.q,0)===n)return bot('<p>I couldn’t add that piece — it may be sold out or priced on request.</p>',{chips:[['Ask the boutique','human']]});
  const t=bagTotals();bot(`<p>Added the <b>${esc(p.name)}</b>${sz?' (size '+esc(sz)+')':''} to your bag. Bag total <b>${inr(t.total)}</b>.</p>`,{chips:[['Checkout here','checkout'],['View bag','bag'],['Keep browsing','say:Show me trending pieces']]})}

/* ---------- order tracking ---------- */
function trackShow(o,local){const st=o.status,items=o.items.map(i=>(i.name||(pById(i.pid)||{name:'A piece'}).name)+(i.q>1?' × '+i.q:'')).join(', '),si=o.shipInfo;
  bot(`<p><b>${esc(o.no)}</b> · ${esc(ORDER_LBL[st]||st)}</p><ol class="tl cc-tl">${tlHtml(st)}</ol><p>Placed ${esc(dfmt(o.date))} · ${esc(items)} · ${inr(o.total)} · payment ${esc((PAY_LBL[o.payStatus||'unpaid']||'').toLowerCase())}.${o.est&&!o.priceConfirmed?' The boutique will confirm the final price with you.':''}</p>${si&&si.awb?`<p>Shipped with ${esc(si.carrier||'our courier')} · ${esc(si.awb)}${si.url?` · <a class="ul" href="${esc(si.url)}" target="_blank" rel="noopener">Track the parcel</a>`:''}</p>`:''}`,
    {chips:[...(local?[['Open order page','go:#order-'+o.no]]:[]),['Talk to someone','human']]})}
function trackStart(no){if(no){const o=DB.orders.find(x=>x.no.toUpperCase()===no.toUpperCase()&&!x.sample);if(o)return trackShow(o,true);
    if(!REM.on)return bot(`<p>I can’t find ${esc(no)} on this device. Orders placed in another browser can be checked with the boutique.</p>`,{chips:[['Talk to someone','human']]});
    CC.flow={k:'track',no};ccSave();return bot(`<p>To keep your order private, what is the <b>email or phone number</b> used on ${esc(no)}?</p>`,{chips:[['Cancel','cancel']]})}
  const mine=DB.orders.filter(x=>!x.sample&&S.user&&x.cid===S.user.id);if(mine.length===1)return trackShow(mine[0],true);
  CC.flow={k:'track'};ccSave();bot(`<p>What is your order number? It starts with TF-, for example TF-1005.</p>`,{chips:[...mine.slice(0,3).map(o=>[o.no,'say:'+o.no]),['Cancel','cancel']]})}

/* ---------- checkout in the chat ---------- */
const CO_STEPS=[{k:'email',q:'Your email, for the order confirmation?',type:'email',ac:'email',ok:v=>validEmail(v),e:'That email doesn’t look right — could you check it?'},
  {k:'phone',q:'A phone number for delivery?',mode:'tel',ac:'tel',ok:v=>v.replace(/\D/g,'').length>=10,e:'Please give a 10-digit phone number.'},
  {k:'name',q:'The recipient’s full name?',ac:'name',ok:v=>v.length>1,e:'Please give the recipient’s name.'},
  {k:'addr',q:'The delivery address — house, street and area?',ac:'street-address',ok:v=>v.length>4,e:'Please give the full address.'},
  {k:'city',q:'Which city?',ac:'address-level2',ok:v=>v.length>1,e:'Please give the city.'},
  {k:'state',q:'And the state?',ac:'address-level1',ok:v=>!!matchState(v)||v.length>2,e:'Please give the state.',fix:v=>matchState(v)||v},
  {k:'pin',q:'The 6-digit PIN code?',mode:'numeric',ac:'postal-code',ok:v=>checkPin(v).ok,e:'Please give a valid 6-digit Indian PIN code.'}];
function checkoutStart(){const L=bagLines();if(!L.length){const p=lastPiece();return bot(`<p>Your bag is empty.${p?' Shall I add the '+esc(p.name)+'?':' Shall I find something for you?'}</p>`,{chips:p?[['Add '+p.name.split(' ').slice(0,3).join(' '),'add:'+p.id]]:AS().chips.slice(0,3).map(c=>[c,'say:'+c])})}
  const t=bagTotals();if(t.por)return bot('<p>A piece in your bag is priced on request, so it can’t be ordered online. The boutique will send a quotation.</p>',{chips:[['WhatsApp the boutique','wa'],['View bag','bag']]});
  const u=S.user||{},F={};if(u.email)F.email=u.email;if(u.phone)F.phone=u.phone;if(u.name)F.name=u.name;
  CC.flow={k:'co',step:0,F};ccSave();bot(`<p>Lovely — let’s place your order here. ${L.length} piece${L.length>1?'s':''}, total <b>${inr(t.total)}</b>${t.ship?' with '+inr(t.ship)+' shipping':''}.${t.est?' It includes estimated prices; the boutique confirms the final price before you pay — nothing is charged now.':''}</p>${u.email?`<p class="cc-s">I’ll use ${esc(u.email)}${u.phone?' and '+esc(u.phone):''}.</p>`:''}`);coAsk()}
function coAsk(){const f=CC.flow;while(f.step<CO_STEPS.length&&f.F[CO_STEPS[f.step].k])f.step++;
  if(f.step<CO_STEPS.length){ccSave();return bot(`<p>${CO_STEPS[f.step].q}</p>`,{chips:[['Use the checkout page','go:#checkout'],['Cancel','cancel']]})}
  if(!f.F.payId){const P=payList(bagTotals().total).filter(x=>!x.dis);if(P.length===1)f.F.payId=P[0].id;else{ccSave();return bot('<p>How would you like to pay?</p>',{chips:P.map(x=>[x.t,'pay:'+x.id]).concat([['Cancel','cancel']])})}}
  const F=f.F,t=bagTotals(),pay=payList(t.total).find(x=>x.id===F.payId)||{};ccSave();
  bot(`<p>Please check your order:</p><ul class="cc-ul">${bagLines().map(({r,p})=>`<li>${esc(p.name)}${r.sz?' · size '+esc(r.sz):''} × ${r.q} — ${inr(priceOf(p)*r.q)}</li>`).join('')}</ul><p>Total <b>${inr(t.total)}</b>${t.disc?' (offer '+esc(S.offer.toUpperCase())+' −'+inr(t.disc)+')':''}${t.ship?' incl. '+inr(t.ship)+' shipping':''}<br>To ${esc(F.name)}, ${esc(F.addr)}, ${esc(F.city)}, ${esc(F.state)} ${esc(F.pin)}<br>${esc(F.phone)} · ${esc(F.email)}<br>Payment: ${esc(pay.t||'')}</p>`,{chips:[['Place order','confirm'],['Change details','redo'],['Cancel','cancel']]})}
async function flowStep(t){const f=CC.flow,v=t.trim();
  if(/^(cancel|stop|never ?mind|exit)$/i.test(v)){CC.flow=null;ccSave();return bot('<p>No problem — I’ve stopped there. Your bag is kept.</p>',{chips:MAIN_CHIPS()})}
  if(f.k==='track'){if(!f.no){const m=v.match(/TF[-\s]?(\d{3,})/i)||v.match(/^(\d{3,})$/);if(!m)return bot('<p>Order numbers look like TF-1005. Could you check it?</p>',{chips:[['Cancel','cancel']]});CC.flow=null;ccSave();return trackStart('TF-'+m[1])}
    const again=v.match(/^TF[-\s]?(\d{3,})$/i);if(again){CC.flow={k:'track',no:'TF-'+again[1]};ccSave();return bot(`<p>What is the <b>email or phone number</b> used on TF-${esc(again[1])}?</p>`,{chips:[['Cancel','cancel']]})}
    try{const r=await API('chat',{method:'POST',body:JSON.stringify({do:'track',no:f.no,contact:v})});CC.flow=null;ccSave();return trackShow(r.order,false)}
    catch(e){if(e.status===404)return bot('<p>No order matches that number and contact. Please check both, or ask the boutique.</p>',{chips:[['Try again','say:'+f.no],['Talk to someone','human'],['Cancel','cancel']]});CC.flow=null;ccSave();return bot(`<p>${esc(e.message)}</p>`,{chips:[['Talk to someone','human']]})}}
  if(f.k==='msg'){const st=['name','contact','msg'][f.step];
    if(st==='name'){if(v.length<2)return bot('<p>Your name, please?</p>');f.F.name=v;f.step=1;ccSave();return bot('<p>An email or phone number to reach you on?</p>')}
    if(st==='contact'){if(!validEmail(v)&&v.replace(/\D/g,'').length<10)return bot('<p>Please give an email or a 10-digit phone number.</p>');f.F.contact=v;f.step=2;ccSave();return bot('<p>And your message?</p>',{chips:f.F.q?[['Send my last question','say:'+f.F.q]]:[]})}
    const e={id:uid('e'),type:'chat',name:f.F.name,contact:f.F.contact,msg:'Concierge: '+v.slice(0,1500),date:today(),status:'new',pid:(lastPiece()||{}).id||''};
    DB.enquiries.unshift(e);saveDB();CC.flow=null;ccSave();return bot(`<p>Thank you, ${esc(f.F.name.split(' ')[0])}. Your message is with the boutique — we usually reply within a working day.</p>`,{chips:MAIN_CHIPS()})}
  if(f.k==='co'){const st=CO_STEPS[f.step];if(!st)return coAsk();if(!st.ok(v))return bot(`<p>${st.e}</p>`,{chips:[['Cancel','cancel']]});f.F[st.k]=st.fix?st.fix(v):v;f.step++;ccSave();return coAsk()}}
async function coPlace(){const f=CC.flow;if(!f||f.k!=='co')return;CC.busy=true;ccRender();
  const r=await placeOrder(Object.assign({},f.F,{via:'Concierge'}));CC.busy=false;
  if(!r.ok){if(r.status===409){await remoteBoot(true)}return bot(`<p>${esc(r.err||'The order could not be placed.')} ${r.status===409?'I’ve refreshed the prices — please check your bag.':''}</p>`,{chips:[['View bag','bag'],['Try again','confirm'],['Cancel','cancel']]})}
  CC.flow=null;ccSave();const o=r.o;
  bot(`<p>Thank you — your order <b>${esc(o.no)}</b> is placed. Total <b>${inr(o.total)}</b>.</p><p>${o.est?'The boutique will confirm the final price with you before any payment. ':''}A confirmation goes to ${esc(o.ship.email)}. You can ask me to track it any time.</p>`,{chips:[['View my order','go:#order-'+o.no],['Keep browsing','go:#shop']]})}

/* ---------- open-ended answers from Claude (optional) ---------- */
async function aiAns(t){try{const r=await API('chat',{method:'POST',body:JSON.stringify({do:'ask',messages:CC.log.slice(-10).map(m=>({role:m.from==='me'?'user':'assistant',text:m.from==='me'?m.text:m.t||''})),page:curKey})});
    if(!r.ai||!r.reply)return false;const map={checkout:['Checkout here','checkout'],track:['Track my order','say:Track my order'],appointment:['Book a visit','appt:'],human:['Talk to someone','human']};
    if(r.show.length)CC.last=r.show;bot(r.reply.split(/\n{2,}/).map(x=>`<p>${esc(x).replace(/\n/g,'<br>')}</p>`).join(''),{cards:r.show,ai:true,chips:[...(r.action?[map[r.action]]:[]),['Talk to someone','human']]});return true}
  catch(e){return false}}

/* ---------- events ---------- */
async function ccAct(a){const[k,v]=[a.slice(0,a.indexOf(':')<0?a.length:a.indexOf(':')),a.indexOf(':')<0?'':a.slice(a.indexOf(':')+1)];
  if(k==='say')return ccSend(v);
  if(k==='add'){ccPush({from:'me',text:'Add '+((pById(v)||{}).name||'this')+' to my bag'});return addPiece(v)}
  if(k==='size'){const[id,sz]=v.split('|');ccPush({from:'me',text:'Size '+sz});return addPiece(id,sz)}
  if(k==='checkout'){ccPush({from:'me',text:'Checkout here'});return checkoutStart()}
  if(k==='bag'){ccPush({from:'me',text:'What’s in my bag?'});return bagAns()}
  if(k==='pay'){const p=payList(bagTotals().total).find(x=>x.id===v);ccPush({from:'me',text:p?p.t:v});CC.flow.F.payId=v;return coAsk()}
  if(k==='confirm'){ccPush({from:'me',text:'Place order'});return coPlace()}
  if(k==='redo'){CC.flow={k:'co',step:0,F:{}};ccPush({from:'me',text:'Change details'});return coAsk()}
  if(k==='stock'){ccPush({from:'me',text:'Only pieces in stock'});const f=Object.assign({},CC.lastF||parseQuery(''),{instock:true});return searchAns(f,searchPieces(f),'')}
  if(k==='cancel')return ccSend('cancel');
  if(k==='human'){ccPush({from:'me',text:'Talk to someone'});return humanAns()}
  if(k==='msg'){const lastQ=[...CC.log].reverse().find(m=>m.from==='me'&&!/^(talk to someone|leave a message)$/i.test(m.text));CC.flow={k:'msg',step:0,F:{q:lastQ?lastQ.text:''}};ccPush({from:'me',text:'Leave a message'});
    if(S.user&&S.user.name){CC.flow.F.name=S.user.name;CC.flow.step=1;if(S.user.email||S.user.phone){CC.flow.F.contact=S.user.email||S.user.phone;CC.flow.step=2;ccSave();return bot('<p>What would you like to tell the boutique?</p>',{chips:CC.flow.F.q?[['Send my last question','say:'+CC.flow.F.q]]:[]})}ccSave();return bot('<p>An email or phone number to reach you on?</p>')}
    ccSave();return bot('<p>Your name, please?</p>')}
  if(k==='wa'){const tr=CC.log.filter(m=>m.from==='me').slice(-4).map(m=>'• '+m.text).join('\n');open(waLink('Hello, I was chatting with the concierge on your website.'+(tr?'\n'+tr:'')),'_blank','noopener');return}
  if(k==='appt'){ccClose(true);openAppt(v||undefined)}}
$('#ccBtn').addEventListener('click',()=>CC.open?ccClose():ccOpen());$('#ccMin').addEventListener('click',()=>ccClose());
$('#ccForm').addEventListener('submit',e=>{e.preventDefault();const v=ccIn.value;ccIn.value='';ccSend(v)});
ccLog.addEventListener('click',e=>{const b=e.target.closest('[data-cc]');if(b&&!CC.busy){e.preventDefault();ccAct(b.dataset.cc).then(()=>ccRender())}
  const a=e.target.closest('a[href^="#"]');if(a&&matchMedia('(max-width:640px)').matches)ccClose(true)});
$('#ccPanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();ccClose()}});
addEventListener('hashchange',()=>{ccVisible();if(CC.open)ccRender()});
ccVisible();ccPaint();

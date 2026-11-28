/* ================= v3 · data layer ================= */
const BASE='https://triyaksh-luxury-concept-2026.neighborlycomet4.chatgpt.site/assets/';
const SRC={nk:BASE+'hero.webp',rg:BASE+'emerald-ring.webp',gm:BASE+'rare-gems.webp',pd:BASE+'wedding.webp',er:BASE+'ruby-earrings.webp',rs:BASE+'tanzanite-pendant.webp'};
/* alt text describes only what is visible in each photograph */
const ALT={nk:'Gold necklace set with seven oval green stones and small diamonds on a bronze bust',
  rg:'Gold ring with an oval green stone and diamond-set shoulders on cream silk and pale stone',
  gm:'Three loose gemstones in cream boxes: an emerald-cut green stone, a cushion-cut violet-blue stone and a pear-shaped red stone',
  pd:'White-metal pendant with a cushion-cut violet-blue stone and a diamond-set frame on grey silk',
  er:'Pair of gold drop earrings with pear-shaped red stones and diamonds resting on rough pale stone',
  rs:'Necklace and earrings set with pear-shaped red stones and clusters of diamonds on burgundy velvet'};
const rsrc=s=>{s=s||'';if(s.startsWith('media:')){const m=(DB.media||[]).find(x=>x.id===s.slice(6));return m?m.src:''}return s};
const im=(k,fx=50,fy=50,z=1,alt)=>({src:SRC[k],fx,fy,z,alt:alt||ALT[k]});

const METALS=['Yellow Gold','White Gold','Rose Gold','Platinum','Silver'];
const PURITIES=['24K','22K','18K','14K','925'];
const HALL={'24K':'999','22K':'916','18K':'750','14K':'585','925':'925'};
const GEMS=['Diamond','Emerald','Ruby','Tanzanite','Sapphire','Pearl','Other'];
const ORDER_FLOW=['pending','confirmed','crafting','dispatched','delivered'];
const ORDER_LBL={pending:'Received',confirmed:'Confirmed',crafting:'Being prepared',dispatched:'Dispatched',delivered:'Delivered',cancelled:'Cancelled'};

function seedDB(){
  const TBC='To be confirmed';
  return {v:3,
  site:{name:'Triyaksh Fine Jewellery',tagline:'Fine jewellery, priced in the open.',whatsapp:'',phone:'',email:'',address:'',hours:'',gst:3,currency:'INR',
    shipNote:'Delivery, insurance and returns terms are to be confirmed by Triyaksh.',imageNote:'Photography shown is illustrative concept imagery until Triyaksh’s own photographs are uploaded in Admin › Media.',
    social:{instagram:'',pinterest:'',facebook:''}},
  announce:{on:true,text:'Prototype storefront — catalogue, prices, rates and offers are sample data, all editable in Admin.',link:'#admin',cta:'Open admin'},
  rates:{'24K':13800,'22K':12600,'18K':10350,'14K':8050,'925':172,Platinum:0,updated:'28 Nov 2026',note:'Indicative market rates — set your own in Admin › Pricing.'},
  nav:[
    {id:'all',label:'All Jewellery',q:'',imgs:[{t:'New arrivals',q:'tag=new',img:im('pd',49,55,1.2)},{t:'Trending now',q:'tag=trending',img:im('er',50,60,1)}]},
    {id:'gold',label:'Gold',q:'metal=Yellow Gold,White Gold,Rose Gold',imgs:[{t:'Yellow gold',q:'metal=Yellow Gold',img:im('nk',68,66,1.5)},{t:'White gold',q:'metal=White Gold',img:im('pd',49,55,1.2)}]},
    {id:'diamond',label:'Diamond',q:'gem=Diamond',imgs:[{t:'Diamond necklaces',q:'gem=Diamond&cat=necklaces',img:im('rs',66,58,1.5)},{t:'Diamond earrings',q:'gem=Diamond&cat=earrings',img:im('er',50,60,1)}]},
    {id:'earrings',label:'Earrings',q:'cat=earrings',imgs:[{t:'Drop earrings',q:'cat=earrings',img:im('er',34,70,1.4)},{t:'Bridal sets',q:'cat=earrings&occ=wedding',img:im('rs',89,70,2.6)}]},
    {id:'rings',label:'Rings',q:'cat=rings',imgs:[{t:'Cocktail rings',q:'cat=rings',img:im('rg',52,42,1.6)},{t:'Emerald rings',q:'cat=rings&gem=Emerald',img:im('rg',56,38,2.2)}]},
    {id:'necklaces',label:'Necklaces',q:'cat=necklaces',imgs:[{t:'Collar necklaces',q:'cat=necklaces',img:im('nk',66,60,1.3)},{t:'Necklace sets',q:'cat=necklaces&occ=wedding',img:im('rs',66,58,1.5)}]},
    {id:'wedding',label:'Wedding',q:'occ=wedding',imgs:[{t:'Bridal sets',q:'occ=wedding&cat=necklaces',img:im('rs',65,55,1.3)},{t:'Wedding earrings',q:'occ=wedding&cat=earrings',img:im('er',50,60,1)}]},
    {id:'gifting',label:'Gifting',q:'occ=gifting',imgs:[{t:'Pendants',q:'cat=pendants',img:im('pd',49,55,1.2)},{t:'Under ₹1.5 lakh',q:'occ=gifting&price=b2',img:im('rg',50,50,1)}]}],
  cats:[
    {id:'necklaces',name:'Necklaces',blurb:'Collars, sets and statement pieces.',img:im('nk',66,60,1.2),visible:true},
    {id:'earrings',name:'Earrings',blurb:'Drops and studs, singly or as part of a set.',img:im('er',34,70,1.3),visible:true},
    {id:'rings',name:'Rings',blurb:'Cocktail and everyday rings.',img:im('rg',52,44,1.4),visible:true},
    {id:'pendants',name:'Pendants',blurb:'Pendants on fine chains.',img:im('pd',49,55,1.2),visible:true},
    {id:'gemstones',name:'Gemstones',blurb:'Loose stones, priced on request.',img:im('gm',50,50,1),visible:true}],
  occasions:[
    {id:'wedding',name:'Wedding & bridal',blurb:'Sets and statement pieces for the wedding season.',img:im('rs',65,55,1.3),visible:true},
    {id:'gifting',name:'Gifting',blurb:'Pieces chosen to be given.',img:im('pd',49,55,1.2),visible:true},
    {id:'festive',name:'Festive',blurb:'For festivals and family evenings.',img:im('nk',66,60,1.2),visible:true},
    {id:'everyday',name:'Everyday',blurb:'Lighter pieces for daily wear.',img:im('rg',52,44,1.4),visible:true},
    {id:'anniversary',name:'Anniversary',blurb:'Marking the years.',img:im('er',50,60,1),visible:true}],
  bands:[{id:'b1',label:'Under ₹1 lakh',min:0,max:100000},{id:'b2',label:'₹1 – 2.5 lakh',min:100000,max:250000},{id:'b3',label:'₹2.5 – 5 lakh',min:250000,max:500000},{id:'b4',label:'Above ₹5 lakh',min:500000,max:null}],
  collections:[
    {id:'emerald',name:'The Emerald Edit',blurb:'Green stones in warm gold — a necklace and a ring.',img:im('rg',52,40,1.1),wide:im('nk',66,58,1),visible:true},
    {id:'ruby',name:'Ruby & Diamond',blurb:'Red stones and diamond clusters, as earrings and a bridal set.',img:im('er',34,70,1.3),wide:im('rs',65,52,1),visible:true},
    {id:'tanzanite',name:'Violet-blue stones',blurb:'A diamond-framed pendant in white metal.',img:im('pd',49,55,1.2),wide:im('pd',50,52,1),visible:true},
    {id:'gems',name:'Rare gemstones',blurb:'Loose emerald, violet-blue and red stones.',img:im('gm',50,50,1),wide:im('gm',50,50,1),visible:true}],
  products:[
    {id:'emerald-collar-necklace',sku:'TF-NK-001',name:'Emerald Collar Necklace',sub:'Gold collar with oval emeralds and diamond pavé',cat:'necklaces',col:'emerald',metal:'Yellow Gold',purity:'18K',gems:['Emerald','Diamond'],occ:['wedding','festive'],
      gross:48,net:42,making:14,stone:320000,disc:0,fixed:0,stock:2,status:'live',tags:['trending','bridal'],sales:42,created:'2026-11-10',
      desc:'A gold collar set with oval green stones and fine diamond pavé along the frame. Worn close to the collarbone, it needs little else.',
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:'Oval emeralds with diamond pavé',por:false,sample:true,
      imgs:[im('nk',66,58,1),im('nk',68,70,2.6,'Detail of the central oval green stone and its diamond frame'),im('nk',88,44,2.4,'Detail of the right side of the necklace with an oval green stone'),im('nk',50,36,2.4,'Detail of the upper left stone and gold work')]},
    {id:'emerald-cocktail-ring',sku:'TF-RG-001',name:'Emerald Cocktail Ring',sub:'Gold ring, oval emerald, diamond shoulders',cat:'rings',col:'emerald',metal:'Yellow Gold',purity:'18K',gems:['Emerald','Diamond'],occ:['gifting','anniversary','everyday'],
      gross:6.1,net:5.2,making:16,stone:62000,disc:0,fixed:0,stock:5,status:'live',tags:['new','gift'],sales:38,created:'2026-11-22',
      desc:'An open gold band that parts around a single oval green stone, with diamonds set along both shoulders.',
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:'Oval emerald, diamond-set shoulders',por:false,sample:true,
      imgs:[im('rg',50,50,1),im('rg',56,38,2.2,'Detail of the oval green stone in its claws'),im('rg',38,34,2.4,'Detail of the diamond-set shoulder of the ring'),im('rg',54,72,1.8,'The gold band from the side, on pale stone')]},
    {id:'ruby-drop-earrings',sku:'TF-ER-001',name:'Ruby Drop Earrings',sub:'Gold drops with pear-shaped red stones and diamonds',cat:'earrings',col:'ruby',metal:'Yellow Gold',purity:'18K',gems:['Ruby','Diamond'],occ:['wedding','gifting','anniversary'],
      gross:8.6,net:7.4,making:14,stone:85000,disc:0,fixed:0,stock:4,status:'live',tags:['trending','gift','bridal'],sales:61,created:'2026-11-18',
      desc:'Twisting gold lines carry a trail of diamonds down to a pear-shaped red stone, with a diamond-set leaf at the ear.',
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:'Pear-shaped red stones, diamond accents',por:false,sample:true,
      imgs:[im('er',50,50,1),im('er',34,80,2.4,'Detail of the pear-shaped red stone on the left earring'),im('er',68,62,2.4,'Detail of the right earring and its diamond trail'),im('er',33,14,2.8,'Detail of the diamond-set leaf at the top of the earring')]},
    {id:'tanzanite-diamond-pendant',sku:'TF-PD-001',name:'Tanzanite & Diamond Pendant',sub:'White gold pendant, cushion violet-blue stone',cat:'pendants',col:'tanzanite',metal:'White Gold',purity:'18K',gems:['Tanzanite','Diamond'],occ:['gifting','anniversary'],
      gross:5.6,net:4.8,making:15,stone:110000,disc:0,fixed:0,stock:3,status:'live',tags:['new','gift'],sales:29,created:'2026-11-24',
      desc:'A cushion-cut violet-blue stone held in claws inside a circular frame of diamonds, hanging from a fine chain.',
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:'Cushion violet-blue stone, diamond frame',por:false,sample:true,
      imgs:[im('pd',49,55,1),im('pd',49,59,2.4,'Detail of the cushion-cut violet-blue stone in its claws'),im('pd',48,25,2.8,'Detail of the diamond-set bail and chain'),im('pd',36,62,2.4,'Detail of the diamond frame on the left of the pendant')]},
    {id:'ruby-diamond-necklace-set',sku:'TF-NK-002',name:'Ruby & Diamond Necklace Set',sub:'Necklace and drop earrings, red stones and diamond clusters',cat:'necklaces',col:'ruby',metal:'Yellow Gold',purity:'18K',gems:['Ruby','Diamond'],occ:['wedding','festive'],
      gross:62,net:55,making:12,stone:650000,disc:0,fixed:0,stock:1,status:'live',tags:['new','trending','bridal'],sales:55,created:'2026-11-26',
      desc:'A floral diamond necklace with graduated pear-shaped red drops, shown with matching earrings on a stand.',
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:'Pear-shaped red stones, diamond clusters',por:false,sample:true,
      imgs:[im('rs',65,52,1),im('rs',66,62,2.4,'Detail of the central red drop and floral diamond work'),im('rs',90,70,2.8,'Detail of the matching earrings on their stand'),im('rs',38,40,2.2,'Detail of the left side of the necklace')]},
    {id:'rare-gemstone-trio',sku:'TF-GM-001',name:'Rare Gemstone Trio',sub:'Loose emerald-cut green, cushion violet-blue and pear red stones',cat:'gemstones',col:'gems',metal:'',purity:'',gems:['Emerald','Tanzanite','Ruby'],occ:[],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:1,status:'live',tags:[],sales:12,created:'2026-11-01',
      desc:'Three loose stones, each in its own box: an emerald-cut green, a cushion-cut violet-blue and a pear-shaped red. Weights, origin and certificates are shared on request.',
      dims:TBC,care:'',cert:TBC,diamond:null,stoneNote:'Loose stones',por:true,sample:true,
      imgs:[im('gm',50,50,1),im('gm',34,22,2.6,'The emerald-cut green stone in its box'),im('gm',71,50,2.6,'The cushion-cut violet-blue stone in its box'),im('gm',28,75,2.4,'The pear-shaped red stone in its box')]}],
  home:[
    {id:'hero',type:'hero',title:'Hero banners',visible:true},
    {id:'cats',type:'categories',title:'Shop by category',sub:'Five ways in',visible:true},
    {id:'trending',type:'trending',title:'Trending now',sub:'Most-viewed pieces this season',visible:true},
    {id:'camp1',type:'campaign',title:'Featured campaign',ref:'c1',visible:true},
    {id:'new',type:'new',title:'New arrivals',sub:'Just added to the catalogue',visible:true},
    {id:'bridal',type:'bridal',title:'Wedding & bridal',sub:'Sets and statement pieces',visible:true},
    {id:'cols',type:'collections',title:'Curated collections',sub:'Edited by Triyaksh',visible:true},
    {id:'phil',type:'philosophy',title:'Philosophy',visible:true},
    {id:'craft',type:'craft',title:'Craftsmanship',visible:true},
    {id:'camp2',type:'campaign',title:'Featured campaign',ref:'c2',visible:true},
    {id:'trust',type:'trust',title:'Why Triyaksh',visible:true},
    {id:'story',type:'story',title:'Brand story',visible:true},
    {id:'gallery',type:'gallery',title:'Gallery',sub:'From the studio and the lookbook',visible:true}],
  banners:[
    {id:'b1',eyebrow:'Emerald Edit · New',title:'Green, set in <em>gold.</em>',body:'Oval emeralds framed in diamond pavé on a gold collar.',cta:'Shop necklaces',link:'#shop?cat=necklaces',img:im('nk',66,56,1),layout:'full',theme:'dark',visible:true},
    {id:'b2',eyebrow:'Wedding & bridal',title:'For the <em>wedding</em> season.',body:'Necklace and earring sets with red stones and diamond clusters.',cta:'Explore bridal',link:'#shop?occ=wedding',img:im('rs',63,50,1),layout:'full',theme:'dark',visible:true},
    {id:'b3',eyebrow:'Rings',title:'A <em>quiet</em> centre stone.',body:'A sculpted gold ring around a single oval emerald, with diamond shoulders.',cta:'Shop rings',link:'#shop?cat=rings',img:im('rg',52,46,1),layout:'split',theme:'light',visible:true},
    {id:'b4',eyebrow:'Gifting',title:'Drops that <em>catch</em> the light.',body:'Gold earrings with pear-shaped stones, chosen to be given.',cta:'Shop gifting',link:'#shop?occ=gifting',img:im('er',50,58,1),layout:'full',theme:'dark',visible:true}],
  campaigns:[
    {id:'c1',eyebrow:'Campaign',title:'The Emerald <em>Edit</em>',body:'A necklace and a ring, both built around green stones in warm gold.',cta:'Shop the edit',link:'#shop?col=emerald',img:im('nk',64,58,1),visible:true},
    {id:'c2',eyebrow:'Campaign',title:'Ruby & <em>Diamond</em>',body:'Earrings and a bridal set — red stones, diamond clusters, gold lines.',cta:'Shop the edit',link:'#shop?col=ruby',img:im('rs',62,52,1),visible:true}],
  trust:[
    {id:'t1',t:'Priced in the open',d:'Metal, making charges, stones and GST are itemised on every piece page.'},
    {id:'t2',t:'Purity & stones, listed',d:'Gold purity, hallmark code and stone details sit beside every price.'},
    {id:'t3',t:'See it in person',d:'Book a private viewing at a boutique and bring your questions.'},
    {id:'t4',t:'Ask on WhatsApp',d:'Send any piece to the boutique and ask about it directly.'}],
  gallery:[im('er',34,72,1.6),im('rg',54,40,1.8),im('rs',90,70,2.6),im('pd',49,58,1.6),im('gm',50,50,1.1),im('nk',66,66,2)].map((i,k)=>({id:'g'+k,img:i,cap:'Gallery '+(k+1)})),
  cms:{
    philosophy:'A piece of jewellery should be chosen the way it is made — slowly, in good light, with every detail explained and every price shown.',
    story:{lede:'Draft copy — replace in Admin › Content with the house’s own history.',
      chapters:[{id:'s1',label:'Chapter one',title:'Where it <em>begins</em>',body:'Placeholder: the founding story of Triyaksh, written by the house. Edit this text and its photograph in Admin › Content.',img:im('rg',52,44,1.2)},
        {id:'s2',label:'Chapter two',title:'The people of the <em>house</em>',body:'Placeholder: who designs, sets and finishes the pieces. Edit in Admin › Content.',img:im('er',34,70,1.3)}],
      open:im('nk',66,58,1),quote:'A jewel is a promise kept in gold.',cite:'Draft line — replace with a real quote'},
    craft:{lede:'Four stages from stone to finished piece. The wording below is structural — the atelier supplies the real process.',
      steps:[{t:'Selection',d:'Stones are chosen and matched to the design.',img:im('gm',34,22,2.2)},
        {t:'Setting',d:'Each stone is set by hand into the gold.',img:im('rg',56,38,2.2)},
        {t:'Finishing',d:'The metal is polished and the piece is inspected.',img:im('er',34,80,2)},
        {t:'Documentation',d:'Purity and stone details are recorded with the piece.',img:im('pd',49,59,2.2)}]}},
  stores:[
    {id:'s1',name:'Flagship boutique',city:'City to be supplied',addr:'Address to be supplied',phone:'',hours:'Hours to be supplied',pin:'',placeholder:true},
    {id:'s2',name:'Second boutique',city:'City to be supplied',addr:'Address to be supplied',phone:'',hours:'Hours to be supplied',pin:'',placeholder:true},
    {id:'s3',name:'Studio & atelier',city:'City to be supplied',addr:'Visits by appointment',phone:'',hours:'By appointment',pin:'',placeholder:true}],
  faqs:[
    {id:'f1',grp:'Pricing',q:'How is the price of a piece calculated?',a:'Metal value (net weight × the day’s rate for that purity) + making charges + stone value + GST. Every piece page has a price-breakdown panel that shows each line.'},
    {id:'f2',grp:'Pricing',q:'Why does the price change from day to day?',a:'Gold is priced per gram at the current rate. When the rate is updated in Admin, every gold piece reprices automatically.'},
    {id:'f3',grp:'Pricing',q:'Why do some pieces say “price on request”?',a:'Loose gemstones and one-off pieces are quoted individually. Use the WhatsApp enquiry button on the piece page.'},
    {id:'f4',grp:'Orders',q:'How do I place an order?',a:'Add pieces to your bag, check out, and the boutique confirms availability and payment with you. This prototype does not take payment online.'},
    {id:'f5',grp:'Orders',q:'Can I see a piece in person first?',a:'Yes — book an appointment from any piece page or the Stores page.'},
    {id:'f6',grp:'Shipping',q:'Do you deliver to my PIN code?',a:'Enter your PIN code on any piece page to see whether it is serviceable and the estimated time. Rules are managed in Admin › Settings.'},
    {id:'f7',grp:'Shipping',q:'How is my order delivered?',a:'Placeholder policy — delivery partner, insurance and signature requirements are to be confirmed by Triyaksh.'},
    {id:'f8',grp:'Returns',q:'What is the returns and exchange policy?',a:'Placeholder policy — return window, exchange value and buy-back terms are to be confirmed by Triyaksh.'},
    {id:'f9',grp:'Care',q:'How should I clean my jewellery?',a:'See the Care guides: soft cloth and mild soapy water for gold and diamonds; no ultrasonic cleaning for emeralds.'}],
  guides:[
    {id:'g1',t:'Gold, day to day',body:'Wipe with a soft cloth after wear. For a deeper clean, soak briefly in lukewarm water with a drop of mild soap, brush gently with a soft brush, rinse and pat dry. Put gold on after perfume and cosmetics, and take it off before swimming or heavy exercise.'},
    {id:'g2',t:'Diamonds',body:'Diamonds attract oils, so a regular soak in mild soapy water keeps them bright. Check claws and settings from time to time — if a stone feels loose, stop wearing the piece and have it checked.'},
    {id:'g3',t:'Emerald & coloured stones',body:'Emeralds are commonly treated with oils and can be fragile. Avoid ultrasonic and steam cleaners and sudden temperature changes; clean with a damp soft cloth only. Keep softer stones away from harder ones when stored.'},
    {id:'g4',t:'Storage & travel',body:'Store each piece separately in a soft pouch or lined box so pieces do not scratch each other. Carry jewellery in hand luggage and keep an itemised list with photographs.'}],
  offers:[
    {id:'o1',code:'WELCOME5',label:'5% off your first order (max ₹10,000)',type:'pct',value:5,cap:10000,min:0,active:true},
    {id:'o2',code:'MAKING10',label:'₹10,000 off orders above ₹5 lakh',type:'flat',value:10000,cap:0,min:500000,active:true},
    {id:'o3',code:'FESTIVE',label:'Festive offer (switched off)',type:'pct',value:3,cap:5000,min:0,active:false}],
  delivery:{def:{days:'4–7 business days',note:'Insured delivery (sample rule)'},rules:[],blocked:['0','9']},
  customers:[
    {id:'u1',name:'Ananya R.',email:'ananya@example.com',phone:'+91 90000 00001',city:'Mumbai',joined:'2026-09-14'},
    {id:'u2',name:'Karan S.',email:'karan@example.com',phone:'+91 90000 00002',city:'Delhi',joined:'2026-10-02'},
    {id:'u3',name:'Meera P.',email:'meera@example.com',phone:'+91 90000 00003',city:'Jaipur',joined:'2026-10-21'},
    {id:'u4',name:'Rohan T.',email:'rohan@example.com',phone:'+91 90000 00004',city:'Bengaluru',joined:'2026-11-05'}],
  orders:[],enquiries:[],appointments:[],media:[],seq:1004};
}
function seedOrders(db){
  const mk=(n,cid,items,status,date,pay)=>{const o={id:'o'+n,no:'TF-'+n,date,cid,items,status,pay,ship:{name:(db.customers.find(c=>c.id===cid)||{}).name,addr:'Sample address',city:(db.customers.find(c=>c.id===cid)||{}).city,pin:'400001',phone:(db.customers.find(c=>c.id===cid)||{}).phone},offer:'',sample:true};
    const t=totals(items,db,'');o.sub=t.sub;o.gst=t.gst;o.disc=t.disc;o.total=t.total;return o};
  db.orders=[mk(1001,'u1',[{pid:'ruby-drop-earrings',q:1}],'delivered','2026-11-02','Bank transfer'),mk(1002,'u2',[{pid:'emerald-cocktail-ring',q:1}],'dispatched','2026-11-15','Pay at boutique'),
    mk(1003,'u3',[{pid:'tanzanite-diamond-pendant',q:1}],'crafting','2026-11-22','UPI after confirmation'),mk(1004,'u4',[{pid:'emerald-collar-necklace',q:1}],'pending','2026-11-27','Pay at boutique')].reverse();
  db.enquiries=[{id:'e1',type:'whatsapp',name:'Visitor',contact:'',msg:'Enquiry about Rare Gemstone Trio',date:'2026-11-25',status:'new',pid:'rare-gemstone-trio'},{id:'e2',type:'contact',name:'Ananya R.',contact:'ananya@example.com',msg:'Can the ring be resized?',date:'2026-11-26',status:'new'}];
  db.appointments=[{id:'a1',name:'Meera P.',phone:'+91 90000 00003',date:'2026-12-04',store:'s1',kind:'Private viewing',status:'requested',pid:'ruby-diamond-necklace-set'}];
}

/* ---------- persistence ---------- */
const KEY='tfdb3',SKEY='tfs3';
let MEM=null;
function loadDB(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v===3)return j}catch(e){}return null}
let DB=loadDB();if(!DB){DB=seedDB();seedOrders(DB)}
function saveDB(){try{localStorage.setItem(KEY,JSON.stringify(DB));return true}catch(e){toast&&toast('Storage is full — remove some uploaded images');return false}}
const S={bag:[],wish:[],user:null,offer:'',recent:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
S.bag=(S.bag||[]).filter(x=>DB.products.some(p=>p.id===x.id));S.wish=(S.wish||[]).filter(id=>DB.products.some(p=>p.id===id));
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};
const uid=p=>p+Math.random().toString(36).slice(2,8);

/* ---------- money & pricing ---------- */
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const lakh=n=>n>=100000?'₹'+(n/100000).toFixed(n%100000?2:0).replace(/\.?0+$/,'')+' lakh':inr(n);
function rateOf(p){if(!p.metal)return 0;if(p.metal==='Platinum')return +DB.rates.Platinum||0;if(p.metal==='Silver')return +DB.rates['925']||0;return +DB.rates[p.purity]||0}
function calc(p){
  if(p.por)return null;
  const rate=rateOf(p),metal=p.net*rate,making=metal*(p.making/100),stone=+p.stone||0,sub=metal+making+stone,gst=sub*(DB.site.gst/100),mrp=p.fixed>0?+p.fixed:sub+gst;
  const sale=mrp*(1-(+p.disc||0)/100);
  return{rate,metal,making,stone,sub,gst,mrp,sale,total:Math.round(sale),disc:+p.disc||0,fixed:p.fixed>0};
}
const priceOf=p=>{const c=calc(p);return c?c.total:null};
function offerAmt(code,sub){const o=DB.offers.find(x=>x.active&&x.code.toLowerCase()===String(code||'').trim().toLowerCase());if(!o)return{ok:false};if(sub<o.min)return{ok:false,min:o.min,o};
  let d=o.type==='pct'?sub*o.value/100:o.value;if(o.cap)d=Math.min(d,o.cap);return{ok:true,amt:Math.round(Math.min(d,sub)),o}}
function totals(items,db,code){db=db||DB;let sub=0,por=0;items.forEach(i=>{const p=db.products.find(x=>x.id===i.pid||x.id===i.id);if(!p)return;const c=calc(p);if(c)sub+=c.total*(i.q||1);else por++});
  const of=code?offerAmt(code,sub):{ok:false};const disc=of.ok?of.amt:0;return{sub,disc,gst:0,total:sub-disc,por,offer:of}}
const pById=id=>DB.products.find(p=>p.id===id);
const catName=id=>(DB.cats.find(c=>c.id===id)||{}).name||id;
const occName=id=>(DB.occasions.find(o=>o.id===id)||{}).name||id;
const colName=id=>(DB.collections.find(c=>c.id===id)||{}).name||'';
const live=()=>DB.products.filter(p=>p.status==='live');
const specLine=p=>p.por?p.stoneNote:[p.purity&&(p.purity+(p.metal?' '+p.metal.replace(' Gold',''):'')),p.net&&p.net+' g'].filter(Boolean).join(' · ');

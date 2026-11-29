/* ================= v3 · data layer ================= */
/* Photography and brand copy: triyakshjewelry.com (Triyaksh's own Shopify store). Images are loaded from its CDN. */
const BASE='https://triyakshjewelry.com/cdn/shop/files/';
const SRC={"R01": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/R01_Emerald_Diamond_Ring.png?v=1792558450&width=1400", "P05": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/P05_Gold_Sculptural_Pendant.png?v=1792558416&width=1400", "P04": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/P04_Gold_Diamond_Pendant.png?v=1792558386&width=1400", "P03": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/P03_Sapphire_Halo_Pendant.png?v=1792558355&width=1400", "P02": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/P02_Ruby_Flower_Diamond_Pendant.png?v=1792558327&width=1400", "P01": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/P01_Emerald_Cascade_Pendant.png?v=1792558213&width=1400", "N05": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/N05_Emerald_Teardrop_Necklace.png?v=1792558181&width=1400", "N04": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/N04_Emerald_Diamond_Necklace.png?v=1792558152&width=1400", "N03": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/N03_Gold_Ginkgo_Necklace.png?v=1792558118&width=1400", "N02": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/N02_Violet_Gemstone_Necklace.png?v=1792558086&width=1400", "N01": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/N01_Ruby_Diamond_Necklace.png?v=1792558042&width=1400", "E05": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/E05_Emerald_Chandelier_Earrings.png?v=1792558019&width=1400", "E04": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/E04_Ruby_Diamond_Drop_Earrings.png?v=1792557980&width=1400", "E03": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/E03_Tanzanite_Stud_Earrings.png?v=1792557942&width=1400", "E02": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/E02_Gold_Diamond_Ribbon_Earrings.png?v=1792557910&width=1400", "E01": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/E01_Emerald_Diamond_Drop_Earrings.png?v=1792557867&width=1400", "B01": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/B01_Emerald_Tennis_Bracelet.png?v=1792557838&width=1400", "R04": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/R04_Gold_Diamond_Eye_Ring.png?v=1792557801&width=1400", "R03": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/R03_Pink_Gemstone_Ring.png?v=1792557728&width=1400", "R02": "https://cdn.shopify.com/s/files/1/0765/1541/0103/files/R02_Violet_Sapphire_Ring.png?v=1792557688&width=1400", "hbr": "https://triyakshjewelry.com/cdn/shop/files/b72636e8-e32c-426a-8542-51e256c2e640.png?v=1792570259&width=1920", "hbrm": "https://triyakshjewelry.com/cdn/shop/files/ab761afd-cd2a-45ad-882f-17834227127a.png?v=1792570259&width=1920", "hrp": "https://triyakshjewelry.com/cdn/shop/files/4e866077-2357-4365-b957-1166c5657111.png?v=1792570647&width=1920", "hrpm": "https://triyakshjewelry.com/cdn/shop/files/d84a0330-49c3-43b5-b90b-c1e3cf055786.png?v=1792570647&width=1920", "hvr": "https://triyakshjewelry.com/cdn/shop/files/9b9088af-b476-4a09-86ee-a39d44063f1d.png?v=1792570293&width=1920", "hvrm": "https://triyakshjewelry.com/cdn/shop/files/cf8ae618-462b-42b0-95ac-6b35431c431b.png?v=1792570293&width=1920", "ler": "https://triyakshjewelry.com/cdn/shop/files/7eaedb4b-1bb8-4d2c-8a0e-fab53da7fa16.png?v=1792570710&width=1920", "art1": "https://triyakshjewelry.com/cdn/shop/files/9bf8e04027b6d521a89bf7a5e3709fbc.jpg?v=1792656999&width=1920", "art2": "https://triyakshjewelry.com/cdn/shop/files/3b98748e84e12f861812ed6745de8450.jpg?v=1792657186&width=1920"};
/* alt text describes only what is visible in each photograph */
const ALT={"R01": "White-metal ring with a rectangular green centre stone and a band of small white stones, on grey satin", "P05": "Small gold pendant holding a pear-shaped grey-blue stone, on cream satin", "P04": "Gold openwork floral pendant with small white stones on a fine gold chain, on golden satin", "P03": "White-metal pendant with a rectangular blue stone framed by small white stones, on cream satin", "P02": "Gold diamond-shaped openwork pendant set with clusters of red stones, on golden satin", "P01": "Gold oval openwork pendant with a cascade of small green stones, on golden satin with dried flowers", "N05": "White-metal necklace with a pear-shaped green stone in a halo of small white stones", "N04": "White-metal chain with a small rectangular green stone pendant, on pale satin", "N03": "Gold necklace with a fan-shaped leaf pendant and a small drop, on golden satin", "N02": "White-metal chain with an oval violet-blue stone in a halo of small white stones", "N01": "Gold necklace with a front row of rectangular red stones and small white stones, on cream satin", "E05": "Pair of gold chandelier earrings set with clusters of green stones, on golden satin", "E04": "Pair of gold fan-shaped earrings set with red stones and small white stones, on golden satin", "E03": "Pair of white-metal stud earrings with square violet-blue stones, on cream satin", "E02": "Pair of round gold stud earrings with curved ribbons of small white stones, on golden satin", "E01": "Pair of gold drop earrings with pear-shaped green stones below small white stones, on golden satin", "B01": "White-metal bracelet of open oval links alternating with small green stones, laid on a dark green velvet box", "R04": "Gold ring with an eye-shaped frame of small white stones around a round centre, on cream satin", "R03": "Slim gold ring with three pink stones in round gold bezels, on golden satin", "R02": "White-metal ring with an oval violet-blue stone in a halo of small white stones and a split band, on lavender satin", "hbr": "White-metal link bracelet with green stones laid across a dark green velvet box", "hbrm": "White-metal link bracelet with green stones on a dark green velvet box, leaves at the top", "hrp": "Gold pendant set with clusters of red stones, on golden satin between dried flowers", "hrpm": "Gold pendant set with clusters of red stones on golden satin", "hvr": "White-metal ring with an oval violet-blue stone and a halo of small white stones on lavender satin, purple flowers to the left", "hvrm": "White-metal ring with an oval violet-blue stone on lavender satin", "ler": "Pair of gold fan-shaped earrings with red stones on golden satin, dried flowers at the edges", "art1": "Hands at a workbench holding a gold piece and a fine tool, with gold jewellery beside them", "art2": "Black-and-white photograph of a craftsman in glasses holding a piece close as he works on it"};
const LOGO='https://triyakshjewelry.com/cdn/shop/files/IMG_3629-Photoroom.png?v=1792660820&width=600';
const rsrc=s=>{s=s||'';if(s.startsWith('media:')){const m=(DB.media||[]).find(x=>x.id===s.slice(6));return m?m.src:''}return s};
const im=(k,fx=50,fy=50,z=1,alt,fit)=>{const o={src:SRC[k],fx,fy,z,alt:alt||ALT[k]};if(fit)o.fit=fit;return o};

const METALS=['Yellow Gold','White Gold','Rose Gold','Platinum','Silver'];
const PURITIES=['24K','22K','18K','14K','925'];
const HALL={'24K':'999','22K':'916','18K':'750','14K':'585','925':'925'};
const GEMS=['Diamond','Emerald','Ruby','Tanzanite','Sapphire','Pearl','Other'];
const GENDERS=['Women','Men','Kids','Unisex'];
const COLOURS=['Yellow','White','Rose','Two-tone','Tri-tone'];
const SIZE_LABELS=['Ring size','Bangle size','Chain length','Bracelet length'];
const STATES=['Andaman & Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra & Nagar Haveli and Daman & Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu & Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const PUR_FR=TFX.PUR_FR;
/* state from a PIN code: postal circles by first three, then first two digits (a suggestion the customer can change) */
const PIN3={'160':'Chandigarh','194':'Ladakh','403':'Goa','605':'Puducherry','737':'Sikkim','744':'Andaman & Nicobar Islands','790':'Arunachal Pradesh','791':'Arunachal Pradesh','792':'Arunachal Pradesh','793':'Meghalaya','794':'Meghalaya','795':'Manipur','796':'Mizoram','797':'Nagaland','798':'Nagaland','799':'Tripura','246':'Uttarakhand','248':'Uttarakhand','249':'Uttarakhand','263':'Uttarakhand','814':'Jharkhand','815':'Jharkhand','816':'Jharkhand','822':'Jharkhand','825':'Jharkhand','826':'Jharkhand','827':'Jharkhand','828':'Jharkhand','829':'Jharkhand','831':'Jharkhand','832':'Jharkhand','833':'Jharkhand','834':'Jharkhand','835':'Jharkhand'};
const PIN2=[[11,11,'Delhi'],[12,13,'Haryana'],[14,16,'Punjab'],[17,17,'Himachal Pradesh'],[18,19,'Jammu & Kashmir'],[20,28,'Uttar Pradesh'],[30,34,'Rajasthan'],[36,39,'Gujarat'],[40,44,'Maharashtra'],[45,48,'Madhya Pradesh'],[49,49,'Chhattisgarh'],[50,50,'Telangana'],[51,53,'Andhra Pradesh'],[56,59,'Karnataka'],[60,64,'Tamil Nadu'],[67,69,'Kerala'],[70,74,'West Bengal'],[75,77,'Odisha'],[78,78,'Assam'],[80,85,'Bihar']];
function pinState(v){v=String(v||'').trim();if(!/^\d{6}$/.test(v))return '';if(PIN3[v.slice(0,3)])return PIN3[v.slice(0,3)];const n=+v.slice(0,2),r=PIN2.find(([a,b])=>n>=a&&n<=b);return r?r[2]:''}
const matchState=t=>STATES.find(x=>x.toLowerCase()===String(t||'').trim().toLowerCase())||'';
const ORDER_FLOW=TFX.ORDER_FLOW;
const ORDER_LBL={pending:'Received',confirmed:'Confirmed',crafting:'Processing',dispatched:'Dispatched',delivered:'Delivered',cancelled:'Cancelled'};

function seedDB(){
  const TBC='To be confirmed';
  return {v:4,
  site:{name:'Triyaksh Fine Jewellery',tagline:'Gold, Diamonds & Gemstones.',whatsapp:'919145921375',phone:'+91 91459 21375',email:'triyaksh.9@gmail.com',address:'2nd Floor, Orneza Complex, Chameli Wala Market, M.I. Road, Jaipur 302001, Rajasthan',hours:'',gst:3,currency:'INR',
    shipNote:'Delivery, insurance and returns terms are to be confirmed by Triyaksh.',imageNote:'Photographs from triyakshjewelry.com.',logo:LOGO,
    social:{instagram:'https://www.instagram.com/triyaksh_9/',pinterest:'',facebook:''}},
  announce:{on:true,text:'Prototype storefront — prices on request; orders here are sample data.',link:'#admin',cta:'Open admin'},
  rates:{'24K':13800,'22K':12600,'18K':10350,'14K':8050,'925':172,Platinum:0,updated:'28 Nov 2026',note:'Indicative market rates — set your own in Admin › Pricing.'},
  nav:[
    {id:'all',label:'All Jewellery',q:'',imgs:[{t:'New arrivals',q:'tag=new',img:im('B01',50,50,1)},{t:'Trending now',q:'tag=trending',img:im('E05',28,50,1.6)}]},
    {id:'earrings',label:'Earrings',q:'cat=earrings',imgs:[{t:'Drops & chandeliers',q:'cat=earrings&occ=wedding',img:im('E01',35,52,1.4)},{t:'Studs',q:'cat=earrings&occ=everyday',img:im('E03',50,52,1)}]},
    {id:'rings',label:'Rings',q:'cat=rings',imgs:[{t:'Emerald rings',q:'cat=rings&gem=Emerald',img:im('R01',55,42,1)},{t:'Halo rings',q:'cat=rings&col=violet',img:im('R02',52,45,1)}]},
    {id:'necklaces',label:'Necklaces',q:'cat=necklaces',imgs:[{t:'Statement necklaces',q:'cat=necklaces&occ=wedding',img:im('N01',50,56,1)},{t:'Pendant necklaces',q:'cat=necklaces&occ=everyday',img:im('N05',50,62,1)}]},
    {id:'pendants',label:'Pendants',q:'cat=pendants',imgs:[{t:'Ruby & gold',q:'cat=pendants&col=ruby',img:im('P02',50,50,1)},{t:'Gold pendants',q:'cat=pendants&col=gold',img:im('P04',52,56,1)}]},
    {id:'bracelets',label:'Bracelets',q:'cat=bracelets',imgs:[{t:'Link bracelets',q:'cat=bracelets',img:im('hbrm',50,60,1)},{t:'Emerald edit',q:'col=emerald',img:im('B01',50,50,1)}]},
    {id:'wedding',label:'Wedding',q:'occ=wedding',imgs:[{t:'Bridal necklaces',q:'occ=wedding&cat=necklaces',img:im('N01',50,56,1)},{t:'Wedding earrings',q:'occ=wedding&cat=earrings',img:im('ler',50,50,1)}]},
    {id:'gifting',label:'Gifting',q:'occ=gifting',imgs:[{t:'Pendants',q:'cat=pendants&occ=gifting',img:im('P05',50,50,1)},{t:'Everyday rings',q:'cat=rings&occ=everyday',img:im('R03',50,52,1)}]}],
  cats:[
    {id:'earrings',name:'Earrings',blurb:'Drops, chandeliers and studs.',img:im('ler',50,50,1),visible:true},
    {id:'necklaces',name:'Necklaces',blurb:'Statement pieces and fine pendant chains.',img:im('N01',50,56,1),visible:true},
    {id:'rings',name:'Rings',blurb:'Solitaires, halos and statement rings.',img:im('R01',55,42,1),visible:true},
    {id:'pendants',name:'Pendants',blurb:'Pendants in gold and coloured stones.',img:im('P05',50,50,1),visible:true},
    {id:'bracelets',name:'Bracelets',blurb:'Grace that goes wherever you go.',img:im('hbrm',50,60,1),visible:true}],
  occasions:[
    {id:'wedding',name:'Wedding & bridal',blurb:'Every celebration deserves to shine.',img:im('N01',50,56,1),visible:true},
    {id:'gifting',name:'Gifting',blurb:'Pieces chosen to be given.',img:im('P04',52,56,1),visible:true},
    {id:'festive',name:'Festive',blurb:'For festivals and family evenings.',img:im('P02',50,50,1),visible:true},
    {id:'everyday',name:'Everyday',blurb:'Lighter pieces for daily wear.',img:im('E03',50,52,1),visible:true},
    {id:'anniversary',name:'Anniversary',blurb:'Marking the years.',img:im('R02',52,45,1),visible:true}],
  bands:[{id:'b1',label:'Under ₹1 lakh',min:0,max:100000},{id:'b2',label:'₹1 – 2.5 lakh',min:100000,max:250000},{id:'b3',label:'₹2.5 – 5 lakh',min:250000,max:500000},{id:'b4',label:'Above ₹5 lakh',min:500000,max:null}],
  collections:[
    {id:'emerald',name:'The Emerald Edit',blurb:'Green stones in gold and white metal — rings, drops, pendants and a link bracelet.',img:im('E01',35,52,1.4),wide:im('hbrm',50,55,1),visible:true},
    {id:'ruby',name:'Ruby Radiance',blurb:'Red stones in warm gold, for weddings and celebrations.',img:im('ler',50,50,1),wide:im('hrp',55,50,1),visible:true},
    {id:'violet',name:'Violet & Blue',blurb:'Violet-blue and blue stones in halo settings.',img:im('R02',52,45,1),wide:im('hvr',50,50,1),visible:true},
    {id:'gold',name:'Timeless Gold',blurb:'Sculptural gold — leaves, ribbons, flowers and pebbles.',img:im('E02',29,50,1.45),wide:im('N03',46,55,1),visible:true}],
  products:[
    {id:"emerald-radiance-solitaire-ring",type:"Solitaire ring",colour:'White',sku:'TF-RG-001',name:"Emerald Radiance Solitaire Ring",sub:"Rectangular green stone on a white-metal band",cat:'rings',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["anniversary", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "new"],sales:20,created:'2026-11-27',
      desc:"A single rectangular green stone held high on a slim white-metal band, with a line of small white stones running along the shoulders.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Rectangular emerald, stone-set band",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-radiance-solitaire-ring',
      imgs:[im('R01',55,42,1),im('R01',55,42,1.9,"Close detail of the stone and setting"),im('R01',50,50,1,undefined,'contain')]},
    {id:"violet-gemstone-halo-ring",type:"Halo ring",colour:'White',sku:'TF-RG-002',name:"Violet Gemstone Halo Ring",sub:"Oval violet-blue stone in a halo, split band",cat:'rings',col:'violet',metal:'',purity:'',gems:["Sapphire", "Diamond"],occ:["wedding", "anniversary"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "bridal"],sales:19,created:'2026-11-20',
      desc:"An oval violet-blue centre stone ringed by a halo of small white stones, carried on a split, stone-set band.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Oval violet-blue stone, halo setting",por:true,sample:false,src:'https://triyakshjewelry.com/products/violet-gemstone-halo-ring',
      imgs:[im('R02',52,45,1),im('R02',52,45,1.9,"Close detail of the stone and setting"),im('R02',50,50,1,undefined,'contain')]},
    {id:"pink-gemstone-trio-ring",type:"Three-stone ring",colour:'Yellow',sku:'TF-RG-003',name:"Pink Gemstone Trio Ring",sub:"Three pink stones in gold bezels",cat:'rings',col:'gold',metal:'',purity:'',gems:["Other"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["new"],sales:18,created:'2026-11-24',
      desc:"Three soft pink stones, each in its own round gold bezel, sit side by side on a slender gold band.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Three pink stones in gold bezels",por:true,sample:false,src:'https://triyakshjewelry.com/products/pink-gemstone-trio-ring',
      imgs:[im('R03',50,52,1),im('R03',50,52,1.9,"Close detail of the stone and setting"),im('R03',50,50,1,undefined,'contain')]},
    {id:"golden-eye-diamond-ring",type:"Statement ring",colour:'Yellow',sku:'TF-RG-004',name:"Golden Eye Diamond Ring",sub:"Eye-shaped gold frame with stone accents",cat:'rings',col:'gold',metal:'',purity:'',gems:["Diamond"],occ:["festive", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:[],sales:17,created:'2026-11-12',
      desc:"A statement ring: an eye-shaped gold frame lined with small white stones around a round centre detail.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Eye-shaped frame, stone accents",por:true,sample:false,src:'https://triyakshjewelry.com/products/golden-eye-diamond-ring',
      imgs:[im('R04',50,50,1),im('R04',50,50,1.9,"Close detail of the stone and setting"),im('R04',50,50,1,undefined,'contain')]},
    {id:"emerald-cascade-pendant-necklace",type:"Pendant necklace",colour:'Yellow',sku:'TF-NK-001',name:"Emerald Cascade Pendant Necklace",sub:"Gold openwork oval with cascading green stones",cat:'necklaces',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["festive", "wedding"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending"],sales:16,created:'2026-11-26',
      desc:"An oval gold openwork pendant with a cascade of small green stones falling through its centre, on a fine gold chain.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Cascading emeralds in gold openwork",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-cascade-pendant-necklace',
      imgs:[im('P01',50,55,1),im('P01',50,55,1.9,"Close detail of the stone and setting"),im('P01',50,50,1,undefined,'contain')]},
    {id:"emerald-teardrop-halo-necklace",type:"Pendant necklace",colour:'White',sku:'TF-NK-002',name:"Emerald Teardrop Halo Necklace",sub:"Pear-shaped green stone in a halo",cat:'necklaces',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["anniversary", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["new"],sales:15,created:'2026-11-25',
      desc:"A pear-shaped green stone framed by a halo of small white stones, hanging from a fine white-metal chain.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Pear-shaped emerald, halo setting",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-teardrop-halo-necklace',
      imgs:[im('N05',50,62,1),im('N05',50,62,1.9,"Close detail of the stone and setting"),im('N05',50,50,1,undefined,'contain')]},
    {id:"emerald-solitaire-pendant-necklace",type:"Solitaire pendant necklace",colour:'White',sku:'TF-NK-003',name:"Emerald Solitaire Pendant Necklace",sub:"Small rectangular green stone on a fine chain",cat:'necklaces',col:'emerald',metal:'',purity:'',gems:["Emerald"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:[],sales:14,created:'2026-11-15',
      desc:"A minimal pendant: one small rectangular green stone on a fine white-metal chain, for every day.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Rectangular emerald solitaire",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-solitaire-pendant-necklace',
      imgs:[im('N04',50,66,1),im('N04',50,66,1.9,"Close detail of the stone and setting"),im('N04',50,50,1,undefined,'contain')]},
    {id:"golden-ginkgo-sculptural-necklace",type:"Pendant necklace",colour:'Yellow',sku:'TF-NK-004',name:"Golden Ginkgo Sculptural Necklace",sub:"Fan-shaped gold leaf with a small drop",cat:'necklaces',col:'gold',metal:'',purity:'',gems:["Diamond"],occ:["everyday", "festive"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["new"],sales:13,created:'2026-11-22',
      desc:"A fan-shaped gold leaf, touched with small sparkling stones, with a slim drop hanging beneath it.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Gold leaf pendant, stone accents",por:true,sample:false,src:'https://triyakshjewelry.com/products/golden-ginkgo-sculptural-necklace',
      imgs:[im('N03',46,55,1),im('N03',46,55,1.9,"Close detail of the stone and setting"),im('N03',50,50,1,undefined,'contain')]},
    {id:"violet-aura-pendant-necklace",type:"Pendant necklace",colour:'White',sku:'TF-NK-005',name:"Violet Aura Pendant Necklace",sub:"Oval violet-blue stone in a floral halo",cat:'necklaces',col:'violet',metal:'',purity:'',gems:["Other", "Diamond"],occ:["anniversary", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:[],sales:12,created:'2026-11-10',
      desc:"An oval violet-blue stone inside a floral halo of small white stones, on a fine white-metal chain.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Oval violet-blue stone, floral halo",por:true,sample:false,src:'https://triyakshjewelry.com/products/violet-aura-pendant-necklace',
      imgs:[im('N02',50,62,1),im('N02',50,62,1.9,"Close detail of the stone and setting"),im('N02',50,50,1,undefined,'contain')]},
    {id:"ruby-radiance-necklace",type:"Statement necklace",colour:'Yellow',sku:'TF-NK-006',name:"Ruby Radiance Necklace",sub:"Rectangular red stones on a gold chain",cat:'necklaces',col:'ruby',metal:'',purity:'',gems:["Ruby", "Diamond"],occ:["wedding", "festive"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "bridal"],sales:11,created:'2026-11-23',
      desc:"Rectangular red stones hang from flowing gold branches along the front of a warm gold chain — a piece for weddings and celebrations.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Rectangular rubies on gold branches",por:true,sample:false,src:'https://triyakshjewelry.com/products/ruby-radiance-necklace',
      imgs:[im('N01',50,56,1),im('N01',50,56,1.9,"Close detail of the stone and setting"),im('N01',50,50,1,undefined,'contain')]},
    {id:"ruby-bloom-geometric-pendant",type:"Pendant",colour:'Yellow',sku:'TF-PD-001',name:"Ruby Bloom Geometric Pendant",sub:"Gold diamond-shaped frame with red stone clusters",cat:'pendants',col:'ruby',metal:'',purity:'',gems:["Ruby", "Diamond"],occ:["festive", "wedding"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "bridal"],sales:10,created:'2026-11-21',
      desc:"An open, diamond-shaped gold frame set with clusters of red stones and small floral details.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Ruby clusters in a geometric frame",por:true,sample:false,src:'https://triyakshjewelry.com/products/ruby-bloom-geometric-pendant',
      imgs:[im('P02',50,50,1),im('P02',50,50,1.9,"Close detail of the stone and setting"),im('P02',50,50,1,undefined,'contain')]},
    {id:"sapphire-blue-halo-pendant",type:"Halo pendant",colour:'White',sku:'TF-PD-002',name:"Sapphire Blue Halo Pendant",sub:"Rectangular blue stone in a halo",cat:'pendants',col:'violet',metal:'',purity:'',gems:["Sapphire", "Diamond"],occ:["anniversary", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:[],sales:9,created:'2026-11-14',
      desc:"A rectangular blue stone framed by a halo of small white stones, in a white-metal setting on a fine chain.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Rectangular blue stone, halo setting",por:true,sample:false,src:'https://triyakshjewelry.com/products/sapphire-blue-halo-pendant',
      imgs:[im('P03',48,70,1),im('P03',48,70,1.9,"Close detail of the stone and setting"),im('P03',50,50,1,undefined,'contain')]},
    {id:"golden-bloom-floral-pendant",type:"Pendant",colour:'Yellow',sku:'TF-PD-003',name:"Golden Bloom Floral Pendant",sub:"Elongated gold openwork flower",cat:'pendants',col:'gold',metal:'',purity:'',gems:["Diamond"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:[],sales:8,created:'2026-11-11',
      desc:"An elongated openwork flower in gold, with small sparkling accents, on a fine gold chain.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Gold openwork flower, stone accents",por:true,sample:false,src:'https://triyakshjewelry.com/products/golden-bloom-floral-pendant',
      imgs:[im('P04',52,56,1),im('P04',52,56,1.9,"Close detail of the stone and setting"),im('P04',50,50,1,undefined,'contain')]},
    {id:"golden-pebble-pendant",type:"Pendant",colour:'Yellow',sku:'TF-PD-004',name:"Golden Pebble Pendant",sub:"Pear-shaped stone in a small gold setting",cat:'pendants',col:'gold',metal:'',purity:'',gems:["Other"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["new"],sales:7,created:'2026-11-19',
      desc:"A small, softly shaped pendant: a pear-shaped stone held in a simple gold setting.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Pear-shaped stone in gold",por:true,sample:false,src:'https://triyakshjewelry.com/products/golden-pebble-pendant',
      imgs:[im('P05',50,50,1),im('P05',50,50,1.9,"Close detail of the stone and setting"),im('P05',50,50,1,undefined,'contain')]},
    {id:"emerald-garden-chandelier-earrings",type:"Chandelier earrings",colour:'Yellow',sku:'TF-ER-001',name:"Emerald Garden Chandelier Earrings",sub:"Gold chandeliers with green stone clusters",cat:'earrings',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["wedding", "festive"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "bridal"],sales:6,created:'2026-11-26',
      desc:"Gold floral chandeliers set with clusters of green stones and teardrop details, made for an occasion.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Emerald clusters in gold chandeliers",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-garden-chandelier-earrings',
      imgs:[im('E05',28,50,1.6),im('E05',50,50,1,undefined,'contain'),im('E05',33,52,1.9,"Close detail of the stone and setting")]},
    {id:"ruby-radiance-statement-earrings",type:"Statement earrings",colour:'Yellow',sku:'TF-ER-002',name:"Ruby Radiance Statement Earrings",sub:"Gold fans set with red stones",cat:'earrings',col:'ruby',metal:'',purity:'',gems:["Ruby", "Diamond"],occ:["wedding", "festive"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["bridal"],sales:5,created:'2026-11-18',
      desc:"A teardrop stud opens into a gold fan of red stones and small white stones.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Ruby fans in gold openwork",por:true,sample:false,src:'https://triyakshjewelry.com/products/ruby-radiance-statement-earrings',
      imgs:[im('E04',33,50,1.7),im('E04',50,50,1,undefined,'contain'),im('E04',37,50,1.9,"Close detail of the stone and setting")]},
    {id:"violet-radiance-stud-earrings",type:"Stud earrings",colour:'White',sku:'TF-ER-003',name:"Violet Radiance Stud Earrings",sub:"Square violet-blue studs",cat:'earrings',col:'violet',metal:'',purity:'',gems:["Tanzanite"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["new"],sales:4,created:'2026-11-17',
      desc:"Cushion-cut violet-blue stones in clean white-metal settings — studs for every day.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Cushion-cut violet-blue studs",por:true,sample:false,src:'https://triyakshjewelry.com/products/violet-radiance-stud-earrings',
      imgs:[im('E03',50,52,1),im('E03',50,52,1.9,"Close detail of the stone and setting"),im('E03',50,50,1,undefined,'contain')]},
    {id:"golden-ribbon-stud-earrings",type:"Stud earrings",colour:'Yellow',sku:'TF-ER-004',name:"Golden Ribbon Stud Earrings",sub:"Round gold studs with ribbons of stones",cat:'earrings',col:'gold',metal:'',purity:'',gems:["Diamond"],occ:["everyday", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending"],sales:3,created:'2026-11-13',
      desc:"Rounded gold studs wrapped in curved ribbons of small white stones.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Gold ribbons with stone rows",por:true,sample:false,src:'https://triyakshjewelry.com/products/golden-ribbon-stud-earrings',
      imgs:[im('E02',29,50,1.45),im('E02',50,50,1,undefined,'contain'),im('E02',30,50,1.9,"Close detail of the stone and setting")]},
    {id:"emerald-elegance-drop-earrings",type:"Drop earrings",colour:'Yellow',sku:'TF-ER-005',name:"Emerald Elegance Drop Earrings",sub:"Gold drops with pear-shaped green stones",cat:'earrings',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["wedding", "anniversary"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "new"],sales:2,created:'2026-11-27',
      desc:"Elongated gold curves lead down to pear-shaped green stones, with small white stones at the top.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Pear-shaped emeralds in gold drops",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-elegance-drop-earrings',
      imgs:[im('E01',35,52,1.4),im('E01',50,50,1,undefined,'contain'),im('E01',36,55,1.9,"Close detail of the stone and setting")]},
    {id:"emerald-infinity-link-bracelet",type:"Link bracelet",colour:'White',sku:'TF-BR-001',name:"Emerald Infinity Link Bracelet",sub:"Open links alternating with green stones",cat:'bracelets',col:'emerald',metal:'',purity:'',gems:["Emerald", "Diamond"],occ:["everyday", "anniversary", "gifting"],
      gross:0,net:0,making:0,stone:0,disc:0,fixed:0,stock:3,status:'live',tags:["trending", "new"],sales:1,created:'2026-11-28',
      desc:"Open, infinity-style links lined with small white stones alternate with green stones all the way round.",
      dims:TBC,care:'',cert:TBC,diamond:{ct:TBC,clarity:TBC,colour:TBC},stoneNote:"Emeralds between open links",por:true,sample:false,src:'https://triyakshjewelry.com/products/emerald-infinity-link-bracelet',
      imgs:[im('B01',50,50,1),im('B01',50,50,1,undefined,'contain'),im('B01',50,50,1.9,"Close detail of the stone and setting")]}],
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
    {id:'b1',eyebrow:'Elegance in every detail',title:'Grace that goes <em>wherever</em> you go.',body:'Delicate details and expressive design come together in bracelets for everyday moments and special occasions alike.',cta:'Explore bracelets',link:'#shop?cat=bracelets',img:im('hbrm',50,55,1),layout:'full',theme:'dark',visible:true},
    {id:'b2',eyebrow:'Made to be remembered',title:'Every celebration deserves to <em>shine.</em>',body:'Necklaces and pendants with distinctive gemstones and refined artistry, from intimate gatherings to grand celebrations.',cta:'Explore necklaces',link:'#shop?cat=necklaces',img:im('hrp',55,50,1),layout:'split',theme:'light',visible:true},
    {id:'b3',eyebrow:'Made for your moments',title:'A little brilliance. A lifetime of <em>memories.</em>',body:'Rings for heartfelt promises and unforgettable celebrations.',cta:'Explore rings',link:'#shop?cat=rings',img:im('hvr',58,50,1),layout:'full',theme:'dark',visible:true}],
  campaigns:[
    {id:'c1',eyebrow:'Collection',title:'The Emerald <em>Edit</em>',body:'Green stones in gold and white metal — a solitaire ring, chandelier drops, a cascade pendant and an infinity-link bracelet.',cta:'Shop the edit',link:'#shop?col=emerald',img:im('hbrm',50,55,1),visible:true},
    {id:'c2',eyebrow:'Collection',title:'Ruby <em>Radiance</em>',body:'Red stones set in warm gold — a necklace, statement earrings and a geometric pendant.',cta:'Shop the edit',link:'#shop?col=ruby',img:im('hrp',55,50,1),visible:true}],
  trust:[
    {id:'t1',t:'Natural diamonds',d:'Natural diamonds, chosen for their fire and brilliance.'},
    {id:'t2',t:'Natural gemstones',d:'Coloured stones hand-selected for their colour and character.'},
    {id:'t3',t:'Mine-to-marvel traceability',d:'A transparent journey from source to finished piece.'},
    {id:'t4',t:'Ask on WhatsApp',d:'Send any piece to Triyaksh on +91 91459 21375 and ask about it directly.'}],
  gallery:[im('ler',50,50,1),im('art1',50,50,1),im('hvrm',50,50,1),im('P02',50,50,1.3),im('N05',50,62,1.2),im('E02',29,50,1.45)].map((i,k)=>({id:'g'+k,img:i,cap:'Gallery '+(k+1)})),
  cms:{
    philosophy:'We believe fine jewellery should feel personal, purposeful and timeless — never confined to an occasion.',
    story:{lede:'Rooted in meaning. Made for today.',
      chapters:[{id:'s1',label:'The name',title:'Rooted in <em>meaning</em>',body:'Inspired by a name that speaks of vision, Triyaksh balances cultural depth with a contemporary point of view.',img:im('art1',50,50,1)},
        {id:'s2',label:'The craft',title:'Where every detail tells a <em>story</em>',body:'Inspired by Indian jewellery traditions and shaped by a contemporary vision, every Triyaksh creation reflects thoughtful design, refined detailing and an appreciation for gold, diamonds and expressive coloured gemstones.',img:im('art2',50,40,1)}],
      open:im('hbrm',50,55,1),quote:'Crafted to feel distinctive today and treasured for generations.',cite:'Triyaksh'},
    craft:{lede:'Four stages from stone to finished piece. The wording below is structural — the atelier supplies the real process.',
      steps:[{t:'Selection',d:'Stones are chosen for colour and character, and matched to the design.',img:im('R01',55,42,2)},
        {t:'Setting',d:'Each stone is set by hand into the metal.',img:im('art1',50,45,1.3)},
        {t:'Finishing',d:'The metal is polished and the piece is inspected.',img:im('art2',50,40,1.2)},
        {t:'Documentation',d:'Metal and stone details are recorded with the piece.',img:im('E05',33,52,1.8)}]}},
  stores:[
    {id:'s1',name:'Triyaksh, Jaipur',city:'Jaipur',addr:'2nd Floor, Orneza Complex, Chameli Wala Market, M.I. Road, Jaipur 302001, Rajasthan',phone:'+91 91459 21375',hours:'Hours to be confirmed — call or WhatsApp before visiting',pin:'302001',placeholder:false}],
  faqs:[
    {id:'f1',grp:'Pricing',q:'How is the price of a piece calculated?',a:'Metal value (net weight × the day’s rate for that purity) + making charges + stone value + GST. Every piece page has a price-breakdown panel that shows each line.'},
    {id:'f2',grp:'Pricing',q:'Why does the price change from day to day?',a:'Gold is priced per gram at the current rate. When the rate is updated in Admin, every gold piece reprices automatically.'},
    {id:'f3',grp:'Pricing',q:'Why do pieces say “price on request”?',a:'Triyaksh quotes each piece individually. Use the WhatsApp enquiry button on the piece page, or call +91 91459 21375. Once a piece’s metal, weight and stones are entered in Admin, its price is calculated and shown.'},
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
  db.orders=[mk(1001,'u1',[{pid:'emerald-radiance-solitaire-ring',q:1,price:145000}],'delivered','2026-11-02','Bank transfer'),mk(1002,'u2',[{pid:'golden-ribbon-stud-earrings',q:1,price:98000}],'dispatched','2026-11-15','Pay at boutique'),
    mk(1003,'u3',[{pid:'sapphire-blue-halo-pendant',q:1,price:120000}],'crafting','2026-11-22','UPI after confirmation'),mk(1004,'u4',[{pid:'ruby-radiance-necklace',q:1,price:640000}],'pending','2026-11-27','Pay at boutique')].reverse();
  db.enquiries=[{id:'e1',type:'whatsapp',name:'Visitor',contact:'',msg:'Enquiry about Emerald Garden Chandelier Earrings',date:'2026-11-25',status:'new',pid:'emerald-garden-chandelier-earrings'},{id:'e2',type:'contact',name:'Ananya R.',contact:'ananya@example.com',msg:'Can the ring be resized?',date:'2026-11-26',status:'new'}];
  db.appointments=[{id:'a1',name:'Meera P.',phone:'+91 90000 00003',date:'2026-12-04',store:'s1',kind:'Private viewing',status:'requested',pid:'ruby-radiance-necklace'}];
}

/* ---------- persistence ---------- */
const KEY='tfdb4',SKEY='tfs3';
let MEM=null;
function loadDB(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v===4)return j}catch(e){}return null}
let DB=loadDB();if(!DB){DB=seedDB();seedOrders(DB)}
function saveDB(){let ok=true;try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){ok=false}if(typeof remoteQueue==='function'&&remoteQueue())return true;if(!ok)toast&&toast('Storage is full — remove some uploaded images');return ok}
/* fill in fields added after a piece was saved */
const PDEF={type:'',gender:'',colour:'',sizeLabel:'',sizes:'',height:'',width:'',gemCount:'',gemWt:'',gemShape:'',bis:false,huid:'',returnDays:'',exchange:false,buyback:false,custom:false,mto:'',barcode:'',cost:'',salePrice:'',saleFrom:'',saleTo:'',verified:false,verifiedOn:'',diaAuto:false,seoTitle:'',seoDesc:''};
function normalizeDB(){DB.products.forEach(p=>{for(const k in PDEF)if(p[k]==null)p[k]=PDEF[k];if(p.diamond){p.diamond.count=p.diamond.count||'';p.diamond.shape=p.diamond.shape||'';p.diamond.setting=p.diamond.setting||''}});
  DB.rates.states=Object.assign({on:false,def:'',adj:{}},DB.rates.states||{});
  DB.rates.live=Object.assign({auto:false,gp:'',sp:'',last:'',spot:null},DB.rates.live||{});['orders','customers','enquiries','appointments','media'].forEach(k=>{if(!Array.isArray(DB[k]))DB[k]=[]});
  /* business settings added with the management upgrade (older saved shops get the defaults) */
  DB.rates.dia=Object.assign({grades:[{id:'vvs-ef',name:'VVS · E–F',rate:95000},{id:'vs-gh',name:'VS · G–H',rate:65000},{id:'si-ij',name:'SI · I–J',rate:38000}]},DB.rates.dia||{});
  if(!Array.isArray(DB.promos))DB.promos=[];if(!Array.isArray(DB.moves))DB.moves=[];
  DB.inventory=Object.assign({low:2},DB.inventory||{});DB.inv=DB.inv||{};
  DB.tax=Object.assign({gstin:'',legal:'',addr:'',state:'Rajasthan',hsn:'7113',pan:''},DB.tax||{});
  DB.shipping=Object.assign({fee:0,freeAbove:0,insured:true,note:'Fully insured, signature on delivery.'},DB.shipping||{});
  DB.payments=Object.assign({boutique:true,transfer:true,cod:false,online:false,upi:'',bank:'',codMax:50000},DB.payments||{});
  DB.notify=Object.assign({email:'',on:{order:true,enquiry:true,lowstock:true},team:[],waAuto:''},DB.notify||{});if(!Array.isArray(DB.notify.team))DB.notify.team=[];
  DB.display=Object.assign({prices:'show',label:'Price on request',breakup:true,strike:true},DB.display||{});
  DB.assistant=Object.assign({on:true,name:'Triyaksh Concierge',greeting:'Welcome to Triyaksh. I can find a piece for you, answer questions about prices, delivery and care, place an order or track one.',chips:['Engagement rings','Gifts under ₹1 lakh','Track my order','Today’s gold rate','Book a boutique visit'],ai:true,wa:true},DB.assistant||{});
  (DB.offers||[]).forEach(o=>{if(o.from==null)o.from='';if(o.to==null)o.to='';if(o.limit==null)o.limit=0})}
normalizeDB();
/* test hook: the e2e suite prices a few pieces through sessionStorage (no effect otherwise) */
try{const t=JSON.parse(sessionStorage.getItem('tf-test-prices')||'null');if(t)DB.products.forEach(p=>{if(t[p.id]){p.por=false;p.fixed=t[p.id]}})}catch(e){}
const S={bag:[],wish:[],user:null,offer:'',recent:[],cmp:[],state:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
S.bag=(S.bag||[]).filter(x=>DB.products.some(p=>p.id===x.id));S.wish=(S.wish||[]).filter(id=>DB.products.some(p=>p.id===id));S.cmp=(S.cmp||[]).filter(id=>DB.products.some(p=>p.id===id));
const save=()=>{try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}};
const uid=p=>p+Math.random().toString(36).slice(2,8);

/* ---------- money & pricing ---------- */
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const lakh=n=>n>=100000?'₹'+(n/100000).toFixed(n%100000?2:0).replace(/\.?0+$/,'')+' lakh':inr(n);
/* India (national) rate, plus the shopper's state difference when state prices are on */
function stateNow(){const R=DB.rates.states;if(!R||!R.on)return '';let st='';try{st=S.state}catch(e){}return (st&&STATES.includes(st))?st:(R.def||'')}
/* the rules themselves live in api/_shared.js (TFX), shared with the server */
function stateAdj(k,st){return TFX.stateAdj(DB,k,st===undefined?stateNow():st)}
const rateKey=TFX.rateKey;
function rateOf(p){return TFX.rateOf(DB,p,stateNow())}
function calc(p){let all=false;try{all=cur==='admin'}catch(e){/* before the router starts */}return TFX.price(DB,p,stateNow(),null,{all})}
/* how prices appear in the shop — Admin › Pricing › Price display */
const porLbl=()=>(DB.display&&DB.display.label)||'Price on request';
const pricesShown=()=>!(DB.display&&DB.display.prices==='hide');
/* a piece is “price on request” in the shop when it is set so, or when the shop hides prices */
const isPor=p=>!!p.por||!pricesShown();
const priceOf=p=>{const c=calc(p);return c?c.total:null};
const couponUse=()=>DB._cpnUsed||{};
function offerAmt(code,sub){return TFX.offer(DB,code,sub,null,couponUse())}
function totals(items,db,code){let st='',used={};try{st=stateNow();used=couponUse()}catch(e){/* while the first catalogue is being built */}return TFX.totals(db||DB,items,code,st,null,{trust:true,used})}
const pById=id=>DB.products.find(p=>p.id===id);
const catName=id=>(DB.cats.find(c=>c.id===id)||{}).name||id;
const occName=id=>(DB.occasions.find(o=>o.id===id)||{}).name||id;
const colName=id=>(DB.collections.find(c=>c.id===id)||{}).name||'';
const live=()=>DB.products.filter(p=>p.status==='live');
const specLine=p=>p.por?p.stoneNote:[p.purity&&(p.purity+(p.metal?' '+p.metal.replace(' Gold',''):'')),p.net&&p.net+' g'].filter(Boolean).join(' · ');

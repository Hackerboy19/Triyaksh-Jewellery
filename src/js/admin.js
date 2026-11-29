/* ================= v3 · admin (CMS, catalogue, orders) ================= */
const aBody=$('#aBody'),aNav=$('#aNav'),aTitle=$('#aTitle'),aTopAct=$('#aTopAct'),adm=$('#adm');
let aView='overview';const AT={},AF={p:{q:'',cat:'',st:''},o:{q:'',st:''},c:{q:''},i:{low:false,q:''}};
const AIC={overview:'<path d="M4 13h6V4H4zM14 20h6v-9h-6zM14 4h6v4h-6zM4 20h6v-4H4z"/>',orders:'<path d="M6 7h12l-1 12H7zM9 7a3 3 0 0 1 6 0"/>',customers:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',enquiries:'<path d="M4 6h16v10H9l-5 4z"/>',products:'<path d="M12 3l8 6-8 12L4 9z"/><path d="M4 9h16"/>',inventory:'<path d="M4 8l8-4 8 4-8 4zM4 8v8l8 4 8-4V8M12 12v8"/>',pricing:'<path d="M5 12l7-8h7v7l-8 8z"/><circle cx="15" cy="8.500" r="1"/>',structure:'<path d="M4 6h16M4 12h16M4 18h10"/>',homepage:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',content:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',media:'<rect x="3.500" y="5" width="17" height="14"/><circle cx="9" cy="10" r="1.500"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>'};
const AN=[['Overview',[['overview','Overview']]],['Sales',[['orders','Orders'],['customers','Customers'],['enquiries','Enquiries & visits']]],['Catalogue',[['products','Pieces'],['inventory','Inventory'],['pricing','Pricing & offers'],['structure','Categories & menu']]],['Website',[['homepage','Homepage'],['content','Content'],['media','Media']]],['System',[['settings','Settings']]]];

/* ---------- small helpers ---------- */
const getP=(o,p)=>String(p).split('.').reduce((a,k)=>a==null?a:a[k],o);
const setP=(o,p,v)=>{const ks=String(p).split('.'),l=ks.pop(),t=ks.reduce((a,k)=>{if(a[k]==null)a[k]={};return a[k]},o);t[l]=v};
const clone=o=>JSON.parse(JSON.stringify(o));
const slug=s=>String(s).toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item';
const uniq=(s,arr)=>{const b=slug(s);let id=b,n=2;while(arr.some(x=>x.id===id))id=b+'-'+n++;return id};
const pillCls=s=>({pending:'warn',cancelled:'bad',delivered:'ok',new:'warn',requested:'warn',live:'ok',draft:'off',archived:'off'}[s]||'');
const blankImg=()=>({src:'',fx:50,fy:50,z:1,alt:''});
const thumb=(i)=>`<div class="thm">${phHtml(i,'')}</div>`;
const custName=id=>(DB.customers.find(c=>c.id===id)||{}).name||'Guest';
const storeName=id=>(DB.stores.find(s=>s.id===id)||{}).name||'—';
const stockCls=p=>p.stock<=0?'out':p.stock<=2?'low':'';
const stockLbl=p=>p.stock<=0?'Out of stock':p.stock<=2?'Low · '+p.stock:'In stock · '+p.stock;
function after(msg){if(!saveDB())return false;counts();msg&&toast(msg);return true}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- images: read, compress, library ---------- */
function readImage(file,cb){if(!file||!/^image\//.test(file.type)){toast('Please choose an image file');return}
  const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const M=1200,s=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.78),file.name.replace(/\.[^.]+$/,''))};im.onerror=()=>toast('That image could not be read');im.src=fr.result};fr.readAsDataURL(file)}
function addMedia(src,name){const m={id:uid('m'),src,name:name||'Image',date:today()};DB.media.unshift(m);if(!saveDB()){DB.media.shift();return null}return m}
const PRESETS=Object.keys(SRC).map(k=>({src:SRC[k],alt:ALT[k],name:k}));
function imgField(path,w){const im=getP(w,path)||blankImg();
  const libBtn=(src,alt,name)=>`<button type="button" data-pick="${path}" data-s="${esc(src)}" data-alt="${esc(alt||'')}" title="${esc(name)}" aria-label="Use ${esc(name)}">${phHtml({src:rsrc(src),fx:50,fy:50,z:1},'')}</button>`;
  const rg=(l,k,min,max,st,val)=>`<div class="rg"><span>${l}</span><input type="range" min="${min}" max="${max}" step="${st}" value="${val}" data-iv="${path}.${k}" aria-label="${l}"><output>${k==='z'?(+val).toFixed(1)+'×':Math.round(val)+'%'}</output></div>`;
  return `<div class="imf" data-ip="${path}"><div class="pv" title="Click to set the focal point">${phHtml(im,'',' data-eager')}</div><div class="ctl">
<div class="src"><button class="btn sb" type="button" data-upb="${path}">Upload</button><button class="btn sb" type="button" data-lib="${path}">Library</button></div>
<div class="pre" hidden>${PRESETS.map(p=>libBtn(p.src,p.alt,'Concept image '+p.name)).join('')}${DB.media.map(m=>libBtn('media:'+m.id,m.name,m.name)).join('')}</div>
<input type="text" data-iv="${path}.src" value="${esc(im.src)}" placeholder="Image URL, or upload" aria-label="Image URL">
<input type="text" data-iv="${path}.alt" value="${esc(im.alt)}" placeholder="Alt text — describe what is visible" aria-label="Alt text">
${rg('Focus X','fx',0,100,1,im.fx??50)}${rg('Focus Y','fy',0,100,1,im.fy??50)}${rg('Zoom','z',1,4,.1,im.z??1)}</div></div>`}
function imgsField(f,w){const arr=getP(w,f.k)||[];
  return `<div class="imlist">${arr.map((im,i)=>`<div><div class="ih"><span class="label" style="margin-right:auto">${i===0?'Primary image':'Image '+(i+1)}</span>${i>0?`<button class="rowbtn" type="button" data-imv="${f.k}|${i}|-1">Up</button>`:''}${i<arr.length-1?`<button class="rowbtn" type="button" data-imv="${f.k}|${i}|1">Down</button>`:''}${arr.length>(f.min||1)?`<button class="rowbtn" type="button" data-imx="${f.k}|${i}" style="color:var(--bad)">Remove</button>`:''}</div>${imgField(f.k+'.'+i,w)}</div>`).join('')}${arr.length<(f.max||8)?`<button class="btn sb" type="button" data-imadd="${f.k}" style="justify-self:start">Add image</button>`:''}</div>`}

/* ---------- field renderer + binding ---------- */
const optList=o=>(typeof o==='function'?o():o).map(x=>Array.isArray(x)?x:[x,x]);
function fld(f,w){const path=f.k,v=getP(w,path),id='ef-'+path.replace(/[^\w]/g,'-'),t=f.t||'text';let c='';
  if(t==='textarea')c=`<textarea id="${id}" data-p="${path}" rows="${f.rows||4}">${esc(v)}</textarea>`;
  else if(t==='number')c=`<input id="${id}" type="number" step="${f.step||'any'}" min="${f.min==null?0:f.min}" inputmode="decimal" data-p="${path}" value="${v==null?'':esc(v)}">`;
  else if(t==='select')c=`<select id="${id}" data-p="${path}">${optList(f.o).map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v==null?'':v)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  else if(t==='multi')c=`<div class="mchips" role="group" aria-label="${esc(f.l)}">${optList(f.o).map(([a,b])=>`<label><input type="checkbox" data-m="${path}" value="${esc(a)}"${(v||[]).includes(a)?' checked':''}><span>${esc(b)}</span></label>`).join('')}</div>`;
  else if(t==='toggle')c=`<div class="mchips"><label><input type="checkbox" id="${id}" data-p="${path}"${v?' checked':''}><span>${esc(f.on||'Yes')}</span></label></div>`;
  else if(t==='image')c=imgField(path,w);else if(t==='images')c=imgsField(f,w);
  else c=`<input id="${id}" type="${f.type||'text'}" data-p="${path}" value="${esc(v)}"${f.ph?` placeholder="${esc(f.ph)}"`:''}${f.mode?` inputmode="${f.mode}"`:''}>`;
  const lab=['multi','image','images'].includes(t);
  return `<div class="f${f.full?' full':''}"><${lab?'span class="lab"':`label for="${id}"`}>${esc(f.l)}${f.req?' *':''}</${lab?'span':'label'}>${c}${f.hint?`<p class="hint">${f.hint}</p>`:''}</div>`}
let fileT=null;
function bindFields(root,w,h){h=h||{};
  const pv=p=>{const box=$(`.imf[data-ip="${p}"] .pv`,root);if(!box)return;box.innerHTML=phHtml(getP(w,p)||{},'',' data-eager');initSlots(box)};
  const touch=p=>{h.onChange&&h.onChange(w,root,p);if(h.redraw&&h.redrawOn&&h.redrawOn.includes(p))h.redraw()};
  const onIn=e=>{const t=e.target;
    if(t.matches('[data-file]')){const f=t.files[0];t.value='';if(!f||!fileT)return;const p=fileT;readImage(f,(src,name)=>{const m=addMedia(src,name);if(!m)return;const im=getP(w,p)||blankImg();im.src='media:'+m.id;if(!im.alt)im.alt='';setP(w,p,im);const inp=$(`[data-iv="${p}.src"]`,root);if(inp)inp.value=im.src;pv(p);toast('Image added to the media library')});return}
    if(t.dataset.p!==undefined){if(e.type==='input'&&(t.type==='checkbox'||t.tagName==='SELECT'))return;const p=t.dataset.p;setP(w,p,t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?'':+t.value):t.value);touch(p);return}
    if(t.dataset.m!==undefined){if(e.type==='input')return;const p=t.dataset.m;setP(w,p,$$(`[data-m="${p}"]:checked`,root).map(x=>x.value));touch(p);return}
    if(t.dataset.iv!==undefined){const p=t.dataset.iv,i=p.lastIndexOf('.'),base=p.slice(0,i),k=p.slice(i+1),im=getP(w,base)||(setP(w,base,blankImg()),getP(w,base));
      if(['fx','fy','z'].includes(k)){const v=+t.value;im[k]=v;const o=t.parentElement.querySelector('output');if(o)o.textContent=k==='z'?v.toFixed(1)+'×':Math.round(v)+'%';const ph=$(`.imf[data-ip="${base}"] .pv .ph`,root);if(ph)ph.style.setProperty('--'+k,k==='z'?v:v+'%')}
      else{im[k]=t.value;if(k==='src'&&e.type==='change')pv(base)}touch(p)}};
  root.oninput=onIn;root.onchange=onIn;
  root.onclick=e=>{const b=e.target.closest('button');
    if(!b){const v=e.target.closest('.pv');if(v){const ip=v.closest('.imf').dataset.ip,r=v.getBoundingClientRect(),im=getP(w,ip);if(im){im.fx=Math.round((e.clientX-r.left)/r.width*100);im.fy=Math.round((e.clientY-r.top)/r.height*100);['fx','fy'].forEach(k=>{const s=$(`[data-iv="${ip}.${k}"]`,root);s.value=im[k];s.dispatchEvent(new Event('input',{bubbles:true}))})}}return}
    const d=b.dataset;
    if(d.upb){fileT=d.upb;$('[data-file]',root).click();return}
    if(d.lib){const pre=$(`.imf[data-ip="${d.lib}"] .pre`,root);pre.hidden=!pre.hidden;initSlots(pre);return}
    if(d.pick){const im=getP(w,d.pick)||blankImg();im.src=d.s;if(!im.alt&&d.alt)im.alt=d.alt;setP(w,d.pick,im);const s=$(`[data-iv="${d.pick}.src"]`,root),a=$(`[data-iv="${d.pick}.alt"]`,root);s.value=im.src;a.value=im.alt;pv(d.pick);h.onChange&&h.onChange(w,root,d.pick+'.src');return}
    if(d.imv){const [k,i,dir]=d.imv.split('|'),a=getP(w,k),j=+i+ +dir;[a[+i],a[j]]=[a[j],a[+i]];h.redraw&&h.redraw();return}
    if(d.imx){const [k,i]=d.imx.split('|');getP(w,k).splice(+i,1);h.redraw&&h.redraw();return}
    if(d.imadd){getP(w,d.imadd).push(blankImg());h.redraw&&h.redraw();return}
    if(d.save!==undefined){h.save&&h.save(w);return}
    h.click&&h.click(e,w,h.redraw)}}

/* ---------- drawer form engine ---------- */
let edPvc=null;
function edReset(title){const body=$('#edBody'),foot=$('#edFoot');body.oninput=body.onchange=body.onclick=null;$('#edT').textContent=title;if(edPvc&&edPvc.ro)edPvc.ro.disconnect();edPvc=null;$('#edPv').innerHTML='';$('#eDrawer').classList.remove('pv-on');return[body,foot]}
function edPreview(render){$('#eDrawer').classList.add('pv-on');edPvc=pvMount($('#edPv'),render);return edPvc}
function openForm(o){const w=clone(o.data),[body,foot]=edReset(o.title);let pvc=null;
  const onCh=(w2,root,p)=>{o.onChange&&o.onChange(w2,root,p);pvc&&pvc.update()};
  const draw=()=>{const sc=body.scrollTop;body.innerHTML=o.groups(w).map(g=>`<section class="fgrp"><h3>${g.h}</h3>${g.html?(typeof g.html==='function'?g.html(w):g.html):`<div class="ef">${g.f.map(f=>fld(f,w)).join('')}</div>`}</section>`).join('')+'<input type="file" accept="image/*" hidden data-file>';initSlots(body);onCh(w,body);body.scrollTop=sc};
  draw();if(o.preview)pvc=edPreview(()=>o.preview(w));
  const save=()=>{let ok=true,first=null;
    o.groups(w).forEach(g=>(g.f||[]).forEach(f=>{if(!f.req)return;const v=getP(w,f.k),inp=$(`[data-p="${f.k}"]`,body);if(!inp)return;const bad=v==null||String(v).trim()==='';fieldErr(inp,bad?'Required.':'');if(bad){ok=false;first=first||inp}}));
    if(!ok){first&&first.focus();toast('Please fill in the required fields');return}
    const v=o.validate&&o.validate(w);if(v){const inp=v.k&&$(`[data-p="${v.k}"]`,body);inp&&(fieldErr(inp,v.msg),inp.focus());toast(v.msg);return}
    if(o.onSave(w)===false)return;closeOv($('#eDrawer'))};
  bindFields(body,w,{redraw:draw,redrawOn:o.redrawOn,onChange:onCh,click:(e,w2,r)=>{o.click&&o.click(e,w2,r);pvc&&pvc.update()},save});
  foot.innerHTML=`<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn solid" type="button" id="edSave">${o.saveLabel||'Save'}</button><button class="btn" type="button" data-close>Cancel</button></div>${o.onDelete?'<button class="btn dng sb" type="button" id="edDel">Delete</button>':'<span></span>'}`;
  $('#edSave').onclick=save;if(o.onDelete)$('#edDel').onclick=()=>o.onDelete(w);
  openOv($('#eDrawer'))}
function inlineForm(pane,fields,data,save,label,extra,preview){const w=clone(data);let pvc=null,form=pane;
  if(preview){pane.innerHTML='<div class="lpv-split"><div class="lpv-form"></div><div class="lpv-side"></div></div>';form=$('.lpv-form',pane)}
  const draw=()=>{const ex=extra?extra(w):'',top=extra&&extra.top;form.innerHTML=`${top?ex:''}<div class="ef" style="max-width:860px">${fields(w).map(f=>fld(f,w)).join('')}</div>${top?'':ex}<input type="file" accept="image/*" hidden data-file><div class="sticky-save"><button class="btn solid" type="button" data-save>${label||'Save changes'}</button></div>`;initSlots(form);pvc&&pvc.update()};
  draw();if(preview)pvc=pvMount($('.lpv-side',pane),()=>preview(w));
  bindFields(form,w,{redraw:draw,save:()=>save(w),onChange:()=>pvc&&pvc.update(),click:extra&&extra.click});return w}

/* ---------- generic CRUD lists ---------- */
const CF={};let crudRedraw=()=>{};
const GUARD=(arr,fn,msg)=>o=>{const n=arr().filter(p=>fn(p,o)).length;return n?`${n} piece${n>1?'s use':' uses'} this ${msg}. Move ${n>1?'them':'it'} first.`:''};
const shopQ='Used in links as e.g. <code>cat=rings&amp;gem=Emerald</code>';
CF.banners={label:'banner',arr:()=>DB.banners,move:1,vis:'visible',img:o=>o.img,title:o=>esc(plain(o.title)),sub:o=>esc(o.eyebrow+' · '+o.layout+' · '+o.theme),
  blank:()=>({eyebrow:'',title:'New <em>banner</em>',body:'',cta:'Shop now',link:'#shop',img:blankImg(),layout:'full',theme:'dark',visible:true}),
  fields:()=>[{k:'eyebrow',l:'Eyebrow'},{k:'title',l:'Headline',req:1,full:1,hint:'Wrap a word in &lt;em&gt;…&lt;/em&gt; to set it in italics.'},{k:'body',l:'Supporting text',t:'textarea',full:1,rows:3},{k:'cta',l:'Button label'},{k:'link',l:'Button link',hint:'e.g. <code>#shop?cat=rings</code> or <code>#collections</code>'},{k:'layout',l:'Layout',t:'select',o:[['full','Full-bleed image'],['split','Image beside text']]},{k:'theme',l:'Text colour',t:'select',o:[['dark','Light text (dark image)'],['light','Dark text (light image)']]},{k:'visible',l:'Visible',t:'toggle',on:'Show on the homepage'},{k:'img',l:'Image',t:'image',full:1}]};
CF.campaigns={label:'campaign',arr:()=>DB.campaigns,vis:'visible',img:o=>o.img,title:o=>esc(plain(o.title)),sub:o=>esc(o.eyebrow+' → '+o.link),
  blank:()=>({eyebrow:'Campaign',title:'New <em>campaign</em>',body:'',cta:'Shop the edit',link:'#shop',img:blankImg(),visible:true}),guard:o=>DB.home.some(s=>s.ref===o.id)?'This campaign is used by a homepage section. Choose another campaign in that section first.':'',
  fields:()=>CF.banners.fields().filter(f=>!['layout','theme'].includes(f.k))};
CF.trust={label:'trust point',arr:()=>DB.trust,move:1,title:o=>esc(o.t),sub:o=>esc(o.d),blank:()=>({t:'',d:''}),fields:()=>[{k:'t',l:'Heading',req:1,full:1},{k:'d',l:'Text',t:'textarea',full:1,rows:3}]};
CF.gallery={label:'gallery image',arr:()=>DB.gallery,move:1,img:o=>o.img,title:o=>esc(o.cap||'Gallery image'),sub:o=>'',blank:()=>({img:blankImg(),cap:''}),fields:()=>[{k:'cap',l:'Caption',full:1},{k:'img',l:'Image',t:'image',full:1}]};
CF.cats={label:'category',arr:()=>DB.cats,move:1,vis:'visible',img:o=>o.img,title:o=>esc(o.name),sub:o=>esc(o.blurb)+' · '+DB.products.filter(p=>p.cat===o.id).length+' pieces',blank:()=>({name:'',blurb:'',img:blankImg(),visible:true}),
  guard:GUARD(()=>DB.products,(p,o)=>p.cat===o.id,'category'),fields:()=>[{k:'name',l:'Name',req:1},{k:'visible',l:'Visible',t:'toggle',on:'Show in menus and on the homepage'},{k:'blurb',l:'Short description',full:1},{k:'img',l:'Image',t:'image',full:1}]};
CF.occasions={label:'occasion',arr:()=>DB.occasions,move:1,vis:'visible',img:o=>o.img,title:o=>esc(o.name),sub:o=>esc(o.blurb)+' · '+DB.products.filter(p=>(p.occ||[]).includes(o.id)).length+' pieces',blank:()=>({name:'',blurb:'',img:blankImg(),visible:true}),
  guard:GUARD(()=>DB.products,(p,o)=>(p.occ||[]).includes(o.id),'occasion'),fields:()=>CF.cats.fields()};
CF.collections={label:'collection',arr:()=>DB.collections,move:1,vis:'visible',img:o=>o.img,title:o=>esc(o.name),sub:o=>esc(o.blurb)+' · '+DB.products.filter(p=>p.col===o.id).length+' pieces',blank:()=>({name:'',blurb:'',img:blankImg(),wide:blankImg(),visible:true}),
  guard:GUARD(()=>DB.products,(p,o)=>p.col===o.id,'collection'),fields:()=>[{k:'name',l:'Name',req:1},{k:'visible',l:'Visible',t:'toggle',on:'Show on the site'},{k:'blurb',l:'Short description',full:1},{k:'img',l:'Card image (portrait)',t:'image',full:1},{k:'wide',l:'Wide banner image',t:'image',full:1}]};
CF.bands={label:'price band',arr:()=>DB.bands,move:1,title:o=>esc(o.label),sub:o=>inr(o.min||0)+(o.max?' – '+inr(o.max):' and above'),blank:()=>({label:'',min:0,max:null}),
  fields:()=>[{k:'label',l:'Label',req:1,full:1,hint:'Shown in filters and menus, e.g. “Under ₹1 lakh”.'},{k:'min',l:'From (₹)',t:'number'},{k:'max',l:'Up to (₹)',t:'number',hint:'Leave empty for no upper limit.'}],
  prep:w=>{w.min=+w.min||0;w.max=w.max===''||w.max==null?null:+w.max}};
CF.nav={label:'menu item',arr:()=>DB.nav,move:1,img:o=>(o.imgs[0]||{}).img,title:o=>esc(o.label),sub:o=>esc(o.q?'#shop?'+o.q:'#shop'),blank:()=>({label:'',q:'',imgs:[{t:'',q:'',img:blankImg()},{t:'',q:'',img:blankImg()}]}),
  fields:()=>[{k:'label',l:'Menu label',req:1},{k:'q',l:'Shop filter',hint:shopQ+'. Leave empty for everything.'},...[0,1].flatMap(i=>[{k:`imgs.${i}.t`,l:`Tile ${i+1} title`},{k:`imgs.${i}.q`,l:`Tile ${i+1} filter`,hint:shopQ},{k:`imgs.${i}.img`,l:`Tile ${i+1} image`,t:'image',full:1}])]};
CF.stores={label:'boutique',arr:()=>DB.stores,move:1,title:o=>esc(o.name),sub:o=>esc(o.city+' · '+o.addr)+(o.placeholder?' · placeholder':''),blank:()=>({name:'',city:'',addr:'',pin:'',phone:'',hours:'',placeholder:false}),
  fields:()=>[{k:'name',l:'Name',req:1},{k:'city',l:'City',req:1},{k:'addr',l:'Address',full:1},{k:'pin',l:'PIN code',mode:'numeric'},{k:'phone',l:'Phone',type:'tel'},{k:'hours',l:'Opening hours',full:1},{k:'placeholder',l:'Placeholder',t:'toggle',on:'Details not final — show a placeholder note on the Stores page'}]};
CF.faqs={label:'question',arr:()=>DB.faqs,move:1,title:o=>esc(o.q),sub:o=>esc(o.grp),blank:()=>({grp:'Pricing',q:'',a:''}),fields:()=>[{k:'grp',l:'Group',req:1,hint:'Pricing, Orders, Shipping, Returns, Care — or a new group name.'},{k:'q',l:'Question',req:1,full:1},{k:'a',l:'Answer',t:'textarea',req:1,full:1}]};
CF.guides={label:'care guide',arr:()=>DB.guides,move:1,title:o=>esc(o.t),sub:o=>esc(o.body.slice(0,90))+'…',blank:()=>({t:'',body:''}),fields:()=>[{k:'t',l:'Title',req:1,full:1},{k:'body',l:'Guide',t:'textarea',rows:7,full:1}]};
CF.offers={label:'offer',arr:()=>DB.offers,vis:'active',visL:'Active',title:o=>esc(o.code),sub:o=>esc(o.label),blank:()=>({code:'',label:'',type:'pct',value:5,cap:0,min:0,active:true}),
  fields:()=>[{k:'code',l:'Code',req:1,hint:'Customers type this at checkout. Not case-sensitive.'},{k:'active',l:'Active',t:'toggle',on:'Can be used now'},{k:'label',l:'Description',req:1,full:1},{k:'type',l:'Type',t:'select',o:[['pct','Percentage off'],['flat','Fixed ₹ off']]},{k:'value',l:'Value (% or ₹)',t:'number'},{k:'cap',l:'Maximum discount (₹)',t:'number',hint:'0 = no maximum.'},{k:'min',l:'Minimum order (₹)',t:'number'}],
  prep:w=>{w.code=String(w.code).trim().toUpperCase();['value','cap','min'].forEach(k=>w[k]=+w[k]||0)},
  validate:(w,isNew)=>{const c=String(w.code).trim().toUpperCase();if(DB.offers.some(o=>o.code===c&&o.id!==w.id))return{k:'code',msg:'That code already exists.'};if(!(+w.value>0))return{k:'value',msg:'Enter a value above zero.'};if(w.type==='pct'&&+w.value>100)return{k:'value',msg:'A percentage cannot exceed 100.'}},idFrom:w=>w.code};
function crudHtml(k){const c=CF[k],arr=c.arr();
  return `<div class="a-tools"><button class="btn solid sb" type="button" data-add="${k}">Add ${c.label}</button></div>`+(arr.length?arr.map((o,i)=>`<div class="sec-row">${c.move?`<div class="mv"><button type="button" data-mvc="${k}|${i}|-1" aria-label="Move up"${i?'':' disabled'}>▲</button><button type="button" data-mvc="${k}|${i}|1" aria-label="Move down"${i<arr.length-1?'':' disabled'}>▼</button></div>`:'<span></span>'}<div class="nm" style="display:flex;gap:14px;align-items:center;min-width:0">${c.img&&c.img(o)?thumb(c.img(o)):''}<div style="min-width:0"><b>${c.title(o)}</b><small>${c.sub(o)}</small></div></div><div class="acts">${c.vis?`<label class="mchips"><input type="checkbox" data-visc="${k}|${i}"${o[c.vis]?' checked':''}><span>${c.visL||'Shown'}</span></label>`:''}<button class="rowbtn" type="button" data-editc="${k}|${i}">Edit</button><button class="rowbtn" type="button" data-delc="${k}|${i}" style="color:var(--bad)">Delete</button></div></div>`).join(''):'<p class="muted">Nothing here yet.</p>')}
function openCrud(k,i){const c=CF[k],arr=c.arr(),isNew=i==null,data=isNew?c.blank():arr[i];
  openForm({title:(isNew?'Add ':'Edit ')+c.label,data,groups:()=>[{h:c.label[0].toUpperCase()+c.label.slice(1),f:c.fields()}],preview:PVS[k]&&(w=>PVS[k](w,i,isNew)),
    validate:w=>c.validate&&c.validate(w,isNew),
    onSave:w=>{c.prep&&c.prep(w);if(isNew){w.id=uniq(c.idFrom?c.idFrom(w):(w.name||w.label||w.code||w.t||w.q||w.cap||k),arr);arr.push(w)}else arr[i]=w;if(!after(c.label[0].toUpperCase()+c.label.slice(1)+' saved'))return false;crudRedraw()},
    onDelete:isNew?null:()=>delCrud(k,i)})}
function delCrud(k,i){const c=CF[k],o=c.arr()[i],g=c.guard&&c.guard(o);if(g){toast(g);return}
  confirmBox('Delete this '+c.label+'?','This removes it from the site. It cannot be undone.','Delete',()=>{c.arr().splice(i,1);closeOv($('#eDrawer'));after(c.label[0].toUpperCase()+c.label.slice(1)+' deleted');crudRedraw()},true)}
function crudEv(e){const b=e.target.closest('[data-add],[data-mvc],[data-editc],[data-delc],[data-visc]');if(!b)return false;const d=b.dataset;
  if(d.add){openCrud(d.add);return true}
  if(d.editc){const[k,i]=d.editc.split('|');openCrud(k,+i);return true}
  if(d.delc){const[k,i]=d.delc.split('|');delCrud(k,+i);return true}
  if(d.mvc){const[k,i,dir]=d.mvc.split('|'),a=CF[k].arr(),j=+i+ +dir;if(j<0||j>=a.length)return true;[a[+i],a[j]]=[a[j],a[+i]];after();crudRedraw();return true}
  if(d.visc){const[k,i]=d.visc.split('|');CF[k].arr()[+i][CF[k].vis]=b.checked;after('Saved');return true}return false}

/* ---------- views ---------- */
const views={};
const tabsHtml=(list,cur)=>`<div class="tabs2" role="tablist">${list.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${k===cur}">${l}</button>`).join('')}</div>`;
const orderRow=(o,i)=>`<tr data-order="${o.id}" tabindex="0" style="--i:${i}"><td><b>${esc(o.no)}</b>${o.sample?' <span class="pill off">sample</span>':''}</td><td>${dfmt(o.date)}</td><td>${esc(custName(o.cid))}</td><td>${inr(o.total)}</td><td><span class="pill ${pillCls(o.status)}">${ORDER_LBL[o.status]}</span></td></tr>`;

/* overview */
/* ---------- overview charts (built from the orders in this browser) ---------- */
const inrShort=v=>v>=1e7?'₹'+(v/1e7).toFixed(1)+' Cr':v>=1e5?'₹'+(v/1e5).toFixed(1)+' L':v>=1e3?'₹'+Math.round(v/1e3)+'K':'₹'+Math.round(v);
const dayMs=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));
const dayLbl=ms=>new Date(ms).toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'});
function chartsHtml(){
  const live=DB.orders.filter(o=>o.status!=='cancelled'),N=8,DAY=864e5,t0=dayMs(today());
  const start=t0-((new Date(t0).getUTCDay()+6)%7)*DAY-(N-1)*7*DAY;
  const wk=[...Array(N)].map((_,i)=>({ms:start+i*7*DAY,v:0,n:0}));
  live.forEach(o=>{const i=Math.floor((dayMs(o.date)-start)/(7*DAY));if(i>=0&&i<N){wk[i].v+=o.total;wk[i].n++}});
  const wmax=Math.max(...wk.map(w=>w.v),1),wsum=wk.reduce((a,w)=>a+w.n,0);
  const weekly=wsum?`<div class="wk" role="img" aria-label="Order value for each of the last 8 weeks">${wk.map((w,i)=>`<div class="c" style="--i:${i}" title="Week of ${dayLbl(w.ms)}: ${inr(w.v)} from ${w.n} order${w.n===1?'':'s'}"><span class="v">${w.v?inrShort(w.v):''}</span><i style="height:${Math.max(2,Math.round(w.v/wmax*120))}px"></i><b>${dayLbl(w.ms)}</b></div>`).join('')}</div>
<table class="sr"><caption>Order value by week</caption><thead><tr><th>Week starting</th><th>Orders</th><th>Value</th></tr></thead><tbody>${wk.map(w=>`<tr><td>${dayLbl(w.ms)}</td><td>${w.n}</td><td>${inr(w.v)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">No orders in the last 8 weeks.</p>';
  const st=[...ORDER_FLOW,'cancelled'].map(s=>({s,n:DB.orders.filter(o=>o.status===s).length})).filter(x=>x.n||x.s!=='cancelled'),smax=Math.max(...st.map(x=>x.n),1);
  const status=`<div class="ahb">${st.map((x,i)=>`<div class="ar"><span>${ORDER_LBL[x.s]}</span><span class="at"><i style="width:${x.n/smax*100}%;animation-delay:${i*70}ms"></i></span><span class="an">${x.n}</span></div>`).join('')}</div>`;
  const cat={};live.forEach(o=>o.items.forEach(i=>{const p=pById(i.pid);if(!p)return;cat[p.cat]=(cat[p.cat]||0)+(i.price||priceOf(p)||0)*i.q}));
  const cl=Object.entries(cat).sort((a,b)=>b[1]-a[1]).slice(0,6),cmax=Math.max(...cl.map(x=>x[1]),1);
  const bycat=cl.length?`<div class="ahb">${cl.map(([id,v],i)=>`<div class="ar" title="${esc(catName(id))}: ${inr(v)}"><span>${esc(catName(id))}</span><span class="at"><i style="width:${v/cmax*100}%;animation-delay:${i*70}ms"></i></span><span class="an">${inrShort(v)}</span></div>`).join('')}</div>`:'<p class="empty">No sales to show yet.</p>';
  return `<div class="a-charts"><section class="a-card"><h2 class="a-h">Order value by week</h2><p class="sub">Last 8 weeks, cancelled orders left out</p>${weekly}</section><section class="a-card"><h2 class="a-h">Orders by status</h2><p class="sub">${DB.orders.length} in total</p>${status}</section><section class="a-card"><h2 class="a-h">Sales by category</h2><p class="sub">Order value, top ${cl.length||0}</p>${bycat}</section></div>`}
/* ---------- CSV exports + packing slip ---------- */
const csvCell=v=>{let s=v==null?'':String(v);if(/^[=+\-@]/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const toCsv=rows=>'﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
function exportCsv(kind){
  let rows,name;
  if(kind==='p'){name='pieces';rows=[['SKU','Name','Category','Collection','Status','Metal','Purity','Gross weight (g)','Net weight (g)','Making (%)','Stone value (INR)','Discount (%)','Fixed price (INR)','Shop price incl. GST (INR)','Stock','Gemstones','Occasions','Type','Gender','Metal colour','Sizes','BIS hallmark','HUID','Return days','Lifetime exchange','Sample']].concat(DB.products.map(p=>[p.sku,p.name,catName(p.cat),colName(p.col),p.status,p.metal,p.purity,p.gross,p.net,p.making,p.stone,p.disc,p.fixed,p.por?'On request':Math.round(priceOf(p)),p.stock,(p.gems||[]).join('; '),(p.occ||[]).map(occName).join('; '),p.type,p.gender,p.colour,p.sizes,p.bis?'yes':'',p.huid,p.returnDays,p.exchange?'yes':'',p.sample?'yes':'']))}
  else if(kind==='o'){name='orders';rows=[['Order','Date','Status','Customer','Email','Phone','Items','Subtotal (INR)','Discount (INR)','Offer','Total (INR)','Payment','City','State','PIN','Gift','Gift message','Sample','Internal note']].concat(DB.orders.map(o=>{const c=DB.customers.find(x=>x.id===o.cid)||{},s=o.ship||{};return [o.no,o.date,ORDER_LBL[o.status],c.name||s.name,c.email||s.email,c.phone||s.phone,o.items.map(i=>(pById(i.pid)||{name:'Removed piece'}).name+(i.sz?' (size '+i.sz+')':'')+' x'+i.q).join('; '),Math.round(o.sub),Math.round(o.disc||0),o.offer,Math.round(o.total),o.pay,s.city,s.state,s.pin,o.gift?'yes':'',o.gift?o.gift.msg:'',o.sample?'yes':'',o.note]}))}
  else{name='customers';rows=[['Name','Email','Phone','City','Joined','Orders','Spent (INR)']].concat(DB.customers.map(c=>{const O=DB.orders.filter(o=>o.cid===c.id&&o.status!=='cancelled');return [c.name,c.email,c.phone,c.city,c.joined,O.length,Math.round(O.reduce((a,o)=>a+o.total,0))]}))}
  dl('triyaksh-'+name+'-'+today()+'.csv',toCsv(rows),'text/csv;charset=utf-8');toast(rows.length-1+' row'+(rows.length===2?'':'s')+' exported')}
const priceStateLine=o=>o.priceState?`Priced at the ${esc(o.priceState)} rate`:'';
function printSlip(o){
  const c=DB.customers.find(x=>x.id===o.cid)||{},s=o.ship||{},gift=!!o.gift;
  const rows=o.items.map(i=>{const p=pById(i.pid);return `<tr><td>${esc(p?p.name:'Removed piece')}<br><small>${esc(p?p.sku:'')}${i.sz?' · '+esc((p&&p.sizeLabel)||'Size')+' '+esc(i.sz):''}</small></td><td class="q">${i.q}</td>${gift?'':`<td class="r">${inr((i.price||(p?priceOf(p):0)||0)*i.q)}</td>`}</tr>`}).join('');
  $('#printArea').innerHTML=`<div class="slip"><header><div class="sl-mark">TRIYAKSH<small>FINE JEWELLERY</small></div><div class="sl-t"><b>Packing slip</b><br>Order ${esc(o.no)}<br>${dfmt(o.date)}</div></header>
<section class="sl-two"><div><h4>Deliver to</h4><p>${esc(s.name||c.name||'')}<br>${esc(s.addr||'')}<br>${esc([s.city,s.state].filter(Boolean).join(', '))} ${esc(s.pin||'')}<br>${esc(s.phone||c.phone||'')}</p></div><div><h4>Payment</h4><p>${esc(o.pay||'')}</p>${o.sample?'<p><b>Sample order</b></p>':''}</div></section>
<table><thead><tr><th>Piece</th><th class="q">Qty</th>${gift?'':'<th class="r">Amount</th>'}</tr></thead><tbody>${rows}</tbody></table>
${gift?'':`<p class="sl-tot">Total ${inr(o.total)}${o.disc?` · offer ${esc(o.offer)} −${inr(o.disc)}`:''}</p>`}
${gift?`<section class="sl-gift"><h4>Gift note</h4><p>${(o.gift&&o.gift.msg)?esc(o.gift.msg):'<i>No message</i>'}</p></section>`:''}
<footer>Packing slip only, not a tax invoice. Generated by the prototype admin.</footer></div>`;
  document.body.classList.add('printing');
  const done=()=>{document.body.classList.remove('printing');removeEventListener('afterprint',done)};
  addEventListener('afterprint',done);setTimeout(()=>window.print(),60)}
views.overview={t:'Overview',act:()=>`<a class="btn sb" href="#home">View storefront${arrow}</a>`,draw(p){
  const O=DB.orders,rev=O.filter(o=>o.status!=='cancelled').reduce((a,o)=>a+o.total,0),pend=O.filter(o=>o.status==='pending').length,liveN=DB.products.filter(x=>x.status==='live').length,low=DB.products.filter(x=>x.status!=='archived'&&x.stock<=2).sort((a,b)=>a.stock-b.stock),ne=DB.enquiries.filter(e=>e.status==='new').length,na=DB.appointments.filter(a=>a.status==='requested').length;
  p.innerHTML=`<div class="kpis">${[[inr(rev),'Order value, including sample orders'],[O.length,pend+' awaiting confirmation'],[liveN+' / '+DB.products.length,'Pieces live in the shop'],[low.length,'Low or out of stock']].map(([n,l],i)=>`<div class="kpi" style="--i:${i}"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('')}</div>
${chartsHtml()}
 <div class="a-two"><div><h2 class="a-h">Recent orders</h2><div class="tbl-w"><table class="tbl v3"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${O.slice(0,6).map(orderRow).join('')||'<tr class="nc"><td colspan="5">No orders yet.</td></tr>'}</tbody></table></div></div>
<div><h2 class="a-h">Needs attention</h2><ul class="a-list"><li><span>${ne} new enquir${ne===1?'y':'ies'}</span><button class="rowbtn" data-go="enquiries">Open</button></li><li><span>${na} appointment request${na===1?'':'s'}</span><button class="rowbtn" data-go="enquiries">Open</button></li><li><span>${pend} order${pend===1?'':'s'} to confirm</span><button class="rowbtn" data-go="orders">Open</button></li></ul>
<h2 class="a-h" style="margin-top:28px">Low stock</h2><ul class="a-list">${low.map(x=>`<li><span>${esc(x.name)}</span><span class="stk-l ${stockCls(x)}">${stockLbl(x)}</span></li>`).join('')||'<li><span class="muted">Everything is stocked.</span></li>'}</ul></div></div>
<p class="fnote" style="margin-top:28px">This is a working prototype: everything you edit is saved in this browser only. Seeded orders, customers and pieces are sample data.</p>`},
  ev(e){const g=e.target.closest('[data-go]');if(g)return setView(g.dataset.go);const r=e.target.closest('[data-order]');if(r)openOrder(r.dataset.order)}};

/* products */
function prodRows(){const f=AF.p,q=f.q.toLowerCase();return DB.products.filter(p=>(!q||(p.name+' '+p.sku).toLowerCase().includes(q))&&(!f.cat||p.cat===f.cat)&&(!f.st||p.status===f.st))}
function prodTable(){const L=prodRows();$('#pTbl').innerHTML=L.length?`<div class="tbl-w"><table class="tbl v3"><thead><tr><th>Piece</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>${L.map((p,i)=>`<tr data-edit="${p.id}" tabindex="0" style="--i:${Math.min(i,12)}"><td class="wr"><div style="display:flex;gap:12px;align-items:center">${thumb(p.imgs[0])}<div><b>${esc(p.name)}</b><br><small class="muted">${esc(p.sku)}${p.sample?' · sample':''}</small></div></div></td><td>${esc(catName(p.cat))}</td><td>${p.por?'On request':inr(priceOf(p))}</td><td><span class="stk-l ${stockCls(p)}">${stockLbl(p)}</span></td><td><span class="pill ${pillCls(p.status)}">${p.status}</span></td><td style="text-align:right"><button class="rowbtn" data-edit="${p.id}">Edit</button><button class="rowbtn" data-dup="${p.id}">Copy</button><button class="rowbtn" data-prev="${p.id}">View</button><button class="rowbtn" data-delp="${p.id}" style="color:var(--bad)">Delete</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No pieces match.</p>';initSlots($('#pTbl'))}
const NEWP=()=>({sku:'TF-NEW-'+String(DB.products.length+1).padStart(3,'0'),name:'',sub:'',cat:(DB.cats[0]||{}).id||'',col:'',metal:'Yellow Gold',purity:'18K',gems:[],occ:[],gross:0,net:0,making:12,stone:0,disc:0,fixed:0,stock:1,status:'draft',tags:[],sales:0,desc:'',dims:'',care:'',cert:'',diamond:null,stoneNote:'',por:false,sample:false,imgs:[blankImg()]});
function calcHtml(w){const c=calc(w);if(!c)return 'Price on request — no price is shown in the shop and customers enquire on WhatsApp.';const r=(l,v)=>`<div><span>${l}</span><span>${v}</span></div>`;
  return (w.metal?r(`Metal · ${+w.net||0} g × ${inr(c.rate)}/g`,inr(c.metal))+r(`Making · ${+w.making||0}%`,inr(c.making)):'')+r('Stones',inr(c.stone))+r(`GST · ${DB.site.gst}%`,inr(c.gst))+(c.fixed?r('Fixed price override',inr(c.mrp)):'')+(c.disc?r(`Discount · ${c.disc}%`,'−'+inr(c.mrp-c.total)):'')+`<div class="t"><span>Shop price</span><span>${inr(c.total)}</span></div>`}
function openProduct(id,dupOf){const isNew=!id,src=dupOf?pById(dupOf):null;
  const data=isNew?(src?Object.assign(clone(src),{sku:src.sku+'-COPY',name:src.name+' (copy)',status:'draft',sales:0}):NEWP()):pById(id);
  openForm({title:isNew?'Add piece':'Edit piece',data,redrawOn:['gems','por','sizeLabel'],preview:PVS.product,
    groups:w=>[
      {h:'Basics',f:[{k:'name',l:'Name',req:1,full:1},{k:'sub',l:'One-line description',full:1},{k:'sku',l:'SKU',req:1},{k:'status',l:'Status',t:'select',o:[['live','Live — visible in the shop'],['draft','Draft — hidden'],['archived','Archived — hidden']]},{k:'cat',l:'Category',t:'select',o:()=>DB.cats.map(c=>[c.id,c.name])},{k:'col',l:'Collection',t:'select',o:()=>[['','None'],...DB.collections.map(c=>[c.id,c.name])]}]},
      {h:'Attributes',f:[{k:'metal',l:'Metal',t:'select',o:()=>[['','None — loose stones'],...METALS]},{k:'purity',l:'Purity',t:'select',o:()=>[['','—'],...PURITIES.map(x=>[x,x+' · hallmark '+HALL[x]])]},{k:'gems',l:'Gemstones',t:'multi',o:GEMS,full:1},{k:'occ',l:'Occasions',t:'multi',o:()=>DB.occasions.map(o=>[o.id,o.name]),full:1},{k:'tags',l:'Shop tags',t:'multi',o:[['new','New arrival'],['trending','Trending'],['bridal','Bridal'],['gift','Gift']],full:1}]},
      {h:'Pricing',f:[{k:'por',l:'Price on request',t:'toggle',on:'Hide the price; customers enquire instead',full:1},...(w.por?[]:[{k:'gross',l:'Gross weight (g)',t:'number'},{k:'net',l:'Net metal weight (g)',t:'number'},{k:'making',l:'Making charge (% of metal)',t:'number'},{k:'stone',l:'Stone value (₹)',t:'number'},{k:'disc',l:'Discount (%)',t:'number'},{k:'fixed',l:'Fixed price override (₹)',t:'number',hint:'0 = calculate from weight and rate.'}]),{k:'__calc',l:'Price preview',t:'text',full:1}]},
      {h:'Design & fit',f:[{k:'type',l:'Jewellery type',hint:'e.g. Drop earrings, Halo ring, Link bracelet.'},{k:'gender',l:'Gender',t:'select',o:()=>[['','Not set'],...GENDERS]},{k:'colour',l:'Metal colour',t:'select',o:()=>[['','Not set'],...COLOURS]},{k:'sizeLabel',l:'Size type',t:'select',o:()=>[['','No sizes'],...SIZE_LABELS]},...(w.sizeLabel?[{k:'sizes',l:'Available sizes',full:1,hint:'Comma separated, e.g. <code>10, 12, 14, 16</code>. Customers must pick one before adding to bag.'}]:[]),{k:'height',l:'Height (mm)',t:'number'},{k:'width',l:'Width (mm)',t:'number'}]},
      {h:'Assurance & services',f:[{k:'bis',l:'BIS hallmark',t:'toggle',on:'Hallmarked by the Bureau of Indian Standards'},{k:'huid',l:'HUID',hint:'6-character hallmark unique ID.'},{k:'returnDays',l:'Return window (days)',t:'number',step:1,hint:'0 or empty = no returns shown.'},{k:'mto',l:'Made to order',hint:'Lead time, e.g. <code>Ready in 3–4 weeks</code>.'},{k:'exchange',l:'Lifetime exchange',t:'toggle',on:'Offer lifetime exchange'},{k:'buyback',l:'Buyback',t:'toggle',on:'Offer buyback'},{k:'custom',l:'Customisable',t:'toggle',on:'Can be customised on request'}]},
      {h:'Inventory',f:[{k:'stock',l:'Units in stock',t:'number',step:1},{k:'sales',l:'Popularity score',t:'number',step:1,hint:'Used by “Popular” sorting.'}]},
      {h:'Details',f:[{k:'desc',l:'Description',t:'textarea',rows:4,full:1},{k:'stoneNote',l:'Stones, in a line'},{k:'dims',l:'Dimensions'},{k:'cert',l:'Certification'},{k:'gemCount',l:'Gemstone count',t:'number',step:1},{k:'gemWt',l:'Gemstone weight (ct)',t:'number'},{k:'gemShape',l:'Gemstone shape',hint:'e.g. Pear, Oval, Emerald cut.'},...(w.gems.includes('Diamond')?[{k:'diamond.ct',l:'Diamond weight (ct)'},{k:'diamond.count',l:'Diamond count',t:'number',step:1},{k:'diamond.shape',l:'Diamond shape'},{k:'diamond.clarity',l:'Diamond clarity'},{k:'diamond.colour',l:'Diamond colour'},{k:'diamond.setting',l:'Setting',hint:'e.g. Prong, Pavé, Bezel.'}]:[]),{k:'care',l:'Care note (optional)',t:'textarea',rows:3,full:1},{k:'sample',l:'Sample data',t:'toggle',on:'Label this piece “sample” in the shop',full:1}]},
      {h:'Images',f:[{k:'imgs',l:'Photographs',t:'images',min:1,max:8,full:1}]}],
    onChange:(w,root)=>{const f=$('#ef-__calc',root);if(f&&!f.dataset.done){f.closest('.f').innerHTML=`<span class="lab">Price preview</span><div class="calc" id="calcBox"></div>`}const b=$('#calcBox',root);if(b)b.innerHTML=calcHtml(w)},
    validate:w=>{if(DB.products.some(x=>x.sku.toLowerCase()===String(w.sku).trim().toLowerCase()&&x.id!==w.id))return{k:'sku',msg:'That SKU is already used.'};if(w.status==='live'&&!(w.imgs||[]).some(i=>i.src))return{msg:'Add at least one photograph before setting a piece live.'}},
    onSave:w=>{['gross','net','making','stone','disc','fixed','sales'].forEach(k=>w[k]=Math.max(0,+w[k]||0));w.stock=Math.max(0,Math.round(+w.stock||0));if(!w.sizeLabel)w.sizes='';w.sizes=String(w.sizes||'').split(',').map(x=>x.trim()).filter(Boolean).join(', ');w.huid=String(w.huid||'').trim().toUpperCase();w.sku=String(w.sku).trim();if(w.disc>100)w.disc=100;if(!w.gems.includes('Diamond'))w.diamond=null;else w.diamond=w.diamond||{};if(!w.metal){w.purity=''}
      if(isNew){w.id=uniq(w.name,DB.products);w.created=today();DB.products.unshift(w)}else{const i=DB.products.findIndex(x=>x.id===w.id);DB.products[i]=w}
      if(!after(isNew?'Piece added':'Piece saved'))return false;crudRedraw()},
    onDelete:isNew?null:()=>delProduct(id)})}
function delProduct(id){const p=pById(id);if(!p)return;confirmBox('Delete “'+p.name+'”?','It will be removed from the catalogue, bags and saved lists. Use Archived instead to keep the record.','Delete piece',()=>{DB.products=DB.products.filter(x=>x.id!==id);S.bag=S.bag.filter(x=>x.id!==id);S.wish=S.wish.filter(x=>x!==id);save();closeOv($('#eDrawer'));after('Piece deleted');crudRedraw()},true)}
views.products={t:'Pieces',act:()=>'<button class="btn solid sb" type="button" data-new>Add piece</button>',draw(p){const f=AF.p;crudRedraw=()=>views.products.draw($('#aPane'));
  p.innerHTML=`<div class="a-tools"><label class="sr" for="pQ">Search</label><input type="search" id="pQ" placeholder="Search name or SKU" value="${esc(f.q)}"><label class="sr" for="pC">Category</label><select id="pC"><option value="">All categories</option>${DB.cats.map(c=>`<option value="${c.id}"${f.cat===c.id?' selected':''}>${esc(c.name)}</option>`).join('')}</select><label class="sr" for="pS">Status</label><select id="pS"><option value="">Any status</option>${['live','draft','archived'].map(s=>`<option${f.st===s?' selected':''}>${s}</option>`).join('')}</select></div><div id="pTbl"></div>`;prodTable()},
  inp(e){const f=AF.p;if(e.target.id==='pQ'){f.q=e.target.value;prodTable()}},ch(e){const f=AF.p;if(e.target.id==='pC'){f.cat=e.target.value;prodTable()}if(e.target.id==='pS'){f.st=e.target.value;prodTable()}},
  ev(e){const b=e.target.closest('[data-dup],[data-prev],[data-delp],[data-edit]');if(!b)return;const d=b.dataset;
    if(d.dup)openProduct(null,d.dup);else if(d.prev){adminPreview=true;location.hash='#product-'+d.prev}else if(d.delp)delProduct(d.delp);else openProduct(d.edit)}};

/* inventory */
views.inventory={t:'Inventory',draw(p){const f=AF.i;
  const L=DB.products.filter(x=>x.status!=='archived'&&(!f.low||x.stock<=2)&&(!f.q||(x.name+x.sku).toLowerCase().includes(f.q.toLowerCase())));
  p.innerHTML=`<div class="a-tools"><input type="search" id="iQ" placeholder="Search name or SKU" aria-label="Search" value="${esc(f.q)}"><label class="mchips"><input type="checkbox" id="iLow"${f.low?' checked':''}><span>Low or out of stock only</span></label></div><div class="tbl-w"><table class="tbl v3"><thead><tr><th>Piece</th><th>SKU</th><th>Stock level</th><th>Units</th><th>Popularity</th></tr></thead><tbody>${L.map((x,i)=>`<tr class="nc" data-row="${x.id}" style="--i:${Math.min(i,12)}"><td class="wr"><div style="display:flex;gap:12px;align-items:center">${thumb(x.imgs[0])}<b>${esc(x.name)}</b></div></td><td>${esc(x.sku)}</td><td><span class="stk-l ${stockCls(x)}" data-lbl>${stockLbl(x)}</span></td><td><div class="stk-in"><button type="button" data-stk="-1" data-id="${x.id}" aria-label="Decrease stock of ${esc(x.name)}">−</button><input type="number" min="0" inputmode="numeric" value="${x.stock}" data-stkin="${x.id}" aria-label="Stock of ${esc(x.name)}"><button type="button" data-stk="1" data-id="${x.id}" aria-label="Increase stock of ${esc(x.name)}">+</button></div></td><td>${x.sales}</td></tr>`).join('')||'<tr class="nc"><td colspan="5">Nothing to show.</td></tr>'}</tbody></table></div>`;initSlots(p)},
  inp(e){if(e.target.id==='iQ'){AF.i.q=e.target.value;clearTimeout(views.inventory._t);views.inventory._t=setTimeout(()=>{const v=e.target.value,pos=e.target.selectionStart;views.inventory.draw($('#aPane'));const n=$('#iQ');n.focus();n.setSelectionRange(pos,pos)},250)}},
  ch(e){const t=e.target;if(t.id==='iLow'){AF.i.low=t.checked;views.inventory.draw($('#aPane'));return}if(t.dataset.stkin)setStock(t.dataset.stkin,Math.max(0,Math.round(+t.value||0)))},
  ev(e){const b=e.target.closest('[data-stk]');if(b){const p=pById(b.dataset.id);setStock(p.id,Math.max(0,p.stock+ +b.dataset.stk))}}};
function setStock(id,n){const p=pById(id);if(!p)return;p.stock=n;saveDB();const r=$(`[data-row="${id}"]`);if(r){$('input',r).value=n;const l=$('[data-lbl]',r);l.className='stk-l '+stockCls(p);l.textContent=stockLbl(p)}}

/* pricing & offers */
views.pricing={t:'Pricing & offers',tabs:[['rates','Rates & GST'],['states','State prices'],['bulk','Bulk changes'],['offers','Offers']],draw(p,tab){
  if(tab==='states'){const SR=DB.rates.states,num=v=>v===''||v==null?'':+v;
    inlineForm(p,()=>[{k:'on',l:'State-wise prices',t:'toggle',on:'Price pieces with each state’s gold and silver rate',full:1},{k:'def',l:'Rate for visitors who have not chosen a state',t:'select',o:()=>[['','India (national rate)'],...STATES]}],
      {on:!!SR.on,def:SR.def||'',adj:STATES.map(n=>({g:num((SR.adj[n]||{}).g),s:num((SR.adj[n]||{}).s)}))},
      w=>{const adj={};STATES.forEach((n,i)=>{const g=+w.adj[i].g||0,sv=+w.adj[i].s||0;if(g||sv)adj[n]={g,s:sv}});Object.assign(SR,{on:!!w.on,def:w.def||'',adj});
        if(after(w.on?`State prices saved — ${Object.keys(adj).length} state${Object.keys(adj).length===1?'':'s'} differ from the India rate`:'State prices switched off'))views.pricing.draw($('#aPane'),'states')},'Save state prices',
      w=>`<p class="muted" style="margin:18px 0 10px;max-width:640px">Each state's difference from the India rate, in ₹ per gram. The gold figure is for 24K; 22K, 18K and 14K follow at 91.6%, 75% and 58.5%, and silver 925 at 92.5%. Leave 0 to use the India rate. Shoppers pick their state in the gold-rate menu or on a piece page, and their PIN code or delivery state suggests it.</p>
<div class="tbl-w"><table class="tbl v3 st-tbl"><thead><tr><th>State or territory</th><th>Gold ₹/g (24K) vs India</th><th>Silver ₹/g vs India</th></tr></thead><tbody>${STATES.map((n,i)=>{return `<tr><td>${esc(n)}</td><td><input type="number" step="any" inputmode="decimal" data-p="adj.${i}.g" value="${w.adj[i].g}" aria-label="${esc(n)} gold difference, rupees per gram" placeholder="0"></td><td><input type="number" step="any" inputmode="decimal" data-p="adj.${i}.s" value="${w.adj[i].s}" aria-label="${esc(n)} silver difference, rupees per gram" placeholder="0"></td></tr>`}).join('')}</tbody></table></div>`,PVS.states);return}
  if(tab==='offers'){crudRedraw=()=>views.pricing.draw($('#aPane'),'offers');p.innerHTML=crudHtml('offers')+'<p class="fnote" style="margin-top:20px">Customers apply a code in the bag or at checkout. Percentage offers can have a maximum; every offer can have a minimum order.</p>';return}
  if(tab==='bulk'){p.innerHTML=`<div style="max-width:620px"><p class="muted" style="margin:0 0 20px">Change many pieces at once. Archived pieces and price-on-request pieces are skipped.</p><div class="ef"><div class="f"><label for="bkS">Apply to</label><select id="bkS"><option value="">All pieces</option>${DB.cats.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><div class="f"><label for="bkF">Set</label><select id="bkF"><option value="making">Making charge (%)</option><option value="disc">Discount (%)</option></select></div><div class="f"><label for="bkV">New value</label><input id="bkV" type="number" min="0" max="100" step="any" inputmode="decimal" value="12"></div></div><div class="sticky-save"><button class="btn solid" type="button" id="bkGo">Apply to pieces</button></div></div>`;return}
  const R=DB.rates,rows=PURITIES.map(k=>[k,k==='925'?'Silver 925 (per g)':k+' gold (per g)']).concat([['Platinum','Platinum (per g)']]);
  const LV=DB.rates.live;
  inlineForm(p,w=>[{k:'gp',l:'Gold premium over international spot (%)',t:'number',hint:'Import duty and local premium. Set it so 24K matches your bullion dealer or the IBJA rate.'},{k:'sp',l:'Silver & platinum premium (%)',t:'number'},{k:'auto',l:'Daily update',t:'toggle',on:'Fetch live rates and apply them once a day',full:1},...rows.map(([k,l])=>({k:'r.'+k,l:l+' · ₹',t:'number'})),{k:'gst',l:'GST on jewellery (%)',t:'number'},{k:'note',l:'Rate note shown in the shop',full:1}],
    {r:Object.fromEntries(rows.map(([k])=>[k,R[k]||0])),gst:DB.site.gst,note:R.note,gp:LV.gp,sp:LV.sp,auto:!!LV.auto,spot:LV.spot,fetched:false},
    w=>{if(w.auto&&(w.gp===''||w.gp==null)){toast('Set the gold premium before switching on the daily update');return}
      rows.forEach(([k])=>R[k]=+w.r[k]||0);DB.site.gst=Math.max(0,+w.gst||0);R.note=w.note;R.updated=dfmt(today());
      Object.assign(LV,{gp:w.gp===''?'':+w.gp,sp:w.sp===''?'':+w.sp,auto:!!w.auto,spot:w.spot||LV.spot,last:w.fetched?today():LV.last});
      const n=DB.products.filter(x=>!x.por&&x.metal).length;if(after(`Rates updated — ${n} pieces repriced`))views.pricing.draw($('#aPane'),'rates')},'Update rates',
    Object.assign(w=>`<div class="live-r"><h3 class="a-h" style="margin:0 0 6px">Live market rates</h3><p class="muted" style="margin:0 0 12px">${esc(spotLine(w.spot))}</p><div class="a-tools"><button class="btn solid sb" type="button" data-live>Fetch live rates</button>${w.fetched?'<span class="pill ok">Filled in — check the preview, then Update rates</span>':''}</div></div><p class="fnote" style="margin-top:18px">Last updated ${esc(R.updated)}${LV.auto?' · updates daily':''}. Every gold, platinum and silver piece reprices from these rates. Rates and settings are saved in this browser.</p>`,
      {click:(e,w,redraw)=>{const b=e.target.closest('[data-live]');if(!b)return;b.disabled=true;b.textContent='Fetching…';
        fetchSpot().then(sp=>{w.spot=sp;w.fetched=true;Object.assign(w.r,ratesFromSpot(sp,w.gp,w.sp));redraw();toast((w.gp===''||w.gp==null)?'Live spot rates filled in — add the premium for Indian market rates':'Live rates filled in')})
          .catch(err=>{b.disabled=false;b.textContent='Fetch live rates';toast('Could not reach the live rate service — try again shortly')})},top:1}),PVS.rates)},
  ev(e,tab){if(tab==='offers')return crudEv(e);if(e.target.closest('#bkGo')){const s=$('#bkS').value,f=$('#bkF').value,v=Math.max(0,Math.min(100,+$('#bkV').value||0)),L=DB.products.filter(x=>x.status!=='archived'&&!x.por&&(!s||x.cat===s));
    confirmBox('Change '+L.length+' pieces?',`Set ${f==='making'?'making charge':'discount'} to ${v}% on ${L.length} piece${L.length===1?'':'s'}${s?' in '+catName(s):''}.`,'Apply',()=>{L.forEach(x=>x[f]=v);after(`${L.length} pieces updated`)})}},
  ch(e,tab){}};

/* structure */
views.structure={t:'Categories & menu',tabs:[['cats','Categories'],['occasions','Occasions'],['collections','Collections'],['bands','Price bands'],['nav','Main menu']],draw(p,tab){crudRedraw=()=>views.structure.draw($('#aPane'),tab);p.innerHTML=crudHtml(tab)+(tab==='nav'?'<p class="fnote" style="margin-top:20px">The mega-menu lists categories, occasions and price bands automatically; each menu item adds its own filter and two image tiles.</p>':'')},ev:(e)=>crudEv(e)};

/* homepage */
views.homepage={t:'Homepage',tabs:[['sections','Sections'],['banners','Hero banners'],['campaigns','Campaigns'],['trust','Trust points'],['gallery','Gallery']],draw(p,tab){
  crudRedraw=()=>views.homepage.draw($('#aPane'),tab);
  if(tab!=='sections'){p.innerHTML=crudHtml(tab);return}
  p.innerHTML=`<p class="muted" style="margin:0 0 8px;max-width:640px">Reorder, hide or retitle every section of the homepage. Changes apply the next time the homepage loads.</p>`+DB.home.map((s,i)=>`<div class="sec-row"><div class="mv"><button type="button" data-hmv="${i}|-1" aria-label="Move ${esc(s.title)} up"${i?'':' disabled'}>▲</button><button type="button" data-hmv="${i}|1" aria-label="Move ${esc(s.title)} down"${i<DB.home.length-1?'':' disabled'}>▼</button></div><div class="nm"><b>${esc(s.title)}</b><small>${esc(s.type)}${s.sub?' · '+esc(s.sub):''}</small></div><div class="acts"><label class="mchips"><input type="checkbox" data-hvis="${i}"${s.visible?' checked':''}><span>Shown</span></label><button class="rowbtn" type="button" data-hedit="${i}">Edit</button></div></div>`).join('')},
  ev(e,tab){if(tab!=='sections')return crudEv(e);const d=e.target.closest('[data-hmv],[data-hedit],[data-hvis]');if(!d)return;
    if(d.dataset.hmv){const[i,dir]=d.dataset.hmv.split('|').map(Number),j=i+dir;[DB.home[i],DB.home[j]]=[DB.home[j],DB.home[i]];after();views.homepage.draw($('#aPane'),tab)}
    else if(d.dataset.hvis){DB.home[+d.dataset.hvis].visible=d.checked;after('Saved')}
    else{const i=+d.dataset.hedit,s=DB.home[i];openForm({title:'Edit section',data:s,preview:PVS.homeSection,groups:w=>[{h:'Section',f:[{k:'title',l:'Title',req:1,full:1,hint:'Wrap a word in &lt;em&gt;…&lt;/em&gt; for italics.'},{k:'sub',l:'Sub-heading',full:1},...(s.type==='campaign'?[{k:'ref',l:'Campaign shown',t:'select',o:()=>DB.campaigns.map(c=>[c.id,plain(c.title)])}]:[]),{k:'visible',l:'Visible',t:'toggle',on:'Show on the homepage'}]},...(['hero','campaign','philosophy','craft','story','gallery','trust'].includes(s.type)?[{h:'Where its content lives',html:`<p class="muted" style="margin:0">${({hero:'Hero banners tab',campaign:'Campaigns tab',philosophy:'Content › Philosophy',craft:'Content › Craft',story:'Content › Story',gallery:'Gallery tab',trust:'Trust points tab'})[s.type]}.</p>`}]:[])],onSave:w=>{DB.home[i]=w;if(!after('Section saved'))return false;views.homepage.draw($('#aPane'),tab)}})}}};

/* content */
views.content={t:'Content',tabs:[['announce','Announcement'],['philosophy','Philosophy'],['story','Our story'],['craft','Craftsmanship'],['stores','Stores'],['faqs','FAQs'],['guides','Care guides']],draw(p,tab){
  crudRedraw=()=>views.content.draw($('#aPane'),tab);
  if(tab==='announce'){inlineForm(p,()=>[{k:'on',l:'Announcement bar',t:'toggle',on:'Show above the header',full:1},{k:'text',l:'Message',full:1},{k:'cta',l:'Link label'},{k:'link',l:'Link',hint:'e.g. <code>#shop?occ=wedding</code>'}],DB.announce,w=>{Object.assign(DB.announce,w);after('Announcement saved')},null,null,PVS.announce);return}
  if(tab==='philosophy'){inlineForm(p,()=>[{k:'philosophy',l:'Philosophy statement',t:'textarea',rows:5,full:1,hint:'Shown word by word on the homepage as the visitor scrolls.'}],{philosophy:DB.cms.philosophy},w=>{DB.cms.philosophy=w.philosophy;after('Saved')},null,null,PVS.philosophy);return}
  if(tab==='story'||tab==='craft'){const S0=DB.cms[tab],isS=tab==='story';
    p.innerHTML=`<p class="muted" style="margin:0 0 18px;max-width:620px">${esc(S0.lede)}</p><div class="a-tools"><button class="btn solid sb" type="button" data-edstory>Edit ${isS?'story page':'craftsmanship page'}</button><a class="btn sb" href="#${isS?'story':'craft'}">View page${arrow}</a></div><div class="media-g">${(isS?[S0.open,...S0.chapters.map(c=>c.img)]:S0.steps.map(s=>s.img)).map(i=>`<figure>${phHtml(i,'')}</figure>`).join('')}</div>`;initSlots(p);return}
  p.innerHTML=crudHtml(tab)},
  ev(e,tab){if(e.target.closest('[data-edstory]')){editStory(tab);return}if(!['story','craft','announce','philosophy'].includes(tab))return crudEv(e)}};
function editStory(tab){const isS=tab==='story',key=isS?'chapters':'steps',blank=()=>isS?{id:uid('s'),label:'Chapter',title:'New <em>chapter</em>',body:'',img:blankImg()}:{t:'New stage',d:'',img:blankImg()};
  openForm({title:isS?'Edit our story':'Edit craftsmanship',data:DB.cms[tab],preview:PVS[tab],
    groups:w=>[{h:'Intro',f:[{k:'lede',l:'Introduction',t:'textarea',rows:3,full:1},...(isS?[{k:'open',l:'Opening image',t:'image',full:1},{k:'quote',l:'Pull quote',full:1},{k:'cite',l:'Quote credit',full:1}]:[])]},
      ...w[key].map((c,i)=>({h:(isS?'Chapter ':'Stage ')+(i+1),f:isS?[{k:`${key}.${i}.label`,l:'Label'},{k:`${key}.${i}.title`,l:'Title',hint:'Wrap a word in &lt;em&gt;…&lt;/em&gt; for italics.'},{k:`${key}.${i}.body`,l:'Text',t:'textarea',rows:4,full:1},{k:`${key}.${i}.img`,l:'Image',t:'image',full:1}]:[{k:`${key}.${i}.t`,l:'Stage name'},{k:`${key}.${i}.d`,l:'Description',t:'textarea',rows:3,full:1},{k:`${key}.${i}.img`,l:'Image',t:'image',full:1}],})),
      {h:'Add or remove',html:w=>`<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn sb" type="button" data-addx>Add ${isS?'chapter':'stage'}</button>${w[key].length>2?`<button class="btn sb dng" type="button" data-rmx>Remove last</button>`:''}</div>`}],
    click:(e,w,redraw)=>{if(e.target.closest('[data-addx]')){w[key].push(blank());redraw()}else if(e.target.closest('[data-rmx]')){w[key].pop();redraw()}},
    onSave:w=>{DB.cms[tab]=w;if(!after('Saved'))return false;views.content.draw($('#aPane'),tab)}})}

/* orders */
function setOrderStatus(o,st){const was=o.status;if(was===st)return;if(!o.sample){if(st==='cancelled')o.items.forEach(i=>{const p=pById(i.pid);p&&(p.stock+=i.q)});else if(was==='cancelled')o.items.forEach(i=>{const p=pById(i.pid);p&&(p.stock=Math.max(0,p.stock-i.q))})}o.status=st}
function orderTable(){const f=AF.o,q=f.q.toLowerCase(),L=DB.orders.filter(o=>(!f.st||o.status===f.st)&&(!q||(o.no+' '+custName(o.cid)).toLowerCase().includes(q)));
  $('#oTbl').innerHTML=L.length?`<div class="tbl-w"><table class="tbl v3"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${L.map(orderRow).join('')}</tbody></table></div>`:'<p class="muted">No orders match.</p>'}
views.orders={t:'Orders',draw(p){const f=AF.o;p.innerHTML=`<div class="a-tools"><input type="search" id="oQ" placeholder="Order number or customer" aria-label="Search orders" value="${esc(f.q)}"><select id="oS" aria-label="Status"><option value="">All statuses</option>${[...ORDER_FLOW,'cancelled'].map(s=>`<option value="${s}"${f.st===s?' selected':''}>${ORDER_LBL[s]}</option>`).join('')}</select></div><div id="oTbl"></div>`;orderTable()},
  inp(e){if(e.target.id==='oQ'){AF.o.q=e.target.value;orderTable()}},ch(e){if(e.target.id==='oS'){AF.o.st=e.target.value;orderTable()}},
  ev(e){const r=e.target.closest('[data-order]');if(r)openOrder(r.dataset.order)}};
function openOrder(id){const o=DB.orders.find(x=>x.id===id);if(!o)return;const c=DB.customers.find(x=>x.id===o.cid)||{},[body,foot]=edReset('Order '+o.no);
  const nxt=ORDER_FLOW[ORDER_FLOW.indexOf(o.status)+1];
  body.innerHTML=`${o.priceState?`<p class="muted" style="margin:14px 0 0">${priceStateLine(o)}.</p>`:''}<section class="fgrp"><h3>Progress</h3><ol class="tl" style="margin:0 0 18px">${tlHtml(o.status)}</ol><div class="ef"><div class="f"><label for="osS">Status</label><select id="osS">${[...ORDER_FLOW,'cancelled'].map(s=>`<option value="${s}"${o.status===s?' selected':''}>${ORDER_LBL[s]}</option>`).join('')}</select></div><div class="f"><label for="osN">Internal note</label><input id="osN" value="${esc(o.note||'')}" placeholder="Visible to staff only"></div></div></section>
<section class="fgrp"><h3>Items</h3>${o.items.map(i=>{const p=pById(i.pid);return `<div class="dr-row" style="animation:none">${p?phHtml(p.imgs[0],'sm'):'<span></span>'}<div><b class="dr-n">${esc(p?p.name:'Removed piece')}</b><span class="label">Qty ${i.q}</span></div><span>${inr((i.price||(p?priceOf(p):0)||0)*i.q)}</span></div>`}).join('')}<div class="dr-sum" style="margin-top:14px"><div><span>Subtotal</span><span>${inr(o.sub)}</span></div>${o.disc?`<div><span>Offer ${esc(o.offer)}</span><span>−${inr(o.disc)}</span></div>`:''}<div class="t"><span>Total</span><span>${inr(o.total)}</span></div></div></section>
<section class="fgrp"><h3>Customer & delivery</h3><p style="margin:0 0 8px"><b>${esc(c.name||o.ship.name||'Guest')}</b><br>${esc(c.email||o.ship.email||'')}${c.phone||o.ship.phone?'<br>'+esc(c.phone||o.ship.phone):''}</p><p class="muted" style="margin:0 0 8px">${esc(o.ship.addr||'')}, ${esc(o.ship.city||'')}${o.ship.state?', '+esc(o.ship.state):''} — ${esc(o.ship.pin||'')}</p><p class="muted" style="margin:0">Payment: ${esc(o.pay)} · Placed ${dfmt(o.date)}${o.sample?' · sample order':''}</p>${o.gift?`<p style="margin:14px 0 0"><b>Gift order</b><br><span class="muted">${o.gift.msg?esc(o.gift.msg):'No message'}</span></p>`:''}</section>`;
  foot.innerHTML=`<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn solid" type="button" id="osSave">Save</button><button class="btn" type="button" id="osPrint">Print slip</button>${nxt?`<button class="btn" type="button" id="osAdv">Mark as ${ORDER_LBL[nxt].toLowerCase()}</button>`:''}</div><button class="btn dng sb" type="button" id="osDel">Delete</button>`;
  const commit=(st)=>{setOrderStatus(o,st);o.note=$('#osN').value.trim();if(after('Order '+o.no+' updated')){closeOv($('#eDrawer'));views[aView].draw($('#aPane'),AT[aView])}};
  $('#osSave').onclick=()=>commit($('#osS').value);$('#osPrint').onclick=()=>printSlip(o);if(nxt)$('#osAdv').onclick=()=>commit(nxt);
  $('#osDel').onclick=()=>confirmBox('Delete order '+o.no+'?','The order record is removed. Stock is not changed.','Delete order',()=>{DB.orders=DB.orders.filter(x=>x.id!==o.id);closeOv($('#eDrawer'));after('Order deleted');views[aView].draw($('#aPane'),AT[aView])},true);
  edPreview(()=>PVS.order(o));
  openOv($('#eDrawer'))}

/* customers */
const custOrders=id=>DB.orders.filter(o=>o.cid===id);
function custTable(){const q=AF.c.q.toLowerCase(),L=DB.customers.filter(c=>!q||(c.name+c.email+c.city).toLowerCase().includes(q));
  $('#cTbl').innerHTML=L.length?`<div class="tbl-w"><table class="tbl v3"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Joined</th><th>Orders</th><th>Spent</th></tr></thead><tbody>${L.map((c,i)=>{const O=custOrders(c.id).filter(o=>o.status!=='cancelled');return `<tr data-cust="${c.id}" tabindex="0" style="--i:${Math.min(i,12)}"><td><b>${esc(c.name)}</b></td><td>${esc(c.email)}</td><td>${esc(c.phone||'—')}</td><td>${esc(c.city||'—')}</td><td>${dfmt(c.joined)}</td><td>${O.length}</td><td>${inr(O.reduce((a,o)=>a+o.total,0))}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="muted">No customers match.</p>'}
function openCustomer(id){const isNew=!id,data=isNew?{name:'',email:'',phone:'',city:'',joined:today()}:DB.customers.find(c=>c.id===id);
  openForm({title:isNew?'Add customer':'Edit customer',data,preview:PVS.customer,groups:w=>[{h:'Details',f:[{k:'name',l:'Full name',req:1},{k:'email',l:'Email',req:1,type:'email'},{k:'phone',l:'Phone',type:'tel'},{k:'city',l:'City'},{k:'joined',l:'Joined',type:'date'}]},...(isNew?[]:[{h:'Orders',html:`<p style="margin:0">${custOrders(id).map(o=>`${esc(o.no)} · ${ORDER_LBL[o.status]} · ${inr(o.total)}`).join('<br>')||'<span class="muted">No orders.</span>'}</p>`}])],
    validate:w=>{if(!validEmail(w.email))return{k:'email',msg:'Enter a valid email.'};if(DB.customers.some(c=>c.email.toLowerCase()===w.email.trim().toLowerCase()&&c.id!==w.id))return{k:'email',msg:'A customer with this email already exists.'}},
    onSave:w=>{w.email=w.email.trim();w.name=w.name.trim();if(isNew){w.id=uid('u');DB.customers.push(w)}else DB.customers[DB.customers.findIndex(c=>c.id===w.id)]=w;if(!after('Customer saved'))return false;custTable()},
    onDelete:isNew?null:()=>confirmBox('Delete this customer?','Their orders stay in Orders, shown as “Guest”.','Delete',()=>{DB.customers=DB.customers.filter(c=>c.id!==id);if(S.user&&S.user.id===id){S.user=null;save()}closeOv($('#eDrawer'));after('Customer deleted');custTable()},true)})}
views.customers={t:'Customers',act:()=>'<button class="btn solid sb" type="button" data-newc>Add customer</button>',draw(p){p.innerHTML=`<div class="a-tools"><input type="search" id="cQ" placeholder="Name, email or city" aria-label="Search customers" value="${esc(AF.c.q)}"></div><div id="cTbl"></div>`;custTable()},
  inp(e){if(e.target.id==='cQ'){AF.c.q=e.target.value;custTable()}},ev(e){const r=e.target.closest('[data-cust]');if(r)openCustomer(r.dataset.cust)}};

/* enquiries & appointments */
views.enquiries={t:'Enquiries & visits',tabs:[['enq','Enquiries'],['appts','Appointments']],draw(p,tab){
  const sel=(attr,id,cur,list)=>`<select ${attr}="${id}" aria-label="Status">${list.map(s=>`<option${s===cur?' selected':''}>${s}</option>`).join('')}</select>`;
  if(tab==='enq')p.innerHTML=DB.enquiries.length?`<div class="tbl-w"><table class="tbl v3"><thead><tr><th>Date</th><th>Source</th><th>From</th><th>Message</th><th>Piece</th><th>Status</th><th></th></tr></thead><tbody>${DB.enquiries.map((e,i)=>`<tr class="nc" style="--i:${Math.min(i,12)}"><td>${dfmt(e.date)}</td><td><span class="pill off">${esc(e.type)}</span></td><td>${esc(e.name)}<br><small class="muted">${esc(e.contact||'')}</small></td><td class="wr">${esc(e.msg)}</td><td>${e.pid&&pById(e.pid)?`<a class="ul rest" href="#product-${e.pid}">${esc(pById(e.pid).name)}</a>`:'—'}</td><td>${sel('data-es',e.id,e.status,['new','replied','closed'])}</td><td><button class="rowbtn" data-dele="${e.id}" style="color:var(--bad)">Delete</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No enquiries yet. WhatsApp enquiries and contact-form messages are logged here.</p>';
  else p.innerHTML=DB.appointments.length?`<div class="tbl-w"><table class="tbl v3"><thead><tr><th>Date</th><th>Name</th><th>Boutique</th><th>Visit</th><th>Piece</th><th>Status</th><th></th></tr></thead><tbody>${DB.appointments.map((a,i)=>`<tr class="nc" style="--i:${Math.min(i,12)}"><td>${dfmt(a.date)}<br><small class="muted">${esc(a.time||'')}</small></td><td>${esc(a.name)}<br><small class="muted">${esc(a.phone)}</small></td><td>${esc(storeName(a.store))}</td><td>${esc(a.kind)}${a.note?'<br><small class="muted">'+esc(a.note)+'</small>':''}</td><td>${a.pid&&pById(a.pid)?esc(pById(a.pid).name):'—'}</td><td>${sel('data-as',a.id,a.status,['requested','confirmed','done','cancelled'])}</td><td><button class="rowbtn" data-dela="${a.id}" style="color:var(--bad)">Delete</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No appointment requests yet.</p>'},
  ch(e,tab){const t=e.target;if(t.dataset.es){DB.enquiries.find(x=>x.id===t.dataset.es).status=t.value;after('Saved')}if(t.dataset.as){DB.appointments.find(x=>x.id===t.dataset.as).status=t.value;after('Saved')}},
  ev(e,tab){const b=e.target.closest('[data-dele],[data-dela]');if(!b)return;const isE=!!b.dataset.dele,id=b.dataset.dele||b.dataset.dela;confirmBox('Delete this '+(isE?'enquiry':'appointment')+'?','It is removed from the list.','Delete',()=>{if(isE)DB.enquiries=DB.enquiries.filter(x=>x.id!==id);else DB.appointments=DB.appointments.filter(x=>x.id!==id);after('Deleted');views.enquiries.draw($('#aPane'),tab)},true)}};

/* media */
const mediaUse=id=>JSON.stringify(DB).split('media:'+id).length-1;
views.media={t:'Media',act:()=>'<button class="btn solid sb" type="button" data-mup>Upload images</button>',draw(p){
  p.innerHTML=`<input type="file" accept="image/*" multiple hidden id="mFile"><p class="muted" style="margin:0 0 18px;max-width:620px">Uploaded images are resized to 1200&nbsp;px and ${REM.on?'saved to the shop’s database (keep the library to about 20 images)':'kept in this browser'}. Choose them from “Library” in any image field.</p>${DB.media.length?`<div class="media-g">${DB.media.map(m=>`<figure>${phHtml({src:m.src,fx:50,fy:50,z:1,alt:m.name},'')}<button class="x" type="button" data-mdel="${m.id}" aria-label="Delete ${esc(m.name)}">×</button><figcaption>${esc(m.name)} · used ${mediaUse(m.id)}×</figcaption></figure>`).join('')}</div>`:'<p class="muted">No uploads yet.</p>'}<h2 class="a-h" style="margin-top:36px">Concept imagery</h2><p class="muted" style="margin:0 0 14px;max-width:620px">${esc(DB.site.imageNote)} These six images are linked from the concept site and cannot be deleted.</p><div class="media-g">${PRESETS.map(m=>`<figure>${phHtml({src:m.src,fx:50,fy:50,z:1,alt:m.alt},'')}<figcaption>${esc(m.alt)}</figcaption></figure>`).join('')}</div>`;initSlots(p);
  const f=$('#mFile');f.onchange=()=>{[...f.files].forEach(file=>readImage(file,(src,name)=>{if(addMedia(src,name)){toast('Image uploaded');views.media.draw($('#aPane'))}}));f.value=''}},
  ev(e){const x=e.target.closest('[data-mdel]');if(x){const m=DB.media.find(y=>y.id===x.dataset.mdel),n=mediaUse(m.id);confirmBox('Delete “'+m.name+'”?',n?`It is used ${n} time${n>1?'s':''}; those image slots will show “No image yet”.`:'It is not used anywhere.','Delete',()=>{DB.media=DB.media.filter(y=>y.id!==m.id);after('Image deleted');views.media.draw($('#aPane'))},true)}}};

/* settings */
views.settings={t:'Settings',tabs:[['site','Site details'],['delivery','Delivery'],['backup','Backup & data']],draw(p,tab){
  if(tab==='site'){inlineForm(p,()=>[{k:'name',l:'Brand name',req:1},{k:'tagline',l:'Tagline'},{k:'whatsapp',l:'WhatsApp number',mode:'numeric',hint:'Digits with country code, no + — e.g. <code>919812345678</code>. Used by every WhatsApp button.'},{k:'phone',l:'Phone',type:'tel'},{k:'email',l:'Email',type:'email'},{k:'hours',l:'Opening hours'},{k:'address',l:'Head-office address',t:'textarea',rows:3,full:1},{k:'shipNote',l:'Shipping & returns note',t:'textarea',rows:3,full:1,hint:'Shown on Help › Shipping & returns. Replace with the real policy.'},{k:'imageNote',l:'Image note',t:'textarea',rows:2,full:1,hint:'Shown under story imagery. Clear it once real photography is in place.'},{k:'social.instagram',l:'Instagram URL',type:'url'},{k:'social.pinterest',l:'Pinterest URL',type:'url'},{k:'social.facebook',l:'Facebook URL',type:'url'}],DB.site,w=>{if(!String(w.name).trim()){toast('Brand name is required');return}const g=DB.site.gst;Object.assign(DB.site,w,{gst:g});after('Site details saved')},null,null,PVS.site);return}
  if(tab==='delivery'){const D=DB.delivery;
    inlineForm(p,w=>[{k:'def.days',l:'Standard delivery time'},{k:'def.note',l:'Standard delivery note'},{k:'blockedTxt',l:'Unserviceable PIN first digits',hint:'Comma separated. Indian PIN codes never start with 0 or 9.'},...w.rules.flatMap((r,i)=>[{k:`rules.${i}.p`,l:`Rule ${i+1} · PIN starts with`,mode:'numeric'},{k:`rules.${i}.days`,l:'Delivery time'},{k:`rules.${i}.note`,l:'Note',full:1}])],{def:clone(D.def),rules:clone(D.rules),blockedTxt:D.blocked.join(',')},w=>{D.def=w.def;D.rules=w.rules.filter(r=>String(r.p||'').trim()).map(r=>({p:String(r.p).trim(),days:r.days||D.def.days,note:r.note||''}));D.blocked=String(w.blockedTxt).split(',').map(x=>x.trim()).filter(Boolean);after('Delivery rules saved');views.settings.draw($('#aPane'),'delivery')},'Save delivery rules',
      Object.assign(w=>`<div class="a-tools" style="margin-top:16px"><button class="btn sb" type="button" data-addr>Add a PIN rule</button>${w.rules.length?'<button class="btn sb dng" type="button" data-rmr>Remove last rule</button>':''}</div>`,{click:(e,w,redraw)=>{if(e.target.closest('[data-addr]')){w.rules.push({p:'',days:'',note:''});redraw()}else if(e.target.closest('[data-rmr]')){w.rules.pop();redraw()}}}),PVS.delivery);return}
  const sz=new Blob([JSON.stringify(DB)]).size,pc=Math.min(1,sz/5e6);
  p.innerHTML=`<div style="max-width:620px"><h2 class="a-h">Browser storage</h2><div class="store-meter"><i style="transform:scaleX(${pc.toFixed(3)})"></i></div><p class="muted" style="margin:6px 0 28px">${(sz/1024).toFixed(0)} KB of roughly 5 MB used. Uploaded images are the main cost.</p>
<h2 class="a-h">Backup</h2><p class="muted" style="margin:0 0 14px">Download everything — catalogue, orders, customers, content and uploaded images — as one JSON file, or load one back in.</p><div class="a-tools"><button class="btn solid sb" type="button" id="bkExp">Export data</button><button class="btn sb" type="button" id="bkImp">Import data</button><input type="file" accept="application/json,.json" hidden id="bkFile"></div>
<h2 class="a-h" style="margin-top:32px">Spreadsheets</h2><p class="muted" style="margin:0 0 14px">Download a CSV that opens in Excel or Google Sheets.</p><div class="a-tools"><button class="btn sb" type="button" id="csvP">Pieces</button><button class="btn sb" type="button" id="csvO">Orders</button><button class="btn sb" type="button" id="csvC">Customers</button></div>
<h2 class="a-h" style="margin-top:32px">Reset</h2><p class="muted" style="margin:0 0 14px">Replace all data with the original six-piece sample catalogue. Uploaded images and edits are lost.</p><div class="a-tools"><button class="btn dng sb" type="button" id="bkReset">Reset to sample data</button><button class="btn sb" type="button" id="bkSess">Clear my bag, saved pieces and sign-in</button></div></div>`},
  ev(e,tab){if(tab!=='backup')return;const id=(e.target.closest('button')||{}).id;
    if(id==='bkExp'){dl('triyaksh-data-'+today()+'.json',JSON.stringify(DB),'application/json');toast('Data exported')}
    if(id==='bkImp')$('#bkFile').click();
    if(id==='csvP'||id==='csvO'||id==='csvC')exportCsv(id.slice(3).toLowerCase());
    if(id==='bkReset')confirmBox('Reset everything?','All edits, orders and uploads are replaced by the sample data.','Reset',()=>{DB=seedDB();seedOrders(DB);saveDB();S.bag=[];S.wish=[];S.user=null;S.offer='';save();counts();toast('Reset to sample data');views.settings.draw($('#aPane'),'backup')},true);
    if(id==='bkSess'){S.bag=[];S.wish=[];S.user=null;S.offer='';save();counts();toast('Cleared')}},
  ch(e){if(e.target.id!=='bkFile')return;const f=e.target.files[0];e.target.value='';if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(j.v!==4||!Array.isArray(j.products)||!j.site)throw 0;confirmBox('Import this file?',`It replaces the current data with ${j.products.length} pieces, ${(j.orders||[]).length} orders and ${(j.media||[]).length} uploads.`,'Import',()=>{DB=j;if(!saveDB())return;S.bag=S.bag.filter(x=>pById(x.id));S.wish=S.wish.filter(x=>pById(x));save();counts();toast('Data imported');views.settings.draw($('#aPane'),'backup')})}catch(x){toast('That file is not a Triyaksh data export')}};r.readAsText(f)}};

/* ---------- shell ---------- */
function buildAdminNav(){aNav.innerHTML=AN.map(([g,items])=>`<div class="grp">${g}</div>`+items.map(([k,l])=>`<button type="button" data-v="${k}" title="${esc(l)}" aria-current="false"><svg viewBox="0 0 24 24" aria-hidden="true">${AIC[k]}</svg><span class="a-lbl">${esc(l)}</span></button>`).join('')).join('')}
function drawView(){const V=views[aView],tab=V.tabs?(AT[aView]&&V.tabs.some(t=>t[0]===AT[aView])?AT[aView]:V.tabs[0][0]):null;AT[aView]=tab;crudRedraw=()=>V.draw($('#aPane'),tab);
  aBody.innerHTML=(V.tabs?tabsHtml(V.tabs,tab):'')+'<div id="aPane"></div>';$('#aPane').className='';V.draw($('#aPane'),tab);initSlots(aBody);aBody.classList.remove('is-in');void aBody.offsetWidth;aBody.classList.add('is-in')}
function setView(v){if(!views[v])v='overview';aView=v;if(REM.on&&!REM.admin){loginView();return}$$('button',aNav).forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
  aTitle.textContent=views[v].t;aTopAct.innerHTML=views[v].act?views[v].act():'';
  try{history.replaceState(null,'','#admin?v='+v);curKey='adminv='+v}catch(e){}
  drawView();scrollTo(0,0);document.title=views[v].t+' · Admin — Triyaksh'}
function adminEnter(){buildAdminNav();setView(new URLSearchParams(location.hash.split('?')[1]||'').get('v')||aView)}
aNav.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&b.dataset.v!==aView||(b&&b.dataset.v===aView))setView(b.dataset.v)});
$('#aCol').addEventListener('click',()=>{const c=adm.classList.toggle('col');$('#aCol').setAttribute('aria-expanded',!c)});
aBody.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t&&t.closest('.tabs2')){AT[aView]=t.dataset.tab;drawView();return}const V=views[aView];V.ev&&V.ev(e,AT[aView])});
aBody.addEventListener('input',e=>{const V=views[aView];V.inp&&V.inp(e,AT[aView])});
aBody.addEventListener('change',e=>{const V=views[aView];V.ch&&V.ch(e,AT[aView])});
aBody.addEventListener('keydown',e=>{if(e.key==='Enter'){const r=e.target.closest('tr[data-edit],tr[data-order],tr[data-cust]');if(r&&e.target===r)r.click()}});
aTopAct.addEventListener('click',e=>{if(e.target.closest('[data-new]'))openProduct();if(e.target.closest('[data-newc]'))openCustomer();if(e.target.closest('[data-mup]'))$('#mFile').click()});

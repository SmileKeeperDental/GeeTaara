'use strict';
const $=(s,root=document)=>root.querySelector(s);const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const money=n=>'₹'+n.toLocaleString('en-IN');
function safeLoad(key,fallback){try{let val=JSON.parse(localStorage.getItem(key));return val??fallback}catch{return fallback}}
function safeSave(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const validRow=x=>x&&products.some(p=>p.id===x.id&&p.sizes.includes(x.size))&&Number.isInteger(x.quantity)&&x.quantity>=1&&x.quantity<=20;
const readList=k=>{const a=safeLoad(k,[]);return Array.isArray(a)?a:[]};
let bag=readList('geetaara-bag-v2').filter(validRow).slice(0,20),favorites=readList('geetaara-favourites-v2').filter(id=>products.some(p=>p.id===id)),activeFilter='all',searchQuery='',quickProduct=null,quickSize='',currentModal=null,toastTimer;
let currentSlide=0,slideTimer;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('is-visible'),3200)}
function photoFallback(img){img.onerror=null;img.removeAttribute('srcset');img.src='assets/geetaara-logo.png';img.alt='Photo unavailable'}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&!e.target.dataset.failed){e.target.dataset.failed='1';photoFallback(e.target)}},true);
function updateCounts(){const count=bag.reduce((a,x)=>a+x.quantity,0);$('#bagCount').textContent=count;$('#favoritesCount').textContent=favorites.length;$('#favoritesCount').hidden=favorites.length===0}

function renderProducts(){
 const stock=activeFilter==='stock';
 $('#stockNotes').hidden=$('#moreShades').hidden=!stock;
 $('#allCount').textContent=products.length;
 let items=products.filter(p=>stock?p.available:activeFilter==='khadi'?p.group==='khadi':(activeFilter==='all'||(activeFilter==='favorites'?favorites.includes(p.id):activeFilter==='festive'?p.category==='festive'||p.tags.includes('festive'):p.category===activeFilter)));if(searchQuery.trim()){const term=searchQuery.toLowerCase().trim();items=items.filter(p=>(p.code+' '+p.fabric+' '+p.name+' '+p.type+' '+p.tags.join(' ')).toLowerCase().includes(term))}
if(stock)items.sort((a,b)=>Number(b.id>=17)-Number(a.id>=17));const sort=$('#sortSelect').value;if(sort==='price-low')items.sort((a,b)=>a.price-b.price);if(sort==='price-high')items.sort((a,b)=>b.price-a.price);if(sort==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
const grid=$('#productGrid');grid.innerHTML=items.length?items.map(p=>`<article class="product-card"><div class="product-card__photo ${p.portrait?"portrait":""}" data-quick="${p.id}" role="button" tabindex="0" aria-label="View ${p.name}">${p.portrait?'<img class="soft-edge" alt="" loading="lazy" src="assets/card-'+p.image.slice(7)+'.webp">':''}<img src="${p.image}" ${p.image.startsWith('assets/')&&!p.image.endsWith('.svg')?'srcset="assets/card-'+p.image.slice(7)+'.webp 540w, '+p.image+' 1024w" sizes="(max-width: 900px) 46vw, 23vw"':''} alt="${p.name}" loading="lazy" decoding="async"><span class="product-card__flag">${p.sold?'SOLD OUT':p.available?'IN STOCK':p.badge==='IN STOCK'?'ON REQUEST':p.badge}</span><button class="product-card__heart ${favorites.includes(p.id)?'active':''}" data-heart="${p.id}" aria-label="${favorites.includes(p.id)?'Remove from':'Add to'} favourites" aria-pressed="${favorites.includes(p.id)}">${favorites.includes(p.id)?'♥':'♡'}</button><button class="product-card__quick" data-quick="${p.id}">QUICK VIEW &nbsp; ↗</button></div><div class="product-card__info"><div class="product-card__category">${p.type}</div><h3 class="product-card__name"><button data-quick="${p.id}">${p.name}</button></h3><div class="stockline">${p.code} · ${p.sold?'Sold out':p.available?'In stock':'On request'}</div><div class="product-card__bottom"><span class="product-card__price">${money(p.price)}</span><button class="product-card__add" data-add="${p.id}" ${p.sold?'disabled':''} aria-label="Add ${p.name} to bag">↗</button></div></div></article>`).join(''):`<div class="product-empty"><p>Nothing here, just yet.</p><button id="resetResults">Explore all pieces instead ↗</button></div>`;
$('#resetResults')?.addEventListener('click',()=>{searchQuery='';setFilter('all')})}
function setFilter(filter){activeFilter=filter;$$('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));renderProducts()}

function openModal(name){closeModal(true);currentModal=name;$('#overlay').hidden=false;requestAnimationFrame(()=>$('#overlay').classList.add('is-open'));const el=$(name);el.inert=false;el.classList.add('is-open');el.setAttribute('aria-hidden','false');document.body.classList.add('lock-scroll');if(name==='#searchModal')setTimeout(()=>$('#searchInput').focus(),160)}
function closeModal(instant=false){if(!currentModal)return;if(currentModal==='#checkoutDrawer')resetOrder();const modal=$(currentModal);modal.inert=true;modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');$('#overlay').classList.remove('is-open');setTimeout(()=>{if(!currentModal)$('#overlay').hidden=true},instant?0:350);currentModal=null;document.body.classList.remove('lock-scroll')}

function addToBag(id,size){const product=products.find(p=>p.id===id);if(!product)return;if(product.sold)return toast("This piece is sold out.");const actualSize=size||product.sizes[0];const row=bag.find(x=>x.id===id&&x.size===actualSize);if(!product.sizes.includes(actualSize))return;if(row?.quantity>=20||(!row&&bag.length>=20))return toast('For larger orders, contact GEETAARA on WhatsApp.');if(row)row.quantity++;else bag.push({id,size:actualSize,quantity:1});safeSave('geetaara-bag-v2',bag);updateCounts();renderBag();toast(product.name+' added to your bag ✦')}
function renderBag(){const root=$('#cartItems');root.innerHTML=bag.length?bag.map(x=>{const p=products.find(p=>p.id===x.id);if(!p)return'';return`<div class="bag-item"><img src="${p.image}" alt="${p.name}"><div class="bag-item__details"><small>${p.sold?'SOLD OUT':p.type.toUpperCase()} · ${x.size}</small><strong>${p.name}</strong><span>${money(p.price)}</span><div class="qty"><button data-qty="-1" data-key="${p.id}|${x.size}" aria-label="Decrease quantity">−</button><span>${x.quantity}</span><button data-qty="1" data-key="${p.id}|${x.size}" aria-label="Increase quantity">+</button></div></div><button class="bag-item__remove" data-remove="${p.id}|${x.size}" aria-label="Remove ${p.name}">×</button></div>`}).join(''):`<div class="bag-empty"><span>✧</span><h4>Your bag is waiting.</h4><p>There's something lovely waiting to be discovered.</p></div>`;let total=bag.reduce((sum,x)=>sum+(products.find(p=>p.id===x.id)?.price||0)*x.quantity,0);$('#cartSubtotal').textContent=money(total);$('#checkoutButton').disabled=!bag.length;$('#checkoutButton').style.opacity=bag.length?1:.5}
function openCheckout(){
  if(bag.some(i=>products.find(p=>p.id===i.id)?.sold))return toast('Remove sold-out pieces before checkout.');if(!bag.length){toast('Add an item before continuing.');return}
  resetOrder();renderCheckout();openModal('#checkoutDrawer');
  setTimeout(()=>$('#customerName').focus(),250);
}
function renderCheckout(){
  const valid=bag.filter(x=>products.some(p=>p.id===x.id));
  const total=valid.reduce((sum,x)=>sum+(products.find(p=>p.id===x.id).price*x.quantity),0);
  const root=$('#checkoutItems');
  root.replaceChildren();
  valid.forEach(x=>{
    const p=products.find(p=>p.id===x.id),row=document.createElement('div');
    row.className='order-summary__row';
    const label=document.createElement('span');label.textContent=`${p.name} · ${p.code} · ${x.size} × ${x.quantity}`;
    const amount=document.createElement('strong');amount.textContent=money(p.price*x.quantity);
    row.append(label,amount);root.appendChild(row);
  });
  const shipping=document.createElement('div');shipping.className='order-summary__shipping';shipping.textContent='✳ FREE SHIPPING PAN INDIA';root.appendChild(shipping);
  const totalRow=document.createElement('div');totalRow.className='order-summary__total';
  const label=document.createElement('span');label.textContent='ESTIMATED TOTAL';
  const value=document.createElement('strong');value.textContent=money(total);
  totalRow.append(label,value);root.appendChild(totalRow);
}
function toggleFavorite(id){favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];safeSave('geetaara-favourites-v2',favorites);updateCounts();renderProducts();toast(favorites.includes(id)?'Saved to your favourites ♡':'Removed from your favourites')}
function openQuickView(id){const p=products.find(p=>p.id===id);if(!p)return;$('#quickAdd').disabled=!!p.sold;$('#quickAdd').hidden=!!p.sold;quickProduct=p;quickSize=p.sizes[0];$('#quickImage').src=p.image;$('#quickImage').alt=''+p.name;$('#quickImage').onerror=()=>photoFallback($('#quickImage'));$('#quickCategory').textContent=p.type;$('#quickName').textContent=p.name;$('#quickPrice').textContent=money(p.price);$('#quickDescription').textContent=p.description;$('#quickSizes').innerHTML=p.sizes.map(size=>`<button data-size="${size}" class="${size===quickSize?'active':''}" aria-pressed="${size===quickSize}">${size}</button>`).join('');const specs=$('#specs');specs.replaceChildren();
for(const [label,value] of [['Product code',p.code],['Fabric',p.fabric],['Blouse piece',p.blouse],['Availability',p.sold?'Sold out':p.available?'In stock':'On request']]){
 const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;specs.append(dt,dd)
}
const shades=$('#shadeList');shades.replaceChildren();
if(p.group)for(const item of products.filter(x=>x.group===p.group)){
 const b=document.createElement('button');b.type='button';b.textContent=item.name.split(' / ')[0];b.setAttribute('aria-pressed',String(item===p));
 b.title=item.name+(item.sold?' · Sold out':'');b.onclick=()=>openQuickView(item.id);shades.append(b)
}
$('#quickView').scrollTop=0;updateEnquiry(p);if(currentModal!=='#quickView')openModal('#quickView')}

// A simple cinematic slideshow: actual photos, animated by CSS and JS.
function gotoSlide(n){const list=$$('.hero__model');currentSlide=(n+list.length)%list.length;list.forEach((img,i)=>img.classList.toggle('is-active',i===currentSlide));$('#heroCurrent').textContent=String(currentSlide+1).padStart(2,'0');const progress=$('#heroProgress');progress.style.transition='none';progress.style.width='0%';void progress.offsetWidth;if(!reducedMotion){progress.style.transition='width 8s linear';progress.style.width='100%'}clearInterval(slideTimer);if(!reducedMotion)slideTimer=setInterval(()=>gotoSlide(currentSlide+1),8000)}

// Gold dust canvas. These decorative particles do not represent a 3D garment model.
function initParticles(){if(reducedMotion)return;const canvas=$('#heroParticles');const ctx=canvas.getContext('2d');if(!ctx)return;let dots=[],visible=true,lastFrame=0,w=0,h=0;const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dots=Array.from({length:Math.min(60,Math.floor(w/18))},()=>({x:Math.random()*w,y:Math.random()*h,sz:.4+Math.random()*1.6,speed:.1+Math.random()*.35,alpha:.15+Math.random()*.52,drift:(Math.random()-.5)*.34}))};resize();window.addEventListener('resize',resize,{passive:true});new IntersectionObserver(entries=>visible=entries[0]?.isIntersecting??true).observe($('#home'));function draw(t){requestAnimationFrame(draw);if(!visible||document.hidden||t-lastFrame<32)return;lastFrame=t;ctx.clearRect(0,0,w,h);dots.forEach(d=>{d.y-=d.speed;d.x+=d.drift;if(d.y<0)d.y=h;if(d.x<0)d.x=w;if(d.x>w)d.x=0;ctx.beginPath();ctx.fillStyle=`rgba(245,203,136,${d.alpha})`;ctx.arc(d.x,d.y,d.sz,0,Math.PI*2);ctx.fill()})}requestAnimationFrame(draw)}

function initInteractions(){
  $('#year').textContent=new Date().getFullYear();
  // Loader has a maximum duration and is not tied to network photos or fonts.
  requestAnimationFrame(()=>$('#siteLoader').classList.add('is-gone'));
  renderProducts();renderBag();updateCounts();gotoSlide(0);initParticles();
  $('#heroPrev').addEventListener('click',()=>gotoSlide(currentSlide-1));$('#heroNext').addEventListener('click',()=>gotoSlide(currentSlide+1));
  $('#sortSelect').addEventListener('change',renderProducts);
  $$('.filter').forEach(b=>b.addEventListener('click',()=>{searchQuery='';setFilter(b.dataset.filter)}));
  $$('[data-filter-link]').forEach(a=>a.addEventListener('click',()=>{searchQuery='';setFilter(a.dataset.filterLink);$('#primaryNav').classList.remove('is-open');$('#menuButton').setAttribute('aria-expanded','false')}));
  const inspired=products.find(p=>p.id===27);
  $('#shopLook').textContent='View suit set · '+money(inspired.price)+' ↗';
  $('#shopLook').onclick=()=>openQuickView(inspired.id);
  $('#viewAllButton').addEventListener('click',()=>{searchQuery='';setFilter('all');$('#shop').scrollIntoView({behavior:'smooth'})});
  $('#productGrid').addEventListener('click',e=>{const h=e.target.closest('[data-heart]');if(h){e.stopPropagation();toggleFavorite(Number(h.dataset.heart));return}const q=e.target.closest('[data-quick]');if(q){openQuickView(Number(q.dataset.quick));return}const a=e.target.closest('[data-add]');if(a){const p=products.find(p=>p.id===Number(a.dataset.add));if(p.sizes.length>1)openQuickView(p.id);else addToBag(p.id,p.sizes[0]);return}});
  $('#productGrid').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('product-card__photo')){e.preventDefault();openQuickView(Number(e.target.dataset.quick))}});
  $('#favoritesButton').addEventListener('click',()=>{searchQuery='';setFilter('favorites');$('#shop').scrollIntoView({behavior:'smooth'})});
  $('#bagButton').addEventListener('click',()=>{renderBag();openModal('#cartDrawer')});
  $('#searchButton').addEventListener('click',()=>openModal('#searchModal'));
  $('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchQuery=e.target.value;setFilter('all');closeModal();$('#shop').scrollIntoView({behavior:'smooth'})}});
  $$('[data-search]').forEach(b=>b.addEventListener('click',()=>{searchQuery=b.dataset.search;setFilter('all');closeModal();$('#shop').scrollIntoView({behavior:'smooth'})}));
  $$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal()));$('#overlay').addEventListener('click',()=>closeModal());document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
  $('#quickSizes').addEventListener('click',e=>{const b=e.target.closest('[data-size]');if(!b)return;quickSize=b.dataset.size;$$('#quickSizes button').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b))})});
  $('#quickAdd').addEventListener('click',()=>{if(quickProduct){addToBag(quickProduct.id,quickSize);closeModal()}});
  $('#cartItems').addEventListener('click',e=>{const remove=e.target.closest('[data-remove]');const qty=e.target.closest('[data-qty]');if(!remove&&!qty)return;const [id,size]=(remove?.dataset.remove||qty?.dataset.key).split('|');if(remove)bag=bag.filter(x=>!(x.id===Number(id)&&x.size===size));if(qty){const item=bag.find(x=>x.id===Number(id)&&x.size===size);if(item)item.quantity=Math.min(20,item.quantity+Number(qty.dataset.qty));bag=bag.filter(x=>x.quantity>0)}safeSave('geetaara-bag-v2',bag);updateCounts();renderBag()});
  $('#checkoutButton').addEventListener('click',openCheckout);
  initOrder();
  $('#newsletterForm').addEventListener('submit',e=>{e.preventDefault();toast('Newsletter is a demo — please connect an email provider to enable signups.');e.target.reset()});
  function hideNav(){$('#primaryNav').classList.remove('is-open');$('#menuButton').setAttribute('aria-expanded','false')}
  document.addEventListener('click',e=>{if(!e.target.closest('#primaryNav,#menuButton'))hideNav()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideNav()});
  $('#menuButton').addEventListener('click',()=>{const nav=$('#primaryNav');const opened=nav.classList.toggle('is-open');$('#menuButton').setAttribute('aria-expanded',String(opened))});
  $$('.nav__link').forEach(a=>a.addEventListener('click',()=>{$('#primaryNav').classList.remove('is-open');$('#menuButton').setAttribute('aria-expanded','false')}));
  const header=$('#header');function handleScroll(){header.classList.toggle('is-sticky',window.scrollY>55)}handleScroll();window.addEventListener('scroll',handleScroll,{passive:true});
  // Intersection-based animated section entries.
  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target)}}),{threshold:.1});$$('.reveal').forEach(el=>io.observe(el))}else $$('.reveal').forEach(el=>el.classList.add('in-view'));
  if(!reducedMotion&&window.matchMedia('(pointer:fine)').matches){
    const cursor=$('#cursorHalo');let mx=0,my=0,rx=0,ry=0,seen=false;document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!seen){cursor.style.opacity='.75';seen=true}},{passive:true});function tick(){rx+=(mx-rx)*.15;ry+=(my-ry)*.15;cursor.style.left=rx+'px';cursor.style.top=ry+'px';requestAnimationFrame(tick)}requestAnimationFrame(tick);document.addEventListener('pointerover',e=>cursor.classList.toggle('is-hover',!!e.target.closest('a,button,.product-card__photo')));
    const hero=$('#home');hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();const x=(e.clientX/r.width-.5)*14;const y=(e.clientY/r.height-.5)*8;$('#heroStage').style.transform=`translate3d(${x}px,${y}px,0)`},{passive:true});hero.addEventListener('pointerleave',()=>$('#heroStage').style.transform='translate3d(0,0,0)');
    $$('.tilt-card').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(1200px) rotateY(${x*11}deg) rotateX(${-y*9}deg) translateY(-5px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});
  }
}
document.addEventListener('DOMContentLoaded',initInteractions);

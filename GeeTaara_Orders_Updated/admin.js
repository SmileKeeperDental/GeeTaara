'use strict';
const $=id=>document.getElementById(id),money=n=>'₹'+n.toLocaleString('en-IN');
let data,timer;
function notice(msg){clearTimeout(timer);$('notice').textContent=msg;timer=setTimeout(()=>$('notice').textContent='',6500)}
function signed(ok){$('setup').hidden=true;$('login').hidden=ok;$('desk').hidden=$('logout').hidden=!ok;if(!ok){data=null;$('rows').replaceChildren();$('pieces').replaceChildren()}}
async function api(path,b){
 const r=await fetch('/api/'+path,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(r.status===401&&r.headers.get('content-type')?.includes('application/json')){signed(false);throw Error(path==='login'?'Check your username and password.':'Please sign in.')}
 if(!r.ok)throw Error(r.status===429?'Too many attempts. Wait a minute.':r.status===409?'Order changed. Refresh before editing.':path==='add'?'Check your photo and use plain names, colours and fabrics.':'Could not save. Check the connection and try again.');
 return r.json()
}
async function run(fn,button){if(button)button.disabled=true;try{await fn()}catch(e){notice(e.message)}finally{if(button)button.disabled=false}}
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function choices(values,value){const s=document.createElement('select');for(const v of values)s.add(new Option(v,v,false,v===value));return s}
function field(parent,label,input){const l=node('label',label);l.append(input);parent.append(l);return input}
function render(){
 const box=$('rows'),q=$('search').value.toLowerCase().trim(),f=$('filter').value;
 box.replaceChildren();
 for(const o of data.orders){
  const d=o.details;
  if(![o.status,o.payment,'All orders'].includes(f)||![o.ref,d.Name,d.Phone].join(' ').toLowerCase().includes(q))continue;
  const card=document.createElement('details'),title=node('summary',[o.ref,d.Name,money(o.total),o.payment,o.status].join('  ·  '));
  card.append(title,node('p',new Date(o.created).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST · '+d.speed+'\n'+[d.Phone,d.Email].filter(Boolean).join(' · ')+'\n'+[d.Address,d.City,d.State,d.Pincode].join(', ')+'\n'+d.Note),node('p',o.lines.map(i=>i.name+' (GT-'+String(i.id).padStart(4,'0')+') · '+i.size+' · '+i.quantity+' × '+money(i.price)).join('\n')));
  const form=document.createElement('form');form.className='row';
  const status=field(form,'Order status',choices(data.statuses,o.status)),payment=field(form,'Payment',choices(data.payments,o.payment)),tracking=field(form,'Courier / tracking ID',document.createElement('input'));
  tracking.value=o.tracking;tracking.maxLength=120;
  const save=node('button','Save changes');form.append(save);
  form.onsubmit=e=>{e.preventDefault();run(async()=>{
   await api('update',{ref:o.ref,status:status.value,payment:payment.value,tracking:tracking.value,version:o.version});
   await load();notice('Updated '+o.ref)
  },save)};
  card.append(form);box.append(card)
 }
 if(!box.children.length)box.append(node('p',data.orders.length?'No matching orders.':'No orders yet. Checkout requests will appear here.'))
}
async function load(){
 data=await api('dashboard');signed(true);
 $('count').textContent=data.orders.length;$('paid').textContent=data.paid;$('revenue').textContent=money(data.revenue);$('cancelled').textContent=data.orders.filter(o=>o.status==='Cancelled').length;
 if(!$('filter').length)for(const s of ['All orders',...data.statuses,...data.payments])$('filter').add(new Option(s,s));
 loadCommunity();render();$('pieces').replaceChildren();
 for(const p of [...data.products].reverse()){
  const div=document.createElement('div');div.className='piece';
  const img=new Image();img.loading="lazy";img.src='/'+p.image.replace(/^\//,'');img.alt=p.name;div.append(img);
  const old=p.sold?'Sold out':p.available?'In stock':'On request';
  const select=field(div,p.code+' · '+p.name+' · '+money(p.price),choices(['In stock','On request','Sold out'],old));
  select.onchange=()=>run(async()=>{try{await api('stock',{id:p.id,state:select.value});await load();notice('Stock updated')}catch(e){select.value=old;throw e}},select);
  const edit=node('button','Edit');edit.onclick=()=>editPiece(p);div.append(edit);
  $('pieces').append(div)
 }
}
function tab(stock){$('social').hidden=true;$('socialTab').classList.remove('active');$('stock').hidden=!stock;$('orders').hidden=stock;$('stockTab').classList.toggle('active',stock);$('ordersTab').classList.toggle('active',!stock)}
$('stockTab').onclick=()=>tab(true);$('ordersTab').onclick=()=>tab(false);tab(false);
$('search').oninput=$('filter').onchange=render;
$('refresh').onclick=()=>run(load);
$('login').onsubmit=e=>{e.preventDefault();run(async()=>{await api('login',Object.fromEntries(new FormData($('login'))));$('login').reset();notice('');await load()},e.submitter)};
$('logout').onclick=()=>run(async()=>{await api('logout',{});location.reload()});
$('upload').onsubmit=e=>{e.preventDefault();run(async()=>{
 const {file,name,fabric,colour,price,blouse,description}=Object.fromEntries(new FormData($('upload')));
 if(file.size>12000000||!['image/png','image/webp','image/jpeg'].includes(file.type))throw Error('Choose a JPEG, PNG or WebP under 12 MB.');
 const bitmap=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
 c.width=bitmap.width*k;c.height=bitmap.height*k;
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);bitmap.close();
 await api('add',{name,fabric,colour,blouse,description,price:Number(price),photo:c.toDataURL('image/jpeg',.87).split(',')[1]});$('upload').reset();await load();notice('Published in Available stock.')
},e.submitter)};
const localMode=['localhost','127.0.0.1'].includes(location.hostname);
const modeText=localMode?'Local store · Only orders saved on this computer appear here.':'Store · '+location.host;
$('mode').textContent=$('scope').textContent=modeText;
async function connect(){
 if(location.protocol==='file:'){
  $('setupTitle').textContent='Start the store to see orders';
  $('reason').textContent='You opened the admin file directly. Follow these steps to connect to your local order database.';
  $('offline').hidden=false;return
 }
 $('localSteps').hidden=!localMode;
 $('retry').hidden=true;
 try{await load()}catch(e){
  if(!$('login').hidden)return;
  $('setupTitle').textContent='Store server unavailable';
  $('reason').textContent='The order service did not respond correctly. Check that the server is running and that this is the correct shop address.';
  $('retry').hidden=false;
 }
}
$('retry').onclick=connect;
connect();

$('socialTab').onclick=()=>{tab(false);$('orders').hidden=true;$('ordersTab').classList.remove('active');$('social').hidden=false;$('socialTab').classList.add('active')};
function loadCommunity(){
 const c=data.community;
 $('newBlouse').replaceChildren(...data.blouseOptions.slice(0,4).map(v=>new Option(v,v)));
 $('galleryForm').elements.handle.value=c.handle;$('slots').replaceChildren();
 c.gallery.forEach((id,i)=>{
  const s=document.createElement('select');s.name='item';
  for(const p of data.products)s.add(new Option(p.code+' · '+p.name,p.id,false,p.id===id));
  field($('slots'),'Photo '+(i+1),s)
 });
 $('published').replaceChildren();
 for(const r of c.reviews){
  const p=node('p',r.author+' · '+r.rating+'/5 · '+r.body+' '),del=node('button','Unpublish');
  del.onclick=()=>run(async()=>{await api('review',{remove:r.id});await load()},del);
  p.append(del);$('published').append(p)
 }
}
$('reviewForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);run(async()=>{await api('review',{author:f.get('author'),rating:Number(f.get('rating')),body:f.get('body'),permission:f.has('permission')});e.target.reset();await load();notice('Review published')},e.submitter)};
$('galleryForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),gallery=f.getAll('item').map(Number);if(new Set(gallery).size!==6)return notice('Choose six different products.');run(async()=>{await api('social',{handle:f.get('handle'),gallery});await load();notice('Gallery saved')},e.submitter)};
function editPiece(p){
 const dlg=document.createElement('dialog'),f=document.createElement('form');dlg.append(f);document.body.append(dlg);
 f.append(node('h2','Edit '+p.code));
 for(const k of ['name','price','fabric','description']){
  const input=field(f,k[0].toUpperCase()+k.slice(1),document.createElement(k==='description'?'textarea':'input'));
  input.name=k;input.value=p[k];input.required=true;input.maxLength=k==='description'?600:150;
  if(k==='price'){input.type='number';input.min=1;input.max=1000000}
 }
 field(f,'Blouse piece',choices(data.blouseOptions,p.blouse)).name='blouse';
 const cancel=node('button','Cancel');cancel.type='button';cancel.onclick=()=>dlg.close();
 const warning=node('p','');f.append(warning,node('button','Save'),cancel);
 f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));try{await api('edit',{...b,id:p.id,price:Number(b.price)});dlg.close();await load();notice('Product updated')}catch{warning.textContent='Check the price, name and fabric. Use plain text without special symbols.'}};
 dlg.onclose=()=>dlg.remove();dlg.showModal()
}

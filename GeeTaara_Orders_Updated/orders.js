'use strict';
const shopPhone='918296088056';
const chatLink=message=>'https://wa.me/'+shopPhone+'?text='+encodeURIComponent(message);
const fields=['Name','Phone','Email','Address','City','State','Pincode','Note'];
let draftKey="", draftRef="";
let snapshot=null, automatic=false, submitting=false;
function updateEnquiry(p){
 $('#askGeeta').href=chatLink('Hello GEETAARA, I have a question about '+p.name+' ('+p.code+'). Could you confirm availability and sizing?');
}
function details(){
 const data={};for(const key of fields)data[key]=$('#customer'+key).value.trim();
 data.speed=$('#shippingSpeed').value;return data;
}
function setReview(on){
 $('#deliveryFields').hidden=on;$('#reviewPanel').hidden=!on;
 $('#orderStep').textContent=on?'STEP 3 OF 3 · REVIEW':'STEP 2 OF 3 · DELIVERY';
 $('#orderForm').scrollTop=0;
}
function resetOrder(){
 snapshot=null;setReview(false);$('#displayRef').textContent='';
 $('#orderStatus').textContent='';$('#deliveryText').textContent='';
 $('#manualOrder').hidden=false;$('#finishOrder').hidden=true;$('#newRequest').hidden=true;
 $('#editDelivery').hidden=false;$('#autoOrder').hidden=!automatic;
 for(const id of ['orderTotal','orderItemDetails','orderReference'])$('#'+id).value='';
}
function review(e){
 e.preventDefault();
 if(!bag.length||!bag.every(validRow)||submitting||snapshot)return;
 const form=$('#orderForm');
 for(const k of fields){const field=$('#customer'+k);field.value=field.value.trim();field.setCustomValidity('')}
 const d=details();
 if(!/^(?:\+?91)?[6-9]\d{9}$/.test(d.Phone.replace(/[ ()-]/g,'')))$('#customerPhone').setCustomValidity('Enter an Indian mobile number, with or without +91.');
 if(d.Address.length<5)$('#customerAddress').setCustomValidity('Please include the house or flat number and street.');
 if(!form.reportValidity()||form.elements.namedItem('_honey').value)return;
 const key=JSON.stringify([bag,d]);
 if(key!==draftKey){
  draftKey=key;
  draftRef='GT-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
 }
 const ref=draftRef;
 let total=0;
 const lines=bag.map((i,n)=>{
  const p=products.find(p=>p.id===i.id);
  total+=p.price*i.quantity;
  return (n+1)+'. '+p.name+' ('+p.code+')\n   '+i.size+' · '+i.quantity+' × '+money(p.price)+' = '+money(p.price*i.quantity);
 });
 const clean=v=>v.replace(/\s+/g,' ').trim();
 const address=[clean(d.Address),clean(d.City)+', '+clean(d.State)+' – '+d.Pincode,'India'].join('\n');
 const contact=['Name: '+clean(d.Name),'Mobile: '+d.Phone,d.Email?'Email: '+d.Email:''].filter(Boolean).join('\n');
 const summary=['*GEETAARA | Order request*','Order ID: '+ref,'','*Items*',...lines,'','*Estimated total: '+money(total)+'*','Shipping: Free within India','Preferred delivery: '+d.speed].join('\n');
 const full=[summary,'','*Customer*',contact,'','*Deliver to*',address,...(d.Note?['','Notes: '+clean(d.Note)]:[]),'','Please confirm stock, delivery and the amount payable.'].join('\n');
 $('#deliveryText').textContent=contact+'\n'+address+'\n'+d.speed+(d.Note?'\nNotes: '+clean(d.Note):'');
 $('#displayRef').textContent='Order ID · '+ref;
 $('#orderItemDetails').value=lines.join('\n');$('#orderReference').value=ref;$('#orderTotal').value=String(total);
 snapshot={ref,summary,full,items:bag.map(({id,size,quantity})=>({id,size,quantity})),details:d,consent:true};
 $('#autoOrder').hidden=!automatic;
 setReview(true);$('#editDelivery').focus({preventScroll:true});

}
async function copyFull(){
 if(!snapshot)return;
 try{await navigator.clipboard.writeText(snapshot.full);$('#orderStatus').textContent='Order copied. Paste it in the WhatsApp conversation and tap Send.';return true}
 catch{$('#orderStatus').textContent='Select and copy the text below, then paste it into WhatsApp.\n'+snapshot.full;return false}
}
async function autoSend(){
 if(!snapshot||submitting)return;
 const active=snapshot;submitting=true;
 $('#autoOrder').disabled=true;$('#manualOrder').hidden=true;$('#editDelivery').hidden=true;$('#orderStatus').textContent='Sending your request…';
 try{
  const {ref,details,items,consent}=active;
  const response=await fetch('/api/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref,details,items,consent}),signal:AbortSignal.timeout(18000)});
  if(!response.ok||(await response.json()).accepted!==true)throw Error();
  if(snapshot!==active){toast('Request sent · '+ref);return}
  $('#orderStatus').textContent='Request submitted · '+ref+'\nOur GEETAARA team will confirm your order. No payment has been taken.';
  $('#autoOrder').hidden=true;$('#finishOrder').hidden=false;$('#orderForm').reset();
  draftKey='';draftRef='';bag=[];safeSave('geetaara-bag-v2',bag);updateCounts();renderBag();snapshot=null;
 }catch{
  if(snapshot===active){$('#orderStatus').textContent='Delivery unconfirmed. Please check with our GEETAARA team on WhatsApp using '+active.ref+' before resending.';$('#manualOrder').hidden=false;$('#editDelivery').hidden=false}
 }finally{submitting=false;$('#autoOrder').disabled=false}
}
async function sendRequest(action){
 if(!snapshot||submitting)return;
 if(typeof hostedShop==='undefined')return action();
 const {ref,details,items,consent}=snapshot;
 submitting=true;
 const win=window.open('about:blank','_blank');
 if(win)win.opener=null;
 $('#orderStatus').textContent='Checking availability…';
 try{
  const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ref,details,items,consent}),signal:AbortSignal.timeout(15000)});
  if(snapshot?.ref!==ref){win?.close();return}
  if(!r.ok)throw Error(r.status===409?'Availability changed. Reload the shop and check your bag.':'Unable to save your request. Please try again or contact GEETAARA.');
  action(win);
 }catch(e){win?.close();$('#orderStatus').textContent=e.message||'Please try again.'}
 finally{submitting=false}
}
function initOrder(){
 const form=$('#orderForm');
 form.addEventListener('submit',review);
 form.addEventListener('input',e=>e.target.setCustomValidity(''));
 $('#backBag').onclick=()=>openModal('#cartDrawer');
 $('#editDelivery').onclick=()=>{resetOrder();$('#customerName').focus()};
 $('#finishOrder').onclick=()=>closeModal();
 $('#copyOrder').onclick=copyFull;
 $('#submitOrder').onclick=()=>{if(snapshot&&form.reportValidity())sendRequest(win=>{win?.close();$('#newRequest').hidden=false;const target=form.target;if(typeof hostedShop!=='undefined')form.target='_self';try{HTMLFormElement.prototype.submit.call(form)}finally{form.target=target}})};
 $('#sendWA').onclick=()=>sendRequest(win=>{
  const go=url=>{if(win&&!win.closed)win.location.replace(url);else if(typeof hostedShop!=='undefined')location.assign(url);else window.open(url,'_blank','noopener,noreferrer')};
  if(!snapshot)return;
  $('#newRequest').hidden=false;const url=chatLink(snapshot.full);
  if(url.length>1900){
   const ref=snapshot.ref;
   copyFull().then(ok=>{if(ok&&snapshot?.ref===ref)$('#orderStatus').textContent='Your long order was copied. Paste it into the chat and tap Send.'});
   go(chatLink('GEETAARA order '+ref+' · Full details follow.'));return
  }
  go(url);
  $('#orderStatus').textContent='Tap Send in WhatsApp to finish. If it did not open, copy your order and message +91 82960 88056.';
 });
 $('#autoOrder').onclick=autoSend;
 $('#newRequest').onclick=()=>{
  if(!snapshot)return;
  draftKey='';draftRef='';form.reset();closeModal();
  bag=[];safeSave('geetaara-bag-v2',bag);updateCounts();renderBag();
  toast('Ready for a new order.');
 };
 if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){
  fetch('/api/status',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(v?.automatic===true){automatic=true;$('#autoOrder').hidden=false}}).catch(()=>{});
 }
}

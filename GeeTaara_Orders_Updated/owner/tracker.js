'use strict';
const get=id=>document.getElementById(id),key='geetaara-received-v1',states=['Received','Confirmed','Fulfilled','Cancelled'];
const records=new Map();
const dateNow=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
function loadRows(csv){
 for(const row of csv.split(/\r?\n/)){
  const [id,day,status]=row.split(',');
  if(/^GT-[A-F0-9]{12}$/.test(id)&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&states.includes(status)&&!records.has(id))records.set(id,{day,status});
 }
}
const backup=()=>['Order ID,Recorded,Status',...Array.from(records,([id,v])=>[id,v.day,v.status].join(','))].join('\r\n');
function render(msg){
 get('msg').textContent=msg;
 try{localStorage.setItem(key,backup())}catch{get('msg').textContent+=' Storage unavailable. Export a CSV before closing.'}
 get('total').textContent=records.size;
 for(const state of states.slice(1))get(state.toLowerCase()).textContent=[...records.values()].filter(v=>v.status===state).length;
 get('rows').replaceChildren();
 for(const [id,v] of [...records].reverse()){
  const row=document.createElement('article'),name=document.createElement('b'),day=document.createElement('small'),select=document.createElement('select'),del=document.createElement('button');
  name.textContent=id;day.textContent=v.day;select.setAttribute('aria-label','Status for '+id);
  for(const state of states)select.add(new Option(state,state,false,state===v.status));
  select.onchange=()=>{v.status=select.value;render('Updated '+id)};
  del.textContent='Remove';del.onclick=()=>{if(confirm('Remove '+id+' from the record?')){records.delete(id);render('Removed '+id)}};
  row.append(name,day,select,del);get('rows').append(row);
 }
}
try{loadRows(localStorage.getItem(key)||'')}catch{}
render('');
get('add').onclick=()=>{
 const ids=get('paste').value.toUpperCase().match(/\bGT-[0-9A-F]{12}\b/g)||[],before=records.size;
 if(!ids.length){get('msg').textContent='No valid GeeTaara order ID found.';return}
 for(const id of ids)if(!records.has(id))records.set(id,{day:dateNow(),status:'Received'});
 get('paste').value='';render((records.size-before)+' new order(s) recorded. Duplicate IDs ignored.');
};
get('save').onclick=()=>{
 const a=document.createElement('a');a.download='GeeTaara-orders-'+dateNow()+'.csv';
 a.href=URL.createObjectURL(new Blob([backup()],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
get('load').onclick=()=>get('file').click();
get('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const before=records.size;loadRows(await file.text());render((records.size-before)+' record(s) imported. Existing statuses kept.');e.target.value='';
};

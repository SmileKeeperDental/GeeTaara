'use strict';
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const products=require('./catalog');
const {ADMIN_PASSWORD,DATA_DIR,SHOP_ORIGIN}=process.env;
if(!ADMIN_PASSWORD||ADMIN_PASSWORD.length<16||!DATA_DIR||!SHOP_ORIGIN||new URL(SHOP_ORIGIN).origin!==SHOP_ORIGIN||!/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(SHOP_ORIGIN))throw Error('Set ADMIN_PASSWORD, DATA_DIR and SHOP_ORIGIN as described in README.md');
process.umask(0o077);
fs.mkdirSync(DATA_DIR,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(DATA_DIR,'shop.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS requests(ref TEXT PRIMARY KEY,created INTEGER,details TEXT,lines TEXT,total INTEGER,payment TEXT DEFAULT 'Unpaid',status TEXT DEFAULT 'New request',tracking TEXT DEFAULT '',version INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS edits(id INTEGER PRIMARY KEY, info TEXT);
CREATE TABLE IF NOT EXISTS content(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS stock(id INTEGER PRIMARY KEY,state TEXT);
CREATE TABLE IF NOT EXISTS extras(id INTEGER PRIMARY KEY,info TEXT,photo BLOB);`);
// Apply this catalogue update once. Later dashboard edits remain authoritative.
db.exec('CREATE TABLE IF NOT EXISTS releases(version TEXT PRIMARY KEY); BEGIN IMMEDIATE');
if(db.prepare('INSERT OR IGNORE INTO releases VALUES (?)').run('portrait-collection-v1').changes){
 for(const id of [3,4,9,10,11,15,16,25,26]){
  const item=products.find(p=>p.id===id);
  const row=db.prepare('SELECT info FROM edits WHERE id=?').get(id);
  if(row){
   const edit=JSON.parse(row.info);
   edit.price=item.price;
   if([3,4,11,15].includes(id))for(const key of ['name','fabric','description','type'])edit[key]=item[key];
   if(id===9)edit.type=item.type;
   db.prepare('UPDATE edits SET info=? WHERE id=?').run(JSON.stringify(edit),id);
  }
  if(item.available)db.prepare("UPDATE stock SET state='In stock' WHERE id=?").run(id);
 }
}
db.exec('COMMIT');
for(const row of db.prepare('SELECT info FROM extras').all())products.push(JSON.parse(row.info));
for(const row of db.prepare('SELECT * FROM edits').all()){
 const p=products.find(x=>x.id===row.id);if(p)Object.assign(p,JSON.parse(row.info));
}
function defaults(p){
 p.code='GT-'+String(p.id).padStart(4,'0');
 p.fabric??=p.type;p.blouse??='Inclusion to be confirmed';
}
products.forEach(defaults);
const blouseOptions=['Inclusion to be confirmed','Included · unstitched','Included · stitched','Not included','Blouse only','Not applicable'];
function community(){
 const data={reviews:[],handle:'',gallery:[1,3,2,16,18,17]};
 for(const r of db.prepare('SELECT * FROM content').all())data[r.key]=JSON.parse(r.value);
 return data
}
function save(key,v){db.prepare('INSERT OR REPLACE INTO content VALUES(?,?)').run(key,JSON.stringify(v))}
function set(p,state){p.sold=state==='Sold out';p.available=state==='In stock'}
for(const row of db.prepare('SELECT * FROM stock').all()){const p=products.find(p=>p.id===row.id);if(p)set(p,row.state)}
const salt=crypto.randomBytes(16),hash=crypto.scryptSync(ADMIN_PASSWORD,salt,64);
const sessions=new Map();
setInterval(()=>{for(const [k,t] of sessions)if(t<Date.now())sessions.delete(k)},60000).unref();
const cookie=SHOP_ORIGIN.startsWith('https:')?'__Host-gt':'gt';
function token(req){return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)}
function auth(req){return sessions.get(token(req))>Date.now()}
function login(req,res,b){
 if(b.user!=='geeta'||typeof b.password!=='string'||b.password.length>256||!crypto.timingSafeEqual(hash,crypto.scryptSync(b.password,salt,64)))return false;
 sessions.delete(token(req));
 const id=crypto.randomBytes(32).toString('hex');sessions.set(id,Date.now()+28800000);
 res.setHeader('Set-Cookie',cookie+'='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'+(cookie==='gt'?'':'; Secure'));
 return true;
}
function record(b){
 const lines=b.items.map(({id,size,quantity})=>{
  const p=products.find(p=>p.id===id);
  if(p.sold)throw Error();
  return {id,size,quantity,name:p.name,price:p.price};
 });
 const details=JSON.stringify(Object.fromEntries(['Name','Phone','Email','Address','City','State','Pincode','Note','speed'].map(k=>[k,b.details[k].trim()])));
 const items=JSON.stringify(lines);
 const r=db.prepare('INSERT OR IGNORE INTO requests(ref,created,details,lines,total) VALUES(?,?,?,?,?)').run(b.ref,Date.now(),details,items,lines.reduce((n,i)=>n+i.price*i.quantity,0));
 return !!r.changes||!!db.prepare('SELECT 1 FROM requests WHERE ref=? AND details=? AND lines=?').get(b.ref,details,items);
}
const statuses=['New request','Confirmed','Handed to courier','Dispatched','Delivered','Cancelled'],payments=['Unpaid','Paid','Refunded'];
function dashboard(){
 const orders=db.prepare('SELECT * FROM requests ORDER BY created DESC').all().map(o=>({...o,details:JSON.parse(o.details),lines:JSON.parse(o.lines)}));
 const sales=orders.filter(o=>o.payment==='Paid'&&o.status!=='Cancelled');
 return {community:community(),blouseOptions,statuses,payments,orders,revenue:sales.reduce((a,o)=>a+o.total,0),paid:sales.length,products};
}
function admin(url,req,b,reply){
 if(url==='/api/logout'){sessions.delete(token(req));return reply(200)}
 if(url==='/api/update'){
  if(!statuses.includes(b.status)||!payments.includes(b.payment)||typeof b.tracking!=='string'||b.tracking.length>120)return reply(400);
  const r=db.prepare('UPDATE requests SET payment=?,status=?,tracking=?,version=version+1 WHERE ref=? AND version=?').run(b.payment,b.status,b.tracking,b.ref,b.version);
  return reply(r.changes?200:409)
 }
 if(url==='/api/social'){
  if(typeof b.handle!=='string'||!/^[a-zA-Z0-9_.]{0,30}$/.test(b.handle)||!Array.isArray(b.gallery)||b.gallery.length!==6||new Set(b.gallery).size!==6||b.gallery.some(id=>!products.some(p=>p.id===id)))return reply(400);
  save('handle',b.handle);save('gallery',b.gallery);return reply(200)
 }
 if(url==='/api/review'){
  const list=community().reviews;
  if(b.remove){save('reviews',list.filter(r=>r.id!==b.remove));return reply(200)}
  if(b.permission!==true||!Number.isInteger(b.rating)||b.rating<1||b.rating>5||typeof b.author!=='string'||!b.author.trim()||b.author.length>50||typeof b.body!=='string'||!b.body.trim()||b.body.length>550||list.length>=30)return reply(400);
  save('reviews',[{id:crypto.randomUUID(),body:b.body.trim(),rating:b.rating,author:b.author.trim()},...list]);return reply(200)
 }
 if(url==='/api/edit'){
  const p=products.find(p=>p.id===b.id);
  if(!p||![b.name,b.fabric].every(s=>typeof s==='string'&&/^[\p{L}\p{M}\p{N} .,·%()/–-]{1,150}$/u.test(s)&&s.trim())||!blouseOptions.includes(b.blouse)||!Number.isInteger(b.price)||b.price<1||b.price>1000000||typeof b.description!=='string'||b.description.length>600)return reply(400);
  const edit={name:b.name.trim(),fabric:b.fabric.trim(),blouse:b.blouse,description:b.description.trim(),price:b.price};
  if(p.type===p.fabric)edit.type=edit.fabric;
  db.prepare('INSERT OR REPLACE INTO edits VALUES(?,?)').run(p.id,JSON.stringify(edit));Object.assign(p,edit);return reply(200)
 }
 if(url==='/api/stock'){
  const p=products.find(p=>p.id===b.id);
  if(!p||!['Sold out','In stock','On request'].includes(b.state))return reply(400);
  db.prepare('INSERT OR REPLACE INTO stock VALUES (?,?)').run(p.id,b.state);
  set(p,b.state);return reply(200)
 }
 if(url==='/api/add'){
  if(![b.name,b.fabric,b.colour].every(s=>typeof s==='string'&&/^[\p{L}\p{N}\p{M} .,()/–-]{1,70}$/u.test(s)&&s.trim())||!Number.isInteger(b.price)||b.price<1||b.price>1000000||typeof b.photo!=='string')return reply(400);
  const photo=Buffer.from(b.photo,'base64');
  if(photo.length>2000000||photo.toString('hex',0,3)!=='ffd8ff'||photo.toString('hex',photo.length-2)!=='ffd9')return reply(400);
  const id=Math.max(999,...products.map(p=>p.id))+1;
  const p={id,name:b.name.trim()+' · '+b.colour.trim(),type:b.fabric.trim(),category:'saree',price:b.price,description:b.colour+' · '+b.fabric,image:'/photos/'+id,badge:'IN STOCK',available:true,tags:['saree',b.colour],sizes:['Free Size']};
  defaults(p);
  if(blouseOptions.includes(b.blouse))p.blouse=b.blouse;
  if(typeof b.description==='string'&&b.description.trim()&&b.description.length<=600)p.description=b.description.trim();
  db.prepare('INSERT INTO extras VALUES(?,?,?)').run(id,JSON.stringify(p),photo);
  products.push(p);return reply(201)
 }
 return reply(404)
}
module.exports={community,auth,login,record,admin,dashboard,photo:id=>db.prepare('SELECT photo FROM extras WHERE id=?').get(id)?.photo};

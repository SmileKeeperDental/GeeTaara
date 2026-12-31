// Optional server. Only allowlisted storefront files are public.
// Run behind an HTTPS proxy with request limits. Credentials belong in the host environment.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const catalogue=require('./catalog.js');
const env=process.env;
const shop=require('./db.cjs');
const enabled=!!(env.WA_TOKEN&&/^\d+$/.test(env.WA_PHONE_ID||'')&&/^v\d+\.\d+$/.test(env.WA_VERSION||'')&&/^[a-z0-9_]+$/.test(env.WA_TEMPLATE||'')&&env.SHOP_ORIGIN?.startsWith('https://'));
const rules={Name:100,Phone:20,Email:160,Address:500,City:100,State:100,Pincode:6,Note:500,speed:40};
function validate(input,template=true){
 if(input?.consent!==true||typeof input.ref!=='string'||!/^GT-[0-9A-F]{12}$/.test(input.ref)||!Array.isArray(input.items)||!input.items.length||input.items.length>20)throw Error();
 const d={};
 for(const [key,max] of Object.entries(rules)){
  const val=input.details?.[key];
  if(typeof val!=='string'||val.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(val))throw Error();
  d[key]=val.trim().replace(/\s+/g,' ');
  if(!d[key]&&!['Note','Email'].includes(key))throw Error();
 }
 if(d.Name.length<2||d.Address.length<5||!['Express — same day','Next day — 1 day','Standard — 2 days'].includes(d.speed)||!/^([+]?(91))?[6-9]\d{9}$/.test(d.Phone.replace(/[ ()-]/g,''))||!/^\d{6}$/.test(d.Pincode)||d.Pincode.startsWith('0')||d.Email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.Email))throw Error();
 let total=0;const seen=new Set();
 const lines=input.items.map(i=>{
  const p=catalogue.find(p=>p.id===i.id);
  if(!p||!p.sizes.includes(i.size)||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>20||seen.has(i.id+'|'+i.size))throw Error();
  seen.add(i.id+'|'+i.size);total+=p.price*i.quantity;
  return p.name+' '+p.code+' '+i.size+' x'+i.quantity;
 });
 const info=[input.ref,lines.join(', ')+' / INR '+total,d.speed,[d.Name,d.Phone,d.Email].filter(Boolean).join(' / '),[d.Address,d.City,d.State,d.Pincode].join(', '),d.Note||'None'];
 if(template&&info.join('').length>850)throw Error();
 return info;
}
const attempts=new Map(),submitted=new Map();
function rate(key,max){
 let a=attempts.get(key);
 if(!a||Date.now()>a.until){a={count:0,until:Date.now()+60000};attempts.set(key,a)}
 return ++a.count<=max;
}
setInterval(()=>{for(const [k,v] of attempts)if(v.until<Date.now())attempts.delete(k);for(const [k,v]of submitted)if(v.until<Date.now())submitted.delete(k)},60000).unref();
async function notify(values){
 const r=await fetch('https://graph.facebook.com/'+env.WA_VERSION+'/'+env.WA_PHONE_ID+'/messages',{
  method:'POST',headers:{Authorization:'Bearer '+env.WA_TOKEN,'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
  body:JSON.stringify({messaging_product:'whatsapp',to:'918296088056',type:'template',template:{name:env.WA_TEMPLATE,language:{code:env.WA_LANGUAGE||'en_US'},components:[{type:'body',parameters:values.map(text=>({type:'text',text}))}]}})
 });
 if(!r.ok||!(await r.json()).messages?.[0]?.id)throw Error();
}
const publicFiles=new Set(['/community.js','/shipping.html','/returns.html','/privacy.html','/terms.html','/admin.html','/admin.js','/admin.css','/index.html','/styles.css','/script.js','/orders.js','/catalog.js',...fs.readdirSync(path.join(__dirname,'assets')).filter(x=>!/^(?:card-)?(?:black|orange|bloom-drape|bloom-original|white-real|maroon-real|geeta-founder-original|floral|geeta-story-ivory|pastels|pink|coral-petal)\./i.test(x)&&/^[\w.-]+\.(woff2|webp|jpeg|png|svg)$/.test(x)).map(x=>'/assets/'+x)]);
const mime={'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpeg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer({maxHeaderSize:8192,requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action https://formsubmit.co; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 res.setHeader('Cache-Control',req.url.startsWith('/assets/')?'public, max-age=86400':'no-store');
 function reply(status,data={}){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 const url=req.url.split('?')[0]||'/';
 if(req.method==='GET'||req.method==='HEAD'){
  if(url==='/api/community')return reply(200,shop.community());
  if(url==='/api/status')return reply(200,{automatic:enabled});
  if(url==='/api/dashboard')return shop.auth(req)?reply(200,shop.dashboard()):reply(401);
  if(url==='/catalog.js'){
   res.setHeader('Content-Type',mime['.js']);
   return res.end('const hostedShop=true,products='+JSON.stringify(catalogue)+';');
  }
  if(/^\/photos\/\d+$/.test(url)){
   const photo=shop.photo(Number(url.slice(8)));if(!photo)return reply(404);
   res.setHeader('Content-Type','image/jpeg');return res.end(photo)
  }
  const file=url==='/'?'/index.html':url==='/admin'||url==='/admin/'?'/admin.html':url;
  if(!publicFiles.has(file))return reply(404);
  res.setHeader('Content-Type',mime[path.extname(file)]);
  return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
 }
 if(req.method!=='POST')return reply(405);
 if(req.headers.origin!==env.SHOP_ORIGIN||req.headers['content-type']?.split(';')[0]!=='application/json')return reply(403);
 const order=url==='/api/requests'||(url==='/api/order'&&enabled);
 if(!order&&url!=='/api/login'&&!shop.auth(req))return reply(401);
 if(url==='/api/login'&&!rate('login',8)||order&&(!rate(req.socket.remoteAddress,20)||!rate('global',60)))return reply(429);
 try{
  const buffers=[];let size=0;
  for await(const part of req){size+=part.length;if(size>(url==='/api/add'?2800000:16000))return reply(413);buffers.push(part)}
  const b=JSON.parse(Buffer.concat(buffers).toString('utf8'));
  if(url==='/api/login')return reply(shop.login(req,res,b)?200:401);
  if(!order)return shop.admin(url,req,b,reply);
  const values=validate(b,url==='/api/order');
  if(b.items.some(i=>catalogue.find(p=>p.id===i.id).sold)||!shop.record(b))return reply(409);
  if(url==='/api/requests')return reply(201,{accepted:true});
  if(submitted.has(b.ref))return reply(409);
  submitted.set(b.ref,{until:Date.now()+3600000});
  try{await notify(values);return reply(202,{accepted:true})}catch{return reply(502)}
 }catch{return reply(400)}
});
if(require.main===module)server.listen(Number(env.PORT||3000),env.HOST||'127.0.0.1',()=>{
 if(process.platform==='win32'&&env.OPEN_LOCAL_ADMIN==='1'&&env.HOST==='127.0.0.1'&&env.PORT==='3000'){
  require('node:child_process').spawn('explorer.exe',['http://127.0.0.1:3000/admin'],{stdio:'ignore'}).on('error',()=>console.log('Open http://127.0.0.1:3000/admin in your browser.'));
 }
});
module.exports={validate,server,notify};

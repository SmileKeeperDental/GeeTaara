// Optional server. Only allowlisted storefront files are public.
// Run behind an HTTPS proxy with request limits. Credentials belong in the host environment.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const catalogue=require('./catalog.js');
const env=process.env;
const enabled=!!(env.WA_TOKEN&&/^\d+$/.test(env.WA_PHONE_ID||'')&&/^v\d+\.\d+$/.test(env.WA_VERSION||'')&&/^[a-z0-9_]+$/.test(env.WA_TEMPLATE||'')&&env.SHOP_ORIGIN?.startsWith('https://'));
const rules={Name:100,Phone:20,Email:160,Address:500,City:100,State:100,Pincode:6,Note:500,speed:40};
function validate(input){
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
  return p.name+' '+i.size+' x'+i.quantity;
 });
 const info=[input.ref,lines.join(', ')+' / INR '+total,d.speed,[d.Name,d.Phone,d.Email].filter(Boolean).join(' / '),[d.Address,d.City,d.State,d.Pincode].join(', '),d.Note||'None'];
 if(info.join('').length>850)throw Error();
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
const publicFiles=new Set(['/index.html','/styles.css','/script.js','/orders.js','/catalog.js',...fs.readdirSync(path.join(__dirname,'assets')).filter(x=>/^[\w.-]+\.(webp|jpeg|png|svg)$/.test(x)).map(x=>'/assets/'+x)]);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpeg':'image/jpeg','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer({maxHeaderSize:8192,requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action https://formsubmit.co; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 res.setHeader('Cache-Control','no-store');
 function reply(status,data={}){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 const url=req.url.split('?')[0]||'/';
 if(req.method==='GET'||req.method==='HEAD'){
  if(url==='/api/status')return reply(200,{automatic:enabled});
  const file=url==='/'?'/index.html':url;
  if(!publicFiles.has(file))return reply(404);
  res.setHeader('Content-Type',mime[path.extname(file)]);
  return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
 }
 if(req.method!=='POST'||url!=='/api/order'||!enabled)return reply(404);
 if(req.headers.origin!==env.SHOP_ORIGIN||req.headers['content-type']?.split(';')[0]!=='application/json')return reply(403);
 if(!rate(req.socket.remoteAddress,10)||!rate('global',40))return reply(429);
 let values;
 try{
  const buffers=[];let size=0;
  for await(const part of req){size+=part.length;if(size>12000)return reply(413);buffers.push(part)}
  values=validate(JSON.parse(Buffer.concat(buffers).toString('utf8')));
 }catch{return reply(400)}
 const ref=values[0];
 if(submitted.has(ref))return reply(409);
 submitted.set(ref,{until:Date.now()+3600000});
 try{await notify(values);return reply(202,{accepted:true})}
 catch{return reply(502)}
});
if(require.main===module)server.listen(Number(env.PORT||3000),env.HOST||'127.0.0.1');
module.exports={validate,server,notify};

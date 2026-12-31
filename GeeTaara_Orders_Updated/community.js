'use strict';
document.addEventListener('DOMContentLoaded',async()=>{
 let info={reviews:[],handle:'',gallery:[1,3,2,16,18,17]};
 if(typeof hostedShop!=='undefined'){
  try{const r=await fetch('/api/community');if(r.ok)info=await r.json()}catch{}
 }
 const handle=info.handle;
 if(handle){$('#profile').href='https://www.instagram.com/'+handle+'/';$('#profile').hidden=false}
 for(const id of info.gallery){
  const p=products.find(i=>i.id===id);if(!p)continue;
  const b=document.createElement('button'),img=new Image(),caption=document.createElement('span');
  img.loading='lazy';img.decoding='async';img.alt='';if(p.image.startsWith('assets/')&&!p.image.endsWith('.svg'))img.srcset='assets/card-'+p.image.slice(7)+'.webp';img.src=p.image;caption.textContent=p.name+' ↗';b.append(img,caption);
  b.onclick=()=>openQuickView(p.id);$('#gallery').append(b)
 }
 for(const r of info.reviews){
  const card=document.createElement('figure'),stars=document.createElement('span'),quote=document.createElement('blockquote'),by=document.createElement('figcaption');
  stars.textContent='★'.repeat(r.rating)+'☆'.repeat(5-r.rating);stars.setAttribute('aria-label',r.rating+' out of 5');
  quote.textContent=r.body;by.textContent=r.author;card.append(stars,quote,by);$('#quotes').append(card)
 }
 if(!info.reviews.length)$('#quotes').textContent='Be the first to share a review.';
});

function showQR(el,url,name){
  const d=document.createElement('div');
  new QRCode(d,{text:url,width:512,height:512,correctLevel:QRCode.CorrectLevel.M});
  const c=document.createElement('canvas');c.width=c.height=576;
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,576,576);g.drawImage(d.querySelector('canvas'),32,32);
  const png=c.toDataURL('image/png');
  el.innerHTML='';
  const img=document.createElement('img');img.src=png;img.alt='QR code';img.style.cssText='width:220px;max-width:100%;display:block';
  const a=document.createElement('a');a.href=png;a.download=name+'.png';a.textContent='Download QR';
  el.append(img,a);
}
// photo ko chhota karke text bana deta hai, taaki Firestore me save ho sake
async function smallPhoto(file){
  if(!file||!file.type.startsWith('image/'))throw Error('Choose a photo');
  const url=URL.createObjectURL(file),img=new Image();
  try{img.src=url;await img.decode()}catch(e){throw Error('This photo did not open. Choose another JPG')}
  const k=Math.min(1,640/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  for(const q of [.72,.6,.45,.3]){const d=c.toDataURL('image/jpeg',q);if(d.length<=(q>.3?160000:300000))return d}
  throw Error('The photo is too large');
}

// phone ki photo (admin lagata hai): modelPhotos/{model id}, screen par aane par hi load hoti hai
const phc={};
const phBox=(id,v='')=>`<div class="ph" data-ph="${String(id).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';')}" data-v="${Number(v)||''}">📱</div>`;
const phGet=(id,v)=>phc[id+'|'+v]||(phc[id+'|'+v]=db.doc('modelPhotos/'+id).get().then(d=>d.data()?.photo||'').catch(()=>{delete phc[id+'|'+v];return ''}));
const phSeen=new IntersectionObserver(list=>list.forEach(async x=>{
  if(!x.isIntersecting)return;const el=x.target;phSeen.unobserve(el);
  const src=await phGet(el.dataset.ph,el.dataset.v);if(!src)return;
  const img=new Image();img.src=src;img.alt='Phone ki photo';img.decoding='async';el.replaceChildren(img);
}),{rootMargin:'200px'});
new MutationObserver(()=>document.querySelectorAll('[data-ph]:not([data-on])').forEach(el=>{el.dataset.on=1;phSeen.observe(el)})).observe(document.body,{childList:true,subtree:true});
async function savePhoto(id,file){
  const photo=await smallPhoto(file),b=db.batch();
  b.set(db.doc('modelPhotos/'+id),{photo});b.update(db.doc('models/'+id),{ph:Date.now()});await b.commit();
}

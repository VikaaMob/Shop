function showQR(el,url,name){
  const d=document.createElement('div');
  new QRCode(d,{text:url,width:512,height:512,correctLevel:QRCode.CorrectLevel.M});
  const c=document.createElement('canvas');c.width=c.height=576;
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,576,576);g.drawImage(d.querySelector('canvas'),32,32);
  const png=c.toDataURL('image/png');
  el.innerHTML='';
  const img=document.createElement('img');img.src=png;img.alt='QR code';img.style.cssText='width:220px;max-width:100%;display:block';
  const a=document.createElement('a');a.href=png;a.download=name+'.png';a.textContent='QR download karo';
  el.append(img,a);
}
// photo ko chhota karke text bana deta hai, taaki Firestore me save ho sake
async function smallPhoto(file){
  if(!file||!file.type.startsWith('image/'))throw Error('Photo chuno');
  const url=URL.createObjectURL(file),img=new Image();
  try{img.src=url;await img.decode()}catch(e){throw Error('Ye photo nahi khuli, dusri JPG photo chuno')}
  const k=Math.min(1,800/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  for(const q of [.7,.5,.3]){const d=c.toDataURL('image/jpeg',q);if(d.length<=300000)return d}
  throw Error('Photo bahut badi hai');
}

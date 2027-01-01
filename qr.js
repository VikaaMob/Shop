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

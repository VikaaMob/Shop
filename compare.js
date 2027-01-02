// Customer compare: 2 ya 3 naye phone saath-saath
const cmp=[];
function cmpTable(items){
  const f=[['Shop price',p=>p.price?'₹'+Number(p.price).toLocaleString('en-IN'):''],['RAM',p=>p.ram?p.ram+' GB':''],['Storage',p=>p.rom?p.rom+' GB':''],['Processor',p=>p.processor],['Battery',p=>p.battery],['Charging',p=>p.charging],['Shop',p=>p.s.name]];
  return '<table style="border-collapse:collapse;min-width:100%"><tr><th></th>'+items.map(p=>`<th style="min-width:130px;padding:6px">${p.photo_}<br>${esc(p.name)}</th>`).join('')+'</tr>'+
  f.map(([n,get])=>{const v=items.map(p=>String(get(p)||'').trim());if(!v.some(Boolean))return '';const diff=new Set(v.map(x=>x.toLowerCase())).size>1;
    return `<tr${diff?' style="background:rgba(255,190,0,.18)"':''}><th style="text-align:left;padding:6px">${n}</th>${v.map(x=>`<td style="padding:6px;border-top:1px solid #8884">${esc(x||'—')}</td>`).join('')}</tr>`}).join('')+
  '<tr><th>Contact</th>'+items.map(p=>`<td style="padding:6px">${maps(p.s)}${contact(p.s,p.name+' is it available?')}</td>`).join('')+'</tr></table>';
}
function cmpBar(){
  let b=document.getElementById('cmpbar');
  if(!b){b=document.createElement('div');b.id='cmpbar';b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:50;display:flex;gap:8px;justify-content:center';document.body.append(b)}
  b.hidden=!cmp.length;
  b.innerHTML=`<button type="button" data-cmpopen ${cmp.length<2?'disabled':''}>⚖️ Compare (${cmp.length}/3)</button><button type="button" data-cmpclear>Clear</button>`;
}
document.addEventListener('click',e=>{
  const add=e.target.closest('[data-cmp]');
  if(add){
    const p=window.cmpRows?.[+add.dataset.cmp];if(!p)return;
    const key=p.s.id+'/'+p.id,i=cmp.findIndex(x=>x.key===key);
    if(i>=0)cmp.splice(i,1);else if(cmp.length>=3)return alert('You can compare up to 3 phones.');
    else cmp.push({...p,key,photo_:add.closest('.p').firstElementChild.outerHTML});
    cmpBar();
  }else if(e.target.closest('[data-cmpclear]')){cmp.length=0;cmpBar()}
  else if(e.target.closest('[data-cmpopen]')&&cmp.length>1){
    const d=document.createElement('dialog');d.style.cssText='width:min(760px,96vw);max-height:90vh;padding:12px';
    d.innerHTML=`<h3>Compare phones</h3><div style="overflow-x:auto">${cmpTable(cmp)}</div><button type="button">Close</button>`;
    document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.lastElementChild.onclick=()=>d.close();
  }
});

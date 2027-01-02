// Business plan extra features. Admin (config/app.extra) se owner / sales ke liye alag on-off. Default off.
let xFlags={},xFollow=[],xDemand=[],xSubs='';
const xPlan=k=>!!S&&(k==='meter'||k==='poster'?['growth','business']:['business']).includes(planOn());
const xOn=k=>xPlan(k)&&xFlags[k]?.[me.role]===true;
const xAt=t=>t?t.toMillis():0;
function xWatch(k,set){
  if(!xOn(k)||xSubs.includes(k))return;xSubs+=k;
  data.push(col(k).orderBy('at','desc').limit(200).onSnapshot(q=>{set(q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})));xDraw()},e=>{xSubs=xSubs.replace(k,'');console.warn(k,e.message)}));
}
function xDraw(){
  const sec=$('xsec');if(!sec)return;
  const keys=['meter','poster','follow','demand','old','report'].filter(k=>me.role==='owner'||(k!=='report'&&k!=='meter'));
  const any=keys.some(xOn),tab=document.querySelector('.tabs [data-i="extra"]');
  if(tab)tab.hidden=!any;
  if(!any&&proTab==='extra')proShow('home');
  ['meter','poster','follow','demand','old','report'].forEach(k=>{const e=$('x-'+k);if(e)e.hidden=!keys.includes(k)||!xOn(k)});
  xWatch('follow',a=>xFollow=a);xWatch('demand',a=>xDemand=a);
  const own=me.role==='owner';
  const src=$('src');if(src)src.hidden=!(xPlan('meter')&&xFlags.meter?.owner);
  if(own){
    const m=(D.month||[]).filter(x=>x.src),total=m.reduce((a,x)=>a+x.price,0),by={};
    m.forEach(x=>by[x.src]=(by[x.src]||0)+1);
    $('xml').innerHTML=`<div class="tiles"><div class="tile"><small>Sales from app this month</small><b>${m.length} phones</b></div><div class="tile"><small>Amount</small><b>${rs(total)}</b></div></div><p class="m">${Object.entries(by).map(([k,n])=>esc(k)+': '+n).join(' · ')||'When selling, choose how the customer came.'}</p>`;
  }
  const pick=$('xps');
  if(pick){const keep=pick.value,html='<option value="">Choose phone</option>'+(D.stock||[]).filter(x=>x.qty>0&&model(x.id)).map(x=>`<option value="${esc(x.id)}">${esc(label(model(x.id)))} · ${rs(x.price)}</option>`).join('');if(pick.innerHTML!==html){pick.innerHTML=html;pick.value=keep}}
  $('xfl').innerHTML=xFollow.map(x=>`<div class="c"><b>${esc(x.name)}</b> · ${esc(x.want)}<br><small>${esc(x.seller)}</small><br><a href="tel:+91${esc(x.mobile)}">${esc(x.mobile)}</a> &nbsp; <a target="_blank" href="https://wa.me/91${esc(x.mobile)}?text=${encodeURIComponent('Namaste '+x.name+', '+S.name+' se. Aap '+x.want+' dekh rahe the. Aaj aaiye, achha offer denge.')}">WhatsApp</a><br>${btn('xDone',x.id,'Done')}</div>`).join('')||'<p class="m">No follow-ups.</p>';
  const need={};xDemand.forEach(x=>{const k=x.model.trim().toLowerCase();(need[k]=need[k]||{model:x.model,ids:[]}).ids.push(x.id)});
  $('xdl').innerHTML=Object.values(need).sort((a,b)=>b.ids.length-a.ids.length).map(x=>`<div class="c"><b>${esc(x.model)}</b> · asked ${x.ids.length} time(s)${own?'<br>'+btn('xGot',x.ids.join(','),'Remove'):''}</div>`).join('')||'<p class="m">Nothing yet.</p>';
  const old=(D.stock||[]).filter(x=>x.qty>0&&model(x.id)&&xAt(x.addedAt||x.updatedAt)&&Date.now()-xAt(x.addedAt||x.updatedAt)>30*864e5);
  $('xol').innerHTML=old.map(x=>`<div class="c"><b>${esc(label(model(x.id)))}</b><br>${rs(x.price)} · Stock ${esc(x.qty)} · ${Math.floor((Date.now()-xAt(x.addedAt||x.updatedAt))/864e5)} days</div>`).join('')||'<p class="m">No old stock.</p>';
  if(own){
    const day=new Date().setHours(0,0,0,0),by={};
    (D.month||[]).forEach(x=>{const r=by[x.by]=by[x.by]||{n:x.seller,t:0,ta:0,m:0,ma:0};r.m++;r.ma+=x.price;if(xAt(x.at)>=day){r.t++;r.ta+=x.price}});
    $('xrl').innerHTML=Object.values(by).sort((a,b)=>b.ma-a.ma).map(r=>`<div class="c"><b>${esc(r.n)}</b><br>Today: ${r.t} phones · ${rs(r.ta)}<br>This month: ${r.m} phones · ${rs(r.ma)}</div>`).join('')||'<p class="m">No sales this month.</p>';
  }
}
const xBase=window.enhanceShop;
window.enhanceShop=()=>{
  xBase();xSubs='';xFollow=[];xDemand=[];
  const nav=document.querySelector('.tabs'),sec=document.createElement('section');
  sec.id='xsec';sec.dataset.sec='extra';sec.hidden=true;
  sec.innerHTML=`<div id="x-meter"><h3>📈 Earnings meter</h3><div id="xml"></div></div>
  <div id="x-poster"><h3>🖼️ WhatsApp offer poster</h3><div class="c"><select id="xps"></select>${inp('xpo','Offer, e.g. Free cover and glass')}${btn('xMake','','Make poster')}<div id="xpv"></div></div></div>
  <div id="x-follow"><h3>📞 Customer follow-up</h3><div class="c">${inp('xn','Customer name')}${inp('xm','Mobile (10 digits)','tel')}${inp('xw','Which phone / budget')}${btn('xAdd','','Save')}</div><div id="xfl"></div></div>
  <div id="x-demand"><h3>🙋 Customer asked, not in stock</h3><div class="c">${inp('xd','Phone name')}${btn('xAsk','','Add')}</div><div id="xdl"></div></div>
  <div id="x-old"><h3>⏳ In stock for 30+ days</h3><div id="xol"></div></div>
  <div id="x-report"><h3>📊 Salesman report</h3><div id="xrl"></div></div>`;
  nav.insertAdjacentHTML('beforeend',btn('ptab','extra','⭐ Growth tools'));app.append(sec);
  const head=document.createElement('div');head.className='erp-head';while(app.firstChild&&app.firstChild!==nav)head.append(app.firstChild);app.prepend(head);
  $('sell').querySelector('[data-a="confirm"]').insertAdjacentHTML('beforebegin','<select id="src" hidden><option value="">Customer: walk-in</option><option>Follow-up</option><option>WhatsApp offer</option><option>App reserve / call</option></select>');
  Object.assign(act,{
    xMake:async()=>{
      const x=(D.stock||[]).find(s=>s.id===val('xps'));if(!x)throw Error('Choose a phone');
      const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d');
      g.fillStyle='#0b2f7a';g.fillRect(0,0,1080,1350);g.fillStyle='#fff';g.fillRect(60,260,960,820);g.textAlign='center';
      const t=(s,y,size,color)=>{g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.fillText(s,540,y,900)};
      t(S.name,160,80,'#fff');t(label(model(x.id)),450,68,'#111');t(rs(x.price),650,150,'#0b2f7a');t(val('xpo')||'Special offer',820,56,'#c0392b');t('Stock limited',960,44,'#555');
      t(D.dir?.phone?'Call / WhatsApp: +'+D.dir.phone:'Visit our shop today',1180,50,'#fff');t(D.dir?.addr||'',1260,36,'#fff');
      const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),file=new File([blob],'offer.png',{type:'image/png'}),url=c.toDataURL('image/png');
      $('xpv').innerHTML=`<img src="${url}" alt="Offer poster" style="max-width:100%;width:320px;display:block;margin:10px 0"><a class="pill" href="${url}" download="offer.png">Download</a> <button type="button" id="xsh">Share on WhatsApp</button>`;
      $('xsh').onclick=()=>{if(navigator.canShare?.({files:[file]}))navigator.share({files:[file]}).catch(()=>{});else alert('Download the poster, then send it in WhatsApp.')};
    },
    xAdd:async()=>{const name=val('xn').slice(0,60),mobile=val('xm'),want=val('xw').slice(0,80);
      if(!name||!want||!/^[6-9]\d{9}$/.test(mobile))throw Error('Enter name, 10 digit mobile and phone wanted');
      await col('follow').add({name,mobile,want,by:U.uid,seller:me.name,at:FV.serverTimestamp()});['xn','xm','xw'].forEach(i=>$(i).value='')},
    xDone:id=>{if(confirm('Follow-up done?'))return col('follow').doc(id).delete()},
    xAsk:async()=>{const m=val('xd').slice(0,80);if(!m)throw Error('Enter the phone name');await col('demand').add({model:m,by:U.uid,at:FV.serverTimestamp()});$('xd').value=''},
    xGot:ids=>{const b=db.batch();ids.split(',').forEach(i=>b.delete(col('demand').doc(i)));return b.commit()}
  });
  if(!window.xHooked){window.xHooked=true;const d=window.draw;window.draw=()=>{d();xDraw()}}
  data.push(db.doc('config/app').onSnapshot(s=>{xFlags=s.data()?.extra||{};xDraw()},e=>console.warn('extra',e.message)));
};

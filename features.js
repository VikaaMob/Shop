// Admin ke on/off controls. config/app.features = sab dukan, config/app.shopOff[shopId] = ek dukan
const FEATURES=[['customerSearch','Customer search'],['budgetFilter','Budget and RAM/Storage filters'],['shopContact','Customer Call / WhatsApp'],['reservations','Reservations'],['sameDayDelivery','Home delivery'],['compare','Phone compare'],
['order','Shop: Orders'],['stock','Shop: Stock'],['add','Shop: Add phone'],['msg','Shop: Chat'],['sales','Shop: Sales'],['old','Shop: Used phones'],['offer','Shop: Offers'],['plan','Shop: Plan tab'],['set','Shop: Settings'],
['billing','Shop: Selling / billing'],['recharge','Shop: Wallet recharge'],['team','Shop: Add salesman'],['salesmanStock','Salesman: Stock view'],
['suppliers','ERP: Suppliers'],['expenses','ERP: Expenses'],['purchase','ERP: Purchase'],['pnl','ERP: Profit & loss'],['invoice','ERP: Invoice'],['sku','ERP: SKU / Barcode'],['history','ERP: Stock history'],['coupon','ERP: Coupons']];
const ERP_KEYS=['suppliers','expenses','purchase','pnl','invoice','sku','history','coupon']; // default off
if(typeof ADMIN_PAGE!=='undefined'){
  window.shopFeatureUI=async c=>{
    const pick=document.getElementById('fShop');if(!pick)return;
    const all=c.shopOff||{},q=await firebase.firestore().collection('shops').get();
    pick.innerHTML='<option value="">Choose shop</option>'+q.docs.map(d=>`<option value="${d.id}">${String(d.data().name||d.id).replace(/</g,'&lt;')}</option>`).join('');
    const list=document.getElementById('fList'),save=document.getElementById('fSave');
    pick.onchange=()=>{save.hidden=!pick.value;list.innerHTML=pick.value?FEATURES.map(([k,l])=>`<label class="switchline"><input type="checkbox" data-sf="${k}" ${(all[pick.value]||[]).includes(k)?'':'checked'}> ${l}</label>`).join(''):''};
    save.onclick=async()=>{
      const id=pick.value,off=[...list.querySelectorAll('[data-sf]')].filter(e=>!e.checked).map(e=>e.dataset.sf);save.disabled=true;
      try{await firebase.firestore().doc('config/app').set({shopOff:{[id]:off}},{merge:true});all[id]=off;alert('Saved for this shop')}
      catch(e){alert('Not saved: '+e.message)}finally{save.disabled=false}
    };
  };
}else{
  const css={customerSearch:'#q',budgetFilter:'#lo,#hi,#ram,#rom',shopContact:'a[data-track="call"],a[data-track="whatsapp"]',reservations:'button.buy',sameDayDelivery:'button[data-o]',compare:'[data-cmp],#cmpbar',
    billing:'[data-a="sell"],[data-a="confirm"],#sell',recharge:'[data-a="recharge"]',team:'[data-a="addUser"]'};
  css.erp='.tabs [data-i="erp"],[data-sec="erp"]';
  ['order','stock','add','msg','sales','old','offer','plan','set'].forEach(k=>css[k]=`.tabs [data-i="${k}"],[data-sec="${k}"]`);
  ERP_KEYS.forEach(k=>css[k]='#m-'+k);css.coupon+=',#cpn';
  let cfg={};
  const apply=()=>{
    const user=typeof me!=='undefined'?me:null,off=new Set(Object.entries(cfg.features||{}).filter(([,v])=>v===false).map(([k])=>k));
    ERP_KEYS.forEach(k=>{if(cfg.features?.[k]!==true)off.add(k)});
    (cfg.shopOff?.[user?.shopId]||[]).forEach(k=>off.add(k));
    if(ERP_KEYS.every(k=>off.has(k))){off.add('erp')}
    if(user?.role==='sales'&&off.has('salesmanStock'))off.add('stock');
    let s=document.getElementById('featcss');if(!s){s=document.createElement('style');s.id='featcss';document.head.append(s)}
    const text=[...off].filter(k=>css[k]).map(k=>css[k]+'{display:none!important}').join('');
    if(s.textContent!==text)s.textContent=text;
    if(typeof proTab!=='undefined'&&off.has(proTab)&&proTab!=='home')proShow('home');
  };
  firebase.firestore().doc('config/app').onSnapshot(d=>{cfg=d.data()||{};apply()},e=>console.warn('features',e.message));
  setInterval(apply,1500); // login ke baad shop ID milne par
}

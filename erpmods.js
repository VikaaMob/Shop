// Owner ERP modules: supplier, kharcha, purchase, P&L, invoice, SKU, history, coupon
(()=>{
let R=[];
const H={suppliers:'🚚 Suppliers',expenses:'💸 Expenses',purchase:'📥 Purchase',pnl:'📊 Profit & loss (this month)',invoice:'🧾 Invoice',sku:'🏷️ SKU / Barcode',history:'📜 Stock history (this month)',coupon:'🎟️ Coupons'};
const ms=t=>t?t.toMillis():Date.now(),day=t=>new Date(ms(t)).toLocaleDateString('en-IN');
const of=t=>R.filter(x=>x.t===t),month=a=>a.filter(x=>ms(x.at)>=new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime());
const today=()=>new Date(Date.now()+198e5).toISOString().slice(0,10);
const row=(h,id)=>`<div class="c">${h}${id?'<br>'+btn('mDel',id,'Delete'):''}</div>`;
const put=(id,h)=>{const e=$(id);if(e)e.innerHTML=h||'<p class="m">Nothing yet.</p>'};
const options=(id,first,list)=>{const e=$(id);if(!e)return;const h=`<option value="">${first}</option>`+list.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');if(e.dataset.h!==h){const k=e.value;e.innerHTML=h;e.value=k;e.dataset.h=h}};
function paint(){
  if(!$('msec'))return;
  const stock=(D.stock||[]).filter(x=>model(x.id)),phones=stock.map(x=>[x.id,label(model(x.id))]),sales=D.month||[];
  options('mpm','Choose phone',phones);options('mkm','Choose phone',phones);options('mps','Supplier',of('supplier').map(x=>[x.name,x.name]));
  options('cpn','No coupon',of('coupon').filter(x=>!x.till||x.till>=today()).map(x=>[x.id,x.code+' (₹'+x.off+' off)']));
  put('ml-suppliers',of('supplier').map(x=>row(`<b>${esc(x.name)}</b> ${esc(x.phone)}<br>Balance to pay: ${rs(x.due)}`,x.id)).join(''));
  put('ml-expenses',month(of('expense')).map(x=>row(`${esc(x.name)} · ${rs(x.amount)} · ${day(x.at)}`,x.id)).join(''));
  put('ml-purchase',month(of('purchase')).map(x=>row(`<b>${esc(x.name)}</b> × ${x.qty} @ ${rs(x.cost)}<br>${esc(x.supplier)} · ${day(x.at)}`,x.id)).join(''));
  put('ml-coupon',of('coupon').map(x=>row(`<b>${esc(x.code)}</b> · ₹${x.off} off ${x.till?'· till '+esc(x.till):''}`,x.id)).join(''));
  const cost=Object.fromEntries((D.costs||[]).map(c=>[c.id,c.cost])),sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
  const known=sales.filter(x=>cost[x.modelId]),gross=sum(known,x=>x.price-cost[x.modelId]),exp=sum(month(of('expense')),x=>x.amount);
  put('ml-pnl',`<div class="c">Sales: <b>${rs(sum(sales,x=>x.price))}</b><br>Gross profit: <b>${rs(gross)}</b><br>Expenses: <b>${rs(exp)}</b><br>Net: <b>${rs(gross-exp)}</b>${sales.length>known.length?`<p class="m">${sales.length-known.length} sale(s) have no purchase cost and are not in profit.</p>`:''}</div>`);
  put('ml-invoice',sales.slice(0,30).map(x=>row(`${esc(x.name)} · ${rs(x.price)}<br>${esc(x.cust||'Customer')} · ${day(x.at)}<br>${btn('mBill',x.id,'Print invoice')}`)).join(''));
  const q=val('mkq').toLowerCase();
  put('ml-sku',of('sku').filter(x=>model(x.model)&&(!q||(x.sku+' '+x.code).toLowerCase().includes(q))).map(x=>{const s=stock.find(v=>v.id===x.model);return row(`<b>${esc(label(model(x.model)))}</b><br>SKU: ${esc(x.sku)} · Barcode: ${esc(x.code)}<br>Stock: ${esc(s?.qty??0)}`,x.id)}).join(''));
  put('ml-history',[...sales.map(x=>({at:x.at,h:'Out −1 · '+x.name})),...month(of('purchase')).map(x=>({at:x.at,h:'In +'+x.qty+' · '+x.name}))].sort((a,b)=>ms(b.at)-ms(a.at)).map(x=>row(esc(x.h)+' · '+day(x.at))).join(''));
}
const num=id=>{const n=Number(val(id));if(!(n>0))throw Error('Enter a valid amount');return n};
const need=id=>{const v=val(id).slice(0,80);if(!v)throw Error('Fill all fields');return v};
const save=async(o,ids,ref)=>{await(ref||col('erp').doc()).set({...o,at:FV.serverTimestamp()});ids.forEach(i=>$(i).value='')};
const base=window.enhanceShop;
window.enhanceShop=()=>{
  base();R=[];if(me.role!=='owner')return;
  const forms={suppliers:inp('msn','Supplier name')+inp('msp','Mobile','tel')+inp('msd','Balance to pay ₹','number')+btn('mSup','','Save'),
    expenses:inp('men','Expense (rent, salary...)')+inp('mea','Amount ₹','number')+btn('mExp','','Save'),
    purchase:'<select id="mpm"></select><select id="mps"></select>'+inp('mpq','Quantity','number')+inp('mpc','Cost per phone ₹','number')+btn('mBuy','','Save purchase'),
    sku:'<select id="mkm"></select>'+inp('mks','SKU')+inp('mkc','Barcode (scan or type)')+btn('mSku','','Save')+inp('mkq','Search SKU / barcode'),
    coupon:inp('mcc','Coupon code')+inp('mco','Discount ₹','number')+inp('mct','Valid till','date')+btn('mCpn','','Save')};
  const sec=document.createElement('section');sec.id='msec';sec.dataset.sec='erp';sec.hidden=true;
  sec.innerHTML=Object.entries(H).map(([k,h])=>`<div id="m-${k}"><h3>${h}</h3>${forms[k]?`<div class="c">${forms[k]}</div>`:''}<div id="ml-${k}"></div></div>`).join('');
  document.querySelector('.tabs').insertAdjacentHTML('beforeend',btn('ptab','erp','🗂️ ERP'));app.append(sec);
  $('sp').insertAdjacentHTML('afterend','<select id="cpn"></select>');
  $('cpn').onchange=()=>{const p=$('sp');p.dataset.o=p.dataset.o||p.value;const c=R.find(x=>x.id===val('cpn'));p.value=Math.max(0,Number(p.dataset.o)-(c?c.off:0));if(!c)delete p.dataset.o};
  $('mkq').oninput=paint;
  Object.assign(act,{
    mSup:()=>save({t:'supplier',name:need('msn'),phone:val('msp').slice(0,15),due:Number(val('msd'))||0},['msn','msp','msd']),
    mExp:()=>save({t:'expense',name:need('men'),amount:num('mea')},['men','mea']),
    mCpn:()=>save({t:'coupon',code:need('mcc').toUpperCase(),off:num('mco'),till:val('mct')},['mcc','mco','mct']),
    mSku:()=>{const m=need('mkm');return save({t:'sku',model:m,sku:val('mks').slice(0,40),code:val('mkc').slice(0,40)},['mks','mkc'],col('erp').doc('sku_'+m))},
    mBuy:async()=>{const id=need('mpm'),qty=num('mpq'),cost=num('mpc'),s=(D.stock||[]).find(x=>x.id===id);if(!Number.isInteger(qty))throw Error('Quantity must be a whole number');
      const b=db.batch(),live=s&&s.qty>0;
      b.set(col('erp').doc(),{t:'purchase',model:id,name:label(model(id)),supplier:val('mps'),qty,cost,at:FV.serverTimestamp()});
      if(live)b.update(col('stock').doc(id),{qty:FV.increment(qty)});
      await b.commit();['mpq','mpc'].forEach(i=>$(i).value='');
      if(!live)alert('Purchase saved. This phone was out of stock: set its quantity in Stock → Edit.')},
    mDel:id=>{if(confirm('Delete this entry? Stock quantity will not change.'))return col('erp').doc(id).delete()},
    mBill:id=>{const x=(D.month||[]).find(v=>v.id===id),w=x&&window.open('','_blank');if(!w)throw Error('Allow pop-ups to print the invoice');
      w.document.write(`<title>Invoice</title><body style="font-family:sans-serif;max-width:600px;margin:20px auto"><h2>${esc(S.name)}</h2><p>Invoice ${esc(x.id.slice(0,8).toUpperCase())} · ${day(x.at)}</p><p>Customer: ${esc(x.cust||'-')} ${esc(x.phone||'')}</p><hr><p><b>${esc(x.name)}</b><br>IMEI: ${esc(x.imei||'-')}</p><h3>Total: ${rs(x.price)}</h3><p>Due: ${rs(x.due||0)}</p><p><small>Not a GST tax invoice.</small></p>`);w.document.close();w.print()}
  });
  data.push(col('erp').onSnapshot(q=>{R=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));paint()},e=>console.warn('erp',e.message)));
};
setInterval(paint,2000);
})();
// naya sale kholne par purana coupon hatao
document.addEventListener('click',e=>{if(!e.target.closest('[data-a="sell"]'))return;const c=document.getElementById('cpn'),p=document.getElementById('sp');if(c)c.value='';if(p)delete p.dataset.o},true);

// dukan dashboard: tab, aasaan mobile form, Excel/PDF upload
const COLS=[['company','Company',/company|brand/],['name','Model',/model|mobile|name/],['ram','RAM',/^ram/],['rom','Storage',/storage|rom|mem[oe]ry/],['battery','Battery',/batt/],['charging','Fast charging',/charg/],['processor','Processor',/proc/],['price','Price',/rate|price|mrp/],['cost','Cost',/cost|khare?ed|purchase/],['qty','Stock',/stock|qty|quantity/]];
let proTab='home',proRows=[];
const nkey=t=>String(t).toLowerCase().replace(/[^a-z0-9+]/g,'');
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('Please check your internet'))};document.head.append(s)});
function proShow(k){proTab=k;document.querySelectorAll('[data-sec]').forEach(e=>e.hidden=e.dataset.sec!==k);document.querySelectorAll('.tabs button').forEach(e=>e.className=e.dataset.i===k?'on':'')}
function rowError(r){return !r.name?'model missing':!(r.ram>0&&r.rom>0)?'RAM/storage missing':!(r.price>0)?'price missing':!(r.qty>=0)?'wrong stock':''}
const made={};
let editId='';
async function saveMobile(r){
  const id=String(r.id||''),master=(D.models||[]).find(m=>m.id===id);
  if(!master||!(Number(master.online)>0)||master.active===false)throw Error('Choose a valid active mobile from VIKAA TEAM master list');
  if(!Number.isFinite(Number(r.price))||Number(r.price)<=0)throw Error('Enter a valid shop price greater than ₹0');
  if(!Number.isInteger(Number(r.qty))||Number(r.qty)<0)throw Error('Enter stock quantity as a whole number (0 or more)');
  if(r.cost!==undefined&&(!Number.isFinite(Number(r.cost))||Number(r.cost)<0))throw Error('Purchase cost cannot be negative');
  const shopRef=db.doc('shops/'+me.shopId),stockRef=col('stock').doc(id),costRef=col('costs').doc(id);
  await db.runTransaction(async tx=>{
    const [shopSnap,stockSnap]=await Promise.all([tx.get(shopRef),tx.get(stockRef)]);
    if(!shopSnap.exists)throw Error('Shop account not found');
    const shop=shopSnap.data()||{},isNew=!stockSnap.exists;
    const planKey=({basic:'starter',premium:'growth'}[shop.plan]||shop.plan||''),plan=PLANS[planKey]||{},active=shop.planTill&&shop.planTill.toMillis()>Date.now();
    if(isNew&&active&&Number(plan.mobiles)>0&&(D.stock||[]).length>=Number(plan.mobiles))throw Error('Your '+plan.n+' plan allows up to '+plan.mobiles+' mobile listings. Remove a listing or upgrade your plan.');
    const free=!!(isNew&&active&&Number(shop.uploadUsed||0)<Number(plan.freeUploads||0));
    const fee=isNew&&!free?NEW_MOBILE_RATE:0;
    if(fee&&Number(shop.wallet||0)<fee)throw Error('Wallet balance is low. ₹'+fee+' is required to add a new mobile.');
    if(isNew){const patch={uploadUsed:Number(shop.uploadUsed||0)+1};if(fee)patch.wallet=Number(shop.wallet||0)-fee;tx.update(shopRef,patch);}
    tx.set(stockRef,{price:Number(r.price),qty:Number(r.qty),show:r.show!==false,masterId:id,...(isNew&&{addedAt:FV.serverTimestamp()}),updatedAt:FV.serverTimestamp()},{merge:true});
  });
  if(typeof purchaseCostEnabled==='undefined'||purchaseCostEnabled){if(Number(r.cost)>0)await costRef.set({cost:Number(r.cost),updatedAt:FV.serverTimestamp()},{merge:true});else await costRef.delete().catch(()=>{});}
}

function toRows(table){
  const h=table.findIndex(r=>r.some(c=>/model|mobile|name/i.test(c)));
  if(h<0)throw Error('The first line needs these column names: '+COLS.map(c=>c[1]).join(', '));
  const head=table[h].map(c=>String(c).trim().toLowerCase()),at=Object.fromEntries(COLS.map(([k,,re])=>[k,head.findIndex(x=>re.test(x))]));
  return table.slice(h+1).filter(r=>r.some(c=>String(c??'').trim())).slice(0,300).map(r=>{
    const o={};COLS.forEach(([k])=>o[k]=String(r[at[k]]??'').trim().slice(0,60));
    const mem=o.ram.match(/(\d+)\s*\/\s*(\d+)/);if(mem){o.ram=mem[1];o.rom=mem[2]}
    ['ram','rom','price','cost'].forEach(k=>o[k]=parseFloat(o[k].replace(/[₹,\s]/g,''))||0);
    o.qty=o.qty===''?1:parseInt(o.qty);o.show=true;return o;
  });
}
async function readFile(file){
  if(/\.pdf$/i.test(file.name)){
    const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    await loadJs(base+'pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise,table=[];
    for(let n=1;n<=pdf.numPages;n++){
      const lines={};
      (await (await pdf.getPage(n)).getTextContent()).items.filter(i=>i.str.trim()).forEach(i=>{const y=Math.round(i.transform[5]/3);(lines[y]=lines[y]||[]).push(i)});
      Object.keys(lines).sort((a,b)=>b-a).forEach(y=>{
        let end=-99;const cells=[];
        lines[y].sort((a,b)=>a.transform[4]-b.transform[4]).forEach(i=>{const x=i.transform[4];if(x-end>8)cells.push(i.str);else cells[cells.length-1]+=' '+i.str;end=x+i.width});
        table.push(cells);
      });
    }
    return toRows(table);
  }
  await loadJs('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js');
  const wb=XLSX.read(await file.arrayBuffer());
  return toRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}));
}
function preview(){
  const good=proRows.filter(r=>!rowError(r)).length;
  $('prev').innerHTML=`<p><b>${good}</b> ready, <b>${proRows.length-good}</b> with errors. Check before saving.</p>`+proRows.map(r=>`<div class="c"><b>${esc(r.company)} ${esc(r.name)}</b> ${r.ram}/${r.rom} · ${rs(r.price)} · Stock ${esc(r.qty)}<br><small>${esc([r.battery,r.charging,r.processor].filter(Boolean).join(' · '))}</small>${rowError(r)?`<p class="err">${rowError(r)}</p>`:''}</div>`).join('')+(good?btn('saveAll','','Save '+good+' phones'):'');
}
function drawCat(){
  if(!$('cat'))return;
  const words=val('cq').toLowerCase().split(/\s+/).filter(Boolean);
  const list=(D.models||[]).filter(m=>Number(m.online)>0&&m.active!==false&&words.every(w=>label(m).toLowerCase().includes(w))).sort((a,b)=>a.name.localeCompare(b.name));
  $('cat').innerHTML=list.slice(0,60).map(m=>`<div class="master-phone">${phBox(m.id,m.ph)}<div class="master-phone-info"><b>${esc(label(m))}</b><small>VIKAA online reference: ${rs(m.online)}</small></div>${btn('pick',m.id,(D.stock||[]).some(s=>s.id===m.id)?'Update shop price':'Add to my shop · ₹5')}</div>`).join('')+(list.length>60?'<p class="m">Search to narrow the list.</p>':list.length?'':'<p class="m">No matching mobile found in VIKAA TEAM master list.</p>');
}

function enhanceShop(){
  const own=me.role==='owner';
  if(!$('procss')){const st=document.createElement('style');st.id='procss';st.textContent='.tabs{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;background:var(--bg);padding:6px 0;z-index:2}.tabs button{white-space:nowrap;background:var(--card);color:var(--ink);border-color:var(--line)}.tabs button.on{background:var(--brand);color:#fff}.two{display:grid;grid-template-columns:1fr 1fr;gap:6px}.two>*{min-width:0}#box>summary{display:none}';document.head.append(st)}
  const tabs=[['home','🏠 Home'],...(own?[['order','🛵 Orders']]:[]),['stock','📦 Stock'],...(own?[['add','➕ Add phone']]:[]),['msg','🔔 Chat'],['sales','🧾 Sales'],...(own?[['old','♻️ Used'],...(me.admin||me.mine?[['offer','🎁 Offer']]:[]),['plan','💳 Plan'],['set','⚙️ Settings']]:[])];
  const sec=Object.fromEntries(tabs.map(([k])=>{const e=document.createElement('section');e.dataset.sec=k;return [k,e]}));
  const byId={orders:'order',pays:'sales',top:'home',alerts:'home',plan:'plan',chats:'msg',chatbox:'msg',exch:'msg',stocktools:'stock',fq:'stock',fb:'stock',fr:'stock',fs:'stock',sell:'stock',list:'stock',box:'add',fx:'sales',sales:'sales'};
  let cur='';
  for(const el of [...app.children].slice([...app.children].indexOf($('top')))){
    if(el.id==='bill')continue;
    if(el.tagName==='H3'){const t=el.textContent;cur=/Sales/.test(t)?'sales':/Used phones/.test(t)?'old':/Offers/.test(t)?'offer':'set'}
    const k=byId[el.id]||(el.tagName==='DETAILS'?'set':cur);
    if(sec[k])sec[k].append(el);
  }
  const nav=document.createElement('div');nav.className='tabs';nav.innerHTML=tabs.filter(([k])=>!(me.admin&&k==='add')&&!(me.mine&&k==='plan')).map(([k,l])=>btn('ptab',k,l)).join('');
  app.append(nav,$('bill'),...Object.values(sec));
  Object.assign(act,{ptab:k=>proShow(k),sell:(sell=>id=>{proShow('stock');sell(id)})(act.sellBase||(act.sellBase=act.sell))});
  proShow(sec[proTab]?proTab:'home');
  // delivery form aur Order tab tabhi dikhte hain jab admin ne "Dukan khud" chalu kiya ho (drawDel)
  if(own){const card=$('delNo').closest('.c');card.hidden=true;card.previousElementSibling.hidden=true;nav.querySelector('[data-i="order"]').hidden=true}
  if(!own)return;
  const box=$('box');box.open=true;
  box.innerHTML=`<summary>Add mobile to my shop</summary><div class="add-mobile-head"><span class="add-mobile-icon">＋</span><div><h3>Choose from VIKAA mobile catalogue</h3><p class="m">VIKAA TEAM manages mobile names, photos and online reference prices. You only add your shop price and stock.</p></div></div>
  ${inp('cq','🔍 Search brand or mobile model')}<div id="cat" class="master-phone-grid"></div>
  <div class="shop-price-panel"><h3 id="fh">Your shop listing</h3><div id="picked" class="picked-master"><span class="m">Select a mobile from the catalogue above.</span></div><input id="m" type="hidden">
  <div class="price-fields">${inp('pr','Your shop price ₹','number')}${purchaseCostEnabled?inp('co','Purchase cost (private) ₹','number'):''}${inp('q','Available stock quantity','number')}</div>
  <select id="show"><option value="1">Show my shop price to customers</option><option value="">Hide my shop price</option></select>
  ${btn('saveStock','','Save mobile to my shop')}</div>`;
  $('cq').oninput=drawCat;drawCat();
  Object.assign(act,{
    pick:id=>{
      const m=model(id);if(!m||!(Number(m.online)>0)||m.active===false)throw Error('This mobile is not currently available in VIKAA catalogue');
      editId=(D.stock||[]).some(s=>s.id===id)?id:'';
      $('m').value=id;
      $('picked').innerHTML=`${m.ph?phBox(m.id,m.ph):''}<div><b>${esc(label(m))}</b><small>VIKAA online reference price: ${rs(m.online)}</small></div>`;
      const x=(D.stock||[]).find(s=>s.id===id);
      $('pr').value=x?.price??'';$('q').value=x?.qty??1;$('show').value=x?.show===false?'':'1';if(purchaseCostEnabled&&$('co'))$('co').value=(D.costs||[]).find(c=>c.id===id)?.cost||'';
      $('fh').scrollIntoView({behavior:'smooth',block:'start'});$('pr').focus({preventScroll:true});
    },
    saveStock:async()=>{
      const id=val('m');if(!id)throw Error('First select a mobile from the VIKAA catalogue');
      const r={id,price:+val('pr'),cost:purchaseCostEnabled?+val('co'):0,qty:val('q')===''?NaN:+val('q'),show:val('show')==='1'};
      if(!(r.price>0))throw Error('Enter your shop price');
      if(!Number.isInteger(r.qty)||r.qty<0)throw Error('Enter a valid stock quantity');
      await saveMobile(r);editId='';alert('Mobile added to your shop. It will appear on your shop page.');
      $('cq').value='';$('m').value='';$('picked').innerHTML='<span class="m">Select another mobile from the catalogue.</span>';['pr','co'].forEach(i=>{if($(i))$(i).value=''});$('q').value='1';drawCat();
    },
    edit:id=>{act.pick(id);proShow('add');scrollTo({top:0,behavior:'smooth'})}
  });
}

// VIKAA remote plan catalogue: Super Admin can change plan names, prices and included seats.
async function syncRemotePlans(db){try{const snap=await db.doc('config/app').get();const remote=snap.data()?.planCatalog;if(remote&&typeof remote==='object'){for(const key of Object.keys(PLANS)){const x=remote[key];if(x&&Number.isFinite(Number(x.price))&&Number(x.price)>=0){PLANS[key].n=String(x.name||PLANS[key].n).slice(0,30);PLANS[key].p=Number(x.price);PLANS[key].d=String(x.description||PLANS[key].d).slice(0,160);['mobiles','seats','freeUploads'].forEach(f=>{if(Number.isFinite(Number(x[f])))PLANS[key][f]=Math.max(0,Math.floor(Number(x[f])))})}}}}catch(e){console.warn('Remote plan settings unavailable',e.message)}}

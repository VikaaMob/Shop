// dukan dashboard: tab, aasaan mobile form, Excel/PDF upload
const COLS=[['company','Company',/company|brand/],['name','Model',/model|mobile|name/],['ram','RAM',/^ram/],['rom','Storage',/storage|rom|mem[oe]ry/],['battery','Battery',/batt/],['charging','Fast charging',/charg/],['processor','Processor',/proc/],['price','Price',/rate|price|mrp/],['cost','Cost',/cost|khare?ed|purchase/],['qty','Stock',/stock|qty|quantity/]];
let proTab='home',proRows=[];
const nkey=t=>String(t).toLowerCase().replace(/[^a-z0-9+]/g,'');
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('Please check your internet'))};document.head.append(s)});
function proShow(k){proTab=k;document.querySelectorAll('[data-sec]').forEach(e=>e.hidden=e.dataset.sec!==k);document.querySelectorAll('.tabs button').forEach(e=>e.className=e.dataset.i===k?'on':'')}
function rowError(r){return !r.name?'model missing':!(r.ram>0&&r.rom>0)?'RAM/storage missing':!(r.price>0)?'price missing':!(r.qty>=0)?'wrong stock':''}
const made={};
let editId='';
// duplicate pehchan: "Samsung Galaxy M15", "galaxy-m15 " aur "Galaxy M15 8/128" (company Samsung) ek hi phone
const mkey=t=>String(t||'').toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
const cleanModel=t=>String(t||'').replace(/[<>"]/g,'').replace(/\(?\b\d+\s*(gb)?\s*[\/+]\s*\d+\s*(gb|tb)?\b\)?/gi,' ').replace(/\b\d+\s*(gb|tb)\b(\s*(ram|rom|storage))?/gi,' ').replace(/\s+/g,' ').trim();
const fullName=(company,name)=>company&&!mkey(name).startsWith(mkey(company))?company+' '+name:name;
const samePhone=(m,name,ram,rom)=>mkey(fullName(m.company,cleanModel(m.name)))===mkey(name)&&Number(m.ram)===ram&&Number(m.rom)===rom;
// sabhi dukan ko tabhi dikhe jab online rate ho, aur dukan wale naye phone me photo bhi
const ready=m=>!!m&&m.active!==false&&Number(m.online)>0&&(!m.shopId||!!m.ph);
// jodne wali dukan aur jiske stock me pehle se hai, use adhoora bhi dikhe
const usable=m=>ready(m)||(!!m&&m.active!==false&&(m.shopId===me.shopId||(D.stock||[]).some(s=>s.id===m.id)));

async function saveMobile(r,fresh){
  // plan ki limit poori ho to add rukta nahi, ₹10 lagta hai (pehle poochte hain)
  const lim=()=>{const p=PLANS[{basic:'starter',premium:'growth'}[S.plan]||S.plan]||{};return S.planTill&&S.planTill.toMillis()>Date.now()&&Number(p.mobiles)>0&&(D.stock||[]).length>=Number(p.mobiles)};
  const extra=!me.mine&&!(D.stock||[]).some(s=>s.id===r.id)&&lim();
  if(extra&&!confirm('Plan limit is full. ₹'+EXTRA_MOBILE_RATE+' will be deducted from the wallet for this phone. Continue?'))throw Error('Phone not added');
  const id=String(r.id||''),master=(D.models||[]).find(m=>m.id===id);
  if(!fresh&&!usable(master))throw Error('Choose a valid active mobile from the catalogue');
  if(!Number.isFinite(Number(r.price))||Number(r.price)<=0)throw Error('Enter a valid shop price greater than ₹0');
  if(!Number.isInteger(Number(r.qty))||Number(r.qty)<0)throw Error('Enter stock quantity as a whole number (0 or more)');
  if(r.cost!==undefined&&(!Number.isFinite(Number(r.cost))||Number(r.cost)<0))throw Error('Purchase cost cannot be negative');
  const shopRef=db.doc('shops/'+me.shopId),stockRef=col('stock').doc(id),costRef=col('costs').doc(id);
  await db.runTransaction(async tx=>{
    const mRef=db.doc('models/'+id);
    const [shopSnap,stockSnap,mSnap]=await Promise.all([tx.get(shopRef),tx.get(stockRef),fresh?tx.get(mRef):null]);
    if(!shopSnap.exists)throw Error('Shop account not found');
    const shop=shopSnap.data()||{},isNew=!stockSnap.exists;
    const planKey=({basic:'starter',premium:'growth'}[shop.plan]||shop.plan||''),plan=PLANS[planKey]||{},active=shop.planTill&&shop.planTill.toMillis()>Date.now();
    const over=!!(isNew&&!me.mine&&active&&Number(plan.mobiles)>0&&(D.stock||[]).length>=Number(plan.mobiles));
    if(over&&!extra)throw Error('Plan limit is full. Please try again');
    const free=!!(isNew&&active&&Number(shop.uploadUsed||0)<Number(plan.freeUploads||0));
    const fee=over?EXTRA_MOBILE_RATE:isNew&&!free&&!me.mine?NEW_MOBILE_RATE:0;
    if(fee&&Number(shop.wallet||0)<fee)throw Error('Wallet balance is low. ₹'+fee+' is required to add a new mobile.');
    // naya phone aur uski listing ek saath: paisa kam ho to catalogue me bhi kuch nahi judta
    if(fresh&&mSnap.exists)throw Error('This phone was just added by another shop. It will show in the list after its online rate and photo are added');
    if(fresh){tx.set(mRef,{...fresh.data,...(fresh.photo&&{ph:Date.now()})});if(fresh.photo)tx.set(db.doc('modelPhotos/'+id),{photo:fresh.photo});}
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
  const list=(D.models||[]).filter(m=>usable(m)&&words.every(w=>label(m).toLowerCase().includes(w))).sort((a,b)=>a.name.localeCompare(b.name));
  $('cat').innerHTML=list.slice(0,60).map(m=>`<div class="master-phone">${phBox(m.id,m.ph)}<div class="master-phone-info"><b>${esc(label(m))}</b><small>${m.online>0?'VIKAA online reference: '+rs(m.online):'Online rate pending'}</small>${ready(m)?'':'<small>Only your shop sees this until online rate and photo are added</small>'}</div>${btn('pick',m.id,(D.stock||[]).some(s=>s.id===m.id)?'Update shop price':'Add to my shop')}</div>`).join('')+(list.length>60?'<p class="m">Search to narrow the list.</p>':list.length?'':'<p class="m">No matching mobile found in VIKAA TEAM master list.</p>');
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
  box.innerHTML=`<summary>Add mobile to my shop</summary><div class="add-mobile-head"><span class="add-mobile-icon">＋</span><div><h3>Choose from VIKAA mobile catalogue</h3><p class="m">Search first. If your phone is not here, add it below. VIKAA TEAM adds the online rate.</p></div></div>
  ${inp('cq','🔍 Search brand or mobile model')}<div id="cat" class="master-phone-grid"></div>
  <details class="c" id="newbox"><summary><b>＋ Phone not in the list? Add it</b></summary>
  ${inp('nbrand','Company, e.g. Samsung')}${inp('nmodel','Model, e.g. Galaxy M15 5G')}<div id="nsim"></div><div class="two">${inp('nram','RAM GB','number')}${inp('nrom','Storage GB','number')}</div>
  ${inp('nbat','Battery (optional)')}${inp('nchg','Fast charging (optional)')}${inp('nproc','Processor (optional)')}
  ${inp('nonline','Online price ₹ (optional)','number')}${inp('nprice','Your shop price ₹','number')}${purchaseCostEnabled?inp('ncost','Purchase cost (private) ₹','number'):''}${inp('nqty','Available stock quantity','number')}
  <label>Photo (optional)<input id="nphoto" type="file" accept="image/*"></label>${btn('newPhone','','Add new phone to my shop')}</details>
  <div class="shop-price-panel"><h3 id="fh">Your shop listing</h3><div id="picked" class="picked-master"><span class="m">Select a mobile from the catalogue above.</span></div><input id="m" type="hidden">
  <div class="price-fields">${inp('pr','Your shop price ₹','number')}${purchaseCostEnabled?inp('co','Purchase cost (private) ₹','number'):''}${inp('q','Available stock quantity','number')}</div>
  <select id="show"><option value="1">Show my shop price to customers</option><option value="">Hide my shop price</option></select>
  ${btn('saveStock','','Save mobile to my shop')}</div>`;
  $('cq').oninput=drawCat;drawCat();
  // likhte hi milte-julte phone dikhao, taaki dobara na jude
  $('nbrand').oninput=$('nmodel').oninput=()=>{
    const w=cleanModel($('nmodel').value).toLowerCase().split(' ').filter(Boolean);
    const a=w.join('').length<2?[]:(D.models||[]).filter(m=>usable(m)&&w.every(x=>mkey(fullName(m.company,m.name)).includes(mkey(x)))).slice(0,5);
    $('nsim').innerHTML=a.length?'<p class="m">Already in the list? Tap to select:</p>'+a.map(m=>btn('pick',m.id,esc(label(m)))).join(''):'';
  };
  Object.assign(act,{
    newPhone:async()=>{
      if(!D.models)throw Error('The phone list is still loading. Try again');
      const company=val('nbrand').replace(/[<>"]/g,'').slice(0,40),typed_=cleanModel(val('nmodel')),ram=+val('nram'),rom=+val('nrom');
      const name=fullName(company,typed_).slice(0,80);
      if(!company||mkey(typed_).length<2)throw Error('Enter company and model name in English letters');
      if(!(Number.isInteger(ram)&&ram>0&&ram<=64&&Number.isInteger(rom)&&rom>0&&rom<=2048))throw Error('Enter correct RAM and storage in GB');
      const dup=(D.models||[]).find(m=>samePhone(m,name,ram,rom));
      if(dup){
        if(!usable(dup))throw Error('This phone is already submitted. It will show in the list after its online rate and photo are added');
        act.pick(dup.id);$('newbox').open=false;
        return alert('This phone is already in the list. It is selected now: enter your price and save.');
      }
      const r={price:+val('nprice'),qty:val('nqty')===''?NaN:+val('nqty'),cost:purchaseCostEnabled?+val('ncost'):0,show:true};
      if(!(r.price>0))throw Error('Enter your shop price');
      if(!Number.isInteger(r.qty)||r.qty<0)throw Error('Enter a valid stock quantity');
      const online=val('nonline')===''?0:+val('nonline');
      if(!(online>=0&&online<1000000))throw Error('Enter a correct online price');
      let id='u_'+mkey(name)+'_'+ram+'_'+rom;
      const taken=model(id);if(taken)id+='_'+Date.now().toString(36); // admin ne us entry ka naam badal diya ho
      const file=$('nphoto').files[0],photo=file?await smallPhoto(file):'';
      const spec=Object.fromEntries([['battery','nbat'],['charging','nchg'],['processor','nproc']].map(([k,i])=>[k,val(i).replace(/[<>"]/g,'').slice(0,40)]).filter(x=>x[1]));
      await saveMobile({...r,id},{photo,data:{name,company,ram,rom,online,onlineAt:online?Date.now():0,active:true,reqBy:String(S.name||'Shop').slice(0,60),shopId:me.shopId,...spec}});
      ['nbrand','nmodel','nram','nrom','nbat','nchg','nproc','nonline','nprice','ncost','nqty','nphoto'].forEach(i=>{if($(i))$(i).value=''});$('nsim').innerHTML='';$('newbox').open=false;
      alert(online&&photo?'New phone added. All shops can now add it.':'New phone added to your shop. Other shops will see it after its online rate and photo are added.');
    },
    pick:id=>{
      const m=model(id);if(!usable(m))throw Error('This mobile is not currently available in the catalogue');
      editId=(D.stock||[]).some(s=>s.id===id)?id:'';
      $('m').value=id;
      $('picked').innerHTML=`${m.ph?phBox(m.id,m.ph):''}<div><b>${esc(label(m))}</b><small>${m.online>0?'VIKAA online reference price: '+rs(m.online):'Online rate pending'}</small></div>`;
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
async function syncRemotePlans(db){try{const snap=await db.doc('config/app').get();const remote=snap.data()?.planCatalog,r=snap.data()?.rates||{};
  Object.assign(BILL,snap.data()?.billing||{});if(r.new>0)NEW_DAY_RATE=r.new;if(r.old>0)OLD_RATE=r.old;if(r.oldMin>0)OLD_MIN=r.oldMin;if(r.extraPhone>=0)EXTRA_MOBILE_RATE=r.extraPhone;if(r.seat>0)SEAT_RATE=r.seat;if(remote&&typeof remote==='object'){for(const key of Object.keys(PLANS)){const x=remote[key];if(x&&Number.isFinite(Number(x.price))&&Number(x.price)>=0){PLANS[key].n=String(x.name||PLANS[key].n).slice(0,30);PLANS[key].p=Number(x.price);PLANS[key].d=String(x.description||PLANS[key].d).slice(0,160);['mobiles','seats','freeUploads'].forEach(f=>{if(Number.isFinite(Number(x[f])))PLANS[key][f]=Math.max(0,Math.floor(Number(x[f])))})}}}}catch(e){console.warn('Remote plan settings unavailable',e.message)}}

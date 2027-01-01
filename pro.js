// dukan dashboard: tab, aasaan mobile form, Excel/PDF upload
const COLS=[['company','Company',/company|brand/],['name','Model',/model|mobile|name/],['ram','RAM',/^ram/],['rom','Storage',/storage|rom|mem[oe]ry/],['battery','Battery',/batt/],['charging','Fast charging',/charg/],['processor','Processor',/proc/],['price','Rate',/rate|price|mrp/],['cost','Khareed',/cost|khare?ed|purchase/],['qty','Stock',/stock|qty|quantity/]];
let proTab='home',proRows=[];
const nkey=t=>String(t).toLowerCase().replace(/[^a-z0-9+]/g,'');
const loadJs=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('Internet check karo'))};document.head.append(s)});
function proShow(k){proTab=k;document.querySelectorAll('[data-sec]').forEach(e=>e.hidden=e.dataset.sec!==k);document.querySelectorAll('.tabs button').forEach(e=>e.className=e.dataset.i===k?'on':'')}
function rowError(r){return !r.name?'model nahi':!(r.ram>0&&r.rom>0)?'RAM/storage nahi':!(r.price>0)?'rate nahi':!(r.qty>=0)?'stock galat':''}
const made={};
let editId='';
async function saveMobile(r){
  const name=r.company&&!nkey(r.name).startsWith(nkey(r.company))?r.company+' '+r.name:r.name,k=nkey(name)+'|'+r.ram+'|'+r.rom;
  let id=(D.models||[]).find(m=>nkey(m.name)+'|'+m.ram+'|'+m.rom===k)?.id||made[k];
  if(!id){const ref=db.collection('models').doc();await ref.set({name,ram:r.ram,rom:r.rom,online:0,onlineAt:0,reqBy:S.name});id=made[k]=ref.id}
  const b=db.batch();
  r.id=id;
  b.set(col('stock').doc(id),{price:r.price,qty:r.qty,show:!!r.show,company:r.company||'',battery:r.battery||'',charging:r.charging||'',processor:r.processor||''});
  if(r.cost>0)b.set(col('costs').doc(id),{cost:r.cost});
  await b.commit();
}
function toRows(table){
  const h=table.findIndex(r=>r.some(c=>/model|mobile|name/i.test(c)));
  if(h<0)throw Error('Pehli line me column ke naam chahiye: '+COLS.map(c=>c[1]).join(', '));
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
  $('prev').innerHTML=`<p><b>${good}</b> sahi, <b>${proRows.length-good}</b> me galti. Save se pehle check karo.</p>`+proRows.map(r=>`<div class="c"><b>${esc(r.company)} ${esc(r.name)}</b> ${r.ram}/${r.rom} · ${rs(r.price)} · Stock ${esc(r.qty)}<br><small>${esc([r.battery,r.charging,r.processor].filter(Boolean).join(' · '))}</small>${rowError(r)?`<p class="err">${rowError(r)}</p>`:''}</div>`).join('')+(good?btn('saveAll','',good+' mobile save karo'):'');
}
function drawCat(){
  if(!$('cat'))return;
  const words=val('cq').toLowerCase().split(/\s+/);
  const list=(D.models||[]).filter(m=>words.every(w=>label(m).toLowerCase().includes(w))).sort((a,b)=>!a.ph-!b.ph||a.name.localeCompare(b.name));
  $('cat').innerHTML=list.slice(0,12).map(m=>`<div class="c">${phBox(m.id,m.ph)}<b>${esc(label(m))}</b><br>${btn('pick',m.id,(D.stock||[]).some(s=>s.id===m.id)?'Rate badlo':'Apna rate likho')}</div>`).join('')+(list.length>12?'<p class="m">Aur phone ke liye naam likho.</p>':list.length?'':'<p class="m">List me nahi hai. Neeche naam likh kar jodo.</p>');
}
function enhanceShop(){
  const own=me.role==='owner';
  if(!$('procss')){const st=document.createElement('style');st.id='procss';st.textContent='.tabs{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;background:var(--bg);padding:6px 0;z-index:2}.tabs button{white-space:nowrap;background:var(--card);color:var(--ink);border-color:var(--line)}.tabs button.on{background:var(--brand);color:#fff}.two{display:grid;grid-template-columns:1fr 1fr;gap:6px}.two>*{min-width:0}#box>summary{display:none}';document.head.append(st)}
  const tabs=[['home','🏠 Home'],['stock','📦 Stock'],...(own?[['add','➕ Mobile jodo']]:[]),['order','🛵 Order'],['msg','🔔 Chat'],['sales','🧾 Bikri'],...(own?[['old','♻️ Purane'],['offer','🎁 Offer'],['plan','💳 Plan'],['set','⚙️ Setting']]:[])];
  const sec=Object.fromEntries(tabs.map(([k])=>{const e=document.createElement('section');e.dataset.sec=k;return [k,e]}));
  const byId={top:'home',alerts:'home',plan:'plan',orders:'order',chats:'msg',chatbox:'msg',exch:'msg',fq:'stock',fb:'stock',fr:'stock',fs:'stock',sell:'stock',list:'stock',box:'add',fx:'sales',sales:'sales'};
  let cur='';
  for(const el of [...app.children].slice([...app.children].indexOf($('top')))){
    if(el.id==='bill')continue;
    if(el.tagName==='H3'){const t=el.textContent;cur=/Bikri/.test(t)?'sales':/Purane mobile/.test(t)?'old':/Offers/.test(t)?'offer':'set'}
    const k=byId[el.id]||(el.tagName==='DETAILS'?'set':cur);
    if(sec[k])sec[k].append(el);
  }
  const nav=document.createElement('div');nav.className='tabs';nav.innerHTML=tabs.filter(([k])=>!(me.admin&&k==='add')&&!(me.mine&&k==='plan')).map(([k,l])=>btn('ptab',k,l)).join('');
  app.append(nav,$('bill'),...Object.values(sec));
  Object.assign(act,{ptab:k=>proShow(k),sell:(sell=>id=>{proShow('stock');sell(id)})(act.sellBase||(act.sellBase=act.sell))});
  proShow(sec[proTab]?proTab:'home');
  if(!own)return;
  if(!me.admin){
    const c=document.createElement('div');c.className='c';
    c.innerHTML=`<b>UPI payment</b>${inp('upi','Apni UPI ID, jaise name@bank')}${btn('saveUpi','','UPI save karo')}<p class="m">Khali chhodoge to grahak ko sirf Cash on delivery dikhega.</p>`;
    sec.set.prepend(c);
    db.doc('directory/'+me.shopId).get().then(d=>{$('upi').value=d.data()?.upi||''}).catch(e=>console.warn('upi',e.message));
    act.saveUpi=async()=>{
      const upi=val('upi');
      if(upi&&!/^[\w.\-]+@[\w.\-]+$/.test(upi))throw Error('UPI ID sahi likho, jaise name@bank');
      await db.doc('directory/'+me.shopId).update({upi});alert('UPI save ho gayi');
    };
  }
  const box=$('box');box.open=true;
  box.innerHTML=`<summary>Mobile</summary><h3>Photo dekh kar phone chuno</h3>${inp('cq','🔍 Phone ka naam likho')}<div id="cat" class="grid"></div><h3 id="fh">Rate likho</h3><div id="picked"></div><select id="m"></select>
  <input id="f_company" list="brands" placeholder="Company, jaise Samsung"><datalist id="brands">${['Samsung','Redmi','Realme','Vivo','Oppo','OnePlus','Apple','Motorola','Poco','iQOO','Nokia','Infinix','Tecno'].map(b=>`<option value="${b}">`).join('')}</datalist>
  <input id="f_name" maxlength="60" placeholder="Model, jaise Galaxy M15 5G">
  <div class="two">${inp('f_ram','RAM GB','number')}${inp('f_rom','Storage GB','number')}${inp('f_battery','Battery, jaise 6000mAh')}${inp('f_charging','Fast charging, jaise 25W')}</div>${inp('f_processor','Processor')}
  <div class="two">${inp('pr','Bechne ka rate ₹','number')}${inp('co','Khareed rate ₹','number')}${inp('q','Stock','number')}<select id="show"><option value="1">Grahak ko rate dikhao</option><option value="">Rate chhupao</option></select></div>${btn('saveStock','','✅ Mobile save karo')}
  <hr><h3>Excel / PDF se ek saath jodo</h3><p class="m">Pehli line me column: ${COLS.map(c=>c[1]).join(', ')}</p>${btn('sample','','⬇️ Sample file')}<input id="imp" type="file" accept=".xlsx,.xls,.csv,.pdf"><div id="prev"></div>`;
  $('m').onchange=()=>{const m=model($('m').value);if(m){['company','battery','charging','processor'].forEach(k=>$('f_'+k).value=m[k]||'');$('f_name').value=m.name;$('f_ram').value=m.ram;$('f_rom').value=m.rom}$('picked').innerHTML=m?.ph?phBox(m.id,m.ph):''};
  $('cq').oninput=drawCat;drawCat();
  $('imp').onchange=()=>run(async()=>{const f=$('imp').files[0];if(!f)return;$('prev').textContent='File padh rahe hain…';try{proRows=await readFile(f);preview()}finally{$('imp').value=''}});
  Object.assign(act,{
    pick:id=>{
      editId='';
      if((D.stock||[]).some(s=>s.id===id))act.edit(id);
      else{['company','battery','charging','processor'].forEach(k=>$('f_'+k).value='');['pr','co'].forEach(i=>$(i).value='');$('m').value=id;$('m').onchange();$('q').value=1}
      $('fh').scrollIntoView();$('pr').focus({preventScroll:true});
    },
    saveStock:async()=>{
      const r={show:!!val('show'),price:+val('pr'),cost:+val('co'),qty:val('q')===''?NaN:+val('q'),ram:+val('f_ram'),rom:+val('f_rom')};
      ['company','name','battery','charging','processor'].forEach(k=>r[k]=val('f_'+k));
      if(rowError(r))throw Error('Ye theek karo: '+rowError(r));
      await saveMobile(r);
      if(editId&&editId!==r.id&&confirm('Naam/RAM/storage badla hai. Purani entry hata dein? (OK = hatao, Cancel = dono rakho)')){const b=db.batch();b.delete(col('stock').doc(editId));b.delete(col('costs').doc(editId));await b.commit()}
      editId='';
      ['company','name','ram','rom','battery','charging','processor'].forEach(k=>$('f_'+k).value='');['pr','co','q','m'].forEach(i=>$(i).value='');$('picked').innerHTML='';alert('Mobile save ho gaya');
    },
    saveAll:async()=>{let n=0;const left=[];for(const r of proRows){if(rowError(r)){left.push(r);continue}await saveMobile(r);n++}proRows=left;$('prev').innerHTML='';alert(n+' mobile save ho gaye'+(left.length?', '+left.length+' me galti thi':''))},
    sample:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+COLS.map(c=>c[1]).join(',')+'\nSamsung,Galaxy M15 5G,6,128,6000mAh,25W,Dimensity 6100+,13499,12000,3\n'],{type:'text/csv'}));a.download='mobile-sample.csv';a.click()},
    edit:id=>{editId=id;const x=D.stock.find(s=>s.id===id),m=model(id);proShow('add');$('m').value=id;$('m').onchange();['company','battery','charging','processor'].forEach(k=>$('f_'+k).value=x[k]||'');$('pr').value=x.price;$('q').value=x.qty;$('show').value=x.show?'1':'';$('co').value=D.costs.find(c=>c.id===id)?.cost||'';scrollTo(0,0)}
  });
}

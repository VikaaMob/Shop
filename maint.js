// admin "kaam chal raha hai" chalu kare, ya Firebase load na ho, to ye page dikhta hai
(()=>{
  const show=msg=>{document.body.innerHTML=`<div class="c box" style="text-align:center"><div style="font-size:3rem">🛠️</div><h3>${msg}</h3><p>Thodi der baad dobara kholein.</p><button onclick="location.reload()">Dobara try karo</button></div>`};
  fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/config/app?key=${cfg.apiKey}`,{cache:'no-store'})
    .then(r=>r.json()).then(d=>{if(d.fields?.maint?.booleanValue)show('Abhi site par kaam chal raha hai')}).catch(()=>{});
  addEventListener('load',()=>{if(document.querySelector('script[src*="firebasejs"]')&&typeof firebase==='undefined')show('Site abhi khul nahi paa rahi. Internet check karein.')});
})();

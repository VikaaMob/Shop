// admin "kaam chal raha hai" chalu kare, ya Firebase load na ho, to ye page dikhta hai
(()=>{
  const show=msg=>{document.body.innerHTML=`<div class="c box" style="text-align:center"><div style="font-size:3rem">🛠️</div><h3>${msg}</h3><p>Please open it again after some time.</p><button onclick="location.reload()">Try again</button></div>`};
  fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/config/app?key=${cfg.apiKey}`,{cache:'no-store'})
    .then(r=>r.json()).then(d=>{if(d.fields?.maint?.booleanValue)show('The site is under maintenance')}).catch(()=>{});
  addEventListener('load',()=>{if(document.querySelector('script[src*="firebasejs"]')&&typeof firebase==='undefined')show('The site could not open. Please check your internet.')});
})();

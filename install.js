// "App install karo" button. data-install wali jagah par lagta hai
(()=>{
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e.message));
  // installed app wahi page khole jo user istemaal karta hai
  const page=location.pathname.split('/').pop();
  const app=new URLSearchParams(location.search).get('app');
  if(page==='shop.html'||(!app&&(page===''||page==='index.html')))try{localStorage.setItem('home',page||'index.html')}catch(e){}
  const slot=document.querySelector('[data-install]');
  // app ek baar install ho gaya to yaad rakho, taaki browser me bhi button na dikhe
  const mark=v=>{try{v?localStorage.setItem('vt-installed','1'):localStorage.removeItem('vt-installed')}catch(e){}};
  let done=false;try{done=localStorage.getItem('vt-installed')==='1'}catch(e){}
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){mark(true);return}
  if(!slot)return;
  const b=document.createElement('button');b.type='button';b.textContent='📲 Install app';b.hidden=done;slot.append(b);
  let ask=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;mark(false);b.hidden=false}); // browser pooch raha hai = abhi install nahi hai
  addEventListener('appinstalled',()=>{mark(true);b.hidden=true});
  b.onclick=async()=>{
    if(ask){const p=ask;ask=null;p.prompt();return}
    // jahan browser seedha install nahi karne deta, wahan tareeka batao
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const d=document.createElement('dialog');d.style.cssText='width:min(380px,92vw);border:1px solid #e2e5ea;border-radius:14px;padding:18px';
    d.innerHTML='<h3>📲 Install app</h3>'+(ios?'<p>1. Open this link in <b>Safari</b> <br>2. <b>Share</b> <br>3. <b>Add to Home Screen</b> </p>'
      :'<p>1. Open this link in <b>Chrome</b> (not inside WhatsApp)<br>2. Tap the <b>⋮</b> menu<br>3. <b>Install app</b> or <b>Add to Home screen</b> </p><p><small>If it is already installed, check your phone app list.</small></p>')+'<button>OK</button>';
    d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  };
})();

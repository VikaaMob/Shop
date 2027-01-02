// language aur App button ko blue header ke andar rakho
(()=>{
  const slot=document.querySelector('[data-install]'),root=document.getElementById('app');if(!slot||!root)return;
  const place=()=>{
    const h=root.querySelector('h2');
    if(h){if(slot.parentNode!==h)h.append(slot)}
    else if(!slot.isConnected||slot.parentNode!==root.parentNode)root.before(slot);
  };
  new MutationObserver(place).observe(root,{childList:true,subtree:true});place();
})();

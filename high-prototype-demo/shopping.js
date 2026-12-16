// Shared local shopping state. Avoid storing addresses or recipient names here.
const ShopState = (() => {
  const key = 'songdiansha.shopping.v1';
  let saved, removed=[];
  try {
    saved=JSON.parse(localStorage.getItem(key));
    removed=JSON.parse(localStorage.getItem('songdiansha.cart.removed') || '[]');
  } catch { /* Keep the catalog readable in restricted browser contexts. */ }
  const cart=[['neck','礼盒装 · 灰色'],['tea','礼盒装 · 米白'],['aroma','单支 · 雪松调'],['pillow','标准款 · 米白']]
    .map(([id,spec])=>({id,spec,qty:1,checked:false})).filter(row=>!removed.includes(row.id));
  const state=saved || {cart,favorites:['bath','pillow'],following:false};
  function save(){
    try { localStorage.setItem(key, JSON.stringify(state,(key,value)=>key==='checked'?undefined:value)); return true; }
    catch { Hifi.toast('无法保存，请检查浏览器存储权限'); return false; }
  }
  function add(id,spec,qty,recipientId=''){
    const row=state.cart.find(item=>item.id===id && item.spec===spec && (item.recipientId||'')===recipientId);
    if(row){row.qty+=qty;}
    else state.cart.unshift({id,spec,qty,recipientId,checked:false});
    return save();
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  window.addEventListener('storage',e=>{if(e.key===key)location.reload()});
  return {state,save,add};
})();
document.addEventListener('DOMContentLoaded',()=>{
  const button=document.getElementById('followBtn');
  if(!button)return;
  function render(){
    button.textContent=ShopState.state.following?'已关注':'+ 关注';
    button.setAttribute('aria-pressed',ShopState.state.following);
  }
  render();
  button.onclick=()=>{ShopState.state.following=!ShopState.state.following;ShopState.save();render()};
});

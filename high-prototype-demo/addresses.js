// Address lists are ordered with the default first. Contact edits are staged until the profile is saved.
const AddressBook = (()=>{
  const el=id=>document.getElementById(id);
  const own=()=>Contacts.state.addresses ??= [{id:'initial',person:'张三',mobile:'138****7106',street:'北京市海淀区 · 学15号楼',door:'3 单元 501'}];
  const summary=a=>[a.street,a.door].filter(Boolean).join(' ')+'\n'+a.person+'　'+a.mobile.replace(/^(\d{3})\d{4}/,'$1****');
  function render(root,items,edit,save,personal=false){
    root.replaceChildren();
    if(!items.length)root.textContent=personal?'还没有收货地址':'未填写时，购买会优先使用我的默认地址';
    items.forEach((a,i)=>{
      const card=document.createElement('article');card.className='address-entry';
      const body=document.createElement('div');body.textContent=(a.label?'【'+a.label+'】':'')+summary(a);card.append(body);
      function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;card.append(b)}
      if(i)action('设为默认',()=>{items.unshift(...items.splice(i,1));save()});
      else {const tag=document.createElement('strong');tag.textContent='默认地址';card.append(tag)}
      if(personal)action('复制',async()=>{try{await navigator.clipboard.writeText([a.person,a.mobile,a.street,a.door].join(' '));Hifi.toast('已复制')}catch{Hifi.toast('无法复制，请检查剪贴板权限')}});
      action('修改',()=>edit(i));
      action('删除',()=>Hifi.showConfirmModal({title:'删除这条地址？',desc:i===0&&items.length>1?'下一条将成为默认地址。':'其他地址不会受到影响。',confirmLabel:'删除',onConfirm(){items.splice(i,1);save()}}));
      root.append(card);
    });
  }
  function contact(initial){
    const items=initial.map(a=>({...a})),form=el('recipientForm'),root=el('contactAddresses');let index;
    function edit(i){
      index=i;const a=items[i]||{};
      for(const key of ['person','mobile','street'])form.elements[key].value=a[key]||'';
      root.hidden=el('newRecipientAddress').hidden=true;form.hidden=false;form.elements.person.focus();
    }
    function draw(){form.hidden=true;root.hidden=el('newRecipientAddress').hidden=false;render(root,items,edit,draw)}
    el('newRecipientAddress').onclick=()=>edit(items.length);
    form.onreset=draw;
    form.onsubmit=e=>{e.preventDefault();items[index]={id:items[index]?.id||crypto.randomUUID(),...Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))};draw();Hifi.toast('请保存关系人以应用地址变更')};
    draw();return {items,ready(){if(form.hidden)return true;form.scrollIntoView({block:'center'});Hifi.toast('请先保存或取消地址编辑');return false}};
  }
  function personal(){
    const items=own(),root=el('myAddresses');
    if(root){
      function draw(){render(root,items,i=>location.href='Add_address.html?id='+encodeURIComponent(items[i].id),()=>{if(Contacts.save())draw()},true)}
      draw();return;
    }
    const id=new URLSearchParams(location.search).get('id');
    const index=items.findIndex(a=>a.id===id),a=items[index]||{};
    if(id && index<0){location.replace('Receiving_address.html');return}
    const fields={street:'addressInput',door:'doorInput',person:'nameInput',mobile:'phoneInput'};
    for(const [key,input] of Object.entries(fields))el(input).value=a[key]||'';
    if(id)document.querySelector('h1').textContent='修改收货地址';
    const check=document.querySelector('input[type=checkbox]');check.checked=!items.length||index===0;check.disabled=check.checked;
    const chips=document.querySelectorAll('.label-chip');let label=a.label||'';
    function mark(){chips.forEach(btn=>btn.classList.toggle('is-on',btn.textContent===label))}
    chips.forEach(btn=>btn.onclick=()=>{label=btn.textContent===label?'':btn.textContent;mark()});mark();
    el('confirmBtn').onclick=()=>{
      const next={id:id||crypto.randomUUID(),label};
      for(const [key,input] of Object.entries(fields))next[key]=el(input).value.trim();
      if(!next.street||!next.person||(!/^1\d{10}$/.test(next.mobile)&&!(a.id==='initial'&&next.mobile===a.mobile)))return Hifi.toast('请填写地址、收货人和 11 位手机号');
      if(index>=0)items.splice(index,1);
      items.splice(check.checked?0:index<0?items.length:index,0,next);
      if(Contacts.save())location.href='Receiving_address.html';
    };
  }
  return {personal,contact,own,summary};
})();

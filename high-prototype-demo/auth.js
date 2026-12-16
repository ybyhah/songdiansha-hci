// UI-only forms. No account data is submitted or stored.
(() => {
  const get=id=>document.getElementById(id);
  const phone=get('phone'), secret=get('secret'), again=get('again'), feedback=get('feedback');
  get('reveal').onclick=e=>{
    const show=secret.type==='password';
    secret.type=show?'text':'password';
    e.currentTarget.setAttribute('aria-label',show?'隐藏密码':'显示密码');
    e.currentTarget.setAttribute('aria-pressed',show);
  };
  get('account').oninput=()=>feedback.textContent='';
  get('account').onsubmit=e=>{
    e.preventDefault();
    function warn(input,message){feedback.textContent=message;input.focus()}
    if(!/^1\d{10}$/.test(phone.value))return warn(phone,'请输入正确的 11 位手机号');
    if(!secret.value)return warn(secret,'请输入密码');
    if(again && !/^(?=.*[A-Za-z])(?=.*\d).{8,32}$/.test(secret.value))return warn(secret,'请设置 8–32 位密码，包含字母和数字');
    if(again && secret.value!==again.value)return warn(again,'两次输入的密码不一致');
    feedback.textContent=again?'格式校验通过，暂未接入注册服务。':'格式校验通过，暂未接入登录服务。';
  };
})();

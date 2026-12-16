// Demo profiles keyed by stable IDs. Use local calendar dates.
const Contacts = (() => {
  const seed = [
    ["1", "妈妈", "亲人", "4", "11-13", "生日", "喜欢养生", "围巾"],
    ["13", "子墨", "朋友", "5", "11-30", "生日", "爱看书", "钢笔"],
    ["4", "王经理", "同事", "1", "12-08", "乔迁", "商务感", "钢笔"],
    ["9", "白露", "朋友", "2", "12-15", "生日", "香薰", "香薰"],
    ["10", "陈晨", "朋友", "3", "12-19", "生日", "咖啡", "挂耳咖啡"],
    ["3", "女朋友", "亲人", "4", "12-24", "纪念日", "高颜值", "香水"],
    ["2", "老爸", "亲人", "5", "01-06", "生日", "好喝茶", "剃须刀"],
    ["11", "可可", "朋友", "1", "01-20", "生日", "绿植", "多肉"],
    ["6", "阿希", "朋友", "2", "02-14", "生日", "手账", "书签"],
    ["5", "大学室友 阿哲", "朋友", "3", "03-22", "生日", "数码控", "耳机"],
    ["7", "蒙蒙", "朋友", "4", "04-05", "生日", "烘焙", "模具"],
    ["8", "泽泽", "朋友", "5", "05-16", "生日", "球鞋", "护腕"],
    ["12", "子安", "朋友", "1", "06-01", "生日", "摄影", "胶卷"]
  ];
  const key = 'songdiansha.contacts.v1';
  let original;
  try { original = localStorage.getItem(key); } catch { /* read-only preview */ }
  const state = original ? JSON.parse(original) : {
    types: ['亲人','朋友','同事'],
    people: seed.map(([id,name,cat,avatar,date,occasion,idea,sent]) => ({
      id,name,cats:[cat],avatar,date,occasion,idea,
      history: id==='1' ? [[sent,'2026-09'],['保健品','']] : [[sent,'']],
      prefs: id==='1' ? ['实用','健康','不喜欢花哨'] : [],
      picks: id==='1' ? ['neck','tea','bath','pillow'] : []
    }))
  };
  const byId = id => state.people.find(person => person.id===id);
  const named = name => state.people.find(person => person.name===name);
  function save() {
    try {
      if (localStorage.getItem(key)!==original) throw new Error();
      const next = JSON.stringify(state);
      localStorage.setItem(key,next);
      original=next;
      return true;
    } catch { Hifi.toast('未能保存，请检查浏览器存储权限并刷新重试'); return false; }
  }
  function refresh() {
    try { if (localStorage.getItem(key)!==original) location.reload(); } catch { /* read-only preview */ }
  }
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{ if(e.key===key) refresh(); });
    const today = new Date();
    today.setHours(0,0,0,0);

    // 距基准日最近的一次生日 / 纪念日（跨年自动取下一年）
    function occasionDate(mmdd) {
      var p = mmdd.split('-');
      var y0 = today.getFullYear();
      for (var y = y0; y <= y0 + 1; y++) {
        var d = new Date(y, Number(p[0]) - 1, Number(p[1]));
        if (d >= today) return d;
      }
      return new Date(y0 + 1, 0, 1);
    }
    function daysUntil(mmdd) {
      if (!mmdd) return Infinity;
      return Math.round((occasionDate(mmdd) - today) / 86400000);
    }
  function dateText(p) {
    if (!p.date) return p.occasion || '未设置重要日子';
    const [m,d]=p.date.split('-').map(Number);
    return `${p.occasion || '重要日'} ${m}月${d}日`;
  }
  function typeButtons(group,attr) {
    const sample=group.querySelector(`[data-${attr}="同事"]`);
    for(const b of group.querySelectorAll(`[data-${attr}]`))if(b!==sample && b.dataset[attr]!=='all')b.remove();
    for(const name of state.types){
      const chip=sample.cloneNode(true);
      chip.dataset[attr]=name;
      chip.firstChild.textContent=name;
      const del=chip.querySelector('.cat-del');
      if(attr==='cat'){
        del.dataset.del=name;del.title='删除关系类型：'+name;
      }else del.remove();
      group.insertBefore(chip,sample);
    }
    sample.remove();
  }
  function option(name) {
    const btn=document.createElement('button');
    btn.type='button'; btn.className='relation-option block w-full text-left px-2 py-1.5 text-[11px] border-b border-[#d8d8d5]';
    btn.dataset.name=btn.textContent=name;
    return btn.outerHTML;
  }
  const names=state.people.map(p=>p.name).sort((a,b)=>a.localeCompare(b,'zh-CN'));
  const preferences=p=>[p.idea,...p.prefs,p.like,p.dislike && '避开'+p.dislike].filter(Boolean).join('、') || '暂未填写';
  const historyText=p=>p.history.map(([item,date])=>item+(date?'（'+date+'）':'')).join('、') || '暂无记录';
  return {occasionDate,daysUntil,preferences,historyText,state,byId,named,names,save,dateText,option,typeButtons};
})();

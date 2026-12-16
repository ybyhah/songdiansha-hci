// 同一品类可对应多个商品，品牌和规格不参与重复判断。
const buyingGuide = {
  massage: ['颈部按摩仪','在家阅读、看电视时放松肩颈','确认颈围、佩戴重量和操作方式，送长辈可优先考虑按键易辨认的款式。','使用前阅读说明书中的禁忌事项，清洁前先关闭电源。'],
  neck: ['颈部按摩仪','偏好温热体验的肩颈放松场景','确认温度是否可调、能否单独关闭加热，以及佩戴是否舒适。','初次使用建议从低档开始，感到不适时停止使用。'],
  scarf: ['围巾','秋冬通勤、旅行和生日送礼','格纹适合搭配纯色外套，选购前确认围巾长宽和羊绒含量。','按水洗标清洁，晾干后折叠收纳。'],
  aroma: ['香薰','新居布置、生日或纪念日','先了解对方的气味偏好，再确认香型、容量和礼盒内含物。','保持通风，远离儿童、宠物和易燃物。'],
  tea: ['茶具','日常品茶、新居待客','六件套适合成套赠送，确认壶杯数量、容量和茶盘尺寸。','签收时检查磕碰和裂纹，清洗后充分晾干。'],
  cup: ['保温杯','办公室冲调饮品、日常通勤','关注杯身容量、杯盖密封和搅拌部件的清洗方式。','清洗前查看防水说明，避免电动底座浸水。'],
  bath: ['足浴盆','居家泡脚和晚间放松','先量好收纳位置，确认装水后的搬运、排水和清洗是否方便。','按说明书控制水位和温度，清洁前断电。'],
  pillow: ['乳胶枕','卧室寝具和日常休息','结合睡姿、肩宽和惯用枕高挑选，先确认是否对乳胶过敏。','根据洗护标识处理枕芯与枕套，避免长时间暴晒。']
};
for(const [id,row] of Object.entries(additions)) buyingGuide[id]=[row[4].split(' ')[0],...row.slice(5,8)];
const requestedGift = new URLSearchParams(location.search).get('gift');
const giftId = Object.hasOwn(gifts, requestedGift) ? requestedGift : 'massage';
const [giftName, price, category, description] = gifts[giftId];
const [kind, occasion, advice, care] = buyingGuide[giftId];
const byId = id => document.getElementById(id);
const giftQuery = '?gift=' + giftId;

function illustration(index) {
  const src = giftAssets.photo(index === 3 ? 'box' : giftId, index === 0 || index === 3);
  return `<img class="${['','full','zoom',''][index]}" alt="${index === 3 ? '礼盒包装参考' : giftName}" src="${src}">`;
}
function setupGallery() {
  const hero = byId('heroPhoto');
  const thumbs = byId('thumbnails');
  const captions = ['场景','全图','细节','包装参考'];
  let current = 0;
  function show(index) {
    current = index % captions.length;
    hero.innerHTML = illustration(current) + `<span>${captions[current]}　${current+1} / 4</span>`;
    Array.from(thumbs.children).forEach((button,i) => button.setAttribute('aria-pressed',i === current));
  }
  captions.forEach((title,i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label',title+'图');
    button.innerHTML = illustration(i);
    button.onclick = () => show(i);
    thumbs.append(button);
  });
  hero.onclick = () => show(current+1);
  show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (!document.hidden && byId('buyDrawer').classList.contains('hidden') && location.hash !== '#reviews' && !byId('gallery').matches(':hover,:focus-within')) show(current+1);
    }, 4500);
  }
}
let selectDelivery;
function setupAddress() {
  const form=byId('addressForm'), change=byId('changeAddress'), confirm=byId('buyConfirm');
  const choice=byId('addressChoice'),summary=byId('addressSummary'),source=byId('addressSource');
  let person,available=[],selected,initialized=false;
  function edit(open){
    form.hidden=!open;change.hidden=confirm.disabled=open;
    choice.hidden=open||available.length<2;
    if(open){
      for(const key of ['person','mobile','street'])form.elements[key].value=selected?.[key]||'';
      if(selected?.door)form.elements.street.value+=' '+selected.door;
      form.elements.person.focus();
    }
  }
  function show(a,temporary=false){
    selected=a;
    summary.textContent=a?AddressBook.summary(a):'请填写收货地址';
    summary.dataset.ready=a?'1':'';
    source.textContent=temporary?'仅本次使用':!a?'':person?.addresses?.includes(a)?person.name+'的地址':person&&!person.addresses?.length?'对方未填，使用我的默认地址':'我的地址';
    edit(false);
  }
  selectDelivery=recipient=>{
    if(initialized && person===recipient)return;
    initialized=true;person=recipient;
    const theirs=person?.addresses||[];
    available=[...theirs,...AddressBook.own()];choice.replaceChildren();
    available.forEach((a,i)=>choice.add(new Option((i<theirs.length?person.name:'我的')+' · '+[a.street,a.door].filter(Boolean).join(' ')+' · '+a.person,String(i))));
    show(available[0]);
  };
  choice.onchange=()=>show(available[Number(choice.value)]);
  change.onclick=()=>edit(true);
  form.onreset=()=>edit(false);
  form.onsubmit=e=>{
    e.preventDefault();choice.selectedIndex=-1;
    show(Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()])),true);
  };
  selectDelivery();
}
function reviewRoute() {
  const open = location.hash === '#reviews';
  document.querySelector('main').classList.toggle('hidden',open);
  byId('reviews').classList.toggle('hidden',!open);
  document.querySelector('header h1').textContent = open ? '全部评价' : '详情';
  const back = document.querySelector('header a');
  back.href = open ? '#detail' : 'home.html';
  back.setAttribute('aria-label',open ? '返回商品详情' : '返回礼品池');
}
if (byId('gallery')) {
  byId('productName').textContent = giftName;
  byId('productPrice').textContent = '¥ ' + price.toFixed(2);
  byId('productTags').textContent = category;
  document.querySelector('a[href="trace.html"]').href += giftQuery;
  document.querySelectorAll('[data-photo="current"]').forEach(slot => slot.dataset.photo = giftId);
  byId('kindName').textContent = kind;
  const [styles,focus,points,alternative] = {
    massage:['礼盒装 · 灰色|礼盒装 · 米白|标准装 · 原色','弧形内侧|前端按键','两侧从后颈向前包围，选购时留意开口大小。|按键靠近手边，试戴时可确认是否容易触及。','neck'],
    neck:['礼盒装 · 灰色|礼盒装 · 米白|标准装 · 原色','佩戴开口|温热体验','开口朝前，留意衣领与机身之间的空间。|送给怕热的人，选购前确认能否单独关闭加热。','massage'],
    scarf:['经典格纹 · 驼色|经典格纹 · 米白|经典格纹 · 灰色','格纹配色|流苏收边','浅色线条和驼色底相间，搭配纯色外套更显层次。|短流苏自然垂落，围裹时可以把两端错开。','aroma'],
    tea:['礼盒装 · 米白|礼盒装 · 青瓷色|标准装 · 青瓷色','釉面光泽|杯口弧度','柔和浅釉适合观察茶汤颜色。|杯口微微外展，拿取时留意烫手。','cup'],
    aroma:['单支 · 雪松调|单支 · 花香调|礼盒装 · 木质调','琥珀瓶身|藤枝扩香','暖色玻璃和木质家具搭配自然。|可从少量藤枝开始，再按房间大小调整。','scarf'],
    cup:['标准装 · 绿色|标准装 · 米白|礼盒装 · 绿色','透明杯盖|一键操作','不必频繁开盖就能看到搅拌情况。|杯身按键位置醒目，选购前确认清洁方式。','tea'],
    bath:['标准装 · 米白|标准装 · 灰色|礼盒装 · 米白','宽口设计|底部滚轮','检查盆口宽度是否适合双脚自然放置。|沟槽容易积水，使用后注意清洁和晾干。','pillow'],
    pillow:['标准款 · 米白|低枕款 · 米白|高枕款 · 米白','高低曲线|表面孔隙','两侧高度不同，挑选时可参考惯用睡姿。|枕面分布细小孔隙，建议搭配透气枕套。','bath']
  }[giftId] || ['礼盒装 · 灰色|礼盒装 · 米白|礼盒装 · 牛皮纸','','',additions[giftId][8]];
  const variants=styles.split('|');
  document.querySelectorAll('.spec-chip').forEach((chip,i)=>chip.dataset.spec=chip.textContent=variants[i]);
  byId('specList').textContent=variants.join(' / ');
  const other=gifts[alternative];
  const [headline, detail, question, answer] = {
    massage:['给晚饭后的沙发时光','弧形机身从两侧环绕颈部。把开关放在手边，坐着看书时也能摸到。','第一次送按摩仪，先问什么？','问问对方喜不喜欢颈部被包裹的感觉，再确认佩戴范围和按键大小。'],
    neck:['把暖意留给下班后','温热款适合喜欢热敷的人。弧形内侧贴近后颈，前端留出佩戴开口。','一定要选温热款吗？','如果对方怕热，先确认加热能否独立关闭，再决定是否选温热款。'],
    tea:['新家里的第一壶茶','浅色釉面衬出茶汤颜色，杯口向外微微展开。适合两个人慢慢喝，也方便来客时分茶。','送乔迁礼物要考虑什么？','看看对方家里常用的桌面大小，问清套装是否含茶盘，避免重复购置。'],
    cup:['让咖啡和办公桌更合拍','杯盖上方可以观察搅拌状态。给习惯在工位冲饮的人，清洗是否方便和搅拌功能一样重要。','可以放进通勤包吗？','出行前先确认杯盖是否防漏。主要在工位使用时，更值得关注杯底稳定性。'],
    scarf:['把暖色格纹系进冬天','驼色与米色交织，细密格纹搭配流苏边。配深色外套时有层次，搭浅色针织衫也很自然。','不知道对方的尺寸怎么选？','留意对方习惯单圈披搭还是多圈围裹，再对照围巾长度选择。'],
    aroma:['为新居添一点熟悉的气息','琥珀色瓶身和藤枝适合放在玄关或边柜。选香时可以从对方常用的洗护香型找灵感。','对方不喜欢浓香怎么办？','先了解对方是否接受香氛。若对气味敏感，可以考虑茶具等无香礼物。'],
    pillow:['从习惯的睡姿开始挑枕头','波浪形轮廓两侧有高低差。先了解对方喜欢的高度和软硬度，避免只凭外观下单。','怎么判断枕高是否合适？','参考对方现用枕头受压后的高度，侧睡和仰睡的支撑需求也会不同。'],
    bath:['睡前留一段泡脚时间','宽口盆身便于放入双脚，底部滚轮清晰可见。选给长辈时，尤其要考虑接水和倒水的路线。','家里空间小怎么选？','先量收纳位置和卫生间门宽，确认电源与排水位置，避免端着满盆水走动。']
  }[giftId] || [occasion,description,'适合搭配什么一起送？',`可以搭配${other[0]}，两件合计 ¥${price+other[1]}。`];
  byId('giftGuide').innerHTML=`<div class="story"><small>${kind}　/　选礼手记</small><h2>${headline}</h2><p>${detail}</p>
    <img src="${giftAssets.photo(giftId)}" alt="${giftName}"></div>
    <h3>细节放大看</h3><div class="detail-pairs">${focus.split('|').map((title,i)=>`<div><div class="crop"><img src="${giftAssets.photo(giftId)}" alt="${title}"></div><b>${title}</b><p>${points.split('|')[i]}</p></div>`).join('')}</div>
    <h3>礼盒配色参考</h3><div class="wrap-grid">${['grey','cream','kraft'].map((color,i)=>`<figure><img src="${giftAssets.photo('wrap-'+color)}" alt="">${['雾灰','米白','原色牛皮纸'][i]}</figure>`).join('')}</div>
    <div class="guide-row"><b>01</b><div><h3>适用场景</h3><p>${occasion}</p></div></div>
    <div class="guide-row"><b>02</b><div><h3>选购建议</h3><p>${advice}</p></div></div>
    <div class="guide-row"><b>03</b><div><h3>使用与养护</h3><p>${care}</p></div></div>
    <div class="gift-note"><img src="${giftAssets.photo('box',true)}" alt="礼盒包装参考"><div><h3>送礼前的小准备</h3><p>向店铺确认礼盒和贺卡是否随附。直接寄给对方时，记得询问能否隐藏价格。</p></div></div>
    <h3>两款怎么选</h3><div class="compare-gifts"><div><b>当前款 · ¥${price}</b><p>${description}</p></div>
    <a href="gift-detail.html?gift=${alternative}"><img src="${giftAssets.photo(alternative,true)}" alt=""><b>${other[0]} · ¥${other[1]} ›</b><p>${other[3]}</p></a></div>
    <h3>购买前常问</h3><details open><summary>${question}</summary><p>${answer}</p></details>
    <details><summary>想赶在重要日子前送到？</summary><p>先确认收货地址和对方方便签收的时间，再向客服询问发货地、预计送达日和节假日安排。</p></details>
    <details><summary>签收后如何处理破损或退换？</summary><p>保留外箱、商品与配件，拍照记录破损处，联系店铺确认退换条件后再寄回。</p></details>`;
  document.querySelector('a[href="inspiration-select.html"]').href += giftQuery;
  if(!focus) {const pair=document.querySelector('.detail-pairs');pair.previousElementSibling.remove();pair.remove();}
  setupGallery();
  setupAddress();
  window.addEventListener('hashchange', reviewRoute);
  reviewRoute();
} else {
  document.querySelector('a[href="gift-detail.html"]').href += giftQuery;
  byId('traceProduct').textContent = giftName;
  if (additions[giftId]) {
    document.querySelectorAll('[data-trace]').forEach(node=>node.textContent='待核验');
    document.querySelector('.proofs').textContent='暂无可核验的证书';
  } else {
  const [factory,origin,code]= {
    massage:['栖礼舒享电器厂','浙江 · 温州','MA'], neck:['栖礼舒享电器厂','浙江 · 温州','NK'],
    scarf:['云织纺织工坊','内蒙古 · 鄂尔多斯','SC'],tea:['素岚陶瓷工坊','江西 · 景德镇','TE'],
    aroma:['栖木香氛工坊','浙江 · 杭州','AR'],cup:['云川杯具厂','浙江 · 永康','CU'],
    bath:['沐禾生活电器厂','浙江 · 宁波','BA'],pillow:['安眠寝具工坊','江苏 · 南通','PI']
  }[giftId] || ['未核验','未核验',giftId.toUpperCase()];
  const serial=code+'-260916';
  const fields=['SAMPLE-'+serial,factory,origin,'2026-09-16','SAMPLE-QC-'+serial];
  document.querySelectorAll('[data-trace]').forEach((node,i)=>node.textContent=fields[i]);
  document.querySelector('.proofs').innerHTML=['商品溯源凭证','质量检验报告'].map((title,i)=>`<figure>
    <h3 aria-label="${title}样张，无认证效力">${title}</h3><p>${giftName}</p><b>${fields[i?4:0]}</b>
    <p>${i?'抽检项目　外观、包装与标签一致性':'生产单位　'+factory}</p><p>${i?'记录类型　外观检查':'批次登记　2026-09-17'}</p></figure>`).join('');
}
}

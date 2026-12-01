(() => {
'use strict';
const host=document.querySelector('#fairy-home');
host.innerHTML=`<button id="fairy-launcher" class="fairy-launcher" aria-label="衣衣穿搭小精灵，点击服务，拖动移动；聚焦后方向键移动" aria-controls="fairy-panel" aria-expanded="false"><img src="assets/fairy.png" alt="金色叶发、绿衣、带翅膀和星星魔杖的穿搭小精灵" draggable="false"><span>衣衣 · 点我帮忙</span></button>
<aside id="fairy-panel" class="fairy-panel" role="region" aria-label="衣衣快捷服务" hidden><div class="fairy-panel-top"><div><strong>衣衣 · 你的穿搭小精灵</strong><small>快捷问答 · 本地规则</small></div><button id="fairy-close" aria-label="关闭小精灵服务">×</button></div><div class="fairy-panel-scroll"><div class="fairy-points-card"><div><strong>签到积分</strong><small>登录完整版查看账号积分</small></div><a class="fairy-points-action" id="fairy-points-link" href="https://yixu-style-studio.dyedfennel.chatgpt.site/?view=rewards">查看与签到</a></div><p class="fairy-welcome">想找搭配、看博主，还是了解配色？点下面的入口，也可以直接问我。</p><div class="fairy-shortcuts"><button data-fairy-go="today">✧ 今日穿搭 <kbd>Alt 1</kbd></button><button data-fairy-go="closet">♧ 我的衣橱 <kbd>Alt 2</kbd></button><button data-fairy-go="inspiration">▧ 博主灵感 <kbd>Alt 3</kbd></button><button data-fairy-go="community">♧ 衣友圈</button><button data-fairy-go="saved">♡ 收藏搭配 <kbd>Alt 4</kbd></button><button id="fairy-avatar">♧ 我的虚拟人</button><button id="fairy-daily">✧ 今日主动建议</button><button id="fairy-profile">☷ 我的档案 <kbd>Alt P</kbd></button><button id="fairy-new-look">↻ 换一套搭配</button></div><div class="fairy-questions"><button>今天怎么穿？</button><button>肤色怎么配色？</button><button>网红感怎么穿？</button><button>年龄会限制风格吗？</button></div><div id="fairy-chat" class="fairy-chat" role="log" aria-live="polite" aria-relevant="additions"></div><form id="fairy-question-form"><label for="fairy-question" class="sr-only">问小精灵一个穿搭问题</label><input id="fairy-question" maxlength="200" placeholder="例如：15度下雨怎么穿？" autocomplete="off" required><button type="submit" aria-label="发送问题">↑</button></form><div class="fairy-settings"><label>精灵大小 <select id="fairy-size"><option value="small">小巧</option><option value="medium">适中</option><option value="large">稍大</option></select></label><button id="fairy-reset">恢复右下角</button></div><label class="fairy-season-setting">衣衣衣橱 <select id="fairy-outfit-mode"><option value="seasonal">跟随春夏秋冬</option><option value="original">原始绿叶装</option></select></label><p class="fairy-help">拖动精灵移动 · 聚焦后方向键微调<br>F1 或 ? 展开 · Esc 关闭 · 按住 Shift 加快移动<br>支持天气、配色、年龄、风格和页面索引简答；未连接大模型。</p></div></aside>`;
const launcher=document.querySelector('#fairy-launcher'),panel=document.querySelector('#fairy-panel'),chat=document.querySelector('#fairy-chat'),question=document.querySelector('#fairy-question');
let daily=null;let position={x:0,y:0},drag=null,lastDrag=-Infinity,panelOpen=false;
const $=s=>document.querySelector(s);
const constrain=(n,lo,hi)=>Math.max(lo,Math.min(Math.max(lo,hi),n));
function available(){const bar=document.querySelector('.bottom-nav');return {w:innerWidth,h:innerHeight-(bar?.offsetHeight||0)};}
function save(key,value){try{localStorage.setItem('yixu-'+key,JSON.stringify(value));}catch{}}
function read(key){try{return JSON.parse(localStorage.getItem('yixu-'+key));}catch{return null;}}
function apply(x,y,persist=false){const {w,h}=available();position={x:constrain(x,8,w-launcher.offsetWidth-8),y:constrain(y,8,h-launcher.offsetHeight-8)};launcher.style.left=position.x+'px';launcher.style.top=position.y+'px';if(persist)save('fairy-position',{x:position.x/Math.max(1,w-launcher.offsetWidth),y:position.y/Math.max(1,h-launcher.offsetHeight)});placePanel();positionDaily();}
function reset(){const {w,h}=available();apply(w-launcher.offsetWidth-18,h-launcher.offsetHeight-24,true);}
function restore(){const p=read('fairy-position'),{w,h}=available();if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))apply(p.x*(w-launcher.offsetWidth),p.y*(h-launcher.offsetHeight));else reset();}
function placePanel(){if(!panelOpen)return;const {w,h}=available(),r=launcher.getBoundingClientRect(),width=Math.min(350,w-24);panel.style.width=width+'px';panel.style.maxHeight=Math.max(130,h-24)+'px';const height=Math.min(panel.scrollHeight,h-24);const top=r.top>=height+12?r.top-height-10:r.bottom+height+12<h?r.bottom+10:12;panel.style.left=constrain(r.right-width,12,w-width-12)+'px';panel.style.top=constrain(top,12,h-height-12)+'px';}
function toggle(force){panelOpen=typeof force==='boolean'?force:!panelOpen;panel.hidden=!panelOpen;launcher.setAttribute('aria-expanded',String(panelOpen));if(panelOpen){placePanel();$('#fairy-close').focus({preventScroll:true});}else launcher.focus({preventScroll:true});}
launcher.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=launcher.getBoundingClientRect();drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:r.left,y:r.top,moved:false};launcher.setPointerCapture(e.pointerId);});
launcher.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){launcher.classList.add('dragging');apply(drag.x+dx,drag.y+dy);}});
function finish(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved){lastDrag=performance.now();apply(position.x,position.y,true);}drag=null;launcher.classList.remove('dragging');}
launcher.addEventListener('pointerup',finish);launcher.addEventListener('pointercancel',finish);launcher.addEventListener('lostpointercapture',finish);
launcher.addEventListener('click',e=>{if(performance.now()-lastDrag<250){e.preventDefault();return;}toggle();});
launcher.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();const n=e.shiftKey?32:10;apply(position.x+delta[0]*n,position.y+delta[1]*n,true);});
$('#fairy-close').onclick=()=>toggle(false);
function navigate(view){window.Yixu.navigate(view);toggle(false);const heading=document.querySelector('#view-'+view+' .section-heading');heading?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
document.querySelectorAll('[data-fairy-go]').forEach(b=>b.onclick=()=>navigate(b.dataset.fairyGo));
$('#fairy-avatar').onclick=()=>{toggle(false);window.Yixu.openAvatar?.();};$('#fairy-daily').onclick=()=>{toggle(false);showDaily(true);};
$('#fairy-profile').onclick=()=>{toggle(false);window.Yixu.openProfile();};$('#fairy-new-look').onclick=()=>{window.Yixu.navigate('today');window.Yixu.recommend();toggle(false);};
const isTyping=target=>target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable=true]');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panelOpen){toggle(false);return;}if(document.querySelector('dialog[open]')||isTyping(e.target)||e.ctrlKey||e.metaKey)return;if(e.key==='F1'||e.key==='?'){e.preventDefault();toggle();return;}if(e.altKey){const view={Digit1:'today',Digit2:'closet',Digit3:'inspiration',Digit4:'saved'}[e.code];if(view){e.preventDefault();navigate(view);}else if(e.code==='KeyP'){e.preventDefault();toggle(false);window.Yixu.openProfile();}}});
function answer(raw){const text=raw.trim(),{profile,config,current,closetCount}=window.Yixu.context();
if(/积分|签到|兑换|商城|食物|投喂/.test(text))return '点小精灵里的「查看与签到」，登录同一账号就能查看积分和签到。';
if(/试衣间|虚拟衣物|虚拟单品/.test(text)){if(/打开|进入|在哪|哪里/.test(text))window.TryOnUI?.open();return '在衣橱里点击「虚拟单品」查看2D款式示意，再点「加入试衣间」，可在你的插画虚拟人上预览。你还可以下载搭配预览图。';}
if(/打开|跳转|在哪|哪里|怎么找|进入|索引|快捷键/.test(text)){
if(/衣友|社区|评论|互动/.test(text)){window.Yixu.navigate('community');return '已打开衣友圈入口。点击「打开衣序完整版」即可前往社区。';}
if(/衣橱/.test(text)){window.Yixu.navigate('closet');return `已打开我的衣橱。你目前有 ${closetCount} 件单品，可填写适用温度后优先参与搭配。`;}
if(/博主|灵感/.test(text)){window.Yixu.navigate('inspiration');return '已打开灵感手册：上方是真人博主穿搭；下方可上传你有权使用的图片，填写博主原始链接并保存。';}
if(/档案|资料|年龄/.test(text))return '点击上方「我的档案」，第一步可以填写年龄、身高、体重；第二步设置风格与常用穿搭方向。也可按 Alt + P 打开。';
if(/收藏/.test(text)){window.Yixu.navigate('saved');return '已打开「我的衣橱 → 收藏搭配」。今日穿搭里的爱心用于收藏，这里可以下载搭配清单。';}
return 'Alt + 1 今日穿搭；Alt + 2 我的衣橱；Alt + 3 博主灵感；Alt + 4 收藏；Alt + P 档案；F1 或 ? 展开精灵；Esc 关闭。输入文字时不会触发这些页面快捷键。';}
if(/身形|身材|梨形|苹果|H型|h型|倒三角|沙漏/.test(text))return (current.reasons.find(x=>x[0]==='身形与版型')?.[1]||'可以在档案第一步选择身形参考。')+' 在档案里可以选择梨形、苹果型、H型、沙漏型、倒三角或不确定，也可以选择不按身形调整。';
if(/年龄|几岁|岁数|年纪/.test(text))return (current.reasons.find(x=>x[0]==='年龄与生活场景')?.[1]||'年龄可以留空。')+' 年龄可以辅助生活阶段的建议，但网红感、日常款、简约款都能选择。档案中也可以关闭年龄参考。';
if(/肤色|冷暖|配色|显白|颜色/.test(text))return current.reasons.find(x=>x[0]==='肤色与配色')[1]+' 如果不确定冷暖调，可先在自然光下试穿，不需要强行归类。';
if(/节日|春节|圣诞|万圣|元旦|情人节/.test(text))return current.reasons.find(x=>x[0]==='节日与氛围')?.[1]+' 可以在今日穿搭选择自动识别，或手动选择节日提前搭配。实际厚薄仍按温度。';
if(/耳环|项链|戒指|围巾|丝巾|手链|首饰|配饰|包包|袜子|鞋袜/.test(text))return current.accessoryReason+' 本套已选：'+current.accessories.filter(x=>x.selected).map(x=>x.label+'：'+x.name).join('；')+'。你可以在配饰卡片上逐件加入或移除。';
if(/长相|五官|领口/.test(text))return current.reasons.find(x=>x[0]==='五官与细节')[1]+' 这是可尝试的方向，具体以你喜欢的效果和穿着感为准。';
if(/网红|出片|拍照/.test(text))return '网红感可以把一个有轮廓的包、纹理或醒目细节作为焦点，其他部分保持清爽。在「穿搭方向」选网红感即可更新方案；这表示造型方向，不代表实时热榜。年龄不限制尝试。';
if(/简约|极简/.test(text))return '简约款优先素面包、小型配件和清晰轮廓。选一组主色与辅助色，减少装饰就好；在「穿搭方向」选择简约款可直接试。';
if(/日常|舒服|舒适/.test(text)&&!/温度|度|下雨/.test(text))return '日常款优先好走路的软底鞋、实用包和活动余量。可以用已有衣橱重复搭配，换配件就能调整氛围。穿搭方向选「日常款」，再按今天的温度和安排微调。';
if(/衣友|社区|评论|点赞/.test(text))return '点顶部「衣友圈」，可以从那里打开完整版社区。';
if(/小红书|抖音|快手|微博/.test(text))return '打开「灵感手册」看穿搭参考，也可把自己的灵感保存到当前浏览器。';
if(/妆容|化妆|口红|眼影|腮红/.test(text))return (current.makeup?.summary||'妆容完全可选。')+' '+(current.makeup?.steps||[]).map(x=>x.join('：')).join('；')+' 可以在可选妆容卡片选择不推荐彩妆。';
if(/照片|试穿|生成图|虚拟人|分身/.test(text))return '在「我的虚拟人」选择发型、肤色和身形，再到「我的衣橱 → 试衣间」查看换装。';
if(/天气|温度|怎么穿|搭配|度|下雨|下雪|怕冷/.test(text)){const m=text.match(/(-?\d{1,2})\s*(?:°\s*C?|℃|度)/i),t=m?Number(m[1]):config.temp;if(t< -15||t>42)return '目前温度滑块支持 −15 至 42°C。极端温度需要按当地预警和户外时长额外调整。';const weather=/雨/.test(text)?'雨':/雪/.test(text)?'雪':config.weather;const p=/怕冷/.test(text)?{...profile,thermal:'cold'}:profile;const look=StyleEngine.recommend(p,{...config,temp:t,weather});return `${t}°C · ${weather}，可以这样穿：\n${look.items.map(x=>x.label+'：'+x.name).join('\n')}\n\n${look.description}\n这是当前问题的建议，不会改动已保存的档案或天气。`;}
if(/你好|谢谢|嗨/.test(text))return `你好${profile.nickname?'，'+profile.nickname:''}！我可以回答简单的天气穿衣、配色、年龄与风格问题，也能帮你找到衣橱和博主灵感。`;
return '我目前支持简单穿搭问答和页面索引，还没有连接大模型。可以试问「15度下雨怎么穿」「肤色怎么配色」「年龄会限制风格吗」，或用上面的快捷入口。';}
function append(role,text){const entry=document.createElement('div');entry.className='fairy-message '+role;entry.textContent=text;chat.append(entry);while(chat.children.length>12)chat.firstElementChild.remove();}
function ask(text){if(!text.trim())return;append('user',text.trim());append('assistant',answer(text));question.value='';requestAnimationFrame(()=>{const scroll=$('.fairy-panel-scroll');scroll.scrollTop=Math.max(0,$('#fairy-question-form').offsetTop-scroll.clientHeight+100);placePanel();});}
$('#fairy-question-form').onsubmit=e=>{e.preventDefault();ask(question.value);};document.querySelectorAll('.fairy-questions button').forEach(b=>b.onclick=()=>ask(b.textContent));
function setSize(value){const size={small:72,medium:innerWidth<600?82:96,large:118}[value]||96;launcher.style.width=size+'px';launcher.style.height=Math.round(size*1.2)+'px';$('#fairy-size').value=value;}
$('#fairy-size').onchange=e=>{save('fairy-size',e.target.value);setSize(e.target.value);apply(position.x,position.y,true);};$('#fairy-reset').onclick=reset;
setSize(['small','medium','large'].includes(read('fairy-size'))?read('fairy-size'):'medium');restore();
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{setSize($('#fairy-size').value);restore();placePanel();},100);});
window.addEventListener('yixu:data-cleared',()=>{chat.replaceChildren();try{localStorage.removeItem('yixu-fairy-size');}catch{}setSize('medium');reset();});


const outfitMode=$('#fairy-outfit-mode'),seasonFiles={'春':['spring','春日花花披肩'],'夏':['summer','夏日草帽小裙'],'秋':['autumn','秋日暖杏开衫'],'冬':['winter','冬日绒绒外套']};outfitMode.value=read('fairy-seasonal')==='original'?'original':'seasonal';
function updateSeasonOutfit(){const season=window.Yixu.context().config.season,[file,name]=seasonFiles[season]||seasonFiles['秋'],original=outfitMode.value==='original',img=launcher.querySelector('img'),src=original?'assets/fairy.png':'assets/fairy-'+file+'.png';if(img.getAttribute('src')!==src)img.src=src;img.alt=original?'衣衣原始绿叶造型':'衣衣 · '+name+'，保留金色叶发、笑脸、翅膀和星杖';launcher.title=original?'衣衣 · 原始绿叶装':'衣衣 · '+season+'季服饰';}
launcher.querySelector('img').addEventListener('error',()=>{const img=launcher.querySelector('img');if(img.getAttribute('src')!=='assets/fairy.png'){img.src='assets/fairy.png';img.alt='衣衣原始绿叶造型，季节图片暂不可用';}});outfitMode.onchange=()=>{save('fairy-seasonal',outfitMode.value);updateSeasonOutfit();};window.addEventListener('yixu:look',updateSeasonOutfit);window.addEventListener('yixu:data-cleared',()=>{try{localStorage.removeItem('yixu-fairy-seasonal');}catch{}outfitMode.value='seasonal';updateSeasonOutfit();});updateSeasonOutfit();

// A compact first-visit recommendation; no automatic location or weather request.
function dailyKey(){return 'yixu-daily-'+HolidayEngine.parts().key;}
function dismissed(){try{return sessionStorage.getItem(dailyKey())==='1';}catch{return false;}}
function dismissDaily(){if(daily)daily.hidden=true;try{sessionStorage.setItem(dailyKey(),'1');}catch{}}
function positionDaily(){if(!daily||daily.hidden)return;const r=launcher.getBoundingClientRect(),w=Math.min(310,innerWidth-24),h=daily.offsetHeight;daily.style.width=w+'px';daily.style.left=constrain(r.right-w,12,innerWidth-w-12)+'px';daily.style.top=constrain(r.top-h-12,12,innerHeight-h-12)+'px';}
function updateDaily(){if(!daily||daily.hidden)return;const {profile,current,config}=window.Yixu.context(),h=current.holiday,live=window.Yixu.isLiveWeather();daily.querySelector('.daily-heading').textContent=(profile.nickname?profile.nickname+'，':'')+'衣衣的今日穿搭建议';daily.querySelector('.daily-context').textContent=(h.manual?'手动节日预览：'+h.name:h.id==='none'?h.date+' · 日常':h.date+' · '+h.name)+' · '+config.temp+'°C'+(live?' 体感温度':' 手动温度');daily.querySelector('.daily-copy').textContent=[current.items.find(x=>x.category==='top')?.name,current.items.find(x=>x.category==='bottom')?.name,current.items.find(x=>x.category==='outer')?.name].filter(Boolean).join(' ＋ ');daily.querySelector('.daily-detail').textContent=live?'鞋包与配饰已经搭配好，可以在虚拟人上一起预览。':'还未获取实际天气，当前按手动温度推荐；可先更新天气再看搭配。';positionDaily();}
function showDaily(force=false){if((!force&&dismissed())||document.querySelector('dialog[open]'))return;daily.hidden=false;updateDaily();}
daily=document.createElement('aside');daily.id='fairy-daily-card';daily.hidden=true;daily.setAttribute('aria-label','衣衣今日穿搭建议');daily.innerHTML='<div class="daily-top"><strong class="daily-heading"></strong><button class="daily-close" aria-label="收起今日建议">×</button></div><span class="daily-context"></span><p class="daily-copy"></p><small class="daily-detail"></small><div class="daily-actions"><button id="daily-avatar">在虚拟人上看 ↗</button><button id="daily-weather">更新实际天气 ↻</button></div>';document.body.append(daily);
daily.querySelector('.daily-close').onclick=dismissDaily;daily.querySelector('#daily-avatar').onclick=()=>{dismissDaily();window.Yixu.showAvatar?.();document.querySelector('.outfit-card').scrollIntoView({block:'start',behavior:'smooth'});};daily.querySelector('#daily-weather').onclick=()=>{window.Yixu.updateWeather();};
window.addEventListener('yixu:look',updateDaily);window.addEventListener('resize',positionDaily);document.querySelector('#profile-dialog').addEventListener('close',()=>setTimeout(()=>showDaily(),300));setTimeout(()=>showDaily(),1100);
})();

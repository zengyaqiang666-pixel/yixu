/* Deterministic, explainable styling prototype; no remote model calls. */
globalThis.StyleEngine = (() => {
const styles=[
{id:'sweet',name:'甜美浪漫',en:'SWEET & ROMANTIC',caption:'轻甜细节，恰到好处',titles:['给日常加一点甜','轻轻柔柔，也很出彩'],tops:['圆领细针织衫','小翻领棉质衬衫'],bottoms:['高腰 A 字中长裙','细褶中长裙'],shoes:'平底玛丽珍鞋',bag:'小号圆角手提包'},
{id:'gentle',name:'温柔气质',en:'SOFT & ELEGANT',caption:'柔软质地，舒展自在',titles:['把温柔穿在身上','不费力的温柔感'],tops:['柔软 V 领针织衫','垂坠感长袖衬衫'],bottoms:['垂坠感中长裙','高腰直筒长裙'],shoes:'软底芭蕾平底鞋',bag:'简洁肩背包'},
{id:'french',name:'法式日常',en:'EFFORTLESS FRENCH',caption:'一点随性，一点精致',titles:['随性，也有小心思','日常里的法式松弛'],tops:['细条纹棉质长袖衫','小翻领衬衫'],bottoms:['高腰直筒牛仔裤','微阔直筒长裤'],shoes:'圆头平底乐福鞋',bag:'小号皮质斜挎包'},
{id:'minimal',name:'简约通勤',en:'MODERN & MINIMAL',caption:'干净线条，利落有度',titles:['让线条说话','从容开启工作日'],tops:['简洁圆领打底衫','挺括棉质衬衫'],bottoms:['垂坠直筒西裤','高腰阔腿西裤'],shoes:'平底皮质乐福鞋',bag:'结构感通勤托特包'},
{id:'natural',name:'松弛自然',en:'RELAXED & NATURAL',caption:'轻松穿着，自然好看',titles:['给身体留一点空间','周末，穿得轻松一点'],tops:['宽松棉质衬衫','柔软落肩长袖衫'],bottoms:['宽松直筒长裤','高腰棉质阔腿裤'],shoes:'轻便帆布运动鞋',bag:'棉质托特包'},
{id:'sport',name:'休闲运动',en:'CLEAN & SPORTY',caption:'舒适在线，活力随行',titles:['轻快出门，自在行动','舒服，是今天的主角'],tops:['棉质圆领长袖 T 恤','吸湿速干长袖衫'],bottoms:['直筒运动长裤','宽松束脚运动裤'],shoes:'缓震运动鞋',bag:'轻量尼龙斜挎包'}];
const palettes={warm:[['奶油白','#f5e8ce'],['燕麦色','#cbb89d'],['可可棕','#89634d']],cool:[['冷白','#f0f1f5'],['雾蓝','#a6b8cd'],['莓果色','#92596e']],neutral:[['柔白','#f4eee7'],['浅灰褐','#bcb0a8'],['可可棕','#8e6d58']],unknown:[['柔白','#f2eeeb'],['灰紫','#b8a9c3'],['深灰','#65616c']],pink:[['柔白','#f4eeed'],['烟粉','#cda6b3'],['莓果色','#93556f']],blue:[['冷白','#f0f1f5'],['雾蓝','#a6b8cd'],['藏蓝','#3b465c']],earth:[['奶油白','#f5e8ce'],['燕麦色','#cbb89d'],['可可棕','#89634d']],green:[['柔白','#f2eeea'],['鼠尾草绿','#aab5a4'],['深橄榄','#5b6655']],mono:[['柔白','#f0efed'],['浅灰','#b7b7bc'],['炭灰','#55545c']]};
const defaults={nickname:'',age:'',ageReference:'yes',edition:'daily',height:'',weight:'',bodyShape:'unknown',bodyGoal:'auto',thermal:'normal',fit:'relaxed',style:'gentle',bottom:'either',contrast:'soft',color:'auto',avoid:[],depth:'unknown',undertone:'unknown',features:'unknown',accessoryLevel:'balanced',accessoryMetal:'auto',earType:'either',makeupPreference:'natural',accessoryFavorites:[]};
function recommend(p={},c={},closet=[],variant=0){
p={...defaults,...p};const s=styles.find(x=>x.id===c.style)||styles[1],v=variant%2;const t=Number(c.temp??20),effective=t+(p.thermal==='cold'?-3:p.thermal==='hot'?3:0);const band=effective<5?'cold':effective<14?'cool':effective<22?'mild':effective<28?'warm':'hot';const formal=['上班通勤','正式场合'].includes(c.occasion);const wet=['雨','雪'].includes(c.weather),snow=c.weather==='雪';const avoid=p.avoid||[];const wool=avoid.includes('wool');const pants=avoid.includes('skirt')||p.bottom==='pants'||band==='cold'||band==='cool'||c.occasion==='周末出游';const skirt=!pants&&(p.bottom==='skirt'||['sweet','gentle'].includes(s.id));
let key=p.color==='neutral'?'mono':p.color!=='auto'?p.color:p.undertone;if(!palettes[key])key='unknown';const holiday=HolidayEngine.resolve(c.holiday||'auto',c.date);const pal=palettes[key].map(x=>[...x]);if(holiday.id!=='none'&&p.color==='auto')pal[2]=[holiday.accentName,holiday.accent];if(p.contrast==='clear'){pal[2]=key==='mono'?['墨黑','#29262d']:key==='green'?['墨绿','#334c40']:key==='blue'?['深海蓝','#243e61']:['深莓果','#77394e'];}
const main=pal[1][0],light=pal[0][0],accent=pal[2][0];let top=s.tops[v],bottom=skirt?s.bottoms[v].replace(/.*(牛仔裤|西裤|长裤|运动裤)$/,'高腰 A 字中长裙'):s.bottoms[v];if(!skirt&&/裙/.test(bottom))bottom=v?'高腰垂坠阔腿长裤':'高腰直筒长裤';if(skirt&&!/裙/.test(bottom))bottom=v?'高腰 A 字中长裙':'垂坠感中长裙';let outer='',shoes=s.shoes;
if(band==='cold'){top=wool?'保暖内衣 ＋ 加厚棉质针织衫':'保暖内衣 ＋ 羊毛混纺高领衫';outer=effective< -5?'加厚长款防风羽绒服':'中长款羽绒外套';bottom='加绒直筒长裤 ＋ 保暖打底裤';shoes='防滑保暖短靴';}
if(band==='cool'){top=wool?'棉质打底衫 ＋ 厚针织衫':'棉质打底衫 ＋ 羊毛混纺针织衫';outer=s.id==='sport'?'保暖防风棉服':wool?'绗缝保暖棉服':'有内衬的羊毛大衣';bottom='厚实直筒长裤';shoes='包脚防滑短靴';}
if(band==='mild'){outer=s.id==='sport'?'轻量防风夹克':formal?'有内衬的简洁西装外套':c.season==='春'?'轻薄风衣':v?'短款棉质外套':'柔软针织开衫';}
if(band==='warm'){top=s.id==='sport'?'透气短袖运动 T 恤':s.id==='french'?'棉质细条纹短袖衫':v?'轻薄棉麻短袖衬衫':'透气棉质短袖上衣';outer='薄棉衬衫（冷气房备用）';}
if(band==='hot'){top=s.id==='sport'?'轻薄速干短袖 T 恤':'宽松透气棉麻短袖上衣';bottom=skirt?'轻薄棉质中长裙':'轻薄亚麻混纺阔腿长裤';outer='';shoes=wet?'防滑透气包头鞋':'轻便透气平底鞋';}
if(formal&&band!=='cold'&&band!=='cool'){bottom=skirt?'简洁及膝以下直筒裙':'垂坠感直筒西裤';shoes='简洁平底乐福鞋';if(band==='mild')outer='简洁西装外套';}
if(c.occasion==='周末出游'&&band!=='cold'&&band!=='cool')shoes='适合步行的缓震运动鞋';
if(wet){shoes=snow||band==='cold'?'防滑防水保暖短靴':'防滑防泼水包头鞋';if(band==='mild'||band==='warm')outer='轻量带帽防泼水外套';if(band==='hot')outer='超薄透气雨衣（下雨时穿）';}
if(c.weather==='风'&&band==='mild')outer='可闭合的防风夹克';
const featureNotes={soft:'试试圆润领口、小型花纹和圆形首饰，让线条更柔和。',sharp:'试试 V 领、衬衫领和简洁几何首饰，呼应清晰线条。',bright:'可用一件稍醒目的项链或包包作焦点，其余部分保持简洁。',natural:'棉麻纹理、自然垂坠和小型素面饰品，营造轻松感。',unknown:'领口和首饰先按个人舒适度选；不需要给长相贴标签。'};
const edition=['daily','trendy','simple'].includes(c.edition)?c.edition:p.edition;
let bag= formal?'简洁通勤托特包':s.bag;
if(edition==='trendy'&&!formal)bag='有轮廓的腋下包（单一造型焦点）';
if(edition==='simple'){bag=formal?'无明显装饰的通勤包':'素面肩背包';}
if(edition==='daily'&&!formal){bag='轻便实用肩背包';if(!wet&&!['cold','cool'].includes(band))shoes='适合步行的软底平底鞋';}
const age=Number(p.age),useAge=p.age!==''&&Number.isFinite(age)&&age>0&&p.ageReference!=='no';
let ageNote='未启用年龄参考，按你的场景、偏好和舒适度推荐。';
if(useAge){ageNote=`已参考 ${age} 岁，年龄不限制穿衣风格。`;if(age<23){ageNote+='如果以校园或学习活动为主，可优先轻便、好打理与方便活动的单品；具体仍按今天的场景。';if(!formal&&edition==='daily')bag='轻便双肩包或帆布托特包';}else if(age<40){ageNote+='如需在通勤、社交之间切换，可用基础单品搭配一处有记忆点的细节。';}else if(age<60){ageNote+='可从面料触感、合身度与可重复搭配入手，网红感与甜美风也可以按喜好保留。';}else{ageNote+='可把穿脱便利、鞋底抓地和活动余量放在前面，颜色和风格依然按你的喜好。';if(!wet&&!['cold','cool'].includes(band))shoes='抓地稳定、方便穿脱的平底鞋';}}
const directionNote=edition==='trendy'?'网红感以一个有记忆点的包或配件作焦点，兼顾镜头层次；不是实时流行榜，也不要求露肤或购买同款。':edition==='simple'?'简约款减少多余装饰，优先素面包与小型配件，用轮廓和材质表达风格。':'日常款优先软底鞋、实用包和方便活动的单品，适合重复搭配。';
const shapeNames={pear:'梨形',apple:'苹果型',h:'H型',hourglass:'沙漏型',inverted:'倒三角'};
const shape=p.bodyShape||'unknown',goal=p.bodyGoal||'auto',shapeOn=shapeNames[shape]&&goal!=='none';
let shapeNote='未启用身形调整，按你的剪裁偏好与活动需求推荐。';
if(shapeOn){
 shapeNote=`按你选择的${shapeNames[shape]}作为试穿起点，不从身高或体重推断。`;
 if(goal==='comfort'||p.fit==='loose'){shapeNote+='你优先舒适或宽松，先保留腰腹、臀腿活动量，不强行收腰或改变轮廓。';top='保留活动余量的 '+top;}
 else if(goal==='waist'){shapeNote+='你想强调腰线，可试半塞衣角或轻松系腰带，坐下时仍要舒服。';if(!['cold','cool'].includes(band))top='可半塞衣角的 '+top;}
 else if(shape==='pear'){shapeNote+='如果想平衡上下量感，可试清晰肩线与自然垂坠的下装。裙装可试 A 字，裤装可试直筒；衣摆落点按实际胯线试穿。';top='肩线清晰的 '+top;if(!['cold','cool'].includes(band))bottom=skirt?'自然垂坠的 A 字中长裙':'臀腿留量的直筒长裤';}
 else if(shape==='apple'){shapeNote+='可试腰腹留量、自然垂坠的上衣，搭配直筒下装；不需要紧束腰线。';top='腰腹留量的 '+top;if(!['cold','cool'].includes(band))bottom=skirt?'腰腹舒适的直筒中长裙':'腰头舒适的直筒长裤';}
 else if(shape==='h'){shapeNote+='可保持简洁直线轮廓；喜欢腰线时再用半塞衣角或轻系腰带，按你的剪裁偏好选择。';if(p.fit==='defined'&&!['cold','cool'].includes(band))top='可半塞衣角的 '+top;else top='自然直线剪裁的 '+top;}
 else if(shape==='inverted'){shapeNote+='可试简洁肩部线条，搭配 A 字裙或有垂坠感的阔腿裤，按你希望的比例调整。';top='肩部线条简洁的 '+top;if(!['cold','cool'].includes(band))bottom=skirt?'自然 A 字中长裙':'垂坠感阔腿长裤';}
 else {shapeNote+='可试自然合身的上衣与下装；希望表达腰线时再半塞衣角，不需要穿紧身款。';top='自然合身的 '+top;}
 if(goal==='balance')shapeNote+='本次以你希望的上下平衡感为目标，试穿后可改回舒适或其他效果。';
}
if(shapeOn&&['warm','hot'].includes(band)&&!/轻薄|亚麻|棉麻/.test(bottom))bottom='轻薄透气的 '+bottom;
const items=[{category:'top',label:'上衣 / 内搭',name:light+' '+top},{category:'bottom',label:'下装',name:main+' '+bottom}];if(outer)items.push({category:'outer',label:'外套 / 备用',name:(wet?'中性色':main)+' '+outer});items.push({category:'shoes',label:'鞋子',name:shoes},{category:'bag',label:'包包',name:accent+' '+bag});
const banned=n=>(avoid.includes('skirt')&&/裙/.test(n))||(avoid.includes('heel')&&/高跟/.test(n))||(avoid.includes('earring')&&/耳/.test(n))||(wool&&/羊毛|羊绒/.test(n));
let ownedCount=0;if(c.useCloset)for(const item of items){const matches=closet.filter(x=>x.category===item.category&&effective>=Number(x.min)&&effective<=Number(x.max)&&!banned(x.name)&&(!pants||item.category!=='bottom'||!/裙/.test(x.name))&&(!skirt||item.category!=='bottom'||/裙/.test(x.name))&&(!formal||x.scene!=='日常 / 休闲')&&(!wet||item.category!=='shoes'||/防滑|防水|防泼/.test(x.name))&&(!wet||item.category!=='outer'||/防水|防泼|雨/.test(x.name)));if(matches.length){item.name=matches[variant%matches.length].name;item.owned=true;item.closetId=matches[variant%matches.length].id;ownedCount++;}}
const accessoryPlan=AccessoryEngine.build(p,c,{style:s.id,edition,band,effective,top:items.find(x=>x.category==='top').name,bag:items.find(x=>x.category==='bag')?.name,occasion:c.occasion,formal,palette:pal,holiday,items},closet,variant);
const bagChoice=accessoryPlan.suggestions.find(x=>x.key==='bag');if(!bagChoice.selected){const index=items.findIndex(x=>x.category==='bag');if(index>=0){if(items[index].owned)ownedCount--;items.splice(index,1);}}
for(const a of accessoryPlan.active){if(a.key==='bag')continue;items.push({category:a.key,label:a.label,name:a.name,owned:a.owned,closetId:a.closetId});if(a.owned)ownedCount++;}
const temperatureNotes={cold:'先把保暖内层、中层和防风外层穿齐，腿部、脚踝、手和颈部都要保暖。',cool:'内搭加保暖中层，再穿可闭合外套；优先包脚鞋与厚实长裤。',mild:'轻薄内搭配可脱卸外套，室内外切换时更方便。',warm:'以内搭透气为主，冷气房准备一件可脱卸的薄外搭。',hot:'优先透气面料和宽松剪裁，遮阳与减少厚重叠穿同样重要。'};
const colorNote=`${p.undertone==='unknown'?'未设置冷暖调，先从中性色试穿':p.undertone==='cool'?'偏冷调：可先试冷白、雾蓝或莓果色':p.undertone==='warm'?'偏暖调：可先试奶油白、燕麦或可可色':'中性调：可以试相邻色或同色深浅'}。本套按${p.color==='auto'?'冷暖调': '你主动选择的色系'}使用${pal.map(x=>x[0]).join('、')}。${p.depth==='deep'?'偏深肤色也可以用浅色形成清晰对比，不必回避亮色。':p.depth==='light'?'可用稍深的配件形成层次，不必局限于浅色。':p.depth==='medium'?'可比较柔和同色搭配与鲜明对比，选择你更喜欢的效果。':'肤色深浅未确定，不作限定。'}${p.contrast==='clear'?'你选择了鲜明对比，因此配件颜色更深。':'你选择了柔和对比，用深色小配件收尾。'}`;
const fitNote=(p.height&&Number(p.height)<160?'可试提高腰线、裤脚利落落在鞋面附近，避免多层衣摆堆叠。':p.height&&Number(p.height)>172?'可试中长外套或明确的上下层次，衣长以试穿效果为准。':'衣长先看实际身长与穿着感，合适比固定比例更重要。')+(p.fit==='loose'?'按你的偏好，保留肩背与腰腹活动量。':p.fit==='defined'?'可以半塞衣角或用细腰带表达腰线，不需要勒紧。':'肩部合身、腰腹留有余量，坐下也要舒服。');
const warnings=[];if(t>=35)warnings.push('高温时减少户外暴晒，厚外套只作室内备用。');if(t<=-5)warnings.push('严寒时请按当地风寒和户外时长继续增加保暖。');if(wet)warnings.push(snow?'积雪可能湿滑，优先防滑鞋底并保持脚部干燥。':'下雨时优先防滑鞋，包中带伞；长裤脚避免拖地。');if(c.weather==='风')warnings.push('风大时闭合外套，避免过长松散配件。');if(c.useCloset)warnings.push(ownedCount?`已优先使用 ${ownedCount} 件温度与场景合适的自有单品；配色以自有单品为准。`:'衣橱里暂无符合温度、场景和禁忌的单品，先展示可替换的搭配思路。');
const makeup=globalThis.FinishingEngine?FinishingEngine.makeup(p,{style:s.id,occasion:c.occasion,holiday}):null;
return {makeup,holiday,accessories:accessoryPlan.suggestions,accessoryReason:accessoryPlan.reason,age:useAge?age:null,edition,style:s.id,title:s.titles[v],en:s.en,styleName:s.name,temp:t,effective,band,season:c.season,occasion:c.occasion,weather:c.weather,items,palette:pal,ownedCount,description:`${c.season||'当季'}日 · ${c.occasion||'日常出门'}。${temperatureNotes[band]}`,tags:[...(holiday.id!=='none'?[holiday.name]:[]),({daily:'日常款',trendy:'网红感',simple:'简约款'})[edition]||'日常款',s.name,`${t}°C`,skirt?'裙装搭配':'裤装搭配',formal?'利落有度':'舒适自在'],reasons:[['节日与氛围',holiday.description+(p.color==='auto'&&holiday.id!=='none'?' 以小面积节日色点缀，衣物厚度仍按温度。':holiday.id!=='none'?' 你已选定色系，因此保留你的配色，用可选配件表达节日。':'')],['配饰与戴法',accessoryPlan.reason],['身形与版型',shapeNote],['年龄与生活场景',ageNote],['穿搭方向',directionNote],['温度与体感',`${temperatureNotes[band]}${p.thermal==='cold'?'按怕冷偏好，以低 3°C 的体感调整层次。':p.thermal==='hot'?'按怕热偏好，以高 3°C 的体感调整层次。':''}`],['肤色与配色',colorNote],['五官与细节',featureNotes[p.features]||featureNotes.unknown],['剪裁与比例',fitNote],['替换建议',skirt?'不想穿裙子时，换成相同色系的高腰直筒长裤；整体氛围仍然成立。':'可以在直筒裤与阔腿裤之间替换，保留当前温度所需厚度。']],note:[...warnings,featureNotes[p.features]||featureNotes.unknown].join(' ')};
}
return {styles,defaults,recommend};
})();

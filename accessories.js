/* Coordinated accessory suggestions. Categories remain optional and respect exclusions. */
globalThis.AccessoryEngine=(()=>{
const labels={socks:'袜子 / 打底袜',earring:'耳环 / 耳夹',necklace:'项链',bag:'包包',scarf:'围巾',silkScarf:'丝巾',ring:'戒指',bracelet:'手链 / 手镯',belt:'腰带',brooch:'胸针',hair:'发饰',hat:'帽子',gloves:'手套'};
const matches={socks:/袜/,earring:/耳钉|耳环|耳夹|耳饰/,necklace:/项链|吊坠|颈链/,bag:/包/,scarf:/围巾|围脖|披肩/,silkScarf:/丝巾|方巾/,ring:/戒指|指环/,bracelet:/手链|手镯|腕饰/,belt:/腰带|皮带/,brooch:/胸针|别针/,hair:/发夹|发箍|发带|发饰/,hat:/帽/,gloves:/手套/};
function excluded(p,k){return (p.avoid||[]).includes(k==='silkScarf'?'scarf':k);}
function build(p,c,o,closet=[],variant=0){
const level=p.accessoryLevel||'balanced',limit={none:0,minimal:1,balanced:2,rich:3}[level]??2;
const metal=p.accessoryMetal==='gold'?'金色调':p.accessoryMetal==='silver'?'银色调':p.accessoryMetal==='mixed'?'金银混搭':p.undertone==='warm'?'浅金色调':p.undertone==='cool'?'银色调':'柔和金属色';
const collar=/高领|围脖/.test(o.top),shirt=/衬衫|小翻领/.test(o.top),vneck=/V\s*领/i.test(o.top),cold=['cold','cool'].includes(o.band),sport=o.style==='sport';
const earEnd=p.earType==='clip'?'耳夹':p.earType==='pierced'?'耳钉':'耳钉 / 耳夹';
const sockBoot=/靴/.test(o.items.find(i=>i.category==='shoes')?.name||''),sockSport=/运动|缓震/.test(o.items.find(i=>i.category==='shoes')?.name||'');
const details={
 socks:{name:cold?(p.avoid||[]).includes('wool')?'棉混纺保暖中筒袜':'保暖厚中筒袜':sockSport?'透气吸湿运动中筒袜':o.style==='sweet'?'米白细罗纹短袜':o.band==='hot'?'轻薄透气船袜':'同色系棉质短袜',wear:cold?'袜口覆盖脚踝，鞋内留出活动空间；不以露脚踝为搭配要求。':sockBoot?'袜口收进靴筒内，选择不挤脚、不卷边的厚度。':sockSport?'袜口高于鞋帮，活动时减少摩擦。':'袜色可呼应鞋子或下装；鞋内留出合适余量。'},
 earring:{name:metal+' '+(p.features==='sharp'?'小型几何':o.style==='sweet'?'小巧圆形':o.edition==='trendy'?'单一造型感':'素面小圆环')+earEnd,wear:collar?'靠近耳垂的小款，避开高领和围巾。':'以耳垂附近的小款开始；耳夹或耳钉按佩戴习惯选择。'},
 necklace:{name:metal+' '+(vneck?'V形走向细吊坠项链':shirt?'短细链项链':collar?'中长素面吊坠项链':'小颗吊坠细链项链'),wear:collar?'可垂在高领外面；若同时围围巾，就把项链留作替换。':vneck?'吊坠落在V领开口内侧，长度以不压住领边为宜。':shirt?'可在领口内侧留出一小段细链；不必多层叠戴。':'链长避开领边，和耳饰留一个视觉重点。'},
 bag:{name:o.bag||'轻便肩背包',wear:o.formal?'按需容纳通勤物品，包形与衣服线条保持简洁。':o.occasion==='周末出游'?'优先轻便、方便步行的背法。':'包的大小与当天携带物品匹配，肩带长度按舒适度调整。'},
 scarf:{name:(p.avoid||[]).includes('wool')?'柔软棉混纺保暖围巾':'柔软羊毛混纺保暖围巾',wear:'松松绕一圈，留出呼吸与活动空间；不需要勒紧颈部。'},
 silkScarf:{name:o.palette[2][0]+' 小方丝巾',wear:'可在衬衫领口松结，或系在包柄上；与项链择一作领口重点。'},
 ring:{name:metal+' '+(o.edition==='trendy'?'简洁造型戒指':'细圈素面戒指'),wear:'先戴一枚，尺寸以舒适为准；需要频繁用手时可取下。'},
 bracelet:{name:metal+' 细手链 / 素面手镯',wear:'选择一只手腕点缀，避免和多层手链、手表同时堆叠。'},
 belt:{name:o.palette[2][0]+' 细款腰带',wear:'轻轻系出腰线，坐下也要舒服；厚外套可用原配腰带替代。'},
 brooch:{name:o.holiday?.id==='spring'?'小型新春结饰胸针':o.holiday?.id==='halloween'?'小型南瓜 / 星月胸针':o.holiday?.id==='christmas'?'小型星星 / 松枝胸针':'小型几何 / 花朵胸针',wear:'别在外套翻领或针织肩部一侧，先确认面料能够承受别针。'},
 hair:{name:o.style==='sweet'?'小号蝴蝶结发夹':'素面小发夹 / 发带',wear:'用一个小发饰收拢侧发即可，不必和大耳饰同时抢重点。'},
 hat:{name:cold?'柔软保暖针织帽':o.band==='hot'?'透气宽檐遮阳帽':'素面轻便帽',wear:cold?'包住头部与耳部，帽围以舒适为准。':'户外按需佩戴；有风时选择合适帽围，不用松散长饰带。'},
 gloves:{name:'方便活动的保暖手套',wear:'低温户外按需佩戴；选方便取物与活动的厚度。'}
};
let order=Array.isArray(p.accessoryFavorites)?p.accessoryFavorites.filter(k=>labels[k]):[];
order=[...new Set([...order,...(variant%2?['ring','bracelet','earring','necklace']:p.features==='bright'?['earring','ring','bracelet','necklace']:['earring','necklace','ring','bracelet'])])];
const jewelry=new Set(['earring','necklace','ring','bracelet','brooch','hair']);
const selected=new Set(['bag','socks']);let count=0;
for(const k of order){if(count>=limit)break;if(!jewelry.has(k)||excluded(p,k)||(sport&&['necklace','bracelet'].includes(k))||(k==='necklace'&&cold))continue;selected.add(k);count++;}
if(cold){selected.add('scarf');if(o.band==='cold'){selected.add('hat');selected.add('gloves');}}
if(o.band==='hot')selected.add('hat');
if(o.style==='french'&&o.band==='mild'&&level!=='none'&&!selected.has('necklace'))selected.add('silkScarf');
if(p.fit==='defined'&&p.bodyGoal!=='comfort'&&!cold)selected.add('belt');
if(o.holiday?.id&&o.holiday.id!=='none'&&level!=='none'&&!sport){const victim=[...selected].find(k=>jewelry.has(k));if(victim)selected.delete(victim);selected.add('brooch');}
for(const [k,value]of Object.entries(c.accessoryOverrides||{})){if(!labels[k])continue;if(value)selected.add(k);else selected.delete(k);}
if(selected.has('scarf'))selected.delete('silkScarf');
if(selected.has('necklace')&&selected.has('silkScarf'))selected.delete('silkScarf');
if(level==='none')for(const k of jewelry)selected.delete(k);
const used=new Set(o.items.map(i=>i.closetId).filter(Boolean));
const suggestions=Object.keys(labels).map(k=>{const no=excluded(p,k)||(level==='none'&&jewelry.has(k));if(no)selected.delete(k);const d={...details[k],key:k,label:labels[k],selected:selected.has(k),excluded:no,owned:false};
if(c.useCloset&&!no&&k!=='bag'){const options=closet.filter(x=>(x.category===k||(x.category==='accessory'&&matches[k].test(x.name)))&&o.effective>=Number(x.min)&&o.effective<=Number(x.max)&&!used.has(x.id)&&!((p.avoid||[]).includes('wool')&&/羊毛|羊绒/.test(x.name))&&(!o.formal||x.scene!=='日常 / 休闲'));if(options.length){const item=options[variant%options.length];d.name=item.name;d.owned=true;d.closetId=item.id;used.add(item.id);}}
if(k==='bag'){const item=o.items.find(i=>i.category==='bag');if(item){d.name=item.name;d.owned=!!item.owned;d.closetId=item.closetId;}}
if(k==='ring'&&selected.has('gloves'))d.wear+=' 戴手套时，戒指在插画中不会外露。';if(no)d.wear='已按你的不佩戴偏好排除。';else if(!d.selected)d.wear='可选替换：'+d.wear;
return d;});
const active=suggestions.filter(d=>d.selected&&!d.excluded),notes=[];
notes.push('配饰是可选的，建议先留一处视觉重点；下面可把想试的单品加入本套。');
if(collar)notes.push('高领优先小耳饰，围巾与项链可择一，避免领口堆叠。');else if(vneck)notes.push('V领可试细吊坠，链长留在领口内侧，不压住领边。');else if(shirt)notes.push('衬衫领口可以选择细项链或小方巾，保留留白。');
if(cold&&excluded(p,'scarf'))notes.push('你不戴围巾，户外可用能闭合的高领外套照顾颈部保暖。');
notes.push(p.accessoryMetal==='mixed'?'你选择金银混搭，可以用一件双色小配件呼应，其余首饰保持简洁。':`本套以${metal}作呼应，金属色只是审美起点，不代表固定肤色规则。`);
return {suggestions,active,summary:active.map(d=>d.label).join(' · '),reason:notes.join(' ')};
}
return {build,labels,excluded};
})();

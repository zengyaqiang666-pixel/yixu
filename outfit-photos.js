/* Complete, pre-generated outfit photos used by today's recommendation. */
globalThis.OutfitPhotos=(()=>{
  const photos=[
    {id:'grey-v-neck',band:'mild',type:'skirt',styles:['gentle','sweet'],color:'灰紫',outer:/针织开衫/,items:'柔白 V 领针织衫、灰紫针织开衫、灰紫中长裙、深灰芭蕾平底鞋和肩背包'},
    {id:'winter-puffer',band:'cold',type:'pants',styles:[],color:'灰紫',outer:/羽绒/,items:'柔白高领衫、灰紫羽绒服和直筒裤、深色短靴和肩背包'},
    {id:'cool-wool',band:'cool',type:'pants',styles:['gentle','minimal'],color:'燕麦色',outer:/羊毛大衣/,items:'奶油白针织衫、灰褐长大衣、燕麦色直筒裤、深棕短靴和肩背包'},
    {id:'spring-trench',band:'mild',type:'pants',styles:['minimal','natural'],color:'燕麦色',outer:/风衣/,items:'奶油白针织衫、燕麦色风衣和直筒裤、棕色乐福鞋和托特包'},
    {id:'blue-cardigan',band:'mild',type:'skirt',styles:['gentle','sweet'],color:'雾蓝',outer:/针织开衫/,items:'冷白圆领针织衫、雾蓝针织开衫和中长裙、深色平底鞋和莓果色肩背包'},
    {id:'summer-skirt',band:'hot',type:'skirt',styles:['sweet','gentle'],color:'灰紫',items:'柔白短袖衬衫、灰紫中长裙、深灰平底鞋和肩背包'},
    {id:'summer-linen',band:'hot',type:'pants',styles:['natural','minimal'],color:'燕麦色',items:'奶油白短袖上衣、燕麦色亚麻阔腿裤、棕色平底鞋和肩背包'},
    {id:'french-denim',band:'mild',type:'pants',styles:['french'],color:'雾蓝',outer:/棉质外套|夹克/,items:'黑白条纹内搭、奶油白短外套、蓝色直筒牛仔裤、深色乐福鞋和藏蓝斜挎包'},
    {id:'sage-sport',band:'mild',type:'pants',styles:['sport'],color:'鼠尾草绿',outer:/防风夹克|带帽/,items:'白色运动上衣、鼠尾草绿防风夹克和运动裤、浅色运动鞋和深橄榄斜挎包'}
  ];
  const bands=['cold','cool','mild','warm','hot'];

  function forLook(look){
    const names=Object.fromEntries(look.items.map(item=>[item.category,item.name]));
    const type=/裙/.test(names.bottom||'')?'skirt':'pants';
    // Both warm-weather bands call for short sleeves. Outer layers may be carried separately.
    const wantedBand=bands.indexOf(look.band==='warm'?'hot':look.band);
    const score=photo=>{
      const distance=Math.abs(bands.indexOf(photo.band)-wantedBand);
      return (photo.type===type?10:0)-distance*8
        +(photo.styles.includes(look.style)?3:0)
        +(photo.color===look.palette?.[1]?.[0]?3:0)
        +(photo.outer?.test(names.outer||'')?2:0);
    };
    const photo=photos.reduce((best,option)=>score(option)>score(best)?option:best);
    const exact=photo.id==='grey-v-neck' && !look.ownedCount
      && names.top==='柔白 柔软 V 领针织衫'
      && names.bottom==='灰紫 垂坠感中长裙'
      && names.outer==='灰紫 柔软针织开衫'
      && names.shoes==='适合步行的软底平底鞋'
      && names.bag==='深灰 轻便实用肩背包';
    return {src:'assets/outfit-photos/'+photo.id+'.jpg',items:photo.items,exact};
  }
  return {forLook};
})();

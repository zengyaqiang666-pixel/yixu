/* Shared photo-based outfit preview and local avatar settings. */
(() => {
const defaults={created:false,height:'',shoulder:'',bust:'',waist:'',hip:'',shape:'profile',skin:'profile',hair:'long',hairColor:'brown',face:'oval',zoom:'1'};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function geometry(a={},p={}){a={...defaults,...a};const shape=a.shape==='profile'?p.bodyShape:a.shape;let [shoulder,waist,hip]=({pear:[87,67,106],apple:[98,90,98],h:[94,80,96],hourglass:[99,64,104],inverted:[108,72,87]})[shape]||[94,75,99];
if(Number(a.shoulder)>0)shoulder=clamp(Number(a.shoulder)*2.35,72,132);if(Number(a.bust)>0)shoulder=clamp(shoulder*.55+Number(a.bust)*.5,72,132);if(Number(a.waist)>0)waist=clamp(Number(a.waist)*.95,52,130);if(Number(a.hip)>0)hip=clamp(Number(a.hip)*1.02,76,140);
const height=Number(a.height||p.height)||165,leg=clamp((height-165)*.25,-12,13);return {shoulder,waist,hip,leg,shape};}
function color(name,fallback){const map=[['奶油白','#eee1c6'],['冷白','#ebedf2'],['柔白','#eee7df'],['米白','#e9ddc9'],['象牙白','#eee5d6'],['燕麦','#c2ad94'],['可可','#87634d'],['灰紫','#afa1ba'],['雾蓝','#9eafc5'],['藏蓝','#3f4c62'],['莓果','#97596e'],['烟粉','#cc9eae'],['鼠尾草','#a1af9e'],['深橄榄','#65725a'],['新春红','#ae3543'],['南瓜橙','#bf793d'],['红','#aa424e'],['粉','#c997ab'],['黑','#34313a'],['白','#ece7e2'],['灰','#9a97a0'],['蓝','#8198b7'],['绿','#92a58b'],['棕','#8b6a56'],['咖啡','#8b6a56'],['银','#b8bdc4'],['金','#bf9b59']];for(const[k,v]of map)if(String(name).includes(k))return v;return /^#[0-9a-f]{6}$/i.test(fallback)?fallback:'#a99cb5';}
function mix(hex, target, amount) {
  const tint = [1, 3, 5].map(i => {
    const source = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(source + (target - source) * amount).toString(16).padStart(2, '0');
  });
  return '#' + tint.join('');
}

// Only local canvas JPEGs can be embedded in an exportable preview.
function cleanPortrait(value) {
  return typeof value==='string' && value.length<95000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value) ? value : '';
}

const studioImage='assets/basic-fitting-model.jpg';
let previewCount=0;

function render(a = {}, p = {}, look = {}, options = {}) {
  const id = 'studio-' + (++previewCount);
  const items = look.items || [];
  const name = key => String(items.find(item => item.category === key)?.name || '');
  const shade = (key, index, fallback) => color(name(key), look.palette?.[index]?.[1] || fallback);
  const shirt = name('top');
  const bottom = name('bottom');
  const coat = name('outer');
  const scarf = name('scarf') || name('silkScarf');
  const dress = /连衣裙/.test(bottom);
  const skirt = /裙/.test(bottom);
  const shorts = /短裤|热裤|五分裤/.test(bottom);
  const wide = /阔腿|宽松|伞裙|百褶|A\s*字/i.test(bottom);
  const longSleeves = /长袖|针织|毛衣|卫衣|衬衫|高领/.test(shirt) && !/短袖|无袖/.test(shirt);
  const definitions = [], layers = [];
  const path = (d, fill, attributes = '') => `<path d="${d}" fill="${fill}" ${attributes}/>`;
  const line = (d, opacity = .32) => path(d, 'none', `stroke="#372f32" stroke-width="1.4" stroke-linecap="round" opacity="${opacity}"`);
  const fabric = (key, hex, stops = [[0,0,.24],[.28,255,.17],[.55,255,.05],[.78,0,.1],[1,0,.28]]) => {
    definitions.push(`<linearGradient id="${id}-${key}">${stops.map(([offset,target,amount])=>`<stop offset="${offset}" stop-color="${mix(hex,target,amount)}"/>`).join('')}</linearGradient>`);
    return `url(#${id}-${key})`;
  };
  const cloth = (d, fill, type, detail = '') => {
    layers.push(`<g data-garment="${type}">${path(d,fill,'stroke="#41343a" stroke-opacity=".18" stroke-width="1"')}${path(d,`url(#${id}-weave)`)}${detail}</g>`);
  };
  const photo = `<image width="690" height="1380" href="${options.source || studioImage}"/>`;
  definitions.push(`<pattern id="${id}-weave" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 .5h6M0 3h6" stroke="#fff" stroke-width=".65" opacity=".12"/><path d="M1 0v5M4 0v5" stroke="#2d241d" stroke-width=".4" opacity=".09"/></pattern>`);
  const g = geometry(a,p);
  const flare = Math.round(clamp((g.hip-99)*.38,-3,12));
  const waist = Math.round(clamp((g.waist-75)*.3,-4,9));
  const bottomColor = shade('bottom',1,'#828cad');
  const neck = /V\s*领/i.test(shirt) ? 'Q342 355 396 303' : 'C300 333 376 337 396 303';
  const cuffs = longSleeves
    ? ['L487 374Q497 414 500 485L507 703Q494 713 477 706Q461 624 453 551Q448 502 438 460',
       'L247 450Q235 499 232 554Q225 621 207 707Q190 715 176 703Q181 612 187 550Q187 488 189 441L200 380']
    : ['Q476 348 484 385L504 443Q479 453 440 461',
       'L246 454Q206 454 184 444L201 382Q208 340 228 330'];
  const shoulders = `M290 304${neck}L458 325${cuffs[0]}`;
  const hemTop = `Q434 513 ${435+waist} 553C410 587 275 583 ${245-waist} 555Q249 503 247 450`;
  const returnShoulder = `${cuffs[1]}L228 328Z`;

  if (bottom) {
    const topEdge = `M${247-waist} 552Q339 570 ${434+waist} 552`;
    if (skirt) {
      const shortSkirt = /短裙|迷你/.test(bottom);
      const hem = shortSkirt ? 817 : /及踝|长裙/.test(bottom) ? 1182 : 1010;
      const spread = (wide ? 37 : 12) + flare;
      const right = 476 + spread, left = 211 - spread;
      const skirtPart = `Q470 664 ${right} ${hem}Q344 ${hem+28} ${left} ${hem}Q210 684 ${247-waist} 552`;
      const shape = dress ? `${shoulders}Q438 504 ${434+waist} 552${skirtPart}Q246 505 247 450${returnShoulder}` : `${topEdge}${skirtPart}Z`;
      cloth(shape, fabric('skirt',bottomColor), dress?'dress':'skirt',
        line(`M${left+2} ${hem-9}Q343 ${hem+17} ${right-2} ${hem-9}`) +
        [266,299,379,414].map((x,i) => line(`M${x} 598Q${x} ${(600+hem)/2} ${x+(i<2?-spread:spread)} ${hem-5}`,wide?.32:.13)).join(''));
    } else {
      const hem = shorts ? 806 : 1222;
      const right = shorts ? 477 : wide ? 441 : 407;
      const left = shorts ? 210 : wide ? 248 : 278;
      const innerRight = shorts ? 349 : 350, innerLeft = shorts ? 340 : 333;
      const shape = `${topEdge}Q${482+flare} 670 473 798Q465 914 ${right} ${hem}Q${right-43} ${hem+12} ${innerRight} ${hem}Q350 918 344 750Q337 916 ${innerLeft} ${hem}Q${left+31} ${hem+12} ${left} ${hem}Q207 912 212 799Q${200-flare} 674 ${247-waist} 552Z`;
      cloth(shape, fabric('trousers',bottomColor), shorts?'shorts':'trousers',
        line(`M${247-waist} 567Q339 585 ${434+waist} 567M341 579q10 100-2 135M252 603q18 21 59-6m64 1q37 25 62-4M${left+1} ${hem-8}q32 13 ${innerLeft-left-4} 0m${innerRight-innerLeft+5} 0q37 11 ${right-innerRight-5} 1`) +
        `<circle cx="343" cy="583" r="3" fill="#d3c2ac"/>`);
    }
  }

  if (shirt && !dress) {
    const topColor = shade('top',0,'#e4d8cf');
    cloth(`${shoulders}${hemTop}${returnShoulder}`,fabric('shirt',topColor),'top',
      line(`M290 311${neck}M228 347Q239 386 245 435m215-87q-13 36-17 84M250 545q97 29 183 0`,.2));
  }

  if (coat) {
    const longer = /风衣|大衣|长款/.test(coat);
    const hem = longer ? 848 : /夹克|短款/.test(coat) ? 583 : 663;
    const fill = fabric('coat',shade('outer',1,'#b1a2b6'));
    const left = `M287 302L228 326Q203 337 192 415Q184 541 173 706Q190 717 209 715Q235 639 239 505L231 ${hem}Q266 ${hem+16} 319 ${hem}L322 416Z`;
    const right = `M396 301L460 324Q490 344 497 414L510 707Q493 719 475 715Q454 632 447 505L461 ${hem}Q410 ${hem+16} 365 ${hem}L363 417Z`;
    cloth(left+right,fill,'outer',
      line(`M287 305l-28 72 25 12-10 19 45 72m78-174 28 72-21 11 10 20-50 72M247 ${hem-62}l53 4m83 0 62-4M177 693q17 8 33 5m268 0q17 4 29-6`));
  }

  if (name('socks') && (!bottom || shorts || skirt)) {
    cloth('M285 1176Q306 1183 326 1177L331 1233Q309 1222 287 1236Z M357 1177Q378 1183 402 1175L397 1235Q374 1222 351 1237Z',
      fabric('socks',shade('socks',0,'#e8dfd5')),'socks',line('M285 1182q19 7 41 1m31 0q24 7 44-2'));
  }
  const footwear = name('shoes');
  if (footwear) {
    const boot = /靴/.test(footwear);
    const sporty = /运动|跑鞋|球鞋|板鞋|帆布/.test(footwear);
    const toe = sporty ? 1287 : 1290;
    const fill = fabric('shoe',shade('shoes',2,sporty?'#e4ddd7':'#51423f'));
    const shoes = boot
      ? 'M271 1095Q295 1101 325 1098L335 1249Q340 1287 330 1294Q284 1306 272 1291L271 1262Z M362 1098Q392 1101 416 1095L412 1263Q418 1287 405 1295Q357 1304 348 1292L348 1255Z'
      : `M281 1246Q293 1214 328 1246L336 1277Q342 ${toe+11} 324 ${toe+11}L285 ${toe+11}Q269 ${toe+9} 272 1278Z M352 1245Q368 1217 398 1240L409 1277Q415 ${toe+12} 396 ${toe+11}L359 ${toe+11}Q346 ${toe+11} 346 1277Z`;
    cloth(shoes,fill,'shoes',line(`M278 ${toe-4}q25 7 54 0m18 0q25 7 55 0`));
  }

  if (scarf) {
    const fill=fabric('scarf',color(scarf,look.palette?.[2]?.[1] || '#998a9e'));
    cloth('M286 292Q332 321 396 287L398 325Q383 347 357 342L392 515Q382 526 359 528L331 355Q297 344 285 327Z',fill,'scarf',
      line('M291 312q48 31 99-9m-49 60 27 147'));
  }
  if (name('bag')) {
    const fill=fabric('bag',shade('bag',2,'#685e68'));
    layers.push(`<g data-accessory="bag"><path d="M450 690q0-72 43-70 37 3 34 73" fill="none" stroke="${shade('bag',2,'#685e68')}" stroke-width="9"/>${path('M429 683Q485 696 538 683L549 773Q540 803 488 803Q437 805 419 777Z',fill)}${line('M432 690q55 37 103 0')}<rect x="478" y="705" width="15" height="8" rx="2" fill="#bb9f70"/></g>`);
  }
  const metal = /银/.test(name('earring')+name('necklace')) ? '#e2e0d9' : '#c9a775';
  if (name('necklace') && !scarf) layers.push(`<path data-accessory="necklace" d="M292 307q48 45 100-3" fill="none" stroke="${metal}" stroke-width="2"/><circle cx="342" cy="330" r="4" fill="${metal}"/>`);
  if (name('earring')) layers.push(`<g data-accessory="earring" fill="none" stroke="${metal}" stroke-width="3"><ellipse cx="284" cy="238" rx="4" ry="7"/><ellipse cx="395" cy="235" rx="4" ry="7"/></g>`);
  if (name('belt') && !coat) layers.push(`<path data-accessory="belt" d="M247 555q98 22 187 0v13q-96 20-189-1Z" fill="${shade('belt',2,'#544540')}"/><rect x="331" y="563" width="24" height="13" rx="2" fill="none" stroke="${metal}" stroke-width="2"/>`);
  if (name('brooch')) layers.push(`<circle data-accessory="brooch" cx="439" cy="381" r="6" fill="${metal}"/>`);
  if (name('hair')) layers.push(`<path data-accessory="hair" d="M381 150l18 10m-20-4 18 10" stroke="${metal}" stroke-width="3" stroke-linecap="round"/>`);
  if (name('gloves')) {
    cloth('M180 710Q191 714 207 711L210 762Q209 797 199 806Q179 793 177 776L168 751Z M477 711Q490 717 505 709L516 751Q510 787 485 805Q473 797 474 777L477 752Z',
      fabric('gloves',shade('gloves',2,'#534750')),'gloves');
  } else {
    if (name('bracelet')) layers.push(`<path data-accessory="bracelet" d="M177 716q15 6 29 2" fill="none" stroke="${metal}" stroke-width="4"/>`);
    if (name('ring')) layers.push(`<path data-accessory="ring" d="M479 765l10 4" stroke="${metal}" stroke-width="3"/>`);
  }
  if (name('hat')) {
    const fill=fabric('hat',shade('hat',1,'#aaa19a'));
    cloth('M269 179Q268 130 300 112Q345 80 386 116Q407 135 411 172L420 189Q347 171 263 197Z',fill,'hat',line('M271 177q65-29 134-8'));
  }
  if (look.makeup?.enabled) layers.push(path('M321 243Q333 238 342 241Q357 237 365 241Q343 259 321 243Z',color('',look.makeup.lipColor),'data-makeup="lip" opacity=".28"'));
  return `<svg class="studio-look" xmlns="http://www.w3.org/2000/svg" width="690" height="1380" viewBox="0 0 690 1380" role="img" aria-label="全身模特搭配示意"><defs>${definitions.join('')}</defs>${photo}${layers.join('')}</svg>`;
}
async function downloadPicture(source, filename) {
  let url;
  try{
    const image=new Image();
    image.src=source;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=690;
    canvas.height=1380;
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!png)return false;
    url=URL.createObjectURL(png);
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    (document.querySelector('dialog:modal') || document.body).append(link);
    try{link.click();}finally{link.remove();}
    return true;
  }catch{
    return false;
  }finally{
    if(url)setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
}
const exportStudioPicture=()=>downloadPicture(studioImage,'衣序-白短袖与牛仔短裤.png');
globalThis.AvatarModel={defaults,geometry,render,color,studioImage,exportStudioPicture};
if(typeof document==='undefined')return;
const stage=document.querySelector('#avatar-stage'),visual=document.querySelector('.look-visual'),photo=document.querySelector('#outfit-photo'),caption=document.querySelector('#look-image-caption');
let prefs;try{prefs={...defaults,...JSON.parse(localStorage.getItem('yixu-avatar')||'{}')};}catch{prefs={...defaults};}
let showing=false;
let homeOutfit=!!prefs.created;
function update(){
  const {current}=window.Yixu.context();
  const outfit=homeOutfit ? OutfitPhotos.forLook(current) : null;
  const preview=outfit
    ? `<img class="avatar-stage-studio outfit-worn-photo" src="${outfit.src}" alt="模特上身图：${outfit.items}" decoding="async">`
    : `<img class="avatar-stage-studio" src="${studioImage}" alt="默认全身模特，白色短袖、蓝色牛仔短裤">`;
  const status=outfit ? (outfit.exact ? '本套上身图 · AI生成' : '相近上身参考 · AI生成') : '默认全身模特';
  stage.innerHTML=`<div class="avatar-canvas">${preview}</div>
    <div class="avatar-status">${status}</div>
    <div class="avatar-actions">
      <button id="avatar-edit">${prefs.created?'调整虚拟人':'创建我的虚拟人'}</button>
      <button id="avatar-outfit-mode">${outfit?'看默认模特':'查看本套搭配'}</button>

      <button id="avatar-export">下载预览 ↓</button>
    </div>`;
  stage.querySelector('#avatar-edit').onclick=openEditor;

  const outfitMode=stage.querySelector('#avatar-outfit-mode');
  if(outfitMode)outfitMode.onclick=()=>{homeOutfit=!homeOutfit;update();stage.querySelector('#avatar-outfit-mode')?.focus();};
  stage.querySelector('#avatar-export').onclick=async()=>{
    const saved=outfit
      ? await downloadPicture(outfit.src,'衣序-穿搭上身图.png')
      : await exportStudioPicture();
    if(!saved)window.Yixu.toast('暂时无法导出图片，请稍后重试');
  };
  visual.classList.toggle('show-worn-photo',showing&&!!outfit);
  if(showing){
    caption.replaceChildren();
    const detail=document.createElement('small');
    if(outfit){
      detail.textContent='图中单品：'+outfit.items+'。';
      caption.append(detail);
    }else{
      detail.textContent='白短袖与牛仔短裤。点「查看本套搭配」看模特上身图。';
      caption.append(detail);
    }
  }
  window.dispatchEvent(new Event('yixu:avatar-updated'));
}
function show(on=true){showing=on;stage.hidden=!on;photo.hidden=on;visual.classList.toggle('show-avatar',on);if(!on)visual.classList.remove('show-worn-photo');document.querySelector('#preview-avatar').classList.toggle('selected',on);document.querySelector('#preview-reference').classList.toggle('selected',!on);document.querySelector('#preview-avatar').setAttribute('aria-pressed',on);document.querySelector('#preview-reference').setAttribute('aria-pressed',!on);if(on)update();else caption.innerHTML='风格参考 · AI 生成<br><small>非本人试穿，单品以右侧方案为准</small>';}
document.querySelector('#preview-avatar').onclick=()=>show();document.querySelector('#preview-reference').onclick=()=>show(false);
const dialog=document.createElement('dialog');dialog.id='avatar-dialog';dialog.innerHTML=`<form id="avatar-form"><div class="dialog-top"><div><span class="eyebrow">YOUR PERSONAL STYLE FIGURE</span><h2>创建你的专属虚拟人</h2></div><button type="button" id="avatar-close" class="close-button" aria-label="关闭虚拟人设置">×</button></div><p class="dialog-intro">先看默认全身模特，或调整下方设置创建自己的虚拟人。外观设置保存在当前浏览器。</p><div class="avatar-editor"><div id="avatar-editor-preview"><div id="avatar-editor-image"></div><div class="avatar-editor-preview-actions"><small id="avatar-preview-caption"></small><button id="avatar-preview-toggle" type="button" class="text-button">调整我的外观</button></div></div><div class="avatar-editor-fields"><section id="portrait-controls" class="portrait-controls" aria-label="本机照片参考">
  <label class="portrait-picker">选择参考照片<input id="portrait-file" type="file" accept="image/jpeg,image/png,image/webp"></label>
  <div class="portrait-summary">
    <img id="portrait-preview" width="42" height="54" alt="照片裁切预览" hidden>
    <p id="portrait-status" class="help" role="status"></p>
  </div>
  <details id="portrait-adjustments" hidden><summary>调整脸部位置</summary>
    <label>左右 <input id="portrait-x" type="range" min="0" max="100" step=".05"></label>
    <label>上下 <input id="portrait-y" type="range" min="0" max="100" step=".05"></label>
    <label>取景范围 <input id="portrait-size" type="range" min="5" max="100" step=".05"></label>
  </details>
  <button id="portrait-remove" type="button" class="text-button" hidden>移除参考照片</button>
  <p class="help">裁切的照片保存在此浏览器，可在这里查看。换装预览使用统一的全身模特。</p>
</section>
<div class="two-fields"><label>身高参考（cm）<input type="number" name="height" min="100" max="230" placeholder="使用档案身高"></label><label>身形轮廓<select name="shape"><option value="profile">跟随我的身形档案</option><option value="pear">梨形参考</option><option value="apple">苹果型参考</option><option value="h">H型参考</option><option value="hourglass">沙漏型参考</option><option value="inverted">倒三角参考</option></select></label></div><div class="two-fields"><label>肤色外观<select name="skin"><option value="profile">跟随手动肤色档案</option><option value="fair">浅象牙色</option><option value="light">浅暖肤色</option><option value="medium">自然肤色</option><option value="tan">暖棕肤色</option><option value="deep">深棕肤色</option></select></label><label>脸部轮廓<select name="face"><option value="oval">偏椭圆</option><option value="round">偏圆润</option><option value="angular">偏利落</option></select></label></div><div class="two-fields"><label>发型<select name="hair"><option value="long">长发</option><option value="bob">齐肩短发</option><option value="short">利落短发</option><option value="ponytail">马尾</option><option value="bun">发髻</option></select></label><label>发色<select name="hairColor"><option value="brown">深棕</option><option value="black">自然黑</option><option value="chestnut">栗棕</option><option value="blonde">浅金棕</option><option value="grey">银灰</option></select></label></div><details><summary>可选：用围度微调衣物轮廓</summary><p class="help">可以留空。围度用于微调试穿示意的衣物轮廓。</p><div class="two-fields"><label>肩宽（cm）<input name="shoulder" type="number" min="25" max="65" step="0.5" placeholder="可选"></label><label>胸围（cm）<input name="bust" type="number" min="50" max="180" step="0.5" placeholder="可选"></label><label>腰围（cm）<input name="waist" type="number" min="40" max="180" step="0.5" placeholder="可选"></label><label>臀围（cm）<input name="hip" type="number" min="50" max="200" step="0.5" placeholder="可选"></label></div></details><p class="help">发型、发色、脸型与肤色作为外观档案保存。试穿按衣物的名称、类别和配色模拟上身。</p><div class="avatar-local-note">只保存你确认的外观设置，不分析或上传照片。</div></div></div><div class="dialog-bottom"><button type="button" id="avatar-delete" class="text-button">删除本机虚拟人</button><button class="primary" type="submit">保存虚拟人，预览这套穿搭 ✧</button></div></form>`;document.body.append(dialog);

const form=dialog.querySelector('form');
const portraitControls = dialog.querySelector('#portrait-controls');
const portraitFile = portraitControls.querySelector('#portrait-file');
const portraitStatus = portraitControls.querySelector('#portrait-status');
const portraitRemove = portraitControls.querySelector('#portrait-remove');
const portraitPreview = portraitControls.querySelector('#portrait-preview');
const portraitAdjustments = portraitControls.querySelector('#portrait-adjustments');
const portraitX = portraitControls.querySelector('#portrait-x');
const portraitY = portraitControls.querySelector('#portrait-y');
const portraitSize = portraitControls.querySelector('#portrait-size');
let portraitSource = null, portraitDraft = '', portraitSkinDraft = '', portraitEpoch = 0;
let editorCustom = false;
function showPortraitStatus(message) {
  portraitStatus.textContent = message;
  portraitRemove.hidden = !portraitDraft;
  portraitPreview.hidden = !portraitDraft;
  if (portraitDraft) portraitPreview.src = portraitDraft;
  else portraitPreview.removeAttribute('src');
  portraitAdjustments.hidden = !portraitSource;
}
function samplePortraitSkin(source) {
  const canvas=document.createElement('canvas');
  canvas.width=34;
  canvas.height=43;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  context.drawImage(source,0,0,34,43);
  const samples=[[14,15],[19,15],[12,26],[21,26],[14,25],[19,25]];
  const pixels=samples.map(([x,y])=>Array.from(context.getImageData(x,y,1,1).data.slice(0,3)))
    .filter(([r,g,b])=>r>55 && r>g && g>b && r-b<100);
  if(!pixels.length)return '';
  const channel=(i)=>Math.round(pixels.reduce((sum,pixel)=>sum+pixel[i],0)/pixels.length);
  return '#'+[0,1,2].map(i=>channel(i).toString(16).padStart(2,'0')).join('');
}
function resetPortraitEditor() {
  portraitEpoch++;
  portraitFile.value = '';
  portraitSource = null;
  portraitDraft = cleanPortrait(prefs.portrait);
  portraitSkinDraft = prefs.portraitSkin || '';
  showPortraitStatus(portraitDraft ? '已使用浏览器中保存的照片。' : '可选择正脸照或类似示例的试衣截图。');
}
function updatePortraitCrop() {
  if (!portraitSource) return;
  const {naturalWidth:w,naturalHeight:h}=portraitSource;
  const aspect=68/86;
  const height=Math.min(h,w/aspect,h*Number(portraitSize.value)/100),width=height*aspect;
  const x=clamp(w*Number(portraitX.value)/100-width/2,0,w-width);
  const y=clamp(h*Number(portraitY.value)/100-height/2,0,h-height);
  const canvas=document.createElement('canvas');
  canvas.width=204;
  canvas.height=258;
  canvas.getContext('2d').drawImage(portraitSource,x,y,width,height,0,0,canvas.width,canvas.height);
  portraitDraft=cleanPortrait(canvas.toDataURL('image/jpeg',.9));
  portraitSkinDraft=samplePortraitSkin(canvas);
  showPortraitStatus('已裁出脸部。可调整位置与取景范围，再保存虚拟人。');
  showCustomEditor();
}
portraitFile.addEventListener('change',async()=>{
  const file=portraitFile.files?.[0];
  if (!file) return;
  const token=++portraitEpoch;
  if (file.size>12*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
    showPortraitStatus('请选择 12 MB 以内的 JPG、PNG 或 WebP 照片。');
    return;
  }
  const sourceURL=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=sourceURL;
    await image.decode();
    if (token!==portraitEpoch || !dialog.open) return;
    portraitSource=image;
    const screenshot=image.naturalHeight/image.naturalWidth>1.85;
    portraitX.value='50';
    portraitY.value=screenshot?'15.35':'45';
    portraitSize.value=screenshot?'11.3':'63';
    updatePortraitCrop();
  } catch {
    if (token===portraitEpoch) showPortraitStatus('无法读取这张照片，请重新选择。');
  } finally {
    URL.revokeObjectURL(sourceURL);
  }
});
for (const input of [portraitX,portraitY,portraitSize]) input.addEventListener('input',event=>{
  event.stopPropagation();
  updatePortraitCrop();
});
portraitRemove.onclick=()=>{
  portraitEpoch++;
  portraitDraft='';
  portraitSkinDraft='';
  portraitSource=null;
  portraitFile.value='';
  showPortraitStatus('已移除参考照片。保存后使用手动外观。');
  showCustomEditor();
};
dialog.addEventListener('close',()=>{
  portraitEpoch++;
  portraitSource=null;
  portraitDraft='';
  portraitSkinDraft='';
});

function draft(){return {...defaults,...Object.fromEntries(new FormData(form)),portrait:portraitDraft,portraitSkin:portraitSkinDraft};}
const previewImage = dialog.querySelector('#avatar-editor-image');
const previewCaption = dialog.querySelector('#avatar-preview-caption');
const previewToggle = dialog.querySelector('#avatar-preview-toggle');
const saveAvatar = dialog.querySelector('button[type="submit"]');
function liveEditor(){
  if (editorCustom) {
    const {profile,current}=window.Yixu.context();
    previewImage.innerHTML=render(draft(),profile,current);
  } else {
    previewImage.innerHTML=`<img class="avatar-editor-studio" src="${studioImage}" alt="默认全身模特，白色短袖与蓝色牛仔短裤">`;
  }
  previewCaption.textContent=editorCustom?'外观档案 · 推荐搭配示意':'默认模特 · 白短袖与牛仔短裤';
  previewToggle.textContent=editorCustom?'看默认模特':'编辑外观档案';
  saveAvatar.textContent=editorCustom?'保存虚拟人':'使用默认模特试穿';
}
function showCustomEditor() {
  editorCustom=true;
  liveEditor();
}
function openEditor(){
  form.reset();
  resetPortraitEditor();
  for(const [name,value] of Object.entries(prefs)){
    const field=form.elements.namedItem(name);
    if(field)field.value=value;
  }
  editorCustom=!!cleanPortrait(prefs.portrait);
  liveEditor();
  dialog.showModal();
}
previewToggle.onclick=()=>{editorCustom=!editorCustom;liveEditor();};
for(const type of ['input','change'])form.addEventListener(type,event=>{
  if(event.target.name)showCustomEditor();
});
dialog.querySelector('#avatar-close').onclick=()=>dialog.close();
form.onsubmit=event=>{
  event.preventDefault();
  if(!editorCustom){
    dialog.close();
    window.Yixu.navigate('closet');
    window.TryOnUI?.open({preferStudio:true});
    return;
  }
  prefs={...draft(),created:true};
  homeOutfit=true;
  try{
    localStorage.setItem('yixu-avatar',JSON.stringify(prefs));
    window.Yixu.toast('虚拟人已保存在本机，搭配预览已更新');
  }catch{
    window.Yixu.toast('暂时无法保存，本次页面可预览');
  }
  dialog.close();
  show();
};
dialog.querySelector('#avatar-delete').onclick=()=>{if(!confirm('删除这台浏览器中的虚拟人外观设置？'))return;try{localStorage.removeItem('yixu-avatar');}catch{}prefs={...defaults};dialog.close();update();window.Yixu.toast('已删除本机虚拟人设置');};
async function exportImage(look){
  const {profile,current}=window.Yixu.context();
  const appearance=prefs;
  let url;
  try {
    // An SVG decoded as an image cannot fetch external assets. Embed the same studio photo.
    const response=await fetch(studioImage);
    if(!response.ok)throw Error('模特图无法读取');
    const blob=await response.blob();
    const source=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    });
    const svg=render(appearance,profile,look?.items?look:current,{source});
    url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    if(await downloadPicture(url,'衣序-模特搭配预览.png'))return true;
  }catch{}finally{
    if(url)URL.revokeObjectURL(url);
  }
  window.Yixu.toast('暂时无法导出图片，请稍后重试');
  return false;
}
window.addEventListener('yixu:look',update);window.addEventListener('yixu:data-cleared',()=>{prefs={...defaults};homeOutfit=false;update();});window.Yixu.exportAvatarLook=exportImage;window.Yixu.previewAvatarForLook=look=>render(prefs,window.Yixu.context().profile,look);window.Yixu.openAvatar=()=>{window.Yixu.navigate('today');show();openEditor();};window.Yixu.showAvatar=()=>{window.Yixu.navigate('today');show();};update();
async function importLinkedPortrait() {
  const key = new URLSearchParams(location.hash.slice(1)).get('portrait');
  if (!key) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  if (key.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(key)) {
    Yixu.toast('参考照片链接不可用，请在虚拟人设置里选择照片。');
    return;
  }
  const base64 = key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=');
  const portrait = cleanPortrait('data:image/jpeg;base64,' + base64);
  const image = new Image();
  image.src = portrait;
  try {
    await image.decode();
    if (image.naturalWidth < 32 || image.naturalHeight < 40 || image.naturalWidth > 320 || image.naturalHeight > 420) throw Error('Invalid portrait size');
  } catch {
    Yixu.toast('参考照片读取失败，请在虚拟人设置里选择照片。');
    return;
  }
  prefs = {...prefs, portrait, portraitSkin:samplePortraitSkin(image), created:true};
  let persisted = false;
  try {
    localStorage.setItem('yixu-avatar', JSON.stringify(prefs));
    persisted = true;
  } catch {}
  update();
  Yixu.navigate('closet');
  window.TryOnUI?.open();
  Yixu.toast(persisted ? '参考照片已保存到外观档案' : '已读取参考照片，可在本页查看');
}
document.addEventListener('DOMContentLoaded', importLinkedPortrait, {once:true});
async function updateSavedPortraitSkin() {
  const portrait=cleanPortrait(prefs.portrait);
  if(!portrait || prefs.portraitSkin)return;
  const image=new Image();
  image.src=portrait;
  try{await image.decode();}catch{return;}
  if(prefs.portrait!==portrait)return;
  prefs={...prefs,portraitSkin:samplePortraitSkin(image)};
  try{localStorage.setItem('yixu-avatar',JSON.stringify(prefs));}catch{}
  update();
}
document.addEventListener('DOMContentLoaded',updateSavedPortraitSkin,{once:true});

})();

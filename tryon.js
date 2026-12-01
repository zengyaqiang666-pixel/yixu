(() => {
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let selected=[],version=0;const urls=new Set();
let showStarter=true;
let preferStudioPhoto=null;
const starterImage='assets/basic-fitting-model.jpg';
const dialog=document.createElement('dialog');dialog.id='tryon-dialog';dialog.innerHTML=`<div class="dialog-top"><div><span class="eyebrow">YOUR LITTLE FITTING ROOM</span><h2>把衣橱里的喜欢，穿到虚拟人上</h2></div><button id="tryon-close" class="close-button" aria-label="关闭试衣间">×</button></div><p class="dialog-intro">选择衣橱单品，即可在虚拟人上预览整套搭配。</p><div class="tryon-layout"><div id="tryon-avatar" class="tryon-avatar"></div><div><strong class="tryon-small-title">试衣清单 · 最多4件</strong><p class="help">同一类别只保留一件，其余位置沿用当前搭配作参考。衣服厚度与尺码仍需实际确认。</p><div id="tryon-selection" class="tryon-selection"></div><p id="tryon-status" class="help" role="status"></p><button type="button" class="text-button" id="tryon-look-mode">换成今日搭配</button><button type="button" class="text-button" id="tryon-model-mode" hidden>看全身示例</button><div class="tryon-buttons"><button id="tryon-choose" class="secondary">回衣橱选衣物 ↗</button><button id="tryon-export" class="primary">下载试穿图 ↓</button></div><p class="help">预览按衣物款式和颜色绘制，适合查看搭配效果。实际面料和合身度以试穿为准。</p><button id="tryon-edit-avatar" class="text-button">调整虚拟人 / 选参考照片 ↗</button></div></div>`;document.body.append(dialog);
const virtual=document.createElement('dialog');virtual.id='virtual-garment-dialog';virtual.innerHTML='<div class="dialog-top"><div><span class="eyebrow">YOUR VIRTUAL PIECE</span><h2 id="virtual-garment-title"></h2></div><button class="close-button" id="virtual-garment-close" aria-label="关闭虚拟单品">×</button></div><div id="virtual-garment-view"></div><p class="help">根据衣物款式和颜色绘制搭配示意。</p><button id="virtual-garment-use" class="primary wide">加入试衣间 ✧</button>';document.body.append(virtual);
function clearUrls(){for(const u of urls)URL.revokeObjectURL(u);urls.clear();}
function items(){const closet=Yixu.wardrobe.get();selected=selected.filter(id=>closet.some(x=>x.id===id));return selected.map(id=>closet.find(x=>x.id===id));}
function previewLook(list) {
  const current=Yixu.context().current;
  if(list.length || !showStarter)return GarmentModel.look(current,list);
  return {...current, band:'warm', palette:[['柔白','#eee7df'],['牛仔蓝','#8198b7'],['灰','#766e79']], makeup:{enabled:false}, items:[
    {category:'top',name:'白色圆领短袖T恤'},
    {category:'bottom',name:'蓝色牛仔短裤'},
    {category:'shoes',name:'米白帆布鞋'}
  ]};
}
function useStudioPhoto(list) {
  return !list.length && showStarter && (preferStudioPhoto ?? !Yixu.hasCustomAvatar());
}
function showPreview(list) {
  const target=$('#tryon-avatar');
  if(!useStudioPhoto(list)){
    target.innerHTML=Yixu.previewAvatarForLook(previewLook(list));
    return;
  }
  const image=new Image();
  image.className='tryon-starter-photo';
  image.alt='全身试衣参考，白色短袖、蓝色牛仔短裤、浅色帆布鞋';
  image.onload=()=>{if(target.firstElementChild===image)image.dataset.ready='true';};
  image.onerror=()=>{if(target.firstElementChild===image)target.innerHTML=Yixu.previewAvatarForLook(previewLook(list));};
  image.src=starterImage;
  target.replaceChildren(image);
}
async function exportPreview() {
  const list=items();
  if(!useStudioPhoto(list))return Yixu.exportAvatarLook(previewLook(list));
  const image=new Image();
  image.src=starterImage;
  let url;
  try{
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=640;
    canvas.height=1250;
    const context=canvas.getContext('2d');
    const scale=Math.max(canvas.width/image.width,canvas.height/image.height);
    const w=image.width*scale,h=image.height*scale;
    context.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
    const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!png)throw Error('无法导出');
    url=URL.createObjectURL(png);
    const link=document.createElement('a');
    link.href=url;
    link.download='衣序-白短袖与牛仔短裤.png';
    link.click();
    return true;
  }catch{
    return Yixu.exportAvatarLook(previewLook(list));
  }finally{
    if(url)setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
}
function render(){const list=items(),token=++version;clearUrls();$('#tryon-look-mode').hidden=!!list.length;$('#tryon-look-mode').textContent=showStarter?'换成今日搭配':'换回初始穿搭';$('#tryon-model-mode').hidden=!!list.length||!showStarter||!Yixu.hasCustomAvatar();$('#tryon-model-mode').textContent=useStudioPhoto(list)?'用我的虚拟人':'看全身示例';showPreview(list);$('#tryon-selection').innerHTML=list.length?list.map(x=>`<article data-tryon-item="${esc(x.id)}"><div class="tryon-thumb">${GarmentModel.render(x)}</div><div><strong>${esc(x.name)}</strong><small>${x.photoId?'已附衣物照片':'可用插画试穿'}</small></div><button data-tryon-remove="${esc(x.id)}" aria-label="移除${esc(x.name)}">×</button></article>`).join(''):'<div class="tryon-empty">从衣橱点击「加入试衣间」，挑选想试的单品。</div>';for(const x of list)if(x.photoId)WardrobeUI.getPhoto(x.photoId).then(blob=>{if(token!==version||!blob)return;const node=[...$('#tryon-selection').querySelectorAll('[data-tryon-item]')].find(n=>n.dataset.tryonItem===x.id)?.querySelector('.tryon-thumb');if(!node)return;const url=URL.createObjectURL(blob);urls.add(url);const img=new Image();img.src=url;img.alt=x.name+'的本机衣物照片';node.replaceChildren(img);}).catch(()=>{});$('#tryon-status').textContent=list.length?'已选择'+list.length+'件衣物。':(showStarter?'初始穿搭 · 白短袖与牛仔短裤':'当前展示今日搭配。');$('#tryon-selection').querySelectorAll('[data-tryon-remove]').forEach(b=>b.onclick=()=>{selected=selected.filter(id=>id!==b.dataset.tryonRemove);render();});}
function open(options){if(options?.preferPersonal)preferStudioPhoto=false;
  if(options?.preferStudio)preferStudioPhoto=true;
  render();if(!dialog.open)dialog.showModal();}
function add(id){const item=Yixu.wardrobe.get().find(x=>x.id===id);if(!item)return;let next=items().filter(x=>x.category!==item.category);const dress=x=>x.category==='bottom'&&/连衣裙/.test(x.kind+' '+x.name);if(dress(item))next=next.filter(x=>x.category!=='top');if(item.category==='top')next=next.filter(x=>!dress(x));if(next.length>=4){Yixu.toast('一次最多试4件，请先移除一件');return;}selected=[...next.map(x=>x.id),id];open();}
$('#tryon-model-mode').onclick=()=>{preferStudioPhoto=!useStudioPhoto(items());render();};
$('#tryon-look-mode').onclick=()=>{showStarter=!showStarter;render();};
$('#tryon-close').onclick=()=>dialog.close();$('#tryon-choose').onclick=()=>{dialog.close();Yixu.navigate('closet');};$('#tryon-edit-avatar').onclick=()=>{dialog.close();Yixu.openAvatar();};$('#tryon-export').onclick=()=>exportPreview();
$('#intro-tryon').onclick=()=>{Yixu.navigate('closet');open();};
$('#virtual-garment-close').onclick=()=>virtual.close();window.VirtualGarmentUI={open:id=>{const item=Yixu.wardrobe.get().find(x=>x.id===id);if(!item)return;$('#virtual-garment-title').textContent=item.name;$('#virtual-garment-view').innerHTML=GarmentModel.render(item);$('#virtual-garment-use').onclick=()=>{virtual.close();add(id)};virtual.showModal();}};
window.TryOnUI={open,add,openForIds:ids=>{selected=ids.slice(0,4);open();}};window.addEventListener('yixu:wardrobe-updated',()=>{if(dialog.open)render();});window.addEventListener('yixu:look',()=>{if(dialog.open)render();});window.addEventListener('yixu:avatar-updated',()=>{if(dialog.open)render();});window.addEventListener('yixu:data-cleared',()=>{selected=[];preferStudioPhoto=null;version++;clearUrls();dialog.close();virtual.close();});$('#closet-tryon-open').onclick=open;
if(new URLSearchParams(location.search).get('view')==='tryon'){
  document.addEventListener('DOMContentLoaded',()=>{
    Yixu.navigate('closet');
    open({preferStudio:true});
  },{once:true});
}

})();

/* Personalizable vector outfit preview. No identity reconstruction or fit simulation. */
(() => {
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={created:false,height:'',shoulder:'',bust:'',waist:'',hip:'',shape:'profile',skin:'profile',hair:'long',hairColor:'brown',face:'oval',zoom:'1'};
const skins={light:'#edc8b0',medium:'#d49f7d',deep:'#946746',fair:'#f4dac6',tan:'#b87f5d'};
const hairs={black:'#302b31',brown:'#53403b',chestnut:'#835843',blonde:'#ba955c',grey:'#a19b99'};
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

function render(a = {}, p = {}, look = {}, options = {}) {
  a = {...defaults, ...a};
  const g = geometry(a, p);
  const portrait = cleanPortrait(a.portrait);
  const items = look.items || [];
  const by = key => items.find(item => item.category === key);
  const name = key => String(by(key)?.name || '');
  const palette = ['#eee7df', '#afa1ba', '#62586e'].map((base, i) => color('', look.palette?.[i]?.[1] || base));
  const top = name('top') || '圆领针织衫';
  const bottom = name('bottom') || '直筒长裤';
  const outer = name('outer');
  const dress = /连衣裙/.test(bottom);
  const skirt = /裙/.test(bottom);
  const wide = /阔腿|宽松|伞裙|百褶|A\s*字/.test(bottom);
  const shorts = /短裤|热裤|五分裤/.test(bottom);
  const sleeveless = /背心|吊带|无袖/.test(top);
  const shortSleeve = /短袖|T恤/i.test(top) || (!/长袖|针织|毛衣/.test(top) && ['hot', 'warm'].includes(look.band));
  const shirt = /衬衫/.test(top);
  const highNeck = /高领/.test(top);
  const vneck = /V\s*领/i.test(top) || shirt;
  const boot = /靴/.test(name('shoes'));
  const sneaker = /运动|跑鞋|球鞋|板鞋|帆布/.test(name('shoes'));
  const sampledSkin = portrait && /^#[0-9a-f]{6}$/i.test(a.portraitSkin) ? a.portraitSkin : '';
  const skin = sampledSkin || skins[a.skin] || ({light:skins.light, deep:skins.deep}[p.depth] || skins.medium);
  const hair = hairs[a.hairColor] || hairs.brown;
  const metal = /银/.test(name('earring')+name('necklace')) ? '#bdc5ca' : '#ba985d';
  const left = 160-g.shoulder/2, right = 160+g.shoulder/2;
  const waistL = 160-g.waist/2, waistR = 160+g.waist/2;
  const hipL = 160-g.hip/2, hipR = 160+g.hip/2;
  const ankleL = hipL*.53+74, ankleR = hipR*.53+76;
  const ground = 568+g.leg, ankle = ground-19;
  const armL = left-23, armR = right+22;
  const hem = skirt ? (/短裙|迷你/.test(bottom) ? 401 : /长裙|及踝/.test(bottom) ? ankle-12 : 486) : shorts ? 399 : ankle-(boot ? 15 : 2);
  const faceHalf = {round:24, angular:22, oval:22}[a.face] || 22;
  const jaw = {round:15, angular:16, oval:12}[a.face] || 12;
  const uid = options.id || 'main';
  const colorFor = (key, base) => color(name(key), base);
  const defs = [], parts = [];
  const add = markup => parts.push(markup);
  const paint = (key, hex, stops, direction = 'x2="1" y2=".24"') => {
    defs.push(`<linearGradient id="${uid}-${key}" ${direction}>${stops.map(([at,target,amount]) => `<stop offset="${at}" stop-color="${mix(hex,target,amount)}"/>`).join('')}</linearGradient>`);
    return `url(#${uid}-${key})`;
  };
  const fabric = (key, hex) => paint(key, hex, [[0,0,.24],[.23,255,.12],[.54,255,.03],[.77,0,.12],[1,0,.32]]);
  const skinTone = paint('skin', skin, [[0,0,.17],[.27,255,.16],[.53,255,.07],[.82,0,.09],[1,0,.22]]);
  const neckTone = paint('neck', skin, portrait ? [[0,0,.16],[.46,0,.06],[1,255,.09]] : [[0,0,.34],[.36,0,.14],[1,255,.12]], 'x2=".18" y2="1"');
  const hairTone = paint('hair', hair, [[0,0,.45],[.27,255,.12],[.43,255,.19],[.66,0,.18],[1,0,.48]]);
  const topTone = fabric('top', colorFor('top', palette[0]));
  const bottomTone = fabric('bottom', colorFor('bottom', palette[1]));
  const outerTone = fabric('outer', colorFor('outer', palette[1]));
  const shoeTone = fabric('shoe', colorFor('shoes', '#4c4140'));
  const bagTone = fabric('bag', colorFor('bag', palette[2]));
  const lipBase = look.makeup?.enabled ? look.makeup.lipColor : '#9b5453';
  const lip = color('', lipBase);
  const shadow = (d, opacity = .15, width = .9) => `<path d="${d}" fill="none" stroke="#211817" opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
  const light = (d, opacity = .2, width = .9) => `<path d="${d}" fill="none" stroke="#fff9ed" opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
  const path = (d, fill, attrs = '') => `<path d="${d}" fill="${fill}" ${attrs}/>`;

  defs.push(`<linearGradient id="${uid}-studio" x2="0" y2="1"><stop stop-color="#f5f2ee"/><stop offset=".7" stop-color="#ede9e3"/><stop offset="1" stop-color="#ded9d2"/></linearGradient>
    <radialGradient id="${uid}-light" cx=".35" cy=".23" r=".67"><stop stop-color="#fffdf8" stop-opacity=".9"/><stop offset="1" stop-color="#fffdf8" stop-opacity="0"/></radialGradient>
    <radialGradient id="${uid}-floor"><stop stop-color="#494038" stop-opacity=".28"/><stop offset="1" stop-color="#494038" stop-opacity="0"/></radialGradient>`);
  add(`<rect width="320" height="625" fill="url(#${uid}-studio)"/><rect width="320" height="623" fill="url(#${uid}-light)"/><ellipse cx="163" cy="${ground+3}" rx="102" ry="15" fill="url(#${uid}-floor)"/>`);
  if (!portrait && a.hair === 'long') {
    add(path('M135 79C128 126 142 157 125 203C140 218 179 218 194 198C180 170 199 119 183 68Q155 39 135 79Z', hairTone));
  } else if (!portrait && a.hair === 'ponytail') {
    add(path('M179 66C216 62 216 109 202 140Q197 157 201 176C214 160 227 140 222 108C218 78 199 65 179 66Z', hairTone));
  } else if (!portrait && a.hair === 'bun') {
    add(path('M145 63C135 48 143 34 155 32C171 29 183 40 178 55L172 65Z', hairTone));
  }
  add(path(`M${hipL+4} 305C${hipL+6} 350 ${ankleL-13} 390 ${ankleL-12} 424C${ankleL-14} 474 ${ankleL-5} 509 ${ankleL-7} ${ankle+8}L${ankleL+8} ${ankle+8}Q${ankleL+9} 503 ${ankleL+13} 440Q153 398 158 313Z
    M162 313Q172 385 ${ankleR-12} 433C${ankleR-13} 470 ${ankleR-7} 513 ${ankleR-7} ${ankle+8}L${ankleR+8} ${ankle+8}Q${ankleR+7} 509 ${ankleR+13} 449Q${hipR-1} 394 ${hipR-5} 307Z`, skinTone));
  add(path(`M147 114Q149 144 137 148L${left} 159L${waistL} 252L${hipL} 307Q160 321 ${hipR} 307L${waistR} 252L${right} 159L184 148Q172 143 173 114Z`, neckTone));
  add(light('M145 149q8 3 14 4m2 0q10-4 17-4',.24,1.3));

  const neckline = highNeck ? 'L149 135Q161 139 172 135L177 149' : vneck ? 'L161 175L176 146' : 'Q160 164 176 146';
  const shoulders = `M143 146${neckline}Q${right-9} 150 ${right} 159`;
  const rightSide = `Q${right-8} 210 ${waistR} 252`;
  const leftSide = `Q${left+8} 211 ${left} 159Q${left+10} 152 143 146Z`;
  const topShape = `${shoulders}${rightSide}Q${waistR+5} 265 ${waistR+8} 274Q160 283 ${waistL-8} 274Q${waistL-5} 265 ${waistL} 252${leftSide}`;
  const skirtEdge = wide ? 32 : dress ? 15 : 9;
  const skirtL = hipL-skirtEdge, skirtR = hipR+skirtEdge;
  const skirtShape = `Q${hipR+7} 331 ${skirtR} ${hem}Q160 ${hem+9} ${skirtL} ${hem}Q${hipL-7} 331 ${waistL} 252`;
  if (skirt) {
    add(path(dress ? `${shoulders}${rightSide}${skirtShape}${leftSide}` : `M${waistL} 246Q160 251 ${waistR} 246L${waistR} 252${skirtShape}Z`, bottomTone, 'data-garment="bottom-skirt"'));
    for (const [dx, width] of [[-28,8],[-9,4],[15,6],[30,4]]) {
      const x = 160+dx*g.waist/85;
      const endpoint = clamp(160+dx*(wide?1.75:1.2),skirtL+6,skirtR-6);
      add(path(`M${x} 263Q${x+dx*.54} 374 ${endpoint} ${hem}q${width} 1 ${width} 0Q${x+dx*.39} 369 ${x+2} 263Z`, '#221912', 'opacity=".09"'));
    }
    add(light(`M${skirtL+4} ${hem-4}Q160 ${hem+5} ${skirtR-4} ${hem-4}`,.38));
  } else {
    const lowerWidth = wide ? 24 : /紧身|修身|打底裤/.test(bottom) ? 13 : 18;
    const hemL = ankleL-lowerWidth, hemR = ankleR+lowerWidth;
    const innerL = shorts ? 165-8 : ankleL+lowerWidth-3;
    const innerR = shorts ? 165+4 : ankleR-lowerWidth+3;
    const innerCurve = shorts ? hem-34 : 414;
    const outerCurve = shorts ? hem-28 : 389;
    add(path(`M${waistL} 245Q160 251 ${waistR} 245C${hipR-1} 269 ${hipR+2} 304 ${hipR+1} 328Q${hipR+1} ${outerCurve} ${hemR} ${hem}Q${ankleR} ${hem+4} ${innerR} ${hem}Q${ankleR-15} ${innerCurve} 161 327Q${ankleL+13} ${innerCurve+8} ${innerL} ${hem}Q${ankleL} ${hem+4} ${hemL} ${hem}Q${hipL-4} ${outerCurve-5} ${hipL-2} 322C${hipL-1} 291 ${waistL-4} 270 ${waistL} 245Z`, bottomTone, 'data-garment="bottom-pants"'));
    add(shadow(`M160 253q-3 28 5 49m${waistL-160} -35q3 20-11 28m${g.waist-4} -29q-4 18 10 24`,.26,1.2));
    add(light(`M${hipL+14} 320Q${ankleL-7} ${shorts?355:408} ${ankleL-6} ${hem-8}M${hipR-23} 321Q${ankleR-5} ${shorts?360:419} ${ankleR-8} ${hem-9}`,.17,1.8));
    if(shorts){
      add(light(`M${hemL+2} ${hem-4}Q${ankleL} ${hem-1} ${innerL-2} ${hem-4}M${innerR+2} ${hem-4}Q${ankleR} ${hem-1} ${hemR-2} ${hem-4}`,.38));
      add(shadow(`M${waistL+6} 265q2 25 21 26M${waistR-7} 265q-3 25-22 26`,.33,1));
    }
  }
  for (const [shoulder, wrist, sign] of [[left, armL,-1],[right,armR,1]]) {
    add(path(`M${shoulder} 159Q${shoulder+sign*9} 166 ${shoulder+sign*12} 199C${shoulder+sign*16} 228 ${wrist-sign*5} 252 ${wrist} 291L${wrist+sign*3} 310Q${wrist+sign*7} 325 ${wrist+sign*1} 339Q${wrist-sign*5} 343 ${wrist-sign*8} 334L${wrist-sign*10} 315Q${wrist-sign*6} 307 ${wrist-sign*9} 284L${shoulder-sign*5} 194Z`, skinTone));
    add(shadow(`M${wrist-sign*2} 319q${sign*3} 6 ${sign*1} 15M${wrist+sign*2} 320q${sign*3} 6 ${sign*1} 15`,.16,.65));
  }
  if (!dress) {
    add(path(topShape, topTone, 'data-garment="top"'));
    if (/条纹|波点/.test(top)) {
      defs.push(`<clipPath id="${uid}-top-shape"><path d="${topShape}"/></clipPath>`);
      const pattern = /条纹/.test(top)
        ? Array.from({length:10},(_,i)=>`<path d="M90 ${172+i*11}Q160 ${177+i*11} 229 ${171+i*11}" fill="none" stroke="#433a39" stroke-width="3" opacity=".42"/>`).join('')
        : Array.from({length:70},(_,i)=>`<circle cx="${107+i%10*11+Math.floor(i/10)%2*4}" cy="${169+Math.floor(i/10)*15}" r="1.6" fill="#4c4140" opacity=".43"/>`).join('');
      add(`<g clip-path="url(#${uid}-top-shape)">${pattern}</g>`);
    }
    add(shadow(`M${left+10} 209q11 40 3 53M${right-11} 207q-9 26 1 54M${waistL-5} 270q38 10 ${g.waist+9} 0`,.2));
  }
  if (!sleeveless) for (const [sx, wrist, sign] of [[left,armL,-1],[right,armR,1]]) {
    const end = shortSleeve ? 203 : 310;
    const edge = shortSleeve ? sx+sign*14 : wrist+sign*5;
    add(path(`M${sx-sign*6} 155Q${sx+sign*11} 153 ${sx+sign*12} 180L${edge} ${end}Q${edge-sign*11} ${end+6} ${edge-sign*23} ${end-2}Q${sx-sign*9} 185 ${sx-sign*6} 155Z`, dress ? bottomTone : topTone));
    add(shadow(`M${edge} ${end-4}q${-sign*8} 4 ${-sign*22} 1`,.21));
  }
  if (shirt&&!dress) {
    add(path('M143 147L155 163L150 175L134 158ZM176 147L163 164L170 175L184 158Z',topTone));
    add(shadow('M134 158l16 17 5-12m8 1 7 11 14-17m-23 14v101',.27,1.05));
    add([188,207,226,245,264].map(y=>`<circle cx="164" cy="${y}" r="1.15" fill="#ece2d1" stroke="#63564b" stroke-opacity=".4" stroke-width=".4"/>`).join(''));
  }
  if (outer) {
    const coatEnd = /大衣|风衣|长款|中长/.test(outer) ? 425 : 307;
    const lapel = /西装|风衣|大衣/.test(outer);
    const puff = /羽绒|棉服/.test(outer);
    for (const [sx, wx, hx, wrist, sign] of [[left,waistL,hipL,armL,-1],[right,waistR,hipR,armR,1]]) {
      const panelX = 160+sign*10;
      const panelHem = coatEnd>350 ? hx+sign*9 : wx+sign*12;
      add(path(`M${160+sign*15} 144Q${sx+sign*8} 151 ${sx+sign*8} 166Q${sx+sign*18} 220 ${wrist+sign*8} 307Q${wrist} 314 ${wrist-sign*15} 310Q${sx-sign*5} 247 ${sx-sign*5} 192Q${wx+sign*5} 243 ${panelHem} ${coatEnd}Q${160+sign*17} ${coatEnd+6} ${panelX} ${coatEnd}Q${panelX+sign*4} 253 ${panelX} 191Z`,outerTone,`data-garment="outer-${sign<0?'left':'right'}"`));
      if (lapel) {
        add(path(`M${160+sign*15} 144L${160+sign*32} 173L${160+sign*21} 180L${160+sign*28} 188L${panelX} 226L${panelX} 187Z`,outerTone));
        add(light(`M${160+sign*15} 144L${160+sign*32} 173L${160+sign*21} 180L${160+sign*28} 188L${panelX} 226`,.36,1.1));
      }
      add(shadow(`M${wx+sign*2} 266l${sign*17} -4M${panelX} 228v${coatEnd-235}M${wrist-sign*15} 304q${sign*11} 4 ${sign*22} 0`,.22));
      if (puff) for (let y=199;y<coatEnd-8;y+=19) add(shadow(`M${panelX} ${y}q${sign*15} 5 ${sign*28} 0`,.23,1.2));
    }
  }
  if (by('socks') && !boot && (skirt || shorts)) {
    add(path(`M${ankleL-8} ${ankle-23}h16v31h-16ZM${ankleR-8} ${ankle-23}h16v31h-16Z`,fabric('sock',colorFor('socks',palette[0])), 'data-accessory="socks"'));
  }
  for (const [x, sign] of [[ankleL,-1],[ankleR,1]]) {
    add(path(`M${x-8} ${ankle-(boot?28:0)}Q${x} ${ankle-(boot?24:-4)} ${x+8} ${ankle-(boot?28:0)}L${x+sign*9} ${ground-13}Q${x+sign*27} ${ground-10} ${x+sign*24} ${ground-2}Q${x+sign*10} ${ground+3} ${x-sign*10} ${ground-1}L${x-sign*9} ${ground-11}Z`,shoeTone,'data-accessory="shoes"'));
    add(`<path d="M${x-sign*9} ${ground-2}q${sign*17} 4 ${sign*31} 0" fill="none" stroke="${sneaker?'#eeeae0':'#39302b'}" stroke-width="${sneaker?3:1.5}" stroke-linecap="round"/>`);
  }

  if (by('belt')) {
    add(path(`M${waistL-1} 255Q160 261 ${waistR+1} 255v6q-${g.waist/2+1} 5 -${g.waist+2} 0Z`,colorFor('belt','#544640'),'data-accessory="belt"'));
    add(`<rect x="156" y="256" width="10" height="7" rx="2" fill="none" stroke="${metal}" stroke-width="1.6"/>`);
  }
  if (by('bag')) {
    const x = right+5;
    add(`<g data-accessory="bag"><path d="M${right-7} 161q30 25 29 149" fill="none" stroke="${colorFor('bag',palette[2])}" stroke-width="3.6"/>
      ${path(`M${x} 301h37l2 31q-1 10-17 11h-20q-7-1-7-8Z`,bagTone)}
      ${light(`M${x+1} 305q16 15 34 0`,.38)}<rect x="${x+16}" y="310" width="6" height="4" rx="1" fill="${metal}"/></g>`);
  }
  for (const [key, d] of [
    ['scarf','M140 138q21 9 41 0l4 19-15 7 8 77-13 2-8-80-3 64-13-3 5-62-10-7Z'],
    ['silkScarf','M143 140q17 10 34 0l4 11-16 10 13 22-10 7-10-27-10 26-9-7 13-23-12-7Z'],
  ]) if (by(key)) add(path(d,fabric(key,colorFor(key,palette[1])),`data-accessory="${key}"`));
  if (by('necklace')&&!by('scarf')&&!by('silkScarf')) add(`<g data-accessory="necklace"><path d="M145 147q15 30 30 0" stroke="${metal}" stroke-width="1.05" fill="none"/><ellipse cx="160" cy="163" rx="2.3" ry="3.2" fill="${metal}"/></g>`);
  if (by('brooch')) add(`<g data-accessory="brooch" transform="translate(${left+16} 179)"><circle r="4" fill="${metal}"/><path d="M0-3l2 3-2 3-2-3Z" fill="#f4ead7"/></g>`);
  if (by('bracelet')) add(`<path data-accessory="bracelet" d="M${armL-2} 310q5 6 10 1" fill="none" stroke="${metal}" stroke-width="2"/>`);
  if (by('gloves')) add(path(`M${armL-4} 309l11 3 2 22q-5 11-11 1ZM${armR+4} 309l-12 4-2 20q5 11 12 1Z`,fabric('gloves',colorFor('gloves',palette[2])),'data-accessory="gloves"'));
  if (by('ring')&&!by('gloves')) add(`<ellipse data-accessory="ring" cx="${armR-2}" cy="326" rx="2.7" ry="1.1" fill="none" stroke="${metal}" stroke-width="1.2"/>`);

  if (portrait) {
    defs.push(`<filter id="${uid}-photo-edge" x="-.08" y="-.08" width="1.16" height="1.16"><feGaussianBlur stdDeviation=".65"/></filter>
      <mask id="${uid}-photo-face" maskUnits="userSpaceOnUse" x="125" y="45" width="70" height="89">
        <path d="M134 82C132 63 144 48 157 48C173 45 186 55 189 71Q191 80 189 89L189 100Q185 109 180 110Q176 127 161 131Q147 128 141 111Q134 106 134 95Z" fill="white" filter="url(#${uid}-photo-edge)"/>
      </mask>`);
    add(`<image data-avatar-detail="portrait" data-photo-avatar="true" x="126" y="46" width="68" height="86" href="${portrait}" mask="url(#${uid}-photo-face)"/>`);
  } else {
    add(`<g data-avatar-detail="portrait">
      <ellipse cx="${160-faceHalf}" cy="100" rx="3.6" ry="7.1" fill="${neckTone}"/><ellipse cx="${160+faceHalf}" cy="100" rx="3.6" ry="7.1" fill="${neckTone}"/>
      ${path(`M${160-faceHalf} 83C138 58 177 54 ${160+faceHalf} 82L${160+faceHalf-1} 102Q${160+faceHalf-2} 115 ${160+jaw} 123Q160 139 ${160-jaw} 123Q${160-faceHalf} 114 ${160-faceHalf} 99Z`,skinTone)}
      ${path('M138 104q4 15 13 20 5 5 11 6-13 2-22-13Z','#a96f5e','opacity=".24"')}
      ${shadow('M143 88q6-4 12 0M164 88q6-4 12 0',.67,1.4)}
      ${path('M142 96q6-4 13 0-6 3-13 0ZM165 95q6-5 13-1-5 4-13 1Z','#eee1d6','opacity=".92"')}
      ${shadow('M142 96q6-5 13 0m10-1q6-5 13-1',.68,1)}
      <ellipse cx="149" cy="95.5" rx="2.1" ry="2.25" fill="#4d3830"/><ellipse cx="171" cy="94.8" rx="2.1" ry="2.25" fill="#4d3830"/>
      <circle cx="149.6" cy="94.8" r=".52" fill="#fff"/><circle cx="171.5" cy="94.1" r=".52" fill="#fff"/>
      ${shadow('M159 95q.1 7-2 11 2 2 6 0m-8 1q1-1 2 0',.29,.9)}
      ${light('M160 97v7',.44,1.2)}
      ${path('M152 115q3-2 6-2l2 1 2-1q4 0 7 1-5 5-9 5-4 0-8-4Z',lip,`opacity=".82" ${look.makeup?.enabled?'data-makeup="lip"':''}`)}
      ${shadow('M153 115q6 1 15-1',.41,.65)}
      ${light('M157 117h5',.34,.7)}
      </g>`);
    const hairFront = a.hair==='bob' ? 'M135 76C136 48 177 45 187 76Q195 104 188 145L177 148Q182 126 180 94Q176 74 162 68Q152 81 139 84Q134 109 141 145L129 145Q123 113 135 76Z'
      : a.hair==='short' ? 'M136 80C131 58 159 46 179 57Q191 68 186 101L180 90Q176 71 165 67Q153 81 139 84L136 102Z'
      : ['ponytail','bun'].includes(a.hair) ? 'M136 86C132 62 146 49 164 50Q191 53 185 95Q180 78 167 67Q153 82 137 90Z'
      : 'M134 78C136 50 160 46 178 56C199 71 189 109 191 137Q194 164 185 190L176 182Q185 158 180 129Q183 89 167 66Q152 81 139 86Q134 116 141 143Q144 165 134 183L124 174Q132 158 126 131Q120 102 134 78Z';
    add(path(hairFront,hairTone));
    add(light('M138 74q13-21 31-18m-28 23q11-13 19-17m10-5q14 8 16 28',.27,1.2));
    if (a.hair==='long' || a.hair==='bob') add(light(`M132 90q-6 25 2 ${a.hair==='long'?54:41}m48-${a.hair==='long'?30:25}q6 20 2 ${a.hair==='long'?38:18}`,.17,1.2));
  }
  if (by('earring')) add(`<g data-accessory="earring" fill="none" stroke="${metal}" stroke-width="1.5"><ellipse cx="${160-faceHalf}" cy="108" rx="2" ry="3.4"/><ellipse cx="${160+faceHalf}" cy="108" rx="2" ry="3.4"/></g>`);
  if (by('hair')) add(`<path data-accessory="hair" d="M177 73l8 4m-7-1 7 4" stroke="${metal}" stroke-width="1.15" stroke-linecap="round"/>`);
  if (by('hat')) {
    const h = fabric('hat',colorFor('hat',palette[1]));
    add(path(['cold','cool'].includes(look.band)
      ? 'M133 74Q129 53 148 45Q167 37 182 52Q190 59 188 75L191 80Q158 73 130 82Z'
      : 'M138 64L146 42Q161 36 178 43L184 64Q213 70 203 76Q164 82 117 74Q105 68 138 64Z',h,'data-accessory="hat"'));
    add(shadow('M135 68q26-5 50-1',.25,1.4));
  }

  if (options.labels !== false) add(`<text x="160" y="604" text-anchor="middle" fill="#5e5149" font-size="8" font-family="sans-serif">${esc(p.nickname?p.nickname+' 的搭配预览':'衣序 · 我的搭配预览')}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 625" role="img" aria-label="${esc(p.nickname||'我的')}虚拟人搭配预览"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
}
const studioImage='assets/basic-fitting-model.jpg';
function starterLook() {
  return {band:'warm', palette:[['柔白','#eee7df'],['牛仔蓝','#8198b7'],['灰','#766e79']], makeup:{enabled:false}, items:[
    {category:'top',name:'白色圆领短袖T恤'},
    {category:'bottom',name:'蓝色牛仔短裤'},
    {category:'shoes',name:'米白帆布鞋'}
  ]};
}
async function exportStudioPicture() {
  const image=new Image();
  image.src=studioImage;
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
    return false;
  }finally{
    if(url)setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
}
globalThis.AvatarModel={defaults,geometry,render,color,studioImage,starterLook,exportStudioPicture};
if(typeof document==='undefined')return;
const stage=document.querySelector('#avatar-stage'),visual=document.querySelector('.look-visual'),photo=document.querySelector('#outfit-photo'),caption=document.querySelector('#look-image-caption');
let prefs;try{prefs={...defaults,...JSON.parse(localStorage.getItem('yixu-avatar')||'{}')};}catch{prefs={...defaults};}
let showing=false;
let homeOutfit=false;
function update(){
  const {profile,current}=window.Yixu.context();
  const showStudio=!prefs.created&&!homeOutfit;
  const preview=showStudio
    ? `<img class="avatar-stage-studio" src="${studioImage}" alt="默认全身模特，白色短袖、蓝色牛仔短裤">`
    : render(prefs,profile,current,{labels:false});
  const status=showStudio ? '默认全身模特' : cleanPortrait(prefs.portrait) ? '照片参考虚拟人' : prefs.created ? '我的虚拟人' : '推荐搭配示意';
  stage.innerHTML=`<div class="avatar-canvas">${preview}</div>
    <div class="avatar-status">${status}</div>
    <div class="avatar-actions">
      <button id="avatar-edit">${prefs.created?'调整虚拟人':'创建我的虚拟人'}</button>
      ${!prefs.created?`<button id="avatar-outfit-mode">${showStudio?'查看本套搭配':'看默认模特'}</button>`:''}

      <button id="avatar-export">下载预览 ↓</button>
    </div>`;
  stage.querySelector('#avatar-edit').onclick=openEditor;

  const outfitMode=stage.querySelector('#avatar-outfit-mode');
  if(outfitMode)outfitMode.onclick=()=>{homeOutfit=!homeOutfit;update();stage.querySelector('#avatar-outfit-mode')?.focus();};
  stage.querySelector('#avatar-export').onclick=async()=>{
    if(!showStudio){await exportImage();return;}
    if(!await exportStudioPicture())window.Yixu.toast('暂时无法导出图片，请稍后重试');
  };
  if(showing)caption.innerHTML=showStudio
    ?'默认全身模特<br><small>白短袖与牛仔短裤。点「查看本套搭配」预览右侧推荐。</small>'
    :'穿搭预览<br><small>按款式绘制，供配色和搭配参考。</small>';
  window.dispatchEvent(new Event('yixu:avatar-updated'));
}
function show(on=true){showing=on;stage.hidden=!on;photo.hidden=on;visual.classList.toggle('show-avatar',on);document.querySelector('#preview-avatar').classList.toggle('selected',on);document.querySelector('#preview-reference').classList.toggle('selected',!on);document.querySelector('#preview-avatar').setAttribute('aria-pressed',on);document.querySelector('#preview-reference').setAttribute('aria-pressed',!on);if(on)update();else caption.innerHTML='风格参考 · AI 生成<br><small>非本人试穿，单品以右侧方案为准</small>';}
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
  <p class="help">脸部照片保存在当前浏览器。试穿衣物由衣序绘制。</p>
</section>
<div class="two-fields"><label>身高参考（cm）<input type="number" name="height" min="100" max="230" placeholder="使用档案身高"></label><label>身形轮廓<select name="shape"><option value="profile">跟随我的身形档案</option><option value="pear">梨形参考</option><option value="apple">苹果型参考</option><option value="h">H型参考</option><option value="hourglass">沙漏型参考</option><option value="inverted">倒三角参考</option></select></label></div><div class="two-fields"><label>肤色外观<select name="skin"><option value="profile">跟随手动肤色档案</option><option value="fair">浅象牙色</option><option value="light">浅暖肤色</option><option value="medium">自然肤色</option><option value="tan">暖棕肤色</option><option value="deep">深棕肤色</option></select></label><label>脸部轮廓<select name="face"><option value="oval">偏椭圆</option><option value="round">偏圆润</option><option value="angular">偏利落</option></select></label></div><div class="two-fields"><label>发型<select name="hair"><option value="long">长发</option><option value="bob">齐肩短发</option><option value="short">利落短发</option><option value="ponytail">马尾</option><option value="bun">发髻</option></select></label><label>发色<select name="hairColor"><option value="brown">深棕</option><option value="black">自然黑</option><option value="chestnut">栗棕</option><option value="blonde">浅金棕</option><option value="grey">银灰</option></select></label></div><details><summary>可选：用围度微调插画比例</summary><p class="help">可以留空。围度不会用于推算品牌尺码；插画不能还原真实体积、面料或合身。</p><div class="two-fields"><label>肩宽（cm）<input name="shoulder" type="number" min="25" max="65" step="0.5" placeholder="可选"></label><label>胸围（cm）<input name="bust" type="number" min="50" max="180" step="0.5" placeholder="可选"></label><label>腰围（cm）<input name="waist" type="number" min="40" max="180" step="0.5" placeholder="可选"></label><label>臀围（cm）<input name="hip" type="number" min="50" max="200" step="0.5" placeholder="可选"></label></div></details><p class="help">当前为可换装的插画模型，不是照片级本人分身、3D人体扫描或真实试穿。体重不参与图形比例推算。衣橱商品以名称和类别绘制近似款式。</p><div class="avatar-local-note">只保存你确认的外观设置，不分析或上传照片。</div></div></div><div class="dialog-bottom"><button type="button" id="avatar-delete" class="text-button">删除本机虚拟人</button><button class="primary" type="submit">保存虚拟人，预览这套穿搭 ✧</button></div></form>`;document.body.append(dialog);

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
    const {profile}=window.Yixu.context();
    previewImage.innerHTML=render(draft(),profile,starterLook(),{id:'editor',labels:false});
  } else {
    previewImage.innerHTML=`<img class="avatar-editor-studio" src="${studioImage}" alt="默认全身模特，白色短袖与蓝色牛仔短裤">`;
  }
  previewCaption.textContent=editorCustom?'我的外观 · 换装预览':'默认模特 · 白短袖与牛仔短裤';
  previewToggle.textContent=editorCustom?'看默认模特':'查看我的外观';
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
async function exportImage(look){const {profile,current}=window.Yixu.context(),svg=render(prefs,profile,look?.items?look:current,{id:'export'}),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=640;canvas.height=1250;canvas.getContext('2d').drawImage(img,0,0,640,1250);const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));if(!blob)throw Error();const link=URL.createObjectURL(blob),a=document.createElement('a');a.href=link;a.download='衣序-我的搭配插画预览.png';a.click();setTimeout(()=>URL.revokeObjectURL(link),1000);}catch{window.Yixu.toast('暂时无法导出图片，请稍后重试');}finally{URL.revokeObjectURL(url);}}
window.addEventListener('yixu:look',update);window.addEventListener('yixu:data-cleared',()=>{prefs={...defaults};homeOutfit=false;update();});window.Yixu.hasCustomAvatar=()=>!!prefs.created;window.Yixu.exportAvatarLook=exportImage;window.Yixu.previewAvatarForLook=look=>render(prefs,window.Yixu.context().profile,look,{id:'tryon',labels:false});window.Yixu.openAvatar=()=>{window.Yixu.navigate('today');show();openEditor();};window.Yixu.showAvatar=()=>{window.Yixu.navigate('today');show();};update();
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
  window.TryOnUI?.open({preferPersonal:true});
  Yixu.toast(persisted ? '已设为当前浏览器的试穿虚拟人' : '已应用这张参考照片，可在本页试穿');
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

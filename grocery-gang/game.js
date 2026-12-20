(function(){
'use strict';
/* ================= core data ================= */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmtT=s=>{s=Math.max(0,s);const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const TEAMS=[
  {id:0,name:'Team Orange',color:'#F0A21E',dark:'#B8740A',shape:'circle'},
  {id:1,name:'Team Blue',color:'#4FA8E8',dark:'#2B78B8',shape:'triangle'},
  {id:2,name:'Team Green',color:'#1FA36A',dark:'#137449',shape:'square'}];
const FFA_COLORS=['#F2583E','#F7B733','#1E8C8A','#7E4CC2','#4FA8E8','#F08BAA','#1FA36A','#8A5A3B'];

const CHARS=[
  {id:'pip',name:'Pip',skin:'#F2C29B',hair:'#3A2418',hairStyle:'short',hat:'beanie',hatColor:'#C8322F',top:'#C8322F',topStyle:'sweater',legs:'#2A3656',shoes:'#22242F'},
  {id:'marge',name:'Marge',skin:'#C98E67',hair:'#2B1A12',hairStyle:'long',hat:'cone',top:'#2F9E4F',topStyle:'hoodie',legs:'#262F48',shoes:'#F4F1EA'},
  {id:'tofu',name:'Tofu',skin:'#8A5A3B',hair:'#1E140E',hairStyle:'short',hat:'pineapple',top:'#F5C431',topStyle:'shirt',legs:'#2A8C86',shoes:'#22242F'},
  {id:'noodle',name:'Noodle',skin:'#EFC49E',hair:'#2E1E14',hairStyle:'short',hat:'chef',top:'#F1E6D2',topStyle:'sweater',legs:'#6B4A33',shoes:'#22242F'},
  {id:'kiwi',name:'Kiwi',skin:'#D3A07A',hair:'#2B1A12',hairStyle:'bob',hat:'bucket',hatColor:'#7E4CC2',top:'#7E4CC2',topStyle:'hoodie',legs:'#4F77AD',shoes:'#F4F1EA'},
  {id:'dot',name:'Dot',skin:'#F4CBA8',hair:'#C8552B',hairStyle:'curly',hat:'crown',top:'#F4F1EA',topStyle:'overalls',over:'#2A9A8E',legs:'#2A9A8E',shoes:'#22242F',glasses:true},
  {id:'biscuit',name:'Biscuit',skin:'#6E4630',hair:'#1A120C',hairStyle:'curly',hat:'party',top:'#F08BAA',topStyle:'sweater',legs:'#6B2E52',shoes:'#F4F1EA'},
  {id:'gus',name:'Gus',skin:'#EAC09B',hair:'#B9B4AE',hairStyle:'short',hat:'flatcap',top:'#D9A133',topStyle:'cardigan',legs:'#6A4A2E',shoes:'#22242F',mustache:true}];
const CHAR=Object.fromEntries(CHARS.map(c=>[c.id,c]));
const HATS=[
  {id:'beanie',name:'Beanie',desc:'Hand-knitted by someone who should have been shopping.'},
  {id:'cone',name:'Traffic cone',desc:'Found it in the car park. Kept it.'},
  {id:'pineapple',name:'Pineapple',desc:'Technically produce. Do not check it out.'},
  {id:'chef',name:'Chef hat',desc:'Has never cooked anything.'},
  {id:'bucket',name:'Bucket hat',desc:'Holds one emergency snack.'},
  {id:'crown',name:'Paper crown',desc:'Ruler of aisle seven.'},
  {id:'party',name:'Party hat',desc:'Every trip is a celebration.'},
  {id:'flatcap',name:'Flat cap',desc:'Remembers when milk was cheaper.'},
  {id:'none',name:'No hat',desc:'Just the hair.'}];

const ITEMS={
  banana:{name:'Bananas',dept:'produce',map:'n'},
  apple:{name:'Apples',dept:'produce',map:'a'},
  watermelon:{name:'Watermelon',dept:'produce',map:'w',heavy:true,fragile:true},
  broccoli:{name:'Broccoli',dept:'produce',map:'r'},
  bread:{name:'Bread loaf',brand:'Upper Crumb',dept:'bakery',map:'l'},
  baguette:{name:'Baguette',dept:'bakery',map:'g'},
  cake:{name:'Birthday cake',dept:'bakery',map:'k',fragile:true},
  milk:{name:'Milk carton',brand:'Udderly',dept:'dairy',map:'M',fragile:true},
  eggs:{name:'Egg carton',dept:'dairy',map:'E',fragile:true},
  cheese:{name:'Cheese wheel',dept:'dairy',map:'Q'},
  pizza:{name:'Frozen pizza',brand:'Cold Shoulder',dept:'frozen',map:'Z'},
  icecream:{name:'Ice cream',dept:'frozen',map:'I'},
  fish:{name:'Whole fish',brand:'Fishy Business',dept:'meat',map:'F'},
  chips:{name:'Chips',brand:'Potato Crisis',dept:'snacks',map:'H'},
  soda:{name:'Soda',brand:'Fizzasco',dept:'snacks',map:'D'},
  juice:{name:'Orange juice',dept:'snacks',map:'J',fragile:true},
  soup:{name:'Soup can',brand:'Soup, Probably',dept:'pantry',map:'S',dent:true},
  cereal:{name:'Cereal box',brand:"Oh No's",dept:'pantry',map:'C'},
  pasta:{name:'Pasta',brand:'Al Dented',dept:'pantry',map:'P'},
  tp:{name:'Toilet paper',brand:'Roll Model',dept:'pantry',map:'T'},
  detergent:{name:'Detergent',brand:'Stainless Steve',dept:'pantry',map:'V'}};
const ITEM_TYPES=Object.keys(ITEMS);
const MAP2ITEM={};for(const k in ITEMS)MAP2ITEM[ITEMS[k].map]=k;
const LIQUID={milk:'#FFFFFF',juice:'#F7A21E',eggs:'#F7D23A',watermelon:'#E8505B',cake:'#F6B7C9'};

const DEPTS={
  produce:{name:'Produce',floor:'#A8CF8F',floor2:'#9CC683',sign:'#3E8E3E'},
  bakery:{name:'Bakery',floor:'#E9BE8E',floor2:'#E0B281',sign:'#B9752E'},
  dairy:{name:'Dairy',floor:'#AFCFEB',floor2:'#A3C6E5',sign:'#3D7FC4'},
  frozen:{name:'Frozen',floor:'#D3EBF6',floor2:'#C6E3F2',sign:'#4FA3CF'},
  meat:{name:'Meat & Seafood',floor:'#F0B4A8',floor2:'#E9A79A',sign:'#D0584A'},
  snacks:{name:'Snacks & drinks',floor:'#F4DC92',floor2:'#EED384',sign:'#D99A1E'},
  pantry:{name:'Pantry',floor:'#EDE2D1',floor2:'#E5D8C4',sign:'#7E5BB0'},
  checkout:{name:'Checkout',floor:'#EFE6D8',floor2:'#E6DBCA',sign:'#1FA36A'}};

/* Cart Blanche. Legend: # wall, . floor, item letters = stocked fixtures, R register, K checkout line,
   U cart corral, | door frame, X exit, o outside, * planter */
const MAP=[
  '############################################',
  '#lllllggggkkkk..MMMMMEEEEEQQQQQ..FFFFFFFF..#',
  '#..........................................#',
  '#.........................................Z#',
  '#.aa..nn..................................I#',
  '#.aa..nn....SSSSSCCCCC..PPPPPTTTTT........I#',
  '#....................................ZZ...Z#',
  '#....................................ZZ...Z#',
  '#.ww..rr....HHHHHDDDDD..JJJJJVVVVV........I#',
  '#.ww..rr..................................I#',
  '#.........................................Z#',
  '#...........CCCCCPPPPP..SSSSSHHHHH........Z#',
  '#.nn..aa.............................II...I#',
  '#.nn..aa.............................II...I#',
  '#...........TTTTTVVVVV..DDDDDJJJJJ........Z#',
  '#.........................................Z#',
  '#.rr..ww..................................I#',
  '#.rr..ww....PPPPPSSSSS..HHHHHCCCCC........I#',
  '#.........................................Z#',
  '#..........................................#',
  '#..........*.....................*.........#',
  '#..........................................#',
  '#RRRR..RRR..RRR..RRR..RRR..RRR..RRR..RRRRRR#',
  '#KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK#',
  '#UU......................................UU#',
  '#UU......................................UU#',
  '###############|XXXXXXXXXXXX|###############',
  '#oooooooooooooooooooooooooooooooooooooooooo#',
  '#oooooooooooooooooooooooooooooooooooooooooo#',
  '############################################'];
const COLS=MAP[0].length,ROWS=MAP.length;
const GRID=MAP.map(r=>r.split(''));
const tileAt=(x,y)=>x<0||y<0||x>=COLS||y>=ROWS?'#':GRID[y][x];
const WALK_IN=new Set(['.','K','U','X']);
const isFixture=c=>!!MAP2ITEM[c];
// departments for floor colour: nearest fixture within 4 tiles
const DEPT_AT=[];
{
  const fx=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const c=GRID[y][x];if(isFixture(c))fx.push([x,y,ITEMS[MAP2ITEM[c]].dept])}
  for(let y=0;y<ROWS;y++){DEPT_AT[y]=[];for(let x=0;x<COLS;x++){
    let best='pantry',bd=99;for(const [fx_,fy_,d] of fx){const dd=Math.abs(fx_-x)+Math.abs(fy_-y);if(dd<bd){bd=dd;best=d}}
    DEPT_AT[y][x]=y>=MAP.findIndex(r=>r.includes('R'))-1?'checkout':(bd<=3?best:'pantry')}}
}
const STOCK={};for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const t=MAP2ITEM[GRID[y][x]];if(t)(STOCK[t]=STOCK[t]||[]).push([x,y])}
const K_TILES=[],X_TILES=[],U_TILES=[];
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const c=GRID[y][x];if(c==='K')K_TILES.push([x,y]);if(c==='X')X_TILES.push([x,y]);if(c==='U')U_TILES.push([x,y])}
const K_ROW=K_TILES[0][1],X_ROW=X_TILES[0][1];
const SPAWNS=[];for(let i=0;i<8;i++)SPAWNS.push([COLS/2-10.5+i*3,K_ROW+1.6+(i%2)*.9]);
const LANES=[];for(let x=0;x<COLS;x++)if(GRID[K_ROW-1][x]==='.')LANES.push(x);

/* ================= sound ================= */
let ac=null;
function initAudio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume()}catch(e){ac=null}}
function beep(f,d,type,v,slide){
  if(!ac)return;
  try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
    g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}
}
const sfx={
  pick:()=>beep(560,.07,'triangle',.06),drop:()=>beep(300,.08,'triangle',.05),
  bad:()=>beep(150,.18,'sawtooth',.04),throw:()=>beep(320,.18,'sine',.05,900),
  score:()=>{beep(784,.08,'square',.04);setTimeout(()=>beep(1175,.14,'square',.04),70)},
  wrong:()=>beep(200,.25,'square',.04,120),bonk:()=>beep(180,.12,'square',.05,90),
  slip:()=>beep(700,.3,'sine',.05,160),smash:()=>beep(120,.3,'sawtooth',.05,50),
  cart:()=>beep(240,.08,'triangle',.04),tick:()=>beep(1000,.05,'square',.03),
  go:()=>{beep(523,.1,'square',.05);setTimeout(()=>beep(784,.2,'square',.05),110)},
  win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,'square',.05),i*110))}};

/* ================= profile + settings ================= */
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const profile=Object.assign({name:'',char:'pip',hat:'beanie'},store.get('gg-profile',{}));
function saveProfile(){store.set('gg-profile',profile)}
const settings=Object.assign({mode:'teams',rounds:3,length:180,listSize:6},store.get('gg-settings',{}));
function saveSettings(){store.set('gg-settings',settings)}
/* ================= three.js foundation ================= */
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,300);
scene.fog=new THREE.Fog(0xF6E7D2,40,100);
const hemi=new THREE.HemisphereLight(0xffffff,0xE6CFB4,.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:70});sun.shadow.bias=-.0006;
scene.add(sun,sun.target);
const lampLights=[];
for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffc98a,0,14,1.6);scene.add(l);lampLights.push(l)}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const MC={},GC={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o||{})))}
function G(k,f){return GC[k]||(GC[k]=f())}
function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;return m}
function bx(w,h,d,c,x,y,z,o){return mesh(G('b'+w+','+h+','+d,()=>new THREE.BoxGeometry(w,h,d)),M(c,o),x,y,z)}
function sp(r,c,x,y,z,o){return mesh(G('s'+r,()=>new THREE.SphereGeometry(r,20,14)),M(c,o),x,y,z)}
function cyl(rt,rb,h,c,x,y,z,seg,o){seg=seg||20;return mesh(G('c'+rt+','+rb+','+h+','+seg,()=>new THREE.CylinderGeometry(rt,rb,h,seg)),M(c,o),x,y,z)}
function cone(r,h,c,x,y,z,seg,o){return cyl(0,r,h,c,x,y,z,seg||20,o)}
function rbox(w,h,d,c,x,y,z,r,o){
  r=r||.06;
  const g=G('rb'+w+','+h+','+d+','+r,()=>{const hw=w/2,hd=d/2,sh=new THREE.Shape();
    sh.moveTo(-hw+r,-hd);sh.lineTo(hw-r,-hd);sh.quadraticCurveTo(hw,-hd,hw,-hd+r);sh.lineTo(hw,hd-r);sh.quadraticCurveTo(hw,hd,hw-r,hd);
    sh.lineTo(-hw+r,hd);sh.quadraticCurveTo(-hw,hd,-hw,hd-r);sh.lineTo(-hw,-hd+r);sh.quadraticCurveTo(-hw,-hd,-hw+r,-hd);
    const bev=Math.min(.035,h/4),geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,h-bev*2),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:2,curveSegments:4});
    geo.rotateX(-Math.PI/2);geo.translate(0,bev,0);return geo});
  return mesh(g,M(c,o),x,y,z);
}
function canvasTex(w,h,draw,key){return G('tex'+key,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})}
function labelTex(text,bg,fg,sub){return canvasTex(256,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  g.font='900 '+(text.length>9?40:52)+'px Fredoka,Rubik,sans-serif';g.fillText(text,w/2,sub?h*.42:h/2);if(sub){g.font='700 24px Nunito,sans-serif';g.fillText(sub,w/2,h*.78)}},'lbl'+text+bg+fg+sub)}
function spriteLabel(text,bg,fg,scale){
  const mat=G('spl'+text+bg+fg,()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
    g.font='700 60px Fredoka,Rubik,sans-serif';const w=Math.min(500,g.measureText(text).width+60);
    g.fillStyle='rgba(34,36,47,.25)';g.beginPath();g.roundRect(256-w/2,14,w,104,40);g.fill();
    g.fillStyle=bg;g.beginPath();g.roundRect(256-w/2,8,w,104,40);g.fill();
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,62);
    return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false})});
  const s=new THREE.Sprite(mat);s.scale.set(2.2*(scale||1),.55*(scale||1),1);return s;
}

/* lighting presets: noon, golden hour, night */
const LIGHTS={
  noon:{bg:0xF6E7D2,fog:0xF6E7D2,sky:0xffffff,ground:0xE6CFB4,hemi:.78,sun:0xffffff,sunI:.55,sunPos:[-6,18,8],lamp:0},
  golden:{bg:0xF2B987,fog:0xF2B987,sky:0xFFD9A8,ground:0xC98A5A,hemi:.68,sun:0xFFB36B,sunI:.8,sunPos:[-14,9,10],lamp:.5},
  night:{bg:0x1E1A3A,fog:0x1E1A3A,sky:0x8E80D8,ground:0x2A2140,hemi:.5,sun:0x9FB2FF,sunI:.28,sunPos:[8,16,-6],lamp:1.6}};
let lightMode='noon';
function setLighting(name){
  const L=LIGHTS[name]||LIGHTS.noon;lightMode=name;
  scene.background=new THREE.Color(L.bg);scene.fog.color.set(L.fog);
  hemi.color.set(L.sky);hemi.groundColor.set(L.ground);hemi.intensity=L.hemi;sun.color.set(L.sun);sun.intensity=L.sunI;
  lampLights.forEach(l=>l.intensity=L.lamp);
  if(storeRefs.bulbs)storeRefs.bulbs.forEach(b=>b.material.emissiveIntensity=name==='night'?1.4:.5);
}
function aimSun(x,z){const L=LIGHTS[lightMode];sun.position.set(x+L.sunPos[0],L.sunPos[1],z+L.sunPos[2]);sun.target.position.set(x,0,z)}

/* particles */
const parts=[],partPool=[];
function emit(x,y,z,n,col,o){
  o=o||{};if(net.mode==='host')evq.push(['e',x,y,z,n,col,o]);
  for(let i=0;i<n;i++){
    let m=partPool.pop();
    if(!m){m=new THREE.Mesh(G('pt',()=>new THREE.SphereGeometry(.07,6,4)),new THREE.MeshBasicMaterial({color:'#fff'}));scene.add(m)}
    m.geometry=o.box?G('ptb',()=>new THREE.BoxGeometry(.12,.03,.07)):o.star?G('pts',()=>new THREE.OctahedronGeometry(.08)):G('pt',()=>new THREE.SphereGeometry(.07,6,4));
    m.material.color.set(Array.isArray(col)?col[Math.floor(Math.random()*col.length)]:col);m.visible=true;
    const a=Math.random()*TAU,s=(o.spd||2)*(.4+Math.random()*.6);
    m.position.set(x,y,z);m.rotation.set(Math.random()*6,Math.random()*6,0);
    parts.push({m,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:(o.up||1)*(.5+Math.random()*.7),life:o.life||.6,max:o.life||.6,size:o.size||1,grav:o.grav??6,spin:o.box||o.star?8:0});
  }
}
function updParts(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;
    if(p.life<=0){p.m.visible=false;partPool.push(p.m);parts.splice(i,1);continue}
    p.vy-=p.grav*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
    if(p.spin){p.m.rotation.x+=p.spin*dt;p.m.rotation.y+=p.spin*dt*.7;p.vx*=.98;p.vz*=.98;if(p.vy<-1.4)p.vy=-1.4}
    p.m.scale.setScalar(p.size*Math.min(1,p.life/p.max*1.6))}
}
const CONF=['#F2583E','#F7B733','#1E8C8A','#4FA8E8','#F08BAA','#FFF0D6','#7E4CC2'];
const storeRefs={};
/* ================= models: shoppers, hats, groceries, carts ================= */
function capsule(r,len,c,o){const g=new THREE.Group();const m=M(c,o);
  g.add(mesh(G('cc'+r+','+len,()=>new THREE.CylinderGeometry(r,r,len,16)),m,0,0,0));
  g.add(mesh(G('s'+r,()=>new THREE.SphereGeometry(r,20,14)),m,0,len/2,0));g.add(mesh(G('s'+r,()=>new THREE.SphereGeometry(r,20,14)),m,0,-len/2,0));return g}
const stripeTex=(a,b,n,key)=>canvasTex(64,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(0,i*h/n,w,h/n)}},key);
const pineTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#F3B62A';g.fillRect(0,0,w,h);g.strokeStyle='#C98512';g.lineWidth=5;
  for(let i=-128;i<256;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke();g.beginPath();g.moveTo(i+128,0);g.lineTo(i,128);g.stroke()}},'pine');
const knitTex=canvasTex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){g.beginPath();g.ellipse(x+4,y+4,2.2,3.6,0,0,TAU);g.fill()}},'knit');
knitTex.wrapS=knitTex.wrapT=THREE.RepeatWrapping;knitTex.repeat.set(4,4);
function knit(c){return G('knitm'+c,()=>new THREE.MeshStandardMaterial({color:c,roughness:.95,map:knitTex}))}

function buildHat(id,c){
  const g=new THREE.Group();
  if(id==='beanie'){
    const col=c.hatColor||c.top;
    g.add(mesh(G('beanieDome',()=>new THREE.SphereGeometry(.39,28,16,0,TAU,0,Math.PI*.55)),knit(col),0,.02,0));
    const cuff=mesh(G('cuff',()=>new THREE.TorusGeometry(.355,.075,10,28)),knit(col),0,.08,0);cuff.rotation.x=Math.PI/2;g.add(cuff);
    g.add(mesh(G('s.11',()=>new THREE.SphereGeometry(.11,16,12)),knit(col),0,.45,0));
  }else if(id==='cone'){
    g.add(rbox(.62,.05,.62,'#F2702A',0,.12,0,.08));
    g.add(cone(.27,.6,'#F2702A',0,.44,0,24));
    for(const [y,r] of[[.33,.215],[.52,.13]]){const b=cyl(r,r+.025,.08,'#FFFFFF',0,y,0,24);g.add(b)}
    g.rotation.z=-.12;
  }else if(id==='pineapple'){
    const p=mesh(G('pineB',()=>new THREE.SphereGeometry(.34,24,16)),G('pineM',()=>new THREE.MeshStandardMaterial({map:pineTex,roughness:.8})),0,.16,0);p.scale.set(1.05,.75,1.05);g.add(p);
    for(let i=0;i<7;i++){const l=cone(.06,.32,'#3E9E3E',Math.cos(i*.9)*.07,.52,Math.sin(i*.9)*.07,8);l.rotation.set(Math.sin(i*.9)*.5,0,-Math.cos(i*.9)*.5);g.add(l)}
  }else if(id==='chef'){
    g.add(cyl(.31,.31,.2,'#FFFFFF',0,.12,0,24));
    for(const [x,z] of[[0,0],[.16,.1],[-.16,.1],[.12,-.14],[-.12,-.14]])g.add(sp(.2,'#FFFFFF',x,.34,z));
    g.add(sp(.22,'#FFFFFF',0,.42,0));
  }else if(id==='bucket'){
    const col=c.hatColor||'#7E4CC2';
    g.add(mesh(G('bucketTop',()=>new THREE.SphereGeometry(.37,24,12,0,TAU,0,Math.PI/2)),M(col),0,.05,0));
    g.add(cyl(.56,.6,.05,col,0,.06,0,28));
  }else if(id==='crown'){
    g.add(cyl(.3,.3,.14,'#E8B32A',0,.12,0,24,{metalness:.3,roughness:.5}));
    for(let i=0;i<6;i++){const a=i/6*TAU;g.add(cone(.07,.17,'#E8B32A',Math.cos(a)*.27,.27,Math.sin(a)*.27,8,{metalness:.3,roughness:.5}))}
  }else if(id==='party'){
    const pm=G('partyM',()=>new THREE.MeshStandardMaterial({map:stripeTex('#F08BAA','#FFFFFF',6,'partyS'),roughness:.8}));
    g.add(mesh(G('partyC',()=>new THREE.ConeGeometry(.2,.52,24)),pm,.05,.34,0));
    g.add(sp(.075,'#F2583E',.05,.62,0));g.rotation.z=-.2;
  }else if(id==='flatcap'){
    const t=mesh(G('capTop',()=>new THREE.SphereGeometry(.39,24,12,0,TAU,0,Math.PI/2)),M('#2E3D6B'),0,.03,0);t.scale.set(1,.55,1.05);g.add(t);
    const br=rbox(.42,.04,.2,'#2E3D6B',0,.08,.33,.08);g.add(br);
  }
  return g;
}

function buildShopper(c,hatId,ringColor){
  const outer=new THREE.Group(),body=new THREE.Group();outer.add(body);
  const top=c.topStyle==='sweater'||c.topStyle==='cardigan'?knit(c.top):M(c.top);
  // legs
  const mkLeg=s=>{const g=new THREE.Group();g.position.set(s*.12,.44,0);const l=capsule(.105,.22,c.legs);l.position.y=-.16;g.add(l);
    const sh=rbox(.2,.12,.3,c.shoes,0,-.44,.04,.06);g.add(sh);g.add(bx(.21,.03,.31,'#FFFFFF',0,-.43,.04));body.add(g);return g};
  const lL=mkLeg(-1),lR=mkLeg(1);
  // torso
  const t=mesh(G('torso',()=>new THREE.SphereGeometry(.3,24,18)),top,0,.68,0);t.scale.set(1.02,1.0,.82);body.add(t);
  if(c.topStyle==='overalls'){const o=mesh(G('torso',()=>new THREE.SphereGeometry(.3,24,18)),M(c.over),0,.63,.015);o.scale.set(1.04,.86,.84);body.add(o);
    for(const s of[-1,1])body.add(bx(.06,.3,.03,c.over,s*.13,.84,.22))}
  if(c.topStyle==='sweater'||c.topStyle==='cardigan'){const n=mesh(G('neck',()=>new THREE.TorusGeometry(.16,.07,10,20)),top,0,.93,0);n.rotation.x=Math.PI/2;body.add(n)}
  if(c.topStyle==='hoodie'){const hd=mesh(G('hood',()=>new THREE.TorusGeometry(.2,.08,10,20)),M(c.top),0,.92,-.06);hd.rotation.x=Math.PI/2.4;body.add(hd);
    body.add(cyl(.012,.012,.16,'#FFFFFF',-.06,.82,.25,6));body.add(cyl(.012,.012,.16,'#FFFFFF',.06,.82,.25,6))}
  if(c.topStyle==='shirt'){for(let i=0;i<7;i++){const f=sp(.04,'#FFFFFF',Math.cos(i*1.7)*.2,.6+Math.sin(i*2.3)*.15,.24);f.scale.set(1,1,.3);body.add(f)}}
  if(c.topStyle==='cardigan')body.add(bx(.04,.36,.02,'#EFE6D2',0,.66,.25));
  // arms
  const band=new THREE.MeshStandardMaterial({color:ringColor||'#F0A21E',roughness:.7});
  const mkArm=s=>{const g=new THREE.Group();g.position.set(s*.31,.84,0);const a=capsule(.085,.18,c.topStyle==='overalls'?c.top:c.top,c.topStyle==='sweater'||c.topStyle==='cardigan'?{}:undefined);
    a.children.forEach(m=>m.material=top);a.position.y=-.13;g.add(a);g.add(sp(.08,c.skin,0,-.3,0));
    if(s<0){const b=mesh(G('band',()=>new THREE.CylinderGeometry(.093,.093,.07,16)),band,0,-.06,0);g.add(b)}
    body.add(g);return g};
  const aL=mkArm(-1),aR=mkArm(1);
  // head
  const head=new THREE.Group();head.position.y=1.2;body.add(head);
  const hm=mesh(G('head',()=>new THREE.SphereGeometry(.37,30,22)),M(c.skin,{roughness:.7}),0,0,0);hm.scale.set(1.06,.98,1);head.add(hm);
  for(const s of[-1,1])head.add(sp(.075,c.skin,s*.38,-.02,0));
  // hair
  const hairM=M(c.hair,{roughness:.9});
  const back=mesh(G('hairBack',()=>new THREE.SphereGeometry(.385,28,18,0,TAU,0,Math.PI*.62)),hairM,0,.02,-.03);back.rotation.x=-.35;head.add(back);
  if(c.hairStyle==='long'){const l=mesh(G('s.3',()=>new THREE.SphereGeometry(.3,20,14)),hairM,0,-.32,-.14);l.scale.set(1.35,1.15,.8);head.add(l)}
  if(c.hairStyle==='bob'){for(const s of[-1,1]){const b=sp(.16,c.hair,s*.3,-.12,-.02);b.scale.set(.8,1.2,1);head.add(b)}}
  if(c.hairStyle==='curly'){for(let i=0;i<14;i++){const a=i/14*TAU;head.add(sp(.12,c.hair,Math.cos(a)*.36,.12+Math.sin(i*1.3)*.08,Math.sin(a)*.3-.05))}}
  // face
  const eyeM=M('#1C1412',{roughness:.3});
  for(const s of[-1,1]){
    const e=mesh(G('eye',()=>new THREE.SphereGeometry(.058,16,12)),eyeM,s*.13,.02,.325);e.scale.set(.85,1.2,.5);head.add(e);
    head.add(sp(.018,'#FFFFFF',s*.13+.02,.055,.352,{roughness:.2}));
    const br=bx(.1,.022,.02,c.mustache?'#B9B4AE':c.hair,s*.13,.13,.335);br.rotation.z=s*-.12;head.add(br);
    const bl=sp(.05,'#F29A8A',s*.21,-.07,.3);bl.scale.set(1,.6,.3);bl.castShadow=false;head.add(bl);
  }
  head.add(sp(.04,c.skin,0,-.04,.36));
  const mouth=mesh(G('mouth',()=>new THREE.TorusGeometry(.055,.014,6,12,Math.PI)),M('#5A2A22'),0,-.12,.33);mouth.rotation.z=Math.PI;head.add(mouth);
  if(c.glasses)for(const s of[-1,1]){const gl=mesh(G('glass',()=>new THREE.TorusGeometry(.085,.013,8,20)),M('#3A2418'),s*.13,.02,.35);head.add(gl)}
  if(c.mustache)for(const s of[-1,1]){const m=sp(.08,'#C9C4BE',s*.065,-.09,.34);m.scale.set(1.2,.55,.6);m.rotation.z=s*.3;head.add(m)}
  // hat
  const hat=buildHat(hatId||c.hat,c);hat.position.y=.18;if(hatId!=='none'&&(hatId||c.hat)!=='none')head.add(hat);
  // team ring
  const ring=new THREE.Mesh(G('ring',()=>new THREE.RingGeometry(.4,.52,36)),new THREE.MeshBasicMaterial({color:ringColor||'#F0A21E',transparent:true,opacity:.9,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.025;outer.add(ring);
  outer.userData={body,head,aL,aR,lL,lR,ring,band,char:c.id,hat:hatId};
  outer.traverse(o=>{if(o.isMesh&&o!==ring){o.castShadow=true}});
  return outer;
}

/* groceries */
const melonTex=canvasTex(128,64,(g,w,h)=>{g.fillStyle='#4FB35A';g.fillRect(0,0,w,h);g.fillStyle='#1F6E32';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*16+2,0);g.bezierCurveTo(i*16+10,20,i*16-2,44,i*16+6,64);g.lineTo(i*16+12,64);g.bezierCurveTo(i*16+4,44,i*16+16,20,i*16+8,0);g.fill()}},'melon');
const BRAND={
  milk:['Udderly','#FFFFFF','#2B6CC4'],cereal:["Oh No's",'#F7C52B','#C8322F'],soup:['Soup, Probably','#C8322F','#FFFFFF'],
  chips:['Potato Crisis','#1EA7A0','#FFF0D6'],soda:['Fizzasco','#F2583E','#FFFFFF'],pasta:['Al Dented','#2F6EC4','#FFF0D6'],
  tp:['Roll Model','#7EC8E8','#22242F'],detergent:['Stainless Steve','#F7C52B','#2B4C8C'],pizza:['Cold Shoulder','#4FA8E8','#FFFFFF'],
  bread:['Upper Crumb','#E9C48A','#6B3E1E'],fish:['Fishy Business','#2B4C8C','#FFFFFF']};
function brandMat(t){const b=BRAND[t];return G('bm'+t,()=>new THREE.MeshStandardMaterial({map:labelTex(b[0],b[1],b[2]),roughness:.7}))}
function labelPlane(t,w,h,x,y,z,ry){const m=new THREE.Mesh(G('pl'+w+','+h,()=>new THREE.PlaneGeometry(w,h)),brandMat(t));m.position.set(x,y,z);m.rotation.y=ry||0;return m}

function buildItem(t,dmg){
  const g=new THREE.Group();dmg=dmg||0;
  if(t==='banana'){for(let i=0;i<3;i++){const b=mesh(G('banana',()=>new THREE.TorusGeometry(.14,.045,8,18,Math.PI*.85)),M(dmg?'#C9A23A':'#FFD23F'),0,.18,(i-1)*.06);b.rotation.set(Math.PI/2,0,Math.PI*1.07+i*.08);g.add(b)}
    g.add(cyl(.022,.022,.07,'#5A3A1E',-.14,.11,0,6))}
  else if(t==='apple'){g.add(sp(.15,dmg?'#A82A26':'#E0302A',0,.15,0));g.add(cyl(.012,.012,.08,'#6B4220',0,.31,0,6));const l=sp(.05,'#4CBB4C',.05,.3,0);l.scale.set(1.4,.4,.8);g.add(l)}
  else if(t==='watermelon'){const w=mesh(G('wm',()=>new THREE.SphereGeometry(.24,22,16)),G('wmM',()=>new THREE.MeshStandardMaterial({map:melonTex,roughness:.5})),0,.21,0);w.scale.set(1.25,.88,.95);g.add(w);
    if(dmg){const c=sp(.1,'#E8505B',.2,.3,.05);c.scale.set(1,.3,1);g.add(c)}}
  else if(t==='broccoli'){g.add(cyl(.05,.07,.2,'#8CC46A',0,.1,0,10));for(const [x,y,z] of[[0,.27,0],[.09,.23,.05],[-.09,.23,.04],[.03,.23,-.09],[-.05,.3,-.04]])g.add(sp(.09,'#2F8A3A',x,y,z))}
  else if(t==='bread'){const b=rbox(.34,.18,.2,'#D6974A',0,0,0,.08);g.add(b);g.add(labelPlane('bread',.2,.1,0,.1,.102));for(const x of[-.08,0,.08])g.add(bx(.03,.02,.16,'#F2C27A',x,.185,0))}
  else if(t==='baguette'){const b=capsule(.055,.46,'#D99A4E');b.rotation.z=Math.PI/2;b.position.y=.07;g.add(b);for(const x of[-.15,-.05,.05,.15]){const s=bx(.05,.02,.06,'#F3C989',x,.125,0);s.rotation.y=.5;g.add(s)}}
  else if(t==='cake'){const sq=dmg?.75:1;const c1=cyl(.17,.18,.14*sq,'#F6EEE2',0,.07*sq,0,24);g.add(c1);g.add(cyl(.175,.175,.04,'#F08BAA',0,.15*sq,0,24));
    if(!dmg){g.add(cyl(.012,.012,.1,'#4FA8E8',0,.22,0,6));g.add(sp(.02,'#F7B733',0,.28,0))}else g.rotation.z=.25;
    for(let i=0;i<8;i++)g.add(sp(.018,CONF[i%7],Math.cos(i)*.13,.17*sq,Math.sin(i)*.13))}
  else if(t==='milk'){const s=dmg?.85:1;g.add(rbox(.18,.26*s,.18,'#FFFFFF',0,0,0,.02));g.add(labelPlane('milk',.16,.12,0,.13*s,.092));
    const r=cone(.128,.09,'#EEF3F8',0,.3*s,0,4);r.rotation.y=Math.PI/4;g.add(r);for(const [x,y] of[[-.07,.06],[.06,.2]]){const d=sp(.025,'#22242F',x,y*s,-.092);d.scale.z=.2;g.add(d)}if(dmg)g.rotation.z=.18}
  else if(t==='eggs'){g.add(rbox(.32,.08,.18,'#C9B99A',0,0,0,.03));for(let i=0;i<6;i++){const e=sp(.045,dmg&&i%2?'#F7D23A':'#FFF3DC',(i%3-1)*.095,.1,(i<3?-1:1)*.045);e.scale.set(1,dmg&&i%2?.5:1.25,1);g.add(e)}}
  else if(t==='cheese'){const w=cyl(.2,.2,.14,'#F7C52B',0,.07,0,24);g.add(w);g.add(cyl(.205,.205,.02,'#E0A21E',0,.14,0,24));const cut=bx(.12,.145,.12,'#FFE27A',.12,.075,.12);cut.rotation.y=.8;g.add(cut)}
  else if(t==='pizza'){g.add(rbox(.32,.05,.32,'#4FA8E8',0,0,0,.02));const top=new THREE.Mesh(G('pl.26,.26',()=>new THREE.PlaneGeometry(.26,.26)),brandMat('pizza'));top.rotation.x=-Math.PI/2;top.position.y=.052;g.add(top)}
  else if(t==='icecream'){g.add(cyl(.12,.1,.2,'#FFF0D6',0,.1,0,20));g.add(cyl(.125,.125,.04,'#1E8C8A',0,.21,0,20));g.add(sp(.05,'#F08BAA',0,.24,0))}
  else if(t==='fish'){const b=sp(.12,'#5B8FC9',0,.12,0);b.scale.set(2,1,.8);g.add(b);const tl=cone(.09,.16,'#4A78B0',-.3,.12,0,4);tl.rotation.z=Math.PI/2;g.add(tl);
    g.add(sp(.025,'#FFFFFF',.17,.15,.08));g.add(sp(.013,'#22242F',.175,.15,.095))}
  else if(t==='chips'){const c=sp(.14,'#1EA7A0',0,.17,0);c.scale.set(1,1.3,.45);g.add(c);g.add(labelPlane('chips',.18,.09,0,.17,.068));const p=sp(.045,'#F7C52B',0,.23,.06);p.scale.z=.4;g.add(p)}
  else if(t==='soda'){g.add(cyl(.07,.07,.2,'#F2583E',0,.1,0,16));g.add(cyl(.035,.06,.08,'#F2583E',0,.24,0,16));g.add(cyl(.03,.03,.03,'#FFFFFF',0,.295,0,12));
    g.add(cyl(.072,.072,.08,'#FFFFFF',0,.11,0,16))}
  else if(t==='juice'){g.add(cyl(.075,.075,.22,'#F7A21E',0,.11,0,16,{roughness:.35}));g.add(cyl(.03,.06,.06,'#F7A21E',0,.25,0,16,{roughness:.35}));g.add(cyl(.032,.032,.03,'#3E9E3E',0,.29,0,12));g.add(cyl(.077,.077,.07,'#FFF0D6',0,.1,0,16))}
  else if(t==='soup'){const s=dmg?.7:1;const c=cyl(.075,.075,.16*s,'#C8322F',0,.08*s,0,18,{metalness:.2,roughness:.5});if(dmg)c.rotation.z=.2;g.add(c);
    g.add(cyl(.077,.077,.07*s,'#FFFFFF',0,.08*s,0,18));g.add(cyl(.072,.072,.012,'#C9CED6',0,.163*s,0,18,{metalness:.6}))}
  else if(t==='cereal'){g.add(bx(.2,.3,.07,'#F7C52B',0,.15,0));g.add(labelPlane('cereal',.18,.12,0,.2,.036));g.add(bx(.2,.05,.072,'#C8322F',0,.04,0))}
  else if(t==='pasta'){g.add(rbox(.2,.24,.08,'#2F6EC4',0,0,0,.02));g.add(labelPlane('pasta',.18,.1,0,.15,.042))}
  else if(t==='tp'){for(let i=0;i<4;i++)g.add(cyl(.07,.07,.13,'#FFFFFF',(i%2-.5)*.145,.065+Math.floor(i/2)*.135,0,16));g.add(labelPlane('tp',.2,.08,0,.13,.072))}
  else if(t==='detergent'){g.add(rbox(.18,.26,.12,'#F7C52B',0,0,0,.04));g.add(labelPlane('detergent',.15,.12,0,.12,.062));const h=mesh(G('dh',()=>new THREE.TorusGeometry(.05,.016,8,14)),M('#F7C52B'),.05,.27,0);g.add(h);g.add(cyl(.03,.03,.04,'#2B4C8C',-.05,.28,0,12))}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return g;
}

/* shopping cart */
const wireTex=canvasTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#C9CED6';g.lineWidth=5;for(let i=0;i<=64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke()}},'wire');
wireTex.wrapS=wireTex.wrapT=THREE.RepeatWrapping;wireTex.repeat.set(3,2);
function buildCart(){
  const g=new THREE.Group(),wm=G('wireM',()=>new THREE.MeshStandardMaterial({map:wireTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide,metalness:.5,roughness:.35}));
  const W=.56,L=.78,H=.38,Y=.4;
  const side=(w,h,x,y,z,ry)=>{const p=new THREE.Mesh(G('wp'+w+','+h,()=>new THREE.PlaneGeometry(w,h)),wm);p.position.set(x,y,z);p.rotation.y=ry;g.add(p)};
  side(L,H,-W/2,Y+H/2,0,Math.PI/2);side(L,H,W/2,Y+H/2,0,Math.PI/2);side(W,H,0,Y+H/2,L/2,0);side(W,H,0,Y+H/2,-L/2,0);
  const bot=new THREE.Mesh(G('wp'+W+','+L,()=>new THREE.PlaneGeometry(W,L)),wm);bot.rotation.x=Math.PI/2;bot.position.y=Y;g.add(bot);
  const rim=M('#C9CED6',{metalness:.6,roughness:.3});
  for(const [x,z,len,rot] of[[-W/2,0,L,0],[W/2,0,L,0],[0,L/2,W,1],[0,-L/2,W,1]]){const r=mesh(G('rim'+len,()=>new THREE.CylinderGeometry(.018,.018,len,6)),rim,x,Y+H,z);r.rotation.set(Math.PI/2,0,rot?Math.PI/2:0);g.add(r)}
  const hd=cyl(.03,.03,W+.04,'#E0443A',0,Y+H+.12,-L/2-.12,10);hd.rotation.z=Math.PI/2;g.add(hd);
  for(const s of[-1,1]){const p=mesh(G('post',()=>new THREE.CylinderGeometry(.015,.015,.2,6)),rim,s*W/2,Y+H+.05,-L/2-.07);p.rotation.x=-.6;g.add(p)}
  for(const s of[-1,1]){const l=mesh(G('leg',()=>new THREE.CylinderGeometry(.015,.015,.4,6)),rim,s*W/2,.2,0);g.add(l)}
  for(const [x,z] of[[-1,-1],[1,-1],[-1,1],[1,1]]){const w=cyl(.05,.05,.04,'#22242F',x*W/2*.9,.05,z*L/2*.85,12);w.rotation.z=Math.PI/2;g.add(w)}
  const items=new THREE.Group();items.position.y=Y;g.add(items);
  g.userData={items};
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return g;
}

/* icon + portrait renderer (offscreen) */
const iconR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});iconR.setSize(128,128);iconR.setPixelRatio(1);
const iconScene=new THREE.Scene();iconScene.add(new THREE.HemisphereLight(0xffffff,0xd9c4a8,1.05));
const iconSun=new THREE.DirectionalLight(0xffffff,.6);iconSun.position.set(2,4,3);iconScene.add(iconSun);
const iconCam=new THREE.PerspectiveCamera(30,1,.01,20);
const iconCache={};
function iconURL(t,dmg){
  const k=t+(dmg||0);if(iconCache[k])return iconCache[k];
  const m=buildItem(t,dmg);iconScene.add(m);
  const box=new THREE.Box3().setFromObject(m),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3()).length();
  iconCam.position.set(c.x+s*.9,c.y+s*.75,c.z+s*1.5);iconCam.lookAt(c);iconR.render(iconScene,iconCam);
  iconScene.remove(m);return iconCache[k]=iconR.domElement.toDataURL();
}
function portraitURL(charId,hatId){
  const k='p'+charId+hatId;if(iconCache[k])return iconCache[k];
  const s=buildShopper(CHAR[charId],hatId,'#000');s.userData.ring.visible=false;iconScene.add(s);
  iconCam.position.set(0,1.45,2.45);iconCam.lookAt(0,1.38,0);iconR.render(iconScene,iconCam);
  iconScene.remove(s);return iconCache[k]=iconR.domElement.toDataURL();
}
/* ================= store, plaza, fitting room ================= */
const PRODUCT_LOOK={soup:['cyl','#C8322F'],cereal:['box','#F7C52B'],pasta:['box','#2F6EC4'],tp:['cyl','#FFFFFF'],detergent:['box','#F7C52B'],
  chips:['box','#1EA7A0'],soda:['cyl','#F2583E'],juice:['cyl','#F7A21E'],milk:['box','#FFFFFF'],eggs:['flat','#C9B99A'],cheese:['cyl','#F7C52B'],
  pizza:['flat','#4FA8E8'],icecream:['cyl','#FFF0D6']};
const PLAZA_Z=ROWS+4,STUDIO=[60,0,60];
function buildStore(){
  const root=new THREE.Group();scene.add(root);
  const m4=new THREE.Matrix4(),col=new THREE.Color(),q=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1);
  // floor
  const cells=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(GRID[y][x]!=='#')cells.push([x,y]);
  const fl=new THREE.InstancedMesh(G('floorT',()=>new THREE.BoxGeometry(1,.2,1)),new THREE.MeshStandardMaterial({roughness:.6}),cells.length);
  cells.forEach(([x,y],i)=>{m4.makeTranslation(x+.5,-.1,y+.5);fl.setMatrixAt(i,m4);const c=GRID[y][x];
    let cc;if(c==='o')cc=(x+y)%2?'#8E8A94':'#86828C';else if(c==='X')cc=(x+y)%2?'#22242F':'#FFF6E6';else{const d=DEPTS[DEPT_AT[y][x]];cc=(x+y)%2?d.floor:d.floor2}
    col.set(cc);fl.setColorAt(i,col)});
  fl.receiveShadow=true;root.add(fl);
  // walls
  const wallCells=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(GRID[y][x]==='#')wallCells.push([x,y]);
  const wl=new THREE.InstancedMesh(G('wallT',()=>new THREE.BoxGeometry(1,1,1)),new THREE.MeshStandardMaterial({roughness:.9}),wallCells.length);
  wallCells.forEach(([x,y],i)=>{const outside=y>=X_ROW,h=outside?.6:2.3;m4.compose(new THREE.Vector3(x+.5,h/2,y+.5),q,new THREE.Vector3(1,h,1));wl.setMatrixAt(i,m4);
    col.set(y===X_ROW?'#E0443A':outside?'#B9B2A8':(x+y)%2?'#F4E6CF':'#EFDFC5');wl.setColorAt(i,col)});
  wl.castShadow=true;wl.receiveShadow=true;root.add(wl);
  // trim along interior walls
  root.add(bx(COLS-2,.12,.06,'#E0443A',COLS/2,.35,1.03));
  // fixtures
  const prods={box:[],cyl:[],flat:[]};
  const addProd=(t,x,y,z,s)=>{const L=PRODUCT_LOOK[t];if(L)prods[L[0]].push([x,y,z,L[1],s||1])};
  const realItem=(t,x,y,z,ry,s)=>{const m=buildItem(t);m.position.set(x,y,z);m.rotation.y=ry||0;if(s)m.scale.setScalar(s);root.add(m)};
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
    const c=GRID[y][x],t=MAP2ITEM[c],X=x+.5,Z=y+.5;
    if(t){const d=ITEMS[t].dept;
      if(d==='produce'){root.add(rbox(.92,.5,.92,'#B27A45',X,0,Z,.04));root.add(bx(.94,.06,.94,'#8A5A30',X,.5,Z));
        for(let i=0;i<5;i++)realItem(t,X+((i%3)-1)*.27,.52+(i>2?.12:0),Z+(i>2?.1:-.15)+(i%2)*.1,i,.9)}
      else if(d==='bakery'){root.add(rbox(.94,.72,.8,'#C98A52',X,0,Z,.05));root.add(rbox(.9,.05,.4,'#A86B3A',X,1.15,Z-.12,.02));root.add(bx(.06,.5,.06,'#A86B3A',X-.4,.95,Z-.12));
        for(let i=0;i<3;i++)realItem(t,X+(i-1)*.28,.74,Z+.05,0,t==='cake'?.85:.9);realItem(t,X,1.2,Z-.12,0,.8)}
      else if(d==='dairy'){root.add(rbox(.96,1.9,.82,'#F6F2EA',X,0,Z,.05));root.add(bx(.86,1.6,.02,'#BFE3F7',X,1.05,Z+.38,{transparent:true,opacity:.35,roughness:.05}));
        for(const hy of[.4,.85,1.3]){root.add(bx(.86,.03,.7,'#DCE6EE',X,hy,Z));for(let i=0;i<3;i++)addProd(t,X-.28+i*.28,hy+.02,Z+.12)}
        const strip=bx(.9,.06,.06,'#FFF6D8',X,1.84,Z+.39,{emissive:'#FFF6D8',emissiveIntensity:.6});root.add(strip)}
      else if(d==='frozen'){root.add(rbox(.94,.78,.94,'#F6F8FA',X,0,Z,.06));root.add(bx(.96,.08,.96,'#4FA8E8',X,.62,Z));
        root.add(bx(.82,.02,.82,'#D8F2FF',X,.8,Z,{transparent:true,opacity:.4,roughness:.05}));for(let i=0;i<4;i++)realItem(t,X+(i%2-.5)*.4,.5,Z+(Math.floor(i/2)-.5)*.4,i,.8)}
      else if(d==='meat'){root.add(rbox(.96,.9,.9,'#F2EEE8',X,0,Z,.05));root.add(bx(.98,.08,.92,'#D0584A',X,.5,Z));root.add(bx(.9,.04,.8,'#EAF6FB',X,.92,Z));
        const gl=bx(.94,.4,.04,'#DFF2FB',X,1.12,Z+.3,{transparent:true,opacity:.35,roughness:.05});gl.rotation.x=-.35;root.add(gl);realItem(t,X-.12,.94,Z,0.3,.9);realItem(t,X+.18,.94,Z+.1,-.3,.8)}
      else{// gondola shelf, two-sided
        root.add(rbox(.98,.14,.98,'#7E5BB0',X,0,Z,.04));root.add(bx(.98,1.3,.1,'#F4EEE6',X,.78,Z));root.add(rbox(1,.07,1,'#FFFFFF',X,1.42,Z,.03));
        for(const hy of[.16,.56,.96]){root.add(bx(1,.035,.96,'#F7F1E8',X,hy,Z));for(const sd of[-1,1])for(let i=0;i<3;i++)addProd(t,X-.32+i*.32,hy+.02,Z+sd*.27)}}
      continue}
    if(c==='R'){root.add(rbox(.98,.85,.98,'#1E8C8A',X,0,Z,.06));const belt=bx(.9,.02,.7,'#3B2348',X,.86,Z);root.add(belt);
      if(GRID[y][x+1]==='.'||GRID[y][x-1]==='.'){const s=GRID[y][x+1]==='.'?1:-1;root.add(bx(.24,.36,.08,'#22242F',X+s*.3,1.05,Z+.2));root.add(bx(.2,.26,.01,'#7CF0B0',X+s*.3,1.06,Z+.245,{emissive:'#7CF0B0',emissiveIntensity:.4}))}}
    if(c==='|'){const o=rbox(.9,2.4,.9,'#E0443A',X,0,Z,.08);root.add(o);(storeRefs.pillars=storeRefs.pillars||[]).push(o)}
    if(c==='*'){root.add(cyl(.32,.26,.5,'#D96C3E',X,.25,Z,16));for(let i=0;i<5;i++)root.add(sp(.22,'#3E8E3E',X+Math.cos(i*1.3)*.14,.7+i*.06,Z+Math.sin(i*1.3)*.14))}
    if(c==='U'&&GRID[y][x-1]!=='U'&&GRID[y-1][x]!=='U'){root.add(bx(.04,.5,1.9,'#C9CED6',x-.02+(x>COLS/2?0:2.02),.25,y+1,{metalness:.5,roughness:.3}))}
  }
  const addInst=(list,geo,scaleY)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.6}),list.length);
    list.forEach(([px,py,pz,cc,s],i)=>{const h=scaleY*(s||1);m4.compose(new THREE.Vector3(px,py+h/2,pz),q,new THREE.Vector3(1,h,1));im.setMatrixAt(i,m4);col.set(cc);im.setColorAt(i,col)});
    im.castShadow=true;im.receiveShadow=true;root.add(im)};
  addInst(prods.box,G('pbox',()=>new THREE.BoxGeometry(.22,1,.18)),.3);addInst(prods.cyl,G('pcyl',()=>new THREE.CylinderGeometry(.08,.08,1,12)),.22);addInst(prods.flat,G('pflat',()=>new THREE.BoxGeometry(.25,1,.25)),.08);
  // checkout line + chevrons
  const lineTex=canvasTex(128,32,(g,w,h)=>{g.fillStyle='#2FD07A';g.fillRect(0,0,w,h);g.fillStyle='#FFFFFF';for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x+8,6);g.lineTo(x+18,16);g.lineTo(x+8,26);g.lineTo(x+14,26);g.lineTo(x+24,16);g.lineTo(x+14,6);g.fill()}},'kline');
  lineTex.wrapS=THREE.RepeatWrapping;lineTex.repeat.set(COLS-2,1);
  const kl=new THREE.Mesh(new THREE.PlaneGeometry(COLS-2,.45),new THREE.MeshStandardMaterial({map:lineTex,emissive:'#1FA36A',emissiveIntensity:.35,roughness:.4}));
  kl.rotation.set(-Math.PI/2,0,-Math.PI/2*0);kl.rotation.z=0;kl.position.set(COLS/2,.012,K_ROW+.5);kl.rotation.x=-Math.PI/2;kl.rotation.z=-Math.PI/2*0;root.add(kl);
  const ks=spriteLabel('Checkout line','#1FA36A','#FFFFFF',.8);ks.position.set(3.2,1.3,K_ROW+.5);root.add(ks);
  // doors, awning, exit sign
  const fac=storeRefs.facade=(storeRefs.pillars||[]).slice();const F=o=>{fac.push(o);root.add(o);return o};
  F(bx(11.6,.1,.05,'#DFF2FB',COLS/2,2.2,X_ROW+.5,{transparent:true,opacity:.5}));
  const aw=canvasTex(64,16,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#FFFFFF':'#E0443A';g.fillRect(i*8,0,8,h)}},'awn');aw.wrapS=THREE.RepeatWrapping;aw.repeat.set(4,1);
  const awn=new THREE.Mesh(new THREE.BoxGeometry(COLS,.1,2.2),new THREE.MeshStandardMaterial({map:aw,roughness:.8}));awn.position.set(COLS/2,2.5,X_ROW+1.6);awn.rotation.x=.25;F(awn);
  const ex=spriteLabel('Exit','#22242F','#FFF0D6',.7);ex.position.set(COLS/2,2.75,X_ROW+.3);F(ex);
  const cb=spriteLabel('CART BLANCHE','#E0443A','#FFF0D6',1.5);cb.position.set(COLS/2,3.9,X_ROW+.5);F(cb);
  // department signs
  const DS=[['Bakery',7,1.5,'bakery'],['Dairy',23.5,1.5,'dairy'],['Meat & Seafood',37,1.5,'meat'],['Produce',4.5,10,'produce'],['Frozen',39.5,9.5,'frozen'],['Pantry',17,5,'pantry'],['Snacks & drinks',29,8,'snacks'],['Pantry',17,14,'pantry'],['Snacks & drinks',29,14,'snacks']];
  for(const [n,x,y,d] of DS){const s=spriteLabel(n,DEPTS[d].sign,'#FFFFFF',1);s.position.set(x,2.9,y+.5);root.add(s)}
  // pendant lamps
  storeRefs.bulbs=[];const lampSpots=[[11,7],[33,7],[11,16],[33,16]];
  lampSpots.forEach(([x,y],i)=>{F(cyl(.005,.005,1.2,'#22242F',x,3.6,y,4));F(cone(.34,.3,'#22242F',x,3.0,y,16));
    const b=sp(.12,'#FFE7B0',x,2.82,y,{emissive:'#FFD27A',emissiveIntensity:.5});storeRefs.bulbs.push(b);root.add(b);lampLights[i].position.set(x,2.6,y)});
  // plaza outside for the party lobby
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(COLS+16,16),M('#8E8A94'));plaza.rotation.x=-Math.PI/2;plaza.position.set(COLS/2,-.01,PLAZA_Z+3);plaza.receiveShadow=true;root.add(plaza);
  storeRefs.pads=TEAMS.map((t,i)=>{const p=cyl(1.6,1.6,.04,t.dark,COLS/2+(i-1)*4.6,.02,PLAZA_Z+2,40,{roughness:.6});root.add(p);return p});
  storeRefs.ffaPad=cyl(5.5,5.5,.04,'#D9962A',COLS/2,.02,PLAZA_Z+2,48);storeRefs.ffaPad.visible=false;root.add(storeRefs.ffaPad);
  for(const s of[-1,1]){root.add(cyl(.32,.26,.5,'#D96C3E',COLS/2+s*9,.25,PLAZA_Z+.4,16));for(let i=0;i<5;i++)root.add(sp(.26,'#3E8E3E',COLS/2+s*9+Math.cos(i*1.3)*.16,.75+i*.06,PLAZA_Z+.4+Math.sin(i*1.3)*.16))}
  // fitting room studio
  const st=new THREE.Group();st.position.set(...STUDIO);root.add(st);
  st.add(mesh(new THREE.CylinderGeometry(1.1,1.15,.5,40),M('#E8B232'),0,.25,0));
  for(let i=0;i<9;i++){const h=sp(.12,'#E0A21E',Math.cos(i*.7)*.9,.5,Math.sin(i*.7)*.9);h.scale.y=.2;st.add(h)}
  const curtain=new THREE.Mesh(new THREE.PlaneGeometry(10,6),M('#8E2F3C'));curtain.position.set(0,3,-2.5);st.add(curtain);
  const floor2=new THREE.Mesh(new THREE.PlaneGeometry(10,8),M('#6B3E2E'));floor2.rotation.x=-Math.PI/2;floor2.position.y=.001;st.add(floor2);
  for(let i=0;i<5;i++)st.add(sp(.12,'#FFE7B0',-3+i*1.5,4.2,-2.3,{emissive:'#FFD27A',emissiveIntensity:1}));
  return root;
}
/* ================= simulation ================= */
let S=null,evq=[],nextId=1;
const CART_CAP=10,SPEED=6.2,R=.3;
const match={roster:[],history:[],points:{},totals:{},round:0};
const TILE_H={'#':2.3,'|':2.4,R:.88,'*':.9};
function tileH(c){if(TILE_H[c]!=null)return TILE_H[c];const t=MAP2ITEM[c];if(!t)return 0;const d=ITEMS[t].dept;return d==='dairy'?1.9:d==='produce'?.55:d==='frozen'?.8:d==='meat'?.95:d==='bakery'?1.2:1.45}
const solidIn=(x,y)=>!WALK_IN.has(tileAt(x,y));
const solidFor=(p,x,y)=>p.out?tileAt(x,y)!=='o':solidIn(x,y);
const cartSolid=(x,y)=>{const c=tileAt(x,y);return c!=='.'&&c!=='K'&&c!=='U'};
const youOr=b=>b===me()&&net.mode!=='host'?'you':b.name;
const beanBy=pid=>S&&S.beans.find(b=>b.pid===pid);
const teamOf=p=>S.mode==='teams'?p.team:-1;
const sameTeam=(a,b)=>S.mode==='teams'&&a.team===b.team;
function newItemObj(type,owner){return {id:nextId++,type,dmg:0,owner}}

function makeList(size,avoid){
  const types=shuffle(ITEM_TYPES.filter(t=>!avoid.has(t))).concat(shuffle(ITEM_TYPES.filter(t=>avoid.has(t))));
  const doubles=size>=8?2:size>=5?1:0,out=[];let units=0;
  for(const t of types){if(units>=size)break;let q=1;if(out.length<doubles&&!ITEMS[t].heavy&&!ITEMS[t].fragile&&units+2<=size)q=2;out.push({type:t,qty:q,got:0,dmg:0});units+=q}
  return out;
}
function makeLists(roster){
  const lists={},byTeam={};
  for(const r of roster){const key=settings.mode==='teams'?r.team:r.pid;const av=byTeam[key]||(byTeam[key]=new Set());
    const l=makeList(settings.listSize,av);l.forEach(e=>av.add(e.type));lists[r.pid]=l}
  return lists;
}
function mkBean(r,i){
  const sp=SPAWNS[i%SPAWNS.length];
  return {pid:r.pid,name:r.name,char:r.char,hat:r.hat,team:r.team,bot:r.bot?{}:null,remote:r.remote||null,
    x:sp[0],y:sp[1],z:0,vx:0,vy:0,vz:0,yaw:Math.PI,yawT:Math.PI,fx:0,fy:-1,squash:0,
    hold:null,cart:null,stun:0,slip:0,slipCd:0,shove:0,shoveCd:0,jumpQ:0,grabCd:0,hitCd:0,moving:false,reachT:0,
    throwing:false,power:0,powDir:1,out:false,outTime:0,list:[],score:0,events:[],
    stats:{drops:0,slips:0,destroyed:0,listDone:0},ai:{},in:{ix:0,iy:0}};
}
function startRound(roster,round,lists,light){
  S={round,rounds:settings.rounds,mode:settings.mode,length:settings.length,time:settings.length,elapsed:0,light,
    beans:roster.map(mkBean),carts:[],items:[],spills:new Map(),peels:[],feed:[],phase:'reveal',reveal:4.2,peelT:9,spillT:22,ended:false};
  S.beans.forEach(b=>{b.list=(lists[b.pid]||[]).map(e=>Object.assign({},e))});
  const cs=[[1.5,K_ROW+1.5],[1.5,K_ROW+2.5],[2.5,K_ROW+1.6],[COLS-1.5,K_ROW+1.5],[COLS-2.5,K_ROW+2.5],[COLS-1.5,K_ROW+2.4],[10.5,3.5],[COLS-6.5,3.5],[10.5,K_ROW-3.5],[COLS-6.5,K_ROW-3.5]];
  cs.forEach(([x,y],i)=>S.carts.push({id:nextId++,x,y,yaw:Math.PI,vx:0,vy:0,items:[],pusher:null,owner:null}));
}

/* ---------- movement ---------- */
function collide(o,r,ax,v,solid){
  const e=1e-4,x0=Math.floor(o.x-r+e),x1=Math.floor(o.x+r-e),y0=Math.floor(o.y-r+e),y1=Math.floor(o.y+r-e);let hit=false;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(solid(tx,ty)){hit=true;
    if(ax==='x'){if(v>0){const n=tx-r-e;if(o.x-n<.5)o.x=Math.min(o.x,n)}else if(v<0){const n=tx+1+r+e;if(n-o.x<.5)o.x=Math.max(o.x,n)}}
    else{if(v>0){const n=ty-r-e;if(o.y-n<.5)o.y=Math.min(o.y,n)}else if(v<0){const n=ty+1+r+e;if(n-o.y<.5)o.y=Math.max(o.y,n)}}}
  return hit;
}
const heavyHold=p=>p.hold&&ITEMS[p.hold.type].heavy;
function turnBean(p,dt){let d=p.yawT-p.yaw;d=((d+Math.PI)%TAU+TAU)%TAU-Math.PI;p.yaw+=d*Math.min(1,dt*14)}
function moveBean(p,dt){
  turnBean(p,dt);
  p.slipCd-=dt;p.jumpQ-=dt;p.grabCd-=dt;p.hitCd-=dt;p.shoveCd-=dt;p.reachT-=dt;
  let ix=p.in.ix||0,iy=p.in.iy||0;
  if(S.phase!=='play'){ix=iy=0}
  const grounded=p.z<=.001;
  if(p.stun>0)p.stun-=dt;
  if(p.slip>0){p.slip-=dt;if(p.slip<=0)p.slipCd=.4}
  if(p.shove>0)p.shove-=dt;
  const control=p.stun<=0&&p.slip<=0&&p.shove<=0,l=Math.hypot(ix,iy);
  const sp=SPEED*(p.bot?.74:1)*(heavyHold(p)?.7:1)*(p.cart?.92:1);
  if(control&&l){ix/=l;iy/=l;if(!p.throwing)p.yawT=Math.atan2(ix,iy);
    if(Math.abs(ix)>=Math.abs(iy)){p.fx=Math.sign(ix);p.fy=0}else{p.fx=0;p.fy=Math.sign(iy)}}
  if(p.throwing){const a=p.yawT;if(Math.abs(Math.sin(a))>=Math.abs(Math.cos(a))){p.fx=Math.sign(Math.sin(a));p.fy=0}else{p.fx=0;p.fy=Math.sign(Math.cos(a))}}
  if(control){const k=grounded?11:4;p.vx+=((l?ix*sp:0)-p.vx)*Math.min(1,dt*k);p.vy+=((l?iy*sp:0)-p.vy)*Math.min(1,dt*k)}
  else if(grounded&&p.slip<=0&&p.shove<=0){const f=Math.exp(-dt*4);p.vx*=f;p.vy*=f}
  if(p.jumpQ>0&&grounded&&control&&!heavyHold(p)&&!p.cart){p.vz=5.2;p.jumpQ=0;p.squash=-.5}
  if(p.shoveQ&&control&&!p.cart&&p.shoveCd<=0){p.shoveQ=false;p.shove=.26;p.shoveCd=1;const a=p.yaw;p.vx=Math.sin(a)*7.5;p.vy=Math.cos(a)*7.5;p.hitList=[];sfx.throw();emit(p.x,.1,p.y,4,'#FFFFFF',{spd:1,up:.4,life:.3,grav:2})}
  p.shoveQ=false;
  p.vz-=17*dt;p.z+=p.vz*dt;if(p.z<=0){if(p.vz<-3)p.squash=.8;p.z=0;p.vz=0}
  const ox=p.x,oy=p.y,sol=(x,y)=>solidFor(p,x,y);
  p.x+=p.vx*dt;collide(p,R,'x',p.vx,sol);p.y+=p.vy*dt;collide(p,R,'y',p.vy,sol);
  if(p.cart){const c=p.cart,a=p.yaw,tx=p.x+Math.sin(a)*.82,ty=p.y+Math.cos(a)*.82;
    const probe={x:tx,y:ty};const bx_=collide(probe,.33,'x',tx-c.x,cartSolid),by_=collide(probe,.33,'y',ty-c.y,cartSolid);
    if(Math.hypot(probe.x-tx,probe.y-ty)>.02){p.x=ox;p.y=oy;p.vx*=.3;p.vy*=.3;c.vx=0;c.vy=0}
    else{c.vx=(probe.x-c.x)/Math.max(dt,1e-3);c.vy=(probe.y-c.y)/Math.max(dt,1e-3);c.x=probe.x;c.y=probe.y;c.yaw=a}}
  p.moving=control&&l>0&&grounded;
  // slips
  if(p.z<.05&&p.moving&&p.slip<=0&&p.slipCd<=0){
    const k=Math.floor(p.x)+','+Math.floor(p.y);let why=null;
    if(S.spills.has(k))why='spill';
    const pi=S.peels.findIndex(q=>Math.hypot(q.x-p.x,q.y-p.y)<.4);if(pi>=0){why='peel';S.peels.splice(pi,1)}
    if(why){p.slip=.65;p.vx*=1.5;p.vy*=1.5;p.vz=3.2;p.stats.slips++;sfx.slip();emit(p.x,.1,p.y,8,why==='spill'?'#BFE3F7':'#FFD23F',{spd:2,up:1.6,life:.5});
      if(p.cart)releaseCart(p);if(p.hold)popItem(p,true);if(why==='peel')feed(p.name+' met a banana')}
  }
}

/* ---------- interactions ---------- */
function frontTile(p){return [Math.floor(p.x+p.fx*.75),Math.floor(p.y+p.fy*.75)]}
function cartInFront(p,maxD){const fx=Math.sin(p.yaw),fy=Math.cos(p.yaw);let best=null,bd=maxD||1.25;
  for(const c of S.carts){const dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy);if(d<bd&&(dx*fx+dy*fy)/(d||1)>.2){bd=d;best=c}}return best}
function floorItemNear(p){let best=null,bd=.95;const fx=Math.sin(p.yaw),fy=Math.cos(p.yaw);
  for(const it of S.items){if(it.air)continue;const dx=it.x-p.x,dy=it.y-p.y,d=Math.hypot(dx,dy)-(dx*fx+dy*fy)/(Math.hypot(dx,dy)||1)*.2;if(d<bd){bd=d;best=it}}return best}
function interact(p){
  if(!S||S.phase!=='play'||p.out||p.stun>0||p.slip>0||p.grabCd>0)return;
  p.grabCd=.22;p.reachT=.3;
  const [tx,ty]=frontTile(p),stock=MAP2ITEM[tileAt(tx,ty)];
  if(p.cart){
    if(stock){if(p.cart.items.length>=CART_CAP)return say(p,'Cart is full');p.cart.items.push(newItemObj(stock,p.pid));sfx.pick();return}
    releaseCart(p);return;
  }
  if(p.hold){
    const c=cartInFront(p);if(c){if(c.items.length<CART_CAP){c.items.push(p.hold);p.hold=null;sfx.drop()}else say(p,'Cart is full');return}
    if(stock){p.hold=null;say(p,'Put it back');sfx.drop();return}
    return;
  }
  const fi=floorItemNear(p);if(fi){S.items.splice(S.items.indexOf(fi),1);p.hold=fi.it;p.hold.lastBy=p.pid;sfx.pick();return}
  const c=cartInFront(p);if(c&&!c.pusher){takeCart(p,c);return}
  if(stock){p.hold=newItemObj(stock,p.pid);p.hold.lastBy=p.pid;sfx.pick();if(p===me())hintList(stock);return}
}
function takeCart(p,c){
  c.pusher=p.pid;p.cart=c;sfx.cart();
  if(c.owner&&c.owner!==p.pid){const o=beanBy(c.owner);if(o&&o.pid!==p.pid)feed(p.name+' took '+(youOr(o)==='you'?'your':o.name+"'s")+' cart',p.pid)}
  else c.owner=p.pid;
}
function releaseCart(p){const c=p.cart;if(!c)return;c.pusher=null;c.vx=p.vx*1.2;c.vy=p.vy*1.2;p.cart=null}
function dropAction(p){
  if(!S||S.phase!=='play'||p.out)return;
  if(p.cart)return releaseCart(p);
  if(p.hold){const it=p.hold;p.hold=null;S.items.push({it,x:p.x+Math.sin(p.yaw)*.45,y:p.y+Math.cos(p.yaw)*.45,z:.6,vx:p.vx*.3,vy:p.vy*.3,vz:.5,air:true,soft:true,by:p.pid,t:0});sfx.drop()}
}
function popItem(p,knocked){
  const it=p.hold;if(!it)return;p.hold=null;p.stats.drops++;
  S.items.push({it,x:p.x,y:p.y,z:1,vx:p.vx*.5+rnd(-1,1),vy:p.vy*.5+rnd(-1,1),vz:3.2,air:true,knock:knocked,by:it.lastBy||p.pid,t:0});
}
function throwItem(p,power,yaw){
  if(!p.hold||p.out)return;const it=p.hold;p.hold=null;it.lastBy=p.pid;
  const v=3.5+8.5*power,vz=2.2+3.2*power,sx=Math.sin(yaw),sy=Math.cos(yaw);
  S.items.push({it,x:p.x+sx*.45,y:p.y+sy*.45,z:1.15,vx:sx*v+p.vx*.3,vy:sy*v+p.vy*.3,vz,air:true,thrower:p.pid,by:p.pid,t:0});
  p.squash=-.3;p.reachT=.35;sfx.throw();
}
function knock(p,dx,dy,str,up,by){
  if(p.out)return;
  const l=Math.hypot(dx,dy)||1;p.kx=dx/l;p.ky=dy/l;p.vx=dx/l*str;p.vy=dy/l*str;p.vz=up||3;p.stun=.9;p.shove=0;p.slip=0;p.squash=-.4;
  if(p.cart)releaseCart(p);if(p.hold)popItem(p,true);
  sfx.bonk();emit(p.x,1.4,p.y,8,'#F7B733',{spd:2.4,up:2,life:.6,star:true});emit(p.x,.1,p.y,5,'#FFFFFF',{spd:1.4,up:.5,life:.4,size:1.4,grav:2});
}
function destroyItem(e){
  const t=e.it.type,col=LIQUID[t]||'#C9A27A';
  emit(e.x,.2,e.y,14,col,{spd:2.4,up:2,life:.7,size:1.2});sfx.smash();
  if(LIQUID[t]){const k=Math.floor(e.x)+','+Math.floor(e.y);if(!solidIn(Math.floor(e.x),Math.floor(e.y))&&Math.floor(e.y)<K_ROW)S.spills.set(k,{age:0,col})}
  const by=beanBy(e.by);if(by){by.stats.destroyed++;feed(by.name+' broke '+(ITEMS[t].name.toLowerCase().startsWith('egg')?'the eggs':'a '+ITEMS[t].name.toLowerCase()),by.pid)}
}

/* ---------- checkout ---------- */
function checkout(it,x,y){
  const o=beanBy(it.owner);if(!o)return;
  const e=o.list.find(e=>e.type===it.type&&e.got<e.qty);let tag,pts;
  if(e){e.got++;if(it.dmg){tag='DAMAGED';pts=50;e.dmg++}else{tag='OK';pts=100}}
  else if(o.list.some(e=>e.type===it.type)){tag='EXTRA';pts=-50}else{tag='WRONG';pts=-50}
  o.score+=pts;o.events.push({t:S.elapsed,type:it.type,tag,pts});
  float(x,y,(pts>0?'+':'')+pts,pts>0?(tag==='OK'?'#2FD07A':'#F7B733'):'#F2583E',1.4);
  if(o===me())(pts>0?sfx.score:sfx.wrong)();
  if(pts>0)feed(o.name+' scored '+(ITEMS[it.type].name.toLowerCase().endsWith('s')?'':'a ')+ITEMS[it.type].name.toLowerCase(),o.pid);
  if(!o.stats.listDone&&o.list.every(e=>e.got>=e.qty)){o.stats.listDone=S.elapsed;feed(o.name+' finished their list!',o.pid);emit(x,1,y,24,CONF,{box:true,spd:2.5,up:4,life:1.2,grav:6})}
}
function exitBean(p){
  p.out=true;p.outTime=S.elapsed;p.score+=100;p.events.push({t:S.elapsed,type:'exit',tag:'OUT',pts:100});
  if(p.cart)releaseCart(p);if(p.hold){S.items.push({it:p.hold,x:p.x,y:K_ROW+1.5,z:0,vx:0,vy:0,vz:0,air:false,by:p.pid,t:0});p.hold=null}
  p.y=X_ROW+1.6;p.x=clamp(p.x,1.5,COLS-1.5);p.vx=p.vy=0;
  feed(p.name+' is out the door',p.pid);if(p===me()){banner('Out the door!','Waiting for everyone else');sfx.go()}
}

/* ---------- per-frame update ---------- */
function updateSim(dt){
  if(!S)return;
  if(S.phase==='reveal'){S.reveal-=dt;if(S.reveal<=0){S.phase='play';sfx.go()}return}
  if(S.phase!=='play')return;
  S.time-=dt;S.elapsed+=dt;
  const bs=S.beans;
  for(const p of bs){if(p.bot)botUpdate(p,dt);moveBean(p,dt)}
  // throw charge
  for(const p of bs){if(p.throwing&&p.hold){p.power+=p.powDir*dt/1.1;if(p.power>=1){p.power=1;p.powDir=-1}if(p.power<=0){p.power=0;p.powDir=1}}}
  // bean collisions + shove hits
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){
    const a=bs[i],b=bs[j];if(a.out!==b.out)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>0&&d<.75&&Math.abs(a.z-b.z)<.9){
      const nx=dx/d,ny=dy/d;
      if(a.shove>0&&b.stun<=0&&(nx*Math.sin(a.yaw)+ny*Math.cos(a.yaw))>.2){knock(b,nx,ny,5.5,3,a.pid);a.shove=0;a.vx*=.2;a.vy*=.2;feed(a.name+' shoved '+youOr(b),a.pid);continue}
      if(b.shove>0&&a.stun<=0&&(-nx*Math.sin(b.yaw)-ny*Math.cos(b.yaw))>.2){knock(a,-nx,-ny,5.5,3,b.pid);b.shove=0;b.vx*=.2;b.vy*=.2;feed(b.name+' shoved '+youOr(a),b.pid);continue}
      if(d<.62){const o=(.62-d)/2,sa=(x,y)=>solidFor(a,x,y),sb=(x,y)=>solidFor(b,x,y);a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;collide(a,R,'x',-nx,sa);collide(a,R,'y',-ny,sa);collide(b,R,'x',nx,sb);collide(b,R,'y',ny,sb)}
    }
  }
  // carts
  for(const c of S.carts){
    if(!c.pusher){const sp=Math.hypot(c.vx,c.vy);
      if(sp>.02){c.x+=c.vx*dt;if(collide(c,.33,'x',c.vx,cartSolid)){c.vx*=-.35;sfx.cart()}c.y+=c.vy*dt;if(collide(c,.33,'y',c.vy,cartSolid)){c.vy*=-.35;sfx.cart()}
        const f=Math.exp(-dt*1.1);c.vx*=f;c.vy*=f;c.yaw+=(Math.atan2(c.vx,c.vy)-c.yaw)*0;}}
    const csp=Math.hypot(c.vx,c.vy);
    for(const p of bs){if(p.out||p.pid===c.pusher)continue;const dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy);
      if(d<.62){if(csp>3.2&&p.stun<=0&&p.hitCd<=0){knock(p,c.vx,c.vy,6,3);p.hitCd=.6;const pu=beanBy(c.pusher);feed(p.name+' got carted'+(pu?' by '+pu.name:''),c.pusher);c.vx*=.5;c.vy*=.5}
        else{const o=.62-d,nx=dx/(d||1),ny=dy/(d||1);if(!c.pusher){c.x-=nx*o*.7;c.y-=ny*o*.7;collide(c,.33,'x',-nx,cartSolid);collide(c,.33,'y',-ny,cartSolid);p.x+=nx*o*.3;p.y+=ny*o*.3}else{p.x+=nx*o;p.y+=ny*o}const s=(x,y)=>solidFor(p,x,y);collide(p,R,'x',nx,s);collide(p,R,'y',ny,s)}}}
    if(c.y>=K_ROW&&c.items.length){for(const it of c.items)checkout(it,c.x,c.y);c.items=[]}
  }
  for(let i=0;i<S.carts.length;i++)for(let j=i+1;j<S.carts.length;j++){const a=S.carts[i],b=S.carts[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>0&&d<.7){const o=(.7-d)/2,nx=dx/d,ny=dy/d;if(!a.pusher){a.x-=nx*o;a.y-=ny*o}if(!b.pusher){b.x+=nx*o;b.y+=ny*o}collide(a,.33,'x',-nx,cartSolid);collide(a,.33,'y',-ny,cartSolid);collide(b,.33,'x',nx,cartSolid);collide(b,.33,'y',ny,cartSolid)}}
  // flying + floor items
  for(let i=S.items.length-1;i>=0;i--){
    const e=S.items[i];e.t+=dt;
    if(e.air){
      e.vz-=16*dt;
      const nx=e.x+e.vx*dt;if(tileH(tileAt(Math.floor(nx),Math.floor(e.y)))>e.z){e.vx*=-.35}else e.x=nx;
      const ny=e.y+e.vy*dt;if(tileH(tileAt(Math.floor(e.x),Math.floor(ny)))>e.z){e.vy*=-.35}else e.y=ny;
      e.z+=e.vz*dt;
      let caught=false;
      for(const c of S.carts){if(Math.hypot(c.x-e.x,c.y-e.y)<.45&&e.z<1&&e.z>.25&&e.vz<0&&c.items.length<CART_CAP){c.items.push(e.it);S.items.splice(i,1);caught=true;sfx.cart();emit(c.x,.9,c.y,6,'#FFFFFF',{spd:1,up:1,life:.3});break}}
      if(caught)continue;
      if(e.thrower&&e.t>.12){for(const p of bs){if(p.out||(p.pid===e.thrower&&e.t<.4))continue;if(Math.hypot(p.x-e.x,p.y-e.y)<.45&&e.z>.2&&e.z<1.7&&p.stun<=0){knock(p,e.vx,e.vy,4.2,2.6,e.thrower);e.vx*=-.15;e.vy*=-.15;e.thrower=null;const th=beanBy(e.by);if(th)feed(th.name+' bonked '+youOr(p),th.pid);break}}}
      if(e.z<=0){
        const imp=Math.hypot(e.vx,e.vy,e.vz),info=ITEMS[e.it.type];
        if((info.fragile||info.dent)&&!e.soft&&(imp>6||e.knock)){e.it.dmg=Math.min(info.dent?1:2,e.it.dmg+1)}
        if(e.it.dmg>=2){destroyItem(e);S.items.splice(i,1);continue}
        e.z=0;e.air=false;e.vx=e.vy=e.vz=0;emit(e.x,.05,e.y,3,'#FFFFFF',{spd:.8,up:.3,life:.25,grav:2});
      }
    }
    if(e.y>=K_ROW&&e.y<K_ROW+3){checkout(e.it,e.x,e.y);S.items.splice(i,1);continue}
    if(!e.air&&e.t>45){S.items.splice(i,1)}
  }
  // carried items cross the line, exits
  for(const p of bs){
    if(p.out)continue;
    if(p.hold&&p.y>=K_ROW){checkout(p.hold,p.x,p.y);p.hold=null}
    if(tileAt(Math.floor(p.x),Math.floor(p.y))==='X')exitBean(p);
  }
  // hazards
  S.peelT-=dt;if(S.peelT<=0){S.peelT=rnd(8,13);if(S.peels.length<7){const [x,y]=randomFloor();S.peels.push({x:x+rnd(.25,.75),y:y+rnd(.25,.75),id:nextId++})}}
  S.spillT-=dt;if(S.spillT<=0){S.spillT=rnd(16,24);const [x,y]=randomFloor();S.spills.set(x+','+y,{age:0,col:pick(['#BFE3F7','#FFFFFF'])})}
  S.spills.forEach((s,k)=>{s.age+=dt;if(s.age>30)S.spills.delete(k)});
  // feed ages
  S.feed.forEach(f=>f.t+=dt);S.feed=S.feed.filter(f=>f.t<7);
  if(S.time<=0||bs.every(b=>b.out))endRound();
}
function randomFloor(){for(let i=0;i<40;i++){const x=1+Math.floor(Math.random()*(COLS-2)),y=2+Math.floor(Math.random()*(K_ROW-4));if(GRID[y][x]==='.'&&!S.beans.some(b=>Math.floor(b.x)===x&&Math.floor(b.y)===y))return [x,y]}return [14,13]}

/* ---------- round end + match scoring ---------- */
function endRound(){
  if(S.ended)return;S.ended=true;S.phase='over';
  const res={round:S.round,rounds:S.rounds,mode:S.mode,shoppers:[]};
  for(const p of S.beans){
    const lines=p.events.slice();
    const late=[];if(p.hold&&p.hold.owner===p.pid)late.push(p.hold);
    for(const c of S.carts)for(const it of c.items)if(it.owner===p.pid)late.push(it);
    for(const it of late)lines.push({t:null,type:it.type,tag:'TOO LATE',pts:0});
    for(const e of p.list)for(let i=e.got;i<e.qty;i++)lines.push({t:null,type:e.type,tag:'MISSED',pts:0});
    const got=p.list.reduce((a,e)=>a+Math.min(e.got,e.qty),0),units=p.list.reduce((a,e)=>a+e.qty,0),full=got>=units;
    if(full){p.score+=200}
    res.shoppers.push({pid:p.pid,name:p.name,char:p.char,hat:p.hat,team:p.team,bot:!!p.bot,score:p.score,lines,got,units,full,
      out:p.out?p.outTime:null,intact:p.events.filter(e=>e.tag==='OK').length,damaged:p.events.filter(e=>e.tag==='DAMAGED').length,
      wrong:p.events.filter(e=>e.tag==='WRONG'||e.tag==='EXTRA').length,stats:Object.assign({},p.stats)});
  }
  scoreRound(res);
  match.history.push(res);
  showRoundResults(res);
}
function scoreRound(res){
  if(res.mode==='teams'){
    const tot=[0,1,2].map(t=>res.shoppers.filter(s=>s.team===t).reduce((a,s)=>a+s.score,0));
    res.teamTotals=tot;const order=[0,1,2].sort((a,b)=>tot[b]-tot[a]);res.order=order;
    const PTS=[2,1,0];order.forEach((t,i)=>{let r=i;while(r>0&&tot[order[r-1]]===tot[t])r--;match.points[t]=(match.points[t]||0)+PTS[r];match.totals[t]=(match.totals[t]||0)+tot[t]});
  }else{
    const order=res.shoppers.slice().sort((a,b)=>b.score-a.score).map(s=>s.pid);res.order=order;
    const sc=pid=>res.shoppers.find(s=>s.pid===pid).score,PTS=[3,2,1];order.forEach((pid,i)=>{let r=i;while(r>0&&sc(order[r-1])===sc(pid))r--;match.points[pid]=(match.points[pid]||0)+(PTS[r]||0);match.totals[pid]=(match.totals[pid]||0)+sc(pid)});
  }
}
function standings(){
  const keys=match.history[0]&&match.history[0].mode==='teams'?[0,1,2]:match.roster.map(r=>r.pid);
  return keys.map(k=>({k,pts:match.points[k]||0,total:match.totals[k]||0})).sort((a,b)=>b.pts-a.pts||b.total-a.total);
}
function awards(){
  const all={};for(const r of match.history)for(const s of r.shoppers){const a=all[s.pid]||(all[s.pid]={pid:s.pid,name:s.name,char:s.char,hat:s.hat,fast:1e9,drops:0,slips:0,destroyed:0});
    if(s.stats.listDone)a.fast=Math.min(a.fast,s.stats.listDone);a.drops+=s.stats.drops;a.slips+=s.stats.slips;a.destroyed+=s.stats.destroyed}
  const L=Object.values(all),top=(f)=>L.slice().sort((a,b)=>f(b)-f(a))[0];
  const fast=L.slice().sort((a,b)=>a.fast-b.fast)[0];
  return [
    {title:'Speed Shopper',who:fast,line:fast&&fast.fast<1e9?'Full list in '+fmtT(fast.fast):'Nobody finished a list'},
    {title:'Butterfingers',who:top(a=>a.drops),line:(n=>n?'Dropped '+n+' grocer'+(n===1?'y':'ies'):'Nobody dropped a thing')(top(a=>a.drops).drops)},
    {title:'Banana Republic',who:top(a=>a.slips),line:(n=>n?'Slipped '+n+' time'+(n===1?'':'s'):'Nobody slipped. Suspicious.')(top(a=>a.slips).slips)},
    {title:'Bull in a China Shop',who:top(a=>a.destroyed),line:(n=>n?'Destroyed '+n+' fragile grocer'+(n===1?'y':'ies'):'No casualties this time')(top(a=>a.destroyed).destroyed)}];
}
/* ================= bots ================= */
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function botWalk(x,y,exit){const c=tileAt(x,y);return c==='.'||c==='K'||c==='U'||(exit&&c==='X')}
function pathTo(sx,sy,g){
  if(!botWalk(sx,sy,g.exit))return null;
  const goals=new Set();
  if(g.stand)goals.add(g.tx+','+g.ty);else for(const [dx,dy] of D4){const x=g.tx+dx,y=g.ty+dy;if(botWalk(x,y))goals.add(x+','+y)}
  if(!goals.size)return null;
  const id=(x,y)=>y*COLS+x,N=COLS*ROWS,dist=new Float32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N),h=[];
  const push=(d,n)=>{h.push([d,n]);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
  const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t};
  const s0=id(sx,sy);dist[s0]=0;push(0,s0);
  while(h.length){const [d0,n]=pop();if(done[n])continue;done[n]=1;const x=n%COLS,y=(n/COLS)|0;
    if(goals.has(x+','+y)){const path=[];let c=n;while(c!==s0&&c>=0){path.unshift([c%COLS,(c/COLS)|0]);c=prev[c]}return path}
    for(const [dx,dy] of D4){const nx=x+dx,ny=y+dy;if(!botWalk(nx,ny,g.exit))continue;const nn=id(nx,ny);if(done[nn])continue;
      let cost=1;if(S.spills.has(nx+','+ny))cost+=3;if(S.peels.some(q=>Math.floor(q.x)===nx&&Math.floor(q.y)===ny))cost+=3;
      const nd=d0+cost;if(nd<dist[nn]){dist[nn]=nd;prev[nn]=n;push(nd,nn)}}}
  return null;
}
function needsType(p,t){const e=p.list.find(e=>e.type===t);return !!e&&e.got<e.qty}
function nearestOf(p,list,f){let best=null,bd=1e9;for(const [x,y] of list||[]){if(f&&!f(x,y))continue;const d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<bd){bd=d;best=[x,y]}}return best}
function nearestK(p){let bx=null,bd=1e9;for(const lx of LANES){const d=Math.abs(lx+.5-p.x)+Math.abs(K_ROW-p.y);if(d<bd){bd=d;bx=lx}}return [bx,K_ROW]}
function botDecide(p){
  const B=p.ai;
  if(p.out){B.goal=null;return}
  const exitT=Math.hypot(COLS/2-p.x,X_ROW-p.y)/(SPEED*.6)+5;
  const left=p.list.filter(e=>e.got<e.qty);
  if(p.hold){
    if(p.hold.owner===p.pid&&needsType(p,p.hold.type)){
      // throw over the line when lined up with a lane and close enough
      const d=K_ROW+.6-p.y,lane=LANES.includes(Math.floor(p.x));
      if(lane&&d>2.5&&d<7.5&&Math.random()<.6&&!B.noThrow){let best=.5,bd=1e9;for(let pw=0;pw<=1;pw+=.05){const v=3.5+8.5*pw,vz=2.2+3.2*pw,t=(vz+Math.sqrt(vz*vz+2*16*1.15))/16;const r=v*t;if(Math.abs(r-d-.6)<bd){bd=Math.abs(r-d-.6);best=pw}}
        p.yaw=p.yawT=0;throwItem(p,best,0);B.goal=null;return}
      B.goal={tx:nearestK(p)[0],ty:K_ROW,stand:true,act:'go',key:'K'+nearestK(p)[0]};return;
    }
    dropAction(p);B.goal=null;return;
  }
  if(!left.length||S.time<exitT){const t=nearestOf(p,X_TILES);B.goal={tx:t[0],ty:t[1],stand:true,exit:true,act:'go',key:'X'};return}
  // a dropped grocery of mine nearby?
  const mine=S.items.find(e=>!e.air&&e.it.owner===p.pid&&needsType(p,e.it.type)&&Math.hypot(e.x-p.x,e.y-p.y)<7);
  if(mine){B.goal={tx:Math.floor(mine.x),ty:Math.floor(mine.y),stand:true,act:'pickup',key:'I'+mine.it.id};return}
  let best=null,bd=1e9,bt=null;
  for(const e of left){const s=nearestOf(p,STOCK[e.type]);if(!s)continue;const d=Math.hypot(s[0]+.5-p.x,s[1]+.5-p.y)+(ITEMS[e.type].fragile?3:0);if(d<bd){bd=d;best=s;bt=e.type}}
  if(best&&Math.random()<.1){const t=pick(ITEM_TYPES),s2=nearestOf(p,STOCK[t]);if(s2&&Math.hypot(s2[0]-p.x,s2[1]-p.y)<bd+4)best=s2}
  if(best)B.goal={tx:best[0],ty:best[1],act:'grab',key:'G'+best[0]+','+best[1]};
}
function botUpdate(p,dt){
  const B=p.ai,inp=p.in;inp.ix=inp.iy=0;
  if(S.phase!=='play'||p.out||p.stun>0||p.slip>0){B.path=null;return}
  B.think=(B.think||Math.random()*.3)-dt;B.cd=(B.cd||0)-dt;B.aggro=(B.aggro??rnd(4,9))-dt;
  if(B.think<=0){B.think=.4+Math.random()*.35;botDecide(p)}
  // shove a rival carrying something
  if(B.aggro<=0){B.aggro=rnd(5,10);const t=S.beans.find(q=>q!==p&&!q.out&&q.hold&&!sameTeam(p,q)&&Math.hypot(q.x-p.x,q.y-p.y)<1.4);
    if(t&&Math.random()<.5&&!p.cart){p.yaw=p.yawT=Math.atan2(t.x-p.x,t.y-p.y);p.shoveQ=true;return}}
  const g=B.goal;if(!g)return;
  const cx=Math.floor(p.x),cy=Math.floor(p.y);
  if(!B.path||B.pathKey!==g.key||(B.path.length&&Math.hypot(B.path[0][0]+.5-p.x,B.path[0][1]+.5-p.y)>1.8)){B.path=pathTo(cx,cy,g);B.pathKey=g.key}
  if(!B.path){B.goal=null;return}
  while(B.path.length&&Math.hypot(B.path[0][0]+.5-p.x,B.path[0][1]+.5-p.y)<.32)B.path.shift();
  let tx,ty;if(B.path.length){tx=B.path[0][0]+.5;ty=B.path[0][1]+.5}else if(g.stand){tx=g.tx+.5;ty=g.ty+.5+(g.exit||g.key[0]==='K'?.6:0)}else{tx=cx+.5;ty=cy+.5}
  const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
  if(B.path.length||d>.15){inp.ix=dx/(d||1);inp.iy=dy/(d||1)}
  else if(g.act==='grab'&&B.cd<=0&&(B.browse=(B.browse??rnd(1.3,2.8))-dt)<=0){B.browse=null;p.fx=Math.sign(g.tx-cx);p.fy=Math.sign(g.ty-cy);p.yaw=p.yawT=Math.atan2(p.fx,p.fy);interact(p);B.cd=.4;B.goal=null;B.think=.1}
  else if(g.act==='pickup'&&B.cd<=0){interact(p);B.cd=.4;B.goal=null;B.think=.1}
  B.st=(B.st||0)+dt;if(B.st>1.2){if(Math.hypot(p.x-(B.lx||0),p.y-(B.ly||0))<.15&&(inp.ix||inp.iy)){p.jumpQ=.1;B.path=null}B.st=0;B.lx=p.x;B.ly=p.y}
}
/* ================= visuals: sync sim -> scene ================= */
const view={beans:new Map(),carts:new Map(),items:new Map(),peels:new Map(),spills:new Map(),dots:[],actors:[]};
const cam={mode:'title',yaw:0,pitch:.62,dist:6.6,tx:COLS/2,ty:0,tz:ROWS/2,d:20,pt:.8,init:false};
let clock=0;
function me(){return S&&S.beans.find(b=>b.pid===localPid)}
function ringColor(b,idx){return settings.mode==='teams'||(S&&S.mode==='teams')?TEAMS[b.team].color:FFA_COLORS[idx%8]}
function beanMesh(b,idx){
  let v=view.beans.get(b.pid);
  if(!v||v.char!==b.char||v.hat!==b.hat){
    if(v)scene.remove(v.g);
    const g=buildShopper(CHAR[b.char],b.hat,ringColor(b,idx));
    const tag=b.pid===localPid?spriteLabel('YOU','#F7B733','#3B2348',.5):spriteLabel(b.name,ringColor(b,idx),'#FFFFFF',.55);tag.position.y=2.25;g.add(tag);
    scene.add(g);v={g,char:b.char,hat:b.hat,heldSig:'',held:null,tag};view.beans.set(b.pid,v);
  }
  return v;
}
function itemSig(it){return it?it.type+':'+it.dmg:''}
function animBean(p,v,dt){
  const u=v.g.userData,A=p.an||(p.an={lx:0,vlx:0,lz:0,vlz:0,ax:[0,0],vax:[0,0],az:[0,0],vaz:[0,0],pvx:0,pvy:0,ph:0});
  v.g.position.set(p.x,p.z,p.y);v.g.rotation.y=p.yaw;
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),idt=dt>0?1/dt:0;
  const dvx=p.vx-A.pvx,dvy=p.vy-A.pvy,aF=clamp((dvx*sy+dvy*cy)*idt,-60,60),aS=clamp((dvx*cy-dvy*sy)*idt,-60,60);A.pvx=p.vx;A.pvy=p.vy;
  const vF=p.vx*sy+p.vy*cy,vS=p.vx*cy-p.vy*sy,spd=Math.hypot(p.vx,p.vy);
  if(p.moving)A.ph+=dt*(9+spd*1.6);const w=p.moving?Math.sin(A.ph):0;
  let tx=0,tz=0,k=55,dm=5.5;
  if(p.stun>0){const kF=(p.kx||0)*sy+(p.ky||0)*cy,kS=(p.kx||0)*cy-(p.ky||0)*sy,l=Math.hypot(kF,kS)||1;tx=1.5*kF/l;tz=-1.5*kS/l;k=70;dm=6}
  else if(p.slip>0){tx=-1.45;k=90;dm=7}
  else if(p.shove>0){tx=.6;k=120;dm=9}
  else{tx=clamp(vF*.04-aF*.01,-.35,.35)+(p.cart?.18:0);tz=clamp(-vS*.035+aS*.008,-.35,.35)+w*.1;if(p.throwing)tx-=.2*p.power}
  const spr=(key,t,kk,dd)=>{A['v'+key]+=(kk*(t-A[key])-dd*A['v'+key])*dt;A[key]+=A['v'+key]*dt};
  spr('lx',tx,k,dm);spr('lz',tz,k,dm);u.body.rotation.x=A.lx;u.body.rotation.z=A.lz;
  p.squash*=Math.exp(-dt*9);const s=p.squash;u.body.scale.set(1+.2*s,1-.3*s,1+.2*s);
  u.lL.rotation.x=w*.7;u.lR.rotation.x=-w*.7;u.head.rotation.z=Math.sin(clock*2+p.x)*.03+w*.05;u.head.position.y=1.2+Math.abs(w)*.02;
  for(let i=0;i<2;i++){const sg=i?1:-1;let ax,az,kk=80,dd=6;
    if(p.stun>0){ax=Math.sin(clock*3+i)*.4-.3;az=sg*2.1}
    else if(p.throwing&&p.hold){ax=i?2.4-p.power*.6:-1.1;az=sg*.2;kk=140}
    else if(p.cart){ax=-1.2;az=-sg*.12;kk=160;dd=11}
    else if(p.hold||p.reachT>0){ax=p.hold?-1.35:-1.7;az=-sg*.3;kk=160;dd=11}
    else if(p.shove>0){ax=-1.7;az=0;kk=200}
    else if(p.z>.05){ax=-2.3;az=sg*.5}
    else if(p.moving){ax=(i?w:-w)*.9;az=sg*.12}
    else{ax=Math.sin(clock*2+i)*.05;az=sg*.12}
    A.vax[i]+=(kk*(ax-A.ax[i])-dd*A.vax[i]+aF*.05)*dt;A.ax[i]+=A.vax[i]*dt;A.vaz[i]+=(kk*(az-A.az[i])-dd*A.vaz[i])*dt;A.az[i]+=A.vaz[i]*dt;
    const arm=i?u.aR:u.aL;arm.rotation.x=A.ax[i];arm.rotation.z=A.az[i]}
  // held item
  const sig=itemSig(p.hold);
  if(sig!==v.heldSig){if(v.held)v.g.remove(v.held);v.held=p.hold?buildItem(p.hold.type,p.hold.dmg):null;if(v.held)v.g.add(v.held);v.heldSig=sig}
  if(v.held){if(p.throwing){v.held.position.set(.25,1.35+p.power*.2,-.15)}else v.held.position.set(0,.62+(ITEMS[p.hold.type].heavy?-.05:0),.42);v.held.rotation.y=0}
  v.g.visible=true;
}
function syncWorld(dt){
  if(!S)return;
  const live=new Set();
  S.beans.forEach((b,i)=>{const v=beanMesh(b,i);live.add(b.pid);animBean(b,v,dt);v.tag.visible=S.phase!=='over'});
  view.beans.forEach((v,k)=>{if(!live.has(k)){scene.remove(v.g);view.beans.delete(k)}});
  // carts
  const lc=new Set();
  for(const c of S.carts){let v=view.carts.get(c.id);if(!v){v={g:buildCart(),sig:null};scene.add(v.g);view.carts.set(c.id,v)}lc.add(c.id);
    v.g.position.set(c.x,0,c.y);v.g.rotation.y=c.yaw+Math.PI;
    const sig=c.items.map(itemSig).join(',');
    if(sig!==v.sig){v.sig=sig;const grp=v.g.userData.items;while(grp.children.length)grp.remove(grp.children[0]);
      c.items.forEach((it,i)=>{const m=buildItem(it.type,it.dmg);m.scale.setScalar(.75);m.position.set(((i%3)-1)*.16,Math.floor(i/3)*.12,((Math.floor(i/3))%2-.5)*.2+(i%2)*.05);m.rotation.y=i*1.3;grp.add(m)})}}
  view.carts.forEach((v,k)=>{if(!lc.has(k)){scene.remove(v.g);view.carts.delete(k)}});
  // loose groceries
  const li=new Set();
  for(const e of S.items){let v=view.items.get(e.it.id);const sig=itemSig(e.it);if(!v||v.sig!==sig){if(v)scene.remove(v.g);v={g:buildItem(e.it.type,e.it.dmg),sig};scene.add(v.g);view.items.set(e.it.id,v)}
    li.add(e.it.id);v.g.position.set(e.x,e.z,e.y);if(e.air){v.g.rotation.x+=dt*6;v.g.rotation.z+=dt*4}else{v.g.rotation.x*=.8;v.g.rotation.z*=.8}}
  view.items.forEach((v,k)=>{if(!li.has(k)){scene.remove(v.g);view.items.delete(k)}});
  // peels + spills
  const lp=new Set();
  for(const q of S.peels){let m=view.peels.get(q.id);if(!m){m=new THREE.Group();for(let i=0;i<3;i++){const s=mesh(G('peel',()=>new THREE.TorusGeometry(.1,.035,6,10,Math.PI*.9)),M('#F2C230'),0,.03,0);s.rotation.set(Math.PI/2,0,i*2.1);m.add(s)}scene.add(m);view.peels.set(q.id,m)}m.position.set(q.x,0,q.y);lp.add(q.id)}
  view.peels.forEach((m,k)=>{if(!lp.has(k)){scene.remove(m);view.peels.delete(k)}});
  S.spills.forEach((s,k)=>{let m=view.spills.get(k);if(!m){const [x,y]=k.split(',').map(Number);m=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color:s.col,roughness:.05,transparent:true,opacity:.85});
      for(const [dx,dz,r] of[[0,0,.36],[.22,-.14,.18],[-.2,.15,.16]]){const c=new THREE.Mesh(G('sc'+r,()=>new THREE.CircleGeometry(r,24)),mat);c.rotation.x=-Math.PI/2;c.position.set(dx,0,dz);m.add(c)}
      m.position.set(x+.5,.016,y+.5);scene.add(m);view.spills.set(k,m)}
    m.scale.setScalar(s.age>27?Math.max(.05,(30-s.age)/3):1)});
  view.spills.forEach((m,k)=>{if(!S.spills.has(k)){scene.remove(m);view.spills.delete(k)}});
  // throw arc for me
  const p=me();let n=0;
  if(p&&p.throwing&&p.hold&&S.phase==='play'){const yaw=p.yawT,v=3.5+8.5*p.power,vz0=2.2+3.2*p.power;let x=p.x+Math.sin(yaw)*.45,y=p.y+Math.cos(yaw)*.45,z=1.15,vx=Math.sin(yaw)*v,vy=Math.cos(yaw)*v,vz=vz0;
    for(let i=0;i<22&&z>0;i++){for(let s=0;s<3;s++){vz-=16*.02;x+=vx*.02;y+=vy*.02;z+=vz*.02}
      let d=view.dots[n];if(!d){d=new THREE.Mesh(G('dot',()=>new THREE.SphereGeometry(.05,8,6)),new THREE.MeshBasicMaterial({color:'#FFFFFF'}));scene.add(d);view.dots.push(d)}
      d.visible=true;d.position.set(x,Math.max(.05,z),y);n++}}
  for(let i=n;i<view.dots.length;i++)view.dots[i].visible=false;
}
function clearWorld(){
  view.beans.forEach(v=>scene.remove(v.g));view.beans.clear();view.carts.forEach(v=>scene.remove(v.g));view.carts.clear();
  view.items.forEach(v=>scene.remove(v.g));view.items.clear();view.peels.forEach(m=>scene.remove(m));view.peels.clear();view.spills.forEach(m=>scene.remove(m));view.spills.clear();
  view.dots.forEach(d=>d.visible=false);
}
/* lobby actors: the gang standing on team pads */
function setActors(list){
  view.actors.forEach(a=>scene.remove(a.g));view.actors=[];
  const groups={};list.forEach(a=>{const key=a.team??-1;(groups[key]=groups[key]||[]).push(a)});
  list.forEach((a,i)=>{
    const col=a.team!=null&&settings.mode==='teams'?TEAMS[a.team].color:FFA_COLORS[i%8];
    const g=buildShopper(CHAR[a.char],a.hat,col);g.userData.ring.visible=false;
    let x,z;if(settings.mode==='teams'&&a.team!=null){const arr=groups[a.team],j=arr.indexOf(a),n=arr.length;x=COLS/2+(a.team-1)*4.6+(j-(n-1)/2)*1.15;z=PLAZA_Z+2+(j%2)*.35}
    else{x=COLS/2+(i-(list.length-1)/2)*1.15;z=PLAZA_Z+2+(i%2)*.3}
    g.position.set(x,0,z);g.rotation.y=Math.PI*0+(Math.random()-.5)*.3;scene.add(g);
    view.actors.push({g,ph:Math.random()*6,data:a,x,z});
  });
  storeRefs.pads.forEach(p=>p.visible=settings.mode==='teams');storeRefs.ffaPad.visible=settings.mode!=='teams';
}
let menuCart=null;
function showMenuCart(on){if(on&&!menuCart){menuCart=buildCart();menuCart.position.set(COLS/2+1.05,0,PLAZA_Z+2.15);menuCart.rotation.y=-1.2;scene.add(menuCart)}if(menuCart)menuCart.visible=on}
function animActors(dt){for(const a of view.actors){const u=a.g.userData;a.ph+=dt;u.body.position.y=Math.abs(Math.sin(a.ph*2.2))*.05;u.aL.rotation.z=-.2-Math.sin(a.ph*2.2)*.15;u.aR.rotation.z=.2+Math.sin(a.ph*2.2)*.15;
  if(a.cheer){u.aL.rotation.x=-2.6+Math.sin(a.ph*8)*.3;u.aR.rotation.x=-2.6-Math.sin(a.ph*8)*.3;u.body.position.y=Math.abs(Math.sin(a.ph*6))*.25}else{u.aL.rotation.x=0;u.aR.rotation.x=0}}}

/* camera */
function updateCam(dt){
  const inside=cam.mode==='play'||cam.mode==='reveal';if(storeRefs.facade&&storeRefs.facade[0].visible===inside)storeRefs.facade.forEach(o=>o.visible=!inside);
  let tx,ty,tz,d,pt,k=Math.min(1,dt*5),yaw=null;
  const p=me();
  if(cam.mode==='play'&&p&&!p.out&&S.phase!=='reveal'){tx=p.x;ty=p.z+1.1;tz=p.y;d=cam.dist;pt=cam.pitch;k=Math.min(1,dt*9);
    if(!S||!S.paused){const t=(keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0),u=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);cam.yaw+=t*dt*2.4;cam.pitch=clamp(cam.pitch+u*dt*1.4,.15,1.25)}}
  else if(cam.mode==='play'){tx=COLS/2;ty=0;tz=ROWS/2-4;d=32;pt=.95;cam.yaw+=dt*.05}
  else if(cam.mode==='reveal'){tx=COLS/2;ty=0;tz=ROWS/2-4.5;d=35;pt=1.0;yaw=0}
  else if(cam.mode==='fitting'){tx=STUDIO[0];ty=1.15;tz=STUDIO[2];d=4.4;pt=.12;yaw=0}
  else if(cam.mode==='results'){tx=COLS/2+4.2;ty=1.1;tz=PLAZA_Z+1.5;d=10;pt=.2;yaw=0}
  else if(cam.mode==='lobby'){tx=COLS/2;ty=1.1;tz=PLAZA_Z+1.5;d=11;pt=.2;yaw=0}
  else if(cam.mode==='menu'){tx=COLS/2+3.4;ty=1.1;tz=PLAZA_Z+1.6;d=9;pt=.18;yaw=0}
  else{tx=COLS/2;ty=1.3;tz=PLAZA_Z+1.5;d=12;pt=.16;yaw=Math.sin(clock*.2)*.25}
  if(yaw!=null)cam.yaw+=(yaw-cam.yaw)*Math.min(1,dt*3);
  if(!cam.init){cam.tx=tx;cam.ty=ty;cam.tz=tz;cam.d=d;cam.pt=pt;cam.init=true}
  cam.tx+=(tx-cam.tx)*k;cam.ty+=(ty-cam.ty)*k;cam.tz+=(tz-cam.tz)*k;cam.d+=(d-cam.d)*k;cam.pt+=(pt-cam.pt)*k;
  const cp=Math.cos(cam.pt)*cam.d;
  let ox=Math.sin(cam.yaw)*cp,oy=Math.sin(cam.pt)*cam.d,oz=Math.cos(cam.yaw)*cp,f=1;
  if(cam.mode==='play'&&me()&&!me().out){for(let t=.12;t<=1;t+=.04){const x=cam.tx+ox*t,y=cam.ty+oy*t,z=cam.tz+oz*t,c=tileAt(Math.floor(x),Math.floor(z));const hh=Math.floor(z)>=X_ROW&&c==='#'?.6:tileH(c);if(y<hh+.25){f=Math.max(.3,t-.06);break}}}
  cam.f=(cam.f||1)+(f-(cam.f||1))*(f<(cam.f||1)?.5:Math.min(1,dt*3));
  camera.position.set(cam.tx+ox*cam.f,cam.ty+oy*cam.f,cam.tz+oz*cam.f);
  camera.lookAt(cam.tx,cam.ty,cam.tz);
  aimSun(cam.tx,cam.tz);
}

/* product markers: a floating icon over every run of shelf stock, big and bouncing when it's on your list */
const markers=[];
function markerMat(t){
  return G('mk'+t,()=>{const c=document.createElement('canvas');c.width=256;c.height=300;const g=c.getContext('2d');
    const tex=new THREE.CanvasTexture(c);
    const draw=img=>{g.clearRect(0,0,256,300);
      g.fillStyle='rgba(34,36,47,.25)';g.beginPath();g.arc(128,124,108,0,TAU);g.fill();
      g.fillStyle='#FFF6E8';g.strokeStyle='#3B2348';g.lineWidth=12;g.beginPath();g.arc(128,116,104,0,TAU);g.fill();g.stroke();
      g.beginPath();g.moveTo(104,214);g.lineTo(128,250);g.lineTo(152,214);g.closePath();g.fillStyle='#3B2348';g.fill();
      if(img)g.drawImage(img,40,28,176,176);
      const nm=ITEMS[t].name;g.font='800 '+(nm.length>11?30:36)+'px Fredoka,Nunito,sans-serif';const w=Math.min(250,g.measureText(nm).width+28);
      g.fillStyle='#3B2348';g.beginPath();g.roundRect(128-w/2,252,w,46,18);g.fill();g.fillStyle='#FFFFFF';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,128,276);
      tex.needsUpdate=true};
    draw(null);const img=new Image();img.onload=()=>draw(img);img.src=iconURL(t,0);
    return new THREE.SpriteMaterial({map:tex,depthWrite:false,transparent:true})});
}
function buildMarkers(){
  for(const t of Object.keys(STOCK)){
    const seen=new Set();
    for(const [x,y] of STOCK[t]){const k=x+','+y;if(seen.has(k))continue;
      // collect a horizontal run, split long runs every 4 tiles
      let x1=x;while(MAP2ITEM[tileAt(x1+1,y)]===t&&x1-x<3)x1++;
      for(let i=x;i<=x1;i++)seen.add(i+','+y);
      const s=new THREE.Sprite(markerMat(t).clone());s.renderOrder=5;
      const top=tileH(tileAt(x,y));s.position.set((x+x1+1)/2,top+.75,y+.5);s.userData={t,base:top+.75,ph:Math.random()*6};
      scene.add(s);markers.push(s)}
  }
}
function updMarkers(){
  const on=S&&(cam.mode==='play'||cam.mode==='reveal');const p=on&&me();
  for(const m of markers){
    m.visible=!!on;if(!on)continue;
    const t=m.userData.t,e=p&&p.list.find(e=>e.type===t),need=!!e&&e.got<e.qty,done=!!e&&!need;
    const sc=need?.95:.55;m.scale.set(sc,sc*300/256,1);
    const near=camera.position.distanceTo(m.position)<5.5;
    m.material.opacity=need?1:near?0:done?.25:.6;m.material.depthTest=!need;m.renderOrder=need?10:5;
    m.position.y=m.userData.base+(need?.35+Math.abs(Math.sin(clock*3+m.userData.ph))*.18:0);
  }
}
/* ================= screens + HUD ================= */
const prefs=Object.assign({sound:1,sens:1,shadows:1},store.get('gg-prefs',{}));
let screen='',history_=[],localPid='me';
const lobby={players:[],code:null};
function show(id,push){
  if(push&&screen)history_.push(screen);
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));screen=id;
  cam.mode={title:'title',splash:'title',menu:'menu',howto:'menu',host:'menu',join:'menu',settings:'menu',credits:'menu',fitting:'fitting',lobby:'lobby',loading:'lobby',intro:'reveal',hud:'play',results:'results',final:'results',pause:'play'}[id]||'title';
  if(id==='lobby'||id==='results'||id==='final')renderLobbyActors();
  const menuish=['menu','howto','host','join','settings','credits'].includes(id);if(menuish){setActors([{pid:'me',char:profile.char,hat:profile.hat,team:null}]);view.actors[0].g.rotation.y=.5}showMenuCart(menuish);if(menuish){storeRefs.pads.forEach(p=>p.visible=false);storeRefs.ffaPad.visible=false}
  if(id==='results'||id==='final'||id==='lobby'){floats.length=0}
  if(id==='fitting')openFitting();
  if(id!=='hud'&&document.pointerLockElement)document.exitPointerLock();
}
function goBack(){const p=history_.pop()||'menu';show(p)}
function toast(t,ms){const el=$('toast');el.textContent=t;el.style.display='inline-flex';clearTimeout(toast.h);toast.h=setTimeout(()=>el.style.display='none',ms||2200)}
const deptTag=d=>`<span class="dept" style="background:${DEPTS[d].sign}">${d}</span>`;
const nameOf=r=>r.name||CHAR[r.char].name;

/* ---------- menu wiring ---------- */
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{initAudio();sfx.pick();const g=b.dataset.go;g==='back'?goBack():show(g,true)});
$('nameIn').value=profile.name;$('nameIn').oninput=e=>{profile.name=e.target.value.trim().slice(0,12);saveProfile()};
function syncHostOpts(){
  document.querySelectorAll('#host .opt').forEach(o=>o.classList.toggle('sel',o.dataset.mode===settings.mode));
  document.querySelectorAll('#host .seg').forEach(s=>s.querySelectorAll('.btn').forEach(b=>b.classList.toggle('sel',String(settings[s.dataset.set])===b.dataset.v)));
}
document.querySelectorAll('#host .opt').forEach(o=>o.onclick=()=>{settings.mode=o.dataset.mode;saveSettings();syncHostOpts();sfx.pick()});
document.querySelectorAll('#host .seg .btn').forEach(b=>b.onclick=()=>{settings[b.parentNode.dataset.set]=+b.dataset.v;saveSettings();syncHostOpts();sfx.pick()});
syncHostOpts();
function syncPrefs(){document.querySelectorAll('[data-pref]').forEach(s=>s.querySelectorAll('.btn').forEach(b=>b.classList.toggle('sel',String(prefs[s.dataset.pref])===b.dataset.v)));renderer.shadowMap.enabled=!!prefs.shadows;sun.castShadow=!!prefs.shadows}
document.querySelectorAll('[data-pref] .btn').forEach(b=>b.onclick=()=>{prefs[b.parentNode.dataset.pref]=+b.dataset.v;store.set('gg-prefs',prefs);syncPrefs();scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})});
syncPrefs();
const _beep=beep;beep=function(){if(prefs.sound)_beep.apply(null,arguments)};

/* ---------- fitting room ---------- */
let fitTab='char',fitSel={char:profile.char,hat:profile.hat},fitActor=null;
function openFitting(){fitSel={char:profile.char,hat:profile.hat};renderFit();placeFitActor()}
function placeFitActor(){if(fitActor)scene.remove(fitActor);fitActor=buildShopper(CHAR[fitSel.char],fitSel.hat,'#F7B733');fitActor.userData.ring.visible=false;fitActor.position.set(STUDIO[0]-.9,.42,STUDIO[2]);fitActor.rotation.y=.35;scene.add(fitActor)}
function renderFit(){
  document.querySelectorAll('#fitTabs .t').forEach(t=>t.classList.toggle('sel',t.dataset.tab===fitTab));
  const g=$('fitGrid');
  if(fitTab==='char')g.innerHTML=CHARS.map(c=>`<div class="cell${c.id===fitSel.char?' sel':''}" data-id="${c.id}"><img src="${portraitURL(c.id,fitSel.hat)}" alt="">${c.name}</div>`).join('');
  else g.innerHTML=HATS.map(h=>`<div class="cell${h.id===fitSel.hat?' sel':''}" data-id="${h.id}"><img src="${portraitURL(fitSel.char,h.id)}" alt="">${h.name}</div>`).join('');
  g.querySelectorAll('.cell').forEach(c=>c.onclick=()=>{fitSel[fitTab]=c.dataset.id;sfx.pick();renderFit();placeFitActor()});
  const h=HATS.find(h=>h.id===fitSel.hat);
  $('fitDesc').innerHTML=`<b>${CHAR[fitSel.char].name} in a ${h.name.toLowerCase()}</b>${esc(h.desc)}`;
  const same=fitSel.char===profile.char&&fitSel.hat===profile.hat;$('equip').textContent=same?'Equipped':'Equip';$('equip').disabled=same;
}
document.querySelectorAll('#fitTabs .t').forEach(t=>t.onclick=()=>{if(t.classList.contains('off'))return;fitTab=t.dataset.tab;renderFit()});
$('equip').onclick=()=>{profile.char=fitSel.char;profile.hat=fitSel.hat;saveProfile();sfx.score();renderFit();
  const me_=lobby.players.find(p=>p.pid===localPid);if(me_){me_.char=profile.char;me_.hat=profile.hat;if(net.mode==='client')netSend({t:'look',char:profile.char,hat:profile.hat});else lobbyChanged()}};
$('lobbyFit').onclick=()=>show('fitting',true);

/* ---------- lobby ---------- */
const isHost=()=>net.mode!=='client';
function myLobbyName(){return profile.name||CHAR[profile.char].name}
function balanceTeam(){const c=[0,0,0];lobby.players.forEach(p=>{if(p.team!=null)c[p.team]++});return c.indexOf(Math.min(...c))}
function addPlayer(r){r.team=r.team??balanceTeam();lobby.players.push(r);return r}
function addBot(){if(lobby.players.length>=8)return;const used=new Set(lobby.players.map(p=>p.char));const c=CHARS.find(c=>!used.has(c.id))||pick(CHARS);
  addPlayer({pid:'b'+(nextId++),name:c.name,char:c.id,hat:c.hat,bot:true,ready:true})}
function removeBot(){for(let i=lobby.players.length-1;i>=0;i--)if(lobby.players[i].bot){lobby.players.splice(i,1);return}}
function openLobbyHost(){
  localPid='me';lobby.players=[];lobby.code=null;
  addPlayer({pid:'me',name:myLobbyName(),char:profile.char,hat:profile.hat,host:true,ready:true});
  for(let i=0;i<5;i++)addBot();
  show('lobby');history_=['menu'];lobbyChanged();netHost();
}
$('openLobby').onclick=()=>{initAudio();openLobbyHost()};
$('botPlus').onclick=()=>{addBot();lobbyChanged()};$('botMinus').onclick=()=>{removeBot();lobbyChanged()};
document.querySelectorAll('[data-cycle]').forEach(el=>el.onclick=()=>{if(!isHost())return;const k=el.dataset.cycle;
  const opts={mode:['teams','ffa'],rounds:[1,3,5],length:[120,180,240],listSize:[4,6,8]}[k];settings[k]=opts[(opts.indexOf(settings[k])+1)%opts.length];saveSettings();syncHostOpts();sfx.pick();lobbyChanged()});
$('invite').onclick=()=>{if(!lobby.code)return toast('Online play needs the game page at inanoglu.net/grocery-gang');
  const url=location.origin+location.pathname+'?join='+lobby.code;try{navigator.clipboard.writeText(url);toast('Invite link copied')}catch(e){toast(url,5000)}};
$('leaveLobby').onclick=()=>{netLeave();show('menu')};
$('startBtn').onclick=()=>{if(isHost())startMatch();else{const m=lobby.players.find(p=>p.pid===localPid);if(m){m.ready=!m.ready;netSend({t:'ready',v:m.ready});renderLobby()}}};
function lobbyChanged(){renderLobby();renderLobbyActors();if(net.mode==='host')netBroadcast({t:'lobby',players:lobby.players,settings,code:lobby.code})}
function renderLobby(){
  const n=lobby.players.length;$('partyLbl').textContent=`Party · ${n} of 8 shoppers`;
  $('codeTxt').textContent=lobby.code?lobby.code.slice(0,3)+'-'+lobby.code.slice(3):(net.mode==='connecting'?'…':'OFFLINE');
  $('sMode').textContent=settings.mode==='teams'?'Teams':'Free-for-all';$('sRounds').textContent=settings.rounds;$('sLen').textContent=fmtT(settings.length);$('sList').textContent=settings.listSize+' items';
  $('sBots').textContent=lobby.players.filter(p=>p.bot).length;$('botCtl').style.display=isHost()?'flex':'none';
  const host=isHost(),me_=lobby.players.find(p=>p.pid===localPid);
  $('startBtn').textContent=host?'Start match':(me_&&me_.ready?'Ready!':'Ready up');$('startBtn').className='btn '+(host?'coral':me_&&me_.ready?'green':'mustard');
  const notReady=lobby.players.filter(p=>!p.ready&&!p.bot).length;
  $('lobbyStatus').textContent=host?(net.status||'')+(notReady?` ${notReady} not ready.`:''):'Waiting for the host to start';
}
function renderLobbyActors(){
  if(screen==='lobby')setActors(lobby.players.map(p=>({pid:p.pid,char:p.char,hat:p.hat,team:p.team})));
}
function lobbyTags(){
  const el=$('tags');if(screen!=='lobby'){if(el.innerHTML)el.innerHTML='';return}
  const v=new THREE.Vector3(),W=innerWidth,H=innerHeight;let html='';
  let ti=0;for(const a of view.actors){const p=lobby.players.find(q=>q.pid===a.data.pid);if(!p)continue;v.set(a.x,2.05+(ti++%2)*.42,a.z).project(camera);
    html+=`<div class="tag" style="left:${(v.x+1)/2*W}px;top:${(1-v.y)/2*H}px">${p.ready||p.bot?'<span class="ok">✓</span> ':''}${esc(p.name)}${p.pid===localPid?'<span class="you">YOU</span>':''}${p.host?'<span class="hst">HOST</span>':''}${p.bot?'<span class="hst" style="background:#9A6B47">BOT</span>':''}</div>`}
  if(settings.mode==='teams')TEAMS.forEach((t,i)=>{v.set(COLS/2+(i-1)*4.6,0,PLAZA_Z+3.7).project(camera);
    html+=`<div class="padlbl" data-team="${i}" style="left:${(v.x+1)/2*W}px;top:${(1-v.y)/2*H}px"><i class="shape ${t.shape}" style="background:${t.color}"></i>${t.name}</div>`});
  if(el._h!==html){el.innerHTML=html;el._h=html;el.querySelectorAll('.padlbl').forEach(d=>d.onclick=()=>pickTeam(+d.dataset.team))}
}
function pickTeam(t){const m=lobby.players.find(p=>p.pid===localPid);if(!m||m.team===t)return;sfx.pick();
  if(net.mode==='client')netSend({t:'team',v:t});else{m.team=t;lobbyChanged()}}

/* ---------- match flow (host) ---------- */
const LIGHT_ORDER=['noon','golden','night'];
const TIPS=["Carts are shared: anyone can push yours, but they don't get your groceries' points.","Throw it over the green line. Fragile things land badly.","Banana peels are not decoration.","Teammates can see your list. Rivals can't.","Get out the door before the timer ends for +100.","Wrong items cost points. Read the list."];
function startMatch(){
  if(settings.mode==='teams'){const c=[0,0,0];lobby.players.forEach(p=>c[p.team]++);if(c.some(x=>x===0)&&lobby.players.length>=3){lobby.players.forEach((p,i)=>p.team=i%3)}}
  match.roster=lobby.players.map(p=>({pid:p.pid,name:p.name,char:p.char,hat:p.hat,team:p.team,bot:p.bot,remote:p.remote}));
  match.history=[];match.points={};match.totals={};match.votes={};
  beginRound(1);
}
function beginRound(n){
  const lists=makeLists(match.roster),light=LIGHT_ORDER[(n-1)%3],tip=pick(TIPS);
  const msg={t:'round',n,lists,light,tip,roster:match.roster,settings};
  if(net.mode==='host')netBroadcast(msg);
  applyRound(msg);
}
function applyRound(m){
  Object.assign(settings,m.settings);match.roster=m.roster;
  show('loading');
  setTimeout(()=>{
    clearWorld();startRound(m.roster,m.n,m.lists,m.light);setLighting(m.light);
    if(net.mode==='client'){S.beans.forEach(b=>b.bot=null)}
    fillIntro(m);show('intro');setActors([]);
    cam.yaw=0;cam.pitch=.62;
  },1100);
}
function fillIntro(m){
  $('introRound').textContent=`ROUND ${m.n} OF ${S.rounds}`;
  const p=me();
  $('introList').innerHTML=p?p.list.map(e=>`<div class="li"><img src="${iconURL(e.type,0)}" alt="">${e.qty>1?e.qty+' × ':''}${ITEMS[e.type].name}${deptTag(ITEMS[e.type].dept)}</div>`).join(''):'<p class="note">Spectating</p>';
  $('introLine').textContent=`${S.beans[0].list.reduce((a,e)=>a+e.qty,0)} items. ${Math.round(S.length/60)} minutes. No running.`;
  $('introTip').textContent='Tip: '+m.tip;
  $('introVs').innerHTML=S.mode==='teams'?TEAMS.map(t=>`<div class="pill" style="background:${t.color};color:#fff">${S.beans.filter(b=>b.team===t.id).map(b=>`<img src="${portraitURL(b.char,b.hat)}" alt="">`).join('')}${t.name}</div>`).join(''):
    `<div class="pill">${S.beans.length} shoppers, every one for themselves</div>`;
}

/* ---------- HUD ---------- */
const hudCache={};
function setHTML(id,h){if(hudCache[id]!==h){hudCache[id]=h;$(id).innerHTML=h}}
function statusCircle(e,held){if(e.got>=e.qty)return `<span class="st ${e.dmg?'dm':'ok'}">${e.dmg?'+50':'✓'}</span>`;if(held)return '<span class="st held">HELD</span>';return `<span class="st">${e.qty>1?e.got+'/'+e.qty:''}</span>`}
let feedOrder=[];
function feed(text,pid){if(!S)return;S.feed.push({text,t:0,pid});if(net.mode==='host')evq.push(['f',text,pid])}
const floats=[];
function float(x,y,text,col,size,isSay){floats.push({x,y,z:1.6,text,col,size:size||1,t:0,say:isSay});if(net.mode==='host'&&!isSay)evq.push(['t',x,y,text,col,size])}
function say(p,text){if(p===me())float(p.x,p.y,text,'#3B2348',1,true);else if(net.mode==='host'&&p.remote)netTo(p.pid,{t:'say',text})}
let bannerT=0;
function banner(t,s,dur){const b=$('banner');b.querySelector('.b').textContent=t;b.querySelector('.s').textContent=s||'';b.querySelector('.s').style.display=s?'inline-block':'none';b.style.display='block';bannerT=dur||2.2;
  const bb=b.querySelector('.b');bb.style.animation='none';void bb.offsetWidth;bb.style.animation=''}
function hintList(t){const p=me();if(!p)return;if(!p.list.some(e=>e.type===t&&e.got<e.qty))say(p,'Not on your list');}
function updFloats(dt){
  const el=$('floats'),v=new THREE.Vector3(),W=innerWidth,H=innerHeight;let h='';
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;if(f.t>1.4){floats.splice(i,1);continue}
    v.set(f.x,f.z+f.t*.8,f.y).project(camera);if(v.z>1)continue;
    h+=`<div class="float${f.say?' say':''}" style="left:${(v.x+1)/2*W}px;top:${(1-v.y)/2*H}px;color:${f.col};font-size:${f.say?16:26*f.size}px;opacity:${Math.min(1,(1.4-f.t)*3)}">${esc(f.text)}</div>`}
  if(el._h!==h){el.innerHTML=h;el._h=h}
}
function updHUD(dt){
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.display='none'}
  if(!S)return;
  if(screen==='intro'){const c=Math.ceil(S.reveal);const txt=S.reveal<3.05&&S.phase==='reveal'?String(c):'';if($('introCount').textContent!==txt){$('introCount').textContent=txt;if(txt)sfx.tick()}
    if(S.phase==='play'){show('hud');banner('Go!','',1)}return}
  if(screen!=='hud'&&screen!=='pause')return;
  const p=me();
  const t=$('hTime'),tt=fmtT(S.time);if(t.textContent!==tt){t.textContent=tt;if(S.time<=10&&S.time>0&&S.phase==='play')sfx.tick()}t.classList.toggle('hot',S.time<=20);
  setHTML('hRound',`ROUND ${S.round}/${S.rounds}`);
  if(p){
    const heldT=p.hold?p.hold.type:null;
    setHTML('hList',p.list.map(e=>`<div class="li${e.got>=e.qty?' done':''}"><img src="${iconURL(e.type,0)}" alt=""><span class="nm">${e.qty>1?e.qty+'× ':''}${ITEMS[e.type].name}<small class="dp" style="color:${DEPTS[ITEMS[e.type].dept].sign}">${ITEMS[e.type].dept}</small></span>${e.got<e.qty?`<i class="arr" data-t="${e.type}">➤</i>`:''}${statusCircle(e,heldT===e.type&&p.hold.owner===p.pid)}</div>`).join('')+(p.list.every(e=>e.got>=e.qty)?'<div class="li" style="color:var(--green)">List done. Get out!</div>':''));
    setHTML('hScore',String(p.score));
    // arrows toward the nearest shelf for each item still needed
    document.querySelectorAll('#hList .arr').forEach(a=>{const st=nearestOf(p,STOCK[a.dataset.t]);if(!st)return;const dx=st[0]+.5-p.x,dy=st[1]+.5-p.y,d=Math.hypot(dx,dy);
      const ang=Math.atan2(dx,dy)-(cam.yaw+Math.PI);a.style.transform=`rotate(${(-ang*180/Math.PI)-90}deg)`;a.style.opacity=d<1.6?.3:1;a.title=Math.round(d)+' m'});
    // what E will do right now
    let pr='';if(!p.out&&S.phase==='play'&&p.stun<=0){const [fx,fy]=frontTile(p),st=MAP2ITEM[tileAt(fx,fy)];
      if(p.cart)pr=st?'Put '+ITEMS[st].name+' in cart':'Let go of cart';
      else if(p.hold)pr=cartInFront(p)?'Put in cart':'';
      else if(floorItemNear(p))pr='Pick up '+ITEMS[floorItemNear(p).it.type].name;
      else if(cartInFront(p)&&!cartInFront(p).pusher)pr='Push cart';
      else if(st){const need=p.list.some(e=>e.type===st&&e.got<e.qty);pr='Grab '+ITEMS[st].name+(need?'':' (not on your list)')}}
    setHTML('hPrompt',pr?`<kbd>E</kbd>${esc(pr)}`:'');$('hPrompt').style.display=pr?'inline-flex':'none';
    if(p.hold){const info=ITEMS[p.hold.type],own=p.hold.owner===p.pid,on=own&&p.list.some(e=>e.type===p.hold.type&&e.got<e.qty);
      setHTML('hHeld',`<img src="${iconURL(p.hold.type,p.hold.dmg)}" alt=""><div><b>${info.name}${p.hold.dmg?' (damaged)':''}</b><small style="color:${on?'var(--green)':'var(--red)'}">${on?'On your list':own?'Not on your list':'Not yours: no points'}</small></div>`);$('hHeld').style.display='flex'}
    else if(p.cart){const mine=p.cart.items.length;setHTML('hHeld',`<div style="padding:4px 8px"><b>Pushing a cart</b><small>${mine} item${mine===1?'':'s'} inside. Roll it over the line.</small></div>`);$('hHeld').style.display='flex'}
    else $('hHeld').style.display='none';
    const ctr=p.out?'':p.cart?'<span class="pill"><kbd>E</kbd>Grab into cart</span><span class="pill"><kbd>Q</kbd>Let go</span>':p.hold?'<span class="pill"><kbd>R</kbd>Throw</span><span class="pill"><kbd>Q</kbd>Drop</span><span class="pill"><kbd>F</kbd>Shove</span>':'<span class="pill"><kbd>E</kbd>Grab</span><span class="pill"><kbd>F</kbd>Shove</span><span class="pill"><kbd>Tab</kbd>Lists</span>';
    setHTML('hCtrls',ctr);
    const pow=$('hPow');pow.style.display=p.throwing&&p.hold?'block':'none';if(p.throwing)pow.firstChild.style.width=(p.power*100)+'%';
    const go=$('hGo');
    if(!p.out&&(p.hold||(p.cart&&p.cart.items.length))){go.style.display='inline-flex';go.textContent=`Checkout ${Math.max(0,Math.round(K_ROW-p.y))} m ↓`}
    else if(!p.out&&(S.time<25||p.list.every(e=>e.got>=e.qty))){go.style.display='inline-flex';go.textContent=`Exit ${Math.max(0,Math.round(X_ROW-p.y))} m ↓`;go.style.background='var(--coral)'}
    else go.style.display='none';
    if(go.textContent.startsWith('Check'))go.style.background='var(--green)';
    $('hPor').src=portraitURL(p.char,p.hat);setHTML('hName',esc(p.name)+(S.mode==='teams'?` <i class="shape ${TEAMS[p.team].shape}" style="background:${TEAMS[p.team].color};width:14px;height:14px"></i>`:''));
    const mates=S.mode==='teams'?S.beans.filter(b=>b!==p&&b.team===p.team):[];
    setHTML('hMates',mates.map(b=>{const g=b.list.reduce((a,e)=>a+Math.min(e.got,e.qty),0),u=b.list.reduce((a,e)=>a+e.qty,0);return `<span class="pill"><i style="background:${b.out?'var(--green)':b.stun>0||b.slip>0?'var(--red)':'#fff'}"></i>${esc(b.name)} ${b.out?'out':g+'/'+u}</span>`}).join(''));
    if(S.time<=20&&S.time>19.9&&!p.out&&!hudCache.getout){hudCache.getout=1;banner('Get out!','20 seconds left')}
  }
  if(S.mode==='teams'){const tot=[0,1,2].map(t=>S.beans.filter(b=>b.team===t).reduce((a,b)=>a+b.score,0));
    setHTML('hTeams',TEAMS.map(t=>`<span class="pill" style="background:${t.color};color:#fff">${t.name.replace('Team ','')} <b>${tot[t.id]}</b></span>`).join(''))}
  else{const top=S.beans.slice().sort((a,b)=>b.score-a.score).slice(0,3);setHTML('hTeams',top.map((b,i)=>`<span class="pill">${i+1}. ${esc(b.name)} <b>${b.score}</b></span>`).join(''))}
  setHTML('hFeed',S.feed.slice(-5).map(f=>`<span class="pill" style="opacity:${Math.min(1,(7-f.t)*1.5)}">${esc(f.text)}</span>`).join(''));
  // Tab overlay
  const L=$('lists');
  if(keys.has('Tab')&&p){L.style.display='flex';
    const groups=S.mode==='teams'?S.beans.filter(b=>b.team===p.team):[p];
    let h=groups.map(b=>`<div class="card"><h4>${esc(b.name)}${b===p?' (you)':''}</h4>${b.list.map(e=>`<div class="li"><img src="${iconURL(e.type,0)}" alt="" style="width:26px;height:26px"> <span class="nm">${ITEMS[e.type].name}</span>${statusCircle(e,false)}</div>`).join('')}</div>`).join('');
    if(S.mode==='teams')h+=TEAMS.filter(t=>t.id!==p.team).map(t=>`<div class="card" style="background:${t.color};color:#fff"><h4>${t.name}</h4><div class="secret">Their lists are secret</div></div>`).join('');
    setHTML('lists',h)}else L.style.display='none';
}

/* ---------- results ---------- */
function receiptHTML(s,res){
  const ts=t=>t==null?'--:--':fmtT(t);
  const lines=s.lines.map(l=>{const nm=l.type==='exit'?'Out the door':ITEMS[l.type].name;return `<div class="ln${l.pts<0?' neg':''}"><span>${ts(l.t)}</span><span>${nm}<br><small>${l.tag}</small></span><span>${l.pts>0?'+':''}${l.pts||'0'}</span></div>`}).join('');
  return `<div class="receipt"><div class="c big">CART BLANCHE</div><div class="c">ROUND ${res.round} OF ${res.rounds} · ${esc(s.name)}</div><hr>${lines||'<div class="c">Nothing scanned</div>'}<hr>
    <div class="ln"><span></span><span>List ${s.got} of ${s.units}</span><span></span></div>${s.full?'<div class="ln"><span></span><span>Full list bonus</span><span>+200</span></div>':''}
    <hr><div class="ln tot"><span></span><span>TOTAL</span><span>${s.score}</span></div><div class="bars"></div><div class="c">THANK YOU FOR SHOPPING CHAOTICALLY</div></div>`;
}
function showRoundResults(res){
  if(net.mode==='host')netBroadcast({t:'res',res,points:match.points,totals:match.totals});
  renderResults(res);
}
function renderResults(res){
  const mine=res.shoppers.find(s=>s.pid===localPid)||res.shoppers[0];
  const order=res.shoppers.slice().sort((a,b)=>b.score-a.score),rank=order.indexOf(mine)+1,ord=n=>n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th');
  let right=`<div class="rank card"><div class="big">${ord(rank)}<small> of ${order.length}</small></div><p style="font-weight:800;margin-top:6px">${mine.out!=null?'Out the door in '+fmtT(mine.out)+'.'+String(Math.floor(mine.out*10)%10):'Didn\'t make it out'}</p>
    <div class="bk"><div style="background:#DDF5E6">INTACT<b>${mine.intact}</b></div><div style="background:#FDEBC0">DAMAGED<b>${mine.damaged}</b></div><div style="background:#FADAD5">WRONG<b>${mine.wrong}</b></div></div>`;
  if(res.mode==='teams'){const w=res.order[0],tie=res.teamTotals[res.order[1]]===res.teamTotals[w];right+=`<h3 class="h" style="font-size:22px">${tie?'A tie at the top':TEAMS[w].name+' wins the round'}</h3><div class="teams">${res.order.map((t,i)=>`<div class="trow" style="background:${TEAMS[t].color}">${i===0?'<span class="crown">♛</span>':''}${TEAMS[t].name}<b>${res.teamTotals[t]}</b></div>`).join('')}</div>`}
  else right+=`<div class="teams stand">${order.slice(0,5).map((s,i)=>`<div class="trow">${i+1}. ${esc(s.name)}<b>${s.score}</b></div>`).join('')}</div>`;
  right+=standingsHTML(res.mode);
  const last=res.round>=res.rounds;
  right+=`<div style="margin-top:16px;display:flex;gap:10px;justify-content:flex-end">${isHost()?`<button class="btn coral" id="nextBtn">${last?'Final results':'Next round'}</button>`:'<span class="note">Waiting for the host…</span>'}</div></div>`;
  $('resWrap').innerHTML=receiptHTML(mine,res)+right;
  if($('nextBtn'))$('nextBtn').onclick=()=>{if(last)showFinal();else beginRound(res.round+1)};
  show('results');
  setActors(order.slice(0,3).map(s=>({pid:s.pid,char:s.char,hat:s.hat,team:null})));clearWorld();view.actors.forEach((a,i)=>{a.cheer=i===0;a.g.position.x=COLS/2-1.2+[0,-1.6,1.6][i];a.g.position.z=PLAZA_Z+2;a.g.position.y=[.5,.25,.1][i]});
  setLighting('noon');sfx.win();
}
function standingsHTML(mode){
  const st=standings(),max=Math.max(...st.map(s=>s.pts),1);
  const name=k=>mode==='teams'?TEAMS[k].name:esc((match.roster.find(r=>r.pid===k)||{}).name||'?');
  return `<h3 class="h" style="font-size:18px;margin-top:14px">Match standings</h3><div class="teams stand">${st.slice(0,mode==='teams'?3:4).map(s=>`<div class="trow"${mode==='teams'?` style="background:${TEAMS[s.k].color};color:#fff"`:''}>${name(s.k)}<span class="dots" style="margin-left:auto">${Array.from({length:Math.min(max,12)},(_,i)=>`<i class="${i<s.pts?'on':''}"></i>`).join('')}</span><b style="margin-left:8px">${s.pts}</b></div>`).join('')}</div>`;
}
function showFinal(){
  if(net.mode==='host')netBroadcast({t:'final',points:match.points,totals:match.totals,history:match.history});
  renderFinal();
}
function renderFinal(){
  const mode=match.history[0].mode,st=standings(),w=st[0];
  const wname=mode==='teams'?TEAMS[w.k].name:esc((match.roster.find(r=>r.pid===w.k)||{}).name);
  const aw=awards();
  const votes=Object.values(match.votes||{});
  $('finWrap').innerHTML=`<div class="card" style="padding:24px;max-width:480px"><div class="winner"><div class="note" style="letter-spacing:.2em">MATCH WINNER</div><div class="logo">${wname}</div><p style="font-weight:800;margin-top:14px">${w.pts} points${st[1]&&st[1].pts===w.pts?' · won the tiebreak on total score ('+w.total+')':''}</p></div>${standingsHTML(mode)}
    <div class="votes"><button class="btn coral" id="again">One more shop${votes.length?' ('+votes.filter(v=>v==='again').length+')':''}</button><button class="btn" id="toLobby">Back to lobby${votes.length?' ('+votes.filter(v=>v==='lobby').length+')':''}</button></div></div>
    <div><h3 class="h" style="font-size:26px;margin-bottom:10px;color:var(--cream);-webkit-text-stroke:1.5px var(--plum);paint-order:stroke fill">Aisle awards</h3><div class="awards">${aw.map(a=>`<div class="award card"><img src="${portraitURL(a.who.char,a.who.hat)}" alt=""><div><h4>${a.title}</h4><b>${esc(a.who.name)}</b><small>${a.line}</small></div></div>`).join('')}</div></div>`;
  $('again').onclick=()=>vote('again');$('toLobby').onclick=()=>vote('lobby');
  show('final');
  const team=mode==='teams'?match.roster.filter(r=>r.team===w.k):match.roster.filter(r=>r.pid===w.k);
  clearWorld();setActors(team.map(r=>({pid:r.pid,char:r.char,hat:r.hat,team:null})));view.actors.forEach((a,i)=>{a.cheer=true;a.g.position.x=COLS/2-1.5+(i-(team.length-1)/2)*1.2});
}
function vote(v){
  if(net.mode==='client'){netSend({t:'vote',v});toast('Vote sent');return}
  match.votes[localPid]=v;
  // the host decides once they vote; everyone else's votes are shown as counts
  if(v==='again'){match.history=[];match.points={};match.totals={};match.votes={};beginRound(1)}
  else{if(net.mode==='host')netBroadcast({t:'tolobby'});show('lobby');lobbyChanged()}
}
/* ================= online (host-authoritative over the relay) ================= */
const RELAY=new URLSearchParams(location.search).get('relay')||'wss://aisle-rush-relay.inanoglu.workers.dev';
const net={mode:'off',ws:null,status:'',sendT:0,snapT:0};
const r2=v=>Math.round(v*100)/100;
function wsOpen(code,onMsg,onFail){
  let ws;try{ws=new WebSocket(RELAY+'/room/'+code)}catch(e){onFail();return null}
  let opened=false;
  ws.onopen=()=>{opened=true};
  ws.onmessage=e=>onMsg(e.data);
  ws.onerror=()=>{if(!opened)onFail()};
  ws.onclose=()=>{if(net.ws===ws){if(net.mode==='client'){toast('Lost connection to the host');endOnline();show('menu')}else if(net.mode==='host'){net.mode='off';net.status='Offline: bots only.';lobby.code=null;renderLobby()}}};
  return ws;
}
function genCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
function netHost(tries){
  endOnline();tries=tries||0;
  if(typeof WebSocket==='undefined'){net.status='Offline: bots only.';renderLobby();return}
  const code=genCode();net.mode='connecting';net.status='Opening the store online…';renderLobby();
  const ws=wsOpen(code,raw=>{
    if(raw[0]==='{'){const m=JSON.parse(raw);
      if(m.t==='welcome'){if(!m.host){ws.close();if(tries<3)netHost(tries+1);return}net.mode='host';lobby.code=code;net.status='Share the code to play online.';lobbyChanged();return}
      if(m.t==='leave'){playerLeft(m.id);return}
      return}
    if(raw[0]==='#'){const bar=raw.indexOf('|');let m;try{m=JSON.parse(raw.slice(bar+1))}catch(e){return}hostOnMsg(raw.slice(1,bar),m)}
  },()=>{net.mode='off';net.status='Offline: bots only.';lobby.code=null;renderLobby()});
  net.ws=ws;
}
function endOnline(){const ws=net.ws;net.ws=null;net.mode='off';lobby.code=null;if(ws)try{ws.close()}catch(e){}}
function netLeave(){endOnline()}
function netBroadcast(m){if(net.mode==='host'&&net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m))}
function netTo(id,m){if(net.mode==='host'&&net.ws&&net.ws.readyState===1)net.ws.send('@'+id+'|'+JSON.stringify(m))}
function netSend(m){if(net.mode==='client'&&net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m))}
const inMatch=()=>S&&!(screen==='lobby'||screen==='menu');
function playerLeft(id){
  const i=lobby.players.findIndex(p=>p.pid===id);if(i<0)return;const p=lobby.players[i];lobby.players.splice(i,1);toast(p.name+' left');
  if(S){const b=beanBy(id);if(b){b.bot={};b.remote=null;b.ai={}}const r=match.roster.find(r=>r.pid===id);if(r){r.bot=true;r.remote=null}}
  lobbyChanged();
}
function hostOnMsg(id,m){
  const lp=lobby.players.find(p=>p.pid===id);
  if(m.t==='hello'){
    if(lp)return;
    {const bots=lobby.players.filter(q=>q.bot);if(bots.length&&lobby.players.length>=6)lobby.players.splice(lobby.players.indexOf(bots[bots.length-1]),1)}
    if(lobby.players.length>=8){const bi=lobby.players.findIndex(p=>p.bot);if(bi<0){netTo(id,{t:'full'});return}lobby.players.splice(bi,1)}
    addPlayer({pid:id,name:String(m.name||'Shopper').slice(0,12),char:CHAR[m.char]?m.char:'pip',hat:HATS.some(h=>h.id===m.hat)?m.hat:'none',remote:true,ready:false});
    toast((m.name||'A shopper')+' joined');sfx.go();lobbyChanged();
    netTo(id,{t:'you',pid:id});
    if(inMatch())netTo(id,{t:'busy'});
    return;
  }
  if(!lp&&!(S&&beanBy(id)))return;
  if(m.t==='look'&&lp){lp.char=CHAR[m.char]?m.char:lp.char;lp.hat=HATS.some(h=>h.id===m.hat)?m.hat:lp.hat;lobbyChanged()}
  else if(m.t==='team'&&lp&&m.v>=0&&m.v<3){lp.team=m.v;lobbyChanged()}
  else if(m.t==='ready'&&lp){lp.ready=!!m.v;lobbyChanged()}
  else if(m.t==='vote'){match.votes[id]=m.v;if(screen==='final')renderFinal()}
  else if(S){const b=beanBy(id);if(!b||b.bot)return;
    if(m.t==='in'){b.in.ix=clamp(+m.ix||0,-1,1);b.in.iy=clamp(+m.iy||0,-1,1);if(b.throwing&&typeof m.y==='number')b.yawT=m.y}
    else if(m.t==='a')doAction(b,m.k,m.y);
  }
}
function doAction(b,k,yaw){
  if(!S||S.phase!=='play')return;
  if(k==='grab')interact(b);else if(k==='drop')dropAction(b);else if(k==='shove')b.shoveQ=true;else if(k==='jump')b.jumpQ=.15;
  else if(k==='aim'){if(b.hold&&!b.cart&&!b.out){b.throwing=true;b.power=0;b.powDir=1;if(typeof yaw==='number')b.yawT=yaw}}
  else if(k==='throw'){if(b.throwing){b.throwing=false;if(typeof yaw==='number')b.yawT=b.yaw=yaw;throwItem(b,b.power,b.yawT)}}
  else if(k==='cancel'){b.throwing=false}
}
/* snapshot */
const itS=it=>it?[it.id,it.type,it.dmg,it.owner]:0;
const itR=a=>a?{id:a[0],type:a[1],dmg:a[2],owner:a[3]}:null;
function snapshot(){
  return {t:'s',time:r2(S.time),el:r2(S.elapsed),ph:S.phase,rv:r2(S.reveal),
    b:S.beans.map(b=>[b.pid,r2(b.x),r2(b.y),r2(b.z),r2(b.vx),r2(b.vy),r2(b.yawT),r2(b.stun),r2(b.slip),r2(b.shove),itS(b.hold),b.cart?b.cart.id:0,b.out?1:0,b.score,b.throwing?1:0,r2(b.power),b.list.map(e=>[e.got,e.dmg]),b.moving?1:0,r2(b.kx||0),r2(b.ky||0),r2(b.reachT)]),
    c:S.carts.map(c=>[c.id,r2(c.x),r2(c.y),r2(c.yaw),c.items.map(itS),c.pusher||0,c.owner||0]),
    i:S.items.map(e=>[itS(e.it),r2(e.x),r2(e.y),r2(e.z),e.air?1:0]),
    p:S.peels.map(q=>[q.id,r2(q.x),r2(q.y)]),
    sp:[...S.spills].map(([k,s])=>[k,r2(s.age),s.col]),ev:evq.splice(0)};
}
function applySnap(m){
  if(!S)return;
  S.time=m.time;S.elapsed=m.el;if(S.phase!=='over')S.phase=m.ph;S.reveal=m.rv;
  for(const a of m.b){const b=beanBy(a[0]);if(!b)continue;
    b.tx=a[1];b.ty=a[2];b.tz=a[3];b.vx=a[4];b.vy=a[5];if(!(a[0]===localPid&&b.throwing))b.yawT=a[6];b.stun=a[7];b.slip=a[8];b.shove=a[9];
    const h=itR(a[10]);if(!h)b.hold=null;else if(!b.hold||b.hold.id!==h.id||b.hold.dmg!==h.dmg)b.hold=h;
    b.cartId=a[11];const wasOut=b.out;b.out=!!a[12];if(!wasOut&&b.out&&b.pid===localPid){banner('Out the door!','Waiting for everyone else');sfx.go()}
    if(b.pid===localPid&&a[13]>b.score)sfx.score();else if(b.pid===localPid&&a[13]<b.score)sfx.wrong();
    b.score=a[13];b.throwing=!!a[14];b.power=a[15];a[16].forEach((g,i)=>{if(b.list[i]){b.list[i].got=g[0];b.list[i].dmg=g[1]}});b.moving=!!a[17];b.kx=a[18];b.ky=a[19];b.reachT=a[20];
    if(Math.hypot(b.tx-b.x,b.ty-b.y)>3){b.x=b.tx;b.y=b.ty}}
  const keep=new Map(S.carts.map(c=>[c.id,c]));
  S.carts=m.c.map(a=>{const c=keep.get(a[0])||{id:a[0],x:a[1],y:a[2],vx:0,vy:0};c.tx=a[1];c.ty=a[2];c.yaw=a[3];c.items=a[4].map(itR);c.pusher=a[5]||null;c.owner=a[6]||null;return c});
  S.beans.forEach(b=>{b.cart=b.cartId?S.carts.find(c=>c.id===b.cartId)||null:null});
  const old=new Map(S.items.map(e=>[e.it.id,e]));
  S.items=m.i.map(a=>{const it=itR(a[0]),e=old.get(it.id)||{x:a[1],y:a[2],z:a[3]};e.it=it;e.tx=a[1];e.ty=a[2];e.tz=a[3];e.air=!!a[4];return e});
  S.peels=m.p.map(a=>({id:a[0],x:a[1],y:a[2]}));
  S.spills=new Map(m.sp.map(a=>[a[0],{age:a[1],col:a[2]}]));
  for(const e of m.ev){
    if(e[0]==='e')emit(e[1],e[2],e[3],e[4],e[5],e[6]);
    else if(e[0]==='f')S.feed.push({text:e[1],t:0,pid:e[2]});
    else if(e[0]==='t')float(e[1],e[2],e[3],e[4],e[5]);
    else if(e[0]==='s'&&sfx[e[1]])sfx[e[1]]();
  }
}
function clientStep(dt){
  if(!S)return;const k=Math.min(1,dt*14);
  for(const b of S.beans){turnBean(b,dt);if(b.tx==null)continue;b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k;b.z+=(b.tz-b.z)*k}
  for(const c of S.carts){if(c.tx==null)continue;c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k}
  for(const e of S.items){if(e.tx==null)continue;e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.z+=(e.tz-e.z)*k}
  S.feed.forEach(f=>f.t+=dt);S.feed=S.feed.filter(f=>f.t<7);
  if(S.phase==='reveal')S.reveal-=dt;else if(S.phase==='play')S.time-=dt;
}
/* host: forward sounds to clients */
const NOFWD=new Set(['tick','score','wrong','go','win']);
Object.keys(sfx).forEach(k=>{const f=sfx[k];sfx[k]=function(){if(net.mode==='host'&&S&&S.phase==='play'&&!NOFWD.has(k))evq.push(['s',k]);f()}});
/* client */
function netJoin(code){
  endOnline();code=code.replace(/[^A-Za-z0-9]/g,'').toUpperCase();
  if(code.length<4){$('joinMsg').textContent='That code looks too short.';return}
  if(typeof WebSocket==='undefined'){$('joinMsg').textContent='Online play needs the game page at inanoglu.net/grocery-gang.';return}
  $('joinMsg').textContent='Looking for the store…';net.mode='connecting';
  const ws=wsOpen(code,raw=>{
    let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.t==='welcome'){if(m.host){$('joinMsg').textContent='No store open with that code.';endOnline();return}
      net.mode='client';localPid=m.id;lobby.code=code;ws.send(JSON.stringify({t:'hello',name:myLobbyName(),char:profile.char,hat:profile.hat}));return}
    if(m.t==='hostleft'){toast('The host closed the store');endOnline();S=null;clearWorld();show('menu');return}
    if(m.t==='full'){$('joinMsg').textContent='That party is full.';endOnline();return}
    clientOnMsg(m);
  },()=>{$('joinMsg').textContent='Could not reach the game server.';net.mode='off'});
  net.ws=ws;
}
function clientOnMsg(m){
  if(m.t==='you'){localPid=m.pid;return}
  if(m.t==='lobby'){lobby.players=m.players;Object.assign(settings,m.settings);lobby.code=m.code||lobby.code;if(screen==='join'||screen==='lobby'||(screen==='fitting'&&history_.includes('lobby'))){if(screen!=='fitting')show('lobby');renderLobby();renderLobbyActors()}return}
  if(m.t==='busy'){toast('A round is on. You will join the next match.',4000);return}
  if(m.t==='round'){if(!m.roster.some(r=>r.pid===localPid)){toast('Watching this match. You will join the next one.');}match.history=m.n===1?[]:match.history;applyRound(m);return}
  if(m.t==='s'){applySnap(m);return}
  if(m.t==='res'){match.points=m.points;match.totals=m.totals;match.history.push(m.res);if(S)S.phase='over';renderResults(m.res);return}
  if(m.t==='final'){match.points=m.points;match.totals=m.totals;match.history=m.history;match.votes={};renderFinal();return}
  if(m.t==='tolobby'){S=null;clearWorld();show('lobby');renderLobby();renderLobbyActors();return}
  if(m.t==='say'){const p=me();if(p)float(p.x,p.y,m.text,'#3B2348',1,true)}
}
$('joinBtn').onclick=()=>{initAudio();netJoin($('codeIn').value)};
$('codeIn').onkeydown=e=>{if(e.key==='Enter')$('joinBtn').click();e.stopPropagation()};
/* ================= input + main loop ================= */
const keys=new Set();
const aim={on:false};
const aimYaw=()=>cam.yaw+Math.PI;
const playing=()=>S&&screen==='hud'&&S.phase==='play';
function act(k){
  const p=me();if(!p||!playing())return;
  if(k==='aim'){if(!p.hold||p.cart||p.out)return;aim.on=true}
  if(k==='throw'||k==='cancel'){if(!aim.on)return;aim.on=false}
  if(net.mode==='client'){netSend({t:'a',k,y:r2(aimYaw())});if(k==='aim'){p.throwing=true}if(k==='throw'||k==='cancel')p.throwing=false}
  else doAction(p,k,aimYaw());
}
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  initAudio();
  if(screen==='title'){show('menu');sfx.go();return}
  if(e.code==='Tab'){e.preventDefault()}
  if(e.code==='Escape'){if(screen==='hud'){show('pause');aim.on=false}else if(screen==='pause')show('hud');else if(['howto','host','join','settings','credits','fitting'].includes(screen))goBack();return}
  if(keys.has(e.code))return;keys.add(e.code);
  if(screen!=='hud')return;
  if(e.code==='KeyE')act('grab');else if(e.code==='KeyQ')act('drop');else if(e.code==='KeyF')act('shove');else if(e.code==='Space'){e.preventDefault();act('jump')}else if(e.code==='KeyR')act('aim');
  if(e.code.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyR')act('throw')});
addEventListener('blur',()=>{keys.clear();if(aim.on)act('cancel')});
const glc=$('gl');
glc.addEventListener('mousedown',e=>{
  initAudio();if(screen==='title'){show('menu');return}
  if(screen!=='hud')return;
  if(e.button===0){if(!document.pointerLockElement&&glc.requestPointerLock){try{glc.requestPointerLock()}catch(err){}}else act('aim')}
});
addEventListener('mouseup',e=>{if(e.button===0&&aim.on)act('throw')});
addEventListener('contextmenu',e=>{if(screen==='hud')e.preventDefault()});
addEventListener('mousemove',e=>{
  if(screen!=='hud')return;
  if(document.pointerLockElement===glc||(e.buttons&2)){cam.yaw-=e.movementX*.0032*prefs.sens;cam.pitch=clamp(cam.pitch+e.movementY*.0024*prefs.sens,.15,1.25)}
});
addEventListener('wheel',e=>{if(screen==='hud')cam.dist=clamp(cam.dist+Math.sign(e.deltaY)*.5,4,11)},{passive:true});
document.addEventListener('pointerlockchange',()=>{$('ret').style.display=document.pointerLockElement===glc?'block':'none'});
$('title').addEventListener('click',()=>{initAudio();show('menu');sfx.go()});
$('resume').onclick=()=>show('hud');
$('quit').onclick=()=>{endOnline();S=null;clearWorld();setLighting('noon');show('menu')};

function localInput(){
  const p=me();if(!p)return;
  let f=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),s=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
  if(!playing()||p.out&&false){f=s=0}
  const y=cam.yaw,ix=-Math.sin(y)*f+Math.cos(y)*s,iy=-Math.cos(y)*f-Math.sin(y)*s;
  if(aim.on&&!p.hold){aim.on=false;if(net.mode==='client')p.throwing=false}
  if(net.mode==='client'){
    if(aim.on){p.throwing=true;p.yawT=aimYaw()}
    const sig=r2(ix)+','+r2(iy)+','+(aim.on?r2(aimYaw()):'');
    if(sig!==net.lastIn||clock-net.sendT>.25){net.lastIn=sig;net.sendT=clock;netSend({t:'in',ix:r2(ix),iy:r2(iy),y:r2(aimYaw())})}
  }else{p.in.ix=ix;p.in.iy=iy;if(p.throwing){p.yawT=aimYaw()}}
}
function step(dt){
  if(!S)return;
  if(net.mode==='client')clientStep(dt);
  else{updateSim(dt);if(net.mode==='host'){net.snapT-=dt;if(net.snapT<=0&&S&&!S.ended){net.snapT=1/15;netBroadcast(snapshot())}}}
}
let last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
  if(S&&(screen==='hud'||screen==='pause'||screen==='intro'||screen==='loading'))localInput();
  step(dt);
  if(S&&screen!=='results'&&screen!=='final'&&screen!=='lobby')syncWorld(dt);
  animActors(dt);updMarkers();updParts(dt);updateCam(dt);lobbyTags();updFloats(dt);updHUD(dt);
  if(fitActor)fitActor.rotation.y=.35+Math.sin(clock*.6)*.25;
  renderer.render(scene,camera);
}
/* keep simulating for online guests while the host tab is in the background */
try{const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));
  wk.onmessage=()=>{if(document.hidden&&net.mode==='host'&&S){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;step(dt)}}}catch(e){}

/* boot */
buildStore();buildMarkers();setLighting('noon');
setActors(['pip','marge','tofu','noodle','kiwi','dot','biscuit','gus'].map((c,i)=>({pid:'t'+i,char:c,hat:CHAR[c].hat,team:null})));
view.actors.forEach(a=>a.cheer=false);
const joinParam=(new URLSearchParams(location.search).get('join')||'').replace(/[^A-Za-z0-9]/g,'');
show('splash');
setTimeout(()=>{if(screen!=='splash')return;show('title');if(joinParam){$('codeIn').value=joinParam.slice(0,3)+'-'+joinParam.slice(3)}},2300);
$('splash').addEventListener('click',()=>show('title'));
const _show=show;
show=function(id,push){if(id==='menu'&&joinParam&&!show.done){show.done=1;_show('menu');_show('join',true);return}_show(id,push)};
requestAnimationFrame(frame);
if(/[?&]debug/.test(location.search))window.__gg={get S(){return S},match,lobby,net,show:id=>show(id),startMatch:()=>startMatch(),openLobbyHost:()=>openLobbyHost(),beginRound:n=>beginRound(n),keys,cam,step:dt=>step(dt),me:()=>me(),act:k=>act(k)};
})();

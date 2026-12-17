/* Vision Quest: Jewel Box, photoreal on-screen test.
   Models, materials and sky photos: Poly Haven (CC0). */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=i=>document.getElementById(i);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* the physical eye (metres): 15 ft long, about 9.5 ft wide */
const L=2.25,W=1.45,R=(L*L+W*W)/(2*W),C=R-W,T0=Math.acos(L/R),GAP=.3,LIMIT=120;
const ta=T0+GAP,tb=Math.PI-T0-GAP;
/* the virtual home seen through the iPad is larger than the booth */
const VK=1.7,VH=2.6,ALEN=(tb-ta)*R*VK;
const zArc=x=>Math.sqrt(Math.max(0,R*R-x*x))-C;
function arcPt(top,s,k=1,y=0){const t=top?ta+s*(tb-ta):tb-s*(tb-ta);return new THREE.Vector3(R*Math.cos(t)*k,y,(R*Math.sin(t)-C)*(top?1:-1)*k)}
function inward(top,p){const c=new THREE.Vector3(0,p.y,(top?-C:C)*VK);return c.sub(p).setY(0).normalize()}
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};

/* renderer */
const cv=$('gl'),scr=$('screen');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(62,4/3,.05,60);cam.rotation.order='YXZ';
const booth=new THREE.Group(),home=new THREE.Group();scene.add(booth,home);
const pmrem=new THREE.PMREMGenerator(renderer);
const envTex=pmrem.fromScene(new RoomEnvironment(renderer),.04).texture;

/* loading */
const manager=new THREE.LoadingManager();
let ready=false;
manager.onProgress=(u,a,b)=>{$('load').textContent=`Loading the home: ${Math.round(a/b*100)}%`};
manager.onLoad=()=>{ready=true;$('load').textContent='Ready.';$('go').disabled=false};
manager.onError=u=>{$('load').textContent='Some pieces did not load. The game still works.';$('go').disabled=false};
const TL=new THREE.TextureLoader(manager),GL=new GLTFLoader(manager);
function pbr(name,rx,ry,o={}){const t=k=>{const x=TL.load(`assets/textures/${name}_${k}.jpg`);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rx,ry);x.anisotropy=8;return x};
 const map=t('diff');map.colorSpace=THREE.SRGBColorSpace;const arm=t('arm');
 return new THREE.MeshStandardMaterial(Object.assign({map,normalMap:t('nor'),aoMap:arm,roughnessMap:arm,metalness:0},o))}
const std=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color},o));
const shadowy=m=>{m.castShadow=m.receiveShadow=true;return m};

/* ---------- the real booth (flat, unlit) ---------- */
const basic=(color,o={})=>new THREE.MeshBasicMaterial(Object.assign({color,side:THREE.DoubleSide,toneMapped:false},o));
const flat=(geo,mat,y)=>{const m=new THREE.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.y=y;return m};
function eyeShape(k=1){const sh=new THREE.Shape(),N=48,span=Math.PI-2*T0;for(let i=0;i<=N;i++){const t=T0+i/N*span,x=R*Math.cos(t)*k,y=(R*Math.sin(t)-C)*k;if(i)sh.lineTo(x,y);else sh.moveTo(x,y)}for(let i=1;i<N;i++){const t=Math.PI-T0-i/N*span;sh.lineTo(R*Math.cos(t)*k,-(R*Math.sin(t)-C)*k)}sh.closePath();return sh}
const marker=()=>{const t=new THREE.CanvasTexture(mk(256,256,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);x.fillStyle='#111';x.fillRect(16,16,224,224);x.fillStyle='#fff';for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(rnd()>.5)x.fillRect(47+i*27,47+j*27,27,27)}));t.colorSpace=THREE.SRGBColorSpace;return t};
booth.add(flat(new THREE.PlaneGeometry(16,12),basic('#A7ADB8'),0));
booth.add(flat(new THREE.ShapeGeometry(eyeShape()),basic('#EEF1F6'),.01));
const NR=64,rodBase=[],sparkle=new Float32Array(NR*2);
const shellG=new THREE.CylinderGeometry(.02,.02,1,8);shellG.translate(0,.5,0);
const coreG=new THREE.CylinderGeometry(.005,.005,1,4);coreG.translate(0,.5,0);
const shells=new THREE.InstancedMesh(shellG,new THREE.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false,toneMapped:false}),NR*2);
const cores=new THREE.InstancedMesh(coreG,new THREE.MeshBasicMaterial({transparent:true,opacity:.95,toneMapped:false}),NR*2);
{const ca=new THREE.Color('#5CD0CC'),cb=new THREE.Color('#3C86D8'),cc=new THREE.Color('#A07BF0'),M=new THREE.Matrix4(),q=new THREE.Quaternion();let n=0;
[true,false].forEach(top=>{for(let i=0;i<NR;i++){const p=arcPt(top,i/(NR-1));M.compose(new THREE.Vector3(p.x,.05,p.z),q,new THREE.Vector3(1,2.1+rnd()*.7,1));shells.setMatrixAt(n,M);cores.setMatrixAt(n,M);const f=(p.x+L)/(2*L),c=(f<.5?ca:cb).clone().lerp(f<.5?cb:cc,f<.5?f*2:f*2-1);rodBase.push(c);shells.setColorAt(n,c);cores.setColorAt(n,c);n++}});
shells.instanceColor.needsUpdate=cores.instanceColor.needsUpdate=true;}
booth.add(shells,cores);
[true,false].forEach(top=>{const pts=[];for(let i=0;i<=30;i++)pts.push(arcPt(top,i/30,1,.05));booth.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.07,8,false),basic('#524A92')))});
{const d=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.95,40),basic('#2A2F6B'));d.position.y=.475;booth.add(d)}
booth.add(flat(new THREE.CircleGeometry(.45,40),basic('#3A4290'),.952));
for(let i=0;i<8;i++){const a=i/8*TAU,d=new THREE.Mesh(new THREE.BoxGeometry(.2,.02,.14),basic('#111'));d.position.set(Math.cos(a)*.32,.965,Math.sin(a)*.32);d.rotation.y=-a;booth.add(d)}
[[-1.25,0],[1.25,0],[0,.95],[0,-.95]].forEach(([a,b])=>{const m=flat(new THREE.PlaneGeometry(.45,.45),new THREE.MeshBasicMaterial({map:marker(),toneMapped:false}),.015);m.position.x=a;m.position.z=b;booth.add(m)});
booth.add(flat(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:marker(),toneMapped:false}),.97));
const white=new THREE.Color('#fff'),sc=new THREE.Color();
function sparkleRods(){for(let k=0;k<3;k++)sparkle[Math.floor(Math.random()*NR*2)]=1;for(let i=0;i<NR*2;i++){if(sparkle[i]<.01)continue;sparkle[i]*=.9;sc.copy(rodBase[i]).lerp(white,sparkle[i]);cores.setColorAt(i,sc)}cores.instanceColor.needsUpdate=true}

/* ---------- the virtual home ---------- */
/* light */
const sun=new THREE.DirectionalLight('#ffd6a8',3.2);sun.position.set(14,3.6,1.2);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:4,bottom:-4,near:1,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
home.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#d6e6ff',.7);fill.position.set(-12,5,-2);home.add(fill);
home.add(new THREE.HemisphereLight('#f4efe6','#6b5a48',.35));

/* the room: built and light-baked in Blender (tools/bake_room.py), shipped as one scene */
const XE=R*Math.cos(ta)*VK-.02;
const occluders=[],island=[],TOP=.92+.045/2;
const items=[],meshOf={};
function pick(o,id){o.userData.pick=id;items.push(o);meshOf[id]=o}
/* glass in the two end doors */
[1,-1].forEach(sg=>{const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.7,2.24),new THREE.MeshStandardMaterial({color:'#dfefff',roughness:.03,metalness:0,transparent:true,opacity:.1,envMapIntensity:1.6,depthWrite:false}));
 glass.position.set(sg*XE,1.18,0);glass.rotation.y=-sg*Math.PI/2;home.add(glass)});
/* window views: real sky photos */
const skyM=(file)=>{const t=TL.load(`assets/sky/${file}`);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,toneMapped:false})};
[[1,'overlook.jpg',1.25],[-1,'lake.jpg',1.37]].forEach(([sg,f,cy])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(16,8),skyM(f));m.position.set(sg*9,cy,0);m.rotation.y=-sg*Math.PI/2;home.add(m)});

/* packed glTF: JSON with the geometry inlined, rebuilt here as an in-memory GLB */
function loadPacked(url,base,cb){manager.itemStart(url);
 fetch(url).then(r=>r.json()).then(g=>{const raw=atob(g.extras.bin64),bin=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i);delete g.extras.bin64;
  const js=new TextEncoder().encode(JSON.stringify(g)),jl=Math.ceil(js.length/4)*4,bl=Math.ceil(bin.length/4)*4,total=12+8+jl+8+bl,buf=new ArrayBuffer(total),dv=new DataView(buf),u8=new Uint8Array(buf);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);u8.fill(32,20,20+jl);u8.set(js,20);
  dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);u8.set(bin,28+jl);
  GL.parse(buf,base,gl=>{cb(gl);manager.itemEnd(url)},e=>{console.error(url,e);manager.itemError(url);manager.itemEnd(url)})})
 .catch(e=>{console.error(url,e);manager.itemError(url);manager.itemEnd(url)})}

const BUILD='b8';
const lightMap=TL.load('assets/room/lightmap.jpg?'+BUILD);lightMap.colorSpace=THREE.SRGBColorSpace;lightMap.flipY=false;lightMap.channel=1;
let LM_MAX=12;const shellMats=[];
fetch('assets/room/lightmap.json?'+BUILD).then(r=>r.json()).then(j=>{LM_MAX=j.max;shellMats.forEach(m=>{m.lightMapIntensity=j.max})}).catch(()=>{});
function tiled(name,rep,color){const t=TL.load(`assets/textures/${name}_diff.jpg?${BUILD}`);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return {map:t,color}}
const SHELL={floor:tiled('herringbone_parquet',.6,'#f0dfc6'),plaster:tiled('painted_plaster_wall',.7,'#fffaf2'),marble:tiled('marble_white',.8,'#f4f2ee'),oak:tiled('oak_veneer_01',.8,'#ffffff'),
 ceiling:{color:'#f4f1ec'},cabinet:{color:'#ece8e1'},plinth:{color:'#d8d2c8'},steel:{color:'#c9cdd2'},island_base:{color:'#e9e5de'}};
const TRIMM={skirting:std('#efe9df',{roughness:.6}),door:std('#efebe4',{roughness:.55}),handle:std('#c99a4e',{roughness:.28,metalness:1}),frame:std('#2c2f33',{roughness:.4,metalness:.6})};
loadPacked('assets/room/room.json?'+BUILD,'assets/room/',g=>{const room=g.scene;
 room.traverse(m=>{if(!m.isMesh)return;const mn=(m.material&&m.material.name)||'',key=mn.replace(/^shell_/,'').replace(/\.\d+$/,'');
  if(mn.startsWith('shell_')){
   if(TRIMM[key]&&!m.geometry.attributes.uv1){m.material=TRIMM[key];m.castShadow=m.receiveShadow=true;return}
   const mat=new THREE.MeshBasicMaterial(Object.assign({lightMap,lightMapIntensity:LM_MAX,side:THREE.DoubleSide},SHELL[key]||{color:'#ddd'}));
   shellMats.push(mat);m.material=mat;m.castShadow=true;m.receiveShadow=false;occluders.push(m);
   if(key==='oak'||key==='island_base')island.push(m);return}
  m.castShadow=m.receiveShadow=true;if(m.material)m.material.envMapIntensity=.9;
  if(mn.endsWith('_glass')&&mn.startsWith('hanging_picture'))m.material=new THREE.MeshStandardMaterial({color:'#fff',roughness:.05,transparent:true,opacity:.12,depthWrite:false});
  else if(mn.endsWith('_artwork')){const t=TL.load('assets/sky/lake.jpg');t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.repeat.set(.5,1);t.offset.set(.25,0);m.material=new THREE.MeshStandardMaterial({map:t,roughness:.6})}});
 home.add(room);room.updateMatrixWorld(true);
 [['clock','clock'],['couch','couch'],['art','art'],['plant','plant'],['tea','tea'],['bowl','bowl']].forEach(([n,id])=>{const o=room.getObjectByName(n);if(!o)return console.warn('missing',n);
  pick(o,id);if(id==='tea'||id==='bowl')island.push(o)})});
function pol(a,r){return new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r)}

/* the Zanti menu: a tent card you can actually read */
const MENU=[['Burrata','heirloom tomato, basil oil','14'],['Seared scallops','brown butter, sweet corn','28'],['Wild mushroom risotto','aged parmesan, thyme','24'],['Ribeye','rosemary butter, frites','42'],['Olive oil cake','citrus, crème fraîche','12']];
const menuC=mk(1024,1440,(x,w,h)=>{x.fillStyle='#fbf7ee';x.fillRect(0,0,w,h);x.strokeStyle='#b08d57';x.lineWidth=10;x.strokeRect(46,46,w-92,h-92);x.lineWidth=2;x.strokeRect(66,66,w-132,h-132);
 x.fillStyle='#3a2e25';x.textAlign='center';x.font='600 140px Georgia,serif';x.fillText('Zanti',w/2,280);x.font='italic 46px Georgia,serif';x.fillText('Dinner by candlelight',w/2,356);
 x.fillStyle='#b08d57';x.fillRect(w/2-90,396,180,4);
 MENU.forEach(([n,d,p],i)=>{const y=520+i*170;x.textAlign='left';x.fillStyle='#2e241c';x.font='600 50px Georgia,serif';x.fillText(n,130,y);x.textAlign='right';x.fillText(p,w-130,y);x.textAlign='left';x.fillStyle='#6b5b4d';x.font='italic 38px Georgia,serif';x.fillText(d,130,y+54)});
 x.textAlign='center';x.fillStyle='#8a7a6a';x.font='34px Georgia,serif';x.fillText('Ask about tonight’s specials',w/2,h-120)});
const menuT=new THREE.CanvasTexture(menuC);menuT.colorSpace=THREE.SRGBColorSpace;menuT.anisotropy=8;
{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({map:menuT,roughness:.85}),cw=.2,ch=.28,tilt=.2;
 [0,Math.PI].forEach(ry=>{const side=new THREE.Group();side.rotation.y=ry;const p=shadowy(new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),m));p.rotation.x=-tilt;p.position.set(0,ch/2*Math.cos(tilt),ch/2*Math.sin(tilt));side.add(p);g.add(side)});
 const at=pol(-.5,.3);g.position.copy(at).setY(TOP);g.lookAt(at.x+1,TOP,at.z+.35);
 const hit=new THREE.Mesh(new THREE.BoxGeometry(.28,.3,.28),new THREE.MeshBasicMaterial());hit.visible=false;hit.position.y=.13;g.add(hit);home.add(g);pick(g,'menu');island.push(g)}

/* the motorcycle out on the overlook: a backlit silhouette */
const motoC=mk(800,480,(x)=>{const sil='#17161c',rim='rgba(255,196,120,.9)';
 [[190,350],[620,350]].forEach(([a,b])=>{x.strokeStyle=sil;x.lineWidth=40;x.beginPath();x.arc(a,b,98,0,TAU);x.stroke();x.strokeStyle=rim;x.lineWidth=4;x.beginPath();x.arc(a,b,118,-2.6,-1.2);x.stroke();x.fillStyle=sil;x.beginPath();x.arc(a,b,22,0,TAU);x.fill()});
 x.fillStyle=sil;x.beginPath();x.moveTo(190,350);x.lineTo(330,250);x.lineTo(520,240);x.lineTo(620,350);x.lineTo(560,300);x.lineTo(420,330);x.closePath();x.fill();
 x.beginPath();x.ellipse(440,215,120,46,-.08,0,TAU);x.fill();x.beginPath();x.moveTo(220,220);x.quadraticCurveTo(300,190,340,215);x.lineTo(330,250);x.lineTo(210,250);x.fill();
 x.lineWidth=14;x.strokeStyle=sil;x.beginPath();x.moveTo(600,120);x.lineTo(640,90);x.moveTo(620,350);x.lineTo(575,150);x.lineTo(610,110);x.stroke();
 x.beginPath();x.arc(655,190,22,0,TAU);x.fill();
 x.strokeStyle=rim;x.lineWidth=5;x.beginPath();x.ellipse(440,215,120,46,-.08,-2.9,-1.0);x.stroke();x.beginPath();x.moveTo(575,150);x.lineTo(610,110);x.stroke()});
const motoT=new THREE.CanvasTexture(motoC);motoT.colorSpace=THREE.SRGBColorSpace;
{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.02),new THREE.MeshBasicMaterial({map:motoT,transparent:true,toneMapped:false,depthWrite:false}));m.position.set(8.4,-.05,.75);m.lookAt(0,-.05,0);home.add(m);pick(m,'moto')}

/* ---------- vision: blur by distance, cleared one zone at a time ---------- */
const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});
rt.depthTexture=new THREE.DepthTexture(2,2);
const postM=new THREE.ShaderMaterial({
 uniforms:{tColor:{value:rt.texture},tDepth:{value:rt.depthTexture},cNear:{value:cam.near},cFar:{value:cam.far},lv:{value:new THREE.Vector3()},res:{value:new THREE.Vector2(2,2)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`#include <packing>
uniform sampler2D tColor;uniform sampler2D tDepth;uniform float cNear;uniform float cFar;uniform vec3 lv;uniform vec2 res;varying vec2 vUv;
float dist(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tDepth,uv).x,cNear,cFar);}
float rad(float z){return mix(mix(lv.x,lv.y,smoothstep(1.05,1.35,z)),lv.z,smoothstep(3.4,4.4,z));}
void main(){float r=rad(dist(vUv));vec3 acc=texture2D(tColor,vUv).rgb;float ws=1.;
 if(r>.35){for(int i=0;i<36;i++){float t=float(i)+.5;float a=t*2.39996;float rr=sqrt(t/36.)*r;vec2 uv=vUv+vec2(cos(a),sin(a))*rr/res;float rs=rad(dist(uv));float w=clamp(rs-rr+1.,0.,1.);acc+=texture2D(tColor,uv).rgb*w;ws+=w;}}
 gl_FragColor=vec4(acc/ws,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,depthTest:false,depthWrite:false});
const postS=new THREE.Scene(),postC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postM));

/* ---------- game ---------- */
const ART=[
 {id:'menu',zone:'near',name:'The Zanti menu',head:'Read the menu by candlelight',body:'Consistent clarity up close, in bright and dim light. The readers can stay at home.'},
 {id:'clock',zone:'mid',name:'The kitchen clock',head:'One step, one visit',body:'A single-step fit with 97% first-lens fit success, so patients are out the door on time.'},
 {id:'couch',zone:'mid',name:'The couch',head:'Comfortable from breakfast to bedtime',body:'Up to 16 hours of comfort, with plenty left for movie night.'},
 {id:'moto',zone:'far',name:'The motorcycle on the overlook',head:'Ready for the open road',body:'Clear distance vision for the next adventure, at a price that fits.'}];
const ZN={near:'Near vision',mid:'Mid vision',far:'Far vision'};
const DECOY={tea:'Just tea. Keep looking.',bowl:'Just apples. Keep looking.',art:'Nice art, but not this one.',plant:'Just a plant. Keep looking.'};

const START={x:.85,z:0,yaw:Math.PI/2,pitch:-.12};
let state='intro',mode='ar',t0=0,acc=0,paused=true,found={},p1Used=false,p1Until=0,saved=false,yaw=START.yaw,pitch=START.pitch;
const pos=new THREE.Vector3(START.x,0,START.z),target=pos.clone();
const elapsed=()=>acc+(state==='play'&&!paused?(performance.now()-t0)/1000:0);
const pause=()=>{acc=elapsed();paused=true};
const resume=()=>{t0=performance.now();paused=false};
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1)};
const levels=()=>({near:found.menu?0:2,mid:2-(found.clock?1:0)-(found.couch?1:0),far:found.moto?0:2});
const PX=[0,3.2,7.5];
function applyVision(){renderSide()}

function clampPos(x,z){x=clamp(x,-(L-.5),L-.5);const zm=Math.max(0,zArc(x)-.35);z=clamp(z,-zm,zm);const r=Math.hypot(x,z);if(r<.75){if(r<1e-3){z=-.75}else{x=x/r*.75;z=z/r*.75}}return new THREE.Vector3(x,0,z)}
function setMode(m){mode=m;booth.visible=m==='booth';home.visible=m==='ar';scene.background=new THREE.Color(m==='ar'?'#a9c6e4':'#E4E7EE');scene.environment=m==='ar'?envTex:null;scr.dataset.mode=m;$('mAR').setAttribute('aria-pressed',m==='ar');$('mBooth').setAttribute('aria-pressed',m==='booth')}

let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1700)}
function flash(){scr.classList.remove('flash');void scr.offsetWidth;scr.classList.add('flash')}

function start(){found={};acc=0;p1Used=false;p1Until=0;saved=false;state='play';pos.set(START.x,0,START.z);target.copy(pos);yaw=START.yaw;pitch=START.pitch;setMode('ar');applyVision();['intro','card','done'].forEach(i=>$(i).hidden=true);resume()}

/* close-up: the menu as printed, everything else rendered up close */
const snapCam=new THREE.PerspectiveCamera(32,4/3,.02,60);
function closeup(id){if(id==='menu')return menuC.toDataURL('image/jpeg',.9);
 const o=meshOf[id],b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;
 const f=new THREE.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
 const d=Math.max(r/Math.sin(snapCam.fov*Math.PI/360)*.95,.5);snapCam.aspect=cv.width/cv.height;snapCam.updateProjectionMatrix();
 snapCam.position.copy(c).addScaledVector(f,d).add(new THREE.Vector3(0,r*.25,0));snapCam.lookAt(c);
 const hid=island.filter(o=>o!==meshOf[id]&&o.visible);hid.forEach(o=>o.visible=false);renderer.setRenderTarget(null);renderer.render(scene,snapCam);const url=cv.toDataURL('image/jpeg',.88);hid.forEach(o=>o.visible=true);return url}
function showCard(a){$('cz').textContent=ZN[a.zone]+' is sharper';$('ch').textContent=a.head;$('cb').textContent=a.body;
 try{$('cimg').style.objectPosition=a.id==='menu'?'50% 8%':'50% 50%';$('cimg').src=closeup(a.id);$('cimg').alt='Close-up of '+a.name.toLowerCase();$('cimg').hidden=false}catch(e){$('cimg').hidden=true}
 $('cgo').textContent=ART.every(x=>found[x.id])?'See your time':'Keep going';$('card').hidden=false;$('cgo').focus()}
function finish(win){const fin=elapsed();state='done';paused=true;acc=fin;const n=ART.filter(a=>found[a.id]).length;
 $('dh').textContent=win?'Perfect multifocal vision':'Time is up';$('dt').textContent=win?fmt(fin):n+' of 4';
 $('dm').textContent=win?"Congratulations! Now you're ready to hit the road on a new adventure with enhanced PRECISION1 MFCL vision.":'Try again, and save PRECISION1 Mode for the ones you cannot spot.';
 $('save').hidden=!win||saved;$('done').hidden=false}

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function tap(cx,cy){if(state!=='play'||paused)return;if(mode!=='ar'){toast('Switch to the iPad view to play');return}
 const r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam);
 const hit=ray.intersectObjects([...items,...occluders],true)[0];if(!hit)return;let o=hit.object;while(o&&!o.userData.pick)o=o.parent;if(!o)return;
 const id=o.userData.pick,a=ART.find(x=>x.id===id);
 if(a){if(found[id])return;found[id]=1;applyVision();flash();pause();showCard(a)}else{acc+=2;toast(DECOY[id]+' +2s')}}

/* input */
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;yaw+=dx*.005;pitch=clamp(pitch+dy*.004,-.9,.8)});
cv.addEventListener('pointerup',e=>{if(drag&&drag.m<8)tap(e.clientX,e.clientY);drag=null;cv.style.cursor='grab'});
cv.addEventListener('pointercancel',()=>{drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();cam.fov=clamp(cam.fov+e.deltaY*.03,35,75);cam.updateProjectionMatrix()},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase(),f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),s=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let mv=null;
 if(k==='arrowleft')yaw+=.08;else if(k==='arrowright')yaw-=.08;else if(k==='arrowup')pitch=clamp(pitch+.06,-.9,.8);else if(k==='arrowdown')pitch=clamp(pitch-.06,-.9,.8);
 else if(k==='w')mv=f;else if(k==='s')mv=f.negate();else if(k==='a')mv=s.negate();else if(k==='d')mv=s;else return;
 if(mv)target.copy(clampPos(target.x+mv.x*.15,target.z+mv.z*.15));e.preventDefault()});
$('mAR').onclick=()=>setMode('ar');$('mBooth').onclick=()=>setMode('booth');
$('go').onclick=start;$('again').onclick=start;
$('cgo').onclick=()=>{$('card').hidden=true;if(ART.every(a=>found[a.id]))finish(true);else resume()};
$('p1').onclick=()=>{if(state!=='play'||paused||p1Used)return;p1Used=true;p1Until=performance.now()+10000};

/* plan view */
const plan=$('plan');
$('eye').setAttribute('d',`M${L} 0A${R} ${R} 0 0 0 ${-L} 0A${R} ${R} 0 0 0 ${L} 0Z`);
{let g='';[true,false].forEach(top=>{for(let i=0;i<24;i++){const p=arcPt(top,i/23);g+=`<circle cx="${p.x.toFixed(3)}" cy="${(-p.z).toFixed(3)}" r=".035" fill="#8B66D6"/>`}});$('rodsP').innerHTML=g}
plan.addEventListener('click',e=>{const pt=plan.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(plan.getScreenCTM().inverse());target.copy(clampPos(p.x,-p.y))});
function updatePlan(){$('me').setAttribute('cx',pos.x.toFixed(3));$('me').setAttribute('cy',(-pos.z).toFixed(3));
 const hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),pts=[[pos.x,-pos.z]];
 [yaw+hf,yaw-hf].forEach(a=>pts.push([pos.x-Math.sin(a)*.8,-(pos.z-Math.cos(a)*.8)]));
 $('cone').setAttribute('d','M'+pts.map(p=>p[0].toFixed(3)+' '+p[1].toFixed(3)).join('L')+'Z')}

/* side panel */
const board=(()=>{try{return JSON.parse(localStorage.getItem('vq-jewelbox-board')||'[]')}catch(e){return[]}})();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderSide(){const lv=levels();
 $('vision').innerHTML=[['near','Near (reading)'],['mid','Mid (the room)'],['far','Far (the view)']].map(([z,l])=>{const p=(2-lv[z])*50;return`<div class="vb"><span>${l}</span><span class="track"><i style="width:${Math.max(p,6)}%"></i></span><span>${p}%</span></div>`}).join('');
 $('list').innerHTML=ART.map(a=>`<li class="${found[a.id]?'got':''}"><span class="tag">${ZN[a.zone]}</span><b>${found[a.id]?a.name:'Not found yet'}</b>${found[a.id]?a.head:''}</li>`).join('');
 $('dots').innerHTML=ART.map(a=>`<span class="dot${found[a.id]?' on':''}"></span>`).join('')+`<span>${ART.filter(a=>found[a.id]).length}/4</span>`;
 $('board').innerHTML=board.length?board.map((b,i)=>`<li><span>${i+1}. ${esc(b.n)}</span><span>${fmt(b.t)}</span></li>`).join(''):'<li><span>No times yet</span><span></span></li>'}
$('save').addEventListener('submit',e=>{e.preventDefault();const n=($('initials').value.trim().toUpperCase().slice(0,3))||'???';board.push({n,t:acc});board.sort((a,b)=>a.t-b.t);board.splice(5);try{localStorage.setItem('vq-jewelbox-board',JSON.stringify(board))}catch(err){}$('initials').value='';saved=true;$('save').hidden=true;renderSide();toast('Saved to the board')});
$('clr').onclick=()=>{board.length=0;try{localStorage.removeItem('vq-jewelbox-board')}catch(err){}renderSide()};

/* hint rings */
const ringEl={};ART.forEach(a=>{const d=document.createElement('div');d.className='ring';d.hidden=true;$('rings').appendChild(d);ringEl[a.id]=d});
const tmp=new THREE.Vector3(),bb=new THREE.Box3();
function rings(){const now=performance.now(),on=state==='play'&&now<p1Until&&mode==='ar';const w=scr.clientWidth,h=scr.clientHeight;
 ART.forEach(a=>{const el=ringEl[a.id];if(!on||found[a.id]||!meshOf[a.id]){el.hidden=true;return}el.hidden=false;
  bb.setFromObject(meshOf[a.id]).getCenter(tmp);const v=tmp.applyMatrix4(cam.matrixWorldInverse);let sx,sy,edge=v.z>=0;
  if(!edge){const p=v.clone().applyMatrix4(cam.projectionMatrix);sx=(p.x+1)/2*w;sy=(1-p.y)/2*h;edge=sx<28||sx>w-28||sy<28||sy>h-28}
  if(edge){const ang=Math.atan2(-v.y,v.x),c=Math.cos(ang),s=Math.sin(ang),k=Math.min((w/2-30)/Math.max(Math.abs(c),1e-3),(h/2-30)/Math.max(Math.abs(s),1e-3));sx=w/2+c*k;sy=h/2+s*k}
  el.classList.toggle('edge',edge);el.style.left=sx+'px';el.style.top=sy+'px'});
 const b=$('p1');if(state!=='play'){b.disabled=true;b.textContent='PRECISION1 Mode';b.classList.remove('live')}
 else if(now<p1Until){b.disabled=true;b.classList.add('live');b.textContent='PRECISION1 Mode '+Math.ceil((p1Until-now)/1000)+'s'}
 else{b.classList.remove('live');b.disabled=p1Used||paused;b.textContent=p1Used?'PRECISION1 Mode used':'PRECISION1 Mode'}}

const ro=new ResizeObserver(()=>{const w=scr.clientWidth,h=scr.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 const s=renderer.getDrawingBufferSize(new THREE.Vector2());rt.setSize(s.x,s.y);postM.uniforms.res.value.copy(s)});ro.observe(scr);

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function frame(){requestAnimationFrame(frame);pos.lerp(target,.12);cam.position.set(pos.x,1.45,pos.z);cam.rotation.set(pitch,yaw,0);cam.updateMatrixWorld();
 if(state==='play'&&!paused&&elapsed()>=LIMIT)finish(false);
 $('time').textContent=fmt(state==='play'?Math.min(elapsed(),LIMIT):acc);
 if(mode==='booth'){if(!reduced.matches)sparkleRods();renderer.setRenderTarget(null);renderer.render(scene,cam)}
 else{const lv=levels(),k=postM.uniforms.res.value.y/720;postM.uniforms.lv.value.set(PX[lv.near]*k,PX[lv.mid]*k,PX[lv.far]*k);
  renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(postS,postC)}
 updatePlan();rings()}

/* keep progress across page updates */
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__vq={view(x,z,y_,p_){pos.set(x,0,z);target.copy(pos);yaw=y_;pitch=p_},sharp(){found={menu:1,clock:1,couch:1,moto:1}},start};
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({found,acc:elapsed(),state,mode,yaw,pitch,x:pos.x,z:pos.z,p1Used,saved,ini:$('initials').value}));
function boot(d){d=d||{};setMode(d.mode==='booth'?'booth':'ar');
 if(typeof d.x==='number'){pos.copy(clampPos(d.x,d.z));target.copy(pos);yaw=d.yaw;pitch=d.pitch}
 if(d.ini)$('initials').value=d.ini;
 if(d.state==='play'||d.state==='done'){found=d.found||{};acc=d.acc||0;p1Used=!!d.p1Used;saved=!!d.saved;state='play';$('intro').hidden=true;if(d.state==='done')finish(ART.every(a=>found[a.id]));else resume()}
 applyVision();frame()}
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);

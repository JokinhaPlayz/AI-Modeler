import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export const opts={photo:false,wire:false};
let renderer,scene,cam,ctl,grid,model=new THREE.Group();
const cache={},photos={};

export function init(canvas){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  scene=new THREE.Scene();
  scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
  cam=new THREE.PerspectiveCamera(45,1,.1,300);cam.position.set(4,3,6);
  ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;
  const sun=new THREE.DirectionalLight(0xfff2e0,2.2);sun.position.set(6,10,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});scene.add(sun);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(40,64).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.35}));floor.receiveShadow=true;scene.add(floor);
  grid=new THREE.GridHelper(30,30,0x6b67a8,0x3b3860);grid.material.transparent=true;grid.material.opacity=.4;scene.add(grid);
  scene.add(model);
  new ResizeObserver(resize).observe(canvas.parentElement);resize();
  renderer.setAnimationLoop(()=>{ctl.update();renderer.render(scene,cam)});
}
function resize(){const p=renderer.domElement.parentElement;renderer.setSize(p.clientWidth,p.clientHeight,false);cam.aspect=p.clientWidth/p.clientHeight;cam.updateProjectionMatrix()}
export const spin=on=>{ctl.autoRotate=on;ctl.autoRotateSpeed=2};
export const shot=()=>{renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')};
export const getModel=()=>model;

/* ---------- materiais ---------- */
const noise=(g,s,n,cols,max)=>{for(let i=0;i<n;i++){g.fillStyle=cols[Math.random()*cols.length|0];g.globalAlpha=.08+Math.random()*.2;g.beginPath();g.arc(Math.random()*s,Math.random()*s,Math.random()*max+.5,0,7);g.fill()}g.globalAlpha=1};
const M={
  wood:{r:.7,m:0,c:'#8a5a2b',d:(g,s)=>{for(let y=0;y<s;y+=2){g.strokeStyle=`rgba(${40+Math.random()*40|0},20,5,${.1+Math.random()*.25})`;g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(0,y);for(let x=0;x<=s;x+=32)g.lineTo(x,y+Math.sin(x*.03+y*.1)*3);g.stroke()}}},
  metal:{r:.3,m:1,c:'#9aa0a6',d:(g,s)=>{for(let i=0;i<500;i++){g.strokeStyle=`rgba(255,255,255,${Math.random()*.12})`;g.beginPath();const y=Math.random()*s;g.moveTo(0,y);g.lineTo(s,y+Math.random()*2);g.stroke()}}},
  gold:{r:.28,m:1,c:'#d4a21f',d:(g,s)=>noise(g,s,300,['#fff3b0','#7a5600'],2)},
  stone:{r:.95,m:0,c:'#7d7d78',d:(g,s)=>noise(g,s,900,['#000','#fff','#555'],6)},
  brick:{r:.9,m:0,c:'#a0472f',d:(g,s)=>{noise(g,s,600,['#000','#d88','#522'],3);g.strokeStyle='#cfc8bb';g.lineWidth=4;for(let y=0;y<=s;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(s,y);g.stroke();for(let x=(y/32%2)*32;x<s;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}}},
  grass:{r:1,m:0,c:'#4b8a2f',d:(g,s)=>{for(let i=0;i<2500;i++){g.strokeStyle=`rgba(${30+Math.random()*60|0},${110+Math.random()*80|0},30,.5)`;const x=Math.random()*s,y=Math.random()*s;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*4-2,y-Math.random()*8);g.stroke()}}},
  fabric:{r:1,m:0,c:'#8a3b3b',d:(g,s)=>{g.strokeStyle='rgba(0,0,0,.12)';for(let i=0;i<s;i+=3){g.beginPath();g.moveTo(i,0);g.lineTo(i,s);g.moveTo(0,i);g.lineTo(s,i);g.stroke()}}},
  plastic:{r:.4,m:0,c:'#cccccc',d:(g,s)=>noise(g,s,100,['#fff'],2)},
  glass:{r:.05,m:0,c:'#bfe6ff',d:()=>{}}
};
function photo(name){ // textura real (Google/Poly Haven) via servidor, com cache
  return photos[name]??=new Promise(ok=>new THREE.TextureLoader().load('/api/texture?q='+name,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;ok(t)},undefined,()=>ok(null)));
}
function normalMap(cv,str){
  const s=cv.width,d=cv.getContext('2d').getImageData(0,0,s,s).data,h=new Float32Array(s*s);
  for(let i=0;i<s*s;i++)h[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/765;
  const o=document.createElement('canvas');o.width=o.height=s;const g=o.getContext('2d'),im=g.createImageData(s,s);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const l=h[y*s+(x+s-1)%s],r=h[y*s+(x+1)%s],u=h[((y+s-1)%s)*s+x],b=h[((y+1)%s)*s+x];
    const nx=(l-r)*str,ny=(u-b)*str,m=Math.hypot(nx,ny,1),i=(y*s+x)*4;
    im.data[i]=(nx/m*.5+.5)*255;im.data[i+1]=(ny/m*.5+.5)*255;im.data[i+2]=(1/m*.5+.5)*255;im.data[i+3]=255}
  g.putImageData(im,0,0);return o}
function material(name,color){
  const d=M[name]||M.plastic,key=name+color+opts.photo;if(cache[key])return cache[key];
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle=color||d.c;g.fillRect(0,0,256,256);d.d(g,256);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const nt=new THREE.CanvasTexture(normalMap(cv,name==='glass'?0:3));nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.repeat.set(2,2);
  const m=new THREE.MeshStandardMaterial({map:t,normalMap:nt,roughness:d.r,metalness:d.m});
  if(name==='glass'){m.transparent=true;m.opacity=.35}
  if(opts.photo&&name!=='glass')photo(name).then(p=>{if(!p)return;const q=p.clone();q.needsUpdate=true;q.repeat.set(1.5,1.5);m.map=q;m.color.set(color||'#fff').lerp(new THREE.Color('#fff'),.55);m.needsUpdate=true});
  return cache[key]=m;
}

/* ---------- construção ---------- */
const n=(a,i,d)=>Number.isFinite(+a?.[i])?+a[i]:d;
export function geometry(p){
  const s=p.size||[1,1,1],pts=Array.isArray(p.pts)?p.pts:null;
  switch(p.type){
    case 'sphere':return new THREE.SphereGeometry(n(s,0,.5),48,32);
    case 'cylinder':return new THREE.CylinderGeometry(n(s,0,.5),n(s,1,.5),n(s,2,1),48);
    case 'cone':return new THREE.ConeGeometry(n(s,0,.5),n(s,1,1),48);
    case 'torus':return new THREE.TorusGeometry(n(s,0,.5),n(s,1,.1),20,64);
    case 'capsule':return new THREE.CapsuleGeometry(n(s,0,.3),n(s,1,1),8,24);
    case 'rbox':{const w=n(s,0,1),h=n(s,1,1),d=n(s,2,1);return new RoundedBoxGeometry(w,h,d,5,Math.max(.001,Math.min(n(s,3,.03),Math.min(w,h,d)/2*.98)))}
    case 'lathe':return new THREE.LatheGeometry((pts||[[.3,0],[.3,1]]).map(q=>new THREE.Vector2(Math.max(0,+q[0]||0),+q[1]||0)),64);
    case 'tube':return new THREE.TubeGeometry(new THREE.CatmullRomCurve3((pts||[[0,0,0],[0,1,0]]).map(q=>new THREE.Vector3(+q[0]||0,+q[1]||0,+q[2]||0))),96,n(s,0,.05),16);
    case 'extrude':{const sh=new THREE.Shape((pts||[[-.5,0],[.5,0],[0,1]]).map(q=>new THREE.Vector2(+q[0]||0,+q[1]||0)));
      const dp=Math.max(.01,n(s,0,.1)),bv=Math.min(n(s,1,.01),dp/2*.9);
      const g=new THREE.ExtrudeGeometry(sh,{depth:dp,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv,bevelSegments:4,curveSegments:24});g.translate(0,0,-dp/2);return g}
    default:{const w=n(s,0,1),h=n(s,1,1),d=n(s,2,1);return new RoundedBoxGeometry(w,h,d,4,Math.max(.001,Math.min(.03,Math.min(w,h,d)/2*.9)))}
  }
}
export function build(spec){
  scene.remove(model);model=new THREE.Group();model.name=(spec.name||'Modelo').replace(/\W+/g,'_');
  for(const p of (spec.parts||[]).slice(0,150)){
    const g=geometry(p);
    const col=/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:null;
    let mt=material(p.material,col);if(p.type==='lathe'){mt=mt.clone();mt.side=THREE.DoubleSide}
    const m=new THREE.Mesh(g,mt);m.name=p.name||p.type;m.castShadow=m.receiveShadow=true;
    m.position.set(n(p.pos,0,0),n(p.pos,1,0),n(p.pos,2,0));
    const r=p.rot||[];m.rotation.set(n(r,0,0)*Math.PI/180,n(r,1,0)*Math.PI/180,n(r,2,0)*Math.PI/180);
    model.add(m);
  }
  scene.add(model);setWire(opts.wire);
  const b=new THREE.Box3().setFromObject(model),c=b.getCenter(new THREE.Vector3()),d=b.getSize(new THREE.Vector3()).length()||3;
  ctl.target.copy(c);cam.position.set(c.x+d*.8,c.y+d*.55,c.z+d*.95);grid.position.y=b.min.y;
  return model.children.length;
}
export function setWire(on){opts.wire=on;model.traverse(o=>{if(o.material)o.material.wireframe=on})}
export function reload(spec){build(spec)}

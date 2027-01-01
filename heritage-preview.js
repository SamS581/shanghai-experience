import * as T from 'three';
import {createHeritage,worldEN} from './heritage-geometry.js';
const P=new URLSearchParams(location.search),site=P.get('site')||'peace',baseline=P.get('baseline')==='1',eye=P.get('eye')||'0';
const scene=new T.Scene();scene.background=new T.Color(0x536e8c);scene.fog=new T.FogExp2(0x536e8c,.0007);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.2;document.body.appendChild(r.domElement);
const amb=new T.HemisphereLight(0xc0d4f1,0x4f4638,1.65);scene.add(amb);
const sun=new T.DirectionalLight(0xcbd6ed,1.7);sun.position.set(-100,55,-200);scene.add(sun);
const fill=new T.DirectionalLight(0xb7d3ff,1.10);fill.position.set(-60,30,200);scene.add(fill);
function ground(x,z,w,d,m,y=0){const mesh=new T.Mesh(new T.PlaneGeometry(w,d),m);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);scene.add(mesh);}
const asphalt=new T.MeshStandardMaterial({color:0x55585a,roughness:.8});
const paved=new T.MeshStandardMaterial({color:0x8e8f91,roughness:.57});
const paving=new T.TextureLoader().load('/private/texture/granite_tile_04_color.webp');paving.colorSpace=T.SRGBColorSpace;paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(28,220);paved.map=paving;
ground(80,-360,185,900,asphalt,-.08);
ground(16,-360,25,900,paved,.02);
ground(61,-360,9,900,paved,.03);
ground(95,-360,9,900,paved,.03);
ground(-170,-360,310,900,new T.MeshStandardMaterial({color:0x354e60,roughness:.22,metalness:.1}),-.12);
const group=createHeritage(scene,{texturePath:'/private/texture',baseline});
const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.1,2200);
const e=Number(eye);
let start,target;
if(site==='customs'){start=[12-e*3,113+e*5];target=[-65,120,27];}
else if(site==='corner'){start=[-43-e*3,-130+e*4];target=[-82,-155,27];}
else {start=[12.55-e*3,-132.594+e*4];target=[-77,-153,25];}
camera.position.copy(worldEN(start[0],start[1],1.65));camera.lookAt(worldEN(target[0],target[1],target[2]));
const manager=T.DefaultLoadingManager;let done=false;manager.onLoad=()=>{r.render(scene,camera);done=true;window.renderOK=true;};
window.setTimeout(()=>{if(!done){r.render(scene,camera);done=true;window.renderOK=true;}},4000);
window.stats={draws:group.children.length,tris:group.children.reduce((a,b)=>a+b.geometry.attributes.position.count/3,0),eye:camera.position.toArray(),target:worldEN(...target).toArray(),baseline};

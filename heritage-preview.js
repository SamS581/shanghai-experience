import * as T from 'three';
import {createHeritage,worldEN} from './heritage-geometry.js';
import {createHeritageGround} from './heritage-ground.js';
const P=new URLSearchParams(location.search),site=P.get('site')||'peace',baseline=P.get('baseline')==='1',eye=P.get('eye')||'0',detail=P.get('variant')==='2';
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
if(detail){
 // Remove old flat diagnostic slabs, replace with explicitly OSM-aligned variable strips.
 for(const mesh of scene.children.filter(x=>x.isMesh))scene.remove(mesh);
 createHeritageGround(scene,'/private/texture',{wet:P.get('wet')!=='0'});
 ground(90,-360,360,950,new T.MeshStandardMaterial({color:0x444749,roughness:.88}),-.16);
 const skyW=256,skyH=128,data=new Float32Array(skyW*skyH*4);
 for(let y=0;y<skyH;y++)for(let x=0;x<skyW;x++){
   const h=-Math.cos(Math.PI*y/(skyH-1)),phi=x/skyW*Math.PI*2;
   let c=h<0?[.055,.052,.045]:[.037+.086*(1-h),.090+.115*(1-h),.235+.110*(1-h)];
   if(h>=0){const haze=Math.exp(-h*7),warm=Math.max(0,Math.cos(phi-Math.PI));c[0]+=.11*haze*warm;c[1]+=.07*haze*warm;c[2]-=.05*haze*warm;}
   let i=4*(y*skyW+x);data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=1;
 }
 const tex=new T.DataTexture(data,skyW,skyH,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 scene.environment=new T.PMREMGenerator(r).fromEquirectangular(tex).texture;scene.environmentIntensity=.66;scene.background=tex;scene.backgroundBlurriness=.03;scene.backgroundIntensity=.89;
 // Cool sky key plus practical warm facade washes: diagnostic lighting, not a calibrated HDR.
 amb.intensity=.80;sun.intensity=1.45;fill.intensity=.32;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-115;sun.shadow.camera.right=115;sun.shadow.camera.top=105;sun.shadow.camera.bottom=-105;sun.shadow.camera.near=.1;sun.shadow.camera.far=350;sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;
 const aim=site==='customs'?worldEN(-60,120,23):worldEN(-78,-154,22);
 sun.target.position.copy(aim);scene.add(sun.target);sun.position.copy(aim).add(new T.Vector3(-95,95,-38));sun.shadow.camera.updateProjectionMatrix();
 function wash(e,s,y,angle,power){
   const l=new T.SpotLight(0xffc78d,power,92,angle,.88,2);l.position.copy(worldEN(e,s,.65));l.target.position.copy(worldEN(e-12,s,y));scene.add(l,l.target);
 }
 for(let z of [-151,-157,-163])wash(-66,z,22,Math.PI/5.5,2800);
 for(let z of [-187,-194,-201,-208])wash(-60,z,24,Math.PI/5.5,3600);
}
const group=createHeritage(scene,{texturePath:'/private/texture',baseline,detail});
const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.1,2200);
const e=Number(eye);
let start,target;
if(site==='customs'){start=[12-e*3,113+e*5];target=[-65,120,27];}
else if(site==='corner'){start=[-43-e*3,-130+e*4];target=[-82,-155,27];}
else {start=[12.55-e*3,-132.594+e*4];target=[-77,-153,25];}
camera.position.copy(worldEN(start[0],start[1],1.65));camera.lookAt(worldEN(target[0],target[1],target[2]));
const manager=T.DefaultLoadingManager;let done=false;manager.onLoad=()=>{r.render(scene,camera);done=true;window.renderOK=true;};
window.setTimeout(()=>{if(!done){r.render(scene,camera);done=true;window.renderOK=true;}},4000);
window.stats={detail,draws:group.children.length,tris:group.children.reduce((a,b)=>a+b.geometry.attributes.position.count/3,0),eye:camera.position.toArray(),target:worldEN(...target).toArray(),baseline};

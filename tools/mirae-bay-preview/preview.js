import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {loadMiraeBayPilot,miraeBayWorldMatrix} from '../../pudong-mirae-bay-pilot.js';
import {createMiraeDiagnosticGlass,createMiraeDiagnosticMetal} from '../../pudong-mirae-v9.js';
import survey from '../../reference/pudong-mirae-bay-blender-source.json' with {type:'json'};
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(900,600);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(r.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1.5,.03,300);scene.background=new T.Color(0x26323b);
// Synthetic controlled overcast exterior lighting, not a surveyed sky.
// A bright sky upper hemisphere, dark lower city/ground gradient and soft
// reflected broad source; no scene photograph or screen-facing material.
const W=256,H=128,pixels=new Float32Array(W*H*4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=y/(H-1),u=x/(W-1),up=Math.cos(Math.PI*v),light=Math.max(0,up);const horizon=Math.exp(-Math.abs(up)*5),soft=Math.exp(-((u-.24)**2)/.022-((v-.31)**2)/.035);const stripes=.5+.5*Math.cos(u*2*Math.PI*5);const j=(y*W+x)*4;
 const base=up>=0?.30+.52*light:.045+.09*horizon;
 pixels[j]=base*.82+soft*.48+horizon*stripes*.10;pixels[j+1]=base*.96+soft*.55+horizon*stripes*.12;pixels[j+2]=base*1.14+soft*.68+horizon*stripes*.14;pixels[j+3]=1;}
const hdr=new T.DataTexture(pixels,W,H,T.RGBAFormat,T.FloatType);hdr.mapping=T.EquirectangularReflectionMapping;hdr.colorSpace=T.LinearSRGBColorSpace;hdr.needsUpdate=true;
const pmrem=new T.PMREMGenerator(r);const env=pmrem.fromEquirectangular(hdr);scene.environment=env.texture;scene.environmentIntensity=.92;
const sun=new T.DirectionalLight(0xffe6cf,1.8);sun.position.set(-5,9,7);scene.add(sun);scene.add(new T.HemisphereLight(0xc8dfff,0x64605a,.65));
const composer=new EffectComposer(r);composer.addPass(new RenderPass(scene,camera));composer.addPass(new OutputPass()); // no nonselective bloom
const pilot=await loadMiraeBayPilot(new URLSearchParams(location.search).get('asset')||'../../private-assets/mirae-edge36-two-tier-meshopt.glb');scene.add(pilot.root);
const L=survey.edgeLengthM,F=survey.tierHeightM,H2=survey.twoTierHeightM,N=survey.priorPaneCountPerTier,P=L/N,phase={value:0};
const previous=new T.Group();previous.name='Prior exact V9.1 flat/recessed surfaces for same bay';
const gm=createMiraeDiagnosticGlass(phase,true),sm=createMiraeDiagnosticMetal('prior flat dark spandrel',phase,0x26373e,.61,2,true),mm=createMiraeDiagnosticMetal('prior flat mullion',phase,0x4a5d63,.82,2,true),rm=createMiraeDiagnosticMetal('prior flat recess',phase,0x16262d,.27,2,true);
const buckets=new Map();
function quad(a,b,c,d,mat,uv){let m=buckets.get(mat);if(!m){m={p:[],uv:[],i:[]};buckets.set(mat,m);}let k=m.p.length/3;m.p.push(...a,...b,...c,...d);m.uv.push(...uv);m.i.push(k,k+1,k+2,k,k+2,k+3);}
function surf(a,b,lo,hi,z,m){quad([a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],m,[a,lo+survey.physicalBottomY,b,lo+survey.physicalBottomY,b,hi+survey.physicalBottomY,a,hi+survey.physicalBottomY]);}
function reveal(l,r,lo,hi){quad([l,lo,0],[l,lo,-.12],[l,hi,-.12],[l,hi,0],rm,[l,lo,l,lo,l,hi,l,hi]);quad([r,lo,-.12],[r,lo,0],[r,hi,0],[r,hi,-.12],rm,[r,lo,r,lo,r,hi,r,hi]);quad([l,lo,0],[r,lo,0],[r,lo,-.12],[l,lo,-.12],rm,[l,lo,r,lo,r,lo,l,lo]);quad([l,hi,-.12],[r,hi,-.12],[r,hi,0],[l,hi,0],rm,[l,hi,r,hi,r,hi,l,hi]);}
for(let j=0;j<2;j++){let lo=j*F,hi=lo+F,bot=lo+.19*F,top=hi-.27*F;surf(0,L,lo,bot,0,sm);surf(0,L,top,hi,0,sm);for(let i=0;i<N;i++){const a=i*P,b=(i+1)*P,l=a+.055,rr=b-.055;surf(a,l,bot,top,0,mm);surf(rr,b,bot,top,0,mm);reveal(l,rr,bot,top);surf(l,rr,bot,top,-.12,gm);}}
for(const [mat,b] of buckets){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.i);g.computeVertexNormals();previous.add(new T.Mesh(g,mat));}scene.add(previous);
const views={front:{at:[L*.5,H2*.5,0],position:[L*.5,H2*.5,13],fov:42},grazing:{at:[L*.5,H2*.52,0],position:[L*.5-10,H2*.55,6.1],fov:42},detail:{at:[P,H2*.55,0],position:[P-1.6,H2*.55+.08,1.45],fov:38}};
function draw(variant,view,ao=true){const v=views[view];previous.visible=variant==='prior';pilot.root.visible=variant==='blender';pilot.root.traverse(o=>{if(o.isMesh)o.material.aoMapIntensity=ao?1:0;});camera.position.set(...v.position);camera.lookAt(...v.at);camera.fov=v.fov;camera.updateProjectionMatrix();r.info.autoReset=false;r.info.reset();composer.render();return {variant,view,ao,position:camera.position.toArray(),triangles:r.info.render.triangles,calls:r.info.render.calls};}
window.miraeBay={draw,pilot:pilot.metrics,worldMatrix:miraeBayWorldMatrix().toArray(),syntheticEnvironment:{resolution:[W,H],type:'analytic controlled outdoor hemisphere',notActualShanghaiHDR:true},revision:T.REVISION};draw('blender','front');window.miraeBayReady=true;

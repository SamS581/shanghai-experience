import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {getStaticLoaders} from './static-loaders.js';
import {bundFrame as b,toWorld} from '../../bund-frame.js';
import ring from '../../reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
const P=new URLSearchParams(location.search),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(800,500);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;document.body.appendChild(r.domElement);
const decoderRoot=P.get('decoderRoot')||'../../foundation/decoders/',entry=getStaticLoaders(r,decoderRoot);if(entry!==getStaticLoaders(r,decoderRoot))throw Error('KTX decoder singleton did not preserve renderer identity');
const camera=new T.PerspectiveCamera(42,1.6,.08,18000),scene=new T.Scene();scene.environment=null;scene.background=new T.Color(0x9eb7c9);scene.fog=new T.FogExp2(0x9eb7c9,.00024);
const sun=new T.DirectionalLight(0xffe6cf,3*.76),hemi=new T.HemisphereLight(0xc8dfff,0x64605a,3*.78);scene.add(sun,hemi);
const composer=new EffectComposer(r);composer.addPass(new RenderPass(scene,camera));composer.addPass(new OutputPass()); // no nonselective bloom
let current=null,currentTex=null,currentMaterials=[],stats=null;
const trim=name=>name.replaceAll('_',' ');const vector=q=>new T.Vector3(...q);
function basicWorld(){const a=vector(toWorld(...ring.ring[36].native,130)),bb=vector(toWorld(...ring.ring[37].native,130)),u=bb.clone().sub(a).normalize(),n=u.clone().cross(new T.Vector3(0,1,0)),c=a.clone().add(bb).multiplyScalar(.5);return {u,n,c};}
function dispose(){if(!current)return;scene.remove(current);const gs=new Set(),ms=new Set(),ts=new Set(),images=new Set();current.traverse(o=>{if(o.isMesh){gs.add(o.geometry);const m=o.material;ms.add(m);for(const v of Object.values(m))if(v?.isTexture){ts.add(v);if(v.image?.close)images.add(v.image);}}});for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose();for(const im of images)im.close();r.renderLists.dispose();current=null;currentTex=null;currentMaterials=[];}
function textureInfo(t){const format=Object.keys(T).find(k=>/Format$/.test(k)&&T[k]===t.format);return {name:t.name,width:t.image?.width??t.mipmaps[0]?.width,height:t.image?.height??t.mipmaps[0]?.height,isCompressedTexture:!!t.isCompressedTexture,format:t.format,formatName:format||null,colorSpace:t.colorSpace,flipY:t.flipY,mipmaps:t.mipmaps.map(q=>({width:q.width,height:q.height,bytes:q.data?.byteLength??null})),uploadedCompressedPayloadBytes:t.mipmaps.reduce((s,q)=>s+(q.data?.byteLength||0),0),internalFormat:t.internalFormat??null,mapping:t.mapping,wrapS:t.wrapS,wrapT:t.wrapT,minFilter:t.minFilter,magFilter:t.magFilter};}
async function loadVariant(kind,url){dispose();const start=performance.now(),g=await entry.gltf.loadAsync(url),root=g.scene;root.rotation.y=Math.PI;root.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);root.updateMatrixWorld(true);scene.add(root);current=root;
 const materials=new Map(),target=new Set();let triangles=0,meshes=0;
 root.traverse(o=>{if(!o.isMesh)return;meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;const m=o.material;materials.set(m.id,{name:m.name,normalCount:o.geometry.attributes.normal?.count??null,indexCount:o.geometry.index?.count??null});if(m.map?.name==='4236'||m.emissiveMap?.name==='4236'){if(!m.map||!m.emissiveMap)throw Error('Shared source slots lost '+m.name);if(m.map!==m.emissiveMap)throw Error('Shared source color-emissive identity lost '+m.name);target.add(m.map);currentMaterials.push({m,emissive:m.emissiveIntensity,color:m.color.clone()});}});
 if(target.size!==1)throw Error('Expected exactly one shared 4236 runtime texture: '+target.size+' materials '+currentMaterials.length);
 currentTex=[...target][0];const inf=textureInfo(currentTex);if(inf.width!==5712||inf.height!==4284||inf.colorSpace!==T.SRGBColorSpace||inf.flipY!==false)throw Error('Original texture resolution/sRGB/orientation not preserved '+JSON.stringify(inf));
 if(kind!=='jpeg'&&(!currentTex.isCompressedTexture||currentTex.mipmaps.length!==13))throw Error('KTX2 decode not compressed/full mip chain '+JSON.stringify(inf));
 stats={kind,meshes,triangles,materialCount:materials.size,sourceMaterialNames:[...new Set(currentMaterials.map(x=>x.m.name))].sort(),texture:inf,decodeMs:performance.now()-start};
 return stats;
}
function setMode(mode){const day=mode==='day';const az=(day?260:265)*Math.PI/180,el=(day?16:-12)*Math.PI/180;sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);sun.intensity=day?3*.76:.12*.76;hemi.intensity=day?3*.78:.46*.78;scene.background.setHex(day?0x9eb7c9:0x493f3b);scene.fog.color.setHex(day?0x9eb7c9:0x493f3b);scene.fog.density=day?.00024:.00020;r.toneMappingExposure=1.1;
 // Exact native original material parameters for all variants; same
 // authored diagnostic lamp changes, no codec-specific adjustment.
 for(const x of currentMaterials){x.m.emissiveIntensity=x.emissive;x.m.color.copy(x.color);}
}
function draw(view){if(!current)throw Error('No variant');if(view==='day'){setMode('day');camera.position.set(...toWorld(...b.stations.reveal,1.65));const az=95*Math.PI/180,el=9*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.fov=42;}
 else if(view==='night'){setMode('night');camera.position.set(...toWorld(...b.stations.ferry_midpoint,1.65));const az=43*Math.PI/180,el=9*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.fov=42;}
 else if(view==='grazing'){setMode('day');const {u,n,c}=basicWorld();camera.position.copy(c).addScaledVector(n,10).addScaledVector(u,-17);camera.lookAt(c);camera.fov=36;}
 else throw Error('Unsupported view');
 camera.updateProjectionMatrix();r.info.autoReset=false;r.info.reset();composer.render();return {view,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,triangles:r.info.render.triangles,calls:r.info.render.calls};
}
// Direct texture inspection on actual decoded GLTF texture, native source
// crop at magnification; GPU target may transcode to BC7/ETC/ASTC. No raw image
// is painted into result. Use no tone mapper and exact glTF row orientation.
function crop(){if(!currentTex)throw Error('No source texture');const c=new T.OrthographicCamera(-1,1,.625,-.625,.01,10);c.position.z=2;const s=new T.Scene(),g=new T.PlaneGeometry(2,1.25),uv=g.attributes.uv,x0=3730,x1=3930,y0=2250,y1=2440;for(let i=0;i<uv.count;i++){let x=uv.getX(i),y=uv.getY(i);uv.setXY(i,(x0+x*(x1-x0))/5712,(y0+(1-y)*(y1-y0))/4284);}const m=new T.MeshBasicMaterial({map:currentTex,toneMapped:false});s.add(new T.Mesh(g,m));const t=r.toneMapping;r.toneMapping=T.NoToneMapping;r.render(s,c);r.toneMapping=t;g.dispose();m.dispose();return {view:'crop',sourceRect:[x0,y0,x1,y1]};}
window.ktxProof={loadVariant,draw,crop,dispose,finish(){dispose();entry.dispose();composer.dispose();},revision:T.REVISION,decoderSingleton:true,glRenderer:r.getContext().getParameter(r.getContext().RENDERER),extensions:r.getContext().getSupportedExtensions(),decoderRoot};window.ktxReady=true;

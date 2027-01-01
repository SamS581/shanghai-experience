import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {nightMaterial} from '../../pudong-night-materials.js';
import {architecturalGlazing} from '../../pudong-architectural-glazing.js';
import {applyDayColorBalance} from '../../pudong-day-color-balance.js';
import {bundFrame as b,toWorld} from '../../bund-frame.js';
import {installPudongNativeClusterLodV1,decodePudongLodPatchV1} from '../../pudong-native-cluster-lod-v1.js';
import desc from '../../reference/pudong-native-lod-v1.json' with {type:'json'};
const P=new URLSearchParams(location.search),asset=P.get('asset'),patch=P.get('patch'),panel=P.get('panel');
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1280,720);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.debug.checkShaderErrors=true;
document.body.appendChild(r.domElement);const shaderErrors=[];r.debug.onShaderError=(gl,p,vs,fs)=>{shaderErrors.push([gl.getProgramInfoLog(p),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)]);throw Error('Native cluster actual shader compile failed '+JSON.stringify(shaderErrors));};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1280/720,.08,18000);scene.background=new T.Color(0x9eb7c9);scene.fog=new T.FogExp2(0x9eb7c9,.00024);
const sun=new T.DirectionalLight(0xffe6cf,3*.76),hemi=new T.HemisphereLight(0xc8dfff,0x64605a,3*.78);scene.add(sun,hemi);const composer=new EffectComposer(r);composer.addPass(new RenderPass(scene,camera));composer.addPass(new OutputPass());
const raw=await (await fetch(asset)).arrayBuffer(),h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==desc.sourceSHA256)throw Error('Original geometry SHA mismatch');
const group=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw,'')).scene;group.rotation.y=Math.PI;group.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);group.updateMatrixWorld(true);scene.add(group);
const phase={value:0},nightPairs=[];const observed=await new T.TextureLoader().loadAsync(panel);observed.colorSpace=T.SRGBColorSpace;observed.anisotropy=4;
group.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.name.startsWith('Dusk planting')){o.visible=false;return;}if(m.name==='Shanghai Tower parametric curtain wall'){o.material=architecturalGlazing(m,phase);return;}const n=nightMaterial(m,null,observed,true,null);applyDayColorBalance(m,m.name,phase);nightPairs.push([o,m,n]);});
const idx=await decodePudongLodPatchV1(await (await fetch(patch)).arrayBuffer(),h);
const exact=await installPudongNativeClusterLodV1(group,{sourceSHA:h,enabled:false}),lod=await installPudongNativeClusterLodV1(group,{sourceSHA:h,patches:idx,enabled:false});if(lod.audit().lodMeshes.length!==2)throw Error('Native LOD target source mismatch');
const cases={nanjingMid:{en:[-118.06163622111475,-128.04055570477962],bearing:80,el:4,h:1.5380000039935093},revealEast:{en:b.stations.reveal,bearing:95,el:6,h:1.65},revealMirror:{en:b.stations.reveal,bearing:95,el:-6,h:-8.91},ferryNorth:{en:b.stations.ferry_midpoint,bearing:5,el:5,h:1.65},ferrySouth:{en:b.stations.ferry_midpoint,bearing:170,el:4,h:1.65},dongchang:{en:b.stations.dongchang_terminal,bearing:35,el:10,h:1.65}};
function mode(m){const day=m==='day';phase.value=day?0:m==='dusk'?.48:1;const az=(day?260:265)*Math.PI/180,el=(day?16:m==='dusk'?-3:-12)*Math.PI/180;
 sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);
 sun.intensity=(day?3:m==='dusk'?.45:.12)*.76;hemi.intensity=(day?3:m==='dusk'?1.15:.46)*.78;scene.background.setHex(day?0x9eb7c9:m==='dusk'?0x687d9f:0x493f3b);scene.fog.color.copy(scene.background);scene.fog.density=day?.00024:m==='dusk'?.00029:.00020;r.toneMappingExposure=day?1.1:m==='dusk'?1.08:1.10;
 for(const [o,source,n] of nightPairs){o.material=day?source:n;n.userData.neonPhase.value=m==='dusk'?.52:1;n.color.copy(source.color).multiplyScalar(m==='dusk'?.84:.55);}
}
function draw(variant,m,view){mode(m);exact.setEnabled(false);lod.setEnabled(false);if(variant==='cluster')exact.setEnabled(true);else if(variant==='lod')lod.setEnabled(true);const v=cases[view];if(!v)throw Error('Unknown view');camera.position.set(...toWorld(...v.en,v.h));const az=v.bearing*Math.PI/180,el=v.el*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.updateProjectionMatrix();r.info.autoReset=false;r.info.reset();composer.render();if(shaderErrors.length)throw Error(JSON.stringify(shaderErrors));return {variant,mode:m,view,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,triangles:r.info.render.triangles,calls:r.info.render.calls,shaderErrors:shaderErrors.length,cluster:variant==='cluster'?exact.audit():variant==='lod'?lod.audit():null};}
window.nativeLodProof={draw,revision:T.REVISION,shaderErrors,scope:'Exact native Pudong GLB only, representative current root weather materials, true current cameras, no whole city/root reflections/bloom',finish(){exact.dispose();lod.dispose();composer.dispose();}};window.nativeLodReady=true;

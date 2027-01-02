/** Native baked F05 west physical downward diffuse irradiance.
 * No global SpotLight is added. Ten source points are muted by intensity,
 * keeping the baseline shader light-count permutation. Direct bounce only.
 */
import * as T from 'three';
import {geomDigestBrowser} from './hotel-lod-replace.js';
import pins from './terminal-canopy-irradiance-pins-v1.json' with {type:'json'};
const EPS=1e-7;
const close=(a,b,tol=EPS)=>Math.abs(a-b)<tol;
const closeArray=(a,b,tol=EPS)=>a.length===b.length&&a.every((v,i)=>close(v,b[i],tol));
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function fetchTerminalCanopyAtlas({path='./terminal-irradiance-assets/terminal-f05-canopy-floor-irradiance-v1.rgba',signal}={}){
 const response=await fetch(path,{signal,credentials:'same-origin',redirect:'error'});if(!response.ok)throw Error('Missing local F05 irradiance atlas');
 return new Uint8Array(await response.arrayBuffer());
}
export async function createTerminalFloorIrradiance(term,bytes,forecourtMaterial){
 if(![-.13,-3.63+3.5].includes(term.deckY)||term.tide!==0)throw Error('F05 irradiance atlas nominal deck/tide mismatch');
 if(!(bytes instanceof Uint8Array)||bytes.byteLength!==pins.rawBytes||await hash(bytes)!==pins.sha256)throw Error('F05 irradiance atlas byte pin mismatch');
 const west=term.previous.west;term.root.updateMatrixWorld(true);
 const worldToWest=new T.Matrix4().copy(west.matrixWorld).invert(),meshes=[];
 for(let group of [west,term.west.group])group.traverse(o=>{if(o.isMesh&&o.visible) meshes.push(o);});
 if(meshes.length!==pins.records.length)throw Error('F05 irradiance source mesh count mismatch');
 // Same native source geometry and local matrices as the offline bake. Fail closed if
 // any mesh, floor or emitter moved, vanished or was reordered.
 const rec=[],points=west.children.filter(o=>o.isPointLight&&Math.abs(o.position.y-3.11)<.00015&&[1.7,5.7].some(z=>Math.abs(o.position.z-z)<.00015));
 if(points.length!==pins.fixturePoints.length)throw Error('F05 irradiance fixture count mismatch');
 for(const [i,l] of points.entries()){let p=pins.fixturePoints[i];if(!closeArray(l.position.toArray(),p.position)||!close(l.intensity,p.intensity)||!close(l.distance,p.distance)||!close(l.decay,p.decay)||!closeArray(l.color.toArray(),p.colorLinear))throw Error('F05 irradiance fixture pin mismatch '+i);}
 for(const [i,m] of meshes.entries()){
  const p=pins.records[i],M=new T.Matrix4().multiplyMatrices(worldToWest,m.matrixWorld),n=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;
  if(m.name!==p.name||m.material.name!==p.material||n!==p.triangles||!closeArray(M.elements,p.localMatrix,1e-6)||await geomDigestBrowser(m.geometry)!==p.geometrySHA256)throw Error('F05 irradiance native geometry pin mismatch '+i+' '+m.name);
  if(p.receiver)rec.push(m);
 }
 if(rec.length!==pins.receiverCount)throw Error('F05 irradiance receiver count mismatch');
 const atlas=new T.DataTexture(bytes,pins.width,pins.height,T.RGBAFormat,T.UnsignedByteType);atlas.name='exact native F05 static floor irradiance';atlas.colorSpace=T.NoColorSpace;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearFilter;atlas.generateMipmaps=false;atlas.flipY=false;atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;atlas.needsUpdate=true;
 const mode={value:1},matrix={value:worldToWest},color={value:new T.Color().setRGB(...pins.colorLinear,T.LinearSRGBColorSpace)},map={value:atlas};
 // World to local projection uses validated existing native support; no vertex/index/UV changes.
 // Inject only at the standard physical directDiffuse stage. Result is reflected irradiance
 // (Beer/Fresnel unaffected), not surface emission and not a fake glowing floor.
 function material(m){
  if(!m.isMeshStandardMaterial)throw Error('F05 floor material must be physical');
  const q=m.clone();q.name=m.name+' [native F05 baked direct]';
  q.customProgramCacheKey=()=> 'F05-native-floor-irradiance-v3-source-stone';
  q.onBeforeCompile=shader=>{
   const o=shader.vertexShader,f=shader.fragmentShader;for(const [v,a] of [[o,'#include <common>'],[o,'#include <project_vertex>'],[f,'#include <common>'],[f,'#include <lights_fragment_end>']])if(v.split(a).length!==2)throw Error('F05 exact Three r188 shader anchor mismatch '+a);
   Object.assign(shader.uniforms,{f05FloorAtlas:map,f05FloorMode:mode,f05FloorWorldToLocal:matrix,f05FloorColor:color});
   shader.vertexShader=o.replace('#include <common>','#include <common>\nvarying vec3 vF05FloorLocal;\nvarying float vF05FloorUp;\nuniform mat4 f05FloorWorldToLocal;').replace('#include <project_vertex>',
   '#include <project_vertex>\nmat4 f05FloorLocalMatrix = f05FloorWorldToLocal * modelMatrix;\nvF05FloorLocal = (f05FloorLocalMatrix * vec4(transformed,1.0)).xyz;\nvF05FloorUp = abs(normalize(mat3(f05FloorLocalMatrix) * objectNormal).y);');
   shader.fragmentShader=f.replace('#include <common>','#include <common>\nvarying vec3 vF05FloorLocal;\nvarying float vF05FloorUp;\nuniform sampler2D f05FloorAtlas;\nuniform float f05FloorMode;\nuniform vec3 f05FloorColor;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     vec2 f05UV=(vF05FloorLocal.xz-vec2(${pins.xRange[0].toFixed(3)},${pins.zRange[0].toFixed(3)}))/vec2(${(pins.xRange[1]-pins.xRange[0]).toFixed(3)},${(pins.zRange[1]-pins.zRange[0]).toFixed(3)});
     if (f05UV.x>=0.0 && f05UV.x<=1.0 && f05UV.y>=0.0 && f05UV.y<=1.0 && vF05FloorUp>0.70) {
       vec4 f05Baked=texture2D(f05FloorAtlas,f05UV);
       float f05SupportY=mix(${pins.yRange[0].toFixed(3)},${pins.yRange[1].toFixed(3)},f05Baked.g);
       if (f05Baked.a>0.75 && abs(vF05FloorLocal.y-f05SupportY)<0.075) {
         reflectedLight.directDiffuse += f05FloorColor * (f05Baked.r*${pins.irradianceScale.toFixed(5)}*f05FloorMode) * BRDF_Lambert(material.diffuseContribution);
       }
     }
   `);
  };
  return q;
 }
 const sourceStone=rec.find(o=>o.name==='west F05 fixed segment 0').material;
 if(rec.filter(o=>o.name!=='sloping west forecourt').some(o=>o.material!==sourceStone))throw Error('F05 source floor material pin mismatch');
 const fore=material(rec.find(o=>o.name==='sloping west forecourt').material),stone=material(sourceStone),saved=new Map();let enabled=false,disposed=false;
 function setEnabled(on){
  if(disposed)throw Error('Disposed F05 bake');if(on===enabled)return;
  if(on){for(let o of rec){saved.set(o,o.material);o.material=o.name==='sloping west forecourt'?fore:stone;}for(let l of points)l.intensity=0;}
  else{for(let [o,m] of saved)o.material=m;saved.clear();for(const [i,l] of points.entries())l.intensity=pins.fixturePoints[i].intensity;}
  enabled=on;
 }
 function setMode(name){if(!['day','dusk','night'].includes(name))throw Error('Invalid F05 bake mode');mode.value=name==='day'?2/12:1;}
 function audit(){return {enabled,sourceSHA256:pins.sourceSHA256,atlasSHA256:pins.sha256,receivers:rec.length,sourceTriangleCount:pins.nativeTriangleCount,atlasBytes:bytes.byteLength,receiverTriangles:pins.receiverTriangleCount,fixtureCount:points.length,fixtureIntensitySum:points.reduce((s,l)=>s+l.intensity,0),addedGlobalSpotLights:0,textureNearestFallback:false,modeMultiplier:mode.value,geometryUnchanged:true,limits:'Diffuse static native floors only, no dynamic shadows or specular. No global shader light-count change.'};}
 function dispose(){if(disposed)return;setEnabled(false);disposed=true;fore.dispose();stone.dispose();atlas.dispose();}
 return {setEnabled,setMode,audit,dispose};
}

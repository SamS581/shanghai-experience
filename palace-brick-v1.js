/** Optional pale stoneware-faced Palace PBR. Source pins; no photo projection. */
import * as T from 'three';
const TARGET='hn1-wash-palace-0.70;palace-source-v39-cream';
const KEYS=[TARGET,TARGET+':palace-v1-baked-irradiance',TARGET+':palace-v80-survey-baked-irradiance'];
const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');
const arrayHash=a=>digest(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength));
function once(s,key,newValue){if(s.split(key).length!==2)throw Error('Palace brick exact shader marker mismatch '+key);return s.replace(key,newValue);}
export function createMetricUV3(g,pitch){
 const p=g.attributes.position.array; if(g.index||p.length%9)throw Error('Expected nonindexed native cream triangles');
 const uv=new Float32Array(p.length/3*2),o=new T.Vector3(98.48070808333019,0,-333.13434999993893);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),pt=new T.Vector3();
 let maxRelative=0, edges=0, degenerate=0;
 for(let j=0;j<p.length;j+=9){a.fromArray(p,j);b.fromArray(p,j+3);c.fromArray(p,j+6);
  n.crossVectors(b.clone().sub(a),c.clone().sub(a));const len=n.length();
  if(len<1e-10){degenerate++;n.set(0,0,1);}else n.multiplyScalar(1/len);
  // One plane basis per native face. Quantize only direction at 1e-5
  // to make coplanar faces share the same world-local phase.
  n.set(...n.toArray().map(x=>Math.round(x*1e5)/1e5)).normalize();
  u.set(n.z,0,-n.x);
  if(u.lengthSq()<1e-8){u.set(1,0,0);v.set(0,0,1);}else{
   u.normalize(); if(Math.abs(u.x)>=Math.abs(u.z)?u.x<0:u.z<0)u.negate();
   v.crossVectors(n,u).normalize();if(v.y<0)v.negate();
  }
  for(let k=0;k<3;k++){let q=j+k*3,i=(q/3)*2;pt.fromArray(p,q).sub(o);uv[i]=pt.dot(u)/pitch[0];uv[i+1]=pt.dot(v)/pitch[1];}
  if(len>=1e-10)for(let k=0;k<3;k++){const l=(k+1)%3,i=(j/3+k)*2,h=(j/3+l)*2,d=Math.hypot(p[j+k*3]-p[j+l*3],p[j+k*3+1]-p[j+l*3+1],p[j+k*3+2]-p[j+l*3+2]);if(d<.003)continue;
   const projected=Math.hypot((uv[i]-uv[h])*pitch[0],(uv[i+1]-uv[h+1])*pitch[1]);maxRelative=Math.max(maxRelative,Math.abs(projected/d-1));edges++;
  }
 }
 if(!uv.every(Number.isFinite)||maxRelative>.008)throw Error('Cream metric UV3 error '+maxRelative);
 return {attribute:new T.Float32BufferAttribute(uv,2),maxRelative,edges,degenerate};
}
export async function bindPalaceBrick({group,pins,targetPin,textures,enabled=false}){
 if(JSON.stringify(pins.periodM)!=='[0.87,1.44]'||targetPin.key!==TARGET)throw Error('Palace brick source contract mismatch');
 const matches=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&KEYS.includes(o.material.customProgramCacheKey()));
 if(matches.length!==1)throw Error('Exact cream target count '+matches.length);
 const mesh=matches[0],g=mesh.geometry,m=mesh.material;
 if(g.attributes.uv3||g.index||g.attributes.position.count!==targetPin.vertices||m.userData.metric.join(',')!=='2,2')throw Error('Cream geometry/ownership mismatch');
 for(const [a,hash] of [['position',targetPin.sourcePositionSHA256],['normal',targetPin.sourceNormalSHA256],['uv',targetPin.sourceUVSHA256],['uv1',targetPin.sourceUV1SHA256]])if(await arrayHash(g.attributes[a].array)!==hash)throw Error('Cream source '+a+' changed');
 const source={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,color:m.color.clone(),normalScale:m.normalScale.clone(),roughness:m.roughness};
 if(!source.map||!source.normalMap||!source.roughnessMap)throw Error('Expected original mapped cream material');
 const maps=['color','normal','roughness'].map(slot=>{const tex=textures[slot];if(!tex?.isTexture||tex.image?.width!==pins.width||tex.image?.height!==pins.height||tex.colorSpace!==(slot==='color'?T.SRGBColorSpace:T.NoColorSpace))throw Error('Invalid cream visual map '+slot); const t=tex.clone();t.channel=3;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.offset.set(0,0);t.rotation=0;t.anisotropy=8;t.needsUpdate=true;return t});
 const uv=createMetricUV3(g,pins.periodM),old=m.onBeforeCompile,key=m.customProgramCacheKey,state={value:0};
 g.setAttribute('uv3',uv.attribute);
 m.onBeforeCompile=function(sh,renderer){old.call(this,sh,renderer);sh.uniforms.palaceBrickOn=state;
  sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nuniform float palaceBrickOn;');
  // Full scanned map already supplies the mortar joints. Suppress only the
  // old cream grid on this material; other V39 wash/surface code untouched.
  sh.fragmentShader=once(sh.fragmentShader,'if(p37On>.5){vec3 p37N=normalize(hnNorm);','if(p37On>.5&&palaceBrickOn<.5){vec3 p37N=normalize(hnNorm);');
 };
 m.customProgramCacheKey=function(){return key.call(this)+':palace-brick-v1';};
 function apply(on){state.value=on?1:0;m.map=on?maps[0]:source.map;m.normalMap=on?maps[1]:source.normalMap;m.roughnessMap=on?maps[2]:source.roughnessMap;m.color.copy(on?new T.Color(0xffffff):source.color);m.normalScale.copy(on?new T.Vector2(.53,.53):source.normalScale);m.roughness=on?.92:source.roughness;m.needsUpdate=true;}
 apply(enabled);
 return {setEnabled(on){apply(!!on);return this.audit()},audit(){return {enabled:!!state.value,targetMeshes:1,sourceTriangles:g.attributes.position.count/3,metricPeriodM:pins.periodM,maxMetricEdgeError:uv.maxRelative,checkedEdges:uv.edges,degenerateTriangles:uv.degenerate,unchangedGeometry:mesh.geometry===g,baselineRestored:!state.value&&m.map===source.map&&m.normalMap===source.normalMap&&m.roughnessMap===source.roughnessMap&&m.color.equals(source.color)&&m.normalScale.equals(source.normalScale)&&m.roughness===source.roughness,uvChannel:3};}};
}
export async function preparePalaceBrick(group,pins,targetPin,{path='./palace-brick-v1-assets',enabled=false}={}){
 const maps={};
 try{await Promise.all(Object.entries(pins.files).map(async ([slot,info])=>{const u=new URL(path+'/'+info.file,location.href);if(u.origin!==location.origin)throw Error('Cream source same-origin only');
  const res=await fetch(u,{redirect:'error'});if(!res.ok)throw Error('Cream source HTTP '+res.status);const bytes=await res.arrayBuffer();if(bytes.byteLength!==info.bytes||await digest(bytes)!==info.sha256)throw Error('Cream source integrity mismatch '+slot);
  const local=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));try{const t=await new T.TextureLoader().loadAsync(local);maps[slot]=t;t.colorSpace=slot==='color'?T.SRGBColorSpace:T.NoColorSpace;}finally{URL.revokeObjectURL(local);}
 }));
 return await bindPalaceBrick({group,pins,targetPin,textures:maps,enabled});}
 finally{for(const t of Object.values(maps))t.dispose();}
}

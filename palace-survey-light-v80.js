// Optional Cycles-baked exact engineering V76 Palace masonry irradiance.
// Retains original material, world positions, normals, uv/uv1, collision and
// source wash; binds a third independent normalized UV set for the light map.
import * as T from 'three';
async function digest(a){const b=a instanceof ArrayBuffer?a:a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');}
function replaceOnce(s,key,value){if(s.split(key).length!==2)throw Error('Palace bake shader/source occurrence mismatch '+key.slice(0,80));return s.replace(key,value);}
async function checked(url,size,sha){let u=new URL(url,location.href);if(u.origin!==location.origin)throw Error('Palace source same-origin only');const response=await fetch(u,{redirect:'error'});if(!response.ok)throw Error('Palace bake asset HTTP '+response.status);let a=await response.arrayBuffer();if(a.byteLength!==size||await digest(a)!==sha)throw Error('Palace bake asset integrity mismatch');return a;}
export async function bindPalaceSurveyLightV80({group,pins,uvBytes,texture,enabled=false}){
 if(uvBytes.byteLength!==pins.uvBytes||await digest(uvBytes)!==pins.uvSHA256||pins.target.length!==3||pins.sourceGeometry!=='V76-engineering'||pins.target.reduce((n,x)=>n+x.vertices/3,0)!==93136)throw Error('Palace exact UV/target pins mismatch');
 if(!pins.validityAlpha||texture.channel!==2||texture.colorSpace!==T.NoColorSpace)throw Error('Palace bake requires linear third UV channel');
 const state={value:enabled?1:0},chosen=[],matSet=new Set();let gain=pins.gain;
 const nodes=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material));
 // Verify the four target objects fully before modifying any geometry.
 for(const p of pins.target){
  const matches=nodes.filter(o=>o.material.customProgramCacheKey()===p.key);
  if(matches.length!==1)throw Error('Palace native material target count '+p.key);
  const o=matches[0],g=o.geometry,m=o.material;
  if(g.index||g.attributes.position.count!==p.vertices||g.attributes.uv2||m.lightMap||m.aoMap||matSet.has(m))throw Error('Palace native geometry/ownership mismatch');
  for(const [a,hash] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256]])if(await digest(g.attributes[a].array)!==hash)throw Error('Palace source '+p.key+' '+a+' changed');
  if(p.start<0||p.start*4+p.vertices*4>uvBytes.byteLength)throw Error('Palace UV bounds');
  const bytes=new DataView(uvBytes,p.start*4,p.vertices*4),u=new Uint16Array(p.vertices*2);for(let i=0;i<u.length;i++)u[i]=bytes.getUint16(i*2,true);
  chosen.push({o,g,m,u,p,old:m.onBeforeCompile,key:m.customProgramCacheKey});matSet.add(m);
 }
 if(chosen.reduce((n,x)=>n+x.p.vertices*4,0)!==uvBytes.byteLength)throw Error('Palace UV byte coverage mismatch');
 for(const rec of chosen){
  const {g,m,u,old,key}=rec;
  g.setAttribute('uv2',new T.Uint16BufferAttribute(u,2,true));m.lightMap=texture;
  // Blender unit diffuse radiance -> Three irradiance times PI. Source
  // lighting units are authored normalization rather than calibrated lumens.
  m.lightMapIntensity=pins.decodeScale*Math.PI*pins.gain;
  m.onBeforeCompile=function(sh,renderer){
   old.call(this,sh,renderer);
   sh.uniforms.palaceBakeOn=state;
   sh.fragmentShader=replaceOnce(sh.fragmentShader,'#include <common>','#include <common>\nuniform float palaceBakeOn;');
   const chunk=T.ShaderChunk.lights_fragment_maps;
   const oldMap='vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;';
   const newMap='vec3 lightMapIrradiance = (lightMapTexel.rgb * lightMapTexel.rgb) * lightMapIntensity * palaceBakeOn * smoothstep(.20,.80,lightMapTexel.a) * hnAmount * smoothstep(5.95,6.25,max(0.,hnWorld.y-hnGrade));';
   sh.fragmentShader=replaceOnce(sh.fragmentShader,'#include <lights_fragment_maps>',replaceOnce(chunk,oldMap,newMap));
   const marker='reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.64,.255)*(hnAmount*flux37*RECIPROCAL_PI);';
   sh.fragmentShader=replaceOnce(sh.fragmentShader,marker,`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.64,.255)*(hnAmount*flux37*RECIPROCAL_PI)*mix(1.,${pins.legacyMix.toFixed(5)},palaceBakeOn*smoothstep(.20,.80,lightMapTexel.a)*smoothstep(5.95,6.25,max(0.,hnWorld.y-hnGrade)));`);
  };
  m.customProgramCacheKey=function(){return key.call(this)+':palace-v80-survey-baked-irradiance';};m.needsUpdate=true;
 }
 return {setGain(next){if(![6,12,18,24,36,96,180].includes(next))throw Error('Unapproved Palace gain trial');gain=next;for(const {m} of chosen)m.lightMapIntensity=pins.decodeScale*Math.PI*gain;return this.audit();},setEnabled(on){state.value=on?1:0;return this.audit();},audit(){return {enabled:state.value===1,targetMeshes:chosen.length,sourceTriangles:chosen.reduce((n,c)=>n+c.p.vertices/3,0),textureWidth:pins.width,textureHeight:pins.height,newUVChannel:2,uvBytes:pins.uvBytes,textureBytes:pins.textureBytes,normalizedGain:gain,legacyMix:pins.legacyMix,unchangedGeometry:chosen.every(c=>c.o.geometry===c.g&&c.g.attributes.position.count===c.p.vertices),source:'Exact native Palace V76 engineering cream/red/trim, physically simulated authored fixtures; no photo pixels, not measured photometry'};}};
}
export async function preparePalaceSurveyLightV80(group,pins,{path='./palace-survey-light-v80-assets',enabled=false}={}){
 const [uvBytes,imageBytes]=await Promise.all([checked(path+'/'+pins.uv,pins.uvBytes,pins.uvSHA256),checked(path+'/'+pins.texture,pins.textureBytes,pins.sha256)]);
 const url=URL.createObjectURL(new Blob([imageBytes],{type:'image/webp'}));let texture=null;
 try{
  texture=await new T.TextureLoader().loadAsync(url);
  if(texture.image.width!==pins.width||texture.image.height!==pins.height)throw Error('Palace bake texture dimensions');
  texture.colorSpace=T.NoColorSpace;texture.channel=2;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.flipY=true;texture.needsUpdate=true;
  return await bindPalaceSurveyLightV80({group,pins,uvBytes,texture,enabled});
 }catch(e){texture?.dispose();throw e;}finally{URL.revokeObjectURL(url);}
}

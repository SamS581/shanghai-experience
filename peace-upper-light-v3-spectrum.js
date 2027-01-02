// Optional Cycles-baked exact native upper Peace masonry irradiance.
// Retains original material, world positions, normals, uv/uv1, collision and
// source wash; binds a third independent normalized UV set for the light map.
import * as T from 'three';
async function digest(a){const b=a instanceof ArrayBuffer?a:a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');}
function replaceOnce(s,key,value){if(s.split(key).length!==2)throw Error('Peace bake shader/source occurrence mismatch '+key.slice(0,80));return s.replace(key,value);}
async function checked(url,size,sha){let u=new URL(url,location.href);if(u.origin!==location.origin)throw Error('Peace source same-origin only');const response=await fetch(u,{redirect:'error'});if(!response.ok)throw Error('Peace bake asset HTTP '+response.status);let a=await response.arrayBuffer();if(a.byteLength!==size||await digest(a)!==sha)throw Error('Peace bake asset integrity mismatch');return a;}
export async function bindPeaceUpperLight({group,pins,uvBytes,texture,alternatePins,alternateTexture,enabled=false}){
 if(uvBytes.byteLength!==pins.uvBytes||await digest(uvBytes)!==pins.uvSHA256||pins.target.length!==4)throw Error('Peace exact UV/target pins mismatch');
 if(texture.channel!==2||texture.colorSpace!==T.NoColorSpace)throw Error('Peace bake requires linear third UV channel');
 // A/B is restricted to matched source identity and equal decode mapping.
 if(!alternatePins||!alternateTexture||alternatePins.uvSHA256!==pins.uvSHA256||alternatePins.uvBytes!==pins.uvBytes||
  alternatePins.width!==pins.width||alternatePins.height!==pins.height||alternatePins.decodeScale!==pins.decodeScale||
  alternatePins.legacyMix!==pins.legacyMix||JSON.stringify(alternatePins.target)!==JSON.stringify(pins.target)||
  alternateTexture.channel!==2||alternateTexture.colorSpace!==T.NoColorSpace||alternateTexture===texture)
  throw Error('Peace spectrum comparison source identity mismatch');
 let spectrum='warm';
 const state={value:enabled?1:0},chosen=[],matSet=new Set();let gain=pins.gain;
 const nodes=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material));
 // Verify the four target objects fully before modifying any geometry.
 for(const p of pins.target){
  const matches=nodes.filter(o=>o.material.customProgramCacheKey()===p.key);
  if(matches.length!==1)throw Error('Peace native material target count '+p.key);
  const o=matches[0],g=o.geometry,m=o.material;
  if(g.index||g.attributes.position.count!==p.vertices||g.attributes.uv2||m.lightMap||m.aoMap||matSet.has(m))throw Error('Peace native geometry/ownership mismatch');
  for(const [a,hash] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256]])if(await digest(g.attributes[a].array)!==hash)throw Error('Peace source '+p.key+' '+a+' changed');
  if(p.start<0||p.start*4+p.vertices*4>uvBytes.byteLength)throw Error('Peace UV bounds');
  const bytes=new DataView(uvBytes,p.start*4,p.vertices*4),u=new Uint16Array(p.vertices*2);for(let i=0;i<u.length;i++)u[i]=bytes.getUint16(i*2,true);
  chosen.push({o,g,m,u,p,old:m.onBeforeCompile,key:m.customProgramCacheKey});matSet.add(m);
 }
 if(chosen.reduce((n,x)=>n+x.p.vertices*4,0)!==uvBytes.byteLength)throw Error('Peace UV byte coverage mismatch');
 for(const rec of chosen){
  const {g,m,u,old,key}=rec;
  g.setAttribute('uv2',new T.Uint16BufferAttribute(u,2,true));m.lightMap=texture;
  // Blender unit diffuse radiance -> Three irradiance times PI. Source
  // lighting units are authored normalization rather than calibrated lumens.
  m.lightMapIntensity=pins.decodeScale*Math.PI*pins.gain;
  m.onBeforeCompile=function(sh,renderer){
   old.call(this,sh,renderer);
   sh.uniforms.peaceBakeOn=state;
   sh.fragmentShader=replaceOnce(sh.fragmentShader,'#include <common>','#include <common>\nuniform float peaceBakeOn;');
   const chunk=T.ShaderChunk.lights_fragment_maps;
   const oldMap='vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;';
   const newMap='vec3 lightMapIrradiance = (lightMapTexel.rgb * lightMapTexel.rgb) * lightMapIntensity * peaceBakeOn * hnAmount;';
   sh.fragmentShader=replaceOnce(sh.fragmentShader,'#include <lights_fragment_maps>',replaceOnce(chunk,oldMap,newMap));
   const marker='reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.76,.49)*(';
   sh.fragmentShader=replaceOnce(sh.fragmentShader,marker,`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.76,.49)*mix(1.,${pins.legacyMix.toFixed(5)},peaceBakeOn)*(`);
  };
  m.customProgramCacheKey=function(){return key.call(this)+':peace-v1-baked-irradiance';};m.needsUpdate=true;
 }
 return {setSpectrum(next){if(!['neutral','warm'].includes(next))throw Error('Unknown Peace spectrum');spectrum=next;for(const {m} of chosen)m.lightMap=next==='warm'?texture:alternateTexture;return this.audit();},setGain(next){if(![6,36,96,180].includes(next))throw Error('Unapproved Peace gain trial');gain=next;for(const {m} of chosen)m.lightMapIntensity=pins.decodeScale*Math.PI*gain;return this.audit();},setEnabled(on){state.value=on?1:0;return this.audit();},audit(){return {enabled:state.value===1,targetMeshes:chosen.length,sourceTriangles:chosen.reduce((n,c)=>n+c.p.vertices/3,0),textureWidth:pins.width,textureHeight:pins.height,newUVChannel:2,uvBytes:pins.uvBytes,textureBytes:pins.textureBytes,normalizedGain:gain,spectrum,sourceRGBScale:spectrum==='warm'?pins.sourceRGBScale:alternatePins.sourceRGBScale,legacyMix:pins.legacyMix,unchangedGeometry:chosen.every(c=>c.o.geometry===c.g&&c.g.attributes.position.count===c.p.vertices),source:'Exact native upper Peace HR3, physically simulated authored fixtures; no photo pixels, not measured photometry'};}};
}
async function decodeTexture(imageBytes,pins){
 const url=URL.createObjectURL(new Blob([imageBytes],{type:'image/webp'}));let texture=null;
 try{
  texture=await new T.TextureLoader().loadAsync(url);
  if(texture.image.width!==pins.width||texture.image.height!==pins.height)throw Error('Peace bake texture dimensions');
  texture.colorSpace=T.NoColorSpace;texture.channel=2;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.flipY=true;texture.needsUpdate=true;
  return texture;
 }catch(e){texture?.dispose();throw e;}finally{URL.revokeObjectURL(url);}
}
export async function preparePeaceUpperLight(group,pins,alternatePins,{path='./peace-light-v3-assets',alternatePath='./peace-light-v2-assets',enabled=false}={}){
 const [uvBytes,imageBytes,alternateBytes]=await Promise.all([checked(path+'/'+pins.uv,pins.uvBytes,pins.uvSHA256),checked(path+'/'+pins.texture,pins.textureBytes,pins.sha256),checked(alternatePath+'/'+alternatePins.texture,alternatePins.textureBytes,alternatePins.sha256)]);
 const decoded=await Promise.allSettled([decodeTexture(imageBytes,pins),decodeTexture(alternateBytes,alternatePins)]);
 if(decoded.some(x=>x.status!=='fulfilled')){for(const r of decoded)if(r.status==='fulfilled')r.value.dispose();throw Error('Peace spectrum decode failed');}
 const [texture,alternateTexture]=decoded.map(x=>x.value);
 try{return await bindPeaceUpperLight({group,pins,uvBytes,texture,alternatePins,alternateTexture,enabled});}
 catch(e){texture.dispose();alternateTexture.dispose();throw e;}
}

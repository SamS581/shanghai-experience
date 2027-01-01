/** Local physically derived ambient visibility, separate diagnostic from screen-space AO.
 * Adds one normalized U8 scalar per original/near vertex; never alters UV0 or source colors.
 */
import * as T from 'three';
import {geomDigestBrowser} from './hotel-lod-replace.js';
const TARGETS=[26,54,83],PIN='24ead323cb5b20670295e78dcddbd804a00189bd',ATTR='hotelContactAO';
const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function fetchHotelContactAO({assetRoot='hotel-contact-ao-assets/',manifestSHA256}={}){
 if(!manifestSHA256)throw Error('contact AO manifest must be independently pinned');
 const url=new URL(assetRoot+'contact-ao-assets.json',location.href);if(url.origin!==location.origin)throw Error('contact AO same-origin only');
 const r=await fetch(url);if(!r.ok)throw Error('contact AO manifest HTTP '+r.status);const b=await r.arrayBuffer();if(await digest(b)!==manifestSHA256)throw Error('contact AO manifest SHA mismatch');const manifest=JSON.parse(new TextDecoder().decode(b));return {manifest,load:async spec=>{const f=new URL(spec.name,new URL('.',url));if(f.origin!==url.origin)throw Error('contact AO asset origin');const a=await fetch(f);if(!a.ok)throw Error('contact AO asset HTTP '+a.status);const bytes=await a.arrayBuffer();if(bytes.byteLength!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('contact AO bytes/hash mismatch '+spec.name);return new Uint8Array(bytes);}};
}
export async function installHotelContactAO(group,{manifest,load,screenAOEnabled,rootScene=group.parent,strength=.65}={}){
 if(screenAOEnabled!==false)throw Error('contact AO requires explicit dynamic screen AO disabled');
 if(manifest?.sourcePin!==PIN||JSON.stringify(manifest?.targetIDs)!==JSON.stringify(TARGETS)||!Array.isArray(manifest.targets)||manifest.targets.length!==3||typeof load!=='function')throw Error('contact AO wrong source pin/target');
 if(!rootScene?.isObject3D)throw Error('contact AO root scene required for material-sharing audit');
 const plans=[];const gain={value:Math.max(0,Math.min(1,strength))};
 for(const id of TARGETS){
  const o=group.children[id],r=manifest.targets.find(x=>x.id===id);if(!r||!o?.isMesh||!o.material?.userData.hn1Material||o.material.transparent||o.material.alphaTest>0||o.material.aoMap||!o.material.isMeshStandardMaterial||o.geometry.getAttribute(ATTR))throw Error('contact AO material/geometry unsupported '+id);
  const old=await geomDigestBrowser(o.geometry);let variant=old===r.sourceNativeSHA256?'near':old===r.sourceOriginalSHA256?'original':null;if(!variant)throw Error('contact AO exact native source digest mismatch '+id);
  const spec=r[variant],bytes=await load(spec);if(!(bytes instanceof Uint8Array)||bytes.length!==spec.bytes||bytes.length!==o.geometry.attributes.position.count||await digest(bytes)!==spec.sha256)throw Error('contact AO payload mismatch '+id);
  let refs=[];rootScene.traverse(x=>{if(x.isMesh&&(x.material===o.material||Array.isArray(x.material)&&x.material.includes(o.material)))refs.push(x);});if(refs.length!==1||refs[0]!==o)throw Error('contact AO shared material requires separate attribute coverage '+id);
  plans.push({id,o,r,variant,geom:o.geometry,mat:o.material,bytes,old,prior:o.material.onBeforeCompile,key:o.material.customProgramCacheKey});
 }
 // Apply only after all SHA, source and shared-material checks passed.
 for(const p of plans){
  p.geom.setAttribute(ATTR,new T.BufferAttribute(p.bytes,1,true));
  const compiledKey=p.key.call(p.mat);
  p.mat.onBeforeCompile=function(shader,renderer){
   p.prior.call(this,shader,renderer);
   for(const a of ['#include <common>','#include <begin_vertex>'])if(shader.vertexShader.split(a).length!==2)throw Error('contact AO vertex shader anchor mismatch');
   for(const a of ['#include <common>','#include <aomap_fragment>'])if(shader.fragmentShader.split(a).length!==2)throw Error('contact AO fragment shader anchor mismatch');
   shader.uniforms.hotelContactAOStrength=gain;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float hotelContactAO;\nvarying float vHotelContactAO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHotelContactAO=hotelContactAO;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float hotelContactAOStrength;\nvarying float vHotelContactAO;').replace('#include <aomap_fragment>','#include <aomap_fragment>\nfloat hotelAmbientVisibility=mix(1.0,clamp(vHotelContactAO,0.0,1.0),hotelContactAOStrength);\nif(hotelContactAOStrength>0.0) reflectedLight.indirectDiffuse *= min(vec3(1.0),computeMultiBounceOcclusion(hotelAmbientVisibility, material.diffuseContribution));');
  };
  p.mat.customProgramCacheKey=()=>compiledKey+'-hotel-contact-ao-v1';p.mat.needsUpdate=true;
 }
 let installed=true;return {audit:()=>({sourcePin:PIN,installed,targetIDs:plans.map(p=>p.id),variants:plans.map(p=>p.variant),geometryIdentity:plans.every(p=>p.o.geometry===p.geom),materialIdentity:plans.every(p=>p.o.material===p.mat),bytes:plans.reduce((n,p)=>n+p.bytes.length,0),strength:gain.value,indirectDiffuseOnly:true,screenAO:false}),setStrength:x=>{if(!Number.isFinite(x))throw Error('invalid AO strength');gain.value=Math.max(0,Math.min(1,x));},restore:()=>{if(!installed)return;for(const p of plans){if(p.o.geometry!==p.geom||p.o.material!==p.mat)throw Error('contact AO external geometry/material switch; remove AO before LOD change');}for(const p of plans){p.geom.deleteAttribute(ATTR);p.mat.onBeforeCompile=p.prior;p.mat.customProgramCacheKey=p.key;p.mat.needsUpdate=true;}installed=false;}};
}

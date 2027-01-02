/** Native WEST V2 material-response bridge for the primary metric city.
 * Single shared renderer, no photo projection, no reflection or transmission
 * render pass. The two exact predecessor Fresnel formulas are restored in the
 * regular scene envmap. All day emission starts at zero; source physical
 * fixtures and behind-glass room backings adapt with light dial. */
export function patchWestPaneShader(shader,kind){
 if(!['peace','palace','ordinary'].includes(kind))throw Error('unknown native WEST optical role');
 const token='#include <opaque_fragment>';if(shader.fragmentShader.split(token).length!==2)throw Error('WEST Fresnel exact shader hook missing');
 const abs=kind==='palace'?'(1.-westF)*.12':'(1.-westF)*(.09+.07*(1.-westNoV))';
 const rough=kind==='peace'?'.065':kind==='palace'?'.105':'.145';
 const reflection=kind==='palace'?'vec3(.12,.17,.21)':'vec3(.11,.14,.16)';
 const absorption=kind==='palace'?'vec3(.020,.026,.027)':'vec3(.018,.022,.021)';
 shader.fragmentShader=shader.fragmentShader.replace(token,`
 vec3 westView=normalize(vViewPosition);
 float westNoV=clamp(abs(dot(normal,westView)),0.,1.);
 float westF=.075+.925*pow(1.-westNoV,5.);
 float westAbs=${abs};
 vec3 westReflection=${reflection};
 #ifdef USE_ENVMAP
 westReflection=getIBLRadiance(westView,normal,${rough});
 #endif
 float westAlpha=clamp(westF+westAbs,.06,.98);
 outgoingLight=(westReflection*westF+${absorption}*westAbs)/westAlpha;
 diffuseColor.a=westAlpha;
 ${token}`);
}
const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function prepareWestMaterialResponse(scene){
 const all=new Set();scene.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))all.add(o.material)});
 const records=[],glass=[],emission=[];
 for(const m of all){
  const u=m.userData??{},kind=u.westGlassModel,e=u.westNightEmission;
  if(!kind&&!e)continue;
  const r={m,old:m.onBeforeCompile,key:m.customProgramCacheKey,emissive:m.emissive?.clone(),intensity:m.emissiveIntensity,transparent:m.transparent,depthWrite:m.depthWrite};records.push(r);
  if(kind){
   if(e||!m.transparent||!m.isMeshStandardMaterial||!['peace','palace','ordinary'].includes(kind))throw Error('Invalid source nonemitting optical material '+m.name);
   const k=r.key.call(m);r.wrap=function(s,renderer){r.old.call(this,s,renderer);patchWestPaneShader(s,kind)};r.next=()=>k+':west-v2-fresnel:'+kind;
   m.onBeforeCompile=r.wrap;m.customProgramCacheKey=r.next;m.depthWrite=false;m.needsUpdate=true;glass.push(r);
  }
  if(e){
   if(!m.emissive?.isColor||!Array.isArray(e.linearRGB)||e.linearRGB.length!==3||!e.linearRGB.every(x=>Number.isFinite(x)&&x>=0&&x<=2.5))throw Error('Invalid source WEST night material');
   const max=Math.max(...e.linearRGB);if(!(max>0)||!Number.isFinite(e.duskScale)||!Number.isFinite(e.nightScale)||e.duskScale!==1||e.nightScale>1.3)throw Error('WEST native source emission bound');
   r.e=e;r.strength=max;r.color=e.linearRGB.map(x=>x/max);emission.push(r)
  }
 }
 let disposed=false,mode=null;
 function setLight(light){if(disposed)throw Error('WEST material response disposed');if(!Number.isFinite(light))throw Error('WEST light dial invalid');mode=light;
  const dusk=smooth(1.25,2.25,light),late=smooth(2.25,4,light);
  for(const r of emission){const {m,e}=r;m.emissive.setRGB(...r.color);m.emissiveIntensity=r.strength*dusk*(1+(e.nightScale-1)*late);}
  return audit();
 }
 function audit(){return {active:!disposed,mode,glassMaterials:glass.length,emissionMaterials:emission.length,dayEmissionZero:emission.every(r=>r.m.emissiveIntensity===0),glassNonemitting:glass.every(r=>r.m.emissiveIntensity===0||r.m.emissive?.toArray().every(v=>v===0)),fixtureMaterials:emission.filter(r=>r.m.userData.fixture===true).length,additionalRenderPasses:0}}
 function dispose(){if(disposed)return;for(const r of records){if(r.wrap){if(r.m.onBeforeCompile!==r.wrap||r.m.customProgramCacheKey!==r.next)throw Error('Unregister WEST material from primary pipeline before disposal');r.m.onBeforeCompile=r.old;r.m.customProgramCacheKey=r.key;r.m.depthWrite=r.depthWrite;r.m.needsUpdate=true;}if(r.emissive){r.m.emissive.copy(r.emissive);r.m.emissiveIntensity=r.intensity}}disposed=true;}
 setLight(0);return {setLight,audit,dispose};
}

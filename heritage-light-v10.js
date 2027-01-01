import * as T from 'three';

// A west-only reflection irradiance probe captures the actual integrated 3D
// context once per light state. Nothing is assigned to scene.environment.
// This uses a low-resolution HDR cube and PMREM, not a photographic billboard.
export function addHeritageLightV10(renderer,scene,group,position,{hidden=[],ground=null,planting=null,people=null,size=128,enabled=true}={}){
 const terrains=ground?ground.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial&&o.material.userData.repeat):[];
 const leaves=planting?planting.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial&&o.material.alphaTest>.4):[];
 if(enabled){for(const o of terrains){const m=o.material,r=m.userData.repeat;m.userData.heritageMaterial=r===2.75?'v10Promenade':r===5?'v10Asphalt':'v10StoneWalk';if(r===2.75)m.color.setHex(0xe4e4e0);}for(const o of leaves)o.material.userData.heritageMaterial='v10Leaf';}
 const humanMeshes=[];if(enabled&&people)people.traverse(o=>{if(o.isSkinnedMesh&&o.material.isMeshStandardMaterial){o.material.userData.heritageMaterial='v11Person';humanMeshes.push(o);}});
 const mats=[...new Set([...group.children,...terrains,...leaves,...humanMeshes].filter(o=>o.isMesh&&o.material.isMeshStandardMaterial).map(o=>o.material))];
 const warm={value:0},sky={value:0},probeCache=new Map(),initial=mats.map(m=>[m,m.envMap,m.envMapIntensity]);let currentMode=null;
 const masonry=new Set(['stone','limestone','granite','peaceStone','bankStone','peacePanel','customsStone','customsFrieze','hsbcStone','hsbcRecess','commWall','russoCream','v7Nia','v7Taiwan','v7Bund18','v7Trim']);
 const glazed=new Set(['glass','glassDark','v9ClearGlaze','glassWarm','v9LobbyGlass','v9SoftWarm','v10ShopGlass']);
 const metal=new Set(['copper','darkMetal','bankBronze','customsBronze','v7Dark','v9Ceiling']);
 const settings={day:{warm:0,sky:.12,stone:.38,glass:1.13,metal:.75,terrain:.72,leaf:.28,other:.18},dusk:{warm:1.55,sky:.78,stone:.76,glass:1.75,metal:1.15,terrain:1.10,leaf:.45,other:.30},night:{warm:1.95,sky:.24,stone:.55,glass:1.45,metal:.95,terrain:.65,leaf:.30,other:.27}};
 if(enabled)for(const m of mats){const tag=m.userData.heritageMaterial;
   if(glazed.has(tag)&&m.transparent){m.opacity=Math.min(.70,m.opacity+.09);m.roughness=Math.max(.15,m.roughness);}
   const pathTag=tag==='v10Promenade'||tag==='v10StoneWalk';if(!masonry.has(tag)&&!pathTag)continue;
   const prior=m.onBeforeCompile,priorKey=m.customProgramCacheKey?.bind(m);
   m.onBeforeCompile=function(shader){prior?.call(m,shader);shader.uniforms.v10Warm=warm;shader.uniforms.v10Sky=sky;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 v10World,v10Normal;').replace('#include <project_vertex>','#include <project_vertex>\nv10World=(modelMatrix*vec4(transformed,1.)).xyz;v10Normal=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 v10World,v10Normal;uniform float v10Warm,v10Sky;')
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       // Effective continuous lower-building uplight, based on the observed
       // warm source dusk frontage. Lambertian irradiance, not emissive glow.
       // Earthward and upper roof surfaces receive little of the uplight.
       vec3 n10=normalize(v10Normal); float orient10=max(0.,-n10.x);
       float y10=max(0.,v10World.y+3.0); float fall10=1./(1.+pow(y10/14.,1.65));
       float facing10=orient10*(.78+.22*max(0.,-n10.y));
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*${pathTag?'vec3(.69,.80,.94)*(v10Sky*max(0.,n10.y)*RECIPROCAL_PI)':'vec3(1.,.72,.44)*(v10Warm*facing10*fall10*RECIPROCAL_PI)'};
     `);
   };m.customProgramCacheKey=()=> (priorKey?.()||'')+';heritage-v10-linear-uplight-'+(pathTag?'path':'wall');
 }
 function assign(mode,texture){const s=settings[mode]||settings.dusk;warm.value=s.warm;sky.value=s.sky;for(const m of mats){const t=m.userData.heritageMaterial;m.envMap=texture;m.envMapIntensity=glazed.has(t)?s.glass:metal.has(t)?s.metal:masonry.has(t)?s.stone:t==='v10Leaf'?s.leaf:t==='v11Person'?Math.max(.45,s.other*2):t==='v10Promenade'||t==='v10StoneWalk'||t==='v10Asphalt'?s.terrain:s.other;m.needsUpdate=true;}currentMode=mode;}
 function capture(mode){if(!enabled||mode===currentMode)return false;if(probeCache.has(mode)){assign(mode,probeCache.get(mode).texture);return true;}
   const target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:false,minFilter:T.LinearFilter,colorSpace:T.LinearSRGBColorSpace});
   const camera=new T.CubeCamera(.35,2600,target);camera.position.copy(position);camera.updateMatrixWorld(true);
   const previous=renderer.getRenderTarget(),hide=hidden.filter(Boolean).map(o=>[o,o.visible]),oldAuto=renderer.info.autoReset;
   const oldWarm=warm.value,oldSky=sky.value;warm.value=0;sky.value=0;
   for(const [m,map,intensity] of initial){m.envMap=map;m.envMapIntensity=intensity;m.needsUpdate=true;}
   for(const [o] of hide)o.visible=false;
   try{renderer.info.autoReset=true;camera.update(renderer,scene);const pmrem=new T.PMREMGenerator(renderer);const output=pmrem.fromCubemap(target.texture);pmrem.dispose();probeCache.set(mode,output);}
   finally{for(const [o,v] of hide)o.visible=v;renderer.setRenderTarget(previous);renderer.info.autoReset=oldAuto;warm.value=oldWarm;sky.value=oldSky;target.dispose();}
   assign(mode,probeCache.get(mode).texture);return true;
 }
 return {capture,needsCapture:mode=>enabled&&currentMode!==mode,audit(){return {enabled,probeSize:size,probeCount:probeCache.size,modes:[...probeCache.keys()],materials:mats.length,localOnly:scene.environment===null,position:position.toArray(),currentMode,warm:settings[currentMode]?.warm??0,sky:settings[currentMode]?.sky??0,terrainProbe:terrains.length,leafProbe:leaves.length,personProbe:humanMeshes.length,limits:'Low-resolution local scene radiance approximation, not measured HDR or physically surveyed luminaire photometry.'}}};
}

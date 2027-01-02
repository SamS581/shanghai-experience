/** Optional bounded HR2 local reflection. One capture per mood or use shared source IBL.
 * No extra live cubemap pass per frame. Dispose when scene unloads. */
import * as T from 'three';
import {createNanjingHotelApproachV42} from './nanjing-hotel-approach-v42.js';
export function createPeaceHotelV42({scene,useLocalProbe=true,cleanTextures=null,palaceControl=null,externalEnvironments=null,upperHR3=false,palaceRetailV41=false,cornerPC1=false,palaceSurveyV76=false}={}){
 let assignedExternal=null,state=null,lights=[],textures=new Map(),mode='dusk',target=null,pmrem=null;
 const modeHook=arg=>{
   if(arg.kind==='mode'){
     mode=arg.mode;
     for(let l of lights)l.intensity=mode==='day'?0:mode==='night'?10:7.8;
     if(state&&externalEnvironments?.[mode]&&assignedExternal!==mode){state.setGlassEnvironment(externalEnvironments[mode].texture);assignedExternal=mode;}else if(state&&textures.has(mode))state.setGlassEnvironment(textures.get(mode).texture);
   }else if(arg.kind==='anchor'&&scene){
     // Three bounded physical canopy pools supplement source-observed bulbs.
     if(lights.length)throw Error('HR2 duplicate main canopy lights');
     for(let ox of [-1.6,0,1.6]){
       let p=new T.PointLight(0xffd69a,mode==='day'?0:mode==='night'?10:7.8,5.5,2);
       p.name='HR2 calibrated-style warm canopy pool (authored photometry)';
       p.position.set(arg.center+ox,arg.grade+3.45,1.12).applyMatrix4(arg.f.basis);
       scene.add(p);lights.push(p);
     }
   }
 };
 const factory=opts=>{state=createNanjingHotelApproachV42({...opts,modeHook,cleanTextures,palaceControl,upperHR3,palaceRetailV41,cornerPC1,palaceSurveyV76});if(externalEnvironments?.[mode]){state.setGlassEnvironment(externalEnvironments[mode].texture);assignedExternal=mode;}return state;};
 const refreshProbe=(renderer,next=mode)=>{
   if(!state||!scene)throw Error('HR2 createHeritage must complete before probe');
   if(textures.has(next)){state.setGlassEnvironment(textures.get(next).texture);return {mode:next,cached:true};}
   if(!useLocalProbe){state.setGlassEnvironment(null);return {mode:next,sharedSceneEnvironment:true};}
   if(!renderer?.isWebGLRenderer)throw Error('HR2 needs native WebGLRenderer');
   const anchor=state.getProbeAnchor();if(!anchor)throw Error('HR2 exact source anchor missing');
   if(!target){target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});pmrem=new T.PMREMGenerator(renderer);}
   const camera=new T.CubeCamera(.08,650,target);camera.position.copy(anchor);
   const hidden=[];scene.traverse(o=>{if(o.isMesh&&o.material?.userData?.hr2Glass&&o.visible){hidden.push(o);o.visible=false;}});
   try{
      camera.update(renderer,scene);
      const filtered=pmrem.fromCubemap(target.texture);textures.set(next,filtered);state.setGlassEnvironment(filtered.texture);
   }finally{for(let o of hidden)o.visible=true;}
   return {mode:next,cached:false,anchor:anchor.toArray(),faceResolution:128,hiddenRecursiveGlass:hidden.length,modes:textures.size};
 };
 function dispose(){for(let l of lights){scene.remove(l);l.dispose?.()}lights=[];for(let t of textures.values())t.dispose();textures.clear();target?.dispose();pmrem?.dispose();for(const t of Object.values(externalEnvironments??{}))t.dispose?.();target=null;pmrem=null;state=null;}
 return {factory,refreshProbe,dispose,getProbeAnchor:()=>state?.getProbeAnchor(),getMode:()=>mode};
}

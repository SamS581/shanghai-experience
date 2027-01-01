/** Mount one preloaded GLB central Peace Hotel entrance. Asset is private Drive
 * artifact, not part of Git. Fallback to HN1 is explicit if no asset selected. */
import * as T from 'three';
import spec from './reference/peace-hotel-hero-hb1.json' with {type:'json'};
import {createNanjingHotelApproachHB1} from './nanjing-hotel-approach-hb1.js';
export function heroHotelHB1({scene,asset}){
  if(!asset?.scene?.isObject3D)throw Error('HB1 requires preloaded GLTFLoader asset');
  let done=false;
  const placement=(f,o,grade)=>{
    if(done)throw Error('HB1 duplicate central entrance');
    if(Math.abs(o.w-spec.portalWidthM)>1e-8||Math.abs(o.x/f.L-spec.relativePlanMidpoint)>1e-8||Math.abs(o.hi-spec.portalTopM)>1e-8)throw Error('HB1 source aperture mismatch');
    done=true;
    const holder=new T.Group();holder.name='HB1 source-supported baked Peace Hotel central entrance';
    holder.matrixAutoUpdate=false;
    holder.matrix.copy(f.basis).multiply(new T.Matrix4().makeTranslation(o.x,grade,0));
    const clone=asset.scene.clone(true),lamps=[];
    clone.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const mats=Array.isArray(m.material)?m.material:[m.material];for(let mat of mats){if(mat.name?.includes('frosted lamps'))lamps.push({material:mat,emissive:mat.emissiveIntensity});if(mat.aoMap)mat.aoMapIntensity=.8;}}});
    holder.add(clone);scene.add(holder);
    const setMode=mode=>{for(let l of lamps) l.material.emissiveIntensity=l.emissive*(mode==='day'?0:mode==='night'?1:.81)};
    setMode('dusk');
    return {holder,setMode,audit:{sourceId:spec.sourceId,edge:spec.faceIndex,width:o.w,centerOffset:o.x,grade,asset:'HB1',limits:'Source-conditioned, authored material/hidden interior; no new walkable interior.'}};
  };
  return opts=>createNanjingHotelApproachHB1({...opts,heroPlacement:placement});
}

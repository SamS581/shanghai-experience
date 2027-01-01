// Exact source instance batches for the 92 fixed prior-bank trees. No LOD,
// decimation, removal, regeneration, or source position/color modifications.
import * as T from 'three';
const expected=[{count:92,perTree:1},{count:644,perTree:7},{count:30912,perTree:336}];
function setSlice(source,start,count){
 const clone=new T.InstancedMesh(source.geometry,source.material,count);
 const matrix=source.instanceMatrix,sourceColor=source.instanceColor;
 clone.instanceMatrix=new T.InstancedBufferAttribute(matrix.array.subarray(start*16,(start+count)*16),16,matrix.normalized,matrix.meshPerAttribute);
 clone.instanceMatrix.setUsage(matrix.usage);clone.instanceMatrix.gpuType=matrix.gpuType;
 if(sourceColor){
  const item=sourceColor.itemSize;clone.instanceColor=new T.InstancedBufferAttribute(sourceColor.array.subarray(start*item,(start+count)*item),item,sourceColor.normalized,sourceColor.meshPerAttribute);
  clone.instanceColor.setUsage(sourceColor.usage);clone.instanceColor.gpuType=sourceColor.gpuType;
 }
 clone.name=source.name+' [exact range '+start+'..'+(start+count)+')';
 clone.position.copy(source.position);clone.quaternion.copy(source.quaternion);clone.scale.copy(source.scale);clone.matrix.copy(source.matrix);
 clone.matrixAutoUpdate=source.matrixAutoUpdate;clone.matrixWorldAutoUpdate=source.matrixWorldAutoUpdate;
 clone.layers.mask=source.layers.mask;clone.renderOrder=source.renderOrder;clone.castShadow=source.castShadow;clone.receiveShadow=source.receiveShadow;
 clone.frustumCulled=true;clone.computeBoundingSphere();clone.computeBoundingBox();
 clone.raycast=()=>{}; // Native source remains sole ray identity.
 return clone;
}
export function createExactBankPlantingChunks(group,{treesPerChunk=12,enabled=false}={}){
 if(!Number.isInteger(treesPerChunk)||treesPerChunk<1||treesPerChunk>92)throw Error('invalid planting chunk size');
 if(group.name!=='Prior-bank planting appearance trial'||group.children.length!==3)throw Error('exact prior-bank group not present');
 const originals=[...group.children];let sourceTri=0,rangeCount=0,sourceValues=0;
 for(let i=0;i<3;i++){
  const o=originals[i],e=expected[i],m=o.material;
  if(!o.isInstancedMesh||o.count!==e.count||o.instanceMatrix.array.length!==e.count*16||o.instanceMatrix.itemSize!==16||o.instanceMatrix.meshPerAttribute!==1||
   o.instanceColor&&(o.instanceColor.count!==e.count||o.instanceColor.meshPerAttribute!==1)||
   !m||Array.isArray(m)||m.transparent||m.transmission>0||m.displacementMap||o.morphTexture||o.children.length||
   Object.hasOwn(o,'onBeforeRender')||Object.hasOwn(o,'onBeforeShadow')||Object.hasOwn(o,'raycast'))
    throw Error('Prior-bank batch source contract mismatch '+i);
 }
 const entries=[],chunks=[];
 for(let i=0;i<3;i++){
  const original=originals[i],{perTree}=expected[i],tri=(original.geometry.index?.count??original.geometry.attributes.position.count)/3;
  let seen=0,parts=[];
  for(let startTree=0;startTree<92;startTree+=treesPerChunk){
   const endTree=Math.min(92,startTree+treesPerChunk),start=startTree*perTree,count=(endTree-startTree)*perTree;
   const clone=setSlice(original,start,count);parts.push(clone);chunks.push(clone);
   if(clone.geometry!==original.geometry||clone.material!==original.material||clone.count!==count||
      clone.instanceMatrix.array.buffer!==original.instanceMatrix.array.buffer||
      clone.instanceMatrix.array.byteOffset!==original.instanceMatrix.array.byteOffset+start*16*4||
      clone.instanceColor&&clone.instanceColor.array.byteOffset!==original.instanceColor.array.byteOffset+start*original.instanceColor.itemSize*4)
     throw Error('Instance data identity changed');
   if(start!==seen)throw Error('Instance interval gap or overlap');seen+=count;
   sourceTri+=tri*count;rangeCount++;sourceValues+=clone.instanceMatrix.array.length+(clone.instanceColor?.array.length??0);
  }
  if(seen!==original.count)throw Error('Instance partition incomplete');
  entries.push({original,parts,visible:original.visible,tri,version:original.instanceMatrix.version,colorVersion:original.instanceColor?.version});
 }
 let active=false;
 function setEnabled(on){
  on=!!on;if(on===active)return;
  if(on){
   for(const e of entries)if(e.original.instanceMatrix.version!==e.version||e.original.instanceColor?.version!==e.colorVersion||e.original.parent!==group)throw Error('Instance source changed');
   for(const e of entries){e.original.visible=false;for(const c of e.parts){c.visible=e.visible;group.add(c);}}
  }else{for(const e of entries){e.original.visible=e.visible;for(const c of e.parts)group.remove(c);}}
  group.updateMatrixWorld(true);active=on;
 }
 setEnabled(enabled);
 return {chunks,setEnabled,audit:()=>({enabled:active,sourceMeshes:3,chunkCount:rangeCount,treesPerChunk,sourceTriangles:sourceTri,exactInstanceAttributeValues:sourceValues,cpuInstanceArrayAdditionalBytes:0,sourceInstances:originals.reduce((a,b)=>a+b.count,0),sharedSourceGeometries:true,sharedSourceMaterials:true,scope:'Exact sequential tree instance slices with conservative independent frustum bounds. No triangle or attribute omission, change or LOD. Runtime GPU attribute views can allocate additional bytes if original already uploaded.'}),
  dispose(){setEnabled(false);for(const c of chunks)c.dispose();}};
}

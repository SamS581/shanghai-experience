// The map's unnamed 20-level polygon 165166855 predates the 2021 waterfront
// redevelopment (version 2, 2016-10-12); current 2026 photos contradict the
// 74 m fallback volume across two independently positioned views.
// Stale context is suppressed only in an explicit diagnostic variant; no
// deletion from map data or source GLB, no claim of surveyed current land use.
import * as T from 'three';
import {bundFrame,fromWorld} from './bund-frame.js';
const ID='165166855';
function inRing(e,s,ring,tol=1.1){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;
  if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;
  if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
export function suppressStaleContext(group,{removeRoof=true}={}){
 let found=0,triangles=0,top=-Infinity,bottom=Infinity;
 const ring=bundFrame.context.find(b=>b.id===ID).ring,v=new T.Vector3(),roofIndices=[];
 group.updateMatrixWorld(true);
 group.traverse(o=>{
  if(!o.isMesh)return;
  const n=o.material?.name||'';
  if(n==='Dusk bays '+ID){
   if(!o.visible)throw Error('stale context baseline already hidden');
   found++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
   const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    top=Math.max(top,v.y);bottom=Math.min(bottom,v.y);
   }
   o.visible=false;
  }
 });
 if(found!==1||triangles<10||top-bottom<60||top-bottom>85)throw Error('Unexpected stale proxy primitive scope');
 let ambiguous=0,totalOriginal=0,retained=0,untouched=true;
 group.traverse(o=>{
  if(!o.isMesh||o.material?.name!=='Distant unobserved bays')return;
  const g=o.geometry,p=g.attributes.position,I=g.index,keep=[];
  if(!I)throw Error('Expected native indexed roof primitive');
  totalOriginal+=I.count/3;
  for(let k=0;k<I.count;k+=3){
   const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],inBounds=[];
   for(const i of ids){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());inBounds.push(Math.abs(v.y-top)<.65&&inRing(e,s,ring));}
   if(inBounds.every(Boolean)){roofIndices.push(k/3);if(removeRoof)continue;}
   else if(inBounds.some(Boolean))ambiguous++;
   keep.push(...ids);
  }
  if(removeRoof&&keep.length!==I.count){
   const candidate=g.clone();candidate.setIndex(keep);candidate.computeBoundingSphere();o.geometry=candidate;
   for(const [name,attr] of Object.entries(g.attributes)){
    const c=candidate.attributes[name];
    if(attr.array.length!==c.array.length||!attr.array.every((x,j)=>x===c.array[j]))untouched=false;
   }
  }
  retained+=keep.length/3;
 });
 if(!untouched||ambiguous>0)throw Error('Ambiguous roof geometry, reject stale-context correction');
 return {id:ID,found,triangles,top,bottom,roofIndices,roofRemoved:removeRoof,ambiguous,totalOriginal,retained,unchangedAttributes:untouched,hiddenOnly:true};
}

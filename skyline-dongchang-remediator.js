import {fromWorld} from './bund-frame.js'
import {terminalSource} from './.slice-components-f02/terminal-route.js'
export const DONGCHANG_CP1424_SHA256='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
const ring=terminalSource.data.east.ways['10639412'].en
function insideOrEdge(p,tol){let inside=false,near=false;for(let i=1;i<ring.length;i++){let [a,b]=[ring[i-1],ring[i]],v=[b[0]-a[0],b[1]-a[1]],l=v[0]*v[0]+v[1]*v[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/l));near|=Math.hypot(p[0]-a[0]-t*v[0],p[1]-a[1]-t*v[1])<=tol;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return Boolean(inside||near)}
// Remediation only for the exact CP1424 merged city proxy and known F02
// world transforms; verify audit candidate on actual native mesh first.
export function removeMappedDongchangProxy(city,THREE,{apply=false,sourceSHA256=null,allowAtlasProxy=false}={}){
 city.updateMatrixWorld(true);const tol=.22,low=-1.60,high=25.35,targets=[];let total=0,ambiguous=0,materialMeshes=0,removedFaces=[];
 city.traverse(o=>{if(!o.isMesh||o.material?.name!=='Distant unobserved bays')return;materialMeshes++;const g=o.geometry,idx=g.index,pos=g.attributes.position;if(!idx)throw Error('Expected indexed CP1424 primitive');const vertices=[];for(let j=0;j<pos.count;j++){let p=o.localToWorld(new THREE.Vector3(pos.getX(j),pos.getY(j),pos.getZ(j))),q=fromWorld(...p.toArray());vertices.push(insideOrEdge(q,tol)&&q[2]>=low&&q[2]<=high)}let kept=[],removed=[];for(let f=0;f<idx.count/3;f++){let v=[idx.getX(f*3),idx.getX(f*3+1),idx.getX(f*3+2)],flags=v.map(i=>vertices[i]);total++;if(flags.every(Boolean))removed.push(f);else{if(flags.some(Boolean))ambiguous++;kept.push(...v)}}if(removed.length){targets.push({o,kept,removed});removedFaces.push(...removed)}});
 const known=Array.from({length:22},(_,i)=>14656+i),expected=removedFaces.length===22&&known.every((f,i)=>removedFaces[i]===f);const exactOriginal=sourceSHA256===DONGCHANG_CP1424_SHA256,exactAtlasProxy=allowAtlasProxy===true&&sourceSHA256==='274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9';const exactSource=exactOriginal||exactAtlasProxy;const ok=materialMeshes===1&&targets.length===1&&total===17153&&expected&&ambiguous===0&&exactSource;
 if(apply&&!ok)throw Error('CP1424 removal gate failed: '+JSON.stringify({materialMeshes,removedFaces,ambiguous,expected,exactSource}));
 let unchangedAttributes=null,unchangedOutsideMeshes=null,unchangedKeptIndices=null;
 if(apply){let snapshot=[];city.traverse(o=>{if(o.isMesh)snapshot.push([o,o.geometry])});for(let {o,kept} of targets){const original=o.geometry,cloned=original.clone();cloned.setIndex(kept);unchangedKeptIndices=cloned.index.count===kept.length&&kept.every((n,i)=>cloned.index.getX(i)===n);
   unchangedAttributes=Object.keys(original.attributes).every(name=>{let a=original.attributes[name],b=cloned.attributes[name];return a.itemSize===b.itemSize&&a.count===b.count&&a.normalized===b.normalized&&a.array.length===b.array.length&&a.array.every((n,i)=>n===b.array[i])});if(!unchangedAttributes||!unchangedKeptIndices)throw Error('Preservation gate failed');o.geometry=cloned;}
   unchangedOutsideMeshes=snapshot.filter(([o])=>!targets.some(t=>t.o===o)).every(([o,g])=>o.geometry===g);if(!unchangedOutsideMeshes)throw Error('Unrelated city geometry changed');
 }return {ok,applied:apply,materialMeshes,total,removedFaces,ambiguous,expected,exactSource,exactOriginal,exactAtlasProxy,unchangedAttributes,unchangedKeptIndices,unchangedOutsideMeshes,tol,limits:[low,high]}
}

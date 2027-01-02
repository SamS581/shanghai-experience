/** Optional west-only geometry review; all original floor support remains untouched.
 * Source photos show rounded stainless rails, circular stop badges and narrow payment heads.
 * Dimensions are source-constrained estimates; no photograph is embedded.
 */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {geomDigestBrowser} from './hotel-lod-replace.js';
const PIN='7d947be316fffeb4e9d88257c05543cd63be4319';
const SOURCE_GEOMETRY={"steel":"27bfe11efcdadc10511e5c5ddd2660b3e27a3777c2aa2f0adb5a3f2594ad7be5","black":"363602c0d703185b76e52e1ea291e7aa51779380493e912771cabd4cf8189893","dark":"cd18bf526cf4082912adfb1440457ff0691c2407192f5441e9ab9be9548dbbeb","grn":"4e972b4e2a34d21543b5cdd42031c42b6f7921f2659ff6138ad78788a89a3ffd","darkglass":"777bb42ad62341c777dbdcd5dcf7cefc226ee8525441aad49d8d2b4268563392","red":"5814a9b442abc35d4d6a99f91eb3b7008f0f532df3ac8b087a96263483521be4","ivory":"2297e967ebf27fd308e6157902d6db0c1260256585d021614c274b0f412e0510"};
const v=(a)=>new T.Vector3(...a), up=v([0,1,0]);
function box(x,y,z,w,h,d,r=0){let g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d);g.translate(x,y,-z);return g}
function rod(a,b,r,s=12){const A=v([a[0],a[1],-a[2]]),B=v([b[0],b[1],-b[2]]),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),s);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...A.clone().add(B).multiplyScalar(.5).toArray());return g}
function batch(){const m=new Map();return {m,add(k,g){if(g.index){let n=g.toNonIndexed();g.dispose();g=n}if(!m.has(k))m.set(k,[]);m.get(k).push(g)},build(k){return mergeGeometries(m.get(k))},dispose(){for(const a of m.values())a.forEach(g=>g.dispose())}}}
const rails=[[-2.62,-6.8,-1.1],[2.61,-6.8,-1.1],[4.05,-6.7,-.9],[6.1,-6.7,-.9]],gates=[[0,true],[-2.14,false],[2.14,false]];
function prior(){let k=batch(),b=(m,...a)=>k.add(m,box(...a)),p=(m,...a)=>k.add(m,rod(...a));for(let [x,a,z] of rails){for(let q=a;q<=z+.01;q+=1.35){p('steel',[x,.04,q],[x,1.02,q],.04);b('steel',x,.022,q,.15,.043,.15,.008)}for(let y of [.22,.48,.76,1.02])p('steel',[x,y,a],[x,y,z],y===1.02?.04:.023)}
for(let [x,open] of gates){let z=.70;for(let i of [-1,1]){let u=x+i*.73;b('steel',u,.48,z,.43,.96,1.14,.055);b('black',u,.93,z,.36,.15,.79,.035);b('dark',u,1.025,z-.31,.31,.026,.29,.012);b('grn',u,1.05,z-.31,.09,.014,.075,.009);b('dark',u,.71,z-.59,.24,.31,.018,.008);b(open?'grn':'red',u,.57,z-.609,.12,.064,.019,.012)}if(!open){b('ivory',x,.72,z,.98,.46,.085,.035);b('red',x,.72,z-.05,.52,.16,.021,.013)}else for(let side of [-1,1])b('darkglass',x+side*.49,.66,z+.14,.042,.53,.78,.024)}
return k}
function triangleKey(p,i){let a=[];for(let j=i;j<i+3;j++)a.push([p.getX(j),p.getY(j),p.getZ(j)].map(x=>Math.round(x*1e6)).join(','));return a.join(';')}
function sliceExact(source,target){
 if(source.index||target.index)throw Error('F05 requires exact nonindexed source');let sp=source.attributes.position,tp=target.attributes.position,counts=new Map();for(let i=0;i<tp.count;i+=3){let k=triangleKey(tp,i);counts.set(k,(counts.get(k)||0)+1)}
 let keep=[],removed=0;for(let i=0;i<sp.count;i+=3){let k=triangleKey(sp,i),n=counts.get(k)||0;if(n>0){counts.set(k,n-1);removed++;}else keep.push(i,i+1,i+2)}
 if([...counts.values()].some(n=>n)||removed!==tp.count/3)throw Error('F05 exact native target triangle mismatch '+removed+'/'+(tp.count/3));
 let g=new T.BufferGeometry();for(let [name,a] of Object.entries(source.attributes)){let array=new a.array.constructor(keep.length*a.itemSize);for(let i=0;i<keep.length;i++)for(let j=0;j<a.itemSize;j++)array[i*a.itemSize+j]=a.array[keep[i]*a.itemSize+j];g.setAttribute(name,new T.BufferAttribute(array,a.itemSize,a.normalized))}g.computeBoundingBox();g.computeBoundingSphere();return {g,removed,keep};
}
function sweep(points,r=.032){const a=points.map(([x,y,z])=>v([x,y,-z])),path=new T.CurvePath();let last=a[0];for(let i=1;i<a.length-1;i++){let p=a[i],pre=p.clone().lerp(a[i-1],Math.min(.5,.045/p.distanceTo(a[i-1]))),post=p.clone().lerp(a[i+1],Math.min(.5,.045/p.distanceTo(a[i+1])));if(last.distanceTo(pre)>1e-6)path.add(new T.LineCurve3(last,pre));path.add(new T.QuadraticBezierCurve3(pre,p,post));last=post}path.add(new T.LineCurve3(last,a.at(-1)));return new T.TubeGeometry(path,56,r,12,false)}
function candidate(term){const materials={steel:new T.MeshStandardMaterial({color:0xb4bab9,metalness:.88,roughness:.27}),gasket:new T.MeshStandardMaterial({color:0x303536,roughness:.69}),reader:new T.MeshStandardMaterial({color:0x1d282c,metalness:.19,roughness:.34}),white:new T.MeshStandardMaterial({color:0xf5f2e7,roughness:.50}),red:new T.MeshStandardMaterial({color:0xc52c36,roughness:.48}),green:new T.MeshStandardMaterial({color:0x398445,emissive:0x27a63b,emissiveIntensity:.3,roughness:.5}),darkred:new T.MeshStandardMaterial({color:0xa62928,emissive:0x8c1414,emissiveIntensity:.15,roughness:.5})};
 const west=term.previous.west, ray=new T.Raycaster(), floors=[...west.children.filter(o=>o.isMesh&&o.material===term.materials.stone),...term.west.floors], contacts=[];
 function base(x,z){const w=west.localToWorld(v([x,0,-z]));ray.set(v([w.x,w.y+4,w.z]),v([0,-1,0]));const h=ray.intersectObjects(floors,true).find(h=>h.object.visible);if(!h)throw Error('F05 unsupported queue post');let y=west.worldToLocal(h.point.clone()).y;contacts.push({x,z,y,floor:h.object.name});return y;}
 const k=batch(),b=(m,...a)=>k.add(m,box(...a)),p=(m,...a)=>k.add(m,rod(...a)),foot=(x,z,y)=>{p('steel',[x,y+.004,z],[x,y+.026,z],.072,20);p('gasket',[x,y,z],[x,y+.007,z],.074,20)};
 // Rounded U top rail at original footprint; lower rail, brushed post and flange.
 for(let [x,a,z] of rails){let n=Math.ceil((z-a)/1.35),ya=base(x,a),yz=base(x,z),grade=q=>ya+(yz-ya)*(q-a)/(z-a),c=.085;
 k.add('steel',sweep([[x,ya+.022,a],[x,ya+.89,a],[x,grade(a+c)+.96,a+c],[x,grade(a+2*c)+.975,a+2*c],[x,grade((a+z)/2)+.975,(a+z)/2],[x,grade(z-2*c)+.975,z-2*c],[x,grade(z-c)+.96,z-c],[x,yz+.89,z],[x,yz+.022,z]],.032));foot(x,a,ya);foot(x,z,yz);
 for(let i=1;i<n;i++){let q=a+i*(z-a)/n,y=base(x,q);p('steel',[x,y+.023,q],[x,grade(q)+.975,q],.027,12);foot(x,q,y)}p('steel',[x,ya+.43,a],[x,yz+.43,z],.026,12);}
 for(let [x,open] of gates){let z=.70;
  // Narrow independent payment heads occupy a subset of the existing cabinet envelopes.
  for(let i of [-1,1]){let u=x+i*.73,y=base(u,z);foot(u,z,y);b('steel',u,y+.47,z,.22,.91,.39,.025);b('gasket',u,y+.927,z,.22,.047,.39,.014);let head=new RoundedBoxGeometry(.205,.092,.263,2,.017);head.rotateX(-.18);head.translate(u,y+.985,-z+.035);k.add('reader',head);b('white',u,y+.998,z-.068,.105,.008,.075,.004);b(open?'green':'darkred',u,y+.945,z-.14,.065,.012,.012,.004);}
  if(!open){let lo=x-.49,hi=x+.49; // stainless swing barrier and red no-entry circular badge
   k.add('steel',sweep([[lo,.68,z],[lo+.04,.82,z],[lo+.09,.86,z],[hi-.09,.86,z],[hi-.04,.82,z],[hi,.67,z],[hi-.04,.57,z],[lo+.04,.57,z],[lo,.68,z]],.027));
   p('steel',[lo,.58,z],[lo,.85,z],.024);p('steel',[hi,.58,z],[hi,.85,z],.024);p('white',[x,.715,z-.027],[x,.715,z-.038],.143,40);p('red',[x,.715,z-.04],[x,.715,z-.046],.131,40);b('white',x,.715,z-.050,.205,.039,.008,.008);
  }
 }
 const group=new T.Group();group.name='F05 reference-constrained west queue and readers';for(let name of k.m.keys()){let mesh=new T.Mesh(k.build(name),materials[name]);mesh.name='F05 queue '+name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}k.dispose();return {group,materials,contacts}
}
export async function installF05GateReview(term,{sourcePin}={}){
 if(sourcePin!==PIN)throw Error('F05 source commit mismatch');const west=term.previous.west,src=prior(),parts=[];
 for(let name of src.m.keys()){const meshes=west.children.filter(o=>o.isMesh&&o.material===term.materials[name]);if(meshes.length!==1)throw Error('F05 expected unique native material '+name);let o=meshes[0],target=src.build(name),orig=o.geometry,r=sliceExact(orig,target);target.dispose();const digest=await geomDigestBrowser(orig);if(digest!==SOURCE_GEOMETRY[name])throw Error('F05 source geometry digest mismatch '+name);parts.push({name,o,orig,...r,digest});}
 src.dispose();const c=candidate(term);let on=false;function setEnabled(next){if(next===on)return;for(let p of parts){if(p.o.geometry!==(on?p.g:p.orig))throw Error('F05 external mutation '+p.name);p.o.geometry=next?p.g:p.orig}if(next)west.add(c.group);else west.remove(c.group);on=next;west.updateMatrixWorld(true);}
 function audit(){return {on,removed:parts.map(p=>({material:p.name,triangles:p.removed,sourceSHA256:p.digest,retained:p.keep.length/3})),added:c.group.children.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0),addedCalls:c.group.children.length,onlyWest:true,sourceFloorUnchanged:true,contacts:c.contacts,limits:'Photo-constrained geometry estimates, original lane centerlines. No scan or calibrated photometry.'};}
 return {setEnabled,audit,parts,group:c.group,dispose(){setEnabled(false);for(let p of parts)p.g.dispose();for(let o of c.group.children)o.geometry.dispose();for(let m of Object.values(c.materials))m.dispose();}};
}

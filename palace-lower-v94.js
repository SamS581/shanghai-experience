/** V76-only source registered lower shop physical correction. Optional, no new logos or exact tenant interiors. */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
import {palaceSurveyHeightV76 as H} from './palace-survey-v76.js';
import source from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import pins from './reference/palace-lower-v94-pins.json' with {type:'json'};
const near=(a,b,e=.00014)=>Math.abs(a-b)<e,attrs=['normal','position','uv'],modes=['day','dusk','night'],V=(x,y,z)=>new T.Vector3(x,y,z),Y=y=>H(y).y;
const W=(p,y)=>V(...toWorld(p[0],p[1],y));
function checkRecords(a,b,fields){if(a?.length!==b.length)throw Error('V94 native record count');for(let i=0;i<b.length;i++)for(const k of fields)if(typeof b[i][k]==='number'?!near(a[i][k],b[i][k],1e-6):a[i][k]!==b[i][k])throw Error('V94 source registration '+i+' '+k);}
export function planPalaceLowerV94(group){
 const au=group?.userData?.nanjingHotelAudit,t=au?.targetFaces.find(x=>x.kind==='palace'),r=au?.palaceRetailV41;
 if(!t?.engineeringSurveyV76||!near(t.length,pins.faceLength)||r?.retail!==6||r.grilleHoles!==36||t.westArches!==5||t.centralFlankArches!==2)throw Error('Exact V76 Palace native plan required');
 checkRecords(t.groundOpenings,pins.groundOpenings,['x','w','lo','hi','shape','retail','portal','westArch']);checkRecords(r.records,pins.rectRecords,['x','w','lo','hi','omega','upperGrilleHoles','recessM','transomFraction']);
 group.updateMatrixWorld(true);if(!group.matrixWorld.equals(new T.Matrix4()))throw Error('Unexpected root world transform');
 const A=W(source.palace.fromEN,t.grade),B=W(source.palace.toEN,t.grade),up=V(0,1,0),u=B.clone().sub(A).normalize(),n=u.clone().cross(up),basis=new T.Matrix4().makeBasis(u,up,n).setPosition(A),local=q=>{const p=q.clone().sub(A);return[p.dot(u),p.y,p.dot(n)];};
 const meshes=group.children.filter(o=>o.isMesh),shadow=meshes.find(o=>o.material?.userData?.heritageMaterial==='shadow');
 if(!shadow||shadow.geometry.index||shadow.geometry.attributes.position.count!==pins.shadowVertexCount||Object.keys(shadow.geometry.attributes).sort().join()!==attrs.join())throw Error('V94 shadow topology changed');
 const src=shadow.geometry.attributes.position,offsets=[];
 for(let a of pins.shadowTargetTriangles){let matches=[];for(let i=0;i<src.count;i+=3){if([0,1,2].every(j=>local(V(0,0,0).fromBufferAttribute(src,i+j)).every((x,k)=>near(x,a.positions[j][k]))))matches.push(i);}
 if(matches.length!==1)throw Error('V94 unique shadow return pin mismatch');offsets.push(matches[0]);}
 let selected={};
 for(let [c,p] of Object.entries(pins.sourceRectMaterialPins)){
  const candidates=meshes.filter(o=>o.material?.userData?.hn1Material===true&&o.material.color?.getHexString()===c&&o.material.emissive?.getHexString()===p.e&&o.geometry.attributes.position.count===p.verts);
  if(candidates.length!==1)throw Error('V94 native source rect material pin '+c);
  const o=candidates[0],a=o.geometry.attributes.position,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.count;i++){let p=local(V(0,0,0).fromBufferAttribute(a,i));for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}}
  if(![lo,hi].every((v,i)=>v.every((x,k)=>near(x,[p.min,p.max][i][k]))))throw Error('V94 source rect bounds '+c);
  selected[c]=o;
 }
 return {A,u,n,basis,local,meshes,shadow,offsets,selected,rect:r.records,west:t.groundOpenings.filter(o=>o.westArch),central:t.groundOpenings.filter(o=>!o.westArch&&!o.retail)};
}
function vertex(g,i,local){let a={};for(const k of attrs){let x=g.attributes[k];a[k]=Array.from({length:x.itemSize},(_,j)=>x.array[i*x.itemSize+j]);}a.q=local(V(...a.position));return a;}
function lerp(a,b,t){let c={};for(let k of [...attrs,'q'])c[k]=a[k].map((x,i)=>x+(b[k][i]-x)*t);return c;}
function split(poly,distance){let inside=[],outside=[],a=poly.at(-1),d=distance(a.q);for(let b of poly){let e=distance(b.q);if((d>=0)!==(e>=0)){let c=lerp(a,b,d/(d-e));inside.push(c);outside.push(c);}if(e>=0)inside.push(b);else outside.push(b);a=b;d=e;}return {inside,outside};}
const area=(a,b,c)=>V(...b.position).sub(V(...a.position)).cross(V(...c.position).sub(V(...a.position))).length()*.5;
function openingPlanes(o){
 // Conservative inset inside actual engineering-normalized arch. Half-space polygon in exact warped metric y, clipping only depth before actual backing.
 const r=o.w/2-.045,cy=o.hi-o.w/2,poly=[[o.x-r,Y(o.lo+.045)],[o.x+r,Y(o.lo+.045)],[o.x+r,Y(cy)]];
 for(let i=1;i<=28;i++){const a=i*Math.PI/28;poly.push([o.x+r*Math.cos(a),Y(cy+r*Math.sin(a))]);}
 // Monotone height warp normally retains convexity; explicit boundary proof.
 for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],c=poly[(i+2)%poly.length];if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<-.002)throw Error('V94 nonconvex inset');}
 const q=poly.map((a,i)=>{const b=poly[(i+1)%poly.length];return p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);});
 return [...q,p=>p[2]+.741]; // leave all generic core behind existing opaque arch backing
}
export function clipPalaceWestShadowV94(p){
 const original=p.shadow.geometry,targets=new Set(p.offsets),planes=openingPlanes(p.west.at(-1)),data=Object.fromEntries(attrs.map(k=>[k,[]]));let removedArea=0,replacementTriangles=0;
 const push=a=>{for(let k of attrs)data[k].push(...a[k]);};
 for(let i=0;i<original.attributes.position.count;i+=3){let tr=[0,1,2].map(j=>vertex(original,i+j,p.local));if(!targets.has(i)){tr.forEach(push);continue;}
  removedArea+=area(...tr);let remaining=tr,pieces=[];for(const fn of planes){if(remaining.length<3)break;const x=split(remaining,fn);remaining=x.inside;if(x.outside.length>=3)pieces.push(x.outside);}
  for(let t of pieces)for(let j=1;j<t.length-1;j++){let ar=area(t[0],t[j],t[j+1]);if(ar<1e-9)continue;removedArea-=ar;replacementTriangles++;[t[0],t[j],t[j+1]].forEach(push);}
 }
 if(!Number.isFinite(removedArea)||removedArea<1||removedArea>8||replacementTriangles<3)throw Error('V94 shadow clipping area bound '+removedArea);
 const geometry=new T.BufferGeometry();for(let k of attrs)geometry.setAttribute(k,new T.Float32BufferAttribute(data[k],original.attributes[k].itemSize));geometry.computeBoundingSphere();geometry.computeBoundingBox();
 return {geometry,removedArea,replacementTriangles,sourceTri:original.attributes.position.count/3};
}
// Local visible strips are physically modeled only inside each recessed case. Irradiance proxy evaluates source-side and upper strip line falloff, not global scene lights or flat emissive walls.
const gl=n=>Number(n).toFixed(6);
function buildLocalLight(material,p,bays,uniform,role){
 const code=bays.map(o=>{
  const lo=Y(o.lo+.10),hi=Y(o.shape==='arch'?o.hi-o.w/2-.14:o.lo+(o.hi-o.lo)*.495),ax=o.x,half=o.w*.45,z=o.shape==='arch'?-.576:-.633,omega=o.omega?1:0;
  return 'if(abs(q.x-'+gl(ax)+')<'+gl(half)+' && q.y>'+gl(lo)+' && q.y<'+gl(hi)+' && q.z<-.485 && q.z>-.86){found=1.;whitePanel='+gl(omega)+';float ly=clamp(q.y,'+gl(lo+.10)+','+gl(hi-.09)+');E+=v94Lamp(q,N,vec3('+gl(ax-half*.90)+',ly,'+gl(z)+'),vec3(.75,0.,-.66),.25);E+=v94Lamp(q,N,vec3('+gl(ax+half*.90)+',ly,'+gl(z)+'),vec3(-.75,0.,-.66),.25);E+=v94Lamp(q,N,vec3(clamp(q.x,'+gl(ax-half*.80)+','+gl(ax+half*.80)+'),'+gl(hi-.06)+','+gl(z)+'),vec3(0.,-.76,-.65),.21);}';
 }).join('\n');
 const prefix='uniform vec3 v94Origin;uniform vec3 v94AxisX;uniform vec3 v94AxisZ;uniform float v94Mode;varying vec3 v94World;\nfloat v94Lamp(vec3 q,vec3 N,vec3 lamp,vec3 direction,float power){vec3 v=lamp-q;float d2=dot(v,v)+.037;vec3 L=normalize(v);return power*max(dot(N,L),0.)*(.25+.75*max(dot(direction,-L),0.))/d2;}';
 material.onBeforeCompile=sh=>{
  sh.uniforms.v94Origin={value:p.A};sh.uniforms.v94AxisX={value:p.u};sh.uniforms.v94AxisZ={value:p.n};sh.uniforms.v94Mode=uniform;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 v94World;').replace('#include <project_vertex>','#include <project_vertex>\n v94World=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+prefix).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nvec3 vv=v94World-v94Origin;vec3 q=vec3(dot(vv,v94AxisX),vv.y,dot(vv,v94AxisZ));vec3 nw=inverseTransformDirection(normal,viewMatrix);vec3 N=vec3(dot(nw,v94AxisX),nw.y,dot(nw,v94AxisZ));float E=0.;float found=0.;float whitePanel=0.;\n'+code+'\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.72,.42)*min(E,4.)*v94Mode*RECIPROCAL_PI;'+(role==='paper'?'\ntotalEmissiveRadiance+=found*mix(vec3(.60,.38,.16),vec3(1.82,1.63,1.32),whitePanel)*v94Mode;':''));
 };
 material.customProgramCacheKey=()=> 'V94-local-strip-'+role;material.needsUpdate=true;
}
export function preparePalaceLowerV94({heritageGroup,parent=null,enabled=false,mode='dusk',gain=1}={}){
 if(!modes.includes(mode)||!Number.isFinite(gain)||gain<0||gain>1.5)throw Error('V94 review appearance bounds');
 const p=planPalaceLowerV94(heritageGroup),sourceShadow=p.shadow.geometry,clip=clipPalaceWestShadowV94(p),dest=parent??heritageGroup.parent;
 if(!dest?.isObject3D||dest.getObjectByName('V94 physical shallow window linings'))throw Error('V94 invalid or duplicate group');
 const group=new T.Group();group.name='V94 physical shallow window linings';dest.updateWorldMatrix(true,false);const basis=dest.matrixWorld.clone().invert().multiply(p.basis);
 const modeUniform={value:0},m=(color,rough=.72,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const stone=m(0xd0bb92,.65),satin=m(0xb39465,.41,.30),panel=m(0xd9c7aa,.76),fixture=new T.MeshStandardMaterial({color:0xf0dec0,roughness:.43,emissive:0xffdba6,emissiveIntensity:0});
 const newMats=[stone,satin,panel,fixture],lists=newMats.map(()=>[]);
 const box=(i,x,y,z,w,h,d)=>{let g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);g.applyMatrix4(basis);lists[i].push(g);};
 const inserted=[];
 for(const o of p.rect){
  // Existing native shelves/panels retained; narrow true side returns behind original glazing, ahead of actual native wall. Avoid central product and original strip.
  const lo=Y(o.lo+.08),hi=Y(o.lo+(o.hi-o.lo)*.48),cy=(lo+hi)/2;
  for(let s of [-1,1])box(0,o.x+s*o.w*.469,cy,-.655,.055,hi-lo,.19);
  inserted.push({x:o.x,kind:'rect',minZ:-.75,maxZ:-.56});
 }
 for(const o of p.west){
  const lo=Y(o.lo+.08),hi=Y(o.hi-o.w/2-.16),cy=(lo+hi)/2,h=hi-lo,w=o.w;
  // Actual source shape arch and fanlight untouched; generic shallow, non-traversable case relief behind existing glazing. No tenant merchandise.
  for(let s of [-1,1]){
   box(0,o.x+s*w*.452,cy,-.638,.082,h-.10,.174); // physical stone return
   box(2,o.x+s*w*.337,cy,-.709,w*.19,h*.83,.038); // matte backing panel visible at oblique views
   box(1,o.x+s*w*.429,cy,-.596,.034,h*.86,.066); // real metal reveal
   box(3,o.x+s*w*.403,cy,-.578,.026,h*.82,.030); // narrow physical incandescent-line proxy
  }
  box(0,o.x,lo+.14,-.640,w*.82,.15,.17); // true display plinth
  box(1,o.x,lo+.226,-.626,w*.85,.026,.188); // shelf satin edge
  box(0,o.x,hi-.07,-.638,w*.82,.08,.17); // recessed soffit
  box(3,o.x,hi-.13,-.578,w*.78,.028,.030); // narrow upper case light
  inserted.push({x:o.x,kind:'west',minZ:-.728,maxZ:-.532});
 }
 for(let i=0;i<lists.length;i++){const g=mergeGeometries(lists[i]);for(let a of lists[i])a.dispose();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,newMats[i]);mesh.name='V94 native case detail '+i;group.add(mesh);}
 for(let i=0;i<3;i++)buildLocalLight(newMats[i],p,[...p.rect,...p.west],modeUniform,'new'+i);
 const chosen=Object.entries(p.selected).map(([c,o])=>({c,o,original:o.material,material:o.material.clone()}));
 for(const x of chosen){
  if(x.c==='53483a'){x.material.color.setHex(0xb19268);buildLocalLight(x.material,p,p.rect,modeUniform,'wall');}
  if(x.c==='bdb9a8'){x.material.color.setHex(0xd3c5a6);x.material.emissive.setHex(0x000000);buildLocalLight(x.material,p,p.rect,modeUniform,'paper');}
  if(x.c==='d9d9d3')buildLocalLight(x.material,p,p.rect,modeUniform,'face');
  if(x.c==='e4d2ad')x.material.emissive.setHex(0xffdfac);
  if(x.c==='c9a66a')x.material.emissive.setHex(0xffd18c);
 }
 let live=!!enabled,which=mode,mult=gain,disposed=false;
 function apply(){if(disposed)throw Error('V94 disposed');const active=live&&which!=='day'&&mult>0,f=(which==='night'?1.13:which==='dusk'?1:0)*mult;modeUniform.value=active?f:0;
  // The verified geometric aperture obstruction is physical in every mood; local warm case appearance only dusk/night. OFF restores source exactly.
  p.shadow.geometry=live?clip.geometry:sourceShadow;
  for(const x of chosen){if(x.c==='e4d2ad')x.material.emissiveIntensity=2.05*f;if(x.c==='c9a66a')x.material.emissiveIntensity=1.64*f;x.o.material=active?x.material:x.original;}
  fixture.emissiveIntensity=2.05*f;group.visible=active;
 }
 function audit(){return {enabled:live,active:group.visible,shadowCorrectionActive:live,mode:which,gain:mult,clippedSourceTriangles:p.offsets.length,removedAreaM2:clip.removedArea,replacementTriangles:clip.replacementTriangles,sourceTriangles:clip.sourceTri,clippedTriangles:clip.geometry.attributes.position.count/3,unchangedSourceTriangles:clip.sourceTri-p.offsets.length,sourceRectBays:6,sourceWestArchBays:5,centralDarkArchesUnchanged:3,sourceMaterials:chosen.length,newNativeGeometryTriangles:group.children.reduce((s,o)=>s+o.geometry.index.count/3,0),inserted,limits:'N11/N14 research-only relative lower display appearances, local light falloff approximation and shallow non-traversable neutral physical case relief; no exact tenant interior or calibrated photometry. Original glass, structural masonry, signs, source panels/shelves untouched.'};}
 dest.add(group);apply();
 return {group,plan:p,audit,setEnabled(v){live=!!v;apply();return audit();},setMode(v){if(!modes.includes(v))throw Error('V94 mode');which=v;apply();return audit();},setGain(v){if(!Number.isFinite(v)||v<0||v>1.5)throw Error('V94 gain');mult=v;apply();return audit();},dispose(){if(disposed)return;live=false;apply();group.removeFromParent();clip.geometry.dispose();for(const x of chosen)x.material.dispose();for(const o of group.children)o.geometry.dispose();for(const m of newMats)m.dispose();disposed=true;}};
}

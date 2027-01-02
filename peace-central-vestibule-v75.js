/** Optional bounded source-informed central Peace entrance depth.
 * Remove only the actual native shallow opaque inner proxy boxes and their
 * unsupported trim; original external glass, masonry, arches and route remain.
 * No copied photo, no reconstructed hidden lobby or new walkthrough domain.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import evidence from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import {hotelFacadePlan} from './nanjing-hotel-approach-v42.js';
const UP=new T.Vector3(0,1,0),modes=['day','dusk','night'],eps=.00018;
const V=(x,y,z)=>new T.Vector3(x,y,z);
function exactFace(group,worldEN){
 const face=group?.userData?.nanjingHotelAudit?.targetFaces?.find(x=>x.kind==='peace');
 if(!face||face.portals?.length!==3||face.retail!==19||face.upper?.apertures!==504||Math.abs(face.length-133.384211959287)>.00001)throw Error('Central vestibule requires exact Peace V42/HR3 native face');
 const grade=face.grade,A=worldEN(...evidence.peace.fromEN,grade),B=worldEN(...evidence.peace.toEN,grade),U=B.clone().sub(A).normalize(),N=U.clone().cross(UP),basis=new T.Matrix4().makeBasis(U,UP,N).setPosition(A),plan=hotelFacadePlan('peace',A.distanceTo(B)),portal=plan.portals[1];
 if(Math.abs(portal.x-64.35444453293435)>1e-6||portal.w!==5.45||portal.lo!==.18||portal.hi!==6.66)throw Error('PEACE central portal source plan changed');
 const local=p=>{const d=p.clone().sub(A);return [d.dot(U),d.y,d.dot(N)];};
 return {face,grade,A,U,N,basis,plan,portal,local};
}
function sourceMesh(group,color,emissive,vertices){
 const a=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&o.material?.userData?.hn1Material&&o.material.color?.getHexString()===color&&o.material.emissive?.getHexString()===emissive&&o.geometry.attributes.position.count===vertices);
 if(a.length!==1)throw Error('Native source material pin missing '+color);
 const m=a[0],g=m.geometry;if(g.index||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||Object.keys(g.attributes).sort().join()!=='normal,position,uv')throw Error('Native source box geometry changed');
 return m;
}
function exactBoxTriangles(mesh,box,F){
 const p=mesh.geometry.attributes.position,v=new T.Vector3(),low=box.center.map((x,j)=>x-box.size[j]/2),high=box.center.map((x,j)=>x+box.size[j]/2),indices=[];
 for(let i=0;i<p.count;i+=3){const q=[];for(let j=0;j<3;j++)q.push(F.local(v.fromBufferAttribute(p,i+j).applyMatrix4(mesh.matrixWorld)));
  if(q.some(a=>a.some((x,j)=>x<low[j]-eps||x>high[j]+eps)))continue;
  if(![0,1,2].some(j=>[low[j],high[j]].some(k=>q.every(a=>Math.abs(a[j]-k)<eps))))continue;
  indices.push(i/3);
 }
 if(indices.length!==12)throw Error('Expected exactly 12 original triangles for '+box.name+'; found '+indices.length);
 return indices;
}
function sourceIndexView(source,removed){
 const p=source.attributes.position,count=p.count,indices=[];for(let i=0;i<count/3;i++)if(!removed.has(i))indices.push(i*3,i*3+1,i*3+2);
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(source.attributes))g.setAttribute(k,a);
 g.setIndex(new T.BufferAttribute(count<=65535?Uint16Array.from(indices):Uint32Array.from(indices),1));
 if(source.boundingSphere)g.boundingSphere=source.boundingSphere.clone();else g.computeBoundingSphere();if(source.boundingBox)g.boundingBox=source.boundingBox.clone();else g.computeBoundingBox();return g;
}
function disposeView(g){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);g.dispose();}
export function preparePeaceCentralVestibule({heritageGroup,worldEN,enabled=false,mode='dusk'}={}){
 if(!heritageGroup?.isObject3D||typeof worldEN!=='function'||!modes.includes(mode)||heritageGroup.getObjectByName('PCV1 bounded central Peace vestibule'))throw Error('Invalid Peace native vestibule configuration');
 heritageGroup.updateMatrixWorld(true);
 const F=exactFace(heritageGroup,worldEN),o=F.portal,r=o.w/2,spring=o.hi-r,h=spring-o.lo,x=o.x,back=sourceMesh(heritageGroup,'3e382f','d9a768',540),trim=sourceMesh(heritageGroup,'746047','000000',10824),glassMesh=heritageGroup.children.find(z=>z.isMesh&&!Array.isArray(z.material)&&z.material?.userData?.hr2Glass);
 if(!glassMesh||glassMesh.material.customProgramCacheKey()!=='hr2b-explicit-reflect-transmit')throw Error('Expected exact original Peace glass source shader');
 const boxPins=[{name:'central full shallow rear proxy',mesh:back,center:[x,o.lo+h*.5,-1.47],size:[o.w-.08,h,.08]}];
 for(const q of [-1,1]){
  boxPins.push({name:'central opaque inner panel '+q,mesh:back,center:[x+q*r*.31,o.lo+1.52,-1.34],size:[r*.48,2.38,.08]});
  boxPins.push({name:'orphan backing panel trim '+q,mesh:trim,center:[x+q*r*.31,o.lo+.43,-1.28],size:[r*.48,.062,.07]});
 }
 const records=boxPins.map(pin=>({...pin,triangles:exactBoxTriangles(pin.mesh,pin,F)}));const expectedStarts=[60,84,1500,108,1512];for(let i=0;i<records.length;i++)if(records[i].triangles.some((q,j)=>q!==expectedStarts[i]+j))throw Error('Exact source proxy triangle order changed: '+records[i].name);const removals=new Map([[back,new Set()],[trim,new Set()]]);
 for(const p of records)for(const i of p.triangles){if(removals.get(p.mesh).has(i))throw Error('Duplicate native box target');removals.get(p.mesh).add(i);}
 if(removals.get(back).size!==36||removals.get(trim).size!==24)throw Error('Unexpected native proxy triangle count');
 const sources=[back,trim].map(mesh=>({mesh,original:mesh.geometry,view:sourceIndexView(mesh.geometry,removals.get(mesh))}));
 const localGroup=new T.Group();localGroup.name='PCV1 bounded central Peace vestibule';
 // Use exact existing native source stone texture only as a polished light-stone
 // analog, not a measured marble texture. Native interior material identity
 // remains untouched. HBA source documents cream marble and dark wood/bronze.
 const mineralSrc=heritageGroup.children.find(o=>o.isMesh&&!Array.isArray(o.material)&&o.material?.userData?.hn1Material&&o.material.color?.getHexString()==='ffffff'&&o.material.map&&o.material.customProgramCacheKey().includes('hn1-wash-peace-0.67'));
 const stone=new T.MeshStandardMaterial({color:0xc2b59b,roughness:.48,metalness:.02,map:mineralSrc?.material.map??null,normalMap:mineralSrc?.material.normalMap??null,normalScale:new T.Vector2(.055,.055)});
 const jamb=new T.MeshStandardMaterial({color:0x49382a,roughness:.42,metalness:.27,emissive:0xd19b58,emissiveIntensity:0});
 const brass=new T.MeshStandardMaterial({color:0x4e3b25,roughness:.29,metalness:.72,emissive:0xcb9d5a,emissiveIntensity:0});
 const dark=new T.MeshStandardMaterial({color:0x302b25,roughness:.39,metalness:.24});
 const lamp=new T.MeshStandardMaterial({color:0xe9d5ad,roughness:.33,emissive:0xffc97e,emissiveIntensity:0});
 const wall=new T.MeshStandardMaterial({color:0x9f8967,roughness:.63,metalness:0,emissive:0xffc282,emissiveIntensity:0});
 const glass=glassMesh.material.clone();glass.onBeforeCompile=glassMesh.material.onBeforeCompile;glass.customProgramCacheKey=glassMesh.material.customProgramCacheKey;glass.name='PCV1 inner curved and radial source-compatible glass';
 const materialList=[stone,jamb,brass,dark,lamp,wall,glass],parts=materialList.map(()=>[]),bounds=new T.Box3(),space=heritageGroup.matrixWorld.clone().invert().multiply(F.basis);
 function add(k,g,position=null,rotation=null){if(rotation)g.applyQuaternion(rotation);if(position)g.translate(...position);g.computeBoundingBox();bounds.union(g.boundingBox);if(k===0&&g.attributes.uv){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));uv.setXY(i,(a>b&&a>c?p.getZ(i):p.getX(i))/1.25,(b>a&&b>c?p.getZ(i):p.getY(i))/1.25);}}g.applyMatrix4(space);parts[k].push(g);}
 function box(k,xx,y,z,w,hh,d){add(k,new T.BoxGeometry(w,hh,d),[xx,y,z]);}
 function rod(k,a,b,radius=.026,n=12){const A=V(...a),B=V(...b),delta=B.clone().sub(A),G=new T.CylinderGeometry(radius,radius,delta.length(),n);add(k,G,A.clone().add(B).multiplyScalar(.5).toArray(),new T.Quaternion().setFromUnitVectors(UP,delta.normalize()));}
 // Preserve exact existing front source floor/stone threshold and front glass.
 // Original floor ends at z -1.38. A real recessed landing and bounded rear
 // stone return now extend to z -2.65, before native shadow core at -2.739.
 const floorTop=o.lo+.048+.045,floorY=o.lo+.048;
 box(0,x,floorY,-2.015,o.w-.08,.09,1.27);
 box(3,x,floorTop+.004,-2.585,o.w-.19,.008,.095);
 for(const q of [-1,1]){
  box(3,x+q*(o.w/2-.16),floorTop+.006,-2.02,.08,.012,1.22);
  box(5,x+q*(r-.06),o.lo+h*.50,-2.05,.11,h-.06,1.20);
  box(1,x+q*(r-.125),floorTop+.16,-2.05,.12,.30,1.20);
  box(0,x+q*(r-.135),floorTop+1.08,-1.95,.11,1.77,.68);
  box(1,x+q*(r-.205),floorTop+1.08,-1.95,.03,1.81,.73);
  box(1,x+q*(r-.10),floorTop+2.35,-1.97,.16,.28,.16);
  box(4,x+q*(r-.165),floorTop+2.35,-1.97,.045,.21,.115);
 }
 box(5,x,o.lo+h*.5,-2.62,o.w-.10,h-.06,.06);
 for(const q of [-1,1])box(0,x+q*(r*.54),floorTop+1.46,-2.565,r*.77,2.8,.045);
 box(1,x,floorTop+.17,-2.54,o.w-.16,.28,.07);
 box(5,x,spring-.12,-2.055,o.w-.11,.14,1.19);
 // Modest recessed cove line; no unbounded artificial area wash or new dynamic lights.
 box(4,x,spring-.21,-2.46,o.w*.67,.025,.040);
 // Actual source hotel restoration documents vintage revolving doors. In this
 // bounded visible vestibule use a 1.80m estimated drum and 2.45m leaf height.
 // Exact Nanjing inner drum and frame measurements unavailable; do not claim
 // an operational door, actual interior layout or precise leaf count.
 const R=.90,cx=x,cz=-1.60,bot=floorTop+.018,top=bot+2.42;
 const horizontal=new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI*.5);
 add(1,new T.CylinderGeometry(R+.035,R+.035,.13,48),[cx,top+.035,cz]);add(2,new T.TorusGeometry(R,.022,6,48),[cx,top-.055,cz],horizontal);
 add(2,new T.TorusGeometry(R,.019,6,48),[cx,bot+.01,cz],horizontal);
 // Curved fixed transparent side screens leave actual 90-degree entry/exit gaps.
 for(const start of [-Math.PI/4,3*Math.PI/4]){
  const pts=[],uv=[],idx=[],segments=24;
  for(let i=0;i<=segments;i++){const a=start+i*Math.PI/2/segments;for(const y of [bot+.035,top-.075]){pts.push(cx+R*Math.cos(a),y,cz+R*Math.sin(a));uv.push(i/segments,y===bot+.035?0:1);}}
  for(let i=0;i<segments;i++){let j=2*i;idx.push(j,j+2,j+1,j+1,j+2,j+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(6,g);
  for(const a of [start,start+Math.PI/4,start+Math.PI/2]){const xx=cx+R*Math.cos(a),zz=cz+R*Math.sin(a);rod(2,[xx,bot,zz],[xx,top-.045,zz],.025);}
 }
 const centerRod=.037;rod(2,[cx,bot,cz],[cx,top-.04,cz],centerRod,16);
 for(let i=0;i<4;i++){const a=.62+i*Math.PI/2,dx=Math.cos(a),dz=Math.sin(a),rr=R-.055,inner=.055;
  const x1=cx+dx*inner,z1=cz+dz*inner,x2=cx+dx*rr,z2=cz+dz*rr;const py=bot+.045,hy=top-.09;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x1,py,z1,x2,py,z2,x2,hy,z2,x1,hy,z1],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(6,g);
  for(const [A,B] of [[[x1,py,z1],[x2,py,z2]],[[x1,hy,z1],[x2,hy,z2]],[[x2,py,z2],[x2,hy,z2]],[[x1,py,z1],[x1,hy,z1]]])rod(2,A,B,.020,8);
  rod(2,[cx+dx*.44,bot+.98,cz+dz*.44],[cx+dx*.81,bot+.98,cz+dz*.81],.024,10);
 }
 for(let k=0;k<parts.length;k++){if(!parts[k].length)continue;const non=parts[k].map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(non);if(!g)throw Error('PCV1 merged physical vestibule batch');g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,materialList[k]);m.name='PCV1 physical interior material '+k;m.castShadow=false;m.receiveShadow=true;localGroup.add(m);for(const q of new Set([...parts[k],...non]))q.dispose();}
 if(bounds.min.z< -2.69||bounds.max.z>-.58||bounds.min.x<x-r-.05||bounds.max.x>x+r+.05||bounds.min.y<o.lo-.001||bounds.max.y>spring+.02)throw Error('PCV1 new interior outside exact bounded source aperture '+JSON.stringify([bounds.min.toArray(),bounds.max.toArray()]));
 let active=!!enabled,which=mode,disposed=false;
 function apply(){if(disposed)throw Error('PCV1 disposed');for(const r of sources)r.mesh.geometry=active?r.view:r.original;localGroup.visible=active;const a=which==='day'?0:which==='night'?1.0:.82;wall.emissiveIntensity=.20*a;jamb.emissiveIntensity=.05*a;brass.emissiveIntensity=.05*a;lamp.emissiveIntensity=1.15*a;const src=Array.isArray(glassMesh.material)?glassMesh.material[0]:glassMesh.material;if(glass.envMap!==src.envMap){glass.envMap=src.envMap;glass.needsUpdate=true;}}
 heritageGroup.add(localGroup);apply();
 return {group:localGroup,setEnabled(v){active=!!v;apply();return audit();},setMode(m){if(!modes.includes(m))throw Error('PCV1 invalid mood');which=m;apply();},audit,dispose(){if(disposed)return;active=false;apply();localGroup.removeFromParent();for(const m of localGroup.children)m.geometry.dispose();for(const m of materialList)m.dispose();for(const s of sources)disposeView(s.view);disposed=true;}};
 function audit(){return {enabled:active,mode:which,sourcePortal:{x,w:o.w,lo:o.lo,hi:o.hi,grade:F.grade},removedBoxes:records.map(({name,center,size,triangles,mesh})=>({name,center,size,triangles,sourceMaterial:mesh.material.color.getHexString()})),removedSourceTriangles:60,retainedSourceTriangles:sources.reduce((n,s)=>n+s.view.index.count/3,0),newTriangles:localGroup.children.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),newDraws:localGroup.children.length,additionalIndexBytes:sources.reduce((n,s)=>n+s.view.index.array.byteLength,0),localBounds:[bounds.min.toArray(),bounds.max.toArray()],rearDepthM:2.65,nativeShadowCoreUnchanged:true,originalExteriorGlassUnchanged:true,originalOtherBaysUnchanged:true,sourceMaterialMapsReused:!!mineralSrc,doorDiameterM:2*R,leafHeightM:2.42,source:'Primary hotel restoration documented revolving-door typology and cream stone/bronze arrival; exact central drum measurements and current front-to-inner detail unavailable. Bounded authored interpretation, no new path or survey claim.'};}
}

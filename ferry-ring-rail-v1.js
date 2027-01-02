import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canOccupy} from './.slice-components-f05/ferry-f04-domain.js';

// Actual source 2024 launch photographs show pale painted intermediate rails
// and broad white posts beneath a narrow satin top cap, not uniformly dark
// tubular stainless. Source photographs do not resolve exact cross sections.
// Retain the native F04 positions, heights, boundary and post cadence.
export function nativeF04RailCenters(){
 const p=new T.Shape(),w=10.24,h=26.47,r=2.16,x=-w*.5,y=-h*.5;
 p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);
 const ring=p.getPoints(12);ring.pop();const rail=[];
 for(let j=0;j<ring.length;j++){let a=ring[j],b=ring[(j+1)%ring.length];let n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/.64));for(let i=0;i<n;i++){let f=i/n;rail.push([a.x*(1-f)+b.x*f,a.y*(1-f)+b.y*f]);}}
 let acc=0,posts=[];for(let j=0;j<rail.length;j++){let a=rail[j],b=rail[(j+1)%rail.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]);acc+=l;if(acc>.73||j===0){posts.push(j);acc=0;}}
 return {rail,posts};
}
function originalRailStream({rail,posts}){
 const parts=[],up=new T.Vector3(0,1,0),postSet=new Set(posts);
 function sourceAdd(g,x,y,z,q=null){if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}if(q)g.applyQuaternion(q);g.translate(x,y,z);parts.push(g);}
 function sourcePipe(a,b,r){let v=new T.Vector3(...b).sub(new T.Vector3(...a));if(v.length()<1e-7)return;sourceAdd(new T.CylinderGeometry(r,r,v.length(),10),...a.map((n,i)=>(n+b[i])/2),new T.Quaternion().setFromUnitVectors(up,v.normalize()));}
 for(let j=0;j<rail.length;j++){let a=rail[j],b=rail[(j+1)%rail.length];for(let y of [.22,.43,.65,.87,1.105])sourcePipe([a[0],y,a[1]],[b[0],y,b[1]],y>1?.028:.014);
  if(postSet.has(j)){sourcePipe([a[0],.025,a[1]],[a[0],1.105,a[1]],.028);sourceAdd(new RoundedBoxGeometry(.12,.06,.12,2,Math.min(.017,.12*.45,.06*.45,.12*.45)),a[0],.03,a[1]);}
 }
 const g=mergeGeometries(parts,false);for(const q of parts)q.dispose();return g;
}
function exactStreamRange(source,trial){
 const A=source.attributes.position.array,B=trial.attributes.position.array,candidates=[];
 outer:for(let i=0;i<=A.length-B.length;i+=9){
  for(let k=0;k<Math.min(18,B.length);k++)if(!Object.is(A[i+k],B[k]))continue outer;
  for(let k=18;k<B.length;k++)if(!Object.is(A[i+k],B[k]))continue outer;
  const start=i/3,end=start+B.length/3;
  for(const name of ['position','normal','uv']){const a=source.attributes[name],b=trial.attributes[name];if(!a||!b||a.itemSize!==b.itemSize)continue outer;for(let k=0;k<b.array.length;k++)if(!Object.is(a.array[start*a.itemSize+k],b.array[k]))continue outer;}
  candidates.push({start,end});
 }
 if(candidates.length!==1)throw Error('Ferry rail source byte stream not uniquely identified: '+candidates.length);return candidates[0];
}
function retainedGeometry(g,{start,end}){
 if(g.index||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity)throw Error('Unexpected native rail source geometry contract');
 const result=new T.BufferGeometry();
 for(const [name,a] of Object.entries(g.attributes)){if(!a.isBufferAttribute||a.isInterleavedBufferAttribute)throw Error('Native source attribute contract');const C=a.array.constructor,A=new C(a.array.length-(end-start)*a.itemSize),p=start*a.itemSize,q=end*a.itemSize;A.set(a.array.subarray(0,p));A.set(a.array.subarray(q),p);const b=new T.BufferAttribute(A,a.itemSize,a.normalized);b.name=a.name;b.gpuType=a.gpuType;b.setUsage(a.usage);result.setAttribute(name,b);}
 result.computeBoundingBox();result.computeBoundingSphere();return result;
}
function frameAt(rail,i){
 const n=rail.length,a=rail[(i+n-1)%n],b=rail[i],c=rail[(i+1)%n];
 const prev=new T.Vector3(b[0]-a[0],0,b[1]-a[1]).normalize(),next=new T.Vector3(c[0]-b[0],0,c[1]-b[1]).normalize(),t=prev.clone().add(next).normalize();
 return {t,n:new T.Vector3(t.z,0,-t.x)};
}
// A continuous small flat-sided bevelled profile, with independent profile
// normals and smooth seams following the exact rounded original centerline.
function band(rail,h,w,d,r){
 const a=w/2,b=d/2,profile=[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]],P=[],UV=[],I=[];const frames=rail.map((_,i)=>frameAt(rail,i));
 let length=[0];for(let i=1;i<=rail.length;i++){let a=rail[i-1],b=rail[i%rail.length];length.push(length.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1]));}
 for(let e=0;e<profile.length;e++){
  const p=profile[e],q=profile[(e+1)%profile.length],start=P.length/3;
  for(let j=0;j<=rail.length;j++){let i=j%rail.length,v=rail[i],n=frames[i].n;for(const [u,y] of [p,q]){P.push(v[0]+u*n.x,h+y,v[1]+u*n.z);UV.push(length[j],(y+d/2)/d);}}
  const A=new T.Vector3(...P.slice(start*3,start*3+3)),B=new T.Vector3(...P.slice(start*3+3,start*3+6)),C=new T.Vector3(...P.slice(start*3+6,start*3+9));
  const outward=frames[0].n.clone().multiplyScalar(q[1]-p[1]).add(new T.Vector3(0,p[0]-q[0],0)),reverse=B.clone().sub(A).cross(C.clone().sub(A)).dot(outward)<0;
  for(let j=0;j<rail.length;j++){let k=start+2*j;if(reverse)I.push(k,k+2,k+1,k+1,k+2,k+3);else I.push(k,k+1,k+2,k+1,k+3,k+2);}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();const out=g.toNonIndexed();g.dispose();return out;
}
export function prepareFerryRingRail(base,{enabled=false}={}){
 const vessel=base?.vessel;if(!vessel||vessel.name!=='Shanghai Ferry 11 contemporary candidate F04'||vessel.userData.fr1)throw Error('FR1 exact F04 fresh rail required');
 const candidates=vessel.children.filter(o=>o.isMesh&&o.name==='F04 steel');if(candidates.length!==1)throw Error('FR1 native steel batch unavailable');
 const source=candidates[0],original=source.geometry,centers=nativeF04RailCenters(),trial=originalRailStream(centers),range=exactStreamRange(original,trial);trial.dispose();
 const retained=retainedGeometry(original,range),paint=new T.MeshPhysicalMaterial({color:0xd9ddd5,roughness:.43,metalness:.12,clearcoat:.22,clearcoatRoughness:.4}),cap=new T.MeshPhysicalMaterial({color:0xbfc6bf,roughness:.33,metalness:.68,clearcoat:.10});
 const group=new T.Group();group.name='FR1 source-conditioned white ferry perimeter rail';
 const top=new T.Mesh(band(centers.rail,1.105,.052,.044,.007),cap);top.name='FR1 continuous satin top rail';group.add(top);
 const parts=[.22,.43,.65,.87].map(h=>band(centers.rail,h,.022,.021,.004));
 for(const i of centers.posts){const a=centers.rail[i],f=frameAt(centers.rail,i),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(f.n,new T.Vector3(0,1,0),f.t));
  let g=new RoundedBoxGeometry(.040,1.08,.038,1,.005);g.applyQuaternion(q);g.translate(a[0],.565,a[1]);parts.push(g.index?g.toNonIndexed():g);
  let b=new RoundedBoxGeometry(.12,.06,.12,1,.012);b.translate(a[0],.03,a[1]);parts.push(b.index?b.toNonIndexed():b);
 }
 const white=new T.Mesh(mergeGeometries(parts,false),paint);white.name='FR1 pale intermediate rails, posts and feet';group.add(white);for(const g of parts)g.dispose();
 let samples=0,walkIntrusions=0;const actualBounds=new T.Box3();
 group.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=true;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){samples++;let x=p.getX(i),z=p.getZ(i),y=p.getY(i);actualBounds.expandByPoint(new T.Vector3(x,y,z));if(y>.02&&canOccupy('upper',x,z,0))walkIntrusions++;}});
 if(walkIntrusions)throw Error('FR1 native upper path intrusion '+walkIntrusions);
 let retainedValues=0;for(const [name,a] of Object.entries(original.attributes)){const b=retained.attributes[name],q=range.start*a.itemSize,skip=(range.end-range.start)*a.itemSize;for(let k=0;k<b.array.length;k++){if(!Object.is(b.array[k],a.array[k<q?k:k+skip]))throw Error('FR1 retained native attributes changed');retainedValues++;}}
 let active=false,disposed=false;
 function setEnabled(on){on=!!on;if(on&&disposed)throw Error('FR1 disposed');if(source.geometry!==(active?retained:original))throw Error('FR1 source geometry externally changed');source.geometry=on?retained:original;active=on;group.visible=on;return audit();}
 function audit(){return {enabled:active,sourceRangeUnique:true,sourceVertexRange:[range.start,range.end],removedOriginalTriangles:(range.end-range.start)/3,retainedOriginalTriangles:retained.attributes.position.count/3,retainedExactAttributeValues:retainedValues,railStations:centers.rail.length,posts:centers.posts.length,newRailTriangles:group.children.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0),newDraws:2,newBounds:{min:actualBounds.min.toArray(),max:actualBounds.max.toArray()},upperPathVertexSamples:samples,upperPathIntrusions:walkIntrusions,routeUnchanged:true,limits:'Observed pale painted upper rings and satin caps; section dimension authored, native centerline and rise exact, not surveyed marine rail profile.'};}
 vessel.add(group);group.visible=false;vessel.userData.fr1={version:'FR1'};setEnabled(enabled);
 return {group,audit,setEnabled,dispose(){if(disposed)return;setEnabled(false);retained.dispose();group.removeFromParent();for(const o of group.children)o.geometry.dispose();paint.dispose();cap.dispose();delete vessel.userData.fr1;disposed=true;}};
}

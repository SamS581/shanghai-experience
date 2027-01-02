import * as T from 'three';
import assert from 'node:assert/strict';
const EPS=1e-8;
export function getBone(scene,suffix){let b=null;scene.traverse(o=>{if(o.isBone&&o.name.replace(/[:_]/g,'').endsWith(suffix))b=o;});if(!b)throw Error('Missing accessory source anchor '+suffix);return b;}
function poseTriangles(asset,mixer,clip,phase,localFrame){
 mixer.setTime(phase*clip.duration);asset.scene.updateMatrixWorld(true);
 const anchor=getBone(asset.scene,'Spine2'),inv=new T.Matrix4().multiplyMatrices(anchor.matrixWorld,localFrame).invert(),full=[],torso=[],q=new T.Vector3();
 asset.scene.traverse(m=>{if(!m.isSkinnedMesh)return;const g=m.geometry,p=g.attributes.position,w=g.attributes.skinWeight,j=g.attributes.skinIndex,ix=g.index.array,N=p.count,pos=new Float64Array(N*3),torsoW=new Float64Array(N);
  const isTorso=m.skeleton.bones.map(b=>/Spine|Hips|Shoulder|Neck/.test(b.name));
  for(let i=0;i<N;i++){q.fromBufferAttribute(p,i);m.applyBoneTransform(i,q);q.applyMatrix4(m.matrixWorld).applyMatrix4(inv);pos.set(q.toArray(),i*3);for(let k=0;k<4;k++)if(isTorso[j.getComponent(i,k)])torsoW[i]+=w.getComponent(i,k);}
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],x=pos[a*3],y=pos[a*3+1],z=pos[a*3+2],X=pos[b*3],Y=pos[b*3+1],Z=pos[b*3+2],u=pos[c*3],v=pos[c*3+1],w0=pos[c*3+2],
   minX=Math.min(x,X,u),maxX=Math.max(x,X,u),minY=Math.min(y,Y,v),maxY=Math.max(y,Y,v),minZ=Math.min(z,Z,w0),maxZ=Math.max(z,Z,w0);
   if(maxX<-.34||minX>.34||maxY<-.47||minY>.40)continue;
   const tri=[x,y,z,X-x,Y-y,Z-z,u-x,v-y,w0-z,minX,maxX,minY,maxY,minZ,maxZ];full.push(...tri);
   if((torsoW[a]+torsoW[b]+torsoW[c])/3>.55)torso.push(...tri);
  }
 });return {full:new Float64Array(full),torso:new Float64Array(torso)};
}
// Native CPU intersections in accessory frame; exact source skin triangles.
// Ray origin/direction are in torso frame. Max positive boundary is the
// outermost surface, preventing invisible penetration into a nearer layer.
function rayMax(tris,o,d,maxT=Infinity){
 let best=-Infinity;
 for(let i=0;i<tris.length;i+=15){
  if(Math.abs(d[0])<EPS&&(o[0]<tris[i+9]-EPS||o[0]>tris[i+10]+EPS))continue;
  if(Math.abs(d[1])<EPS&&(o[1]<tris[i+11]-EPS||o[1]>tris[i+12]+EPS))continue;
  if(Math.abs(d[2])<EPS&&(o[2]<tris[i+13]-EPS||o[2]>tris[i+14]+EPS))continue;
  const ex=tris[i+3],ey=tris[i+4],ez=tris[i+5],fx=tris[i+6],fy=tris[i+7],fz=tris[i+8],
   px=d[1]*fz-d[2]*fy,py=d[2]*fx-d[0]*fz,pz=d[0]*fy-d[1]*fx,det=ex*px+ey*py+ez*pz;
  if(Math.abs(det)<EPS)continue;
  const inv=1/det,tx=o[0]-tris[i],ty=o[1]-tris[i+1],tz=o[2]-tris[i+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<-EPS||u>1+EPS)continue;
  const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<-EPS||u+v>1+EPS)continue;
  const t=(fx*qx+fy*qy+fz*qz)*inv;if(t>best&&t>=-EPS&&t<=maxT)best=t;
 }
 return best;
}
function rayFor(point,kind){
 const [x,y,z]=point;if(kind==='back')return {o:[x,y,0],d:[0,0,-1],r:-z};
 if(kind==='front')return {o:[x,y,0],d:[0,0,1],r:z};
 if(kind==='upper'){const o=[x,.032,0],dy=y-o[1],r=Math.hypot(dy,z);return {o,d:[0,dy/r,z/r],r};}
 const r=Math.hypot(x,z);return {o:[0,y,0],d:[x/r,0,z/r],r};
}
function envRay(frames,point,kind,full=false){const {o,d}=rayFor(point,kind);let max=-Infinity,min=Infinity,n=0;for(const f of frames){const t=rayMax(f.torso,o,d),h=full?(kind==='back'?rayMax(f.full,o,d):Math.max(t,rayMax(f.full,o,d,Number.isFinite(t)?t+.045:0))):t;if(Number.isFinite(h)){max=Math.max(max,h);min=Math.min(min,h);n++;}}return {max,min,n};}
function fitPoint(frames,point,kind,margin=.008,full=false,snap=false){const r=rayFor(point,kind),e=envRay(frames,point,kind,full);if(!e.n)return point;const t=snap?e.max+margin:Math.max(r.r,e.max+margin);return r.o.map((x,i)=>x+r.d[i]*t);}
function geoBuilder(){
 const positions=[],colors=[],indices=[],kinds=[],contact=[];
 function add(p,col,k,near=false){const i=positions.length/3;positions.push(...p);colors.push(...col);kinds.push(k);contact.push(near);return i;}
 function tri(a,b,c){indices.push(a,b,c);}
 return {positions,colors,indices,kinds,contact,add,tri};
}
function superellipse(a,p=.70){const c=Math.cos(a),s=Math.sin(a);return [Math.sign(c)*Math.abs(c)**p,Math.sign(s)*Math.abs(s)**p];}
const lerp=(a,b,t)=>a+(b-a)*t;
function addLoft(g,frames,{cx=0,cy=-.065,width=.30,height=.405,depth=.17,zExtra=0,col,trim=false}){
 const N=32,rings=[],rim=[[.76,.006],[.94,.014],[1,.035],[1,depth*.69],[.94,depth*.90],[.73,depth]],nearRing=[];
 const fallback=envRay(frames,[0,cy,-.1],'back',true).max;if(!Number.isFinite(fallback))throw Error('Missing actual torso behind pack');
 function frontAt(x,y){const e=envRay(frames,[x,y,-.1],'back',true);return -(e.n?e.max:fallback)-.016;}
 for(let j=0;j<rim.length;j++){const [s,d]=rim[j],row=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,[u,v]=superellipse(a),x=cx+u*width*.5*s,y=cy+v*height*.5*s,z=frontAt(x,y)-d-zExtra;
   const shade=trim?.76:j===1?.93:j===4?1.05:1;row.push(g.add([x,y,z],col.map(x=>Math.min(1,x*shade)),'back',j===0&&!zExtra));}rings.push(row);}
 for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){const a=rings[j-1][i],b=rings[j-1][(i+1)%N],c=rings[j][i],d=rings[j][(i+1)%N];g.tri(a,c,b);g.tri(b,c,d);}
 const backCenter=g.add([cx,cy,frontAt(cx,cy)-.004-zExtra],col,'back',!zExtra),frontCenter=g.add([cx,cy,frontAt(cx,cy)-depth-.007-zExtra],col,'back');
 for(let i=0;i<N;i++){g.tri(backCenter,rings[0][i],rings[0][(i+1)%N]);g.tri(frontCenter,rings.at(-1)[(i+1)%N],rings.at(-1)[i]);}
 return {frontAt,outerRing:rings.at(-2).map(i=>g.positions.slice(3*i,3*i+3))};
}
function strapPath(frames,side,fit,width){
 const x=width*.385*side,points=[];
 // Cross shoulder in torso section from back sewing tack to front. Radius
 // sampled from actual native torso; no invented bone orientation.
 for(let i=0;i<=24;i++){let a=Math.PI-i*Math.PI/24;const p=[x,.032+.12*Math.sin(a),.12*Math.cos(a)];points.push({p:fitPoint(frames,p,'upper',.018,true,true),kind:'upper'});}
 // Front strap runs from shoulder to outer lower chest, against actual front.
 for(let i=1;i<=16;i++){const t=i/16,p=[side*lerp(Math.abs(x),width*.36,t),lerp(.032,-.245,t),.07];points.push({p:fitPoint(frames,p,'front',.018,true,true),kind:'front'});}
 const start=points.at(-1).p,a0=Math.atan2(Math.abs(start[0]),start[2]),a1=Math.PI-.48;
 for(let i=1;i<=20;i++){const t=i/20,a=lerp(a0,a1,t),p=[side*.12*Math.sin(a),-.245,.12*Math.cos(a)];points.push({p:fitPoint(frames,p,'waist',.018,true,true),kind:'waist'});}
 // End sewn into back lower pack edge; short connector entirely behind torso.
 const end=[side*width*.34,-.245,fit.frontAt(side*width*.34,-.245)-.018];points.push({p:end,kind:'back'});return points;
}
function addStrap(g,frames,path,col){
 const N=8,rows=[],vs=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),out=new T.Vector3(),side=new T.Vector3(),p=new T.Vector3();
 for(let i=0;i<path.length;i++){
  const row=path[i],t=path[Math.min(path.length-1,i+1)].p,prev=path[Math.max(0,i-1)].p;a.fromArray(t).sub(b.fromArray(prev)).normalize();const ray=rayFor(row.p,row.kind);out.fromArray(ray.d);side.crossVectors(a,out).normalize();if(side.lengthSq()<.5)side.set(1,0,0);out.crossVectors(side,a).normalize();
  const ids=[];for(let k=0;k<N;k++){const ph=k*2*Math.PI/N;v.fromArray(row.p).addScaledVector(side,.021*Math.cos(ph)).addScaledVector(out,.006*Math.sin(ph));let point=v.toArray();point=fitPoint(frames,point,row.kind,.009,true);ids.push(g.add(point,col,row.kind,true));}rows.push(ids);
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<N;j++){const a=rows[i-1][j],b=rows[i-1][(j+1)%N],c=rows[i][j],d=rows[i][(j+1)%N];g.tri(a,b,c);g.tri(b,d,c);}
}
function addTrim(g,path,col,radius=.0025,kind='back'){
 const N=5,rows=[],a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();for(let i=0;i<path.length;i++){a.fromArray(path[(i+1)%path.length]).sub(b.fromArray(path[(i-1+path.length)%path.length])).normalize();u.set(0,0,1).cross(a).normalize();if(u.lengthSq()<.1)u.set(1,0,0);v.crossVectors(a,u).normalize();const row=[];for(let j=0;j<N;j++){const t=j*Math.PI*2/N;row.push(g.add(p.fromArray(path[i]).addScaledVector(u,radius*Math.cos(t)).addScaledVector(v,radius*Math.sin(t)).toArray(),col,kind));}rows.push(row);}
 for(let i=0;i<rows.length;i++)for(let j=0;j<N;j++){const a=rows[i][j],b=rows[i][(j+1)%N],c=rows[(i+1)%rows.length][j],d=rows[(i+1)%rows.length][(j+1)%N];g.tri(a,b,c);g.tri(b,d,c);}
}
// Native source silhouette fit. Source photos only suggest generic bag
// morphology/material/tone; no individual person's likeness or photo pixels.
export function makeDaypack(frames,{width=.30,height=.405,depth=.165,color=[.065,.082,.10],accent=[.031,.037,.045]}={}){
 const g=geoBuilder(),bag=addLoft(g,frames,{width,height,depth,col:color}),pocket=addLoft(g,frames,{cy:-.135,width:width*.76,height:height*.42,depth:.027,zExtra:depth-.016,col:color.map(x=>x*.87)});
 addTrim(g,pocket.outerRing,accent,.0024);addTrim(g,bag.outerRing,accent,.0025);
 for(const side of [-1,1])addStrap(g,frames,strapPath(frames,side,bag,width),accent);
 return g;
}
function percentile(a,q){if(!a.length)return null;a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*q))];}
export function checkDaypack(g,frames){
 const N=g.positions.length/3,pts=[];for(let i=0;i<N;i++)pts.push({p:g.positions.slice(i*3,i*3+3),kind:g.kinds[i],contact:g.contact[i]});
 // Include each triangle centroid, same region or choose conservative vertex
 // label for short connecting strap segment. Exact source ray checks on
 // all vertices + centroids at every independent pose.
 for(let i=0;i<g.indices.length;i+=3){const ids=g.indices.slice(i,i+3),p=[0,0,0];for(const k of ids)for(let j=0;j<3;j++)p[j]+=g.positions[k*3+j]/3;pts.push({p,kind:g.kinds[ids[0]],contact:ids.every(k=>g.contact[k])});}
 let maxPen=0,penCount=0,tested=0,noHit=0,contactMiss=0,maxContactPen=0,extreme=null;const gaps=[];
 for(let phase=0;phase<frames.length;phase++){const f=frames[phase];for(const q of pts){const ray=rayFor(q.p,q.kind);const h=rayMax(q.kind==='back'?f.full:f.torso,ray.o,ray.d);if(!Number.isFinite(h)){noHit++;if(q.contact)contactMiss++;continue;}const pen=h-ray.r;tested++;if(pen>maxPen){maxPen=pen;extreme={phase,p:q.p,kind:q.kind,pen};}if(pen>.005)penCount++;if(q.contact){gaps.push(Math.max(0,-pen));maxContactPen=Math.max(maxContactPen,pen);}}}
 return {tested,noHit,contactMiss,maxPen,penCount,maxContactPen,p50ContactGap:percentile(gaps,.5),p95ContactGap:percentile(gaps,.95),p99ContactGap:percentile(gaps,.99),contacts:gaps.length,extreme,vertices:N,triangles:g.indices.length/3};
}

// Exact non-coplanar triangle surface intersection using segment-triangle
// tests in both directions. Source triangle spatial index keeps CPU bounded.
// Unlike an outermost radial ray, this cannot confuse a separate distant
// surface (head, sleeve or hanging hair) with shoulder contact.
function segmentTriangle(p,q,t,i){
 const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],ex=t[i+3],ey=t[i+4],ez=t[i+5],fx=t[i+6],fy=t[i+7],fz=t[i+8],
  px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;if(Math.abs(det)<1e-10)return false;
 const inv=1/det,tx=p[0]-t[i],ty=p[1]-t[i+1],tz=p[2]-t[i+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<-1e-7||u>1+1e-7)return false;
 const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<-1e-7||u+v>1+1e-7)return false;
 const r=(fx*qx+fy*qy+fz*qz)*inv;return r>=-1e-7&&r<=1+1e-7;
}
function triRow(a,b,c){return [...a,b[0]-a[0],b[1]-a[1],b[2]-a[2],c[0]-a[0],c[1]-a[1],c[2]-a[2],Math.min(a[0],b[0],c[0]),Math.max(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1]),Math.max(a[1],b[1],c[1]),Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2])];}
function overlap(a,b,i){return a[9]<=b[i+10]&&a[10]>=b[i+9]&&a[11]<=b[i+12]&&a[12]>=b[i+11]&&a[13]<=b[i+14]&&a[14]>=b[i+13];}
function triangleCross(a,b,i){if(!overlap(a,b,i))return false;
 const p=a.slice(0,3),q=a.slice(3,6).map((x,k)=>x+p[k]),r=a.slice(6,9).map((x,k)=>x+p[k]);
 if(segmentTriangle(p,q,b,i)||segmentTriangle(q,r,b,i)||segmentTriangle(r,p,b,i))return true;
 const u=[b[i],b[i+1],b[i+2]],v=[b[i+3]+u[0],b[i+4]+u[1],b[i+5]+u[2]],w=[b[i+6]+u[0],b[i+7]+u[1],b[i+8]+u[2]];
 return segmentTriangle(u,v,a,0)||segmentTriangle(v,w,a,0)||segmentTriangle(w,u,a,0);
}
export function checkNativeSurfaceIntersections(g,frames){
 const cell=.045,rows=[];for(let i=0;i<g.indices.length;i+=3){const ids=g.indices.slice(i,i+3),r=triRow(...ids.map(k=>g.positions.slice(k*3,k*3+3)));rows.push({r,kind:g.kinds[ids[0]],i:i/3});}
 let checks=0,intersections=0,maxPerPose=0,phasesWithCross=0,byKind={},examples=[];
 const cellKey=(x,y,z)=>x+','+y+','+z;
 function eachCell(row,i,fn){for(let x=Math.floor(row[i+9]/cell);x<=Math.floor(row[i+10]/cell);x++)for(let y=Math.floor(row[i+11]/cell);y<=Math.floor(row[i+12]/cell);y++)for(let z=Math.floor(row[i+13]/cell);z<=Math.floor(row[i+14]/cell);z++)fn(cellKey(x,y,z));}
 for(let k=0;k<frames.length;k++){const t=frames[k].full,map=new Map();for(let i=0;i<t.length;i+=15)eachCell(t,i,key=>{let a=map.get(key);if(!a)map.set(key,a=[]);a.push(i);});let crossed=0;
  for(const row of rows){const candidates=new Set();eachCell(row.r,0,key=>{for(const i of map.get(key)??[])candidates.add(i);});let hit=false;for(const i of candidates){checks++;if(triangleCross(row.r,t,i)){hit=true;break;}}if(hit){crossed++;byKind[row.kind]=(byKind[row.kind]??0)+1;if(examples.length<12)examples.push({phase:k,triangle:row.i,kind:row.kind,point:row.r.slice(0,3)});}}
  intersections+=crossed;maxPerPose=Math.max(maxPerPose,crossed);if(crossed)phasesWithCross++;
 }
 return {checks,intersections,maxPerPose,phasesWithCross,byKind,examples,triangles:g.indices.length/3,phases:frames.length};
}
export function sourceFrames(asset,clip,train,holdout){
 const mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
 mixer.setTime(.21*clip.duration);asset.scene.updateMatrixWorld(true);
 const anchor=getBone(asset.scene,'Spine2'),center=anchor.getWorldPosition(new T.Vector3()),world=new T.Matrix4().makeTranslation(center.x,center.y,center.z),local=new T.Matrix4().copy(anchor.matrixWorld).invert().multiply(world);
 const create=phases=>phases.map(phase=>poseTriangles(asset,mixer,clip,phase,local));
 const a=create(train),b=create(holdout);mixer.stopAllAction();mixer.uncacheRoot(asset.scene);
 return {localFrame:local.toArray(),training:a,heldout:b};
}

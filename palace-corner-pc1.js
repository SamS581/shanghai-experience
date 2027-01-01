/** PC1: source-supported continuous Palace north-east turret; replaces mapped edges 17–26 only. */
import * as T from 'three';
import evidence from './reference/palace-corner-pc1.json' with {type:'json'};
const UP=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z),EPS=1e-8;
export const PALACE_CORNER_PC1=evidence;
export function pc1Path(worldEN){
 const d=evidence.building,points=d.pathEN.map(([e,s])=>worldEN(e,s)),cum=d.distancesM,L=d.arcLengthM;
 const n=points.slice(1).map((b,i)=>b.clone().sub(points[i]).normalize().cross(UP));
 const nEast=points[0].clone().sub(worldEN(-79.38,-103.28)).normalize().cross(UP),nNorth=worldEN(-154.20,-104.14).sub(points.at(-1)).normalize().cross(UP);
 const miters=points.map((_,i)=>{const a=i===0?nEast:n[i-1],b=i===points.length-1?nNorth:n[i],t=a.clone().add(b).normalize(),den=t.dot(b);if(den<.55)throw Error('PC1 excessive miter');return t.multiplyScalar(1/den);});
 const at=(s,z,y)=>{s=Math.max(0,Math.min(L,s));let i=cum.findIndex((v,j)=>j>0&&v>=s-EPS)-1;if(i<0)i=cum.length-2;let t=(s-cum[i])/(cum[i+1]-cum[i]);return points[i].clone().lerp(points[i+1],t).addScaledVector(miters[i].clone().lerp(miters[i+1],t),z).addScaledVector(UP,y)};
 const split=(a,b)=>[a,...cum.filter(q=>q>a+EPS&&q<b-EPS),b];
 return {points,cum,L,at,split};
}
export function pc1Plan(L,h=28.7){
 // The three visible window bays across the mapped corner are approximate
 // normalized centers, constrained by independent operator plan + photos.
 const centers=[.185,.500,.805].map(x=>x*L),ground=centers.map(x=>({x,w:1.04,lo:.34,hi:4.20,arch:true,ground:true}));
 const row=[[6.03,8.80],[10.61,13.43],[15.20,17.98],[20.01,22.69],[24.46,27.28]];
 const upper=centers.flatMap((x,i)=>row.map(([lo,hi],r)=>({x,w:r===4?1.32:1.22,lo,hi,arch:r===4,row:r,bay:i})));
 return {centers,ground,upper,all:[...ground,...upper],h,L};
}
export function emitPalaceCornerPC1({worldEN,append,materials,h=28.7}){
 const p=pc1Path(worldEN),plan=pc1Plan(p.L,h),I=new T.Matrix4();
 const stats={triangles:0,materials:{}};
 const batches=new Map();
 function quad(mat,A,B,C,D){let q=batches.get(mat);if(!q)batches.set(mat,q={pos:[],uv:[]});for(let v of [A,B,C,A,C,D]){q.pos.push(...v.toArray());q.uv.push(v.x/1.6,v.y/1.6)}stats.triangles+=2;}
 // Watertight rectangular sweep, exactly mitered across mapped chord joins.
 function prism(mat,a,b,lo,hi,front=0,back=-.62){if(b-a<EPS||hi-lo<EPS)return;const s=p.split(a,b);for(let i=1;i<s.length;i++){
   const x=s[i-1],t=s[i],A=p.at(x,front,lo),B=p.at(t,front,lo),C=p.at(t,front,hi),D=p.at(x,front,hi),E=p.at(x,back,lo),F=p.at(t,back,lo),G=p.at(t,back,hi),H=p.at(x,back,hi);
   quad(mat,A,B,C,D);if(front!==back){quad(mat,F,E,H,G);quad(mat,D,C,G,H);quad(mat,E,F,B,A);if(i===1)quad(mat,E,A,D,H);if(i===s.length-1)quad(mat,B,F,G,C);}
  }}
 function width(o,y){if(y<o.lo||y>o.hi)return 0;const r=o.w*.5;return !o.arch||y<=o.hi-r?o.w:2*Math.sqrt(Math.max(0,r*r-(y-o.hi+r)**2));}
 function cutWall(mat,lo,hi,opens,rustic=false){let y=[lo,hi];if(rustic)for(let k=lo+.57;k<hi;k+=.57)y.push(k);for(let o of opens){y.push(o.lo,o.hi);if(o.arch)for(let i=0;i<20;i++)y.push(o.hi-o.w*.5+o.w*.5*i/20);}y=[...new Set(y.filter(y=>y>=lo-EPS&&y<=hi+EPS))].sort((a,b)=>a-b);
 for(let j=1;j<y.length;j++){let a=y[j-1],b=y[j],m=(a+b)*.5,interval=[[0,p.L]];for(let o of opens){let w=width(o,m);if(w<EPS)continue;let x=o.x-w*.5,z=o.x+w*.5;interval=interval.flatMap(([l,r])=>r<=x||l>=z?[[l,r]]:[[l,Math.min(x,r)],[Math.max(z,l),r]].filter(([u,v])=>v-u>EPS));}for(let [l,r] of interval)prism(mat,l,r,a,b-(rustic&&Math.abs((b-lo)/.57-Math.round((b-lo)/.57))<.001?.009:0),0,-.65);}
 }
 const {base,cream,red,trim,glass,sash,shadow,curtain}=materials;
 cutWall(base,.02,5.25,plan.ground,true);cutWall(cream,5.25,h,plan.upper);
 function aperture(o){const top=o.hi,low=o.lo,R=o.w*.5,spring=o.arch?top-R:top,depth=o.ground?.32:.38;
   const ys=[low,spring,...(o.arch?Array.from({length:20},(_,i)=>spring+R*(i+1)/20):[])];
   for(let j=1;j<ys.length;j++){let a=ys[j-1],b=ys[j],w=width(o,(a+b)*.5);if(w<EPS)continue;prism(shadow,o.x-w*.5,o.x+w*.5,a,b,-depth-.21,-depth-.25);prism(glass,o.x-w*.5+.025,o.x+w*.5-.025,a+.002,b-.002,-depth,-depth);if(!o.ground)prism(curtain,o.x+w*.12,o.x+w*.47,a+.02,b-.02,-depth-.12,-depth-.12);
    // Native arch voussoir trim follows the aperture, not a floating decal.
    if(o.arch&&a>=spring-EPS){prism(o.ground?base:red,o.x-w*.5-.16,o.x-w*.5,a,b,.12,-.04);prism(o.ground?base:red,o.x+w*.5,o.x+w*.5+.16,a,b,.12,-.04);}
   }
   for(let k of [-1,1]){
    const x=o.x+k*(R+.10);prism(o.ground?base:red,x-.10,x+.10,low-.04,spring,.15,-.06);
    const t=o.x+k*(R-.034);prism(sash,t-.022,t+.022,low,spring,-depth+.04,-depth-.02);
   }
   prism(sash,o.x-.025,o.x+.025,low,top-.045,-depth+.045,-depth-.01);
   for(let y of [low+.04,low+(spring-low)*.68,spring-.03])prism(sash,o.x-R+.04,o.x+R-.04,y-.026,y+.026,-depth+.04,-depth-.02);
   if(!o.ground){prism(trim,o.x-R-.20,o.x+R+.20,low-.11,low+.02,.28,-.02);
    if(!o.arch)prism(trim,o.x-R-.14,o.x+R+.14,top-.015,top+.11,.15,-.04);
    // Fourth row triangular pediment. Three actual prism moldings across each
    // window arch are source-observed; no unverified carved heraldry.
    if(o.row===3){for(let j=0;j<12;j++){let t=j/12,t2=(j+1)/12,x=o.x-R-.22+(o.w+.44)*t,x2=o.x-R-.22+(o.w+.44)*t2,y=top+.18+.47*(1-Math.abs(2*(t+t2)*.5-1));prism(red,x,x2,y-.085,y+.055,.16,-.02);}}
   }
 }
 for(let o of plan.all)aperture(o);
 // The five continuous prominent terracotta horizontal courses visibly cross
 // the curved corner. Same height/profile as V39 long facade at its boundary.
 for(let y of [5.25,9.75,14.33,18.91,23.49,28.10]){
  for(let [dy,hh,front,back] of [[-.19,.13,.325,-.125],[0,.16,.49,-.13],[.16,.12,.595,-.155]])prism(trim,0,p.L,y+dy-hh/2,y+dy+hh/2,front,back);
 }
 for(let y of [5.34,9.86,14.44,19.02,23.60])prism(red,0,p.L,y-.065,y+.025,.30,-.10);
 // Strong spaced terrace-red quoins around three source-visible bay groups.
 const bounds=[0,(plan.centers[0]+plan.centers[1])*.5,(plan.centers[1]+plan.centers[2])*.5,p.L];
 for(let x of bounds){let a=Math.max(0,x-.18),b=Math.min(p.L,x+.18);for(let [lo,hi] of [[5.38,9.55],[9.95,14.12],[14.53,18.66],[19.12,27.75]]){prism(red,a,b,lo,hi,.18,-.045);for(let y=lo+.28;y<hi;y+=.57)if(hi<19)prism(trim,Math.max(0,a-.055),Math.min(p.L,b+.055),y-.035,y+.035,.275,.04);}}
 prism(trim,0,p.L,h-.255,h-.06,.58,-.12);
 for(let [mat,v] of batches){if(!v.pos.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2));g.computeVertexNormals();append(mat,g,I);stats.materials[mat.name||mat.type]=(stats.materials[mat.name||mat.type]||0)+v.pos.length/9;}
 return {edges:[17,26],pathM:p.L,groundArches:plan.ground.length,upperOpenings:plan.upper.length,stats,joinVertices:[p.at(0,0,0).toArray(),p.at(p.L,0,0).toArray()],limits:'Primary operator plan & independent oblique photographs, 3-bay pattern dimensioned to mapped footprint only; existing roof retained.'};
}
/** Correct exact native unsupported protruding Palace shadow core vertices.
 * These five vertices belong to the existing closed centroid-shrunk (.89)
 * solid. Preserve every other backing vertex and every other material. */
export function pc1CorePlan(worldEN){
 const R=evidence.building.sourceRingEN.map(([e,s])=>worldEN(e,s)),center=R.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/R.length),A=R[27],B=R[28],u=B.clone().sub(A).normalize(),n=u.clone().cross(UP),inset=center.clone().lerp(A,.89).sub(A).dot(n);
 if(Math.abs(inset-evidence.coreCorrection.originalAdjacentInsetM)>1e-8)throw Error('PC1 original inset pin mismatch');
 const original=idx=>center.clone().lerp(R[idx],.89);
 return evidence.coreCorrection.matchedRingIndices.map((idx,j)=>{const a=original(idx),z=a.clone().sub(A).dot(n),x=a.clone().sub(A).dot(u);if(!(z>inset+.1&&x>=0&&x<5.0))throw Error('PC1 offending vertex changed');
 // Constrained linear cap-winding fit from exact native polygon triangulation;
 // no exterior material or unrelated core altered.
 const target=evidence.coreCorrection.fitTargetZM[j];
 if(!(target<inset-.001&&target>inset-.06))throw Error('PC1 source constrained inset invalid');
 const b=a.clone().addScaledVector(n,target-z);
 return {idx,old:V(Math.fround(a.x),0,Math.fround(a.z)),next:V(Math.fround(b.x),0,Math.fround(b.z)),oldZ:z,newZ:target,x};});
}
export function applyPalaceCornerPC1Core(group,{worldEN,apply=true,grade=0,h=28.7}={}){
 const p=pc1CorePlan(worldEN),meshes=group.children.filter(o=>o.isMesh&&o.material?.userData?.heritageMaterial==='shadow');if(meshes.length!==1)throw Error('PC1 expected one exact shadow material batch');const mesh=meshes[0],g=mesh.geometry,position=g.attributes.position,normal=g.attributes.normal;
 if(g.index||!position||!normal||position.itemSize!==3)throw Error('PC1 exact unindexed native core required');
 const a=position.array,changed=new Map(),counts=new Map(p.map(q=>[q.idx,0])),tol=2e-5;
 for(let i=0;i<position.count;i++){let x=a[i*3],y=a[i*3+1],z=a[i*3+2];if(Math.min(Math.abs(y-grade),Math.abs(y-(grade+h-.05)))>4e-5)continue;
  const q=p.find(q=>Math.abs(x-q.old.x)<tol&&Math.abs(z-q.old.z)<tol);if(!q)continue;changed.set(i,q);counts.set(q.idx,counts.get(q.idx)+1);}
 if([...counts.values()].some(n=>n<4||n>40))throw Error('PC1 native exact core vertex match counts '+JSON.stringify([...counts]));
 const faceIds=[...new Set([...changed.keys()].map(i=>Math.floor(i/3)))].sort((a,b)=>a-b),norms=new Map(),topIssues=[];
 for(let f of faceIds){let old=[],next=[];for(let j=0;j<3;j++){let i=f*3+j,v=V(a[i*3],a[i*3+1],a[i*3+2]),q=changed.get(i);old.push(v);next.push(q?V(q.next.x,v.y,q.next.z):v.clone());}
  let n0=old[1].clone().sub(old[0]).cross(old[2].clone().sub(old[0])),n1=next[1].clone().sub(next[0]).cross(next[2].clone().sub(next[0]));
  if(n1.length()<1e-8)topIssues.push({f,why:'degenerate',old:n0.length(),next:n1.length()});
  else if(Math.abs(n0.clone().normalize().y)>.90&&n0.dot(n1)<=0)topIssues.push({f,why:'cap orientation inverted',old:n0.y,next:n1.y});
  norms.set(f,n1.normalize());
 }
 if(topIssues.length)throw Error('PC1 physical shadow core topology needs correction '+JSON.stringify(topIssues));
 if(apply){for(let [i,q] of changed){position.setX(i,q.next.x);position.setZ(i,q.next.z);}for(let [f,n] of norms)for(let j=0;j<3;j++)normal.setXYZ(f*3+j,n.x,n.y,n.z);position.needsUpdate=true;normal.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();}
 return {applied:apply,changedVertices:changed.size,faces:faceIds,counts:[...counts],positions:p.map(q=>({idx:q.idx,old:q.old.toArray(),next:q.next.toArray(),x:q.x,oldZ:q.oldZ,newZ:q.newZ})),limits:'Exact existing shadow material batch only; five unsupported Palace core locations inset to unchanged adjacent backing plane. No physical facade or neighboring solid removed.'};
}

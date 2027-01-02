import * as T from 'three';
import {getBone,checkNativeSurfaceIntersections} from './v70-backpack-fit.mjs';
function triangleFrame(asset,mixer,clip,phase,side){
 mixer.setTime(phase*clip.duration);asset.scene.updateMatrixWorld(true);const hand=getBone(asset.scene,side+'Hand'),mid=getBone(asset.scene,side+'HandMiddle1'),anchor=hand.getWorldPosition(new T.Vector3()).lerp(mid.getWorldPosition(new T.Vector3()),.56),q=new T.Vector3(),full=[],handPoints=[];
 // Model-local vertical gravity, wrist/palm translation only. The bag hangs
 // without arbitrary spin as the original source walking hand swings.
 asset.scene.traverse(m=>{if(!m.isSkinnedMesh)return;const g=m.geometry,p=g.attributes.position,w=g.attributes.skinWeight,j=g.attributes.skinIndex,ix=g.index.array,N=p.count,pos=new Float64Array(N*3),hw=new Float64Array(N),isHand=m.skeleton.bones.map(b=>b.name.includes(side+'Hand'));
  for(let i=0;i<N;i++){q.fromBufferAttribute(p,i);m.applyBoneTransform(i,q);q.applyMatrix4(m.matrixWorld).sub(anchor);pos.set(q.toArray(),i*3);for(let k=0;k<4;k++)if(isHand[j.getComponent(i,k)])hw[i]+=w.getComponent(i,k);if(hw[i]>.60)handPoints.push(q.toArray());}
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if((hw[a]+hw[b]+hw[c])/3>.45)continue;const x=pos[a*3],y=pos[a*3+1],z=pos[a*3+2],X=pos[b*3],Y=pos[b*3+1],Z=pos[b*3+2],u=pos[c*3],v=pos[c*3+1],w0=pos[c*3+2],minX=Math.min(x,X,u),maxX=Math.max(x,X,u),minY=Math.min(y,Y,v),maxY=Math.max(y,Y,v),minZ=Math.min(z,Z,w0),maxZ=Math.max(z,Z,w0);
   if(maxX<-.20||minX>.20||maxY<-.40||minY>.05||maxZ<-.20||minZ>.20)continue;full.push(x,y,z,X-x,Y-y,Z-z,u-x,v-y,w0-z,minX,maxX,minY,maxY,minZ,maxZ);
  }
 });return {phase,full:new Float64Array(full),handPoints,anchor:anchor.toArray()};
}
function rounded(a,p=.58){return [Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**p,Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**p];}
const lerp=(a,b,t)=>a+(b-a)*t;
export function makeTote(side,offset=.070,color=[.12,.10,.077]){
 const sign=side==='Left'?1:-1,cx=sign*offset,positions=[],colors=[],indices=[],kinds=[],contactVertices=[];
 function add(p,col,k,contact=false){const n=positions.length/3;positions.push(...p);colors.push(...col);kinds.push(k);if(contact)contactVertices.push(n);return n;}
 const rings=[],N=28,depth=.076,width=.208,height=.233,top=-.095,bottom=top-height,edge=color.map(x=>x*.72),shape=[[.74,bottom],[.88,bottom+.013],[.96,bottom+.055],[1,top-.045],[.98,top-.008],[.94,top]];
 // Soft, gently folded reusable canvas body. Width along the actor's travel
 // direction, narrow depth toward the thigh. One original unbranded bag.
 for(let j=0;j<shape.length;j++){const [s,y]=shape[j],row=[];for(let i=0;i<N;i++){const a=i/N*2*Math.PI,[u,v]=rounded(a),fold=(j===0||j===shape.length-1)?0:.0023*Math.sin(5*a+j*.9),x=cx+u*(depth*.5*s+fold),z=v*(width*.5*s+fold);row.push(add([x,y,z],color.map(c=>c*(.94+.06*Math.cos(a*3+j*.6))),'body'));}rings.push(row);}
 for(let k=1;k<rings.length;k++)for(let i=0;i<N;i++){const a=rings[k-1][i],b=rings[k-1][(i+1)%N],c=rings[k][i],d=rings[k][(i+1)%N];indices.push(a,c,b,b,c,d);}
 const bottomC=add([cx,bottom-.001,0],edge,'body'),rimInner=[],inner=[];
 for(let i=0;i<N;i++){const a=i/N*2*Math.PI,[u,v]=rounded(a),x=cx+u*(depth*.5*.90-.003),z=v*(width*.5*.90-.003);rimInner.push(add([x,top-.002,z],edge,'rim'));inner.push(add([x*.98+cx*.02,top-.021,z*.98],edge.map(x=>x*.55),'rim'));}
 const inside=add([cx,top-.023,0],edge.map(x=>x*.45),'rim');
 for(let i=0;i<N;i++){const j=(i+1)%N,a=rings.at(-1)[i],b=rings.at(-1)[j],u=rimInner[i],v=rimInner[j],x=inner[i],y=inner[j];indices.push(bottomC,rings[0][j],rings[0][i],a,b,u,b,v,u,u,v,x,v,y,x,inside,x,y);}
 // Narrow fabric handles enclosing native palm contact. Two independent
 // continuous loops join actual sewn rim corners, meeting near palm.
 const steps=20,M=6,accent=color.map(c=>c*.66);
 for(const xSide of [-1,1]){
  const start=[cx+xSide*depth*.38,top+.001,-width*.30],end=[cx+xSide*depth*.38,top+.001,width*.30],rows=[];
  for(let i=0;i<=steps;i++){const t=i/steps,u=1-t,control1=[sign*.005,-.017,-.032],control2=[sign*.005,-.017,.032],center=[0,0,0];for(let k=0;k<3;k++)center[k]=u*u*u*start[k]+3*u*u*t*control1[k]+3*u*t*t*control2[k]+t*t*t*end[k];
   // Pull the top arc into native palm center for physical grip.
   center[1]+=.019*Math.sin(Math.PI*t);center[0]-=cx*.20*Math.sin(Math.PI*t);
   const row=[];for(let j=0;j<M;j++){const a=2*Math.PI*j/M,x=center[0]+.0045*Math.cos(a),y=center[1]+.0035*Math.sin(a);row.push(add([x,y,center[2]],accent,'handle',i>=7&&i<=13));}rows.push(row);}
  for(let i=1;i<rows.length;i++)for(let j=0;j<M;j++){const a=rows[i-1][j],b=rows[i-1][(j+1)%M],c=rows[i][j],d=rows[i][(j+1)%M];indices.push(a,b,c,b,d,c);}
 }
 return {positions,indices,colors,kinds,contactVertices,offset,side};
}
function grip(g,frames){let maxGap=0,minClose=Infinity,framesContact=0,results=[];
 for(const f of frames){let nearest=Infinity,close=0;for(const i of g.contactVertices){const x=g.positions[3*i],y=g.positions[3*i+1],z=g.positions[3*i+2];let best=Infinity;for(const p of f.handPoints)best=Math.min(best,Math.hypot(p[0]-x,p[1]-y,p[2]-z));nearest=Math.min(nearest,best);if(best<.009)close++;}
 maxGap=Math.max(maxGap,nearest);minClose=Math.min(minClose,close);if(close>=3)framesContact++;results.push({phase:f.phase,nearest,close});}return {frameCount:frames.length,framesContact,maxGap,minClose,results};}
export function fitTote(asset,clip,train,holdout,color){
 const mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
 const choices=[];for(const side of ['Left','Right']){const frames=train.map(t=>triangleFrame(asset,mixer,clip,t,side));
  for(const off of [.06,.08,.10]){const g=makeTote(side,off,color),contact=grip(g,frames),cross=checkNativeSurfaceIntersections(g,frames),score=cross.intersections*1000+cross.maxPerPose*200+contact.maxGap*1000-contact.framesContact;choices.push({side,off,g,contact,cross,score});}}
 choices.sort((a,b)=>a.score-b.score);const best=choices[0],test=holdout.map(t=>triangleFrame(asset,mixer,clip,t,best.side)),hc=grip(best.g,test),hx=checkNativeSurfaceIntersections(best.g,test);mixer.stopAllAction();mixer.uncacheRoot(asset.scene);
 const passed=hx.maxPerPose===0&&hc.framesContact===hc.frameCount&&hc.maxGap<.012;
 return {passed,side:best.side,offset:best.off,geometry:best.g,development:choices.map(({g,...r})=>r),holdoutContact:hc,holdoutCross:hx};
}

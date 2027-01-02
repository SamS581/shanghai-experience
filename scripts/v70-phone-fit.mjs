import * as T from 'three';
import {getBone,checkNativeSurfaceIntersections} from './v70-backpack-fit.mjs';
function frameForPhone(asset,mixer,clip){
 mixer.setTime(5.15);asset.scene.updateMatrixWorld(true);
 const hand=getBone(asset.scene,'RightHand'),wrist=hand.getWorldPosition(new T.Vector3()),middle=getBone(asset.scene,'RightHandMiddle1').getWorldPosition(new T.Vector3()),index=getBone(asset.scene,'RightHandIndex1').getWorldPosition(new T.Vector3()),head=getBone(asset.scene,'Head').getWorldPosition(new T.Vector3()),y=middle.clone().sub(wrist).normalize(),side=index.clone().sub(middle).normalize(),z=side.cross(y).normalize();
 if(z.dot(head.sub(wrist))<0)z.negate();const x=y.clone().cross(z).normalize();z.copy(x).cross(y).normalize();
 const world=new T.Matrix4().makeBasis(x,y,z);world.setPosition(wrist);return new T.Matrix4().copy(hand.matrixWorld).invert().multiply(world);
}
function nativeHandPhase(asset,mixer,clip,t,local){
 mixer.setTime(t);asset.scene.updateMatrixWorld(true);const hand=getBone(asset.scene,'RightHand'),inv=new T.Matrix4().multiplyMatrices(hand.matrixWorld,local).invert(),q=new T.Vector3(),handPoints=[],bodyPoints=[],bodyTris=[],headPoints=[];
 asset.scene.traverse(m=>{if(!m.isSkinnedMesh)return;const g=m.geometry,p=g.attributes.position,w=g.attributes.skinWeight,j=g.attributes.skinIndex,ix=g.index.array,N=p.count,pos=new Float64Array(N*3),hw=new Float64Array(N),headW=new Float64Array(N),isHand=m.skeleton.bones.map(b=>/RightHand/.test(b.name)),isHead=m.skeleton.bones.map(b=>/Head|Neck/.test(b.name));
  for(let i=0;i<N;i++){q.fromBufferAttribute(p,i);m.applyBoneTransform(i,q);q.applyMatrix4(m.matrixWorld).applyMatrix4(inv);pos.set(q.toArray(),i*3);for(let k=0;k<4;k++){const id=j.getComponent(i,k),W=w.getComponent(i,k);if(isHand[id])hw[i]+=W;if(isHead[id])headW[i]+=W;}
   if(hw[i]>.55)handPoints.push(q.toArray());else{bodyPoints.push(q.toArray());if(headW[i]>.55)headPoints.push(q.toArray());}
  }
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if((hw[a]+hw[b]+hw[c])/3>.35)continue;const x=pos[a*3],y=pos[a*3+1],z=pos[a*3+2],X=pos[b*3],Y=pos[b*3+1],Z=pos[b*3+2],u=pos[c*3],v=pos[c*3+1],w0=pos[c*3+2],minX=Math.min(x,X,u),maxX=Math.max(x,X,u),minY=Math.min(y,Y,v),maxY=Math.max(y,Y,v),minZ=Math.min(z,Z,w0),maxZ=Math.max(z,Z,w0);
   if(maxX<-.1||minX>.1||maxY<-.02||minY>.20||maxZ<-.03||minZ>.09)continue;bodyTris.push(x,y,z,X-x,Y-y,Z-z,u-x,v-y,w0-z,minX,maxX,minY,maxY,minZ,maxZ);
  }
 });return {t,handPoints,bodyPoints,headPoints,full:new Float64Array(bodyTris)};
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function sdf(p,c,h){const x=Math.abs(p[0]-c[0])-h[0],y=Math.abs(p[1]-c[1])-h[1],z=Math.abs(p[2]-c[2])-h[2];return Math.hypot(Math.max(0,x),Math.max(0,y),Math.max(0,z))+Math.min(0,Math.max(x,y,z));}
function perPose(frames,c,h=[.033,.067,.0045]){
 let handPen=0,bodyPen=0,headPen=0,totalGrip=0,nearFrames=0,minContacts=Infinity,gripMiss=0;const rs=[];
 for(const f of frames){let contacts=0,minGrip=Infinity,pen=0,pb=0,ph=0;for(const p of f.handPoints){const d=sdf(p,c,h);minGrip=Math.min(minGrip,Math.abs(d));pen=Math.max(pen,-d);if(Math.abs(d)<.005)contacts++;}
  for(const p of f.bodyPoints)pb=Math.max(pb,-sdf(p,c,h));for(const p of f.headPoints)ph=Math.max(ph,-sdf(p,c,h));
  handPen=Math.max(handPen,pen);bodyPen=Math.max(bodyPen,pb);headPen=Math.max(headPen,ph);minContacts=Math.min(minContacts,contacts);totalGrip+=contacts;if(contacts>=3)nearFrames++;else gripMiss++;rs.push({t:f.t,contacts,minGrip,handPen:pen,bodyPen:pb,headPen:ph});}
 return {handPen,bodyPen,headPen,nearFrames,minContacts,totalGrip,gripMiss,frameCount:frames.length,rs};
}
function phoneGeometry(c,size=[.066,.134,.009]){
 const positions=[],indices=[],colors=[],add=(p,col)=>{const i=positions.length/3;positions.push(...p.map((x,k)=>x+c[k]));colors.push(...col);return i;},rings=[],N=28,body=[.021,.028,.034],screen=[.008,.014,.025];
 // Rounded rectangle case with actual bevelled edges, no logo. One source
 // synthetic object, generic reference only. Screen is a dark glass plane.
 const w=size[0],h=size[1],d=size[2],r=.006;
 function ring(scale,z,col){const arr=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,C=Math.cos(a),S=Math.sin(a),x=Math.sign(C)*(w*.5-r)+r*C,y=Math.sign(S)*(h*.5-r)+r*S;arr.push(add([x*scale,y*scale,z],col));}return arr;}
 for(const [s,z,col] of [[.960,-d*.5,body],[1,-d*.28,body],[1,d*.28,body],[.948,d*.50,body]])rings.push(ring(s,z,col));
 for(let k=1;k<rings.length;k++)for(let i=0;i<N;i++){const a=rings[k-1][i],b=rings[k-1][(i+1)%N],c=rings[k][i],d=rings[k][(i+1)%N];indices.push(a,b,c,b,d,c);}
 const back=add([0,0,-d*.5],body),front=add([0,0,d*.502],screen),sr=ring(.91,d*.502,screen);
 for(let i=0;i<N;i++){indices.push(back,rings[0][(i+1)%N],rings[0][i],front,sr[i],sr[(i+1)%N]);const a=rings.at(-1)[i],b=rings.at(-1)[(i+1)%N],u=sr[i],v=sr[(i+1)%N];indices.push(a,b,u,b,v,u);}
 return {positions,indices,colors,kinds:Array(positions.length/3).fill('phone')};
}
export function fitPhone(asset,clip,train,holdout){
 const mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
 const local=frameForPhone(asset,mixer,clip),frames=train.map(t=>nativeHandPhase(asset,mixer,clip,t,local)),test=holdout.map(t=>nativeHandPhase(asset,mixer,clip,t,local));
 let best=null;for(let x=-.014;x<=.014;x+=.007)for(let y=.075;y<=.111;y+=.006)for(let z=.008;z<=.043;z+=.003){const c=[x,y,z],r=perPose(frames,c);
  if(r.bodyPen>.0035||r.headPen>.0035||r.handPen>.006)continue;
  const score=r.nearFrames*1000+r.totalGrip-25000*(r.bodyPen+r.headPen)-2000*r.handPen;
  if(!best||score>best.score)best={c,r,score};}
 mixer.stopAllAction();mixer.uncacheRoot(asset.scene);
 if(!best)return {passed:false,reason:'No physically bounded palm grip candidate'};
 const h=perPose(test,best.c),geo=phoneGeometry(best.c),cross=checkNativeSurfaceIntersections(geo,test);
 const passed=h.nearFrames/h.frameCount>=.8&&h.handPen<=.006&&h.bodyPen<=.004&&h.headPen<=.004&&cross.maxPerPose<=8;
 return {passed,center:best.c,localFrame:local.toArray(),training:best.r,heldout:h,nonHandCross:cross,geometry:geo};
}

import * as T from 'three';
import {scene,group,retail,worldEN} from './native-facade-reflection-fixture.mjs';
import {facadeFrame,sourceRay} from './street-facade-reflection-prf1.js';
const frames=Object.fromEntries(['peace','palace'].map(k=>[k,facadeFrame(group,worldEN,k)]));
const opaques=[];group.traverse(o=>{if(o.isMesh&&o.visible&&!o.material.transparent)opaques.push(o)});retail.group.traverse(o=>{if(o.isMesh&&o.visible&&!o.material.transparent)opaques.push(o)});
for(const r of ['peace','palace']){
 const f=frames[r],O=frames[r==='peace'?'palace':'peace'],tag=r==='peace'?'peaceGlassHR2':'palaceGlassV37',samples=[];
 scene.traverse(o=>{if(!o.isMesh||o.material?.userData?.heritageMaterial!==tag)return;
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,I=g.index,normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  const a=new T.Vector3(),v=new T.Vector3(),N=new T.Vector3(),vn=new T.Vector3();
  for(let i=0;i<(I?.count??p.count);i+=3){
   a.set(0,0,0);N.set(0,0,0);for(let j=0;j<3;j++){const k=I?I.getX(i+j):i+j;a.add(v.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld));N.add(vn.fromBufferAttribute(n,k).applyMatrix3(normalMatrix).normalize());}a.multiplyScalar(1/3);N.normalize();
   if(a.y<.8||a.y>11||samples.length>100)continue;
   const eye=a.clone().addScaledVector(f.N,9);eye.y=1.65;const ray=sourceRay(a,N,eye,f,O);if(!ray)continue;
   if(samples.some(s=>s.p.distanceTo(a)<2))continue;samples.push({p:a.clone(),ray,eye});
  }
 });
 const rows=[];
 for(const a of samples.slice(0,18)){
  const cast=new T.Raycaster(a.p.clone().addScaledVector(a.ray.d,.015),a.ray.d,0,90);
  const hits=cast.intersectObjects(opaques,false),v=hits[0];if(!v)continue;const q=v.point.clone().sub(O.A),dz=q.dot(O.N),x=q.dot(O.U);
  rows.push({srcHeight:a.p.y,eyeHeight:a.eye.y,dist:v.distance,oppositeDepth:dz,oppositeAlong:x,valid:Math.abs(dz)<=3.5&&x>=-.06&&x<=O.L+.06&&q.y>=-.01&&q.y<=O.H+1,sourceMaterial:v.object.material.userData?.heritageMaterial||v.object.material.name});
 }
 console.log(JSON.stringify({role:r,eligibleSamples:samples.length,actualOpaqueHits:rows.length,oppositeHits:rows.filter(x=>x.valid).length,rows}));
}

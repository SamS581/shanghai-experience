import fs from 'node:fs';import * as T from 'three';
import {makeFixture} from './palace-grazing-v1-native-fixture.mjs';
import {createMetricUV3} from '../palace-brick-v1.js';
const f=await makeFixture();
const xmin=7.5,xmax=24.0,ymin=5.0,ymax=18.85,zmin=-1.05,zmax=1.1,materials=[],meshes=[],tri=[];
const creamUv=createMetricUV3(f.targets[0].geometry,[.87,1.44]).attribute;
const p=new T.Vector3(),n=new T.Vector3(),verts=[];
for(const m of f.group.children){
 if(!m.isMesh||Array.isArray(m.material))continue;
 const role=f.targets.indexOf(m),mat=m.material,g=m.geometry,pp=g.attributes.position,nn=g.attributes.normal,uv=g.attributes.uv,uv2=g.attributes.uv2,ind=g.index,count=ind?ind.count:pp.count,positions=[],normals=[],albedoUV=[],lightUV=[];
 for(let i=0;i<count;i+=3){
  const js=[0,1,2].map(j=>ind?ind.getX(i+j):i+j),p3=js.map(j=>new T.Vector3().fromBufferAttribute(pp,j).applyMatrix4(f.inv));
  if([['x',xmin,xmax],['y',ymin,ymax],['z',zmin,zmax]].some(([k,min,max])=>Math.max(...p3.map(v=>v[k]))<min||Math.min(...p3.map(v=>v[k]))>max))continue;
  for(let k=0;k<3;k++){
   const j=js[k],q=p3[k];positions.push(...q.toArray());normals.push(...n.fromBufferAttribute(nn,j).transformDirection(f.inv).toArray());
   if(role===0)albedoUV.push(creamUv.getX(j),creamUv.getY(j));else if(role===2)albedoUV.push(uv.getX(j)*1.6/.3,uv.getY(j)*1.6/.08125);else albedoUV.push(uv?.getX(j)??0,uv?.getY(j)??0);
   if(uv2)lightUV.push(uv2.getX(j),uv2.getY(j));else lightUV.push(0,0);
  }
 }
 if(!positions.length)continue;
 meshes.push({role,label:mat.userData?.heritageMaterial??m.name,color:role===0?[1,1,1]:mat.color?.toArray()??[.3,.3,.3],transparent:!!mat.transparent,isGlass:!!mat.userData.palaceGlassV37,side:mat.side,emissive:mat.emissive?.toArray()??[0,0,0],emissiveIntensity:mat.emissiveIntensity??0,positions,normals,albedoUV,lightUV});
}
fs.writeFileSync('native-proof-geometry.json',JSON.stringify({bounds:{xmin,xmax,ymin,ymax,zmin,zmax},meshes}));
console.log('proof subset',meshes.length,'materials',meshes.reduce((s,m)=>s+m.positions.length/9,0),'triangles');f.controller.dispose();

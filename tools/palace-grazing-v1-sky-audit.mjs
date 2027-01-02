import {makeFixture} from './palace-grazing-v1-native-fixture.mjs';
import {preparePalaceGrazingV1,PALACE_UPPER_OPENINGS,palaceSkyVisibility,palaceApertureMargin} from '../palace-grazing-v1.js';
import * as T from 'three';
import fs from 'node:fs';
const f=await makeFixture();
const api=await preparePalaceGrazingV1({heritageGroup:f.group,enabled:true,glassEnabled:true});
const g=f.group.children.find(o=>o.material?.userData?.palaceGlassV37===true),opaque=f.group.children.filter(o=>o.isMesh&&!o.material.transparent),all=f.group.children;
const rows=[];
for(const [i,o] of PALACE_UPPER_OPENINGS.entries())for(const xfrac of [-.22,.22])for(const yfrac of [.55,.74,.85])for(const z of [18,22,26,30]){
 const w=new T.Vector3(o.x+xfrac*o.w,o.lo+(o.hi-o.lo)*yfrac,-.5025).applyMatrix4(f.basis),normal=f.n.clone();
 const camera=new T.Vector3(o.x+xfrac*o.w,1.65,z).applyMatrix4(f.basis),r=palaceSkyVisibility({position:w,normal,camera,...api.frames});
 if(r.weight>.03)rows.push({i,y:w.y,z,x:o.x+xfrac*o.w,w,camera,r});
}
let selected=rows.filter((_,i)=>i%Math.max(1,Math.floor(rows.length/96))===0).slice(0,100),out=[];
for(const s of selected){
 const {w,camera,r}=s,d=w.clone().sub(camera).normalize(),incoming=new T.Raycaster(camera,d,0,camera.distanceTo(w)+.2).intersectObjects(all,true)[0];
 // Material shader only runs visible glass fragments.
 const incomingGlass=incoming?.object===g;
 if(!incomingGlass){out.push({i:s.i,x:s.x,y:s.y,weight:r.weight,incomingGlass,why:incoming?.object.material.userData.heritageMaterial??incoming?.object.material.color?.getHexString()});continue;}
 const ro=w.clone().addScaledVector(r.ray,.005),ray=new T.Raycaster(ro,r.ray,0,180),hit=ray.intersectObjects(opaque,true).find(h=>h.object.material.visible!==false);
 out.push({i:s.i,x:s.x,y:s.y,weight:r.weight,incomingGlass,clear:!hit,distance:hit?.distance,hit:hit?.object.material.userData.heritageMaterial??hit?.object.material.color?.getHexString(),oppositeHeight:r.oppositeHeight});
}
fs.writeFileSync('sky-native-rays-v2.json',JSON.stringify(out,null,2));
console.log('positive candidate',rows.length,'sample',out.length,'visible',out.filter(r=>r.incomingGlass).length,'clear',out.filter(r=>r.clear).length,'blocked',out.filter(r=>r.incomingGlass&&!r.clear));
f.controller.dispose();

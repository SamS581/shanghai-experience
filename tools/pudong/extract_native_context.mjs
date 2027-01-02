/** Extract prior source-native geometry; strip charts/masks and re-materialize in Blender. */
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root=process.argv[2],out=process.argv[3];
const imp=p=>import('file://'+path.join(root,p));
const source=path.join(root,'private-assets/pudong-architectural-heroes-meshopt.glb');
const lock=JSON.parse(fs.readFileSync(new URL('./pudong-context-source-lock.json',import.meta.url)));
for(const [name,sha] of Object.entries(lock)){if(createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex')!==sha)throw Error('Prior native source pin changed: '+name);}
const {nativeMapFixture}=await imp('native-convention-fixture-c1.mjs');
const {bundFrame}=await imp('bund-frame.js');
const {scene,model,map}=await nativeMapFixture(source);
const {createContextArchitecture}=await imp('pudong-context-architecture.js');
const {addVentTowerV4}=await imp('.slice-components-waterfront-v4/pudong-vent-tower-v4.js');
const {addSuperBrandMallV5}=await imp('.slice-components-waterfront-v7/pudong-superbrand-mall-v5.js');
const {addAdjacentPodiumV6}=await imp('.slice-components-waterfront-v6/pudong-adjacent-podium-v6.js');
const {addRiverWingV8}=await imp('.slice-components-waterfront-v81/pudong-riverwing-hotel-v8.js');
const selected=[{ids:['40778072','803292747'],group:map.group,role:'Convention Centre / Museum of Art Pudong'}],errors=[];
map.setC1({geometry:true,glazing:false,stone:false});
function add(role,ids,fn){try{let q=fn();selected.push({role,ids,group:q.group,metrics:q.metrics??q.stats});}catch(e){errors.push({role,error:String(e)});}}
add('Wanxiang / Foxconn / Bank Shanghai',['165166856','165985305','520990197'],()=>createContextArchitecture(scene,model));
const old=T.TextureLoader.prototype.loadAsync;T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
try{
 model.traverse(o=>{if(o.isMesh&&o.material?.name==='Dusk bays 165166855')o.visible=false;});
 try{const q=await addVentTowerV4(scene,model);selected.push({role:'river vent tower',ids:['165166855'],group:q.group,metrics:q.metrics});}catch(e){errors.push({role:'vent',error:String(e)});}
 try{const q=await addSuperBrandMallV5(scene,model,{darkMedia:true});selected.push({role:'Super Brand Mall',ids:['40779113'],group:q.group,metrics:q.metrics});}catch(e){errors.push({role:'mall',error:String(e)});}
 add('adjacent river podium',['165166871'],()=>addAdjacentPodiumV6(scene,model));
 try{const q=await addRiverWingV8(scene,model,{coherent:true});selected.push({role:'Shangri-La River Wing',ids:['281580982'],group:q.group,metrics:q.metrics});}catch(e){errors.push({role:'River Wing',error:String(e)});}
}finally{T.TextureLoader.prototype.loadAsync=old;}
const final=new T.Scene(),metric=new T.Group();metric.rotation.y=Math.PI;metric.position.set(bundFrame.frame.anchorEN[0],0,bundFrame.frame.anchorEN[1]-320);final.add(metric);
const mats=new Map(),reports=[];
scene.updateMatrixWorld(true);
for(const s of selected){
 const grp=new T.Group();grp.name='metric native '+s.ids.join('+')+' | '+s.role;metric.add(grp);const originalBounds=new T.Box3().setFromObject(s.group);
 let tris=0,omitted=0;
 s.group.traverse(o=>{
  if(!o.isMesh||!o.visible)return;
  // Source sign/advertising charts are private photo masks. Keep architecture,
  // omit only image-bearing sign plane. No signage is fabricated.
  let a=Array.isArray(o.material)?o.material:[o.material];
  if(a.some(m=>/sign|logo|letter|media screen|display artwork/i.test(m.name)&&(m.map||m.alphaMap||m.emissiveMap))){omitted++;return;}
  const mm=a.map(m=>{if(!mats.has(m.name)){const c=new T.MeshStandardMaterial({name:m.name,color:m.color??new T.Color(.2,.2,.2),metalness:Math.max(0,Math.min(.7,m.metalness??0)),roughness:Math.max(.15,m.roughness??.5),side:T.DoubleSide});mats.set(m.name,c);}return mats.get(m.name);});
  const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);const n=new T.Mesh(geo,mm.length>1?mm:mm[0]);n.name=s.ids.join('+')+' | '+(o.name||a[0].name);grp.add(n);tris+=(geo.index?.count??geo.attributes.position.count)/3;
 });
 // Normalize prior local source bank grade. Some prior near roots explicitly
 // used -1.367m and other objects were already at 0. Rigid shift only if negative.
 const priorBottom=originalBounds.min.y,shift=Math.max(0,-priorBottom);
 if(shift<3)grp.position.y=shift;
 reports.push({role:s.role,ids:s.ids,originalBoundsWorld:[originalBounds.min.toArray(),originalBounds.max.toArray()],appliedGradeShiftM:shift<3?shift:0,triangles:tris,omittedPhotoDependentSignMeshes:omitted});
}
final.updateMatrixWorld(true);
globalThis.FileReader=class {readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.();});}readAsDataURL(blob){blob.arrayBuffer().then(v=>{this.result='data:'+blob.type+';base64,'+Buffer.from(v).toString('base64');this.onloadend?.();});}};
const res=await new GLTFExporter().parseAsync(final,{binary:true,onlyVisible:true});
fs.writeFileSync(path.join(out,'native-context-geometry.glb'),Buffer.from(res));
const report={sourceGLBSha256:createHash('sha256').update(fs.readFileSync(source)).digest('hex'),selected:reports,errors,materialNames:[...mats.keys()],sourceTextureBytesExported:false};
fs.writeFileSync(path.join(out,'native-context-geometry.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));

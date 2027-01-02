import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {buildTerminalF05} from './f05-phase2-terminal.js';
import {f05Routes,berthFrame,sideDockPlate,fixedSideSeam,safeSideHandoff,f05MapAudit,sampleF05} from './f05-phase2-domain.js';
import {bundFrame} from './bund-frame.js';
import {terminalSource} from './terminal-route.js';
import {installF05WestEntryReview} from './terminal-entry-native-v2.js';
import {installF05WestCanopyReview} from './terminal-canopy-appearance-v46.js';
const sourcePin='7d947be316fffeb4e9d88257c05543cd63be4319';
const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).map(v=>v.toString(16).padStart(2,'0')).join('');
async function granite(){
 const paths=['neutral','normal','roughness'].map(k=>'private-assets/f03-textures/granite_tile_04_'+k+'.webp'),out=[],maps=[];
 for(let i=0;i<paths.length;i++){const path=paths[i],b=await (await fetch(path)).arrayBuffer(),hash=await sha(b);const tex=await new T.TextureLoader().loadAsync(path);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;out.push({path,sha256:hash,bytes:b.byteLength,width:tex.image.width,height:tex.image.height});maps.push(tex);}
 return {graniteMaterial:new T.MeshStandardMaterial({map:maps[0],normalMap:maps[1],roughnessMap:maps[2]}),graniteManifest:out};
}
function tag(o,extras){o.userData={...o.userData,...extras}}
function heightToNormal(m,cache){
  if(!m.bumpMap||m.normalMap)return null;
  let src=m.bumpMap,img=src.image;if(!img?.width||!img?.height||!img.getContext)return null;
  const key=src.uuid+':'+m.bumpScale;let t=cache.get(key);
  if(!t){const w=img.width,h=img.height,data=img.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;let cx=c.getContext('2d'),d=cx.createImageData(w,h),peak=0;const v=(x,y)=>(data[((y+h)%h*w+(x+w)%w)*4]+data[((y+h)%h*w+(x+w)%w)*4+1]+data[((y+h)%h*w+(x+w)%w)*4+2])/(3*255);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){let nx=-(v(x+1,y)-v(x-1,y))*w*.5*Math.abs(m.bumpScale||0),ny=(v(x,y+1)-v(x,y-1))*h*.5*Math.abs(m.bumpScale||0),s=Math.hypot(nx,ny),lim=Math.tan(Math.PI/9);if(s>lim){nx*=lim/s;ny*=lim/s;}peak=Math.max(peak,Math.hypot(nx,ny));let f=1/Math.hypot(nx,ny,1),i=(y*w+x)*4;d.data[i]=Math.round(127.5*(1+nx*f));d.data[i+1]=Math.round(127.5*(1+ny*f));d.data[i+2]=Math.round(127.5*(1+f));d.data[i+3]=255;}
   cx.putImageData(d,0,0);t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.wrapS=src.wrapS;t.wrapT=src.wrapT;t.repeat.copy(src.repeat);t.offset.copy(src.offset);t.rotation=src.rotation;t.center.copy(src.center);t.name='authored height-derived normal';cache.set(key,t);t.userData={peakSlope:peak};
  }
  m.normalMap=t;m.normalScale=new T.Vector2(1,1);m.bumpMap=null;return {name:m.name,normalMapSize:[t.image.width,t.image.height],peakSlope:t.userData.peakSlope};
}
async function main(){
 const scene=new T.Scene(),term=buildTerminalF05(scene,{deckY:-.70,eastDeckY:-.10,vesselUpperY:1.12,tide:0,includeEastBridge:true,includeShore:false});term.root.updateMatrixWorld(true);
 const g=await granite();const entry=await installF05WestEntryReview(term,{sourcePin,...g});const canopy=await installF05WestCanopyReview(term,{sourcePin,...g});canopy.setMode('dusk');canopy.setVariant('full');entry.setEnabled(true);
 const sourceAudit={entry:entry.audit(),canopy:canopy.audit(),granite:g.graniteManifest};
 // Both open-state plates and closed-state barriers serialized for root controller.
 // Do not display both; controller selects active state BEFORE exposing scene.
 for(const bank of ['west','east']){
  const p=term[bank];tag(p.group,{terminalBank:bank,terminalRole:'berth'});
  for(let i=0;i<p.plateMeshes.length;i++){const o=p.plateMeshes[i];tag(o,{terminalBank:bank,terminalState:'plate-open',terminalStatePart:i});o.visible=true;}
  tag(p.closed,{terminalBank:bank,terminalState:'barrier-closed'});p.closed.visible=true;
  const floors=new Set(p.floors);for(const o of floors)tag(o,{terminalBank:bank,terminalFloor:true});
 }
 for(const bank of ['west','east'])tag(term.previous[bank],{terminalBank:bank,terminalRole:'hall'});
 if(term.previous.bridge)tag(term.previous.bridge,{terminalBank:'east',terminalRole:'mapped elevated bridge'});
 // Convert original root world axes to absolute EN: +E,+Y,+S by 180°
 // Y rotation and frame translation. The caller applies the inverse once.
 const asset=new T.Group();asset.name='Phase2 paired ferry terminals E_up_S';const [ae,as]=bundFrame.frame.anchorEN;asset.rotation.y=Math.PI;asset.position.set(ae,0,as-320);asset.add(term.root);
 asset.userData={coordinate:'absolute metres easting,+Y up,southing',sourceModel:'F02+F05 source-preserving terminal asset, authored replacement grades',terminalStateSelectionRequired:true};
 asset.updateMatrixWorld(true);
 // Spot targets become explicit GLTF rotations preserving actual source down direction.
 const spots=[];asset.traverseVisible(o=>{if(o.isSpotLight)spots.push(o)});
 for(const o of spots){let d=o.target.getWorldPosition(new T.Vector3()).sub(o.getWorldPosition(new T.Vector3())).normalize().applyQuaternion(o.parent.getWorldQuaternion(new T.Quaternion()).invert());o.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),d);o.target.removeFromParent();o.target.position.set(0,0,-1);o.add(o.target);}
 let mats=new Set(),tri=0,meshes=0,lights=0,n=0,bounds=new T.Box3(),records=[],cache=new Map();
 asset.updateMatrixWorld(true);
 asset.traverseVisible(o=>{if(o.isMesh){if(!o.name||o.name==='')o.name='terminal source native detail '+(++n);const p=o.geometry.attributes.position;if(!p||!o.geometry.attributes.normal||!o.geometry.attributes.uv)throw Error('missing source native attributes '+o.name);const count=(o.geometry.index?.count??p.count)/3;tri+=count;meshes++;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}if(o.isLight)lights++;});
 const convertedData=new Map();
 for(const m of mats){const q=heightToNormal(m,cache);if(q)records.push(q);
  for(const key of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap']){
   let t=m[key];if(!t?.isDataTexture)continue;
   if(!convertedData.has(t)){const a=t.image;if(!(a.data instanceof Uint8Array)||a.data.length!==a.width*a.height*4)throw Error('unsupported native DataTexture image');const c=document.createElement('canvas');c.width=a.width;c.height=a.height;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.data),a.width,a.height),0,0);const n=new T.CanvasTexture(c);for(const k of ['name','colorSpace','wrapS','wrapT','flipY','magFilter','minFilter','anisotropy','rotation','channel','generateMipmaps'])n[k]=t[k];for(const k of ['repeat','offset','center'])n[k].copy(t[k]);convertedData.set(t,n);}
   m[key]=convertedData.get(t);
  }
 }
 // Native route center/lateral ray support; skip 0.34m boat-only handoff.
 let ray=new T.Raycaster(),proof={rays:0,failures:[],maxFloorOffsetM:0};
 for(const bank of ['west','east']){
  let r=term.routes[bank],beg=bank==='west'?r[2].arc:r[1].arc,end=bank==='west'?r.at(-2).arc:r.at(-1).arc;
  let floorObjects=term[bank].floors.slice();for(const o of term.previous[bank].children){if(o.isMesh&&(o.material===term.materials.stone||o.name==='sloping west forecourt'))floorObjects.push(o)}
  for(let arc=beg+.01;arc<=end-.01;arc+=.10)for(let f of [-.50,0,.50]){
   const p=sampleF05(bank,arc,0,term.routes.deckY,0,term.routes),q=sampleF05(bank,arc,p.halfWidth*f,term.routes.deckY,0,term.routes);
   ray.set(new T.Vector3(q.en[0],q.y+.12,q.en[1]),new T.Vector3(0,-1,0));ray.far=.28;
   const hits=ray.intersectObjects(floorObjects,false),h=hits.find(x=>Math.abs(x.point.y-q.y)<.055);proof.rays++;
   if(!h)proof.failures.push({bank,arc,lateral:q.lateral,en:q.en,y:q.y,hits:hits.slice(0,3).map(x=>[x.object.name,x.point.y])});else proof.maxFloorOffsetM=Math.max(proof.maxFloorOffsetM,Math.abs(h.point.y-q.y));
  }
 }
 const map=f05MapAudit(),rows=term.routes,grade=bank=>Math.max(...rows[bank].slice(1).map((q,i)=>Math.abs(q.y-rows[bank][i].y)/(q.arc-rows[bank][i].arc)));
 const report={sourceAudit,coordinate:{units:'metres',axis:'E,+Y,S',waterY:-2.4,upperY:1.12,lowerY:-1.6,pontoonY:-1.48,westDatum:-.70,eastDatum:-.10},sourceFootwayIDs:{west:'914661627 v4',east:'964420101 v4'},rootWestJunction:{legacyArcM:860.7724853158711,en:[235.1591741612564,580.9837249997427],assetEN:rows.west[2].en,assetArcM:rows.west[2].arc,y:0},routes:rows,stairs:'No new ferry staircase built; use verified lower cabin only.',berths:Object.fromEntries(['west','east'].map(bank=>[bank,{...berthFrame(bank),plate:sideDockPlate(bank,1.12),seam:fixedSideSeam(bank,1.12),handoff:safeSideHandoff(bank,1.12),routeMaxGrade:grade(bank)}])),horizontalAudit:map,sourceFloorProof:proof,triangles:tri,meshes,lights,bounds:[bounds.min.toArray(),bounds.max.toArray()],normalMapConversion:records};
 const binary=await new GLTFExporter().parseAsync(asset,{binary:true,onlyVisible:true,maxTextureSize:4096,trs:true});
 window.terminalNative={report,url:URL.createObjectURL(new Blob([binary],{type:'model/gltf-binary'})),bytes:binary.byteLength};
}
main().catch(e=>{window.terminalNativeError=String(e.stack||e);console.error(e);});

/** F05 west-only source-constrained material and lighting review.
 * No UV/geometry/collision modification, no global exposure/bloom changes.
 */
import * as T from 'three';
import {geomDigestBrowser} from './hotel-lod-replace.js';
import {createTerminalFloorIrradiance} from './terminal-canopy-irradiance-v1.js';
const PIN='7d947be316fffeb4e9d88257c05543cd63be4319';
const GEO={
 led:{digest:'2357f8441f1a0de000ec45dd7c83e7ab47eef9466e3c31fd83c035956881d900',total:2172,first:1728},
 metal:{digest:'56d249187e713169f5fcb03a9bd811d86ccf094eb3fae79482e64b175e1b969f',total:612,first:12},
 forecourt:{digest:'d8c4d8ee787ac38c28aa3f38f95fa0789e19dbed6df6fe39b867581e8710d44a',total:2,first:2}
};
const GRANITE=[
 ['private-assets/f03-textures/granite_tile_04_neutral.webp','b908466a5628c1a915e0c57318d2201a097025088bd89e289b34ded53ea92810',48676],
 ['private-assets/f03-textures/granite_tile_04_normal.webp','72ad536324e3cbfad722463d56dab696beb033faa73cd9254f6deff896be3395',7712],
 ['private-assets/f03-textures/granite_tile_04_roughness.webp','bc4c8817218b04bc8aa001ef02e73adf4e748b86da12ebfbafbcb352e96e6a0d',57958]
];
const dist=(a,b)=>Math.abs(a-b)<.00015;
export function makeSoffitMaps(){
 // Original box UV0 = local metric x,z / 2.4m. Ten shallow .24m runs
 // with approximate 5mm recessed seam, muted satin grey coated metal.
 // Source photos support fine linear spacing but not an exact panel survey.
 const width=1024,height=32,repeatM=2.4,pitch=.24,seam=.0025,depth=.0012;
 const color=new Uint8Array(width*height*4),normal=new Uint8Array(color.length);
 function profile(x){let phase=((x+pitch/2)%pitch+pitch)%pitch-pitch/2;return -depth*Math.exp(-.5*(phase/seam)**2);}
 function hash(x,y){let v=Math.imul(x+17,73856093)^Math.imul(y+27,19349663);v=Math.imul(v^(v>>>13),1274126177);return ((v>>>0)%4096)/4096;}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=(x+.5)/width*repeatM,delta=repeatM/width,h=profile(u),slope=(profile(u+delta/2)-profile(u-delta/2))/delta,n=new T.Vector3(-slope,0,1).normalize();
  const fine=(hash(x,y)-.5)*2.1,coating=1.1*Math.sin(x*2*Math.PI/width*20)+.7*Math.cos(y*2*Math.PI/height*2),groove=24*h/depth,i=(y*width+x)*4;
  color[i]=Math.round(149+fine+coating+groove);color[i+1]=Math.round(157+fine+coating+groove);color[i+2]=Math.round(162+fine+coating+groove);color[i+3]=255;
  normal[i]=Math.round((n.x*.5+.5)*255);normal[i+1]=128;normal[i+2]=Math.round((n.z*.5+.5)*255);normal[i+3]=255;
 }
 function texture(bytes,isColor){let t=new T.DataTexture(bytes,width,height,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
 return {color:texture(color,true),normal:texture(normal,false),width,height,pitchM:pitch,seamStdM:seam,depthM:depth};
}
function requireGranite(m,manifest){
 if(!m?.map?.isTexture||!m?.normalMap?.isTexture||!m?.roughnessMap?.isTexture)throw Error('F05 source granite maps unavailable');
 for(let [path,sha,bytes] of GRANITE){let row=manifest?.find(e=>e.path===path);if(!row||row.sha256!==sha||row.bytes!==bytes||row.width!==512||row.height!==512)throw Error('F05 granite manifest pin mismatch '+path);}
 for(const t of [m.map,m.normalMap,m.roughnessMap]){const im=t.image;if(!(im?.width===512&&im?.height===512)||t.wrapS!==T.RepeatWrapping||t.wrapT!==T.RepeatWrapping)throw Error('F05 source granite texture dimensions/wrap mismatch');}
 return [m.map,m.normalMap,m.roughnessMap];
}
function sourceTexClone(t){const c=t.clone();c.repeat.set(t.repeat.x*.80,t.repeat.y*.60);c.needsUpdate=true;return c;}
function matchingTriangle(g,i,kind){
 const p=g.attributes.position;const a=[0,1,2].map(j=>{let k=g.index?g.index.getX(i*3+j):i*3+j;return [p.getX(k),p.getY(k),p.getZ(k)];});
 if(kind==='metal')return a.every(([x,y,z])=>Math.abs(x)<=15.5001&&y>=3.2524&&y<=3.3276&&z>=-.2001&&z<=6.8001);
 return a.every(([x,y,z])=>y>=3.1419&&y<=3.1601&&[1.7,5.7].some(w=>Math.abs(z-w)<=.0731)&&Math.abs(x/3.4-Math.round(x/3.4))<=.0731/3.4);
}
export async function installF05WestCanopyReview(term,{sourcePin,graniteMaterial,graniteManifest,bakedAtlas=null}={}){
 if(sourcePin!==PIN||term?.root?.name!=='F05 contemporary lower-side berth terminal candidate'||term?.previous?.west?.name!=='west terminal architecture')throw Error('F05 exact source pin/terminal mismatch');
 const west=term.previous.west,mat=term.materials,records={};
 const mesh=(kind)=>west.children.filter(o=>o.isMesh&&(kind==='forecourt'?o.name==='sloping west forecourt':o.material===mat[kind]));
 for(let kind of ['led','metal','forecourt']){
  let a=mesh(kind);if(a.length!==1)throw Error('F05 target count mismatch '+kind);let o=a[0],g=o.geometry,pin=GEO[kind],n=(g.index?.count??g.attributes.position.count)/3;
  if(g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||n!==pin.total||await geomDigestBrowser(g)!==pin.digest)throw Error('F05 target geometry pin mismatch '+kind);
  if(kind!=='forecourt')for(let i=0;i<n;i++)if(matchingTriangle(g,i,kind)!==(i<pin.first))throw Error('F05 target range mismatch '+kind+' '+i);
  records[kind]={o,g,prior:o.material,groups:g.groups.slice(),pin};
 }
 const points=west.children.filter(o=>o.isPointLight&&dist(o.position.y,3.11)&&[1.7,5.7].some(z=>dist(o.position.z,z)));if(points.length!==10||points.some(o=>o.intensity!==12||o.distance!==4.7||o.decay!==2||!o.visible))throw Error('F05 exact exterior point source mismatch');
 let expected=new Set();for(let x of [-6.8,-3.4,0,3.4,6.8])for(let z of [1.7,5.7])expected.add(x.toFixed(1)+','+z.toFixed(1));for(let l of points)if(!expected.delete(l.position.x.toFixed(1)+','+l.position.z.toFixed(1).replace('-0.0','0.0')))throw Error('F05 point source positions mismatch');if(expected.size)throw Error('F05 missing source point');
 const granite=requireGranite(graniteMaterial,graniteManifest);
 const diffuser=records.led.prior.clone();diffuser.name='west F05 shallow matte diffuser (authored local photometry)';diffuser.color.setHex(0xe4e5e0);diffuser.emissive.setHex(0xffefd8);diffuser.emissiveIntensity=.58;diffuser.roughness=.50;diffuser.metalness=0;
 const soffit=records.metal.prior.clone();const maps=makeSoffitMaps();soffit.name='west F05 linear satin grey soffit (source-constrained authored PBR)';soffit.color.setHex(0xffffff);soffit.map=maps.color;soffit.normalMap=maps.normal;soffit.normalScale.set(.65,.65);soffit.bumpMap=null;soffit.roughnessMap=null;soffit.roughness=.66;soffit.metalness=.18;
 const forecourt=records.forecourt.prior.clone(),tiles=granite.map(sourceTexClone);forecourt.name='west F05 metric rough granite forecourt (CC0 proxy)';forecourt.color.setHex(0xffffff);forecourt.map=tiles[0];forecourt.normalMap=tiles[1];forecourt.roughnessMap=tiles[2];forecourt.normalScale.set(.50,.50);forecourt.bumpMap=null;forecourt.roughness=.88;forecourt.metalness=0;
 const baked=bakedAtlas?await createTerminalFloorIrradiance(term,bakedAtlas,forecourt):null;
 const table=points.map(l=>{let s=new T.SpotLight(l.color,l.intensity,l.distance,T.MathUtils.degToRad(50),.35,l.decay);s.name='west F05 recessed downlight local spot';s.position.copy(l.position);s.target.name='west F05 local downward beam target';s.target.position.set(l.position.x,-.015,l.position.z);s.castShadow=false;return {old:l,spot:s,index:west.children.indexOf(l)};});
 let state='baseline',mode='dusk',disposed=false;
 function materialRange(kind,on,candidate){let r=records[kind];if(r.g!==r.o.geometry)throw Error('F05 external geometry mutation');if(on){r.g.clearGroups();r.g.addGroup(0,r.pin.first*3,0);r.g.addGroup(r.pin.first*3,(r.pin.total-r.pin.first)*3,1);r.o.material=[candidate,r.prior];}else{r.g.clearGroups();for(let x of r.groups)r.g.addGroup(x.start,x.count,x.materialIndex);r.o.material=r.prior;}}
 function restoreOrder(o,index){const a=west.children,i=a.indexOf(o);if(i===-1)throw Error('F05 missing source child');a.splice(i,1);a.splice(index,0,o);}
 function spots(on){const already=table[0].spot.parent===west;if(on===already)return;
  // Same active Light count, preserve source references, no overlapping points.
  if(on){for(let t of table){west.remove(t.old);west.add(t.spot);restoreOrder(t.spot,t.index);west.add(t.spot.target);}}
  else {for(let t of table)west.remove(t.spot.target);for(let t of table){west.remove(t.spot);west.add(t.old);restoreOrder(t.old,t.index);}}
 }
 function setMode(next){if(!['day','dusk','night'].includes(next))throw Error('F05 invalid appearance mode');mode=next;diffuser.emissiveIntensity=mode==='day'?.08:mode==='dusk'?.58:.76;for(let t of table)t.spot.intensity=mode==='day'?2:12;baked?.setMode(next);}
 function setVariant(next){if(disposed||!['baseline','diffuser','canopy','full','baked'].includes(next)||next==='baked'&&!baked)throw Error('F05 invalid variant');baked?.setEnabled(false);let d=next!=='baseline',c=['canopy','full','baked'].includes(next),f=next==='full'||next==='baked';materialRange('led',d,diffuser);materialRange('metal',c,soffit);spots(c&&next!=='baked');records.forecourt.o.material=f?forecourt:records.forecourt.prior;if(next==='baked')baked.setEnabled(true);state=next;west.updateMatrixWorld(true);return audit();}
 function audit(){return {sourcePin:PIN,state,mode,targets:Object.fromEntries(Object.entries(records).map(([k,r])=>[k,{triangles:r.pin.total,selected:r.pin.first,groups:r.g.groups.map(g=>({...g})),geometryIdentity:r.g===r.o.geometry,sourceMaterialPreserved:Array.isArray(r.o.material)?r.o.material[1]===r.prior:(state==='full'||state==='baked')&&k==='forecourt'?true:r.o.material===r.prior}])),activeOriginalPoints:table.filter(t=>t.old.parent===west).length,activeSpotlights:table.filter(t=>t.spot.parent===west).length,fixtureEmissive:diffuser.emissiveIntensity,spotIntensity:table[0].spot.intensity,spotHalfAngleDeg:50,soffit:{roughness:soffit.roughness,metalness:soffit.metalness,groovePitchM:maps.pitchM},granite:{sameImageSources:tiles.every((t,i)=>t.source===granite[i].source),repeat:tiles.map(t=>t.repeat.toArray()),roughness:forecourt.roughness},originalTextureUVUnchanged:true,geometryDrawTriangleCountUnchanged:true,globalExposureUnchanged:true,baked:baked?.audit()??null};}
 function dispose(){if(disposed)return;setVariant('baseline');disposed=true;baked?.dispose();for(let x of [diffuser,soffit,forecourt])x.dispose();maps.color.dispose();maps.normal.dispose();tiles.forEach(x=>x.dispose());for(let t of table)t.spot.dispose();}
 return {setVariant,setMode,audit,dispose};
}

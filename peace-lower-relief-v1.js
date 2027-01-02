/** PLR1: source-registered native carved Peace Hotel frieze, optional only.
 * Geometry informed by Supanut Arunoprayote, Peace Hotel - Sassoon House
 * 20251127.jpg (CC BY 4.0); no photographic ornament pixels in geometry.
 * Existing granite PBR, exact adjacent source and navigation are preserved. */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {peaceRetailV86Plan} from './peace-retail-v86.js';
const NAME='PLR1 Peace Hotel source carved Deco frieze';
const BASE_PINS=[
 {color:'b7afa0',key:'hn1-wash-peace-0.72',count:4140,start:456,end:900,hash:'272f7323'},
 {color:'d9cfbe',key:'hn1-wash-peace-1.00',count:30888,start:5148,end:7368,hash:'76791ad1'}
];
// V76 survey removes an unrelated Palace portal stone from the shared
// PeaceBase material batch. The actual Peace decoration begins 12 triangles
// earlier; its identical local position fingerprint must still match.
const V76_PINS=[{color:'b7afa0',key:'hn1-wash-peace-0.72',count:4104,start:444,end:888,hash:'272f7323'},BASE_PINS[1]];
function pinVariant(group){return group.userData?.nanjingHotelAudit?.targetFaces?.some(f=>f.kind==='palace'&&f.engineeringSurveyV76===true)?'survey-v76':'legacy-palace';}
const pxToM=px=>64.35444453293435+(px-2740)/108.4;
const left=[575,725,877,1028,1179,1330,1482,1632,1783,1934,2085,2236];
const right=[3288,3438,3589,3738,3890,4040,4192,4343,4493,4643,4794,4943];
const portalPairs=[2455,3068];
export const peaceLowerReliefV1Calibration=Object.freeze({
 sourcePhoto:'Peace Hotel - Sassoon House 20251127.jpg',author:'Supanut Arunoprayote',license:'CC-BY-4.0',
 sourcePage:'https://commons.wikimedia.org/wiki/File:Peace_Hotel_-_Sassoon_House_20251127.jpg',
 pixelsPerM:108.4,centerPortalPx:2740,centerPortalM:64.35444453293435,
 diskPixels:[...left,...portalPairs,...right],sourcePeriodM:151/108.4,sourcePhotoDiskDiameterM:50/108.4,
 nativeFitDiskDiameterM:.38,centerHeightM:7.84,frontDepthM:.535,
 uncertainty:'Frontal TS-E source and three existing approximate portal centers support horizontal scale. Existing source cornice envelope limits relief height, not an independent survey; depth and edge bevel are authored.'
});
function hashPartition(p,F,r){let h=2166136261,v=new T.Vector3;for(let i=r.start*3;i<r.end*3;i++){const a=F.local(v.fromBufferAttribute(p,i));if(a[0]<43.543||a[0]>86.357||a[1]<7.693||a[1]>7.967||a[2]<.353||a[2]>.562)throw Error('PLR1 source partition envelope changed');for(const x of a){let n=Math.round(x*1000);for(let b=0;b<4;b++)h=Math.imul(h^((n>>>(8*b))&255),16777619)>>>0;}}return h.toString(16).padStart(8,'0');}
function indexView(g,r){let v=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))v.setAttribute(k,a);let a=new Uint16Array(g.attributes.position.count-3*(r.end-r.start));for(let i=0;i<a.length;i++)a[i]=i<3*r.start?i:i+3*(r.end-r.start);v.setIndex(new T.BufferAttribute(a,1));v.boundingBox=g.boundingBox?.clone()??null;v.boundingSphere=g.boundingSphere?.clone()??null;if(!v.boundingBox)v.computeBoundingBox();if(!v.boundingSphere)v.computeBoundingSphere();return v;}
function disposeView(g){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);g.dispose();}
function matched(group,F){return (pinVariant(group)==='survey-v76'?V76_PINS:BASE_PINS).map(r=>{const found=group.children.filter(o=>o.isMesh&&o.material?.userData?.hn1Material===true&&o.material.color?.getHexString()===r.color&&o.material.customProgramCacheKey?.()===r.key&&o.geometry?.attributes.position?.count===r.count);if(found.length!==1)throw Error('PLR1 native material pin missing '+r.color);const mesh=found[0],source=mesh.geometry;if(source.index||source.groups.length||source.drawRange.start!==0||source.drawRange.count!==Infinity||Object.keys(source.morphAttributes).length||mesh.position.lengthSq()>1e-10||mesh.quaternion.angleTo(new T.Quaternion())>1e-7||mesh.scale.distanceTo(new T.Vector3(1,1,1))>1e-7||hashPartition(source.attributes.position,F,r)!==r.hash)throw Error('PLR1 exact native partition changed '+r.color);return {mesh,source,material:mesh.material,r,view:indexView(source,r)};});}
function shape(points){const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
function reliefGeometry(){const geoms=[],yc=7.84,base=.429;
 const add=g=>{if(g.index){let b=g.toNonIndexed();g.dispose();g=b;}const p=g.attributes.position;const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/1.6;uv[i*2+1]=p.getY(i)/1.6;}g.setAttribute('uv',new T.BufferAttribute(uv,2));geoms.push(g);};
 const extr=(s,x,y,depth=.064,bevel=.008,segments=8)=>{let g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:segments,steps:1});g.translate(x,y,base);add(g)};
 const disc=(x)=>{const s=new T.Shape();s.absarc(0,0,.181,0,Math.PI*2,false);extr(s,x,yc,.096,.008,10);};
 const tube=(pts,r=.012)=>{const v=pts.map(([x,y,z])=>new T.Vector3(x,y,z));let g=new T.TubeGeometry(new T.CatmullRomCurve3(v),Math.max(3,pts.length-1),r,4,false);add(g);};
 const vol=(x,y)=>{const s=new T.Shape();s.absarc(0,0,.024,0,Math.PI*2,false);extr(s,x,y,.066,.005,4);tube([[x-.012,y,.505],[x-.011,y+.013,.510],[x+.009,y+.011,.511],[x+.009,y-.003,.509]],.006);};
 function fans(x,side){ // observed stacked horizontal fillets bend toward disk base
  for(let i=0;i<3;i++){let yy=.151-i*.038;let points=[[x+side*.505,yc+yy,.482],[x+side*.342,yc+yy,.494],[x+side*.265,yc+yy-.012,.499],[x+side*(.289+i*.018),yc-.035-i*.015,.498],[x+side*.227,yc-.146,.498]];tube(points,.012);}
  for(let i=0;i<3;i++)tube([[x+side*(.286+i*.051),yc-.004-i*.012,.485],[x+side*(.262+i*.026),yc-.072,.494],[x+side*.228,yc-.151,.505]],.011);
  tube([[x+side*.209,yc-.155,.494],[x+side*.254,yc-.158,.502],[x+side*.378,yc-.099,.503],[x+side*.440,yc-.115,.504],[x+side*.463,yc-.145,.494]],.014);
  vol(x+side*.219,yc-.147);
 }
 function shield(x){extr(shape([[-.177,.172],[.177,.172],[.182,-.132],[0,-.183],[-.182,-.132]]),x,yc,.061,.008);
  // Shallow ridge: distinct physically chamfered centre panel and edge beads.
  extr(shape([[-.043,.171],[.043,.171],[.042,-.155],[0,-.178],[-.042,-.155]]),x,yc,.079,.005);
  for(const s of [-1,1]){tube([[x+s*.168,yc+.146,.493],[x+s*.173,yc+.015,.497],[x+s*.167,yc-.131,.495]],.009);vol(x+s*.146,yc+.143);}
 }
 for(const a of [left,right]){const xs=a.map(pxToM);for(let k=0;k<xs.length;k++){let x=xs[k];disc(x);fans(x,-1);fans(x,1);if(k<xs.length-1)shield((x+xs[k+1])/2);}shield(xs[0]-.696);shield(xs.at(-1)+.696);}
 // Portal is not a continuous repeat: two photographed medallions flank an
 // uninterrupted central stone panel. Retain the original native band behind.
 for(const x of portalPairs.map(pxToM)){disc(x);fans(x,-1);fans(x,1);}
 const g=mergeGeometries(geoms,false);for(const q of geoms)q.dispose();if(!g)throw Error('PLR1 merge failed');g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function preparePeaceLowerReliefV1({heritageGroup,parent=null,worldEN,enabled=false}={}){
 const dest=parent??heritageGroup?.parent??heritageGroup;if(!dest?.isObject3D||dest.getObjectByName(NAME))throw Error('PLR1 destination missing or already registered');
 const F=peaceRetailV86Plan(heritageGroup,worldEN),records=matched(heritageGroup,F),g=reliefGeometry();
 const sourceMat=records[1].material, group=new T.Group();group.name=NAME;
 // Original mineral wash + physical material. Explicitly reuse without
 // replacing any source texture or introducing a photo-space shader.
 const mesh=new T.Mesh(g,sourceMat);mesh.name='PLR1 physical shield medallion flutes';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 heritageGroup.updateWorldMatrix(true,false);dest.updateWorldMatrix(true,false);group.matrix.copy(dest.matrixWorld.clone().invert().multiply(heritageGroup.matrixWorld).multiply(F.basis));group.matrixAutoUpdate=false;group.matrixWorldNeedsUpdate=true;group.visible=false;dest.add(group);
 let active=false,disposed=false;
 function audit(){return {active,sourceVariant:pinVariant(heritageGroup),sourceRemovedTriangles:records.reduce((n,r)=>n+r.r.end-r.r.start,0),reliefTriangles:g.attributes.position.count/3,drawsAdded:1,sourceMaterialShared:mesh.material===sourceMat,sourceIndicesOnly:records.every(r=>r.mesh.geometry===(active?r.view:r.source)),bounds:[g.boundingBox.min.toArray(),g.boundingBox.max.toArray()],disks:26,centralUncarved:true};}
 function setEnabled(v){if(disposed)throw Error('PLR1 disposed');v=!!v;for(const r of records)if(r.mesh.geometry!==(active?r.view:r.source)||r.mesh.material!==r.material||r.material.customProgramCacheKey()!==r.r.key)throw Error('PLR1 source ownership conflict');if(v===active)return audit();for(const r of records)r.mesh.geometry=v?r.view:r.source;group.visible=v;active=v;return audit();}
 const dispose=()=>{if(disposed)return;setEnabled(false);dest.remove(group);g.dispose();for(const r of records)disposeView(r.view);disposed=true;};
 if(enabled)setEnabled(true);return {group,F,audit,setEnabled,dispose};
}

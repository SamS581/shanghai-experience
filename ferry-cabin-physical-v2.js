/** FPD2 optional exact-native passenger saloon physical finish. White painted
 * casing overlay retains slim native rubber gasket and real glass apertures;
 * above-head upper perimeter liner/roof reveal, pale sill profiles, and tiny
 * visual welded-sheet joints. No new route, stair, copied source pixels, or
 * changes to any original source stream/material. Borrow current F06/FCV1
 * source materials for physically coherent shading and safe coexistence. */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {canOccupy,F04} from './.slice-components-f05/ferry-f04-domain.js';
const QY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2),ID=new T.Quaternion();
const constPin={trim:'ee5d5a3d',whiteV89:'9258dec5',whiteFRO1:'9da51821',ceiling:'bd355a2d',cabinFloor:'96d523d9'};
const P={paleOuterInset:0,paleInnerGasket:.018,flangeDepth:.072,flangeStart:0,flangeBevel:0,roofX0:1.90,roofX1:3.62,roofZ0:-7.17,roofZ1:7.49,linerY:2.613,linerThickness:.022,linerSeam:0,roofPaneW:3.62,roofPaneL:10.78,roofPaneRadius:.28,roofPaneCenter:1.25,fixtureX:3.14,fixtureZ:[-6.4,-3.2,0,3.2,6.4],fixtureHoleR:.112,floorY:.0253,floorSeamW:.0035};
export const FPD2=Object.freeze({...P,fixtureZ:Object.freeze(P.fixtureZ),source:'Wenhui 2024 #05/06/07; exact No.11 above.guide roof/lower witnesses; 2026 Shobserver onboard images; source-native F04/F06 passenger geometry'});
function fp(a){let h=2166136261,v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(const n of v)h=Math.imul(h^n,16777619)>>>0;return h.toString(16).padStart(8,'0');}
const pin=o=>fp(o.geometry.attributes.position.array);
function rr(w,h,r,cx=0,cy=0,Type=T.Shape){const p=new Type(),x=cx-w*.5,y=cy-h*.5;r=Math.min(r,w*.5,h*.5);p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p;}
function ring(ow,oh,or,iw,ih,ir,depth,bevel=0,segments=12){const s=rr(ow,oh,or);s.holes.push(rr(iw,ih,ir,0,0,T.Path));return new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:segments});}
function transform(g,pose,q=ID){if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}if(q!==ID)g.applyQuaternion(q);g.translate(...pose);return g;}
function box(w,h,l,x,y,z,r=0){const g=r?new RoundedBoxGeometry(w,h,l,1,Math.min(r,w*.40,h*.40,l*.40)):new T.BoxGeometry(w,h,l);return transform(g,[x,y,z]);}
function merge(gs){const g=mergeGeometries(gs,false);for(const a of gs)a.dispose();if(!g)throw Error('FPD2 source overlay merge failed');g.computeBoundingBox();g.computeBoundingSphere();return g;}
function tone(g,scale=.96){ // tiny physical finish variation, not painted lighting
 const n=g.attributes.normal,p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const f=scale-(1-Math.max(Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))))*.055;for(let j=0;j<3;j++)c[i*3+j]=f;}g.setAttribute('color',new T.BufferAttribute(c,3));return g;}
// All exact authored side passenger bays and two upper aft passenger windows.
// Lower endwalls/wheelhouse have no independently guaranteed native walking
// clearance and stay untouched. Door geometry stays exactly native.
export function nativePassengerWindows(){const out=[];
 for(const side of [-1,1]){
  const offset=x=>x+(x>0?.034:-.045);
  for(const [i,z] of [-8.5,-5.28,-2.62,2.68,5.4,8.35].entries())out.push({id:`lower-side${side}-${i}`,level:'lower',side,w:i===0||i===5?2.36:2.16,h:1.55,r:.37,pos:[offset(side*4.74),F04.lowerY+1.40,z],q:QY,sill:true});
  for(const [i,z] of [-5.67,-3.20,-.94,3.0,5.55].entries())out.push({id:`upper-side${side}-${i}`,level:'upper',side,w:i===0?2.65:2.22,h:1.43,r:.36,pos:[offset(side*3.71),1.50,z],q:QY,sill:true});
 }
 for(const [i,p] of [{x:-2.4,w:1.86,r:.36},{x:0,w:1.6,r:.32}].entries())out.push({id:`upper-aft-${i}`,level:'upper',side:0,w:p.w,h:1.42,r:p.r,pos:[p.x,1.47,7.76],q:ID,sill:false});
 // Adjacent authored upper window trim annuli slightly overlap. Preserve each
 // native glass/gasket opening by splitting only the new pale outer flange
 // into the existing shared mullion gap; do not paint across a neighbor seal.
 for(const side of [-1,1])for(const level of ['lower','upper']){const a=out.filter(s=>s.side===side&&s.level===level).sort((x,y)=>x.pos[2]-y.pos[2]);for(let i=0;i<a.length-1;i++){const A=a[i],B=a[i+1];const outerRight=A.pos[2]+(A.w+.115)/2,outerLeft=B.pos[2]-(B.w+.115)/2;if(outerRight>outerLeft){const innerRight=A.pos[2]+(A.w-.045)/2,innerLeft=B.pos[2]-(B.w-.045)/2,mid=(innerRight+innerLeft)/2;A.clipMax=mid-A.pos[2]-.002;B.clipMin=mid-B.pos[2]+.002;if(A.clipMax<=A.w/2-.0045||B.clipMin>=-B.w/2+.0045)throw Error('FPD2 source overlap leaves insufficient gasket');}}}
 return out;
}
function nativeRing(s){return transform(ring(s.w+.115,s.h+.115,s.r+.055,s.w-.045,s.h-.045,s.r-.02,.072),s.pos,s.q);}
function locate(source,trial){const A=source.attributes.position.array,B=trial.attributes.position.array,hits=[];
 outer:for(let i=0;i<=A.length-B.length;i+=9){for(let j=0;j<Math.min(18,B.length);j++)if(!Object.is(A[i+j],B[j]))continue outer;for(let j=18;j<B.length;j++)if(!Object.is(A[i+j],B[j]))continue outer;const start=i/3;for(const k of ['position','normal','uv']){const a=source.attributes[k],b=trial.attributes[k];for(let j=0;j<b.array.length;j++)if(!Object.is(a.array[start*a.itemSize+j],b.array[j]))continue outer;}hits.push(start);}
 if(hits.length!==1)throw Error('FPD2 exact native window ring match failed ('+hits.length+')');return {start:hits[0],count:trial.attributes.position.count};}
function clipX(points,value,above){if(value===undefined)return points;const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],aa=above?a.x>=value:a.x<=value,bb=above?b.x>=value:b.x<=value;if(aa)out.push(a);if(aa!==bb){const t=(value-a.x)/(b.x-a.x);out.push(new T.Vector2(value,a.y+t*(b.y-a.y)));}}return out;}
// A single same-envelope two-band physical solid. Retain the source gasket's
// original inner contour. The matched pale/gasket boundary is sampled with
// identical quadratic subdivisions on both faces, at one physical depth.
// No dark secondary line, bevel overlap or polygon-offset window skin.
function flange(s){
 const i=FPD2.paleInnerGasket,ow=s.w+.115,oh=s.h+.115,or=s.r+.055,iw=s.w-.045+2*i,ih=s.h-.045+2*i,ir=s.r-.02+i;
 let g;
 if(s.clipMin!==undefined||s.clipMax!==undefined){
  const pts=clipX(clipX(rr(ow,oh,or).getPoints(12),s.clipMin,true),s.clipMax,false),shape=new T.Shape();
  pts.forEach((v,j)=>j?shape.lineTo(v.x,v.y):shape.moveTo(v.x,v.y));shape.closePath();
  shape.holes.push(rr(iw,ih,ir,0,0,T.Path));
  g=new T.ExtrudeGeometry(shape,{depth:.072,bevelEnabled:false,curveSegments:12});
 } else g=ring(ow,oh,or,iw,ih,ir,.072,0,12);
 return tone(transform(g,s.pos,s.q),.97);
}
function gasket(s){
 const i=FPD2.paleInnerGasket;
 return transform(ring(s.w-.045+2*i,s.h-.045+2*i,s.r-.02+i,s.w-.045,s.h-.045,s.r-.02,.072,0,12),s.pos,s.q);
}
function retainedTrim(source,ranges,gaskets){
 if(source.index)throw Error('FPD2 native trim must be non-indexed');
 const attrs=Object.keys(source.attributes);
 if(attrs.slice().sort().join(',')!== 'color,normal,position,uv')throw Error('FPD2 unexpected source attributes '+attrs);
 const omit=new Uint8Array(source.attributes.position.count);for(const r of ranges)omit.fill(1,r.start,r.start+r.count);
 const out=new T.BufferGeometry();
 for(const k of attrs){const a=source.attributes[k],buf=new a.array.constructor((omit.length-omit.reduce((x,y)=>x+y,0))*a.itemSize);let q=0;for(let i=0;i<omit.length;i++)if(!omit[i]){buf.set(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize),q);q+=a.itemSize;}out.setAttribute(k,new T.BufferAttribute(buf,a.itemSize,a.normalized));}
 for(let j=0;j<gaskets.length;j++){const g=gaskets[j],c=source.attributes.color,r=ranges[j],rgb=[c.getX(r.start),c.getY(r.start),c.getZ(r.start)];for(let i=r.start;i<r.start+r.count;i++)if(c.getX(i)!==rgb[0]||c.getY(i)!==rgb[1]||c.getZ(i)!==rgb[2])throw Error('FPD2 source gasket not uniform');const dst=new Float32Array(g.attributes.position.count*3);for(let i=0;i<dst.length;i+=3)dst.set(rgb,i);g.setAttribute('color',new T.BufferAttribute(dst,3));}return merge([out,...gaskets]);
}
function sill(s){const side=s.side,lower=s.level==='lower',w=lower?.140:.120,x=side*(lower?(side>0?4.60:4.67):(side>0?3.615:3.68)),y=s.pos[1]-s.h*.5-.035;const lo=lower?Math.max(-9.48,s.pos[2]-s.w/2+.06):s.pos[2]-s.w/2+.06,hi=lower?Math.min(9.48,s.pos[2]+s.w/2-.06):s.pos[2]+s.w/2-.06,z=(lo+hi)/2,len=hi-lo;
 // The reference shows pale horizontal lower ledge and radiused lip below
 // actual windows. Preserve window opening; staying behind native seating.
 const a=tone(box(w,.047,len,x,y,z,.009),.98),b=tone(box(.025,.027,len-.018,x-side*(w*.5-.012),y-.030,z,.006),.94);return [a,b];}
// Upper side ceiling liner is source-supported longitudinal modular panels.
// Holes align to exact existing F06 round practicals, never obscure skylight
// or create new lights. Thin caps cover legacy protruding bar trim only.
function liner(side){const gs=[],count=1,width=(P.roofX1-P.roofX0)/count;
 for(let k=0;k<count;k++){const a=P.roofX0+k*width+.5*P.linerSeam,b=a+width-P.linerSeam,x0=side>0?a:-b,x1=side>0?b:-a,z0=P.roofZ0,z1=P.roofZ1;
  const s=new T.Shape();s.moveTo(x0,-z0);s.lineTo(x1,-z0);s.lineTo(x1,-z1);s.lineTo(x0,-z1);s.closePath();
  const x=side*P.fixtureX;if(x-P.fixtureHoleR>x0&&x+P.fixtureHoleR<x1)for(const z of P.fixtureZ){const h=new T.Path();h.absarc(x,-z,P.fixtureHoleR,0,Math.PI*2,true);s.holes.push(h);}
  const g=new T.ExtrudeGeometry(s,{depth:P.linerThickness,bevelEnabled:false,curveSegments:16});g.rotateX(-Math.PI/2);g.translate(0,P.linerY,0);gs.push(g);
 }
 // Original F04 has visible line bars at x ±3.34; source upper soffit has
 // restrained panel edges and flush round lights. A painted narrow cover
 // hides the old decorative bar surface, without touching actual spotlights.
 for(let z=-6.5;z<=7;z+=1.55)gs.push(box(.144,.036,1.355,side*3.34,2.607,z,.003));
 return gs;
}
function roofReveal(){// Rounded opening surrounds, not covers, exact old skylight outline.
 const i=.018,o=.09,g=ring(P.roofPaneW+2*o,P.roofPaneL+2*o,P.roofPaneRadius+o,P.roofPaneW+2*i,P.roofPaneL+2*i,P.roofPaneRadius+i,.148,0,12);g.rotateX(-Math.PI/2);g.translate(0,2.612,P.roofPaneCenter);return g;}
function floorSeams(){const p=[],uv=[];const uvAt=(x,z)=>[(x+5.22)/10.44,1-(z+13.33)/26.66];for(const x of [-1.22,1.22]){const a=x-P.floorSeamW/2,b=x+P.floorSeamW/2,z0=-7.08,z1=7.46;for(const [X,Z] of [[a,z0],[a,z1],[b,z1],[a,z0],[b,z1],[b,z0]]){p.push(X,P.floorY,Z);uv.push(...uvAt(X,Z));}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
function pointIn(poly,x,y){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
function ringLocalPoint(s,p){return p.clone().sub(new T.Vector3(...s.pos)).applyQuaternion(s.q.clone().invert());}
function sourceExclusionProof(s,g){const p=g.attributes.position,v=new T.Vector3(),outer=rr(s.w+.115,s.h+.115,s.r+.055).getPoints(12),hole=rr(s.w-.045,s.h-.045,s.r-.02).getPoints(12);let n=0,alreadyAllowed=0,newLegal=0,maxDepthOver=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const l=ringLocalPoint(s,v);maxDepthOver=Math.max(maxDepthOver,Math.max(0,-l.z,l.z-.072));if(l.z<-.0025||l.z>.0755)throw Error('FPD2 pale flange exceeds native ring axial sleeve');
  if(!pointIn(outer,l.x,l.y)&&!outer.some(q=>Math.hypot(q.x-l.x,q.y-l.y)<1e-5)&&!outer.some((q,k)=>{const a=outer[(k+1)%outer.length],dx=a.x-q.x,dy=a.y-q.y,t=Math.max(0,Math.min(1,((l.x-q.x)*dx+(l.y-q.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(q.x+t*dx-l.x,q.y+t*dy-l.y)<1e-5;}))throw Error('FPD2 pale flange exceeds native quadratically rounded ring outer envelope');if(pointIn(hole,l.x,l.y))throw Error('FPD2 pale flange consumes real native glass opening');
  const foot=s.level==='lower'?F04.lowerY:0;if(v.y-foot>.02&&v.y-foot<1.90){n++;const orig=l.clone();orig.z=Math.max(0,Math.min(.072,l.z));orig.applyQuaternion(s.q).add(new T.Vector3(...s.pos));for(const side of [-1,0,1])if(canOccupy(s.level,v.x,v.z,side)){alreadyAllowed++;if(!canOccupy(s.level,orig.x,orig.z,side))newLegal++;}}
 }
 if(newLegal)throw Error('FPD2 pale flange expands into new legal walk footprint');return {standingVertices:n,sourceAlreadyAllowedSamples:alreadyAllowed,newLegalOverlaps:newLegal,maxAxialExtensionM:maxDepthOver};}
function sillProof(s,g){const p=g.attributes.position,v=new T.Vector3();let count=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const foot=s.level==='lower'?F04.lowerY:0;if(v.y-foot>=.02&&v.y-foot<=1.90){count++;for(const side of [-1,0,1])if(canOccupy(s.level,v.x,v.z,side))throw Error('FPD2 sill outside existing collision-excluded sidewall envelope '+s.id);}}
 return count;}
export function prepareFerryCabinPhysical(base,{enabled=false}={}){
 const v=base?.vessel;if(v?.name!=='Shanghai Ferry 11 contemporary candidate F04'||!v.userData.f06||v.userData.fpd2)throw Error('FPD2 requires exact F04/F06 source');
 const trim=v.getObjectByName('F04 trim'),white=v.getObjectByName('F04 white'),floor=v.getObjectByName('F04 cabin'),detail=v.getObjectByName('F06 passenger appearance (no navigation mesh changes)');
 if(!trim||pin(trim)!==constPin.trim||!white||![constPin.whiteV89,constPin.whiteFRO1].includes(pin(white))||!floor||pin(floor)!==constPin.cabinFloor||!detail)throw Error('FPD2 source mesh fingerprint mismatch');
 const caps=detail.children.filter(o=>o.isMesh&&pin(o)===constPin.ceiling);if(caps.length!==1)throw Error('FPD2 source F06 physical ceiling material missing');const ceiling=caps[0];
 let sills=0;const nominal=nativePassengerWindows(),ranges=[],paint=[],ceils=[],gaskets=[],stats={windows:0,upperWindows:0,lowerWindows:0,nativeRingRanges:[],standingVertices:0,sourceAlreadyAllowedSamples:0,newLegalOverlaps:0,maxAxialExtensionM:0,sillStandingVertices:0,ceilingVertices:0,upperFixtureHoles:10,upperSills:0,lowerSills:0,sillsSkipped:[],sourceGeometryChanged:false,selectedTrimPartition:true,routeChanged:false,drawsAdded:3,defaultChanged:false,sourceTransparentGeometryUnchanged:true,sourceReferences:FPD2.source};
 for(const s of nominal){const n=nativeRing(s),range=locate(trim.geometry,n);n.dispose();if(ranges.some(r=>range.start<r.start+r.count&&r.start<range.start+range.count))throw Error('FPD2 source ring overlap');ranges.push(range);stats.nativeRingRanges.push({id:s.id,...range,...(s.clipMin!==undefined?{clipMin:s.clipMin}:{}),...(s.clipMax!==undefined?{clipMax:s.clipMax}:{})});gaskets.push(gasket(s));const g=flange(s),proof=sourceExclusionProof(s,g);paint.push(g);stats.windows++;stats[s.level+'Windows']++;stats.standingVertices+=proof.standingVertices;stats.sourceAlreadyAllowedSamples+=proof.sourceAlreadyAllowedSamples;stats.newLegalOverlaps+=proof.newLegalOverlaps;stats.maxAxialExtensionM=Math.max(stats.maxAxialExtensionM,proof.maxAxialExtensionM);
  // Far lower windows reach source's unverified bow/aft nav boundary. Sills
  // are not added there or any location admitting native standing movement.
  if(s.sill){const g0=sill(s);let n=null;try{n=g0.reduce((sum,g)=>sum+sillProof(s,g),0);}catch(e){g0.forEach(g=>g.dispose());stats.sillsSkipped.push(s.id);}if(n!==null){paint.push(...g0);stats.sillStandingVertices+=n;stats[s.level+'Sills']++;sills++;}}
 }
 if(stats.windows!==24||stats.upperWindows!==12||stats.lowerWindows!==12)throw Error('FPD2 passenger bay count mismatch');
 ceils.push(...liner(-1),...liner(1),roofReveal());
 for(const g of ceils){const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);stats.ceilingVertices++;if(y<2.588||y>2.765||Math.abs(x)>3.625||z< -7.18||z>7.50)throw Error('FPD2 ceiling intrusion outside source overhead envelope');}}
 const paintMesh=new T.Mesh(merge(paint),white.material);paintMesh.name='FPD2 exact passenger white window casing and sills';paintMesh.receiveShadow=true;paintMesh.castShadow=false;
 const panelMesh=new T.Mesh(merge(ceils),ceiling.material);panelMesh.name='FPD2 upper longitudinal ceiling liner and sky reveal';panelMesh.receiveShadow=true;panelMesh.castShadow=false;
 let seamMaterial=null,seamSource=null;const seamMesh=new T.Mesh(floorSeams());seamMesh.name='FPD2 two restrained upper sheet-floor joints';seamMesh.receiveShadow=true;seamMesh.castShadow=false;
 const group=new T.Group();group.name='FPD2 optional passenger physical finish';group.add(paintMesh,panelMesh,seamMesh);group.visible=false;
 function syncMaterials(){if(disposed)return false;paintMesh.material=white.material;panelMesh.material=ceiling.material;
  // Borrow current source physical shading. New trim geometry is native vessel
  // coordinates, the same source local frame used by white and lower liner.
  // Seam is a dedicated matte color clone, with FCV1's current field callback
  // if selected. No shared source mutation or stale reflection pointer.
  if(seamSource!==floor.material){seamMaterial?.dispose();seamSource=floor.material;const m=seamSource.clone();m.name='FPD2 subtle welded vinyl seam';m.color.multiplyScalar(.84);m.roughness=Math.min(1,m.roughness+.10);m.envMap=null;m.envMapIntensity=0;m.onBeforeCompile=seamSource.onBeforeCompile;m.customProgramCacheKey=seamSource.customProgramCacheKey;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;m.needsUpdate=true;seamMaterial=m;seamMesh.material=m;}
  return true;}
 const originalTrim=trim.geometry,partitionedTrim=retainedTrim(originalTrim,ranges,gaskets),partitionPin=fp(partitionedTrim.attributes.position.array);stats.partitionPin=partitionPin;stats.nativeTrimVertices=originalTrim.attributes.position.count;stats.partitionTrimVertices=partitionedTrim.attributes.position.count;const initial={white:pin(white),trim:pin(trim),ceiling:pin(ceiling),floor:pin(floor)};let active=false,disposed=false;
 function check(){if(pin(trim)!==(active?partitionPin:constPin.trim)||![constPin.whiteV89,constPin.whiteFRO1].includes(pin(white))||pin(ceiling)!==constPin.ceiling||pin(floor)!==constPin.cabinFloor)throw Error('FPD2 source mesh changed');}
 v.add(group);syncMaterials();const audit=()=>({...stats,enabled:active,sourcePins:initial,sills,addedTriangles:group.children.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0),fieldMaterialBorrowed:paintMesh.material===white.material&&String(white.material.customProgramCacheKey?.()).startsWith('FCV1'),visualGate:'native CPU only; actual source-locked review and aperture/route comparison required',limitations:'Pale casing and single gasket dimensions interpreted from reference and exact source native ring, not surveyed manufacturing CAD. Upper floor joints interpreted subtle source sheet finish only; no lower endwall or stair change.'});
 const api={setEnabled(on){if(disposed)throw Error('FPD2 disposed');check();syncMaterials();trim.geometry=on?partitionedTrim:originalTrim;group.visible=active=!!on;return active;},syncMaterials,audit,group,dispose(){if(disposed)return;trim.geometry=originalTrim;partitionedTrim.dispose();group.removeFromParent();for(const o of group.children)o.geometry.dispose();seamMaterial?.dispose();delete v.userData.fpd2;disposed=true;}};
 v.userData.fpd2=api;if(enabled)api.setEnabled(true);return api;
}

import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// FRo1: optional physical skylight review. Exact F04 interpreted roof outline
// stays. Align glazing sections with the existing beams, preserve all other
// source streams, deck/floors, lights intensity and native route. Source-backed
// beam depth is a conditional visual ratio, not a surveyed section.
const Z=[];for(let z=-5;z<=5.4;z+=2.08)Z.push(z);
export const FRO1=Object.freeze({apertureWidth:3.62,apertureLength:10.78,apertureCenterZ:1.25,apertureRadius:.28,beamZ:Object.freeze(Z.slice(1)),beamHeight:.28,beamDepth:.16,beamTopY:2.762,glassCenterY:2.81,glassThickness:.023,sealWidth:.017,source:'2024 Wenhui #05 near-frontal upper saloon, later clear-roof views (above.guide exact vessel, Shobserver route)'});
const pin={white:[134868,'9258dec5'],light:[46116,'00545465'],skyGlass:[180,'1c8c6171'],roof:[12912,'afa6309d']};
function fnv(array){let h=2166136261,v=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);for(const n of v)h=Math.imul(h^n,16777619)>>>0;return h.toString(16).padStart(8,'0');}
function geometryPin(o,n){const p=o?.geometry?.attributes?.position;if(!o?.isMesh||!p||p.count!==pin[n][0]||fnv(p.array)!==pin[n][1]||o.geometry.index||o.geometry.groups.length||o.geometry.drawRange.start!==0||o.geometry.drawRange.count!==Infinity||o.position.lengthSq()!==0||o.quaternion.x!==0||o.quaternion.y!==0||o.quaternion.z!==0||o.quaternion.w!==1||!o.scale.equals(new T.Vector3(1,1,1)))throw Error('FRo1 native '+n+' stream mismatch');}
function slabs(y,w,h,d,zs=FRO1.beamZ){const gs=zs.map(z=>{const box=new T.BoxGeometry(w,h,d),g=box.toNonIndexed().translate(0,y,z);box.dispose();return g});const g=mergeGeometries(gs,false);for(const b of gs)b.dispose();if(!g)throw Error('FRo1 slab merge');return g;}
function sourceRange(source,trial,pinStart){const A=source.attributes.position.array,B=trial.attributes.position.array,hit=[];
 outer:for(let i=0;i<=A.length-B.length;i+=9){for(let j=0;j<B.length;j++)if(!Object.is(A[i+j],B[j]))continue outer;const start=i/3;
  for(const name of ['position','normal','uv']){const a=source.attributes[name],b=trial.attributes[name];for(let j=0;j<b.array.length;j++)if(!Object.is(a.array[start*a.itemSize+j],b.array[j]))continue outer;}
  hit.push(start);
 }
 if(hit.length!==1||hit[0]!==pinStart)throw Error('FRo1 exact interior source stream not uniquely matched');return {start:hit[0],count:trial.attributes.position.count};}
function replace(source,trial,range){const g=new T.BufferGeometry();for(const [n,a] of Object.entries(source.attributes)){const b=trial.attributes[n],size=a.itemSize,insert=trial.attributes.position.count;let t=b?.array;
  if(!t&&n==='color'){t=new Float32Array(insert*size).fill(1);const c=a.array.slice(range.start*size,(range.start+range.count)*size);if(!c.every(x=>x===1))throw Error('FRo1 expected unmodified white interior beam color');}
  if(!t||t.length!==size*insert)throw Error('FRo1 attribute contract mismatch');const out=new a.array.constructor(a.array.length-size*range.count+t.length),head=range.start*size,tail=(range.start+range.count)*size;out.set(a.array.slice(0,head));out.set(t,head);out.set(a.array.slice(tail),head+t.length);g.setAttribute(n,new T.BufferAttribute(out,size,a.normalized));
 }
 g.computeBoundingBox();g.computeBoundingSphere();return g;}
// Geometry follows existing rounded aperture rather than inventing additional
// roof bays. Pane cuts align with existing interpreted inboard beam positions.
export function roofAperturePoints({inset=0,steps=12}={}){const W=FRO1.apertureWidth-2*inset,L=FRO1.apertureLength-2*inset,R=FRO1.apertureRadius-inset,c=FRO1.apertureCenterZ;const pts=[];
 for(const [sx,sz,start] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,1.5*Math.PI]]){
  const cx=sx*(W/2-R),cz=c+sz*(L/2-R);
  for(let i=0;i<=steps;i++){const a=start+i*Math.PI/(2*steps);pts.push([cx+R*Math.cos(a),cz+R*Math.sin(a)]);}
 }
 return pts;}
function clip(points,v,above){let dst=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],aa=above?a[1]>=v:a[1]<=v,bb=above?b[1]>=v:b[1]<=v;
 if(aa)dst.push(a);if(aa!==bb){const t=(v-a[1])/(b[1]-a[1]);dst.push([a[0]+t*(b[0]-a[0]),v]);}}
 return dst;}
export function paneDomains(){const span=[FRO1.apertureCenterZ-FRO1.apertureLength/2+.011,...FRO1.beamZ,FRO1.apertureCenterZ+FRO1.apertureLength/2-.011];return span.slice(0,-1).map((lo,i)=>[lo+(i?.005:0),span[i+1]-(i<span.length-2?.005:0)]);}
function paneGeometry(){const base=roofAperturePoints({inset:.008}),gs=[];for(const [lo,hi] of paneDomains()){let pts=clip(clip(base,lo,true),hi,false);if(pts.length<4)throw Error('FRo1 clipped glass outline incomplete');const s=new T.Shape();for(let j=0;j<pts.length;j++){let [x,z]=pts[j];if(j)s.lineTo(x,-z);else s.moveTo(x,-z);}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:FRO1.glassThickness,bevelEnabled:false,curveSegments:1});g.rotateX(-Math.PI/2);g.translate(0,FRO1.glassCenterY-FRO1.glassThickness/2,0);gs.push(g);}
 const g=mergeGeometries(gs,false);for(const a of gs)a.dispose();if(!g)throw Error('FRo1 pane merge');return g;}
function gasketGeometry(){const pts=roofAperturePoints({inset:.008}),gs=[];function band(a,b,w,y){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.000001)return;const q=new T.BoxGeometry(w,.014,L+.004),g=q.toNonIndexed();q.dispose();g.rotateY(Math.atan2(dx,dz));g.translate((a[0]+b[0])/2,y,(a[1]+b[1])/2);gs.push(g);}
 for(let i=0;i<pts.length;i++)band(pts[i],pts[(i+1)%pts.length],FRO1.sealWidth,2.788);
 // Seams sit directly above the physical beam edges so the tiny dark seals
 // are bounded to the source roof grid, not arbitrary opaque skylight ribs.
 for(const z of FRO1.beamZ)for(const d of [-.084,.084])band([-1.79,z+d],[1.79,z+d],.014,2.791);
 const g=mergeGeometries(gs,false);for(const a of gs)a.dispose();if(!g)throw Error('FRo1 gasket merge');return g;}
export function prepareFerryUpperSkylight(base,{enabled=false}={}){
 const vessel=base?.vessel;if(vessel?.name!=='Shanghai Ferry 11 contemporary candidate F04'||!vessel.userData.f06||vessel.userData.fro1)throw Error('FRo1 requires exact fresh F04/F06');
 const targets=Object.fromEntries(['white','light','skyGlass','roof'].map(n=>[n,vessel.getObjectByName('F04 '+n)]));for(const [n,o] of Object.entries(targets))geometryPin(o,n);
 for(const n of ['white','light','skyGlass'])if(!targets[n].material.isMeshPhysicalMaterial)throw Error('FRo1 expected F06 material');if(!targets.skyGlass.material.transparent||targets.skyGlass.material.depthWrite!==false)throw Error('FRo1 expected transparent F06 glass');
 const origW=slabs(2.70,3.72,.10,.10),origL=slabs(2.625,3.57,.026,.032),whiteRange=sourceRange(targets.white.geometry,origW,47280),lightRange=sourceRange(targets.light.geometry,origL,36);origW.dispose();origL.dispose();
 const trialW=slabs(FRO1.beamTopY-FRO1.beamHeight/2,3.72,FRO1.beamHeight,FRO1.beamDepth),trialL=slabs(FRO1.beamTopY-FRO1.beamHeight-.013,3.57,.026,.032);
 const prepared=[{o:targets.white,old:targets.white.geometry,g:replace(targets.white.geometry,trialW,whiteRange),range:whiteRange},{o:targets.light,old:targets.light.geometry,g:replace(targets.light.geometry,trialL,lightRange),range:lightRange},{o:targets.skyGlass,old:targets.skyGlass.geometry,g:paneGeometry()}];trialW.dispose();trialL.dispose();
 const gasket=new T.Mesh(gasketGeometry(),new T.MeshPhysicalMaterial({color:0x263531,roughness:.72,metalness:.03}));gasket.name='FRo1 thin skylight gasket';gasket.castShadow=false;gasket.receiveShadow=true;gasket.visible=false;
 gasket.geometry.computeBoundingBox();gasket.geometry.computeBoundingSphere();
 let maxRoofY=-Infinity,minHeight=Infinity;
 for(const r of prepared.slice(0,2)){const g=r.g,a=g.attributes.position;for(let i=r.range.start;i<r.range.start+r.range.count;i++){minHeight=Math.min(minHeight,a.getY(i));maxRoofY=Math.max(maxRoofY,a.getY(i));}}
 for(const g of [prepared[2].g,gasket.geometry]){const a=g.attributes.position;for(let i=0;i<a.count;i++){minHeight=Math.min(minHeight,a.getY(i));maxRoofY=Math.max(maxRoofY,a.getY(i));}}
 if(minHeight<2.44||maxRoofY>2.83)throw Error('FRo1 new roof geometry outside approved above-head interior envelope');
 const stats={sourceRoofUnchanged:true,sourceBeamStart:whiteRange.start,sourceLightStart:lightRange.start,exactOutsideSourceVertexCount:targets.white.geometry.attributes.position.count+targets.light.geometry.attributes.position.count-whiteRange.count-lightRange.count,beamCount:FRO1.beamZ.length,paneCount:paneDomains().length,gasketTriangles:gasket.geometry.attributes.position.count/3,priorGlassTriangles:prepared[2].old.attributes.position.count/3,newGlassTriangles:prepared[2].g.attributes.position.count/3,minHeight,maxRoofY,addedDraws:1,sourceExteriorShellUnchanged:true,routeChanged:false,defaultChanged:false,visualGate:'native CPU only; actual rendered review required'};
 vessel.add(gasket);let active=false,disposed=false;
 const api={setEnabled(on){if(disposed)throw Error('FRo1 disposed');on=Boolean(on);for(const r of prepared){if(r.o.geometry!==(active?r.g:r.old))throw Error('FRo1 source modified by competing review');}for(const r of prepared)r.o.geometry=on?r.g:r.old;gasket.visible=on;active=on;return active;},audit(){return {...stats,enabled:active};},dispose(){if(disposed)return;this.setEnabled(false);for(const r of prepared)r.g.dispose();gasket.removeFromParent();gasket.geometry.dispose();gasket.material.dispose();delete vessel.userData.fro1;disposed=true;}};
 vessel.userData.fro1=api;if(enabled)api.setEnabled(true);return api;
}

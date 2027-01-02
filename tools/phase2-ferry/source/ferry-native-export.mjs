import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {buildContemporaryF04} from './.slice-components-f05/ferry-contemporary-f04.js';
import {F04,navFloor,sideBoardingSeam} from './.slice-components-f05/ferry-f04-domain.js';
import {applyF06Appearance} from './.slice-components-f06/ferry-appearance-f06.js';
import {FM1,prepareFerryCentralMuseum} from './ferry-central-museum-v1.js';
import {prepareFerryRingRail} from './ferry-ring-rail-v1.js';
import {prepareFerryLowerUpholstery} from './ferry-lower-upholstery-v1.js';
import {prepareFerryUpperSkylight} from './ferry-upper-skylight-v1.js';
import {prepareFerryCabinPhysical} from './ferry-cabin-physical-v1.js';
async function main(){
 const b=buildContemporaryF04();applyF06Appearance(b);
 const museum=prepareFerryCentralMuseum(b,{enabled:true}),rail=prepareFerryRingRail(b,{enabled:true}),seat=prepareFerryLowerUpholstery(b,{enabled:true}),roof=prepareFerryUpperSkylight(b,{enabled:true}),detail=prepareFerryCabinPhysical(b,{enabled:true});
 const sourceAudit={museum:museum.audit(),rail:rail.audit(),seat:seat.audit(),roof:roof.audit(),detail:detail.audit()};
 const vessel=b.vessel;vessel.updateMatrixWorld(true);
 // Names and extras are stable controller contract, independent of glTF loader's sanitization.
 b.gates.name='Ferry11 gates assembly';
 for(let i=0;i<2;i++){let g=b.gates.children[i],side=i===0?-1:1;
  if(g.children[0].position.x*side<=0)throw Error('wrong gate side');
  g.name=side===1?'Ferry11GateStarboard':'Ferry11GatePort';g.userData={ferryGateSide:side};g.visible=true;
 }
 // FCV1's exact runtime shader cannot be serialized as glTF. Its neutral glass
 // intent is retained with a physically based thin neutral alpha dielectric,
 // not opaque blue painted glass or a screen texture. Keep museum glass.
 const glass=[vessel.getObjectByName('F04 glass'),vessel.getObjectByName('F04 skyGlass')];
 b.gates.traverse(o=>{if(o.isMesh&&o.material.transparent)glass.push(o);});
 if(glass.length!==4)throw Error('missing exact panes');
 for(const g of glass){const m=new T.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.105,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide,clearcoat:.6,clearcoatRoughness:.10,ior:1.5});m.name='Ferry11 neutral thin pane portable approximation';g.material=m;}
 // Three's height/bump map is not core glTF. Preserve all authored maps in
 // separate source exports; convert to tangent-space normal PNG using a
 // bounded central finite difference in texture coordinates, not arbitrary gain.
 const materials=new Set();vessel.traverseVisible(o=>{if(o.isMesh)materials.add(o.material);});
 let converted=0,textureReports=[];const normalCache=new Map();
 for(const m of materials){
  if(!m.name)m.name='Ferry11 surface '+materials.size+' '+converted++;
  if(!m.bumpMap||m.normalMap)continue;
  const src=m.bumpMap,img=src.image;
  if(!img?.width||!img?.height||!img.getContext)continue;
  const k=[src.uuid,m.bumpScale||0].join(':');let tex=normalCache.get(k);
  if(!tex){
   const w=img.width,h=img.height,data=img.getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),d=ctx.createImageData(w,h);
   const v=(x,y)=>(data[((y+h)%h*w+(x+w)%w)*4]+data[((y+h)%h*w+(x+w)%w)*4+1]+data[((y+h)%h*w+(x+w)%w)*4+2])/(3*255);
   // Derivative per normalized tile coordinate; clamp perturbation to 20°.
   // Source amplitude is in metres but true UV scale varies by material/chart;
   // this deliberately bounded portable approximation cannot establish exact
   // tangent-space world scale. Preserve repeat/offset/rotation and sampler.
   let strength=Math.abs(m.bumpScale||0),peak=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let nx=-(v(x+1,y)-v(x-1,y))*w*.5*strength,ny=(v(x,y+1)-v(x,y-1))*h*.5*strength;
    let slope=Math.hypot(nx,ny),limit=Math.tan(Math.PI/9);if(slope>limit){nx*=limit/slope;ny*=limit/slope;}peak=Math.max(peak,Math.hypot(nx,ny));
    const inv=1/Math.hypot(nx,ny,1),i=(y*w+x)*4;d.data[i]=Math.round(127.5*(1+nx*inv));d.data[i+1]=Math.round(127.5*(1+ny*inv));d.data[i+2]=Math.round(127.5*(1+inv));d.data[i+3]=255;
   }
   ctx.putImageData(d,0,0);tex=new T.CanvasTexture(c);tex.colorSpace=T.NoColorSpace;tex.wrapS=src.wrapS;tex.wrapT=src.wrapT;tex.repeat.copy(src.repeat);tex.offset.copy(src.offset);tex.rotation=src.rotation;tex.center.copy(src.center);tex.name='Ferry11 authored height-derived normal';normalCache.set(k,tex);textureReports.push({width:w,height:h,strength,peakSlope:peak,repeat:src.repeat.toArray()});
  }
  m.normalMap=tex;m.normalScale=new T.Vector2(1,1);m.bumpMap=null;
 }
 // Material and mesh names remain source identifying, with unique names where unnamed.
 let n=0,tri=0,meshes=0,lights=0,bounds=new T.Box3();
 vessel.traverse(o=>{
  const side=o.userData?.ferryGateSide;o.userData=side?{ferryGateSide:side}:{};
  if(o.isMesh){if(!o.name)o.name='Ferry11 native detail '+(++n);if(o.visible){const p=o.geometry.attributes.position;if(!p||!o.geometry.attributes.normal||!o.geometry.attributes.uv)throw Error('mesh stream missing');}}
 });
 vessel.traverseVisible(o=>{if(o.isMesh){const p=o.geometry.attributes.position;tri+=(o.geometry.index?.count??p.count)/3;meshes++;let bb=o.geometry.boundingBox;if(!bb){o.geometry.computeBoundingBox();bb=o.geometry.boundingBox}bounds.union(bb.clone().applyMatrix4(o.matrixWorld));}if(o.isLight)lights++;});
 // Exact source down-facing light aim becomes a glTF node quaternion.
 const spotLights=[];vessel.traverseVisible(o=>{if(o.isSpotLight)spotLights.push(o);});
 for(const l of spotLights){const target=l.target.getWorldPosition(new T.Vector3()),start=l.getWorldPosition(new T.Vector3()),direction=target.sub(start).normalize(),parentQ=l.parent.getWorldQuaternion(new T.Quaternion()).invert();direction.applyQuaternion(parentQ);l.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),direction);l.target.removeFromParent();l.target.position.set(0,0,-1);l.add(l.target);l.name='Ferry11 downward practical '+spotLights.indexOf(l);}
 vessel.updateMatrixWorld(true);
 vessel.name='Ferry11 metric local Y up Z negative forward';
 vessel.userData={asset:'Shanghai Ferry 11 contemporary source conditioned',units:'metres',forward:'-Z',starboard:'+X',upperDeckY:0,lowerDeckY:-2.72,waterlineY:-3.52};
 const routes=[];
 for(const sign of [-1,1]){
  let s={level:'lower',x:sign*4.4,z:0};const states=[s];
  for(const [dx,dz] of [[-sign*(4.4-1.6),0],[0,6.9],[-.86-sign*1.6,0],[0,5.1]]){s=museum.advance(s,dx,dz,sign);states.push(s);}
  if(s.level!=='upper'||s.z<11.54)throw Error('native interpreted stair route did not reach upper deck');
  routes.push({side:sign,states:states.map(q=>({...q,y:navFloor(q.level,q.x,q.z)}))});
 }
 const report={sourceAudit,coordinate:{up:'+Y',forward:'-Z',starboard:'+X',lengthM:F04.length,beamM:F04.beam,upperDeckY:0,lowerDeckY:F04.lowerY,waterlineY:F04.waterY,eyeHeight:F04.eye,bodyClearanceM:.24},bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},triangles:tri,meshes,lights,normalMaps:textureReports,gateSeams:[-1,1].map(side=>({...sideBoardingSeam(side),side,position:[side*F04.upperHalfX,F04.lowerY,0],doorInner:[side*4.4,F04.lowerY,0],gateExtra:{ferryGateSide:side}})),museumCaseObstacles:FM1.cases.map(q=>({x0:-FM1.widthM/2-.24,x1:FM1.widthM/2+.24,z0:q.z-FM1.lengthM/2-.24,z1:q.z+FM1.lengthM/2+.24})),safeRoute:routes,boundedUpperRing:[{x:[-4.9,-4.12],z:[-8,8]},{x:[4.12,4.9],z:[-8,8]}],stairs:'Existing F04 interpreted central aft stair, real photos imply twin side flights; upper landing is not measured. No additional stair/landing added.',sourceCoordinates:F04};
 const binary=await new GLTFExporter().parseAsync(vessel,{binary:true,onlyVisible:true,maxTextureSize:4096,trs:true,includeCustomExtensions:false});
 const blob=new Blob([binary],{type:'model/gltf-binary'}),url=URL.createObjectURL(blob);window.ferryNative={report,url,bytes:binary.byteLength};
}
main().catch(e=>{window.ferryNativeError=String(e.stack||e);console.error(e);});

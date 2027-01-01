import * as T from 'three';
import {worldEN} from './heritage-geometry.js';
const TAU=Math.PI*2;
const v=(e,s,h)=>worldEN(e,s,h);
// Exact source-fit top/lower rim; outer shell inferred from sparse radial support.
// The capture-era temporary installation is a selectable historic detail, not
// a verified present-day permanent structure or exact copyrighted artwork.
export function rimSeparationM(r){
 const [a,b]=r.topRimPlaneSlopeXZ,[c,d]=r.lowerRimPlaneSlopeXZ;
 return r.topRingCenterWorldM[1]-r.lowerRingHeightM-Math.hypot(r.topRadiusM*a-r.lowerRadiusM*c,r.topRadiusM*b-r.lowerRadiusM*d);
}
export function addCapturedPlazaFeature(scene,controls,profile,{enabled=false}={}){
 if(!enabled)return null;
 const r=controls.bowl,s=controls.surround,c=r.topRingCenterWorldM,[cx,yt,cz]=c,rb=r.lowerRadiusM,rt=r.topRadiusM,yb=r.lowerRingHeightM;
 if(!Number.isFinite(rimSeparationM(r))||rimSeparationM(r)<=.3||Math.abs(r.minimumRimSeparationM-rimSeparationM(r))>1e-4)throw Error('rim separation failed');
 const oldDeck=profile.oldDeck(cz),base= -3.38,N=144,group=new T.Group();group.name='optional capture-era lit plaza feature';
 const material=(color,rough=.52,metalness=0,emit=null,power=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness,emissive:emit||0,emissiveIntensity:power,side:T.DoubleSide});
 const gold=material(0xd0a36b,.39,.56,0xff842b,.40),disk=material(0xdac095,.52,.34,0xff9834,.27),rim=material(0xe8c386,.24,.68,0xffb957,.5),white=material(0xe4e6de,.44,.01),cool=material(0xb1d1d1,.37,.03,0x68d5ec,.78),greenGlass=material(0x779ea2,.28,.16,0x368ea7,.35),stone=material(0xaba9a4,.72),dark=material(0x4c5653,.56,.14);
 const angles=Array.from({length:N},(_,i)=>TAU*i/N);
 function point(radius,y,a,slope=[0,0]){const e=radius*Math.cos(a),z=radius*Math.sin(a);return v(cx+e,cz+z,y+slope[0]*e+slope[1]*z-oldDeck);}
 function mesh(name,rings,mats,closed=true){
   const pos=[],indices=[],uv=[];for(let j=0;j<rings.length;j++)for(let i=0;i<N;i++){const P=rings[j][i];pos.push(...P.toArray());uv.push(i/N,j/(rings.length-1||1));}
   const geo=new T.BufferGeometry();const count=closed?rings.length:rings.length-1;for(let j=0;j<count;j++){let off=indices.length;for(let i=0;i<N;i++){const k=(i+1)%N,jj=(j+1)%rings.length;indices.push(j*N+i,j*N+k,jj*N+i,j*N+k,jj*N+k,jj*N+i);}geo.addGroup(off,indices.length-off,Math.min(j,mats.length-1));}
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();let obj=new T.Mesh(geo,mats);obj.name=name;obj.castShadow=obj.receiveShadow=true;group.add(obj);return obj;
 }
 const ring=(radius,y,slope)=>angles.map(a=>point(radius,y,a,slope));
 // Closed approximate tapered bowl, exact fitted rim radii/heights/slopes,
 // and a small real polished rim. Use measured tilted planes, not cylindrical decal.
 mesh('source-fit tilted bowl',[ring(rb,yb,r.lowerRimPlaneSlopeXZ),ring(rt,yt,r.topRimPlaneSlopeXZ),ring(.004,yt),ring(.004,yb)], [gold,disk,disk,gold]);
 const band=(name,lo,hi,y0,y1,m,slope=[0,0])=>mesh(name,[ring(lo,y0,slope),ring(hi,y0,slope),ring(hi,y1,slope),ring(lo,y1,slope)],[m]);
 band('top polished physical rim',rt-.055,rt+.055,yt-.025,yt+.045,rim,r.topRimPlaneSlopeXZ);
 band('bottom warm border',rb-.04,rb+.045,yb-.035,yb+.035,gold,r.lowerRimPlaneSlopeXZ);
 for(let i=0;i<4;i++)band('low circular approach step '+i,.06,5-.31*i,base,base+.12+.18*i,stone);
 band('cool luminous support',.25,rb*.86,base+.65,yb-.10,cool);
 // Proxy inferred surround uses the six observed angular bins and smooth
 // continuation in unobserved directions; source radius/height envelope retained.
 const R=[7.25,7.10,6.15,5.80,5.35,5.3,5.4,6.0,7.35,8.15,8.3,7.9,7.25];
 const H=[-2.64,-2.55,-1.2,-.17,.05,.14,.18,.05,-.25,-.70,-1.45,-2.34,-2.64];
 const lerp=(a,f)=>{const u=(a/TAU)*12,i=Math.floor(u),t=u-i;return f[i]*(1-t)+f[i+1]*t;};
 const radius=a=>lerp(a,R),height=a=>lerp(a,H),inner=a=>Math.min(radius(a)-.35,Math.max(rt+.70,radius(a)-1.15-.6*Math.max(0,Math.cos(a))));
 const rings=[angles.map(a=>point(radius(a),base+.1,a)),angles.map(a=>point(radius(a),height(a),a)),angles.map(a=>point(inner(a),height(a)-.07,a)),angles.map(a=>point(inner(a),base+.1,a))];
 mesh('inferred smooth white sweep',rings,[white,white,cool,stone]);
 // The front visible panel base is divided into small physical cladding joints;
 // no logos, changing media screen, exact artwork or source persons cloned.
 const low=angles.filter(a=>Math.cos(a)>.42);
 for(let i=0;i<low.length;i+=4){const a=low[i],rr=radius(a)+.03,hh=Math.max(.1,height(a)-base-.12),p=point(rr,base+.10+hh/2,a);let q=new T.Mesh(new T.BoxGeometry(.045,hh,.045),dark);q.position.copy(p);group.add(q);}
 const lip=angles.map(a=>point(radius(a),height(a)+.025,a));let path=new T.CatmullRomCurve3(lip,true,'centripetal');let strip=new T.Mesh(new T.TubeGeometry(path,N,.028,5,true),white);group.add(strip);
 for(let i=0;i<3;i++){const a=i*TAU/3,l=new T.PointLight(i===1?0xffbe6e:0x8ddcef,115,13,2);l.position.copy(point(4.0,base+1.1,a));group.add(l);}
 scene.add(group);return {group,stats:{heightM:r.bowlHeightM,rimRadiusM:rt,lowerRadiusM:rb,supportedSurroundVoxels:s.corroboratedVoxelCenters,topReservedMedianPx:r.topReservedMedianPx,baseGradeY:base-oldDeck,eyeHeightDatum:'local camera-height-normalized',temporary:true}};
}

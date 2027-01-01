// Unnamed mapped podium 165166871, physically observed immediately south of
// MAP's second sign tower. Conditional source fit + separate local night
// corroboration; no unsupported business identity, no arbitrary 165166858 removal.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
const ID='165166871',GROUND=-1.3671777817673387,OLD_TOP=43.07534060563461;
const FIT={u0:0,v0:1.3010832089105706,w:11.583589714654932,d:8.597408757572454,hi:25.706559646621947,low:22.771712896143065};
const R=bundFrame.context.find(q=>q.id===ID).ring;
function inside(e,s,tol=1.1){let hit=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)hit=!hit;}return hit}
export function suppressAdjacentPodiumNative(native){
 native.updateMatrixWorld(true);const v=new T.Vector3(),walls=[],roofPlans=[];let count=0,partial=0,orig=0,retained=0,attrs=true;
 native.traverse(o=>{if(!o.isMesh||o.material?.name!=='Dusk bays '+ID)return;const g=o.geometry,I=g.index,a=g.attributes.position;if(!I||I.count/3!==12||!o.visible)throw Error('Podium native wall scope mismatch');
  let lo=Infinity,hi=-Infinity,inCount=0,amb=0;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}
  for(let k=0;k<I.count;k+=3){const q=[I.getX(k),I.getX(k+1),I.getX(k+2)].map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);let [e,s]=fromWorld(...v.toArray());return inside(e,s)});if(q.every(Boolean))inCount++;else if(q.some(Boolean))amb++;}
  if(inCount!==12||amb||Math.abs(lo-GROUND)>.06||Math.abs(hi-OLD_TOP)>.06)throw Error('Podium original footprint mismatch');walls.push(o);
 });
 if(walls.length!==1)throw Error('Missing/duplicate podium wall primitive');
 native.traverse(o=>{if(!o.isMesh||o.material?.name!=='Distant unobserved bays')return;const g=o.geometry,I=g.index,a=g.attributes.position,keep=[];if(!I)throw Error('Expected native indexed roof');orig+=I.count/3;
  for(let k=0;k<I.count;k+=3){const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],q=ids.map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());return Math.abs(v.y-OLD_TOP)<.65&&inside(e,s)});
   if(q.every(Boolean)){count++;continue;}if(q.some(Boolean))partial++;keep.push(...ids);}
  retained+=keep.length/3;if(keep.length!==I.count){const c=g.clone();c.setIndex(keep);c.computeBoundingSphere();for(const [n,b] of Object.entries(g.attributes)){if(b.array.length!==c.attributes[n].array.length||!b.array.every((x,j)=>x===c.attributes[n].array[j]))attrs=false;}roofPlans.push({o,c});}
 });
 if(count!==4||partial||!attrs||roofPlans.length!==1)throw Error('Podium exact native roof mismatch '+count+'/'+partial);
 walls[0].visible=false;for(const {o,c} of roofPlans)o.geometry=c;
 return {id:ID,wallRemoved:12,roofRemoved:4,sharedRoofOriginal:orig,sharedRoofRetained:retained,partial,unchangedAttributes:attrs,oldHeight:OLD_TOP,otherNativeUntouched:true};
}
export function addAdjacentPodiumV6(scene,native){
 const scope=suppressAdjacentPodiumNative(native),g=new T.Group();g.name='Source-observed MAP adjacent pale podium';scene.add(g);
 const phase={value:0},gs=new Map(),modeMats=[];
 const U=new T.Vector2(R[1][0]-R[0][0],R[1][1]-R[0][1]).normalize(),V=new T.Vector2(R[5][0]-R[0][0],R[5][1]-R[0][1]);V.addScaledVector(U,-V.dot(U)).normalize();
 const W=(u,v)=>[R[0][0]+u*U.x+v*V.x,R[0][1]+u*U.y+v*V.y];
 const M=new T.Matrix4().makeBasis(new T.Vector3(-U.x,0,-U.y),new T.Vector3(0,1,0),new T.Vector3(-V.x,0,-V.y));M.setPosition(...toWorld(...R[0],0));
 const toLocal=p=>{const d=new T.Vector2(p[0]-R[0][0],p[1]-R[0][1]);return [d.dot(U),d.dot(V)]};
 const Ruv=R.map(toLocal);
 function mat(name,color,roughness,night,emit){
  const m=new T.MeshStandardMaterial({name,color,roughness,metalness:.02,side:T.DoubleSide});m.userData.night=night;m.userData.emit=emit;modeMats.push(m);return m
 }
 const pale=mat('Podium pale grey-white granite',0x909395,.77,0xf4dcad,.17),head=mat('Podium raised pale structural frame',0xb0b1aa,.71,0xf3dfa8,.23),roof=mat('Podium grey low flat roof',0x777e81,.88,0x927c5d,.05);
 const dark=mat('Podium deep glazing recess',0x1b282d,.82,0x263016,.04),trim=mat('Podium dark glazed transoms',0x65706b,.42,0x9cad82,.11);
 const glass=new T.MeshStandardMaterial({name:'Podium deep two-level reflective glazing',color:0x465b56,roughness:.24,metalness:.20,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});
 glass.onBeforeCompile=sh=>{
  sh.uniforms.podPhase=phase;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp,wn;').replace('#include <project_vertex>','#include <project_vertex>\nwp=position;wn=normal;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp,wn;uniform float podPhase;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n=normalize(wn),V=normalize(cameraPosition-wp),refl=reflect(-V,n);float fres=pow(1.-clamp(abs(dot(n,V)),0.,1.),4.);
    float hor=clamp(.65+.7*refl.y,0.,1.);vec3 d=mix(vec3(.055,.105,.115),vec3(.12,.17,.19),hor);
    vec3 no=mix(vec3(.007,.018,.018),vec3(.019,.032,.035),hor);
    vec3 col=mix(d,no,smoothstep(0.,1.,podPhase))*(.60+.45*fres);
    float lower=1.-smoothstep(15.,18.,wp.y);vec3 inside=vec3(.075,.112,.040)*lower;
    diffuseColor.rgb=col*.55;
   `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance=col*.55+inside*podPhase*.82;`);
 };
 glass.customProgramCacheKey=()=> 'map-podium-glazing-v6';
 function add(geo,m,world=true){if(world)geo.applyMatrix4(M);if(!gs.has(m))gs.set(m,[]);gs.get(m).push(geo);}
 function box(u,v,y,w,d,h,m){add(new T.BoxGeometry(w,h,d).translate(u,y,v),m);}
 function prism(path,y0,y1,m){const sh=new T.Shape(path.map(q=>new T.Vector2(q[0],-q[1])));const geo=new T.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.translate(0,y0,0);add(geo,m);}
 function plane(u0,u1,y0,y1,v,m){const a=[u0,y0,v],b=[u1,y0,v],c=[u1,y1,v],d=[u0,y1,v],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,m);}
 const u=FIT.u0,v=FIT.v0,w=FIT.w,d=FIT.d,lo=FIT.low,hi=FIT.hi;
 // Cut the corner's shallow glass recess rather than leaving a solid base
 // blocking the central frame. Every derived point checked against OSM.
 const notchDepth=v+d-.85,notchWidth=u+w+.22;
 const notch=[[0,notchDepth],[notchWidth,notchDepth],[notchWidth,0],...Ruv.slice(1)];
 for(const q of notch)if(!inside(...W(...q)))throw Error('Podium notch beyond mapped envelope');
 prism(notch,GROUND,lo,pale);
 // Main box near visible front corner: physically recessed two tall glazed
 // levels, pale side wall, strong lintel and two chunky edge piers.
 for(const q of [[u,v],[u+w,v],[u+w,v+d],[u,v+d]])if(!inside(...W(...q)))throw Error('Podium fitted frame outside map');
 box(u+w*.5,v+d-.65,(GROUND+hi)/2,w,1.3,hi-GROUND,pale);
 box(u+.67,v+d*.5,(GROUND+hi)/2,1.34,d,hi-GROUND,head);
 box(u+w-.67,v+d*.5,(GROUND+hi)/2,1.34,d,hi-GROUND,head);
 box(u+w*.5,v+d*.5,hi-.58,w,d,1.16,head);
 box(u+w*.5,v+d*.5,3.8,w,d,10.3,pale);
 // White front frame with glass 0.5m behind stone. A true dark interior
 // backing lies further inside, not a texture drawn on one huge wall.
 plane(u+1.35,u+w-1.35,8.95,hi-1.16,v+.50,glass);
 box(u+w*.5,v+d-.9,17.1,w-2.7,.3,16.3,dark);
 for(const y of [8.9,15.2,21.7,hi-1.16])box(u+w*.5,v+.27,y,w-2.7,.54,.27,trim);
 for(const x of [u+w*.5])box(x,v+.25,17.0,.13,.23,15.9,trim);
 // Small low flank openings observed: horizontal slit behind the taller
 // frame on the side adjacent to the existing vent, and separate short slit
 // on the south white wing. Solid bodies remain in their exact map footprint.
 const q=Ruv[5],L=Math.hypot(q[0],q[1]);
 for(const x of [12.5,20.0])if(x<L-1)box(-.07,x,15.3,.14,5.7,1.35,dark);
 const south=Ruv[1];if(south[0]>u+w+3)plane(u+w+1.7,south[0]-1.5,14.4,15.9,.05,dark);
 for(const [m,geos] of gs){const mixed=geos.some(x=>x.index===null)&&geos.some(x=>x.index!==null),src=mixed?geos.map(x=>x.index?x.toNonIndexed():x):geos,geo=mergeGeometries(src);if(!geo)throw Error('Podium incompatible geometry '+m.name);geo.computeBoundingSphere();g.add(new T.Mesh(geo,m));geos.forEach(q=>q.dispose());if(mixed)src.filter(q=>!geos.includes(q)).forEach(q=>q.dispose());}
 const metrics={id:ID,scope,fit:FIT,triangles:g.children.reduce((s,o)=>s+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0),drawCalls:g.children.length,conditionalFit:true,otherContextUnchanged:true};
 return {group:g,metrics,setMode(mode){const k=mode==='night'?1:mode==='dusk'?.48:0;phase.value=k;for(const m of modeMats){m.emissive.setHex(m.userData.night);m.emissiveIntensity=m.userData.emit*k;}}}
}

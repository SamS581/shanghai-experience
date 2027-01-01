// River Wing, Pudong Shangri-La. Reconstruct the existing OSM/native
// building as a coherent stone hotel, not a generic glass-covered block.
// Evidence: 2026 CC0 day and independently viewed night source 2; official hotel directory.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
import fit from './reference/pudong-riverwing-roof-fit-v8.json' with {type:'json'};
const ID='281580982',R=bundFrame.context.find(q=>q.id===ID).ring;
const B=-1.3671777817673387,OLD=94.13695747626664,OLDROOF=102.17443420590317;
const H=fit.worldRoofWallTopM,TOP=fit.worldCrestHeightM,S=fit.crestPlanScale;
const P=fit.footprintEN.map(q=>new T.Vector3(...toWorld(...q,B))),C=P.reduce((v,p)=>v.add(p),new T.Vector3()).multiplyScalar(.25);
function inside(e,s,tol=1.1){let hit=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)hit=!hit;}return hit}
export function suppressRiverWingNative(native){
 native.updateMatrixWorld(true);const v=new T.Vector3(),hide=[],plans=[];let partial=0,removed=0,orig=0,retained=0,attributes=true;
 const groups={'River hotel bays':{count:4,lo:B,hi:OLD},'Dark bronze cladding':{count:20,lo:OLD,hi:OLDROOF}};
 native.traverse(o=>{if(!o.isMesh||!o.material)return;const n=o.material.name,g=o.geometry,I=g.index,a=g.attributes.position;
 if(groups[n]){const k=groups[n];if(!I||I.count/3!==k.count||!o.visible)throw Error('River Wing unique native scope '+n);let lo=Infinity,hi=-Infinity;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());if(!inside(e,s))throw Error('River Wing unique scope out of map');lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}if(Math.abs(lo-k.lo)>.05||Math.abs(hi-k.hi)>.05)throw Error('River Wing elevation mismatch '+n);hide.push(o);}
 if(n!=='Distant unobserved bays')return;if(!I)throw Error('River Wing shared native geometry required');orig+=I.count/3;const keep=[];
 for(let k=0;k<I.count;k+=3){const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],q=ids.map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());return v.y>=B-.06&&v.y<=OLD+.06&&inside(e,s)});if(q.every(Boolean)){removed++;continue;}if(q.some(Boolean))partial++;keep.push(...ids)}
 retained+=keep.length/3;if(keep.length!==I.count){const c=g.clone();c.setIndex(keep);for(const [n,b] of Object.entries(g.attributes)){if(c.attributes[n].array.length!==b.array.length||!b.array.every((x,j)=>x===c.attributes[n].array[j]))attributes=false;}c.computeBoundingSphere();plans.push({o,c});}
 });
 if(hide.length!==2||plans.length!==1||removed!==12||partial||!attributes)throw Error('River Wing scope mismatch '+hide.length+'/'+removed+'/'+partial);
 hide.forEach(o=>o.visible=false);plans.forEach(({o,c})=>o.geometry=c);
 return {id:ID,uniqueWallTriangles:4,uniqueRoofTriangles:20,sharedTrianglesRemoved:removed,sharedOriginal:orig,sharedRetained:retained,partial,untouchedAttributes:attributes};
}
function stone(name,color,dark,gold,scale=1,coherent=false){
 const m=new T.MeshStandardMaterial({name,color,roughness:.80,metalness:.015,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});
 const phase={value:0};m.userData.phase=phase;
 m.onBeforeCompile=sh=>{sh.uniforms.rwPhase=phase;sh.uniforms.rwDark={value:dark};sh.uniforms.rwGold={value:gold};sh.uniforms.rwScale={value:scale};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rwP,rwN;').replace('#include <project_vertex>','#include <project_vertex>\nrwP=(modelMatrix*vec4(transformed,1.)).xyz;rwN=normalize(mat3(modelMatrix)*normal);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 rwP,rwN;uniform float rwPhase,rwDark,rwGold,rwScale;float rwHash(vec2 q){return fract(sin(dot(q,vec2(23.317,91.637)))*42131.253);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 n=abs(normalize(rwN));vec2 uv=vec2(n.x>n.z?rwP.z:rwP.x,rwP.y);if(n.y>.6)uv=rwP.xz;
 vec2 t=uv/vec2(1.48,.78)*rwScale;t.x+=.5*mod(floor(t.y),2.);vec2 f=fract(t);
 float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float seam=1.-smoothstep(.007,.009+min(.09,fwidth(t.x)),d);
 diffuseColor.rgb*=mix(.91,1.08,rwHash(floor(t)))*(1.-.13*seam);
 ${coherent?`float overcast=1.-smoothstep(.0,.32,rwPhase);float side=smoothstep(.53,.85,n.x);vec3 recol=mix(vec3(.85,.98,1.05)*.96,vec3(.72,.94,1.12)*.55,side);recol=mix(recol,vec3(.78,.92,.99)*.75,smoothstep(.30,.75,n.y));diffuseColor.rgb*=mix(vec3(1.),recol,overcast);`:''}
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 // Dark passive masonry, only the real upper architectural uplighting and
 // base wash are represented; no fake neon squares over the opaque stone.
 float upper=smoothstep(80.,101.,rwP.y);float base=exp(-max(0.,rwP.y)/10.);
 float bands=.70+.30*cos((rwP.x+rwP.z)*.30)*cos((rwP.x+rwP.z)*.30);
 vec3 amber=vec3(.69,.33,.083)*rwGold*(.18+.82*upper)*bands;
 vec3 earth=${coherent?'vec3(.025,.018,.019)':'vec3(.032,.016,.009)'}*rwDark;
 totalEmissiveRadiance=(earth+amber+vec3(.21,.091,.022)*base*rwGold)*smoothstep(.12,1.,rwPhase);
 `);
 };m.customProgramCacheKey=()=> 'rw-stone-v8-'+name+'-'+coherent;return m;
}
function glass(name,phase,upper=false,lit=false,coherent=false){const m=new T.MeshStandardMaterial({name,color:0x435260,roughness:.21,metalness:.28,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});m.onBeforeCompile=sh=>{
 sh.uniforms.rwPhase=phase;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rwP,rwN;varying vec2 rwUV;').replace('#include <project_vertex>','#include <project_vertex>\nrwP=(modelMatrix*vec4(transformed,1.)).xyz;rwN=normalize(mat3(modelMatrix)*normal);rwUV=uv;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 rwP,rwN;varying vec2 rwUV;uniform float rwPhase;').replace('#include <color_fragment>',`#include <color_fragment>
 vec3 n=normalize(rwN),v=normalize(cameraPosition-rwP),ref=reflect(-v,n);float fres=.20+.80*pow(1.-clamp(abs(dot(n,v)),0.,1.),3.0);
 vec3 day=mix(vec3(.026,.05,.077),vec3(.115,.153,.187),clamp(.65+ref.y*.8,0.,1.));vec3 dark=day*.10;
 diffuseColor.rgb=mix(day,dark,smoothstep(.04,.9,rwPhase))*(.50+.70*fres)*${coherent?'vec3(1.0,.90,.76)':'vec3(1.)'};
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float f=clamp(rwUV.y,0.,1.),u=clamp(rwUV.x,0.,1.);float side=smoothstep(.02,.13,min(u,1.-u));
 float warmShade=.48+.43*smoothstep(.08,.75,f);float curtain=.70+.30*cos(u*18.)*cos(u*18.);
 vec3 inside=${lit?(coherent?'vec3(2.05,.99,.25)*(.80+.18*warmShade)*side*(.92+.08*curtain)':'vec3(.85,.44,.10)*warmShade*side*curtain'):'vec3(.015,.021,.028)'};
 float k=smoothstep(.19,.90,rwPhase);totalEmissiveRadiance=diffuseColor.rgb*(1.-k)*.22+inside*k*${upper?'.78':'1.0'};
 `);
 };m.customProgramCacheKey=()=> 'rw-glass-v8-'+name+'-'+coherent;return m;}
export async function addRiverWingV8(scene,native,{signURL='./private-assets/pudong-riverwing-sign-v8.png',coherent=false}={}){
 const scope=suppressRiverWingNative(native),root=new T.Group();root.name='Pudong Shangri-La original River Wing source-conditioned reconstruction';scene.add(root);
 const phase={value:0},gs=new Map(),modeMats=[],signMats=[];let windows=0,upperWindows=0;
 function put(g,m){if(!gs.has(m))gs.set(m,[]);gs.get(m).push(g)}
 function surf(a,b,c,d,m,uv=[0,0,1,0,1,1,0,1]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a.toArray(),...b.toArray(),...c.toArray(),...d.toArray()],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();put(g,m)}
 function ring(p,h,scale=1){return p.map(a=>C.clone().lerp(a,scale).setY(h))}
 function cap(p,h,m){const q=ring(p,h),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(v=>v.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();put(g,m)}
 function connect(a,b,m){for(let j=0;j<a.length;j++){let i=(j+1)%a.length;surf(a[j],a[i],b[i],b[j],m)}}
 const sm=(name,color,dark,gold,scale=1)=>{const m=stone(name,color,dark,gold,scale,coherent);modeMats.push(m);return m};
 const wall=sm('River Wing warm brown masonry',0x88695b,1,.045),piers=sm('River Wing broad stone corner pilasters',0x916d58,1,.24),trim=sm('River Wing thin stone cornices',0x92725e,1,.35),upperTrim=sm('River Wing roof cornice warm grazing lights',0xa18564,1,.67),reveal=sm('River Wing dark masonry window reveal',0x59483f,.5,.005),roof=sm('River Wing sloping warm roof',0x806454,1,.84,0.65);
 const roofCap=sm('River Wing dark roof crest',0x554b44,.4,.06),frame=sm('River Wing recessed metal sash',0x393e3b,.3,.04),signBack=sm('River Wing dark sign backplate',0x3c3028,.34,.08);
 const dark=glass('River Wing unlit dark guest glazing',phase,false,false,coherent),lit=glass('River Wing warm guest windows',phase,false,true,coherent),topGlass=glass('River Wing recessed tall crown glazing',phase,true,false,coherent),topLit=glass('River Wing illuminated upper glazing',phase,true,true,coherent);
 const tex=await new T.TextureLoader().loadAsync(signURL);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 function sign(name){const mat=new T.MeshBasicMaterial({name,color:0x493c2b,map:tex,alphaTest:coherent?.035:.5,side:T.DoubleSide,transparent:coherent,depthWrite:!coherent,polygonOffset:coherent,polygonOffsetFactor:-2,polygonOffsetUnits:-4});signMats.push(mat);return mat}
 const signH=sign('River Wing factual English lettering'),signV=sign('River Wing vertical Chinese lettering');
 const hash=(i,j,s)=>{let x=Math.sin(i*28.82+j*47.13+s*91.81)*41321.93;return x-Math.floor(x)};
 // Exact previous plan rather than a new translation. Faces 0 and 1 are
 // seen in both photos. Hidden 2 and 3 have a restrained inferred continuation.
 for(let k=0;k<4;k++){
   const A=P[k],Q=P[(k+1)%4],D=Q.clone().sub(A),L=D.length(),u=D.clone().normalize(),n=new T.Vector3(u.z,0,-u.x);if(n.dot(A.clone().sub(C))<0)n.negate();
   const at=(x,y,d=0)=>A.clone().addScaledVector(u,x).addScaledVector(n,d).setY(y);
   const face=(x0,x1,y0,y1,d,m,uv)=>{if(x1-x0<.0001||y1-y0<.0001)return;surf(at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d),m,uv)};
   const revealRect=(x0,x1,y0,y1,d0,d1,m)=>{surf(at(x0,y0,d0),at(x0,y0,d1),at(x0,y1,d1),at(x0,y1,d0),m);surf(at(x1,y0,d1),at(x1,y0,d0),at(x1,y1,d0),at(x1,y1,d1),m);surf(at(x0,y0,d0),at(x1,y0,d0),at(x1,y0,d1),at(x0,y0,d1),m);surf(at(x0,y1,d1),at(x1,y1,d1),at(x1,y1,d0),at(x0,y1,d0),m);};
   const from=(k===0? .18:.10)*L,to=(k===0?.78:.90)*L,N=k===0?6:k===1?6:Math.round((to-from)/5),dw=(to-from)/N;
   const bottom=2.2,top=86.4,rows=22,dy=(top-bottom)/rows;
   face(0,L,B,bottom,0,wall);face(0,from,bottom,top,.26,piers);face(to,L,bottom,top,.26,piers);
   for(let j=0;j<rows;j++){const lo=bottom+j*dy,hi=lo+dy,winLo=lo+dy*(coherent?.26:.32),winHi=lo+dy*.79;
      face(from,to,lo,winLo,0,wall);face(from,to,winHi,hi,0,wall);
      for(let i=0;i<N;i++){const x=from+i*dw+dw*.50,ww=Math.min(coherent?2.0:1.65,dw*(coherent?.42:.37)),l=x-ww/2,r=x+ww/2;
        face(from+i*dw,l,winLo,winHi,0,wall);face(r,from+(i+1)*dw,winLo,winHi,0,wall);
        revealRect(l,r,winLo,winHi,0,-.36,reveal);
        if(coherent){
         // The frame is four disjoint bands. No full hidden coplanar frame
         // surface underneath the glass; depth at river distance is stable.
         const q=.065,d=-.36;
         face(l,l+q,winLo,winHi,d,frame);face(r-q,r,winLo,winHi,d,frame);
         face(l+q,r-q,winLo,winLo+q,d,frame);face(l+q,r-q,winHi-q,winHi,d,frame);
         face(l+q,r-q,winLo+q,winHi-q,d,hash(i,j,k)<.38?lit:dark);
        }else {face(l,r,winLo,winHi,-.357,frame);face(l+.065,r-.065,winLo+.07,winHi-.065,-.349,hash(i,j,k)<.30?lit:dark);}
        windows++;
        // Low stone sill and very fine horizontal sash; preserve true recess.
        face(l-.08,r+.08,winLo-.12,winLo-.025,.08,trim);
      }
   }
   // Two actual darker horizontal moulding lines on the crown base.
   face(0,L,top,top+.5,.50,trim);face(0,L,top+.5,top+1.15,.22,wall);face(0,L,top+1.15,top+1.45,.46,trim);
   const lower=top+1.45,high=H-2.7;
   face(0,from,lower,high,.31,piers);face(to,L,lower,high,.31,piers);
   for(let i=0;i<N;i++){const ll=from+i*dw,rr=ll+dw,side=.14*dw,l=ll+side,r=rr-side;face(ll,l,lower,high,.27,upperTrim);face(r,rr,lower,high,.27,upperTrim);
    revealRect(l,r,lower,high,.26,-.44,reveal);
    if(coherent){face(l,l+.09,lower,high,-.44,frame);face(r-.09,r,lower,high,-.44,frame);}
    else face(l,r,lower,high,-.43,topGlass);
    for(let j=0;j<3;j++){
      const a=lower+(high-lower)*j/3,b=lower+(high-lower)*(j+1)/3,bot=a+.18,tt=b-.22;
      if(coherent){face(l+.09,r-.09,a,bot,-.44,frame);face(l+.09,r-.09,tt,b,-.44,frame);face(l+.09,r-.09,bot,tt,-.44,hash(i,j,k+7)<.48?topLit:topGlass);}
      else{face(l+.08,r-.08,bot,tt,-.418,hash(i,j,k+7)<.48?topLit:topGlass);face(l,r,tt,tt+.22,-.19,frame);}
      upperWindows++;
    }
   }
   face(0,L,H-2.7,H-1.6,.38,trim);face(0,L,H-1.6,H-.72,.52,upperTrim);face(0,L,H-.72,H,.64,upperTrim);
   // Actual broad dark band beside the window field and upright Chinese letters.
   if(k===0){const x=to+.27*(L-to),w=Math.min(3.0,(L-to)*.56),y0=70.,y1=85.0;face(x-w/2,x+w/2,y0,y1,coherent?.48:.274,signV,[.75,0,1,0,1,1,.75,1]);}
   // Sloped roof sign, physically aligned to the roof facet with a solid dark plaque.
   if(k===0||k===1){const a=P[k],b=P[(k+1)%4],ra=C.clone().lerp(a,S).setY(TOP),rb=C.clone().lerp(b,S).setY(TOP),baseA=a.clone().setY(H),baseB=b.clone().setY(H);
     const rr=(x,t,d)=>baseA.clone().lerp(baseB,x).lerp(ra.clone().lerp(rb,x),t).addScaledVector(n,d);
     const x0=.28,x1=.75,t0=.09,t1=.45;surf(rr(x0-.018,t0-.028,.09),rr(x1+.018,t0-.028,.09),rr(x1+.018,t1+.028,.09),rr(x0-.018,t1+.028,.09),signBack);
     surf(rr(x0,t0,coherent?.35:.13),rr(x1,t0,coherent?.35:.13),rr(x1,t1,coherent?.35:.13),rr(x0,t1,coherent?.35:.13),signH,[0,.50,.75,.50,.75,.75,0,.75]);
   }
 }
 connect(ring(P,H),ring(P,TOP,S),roof);cap(ring(P,TOP,S),TOP,roofCap);
 // The old roof/capped walls were incomplete, but the new envelope remains
 // bounded by that exact footprint. Low mapped podium coping untouched.
 for(const [m,g] of gs){const geo=mergeGeometries(g);if(!geo)throw Error('River Wing merge failure '+m.name);geo.computeBoundingSphere();root.add(new T.Mesh(geo,m));g.forEach(q=>q.dispose())}
 const metrics={id:ID,scope,nativePlanRetained:true,worldHeight:H,crestHeight:TOP,sourceFitMedianPx:fit.medianPx,guestWindowCount:windows,upperWindowCount:upperWindows,triangles:root.children.reduce((s,o)=>s+o.geometry.index.count/3,0),drawCalls:root.children.length,hiddenSidesInferred:true,coherentGlazing:coherent};
 return {group:root,metrics,setMode(mode){const k=mode==='night'?1:mode==='dusk'?.48:0;phase.value=k;modeMats.forEach(m=>m.userData.phase.value=k);for(const m of signMats){m.color.setRGB(...(mode==='day'?[.36,.31,.25]:mode==='dusk'?[.97,.49,.11]:[3.0,1.50,.28]))}}}
}

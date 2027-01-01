import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {worldEN} from './heritage-geometry.js';
import road from './reference/bund-heritage-road.json' with {type:'json'};
import road3 from './reference/bund-heritage-road-v3.json' with {type:'json'};
// Diagnostic surface only: OSM centerlines/edge paths, not a measured elevation mesh.
export function createHeritageGround(scene,path,{wet=true,block3=false,street=null}={}){
 const loader=new T.TextureLoader();
 function pbr(color,id,rough,repeat,metal=0){
  const m=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});m.userData.repeat=repeat;
  for(const [key,f] of [['map','color'],['normalMap','normal'],['roughnessMap','roughness']]){
   const t=loader.load(path+'/'+id+'_'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
   if(key==='map')t.colorSpace=T.SRGBColorSpace;m[key]=t;
  }
  m.normalScale.set(.44,.44);return m;
 }
 const pavement=pbr(0xc9cdd0,'pavement_03',.58,2.4,.06),promenade=pbr(0xc7c8c8,'granite_tile_04',.57,2.75,.06),curb=pbr(0x9d9790,'granite_tile_04',.81,1.35), asphalt=pbr(0x85888c,'clean_asphalt',.72,5.0,.07);
 const land=new T.MeshStandardMaterial({color:0x565c55,roughness:.92}),green=new T.MeshStandardMaterial({color:0x344c38,roughness:.95});
 const line=new T.MeshStandardMaterial({color:0xc2c3bd,roughness:.8}),yellow=new T.MeshStandardMaterial({color:0xc9a759,roughness:.81});
 const rows=(block3?road3:road).rows.filter(r=>r.slice(1).every(Number.isFinite)).map(r=>street?[...r.slice(0,3),street.edge(r[0],r[3],r[4]),...r.slice(4)]:r);
 const batches=new Map();
 function add(m,g){let x=batches.get(m)||[];x.push(g);batches.set(m,x);}
 function strip(m,left,right,y){
  let P=[],U=[],I=[];const repeat=m.userData.repeat||1;
  for(const r of rows){const yy=typeof y==='function'?y(r):y;const a=worldEN(left(r),r[0],yy),b=worldEN(right(r),r[0],yy);P.push(...a.toArray(),...b.toArray());U.push(a.x/repeat,a.z/repeat,b.x/repeat,b.z/repeat);}
  for(let i=0;i<rows.length-1;i++){const j=i*2;I.push(j,j+2,j+1,j+1,j+2,j+3);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  // West-to-east handedness ensures upward normals regardless of source coordinate sign.
  if(g.attributes.normal.getY(0)<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.computeVertexNormals();}
  add(m,g.toNonIndexed());
 }
 const W=r=>Math.min(r[5],r[6])-3.65,E=r=>Math.max(r[5],r[6])+3.65,C=r=>(r[5]+r[6])/2;
 const low=(d=0)=>r=>(street?street.grade(r[0]):0)+d;
 strip(land,r=>-250,r=>street?r[3]:r[2],low(-.13));
 strip(pavement,r=>W(r)-8,r=>W(r)-.10,low(.04));
 strip(asphalt,W,E,low(-.009));
 strip(curb,r=>W(r)-.30,W,low(.085));strip(curb,E,r=>E(r)+.30,low(.085));
 strip(pavement,r=>E(r)+.30,r=>r[3],low(.045));
 strip(promenade,r=>r[3],r=>r[4],0);
 // Where the source mapped edge lies landward of the actual walk corridor,
 // represent the observed separation as low planted border (not exact plant species/layout).
 if(!street)strip(green,r=>Math.min(r[1],r[3]),r=>Math.max(r[1],r[3]),.024);
 if(street){const wall=new T.MeshStandardMaterial({color:street.highQuality?0x77736a:0x8c8173,roughness:.85,side:T.DoubleSide});const pts=[],ix=[];for(let r of rows){let e=r[3],s=r[0];pts.push(...worldEN(e,s,street.grade(s)-.10).toArray(),...worldEN(e,s,.28).toArray());}for(let i=0;i<rows.length-1;i++){let j=2*i;ix.push(j,j+2,j+1,j+1,j+2,j+3)}let gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pts,3));gg.setIndex(ix);gg.computeVertexNormals();add(wall,gg.toNonIndexed());strip(curb,r=>r[3]-.24,r=>r[3]+.28,street.highQuality?.08:.29);}
 strip(yellow,r=>C(r)-.12,r=>C(r)-.045,low(.007));strip(yellow,r=>C(r)+.045,r=>C(r)+.12,low(.007));
 function interp(s,k){let i=rows.findIndex(r=>r[0]>=s);if(i<=0)return rows[Math.max(i,0)][k];const a=rows[i-1],b=rows[i];const t=(s-a[0])/(b[0]-a[0]);return a[k]*(1-t)+b[k]*t;}
 function rect(m,x,s,w,l,y,upper=false){let g=new T.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);const p=worldEN(x,s,y+(street&&!upper?street.grade(s):0));g.translate(p.x,p.y,p.z);if(m.userData.metricStripe){const a=g.attributes.position,uv=g.attributes.uv;for(let j=0;j<a.count;j++)uv.setXY(j,a.getX(j)/.8,a.getZ(j)/.8);}add(m,g);}
 for(let s=rows[0][0]+2;s<rows.at(-1)[0]-2;s+=8){for(const k of [5,6])rect(line,interp(s,k),s,.105,3.8,.010);}
 if(street?.highQuality){
   const stripe=new T.MeshStandardMaterial({color:0x646363,roughness:.84});stripe.userData.metricStripe=true;
   for(const [key,f] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){let t=loader.load(path+'/street-seat-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(key==='map')t.colorSpace=T.SRGBColorSpace;stripe[key]=t;}stripe.normalScale.set(.26,.26);for(let s=-6;s<76;s+=8.2){let a=interp(s,3),b=interp(s,4);rect(stripe,(a+b)/2,s,b-a,.40,.015,true);}
   for(let s=165;s<261;s+=8.2){let a=interp(s,3)+.45,b=interp(s,4);rect(stripe,(a+b)/2,s,b-a,.40,.015,true);}
 }
 // East Nanjing mouth at root station south coordinate -132.594m; inferred zebra
 // alignment across mapped north/south carriageway, not a measured exact strip pattern.
 const crossS=-132.594;
 for(let s=crossS-2.1;s<crossS+2.2;s+=.7){const a=Math.min(interp(s,5),interp(s,6))-3.65,b=Math.max(interp(s,5),interp(s,6))+3.65;rect(line,(a+b)/2,s,b-a,.40,.012);}
 // Practical river-side lamps/traffic poles not embellished beyond simple poles,
 // intentionally absent from geometry claim until surveyed.
 // One shared planar reflection pass, restricted to road + promenade. This is the
 // translated scene rendered in a mirrored camera, not a city-image decal.
 if(wet){
   const wetPieces=[...(street?[]:(batches.get(asphalt)||[])),...(batches.get(promenade)||[])].map(g=>{
     const h=g.clone(),p=h.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,0);h.rotateX(Math.PI/2);return h;
   });
   const geom=mergeGeometries(wetPieces,false);
   const shader={
    name:'WetHeritageReflector',
    uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
    vertexShader:`
      uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vWorld;
      void main(){vUv=textureMatrix*vec4(position,1.0);vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      uniform vec3 color;uniform sampler2D tDiffuse;varying vec4 vUv;varying vec3 vWorld;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
      void main(){
       vec2 q=vUv.xy/vUv.w;
       float noise=n2(vWorld.xz*.52)*.64+n2(vWorld.xz*1.9)*.26+n2(vWorld.xz*11.)*.10;
       float wetness=smoothstep(.35,.76,noise);
       vec2 pert=vec2(n2(vWorld.xz*4.4),n2(vWorld.zx*5.7))-.5;
       q+=pert*.010*(1.1-wetness);
       vec3 r=texture2D(tDiffuse,q).rgb*.40;
       r+=(texture2D(tDiffuse,q+vec2(.003,0.)).rgb+texture2D(tDiffuse,q-vec2(.003,0.)).rgb+texture2D(tDiffuse,q+vec2(0.,.004)).rgb+texture2D(tDiffuse,q-vec2(0.,.004)).rgb)*.15;
       float facing=abs(normalize(cameraPosition-vWorld).y),fresnel=.07+.93*pow(1.-facing,3.8);
       float a=clamp((.015+.37*wetness)*fresnel,0.,.31);
       gl_FragColor=vec4(r*color,a);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`
   };
   const mirror=new Reflector(geom,{textureWidth:512,textureHeight:384,multisample:0,clipBias:.0016,shader,color:0xbbc5d3});
   mirror.rotation.x=-Math.PI/2;mirror.position.y=.018;mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=10;mirror.name='wet-ground-actual-mirrored-view';
   scene.add(mirror);
 }
 const g=new T.Group();g.name='heritage-ground-prototype';
 for(const [m,arr] of batches){if(!arr.length)continue;const mesh=new T.Mesh(mergeGeometries(arr,false),m);mesh.receiveShadow=true;g.add(mesh);}
 scene.add(g);
 const posts=new T.Group(),metal=new T.MeshStandardMaterial({color:0x31383c,roughness:.36,metalness:.67}),cap=new T.MeshStandardMaterial({color:0xb8bfc3,roughness:.27,metalness:.83});
 const bollards=[];
 // A permanent curbside bollard typology visible in the 2025 Peace/Bank/Palace
 // reference photos. Positions are bounded approximate frontage placements.
 for(let s=-211;s<=(block3?244:-95);s+=3.1){if(Math.abs(s-crossS)<5.5||block3&&s>-94&&s<43)continue;const e=Math.min(interp(s,5),interp(s,6))-4.9;bollards.push(worldEN(e,s,street?street.grade(s):0));}
 const bodies=new T.InstancedMesh(new T.CylinderGeometry(.085,.096,.88,12),metal,bollards.length),tops=new T.InstancedMesh(new T.CylinderGeometry(.093,.093,.13,12),cap,bollards.length);
 for(let i=0;i<bollards.length;i++){const p=bollards[i];bodies.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y+.44,p.z));tops.setMatrixAt(i,new T.Matrix4().makeTranslation(p.x,p.y+.84,p.z));}
 bodies.castShadow=tops.castShadow=true;posts.add(bodies,tops);
 // Curved street-light arms, approximated from photo morphology; no invented signage.
 for(let s of (block3?[-209,-169,-130,-96,62,104,144,184,224]:[-209,-169,-130,-96])){if(street?.highQuality&&s> -45&&s<86)continue;const e=Math.min(interp(s,5),interp(s,6))-5.65,p=worldEN(e,s,street?street.grade(s):0);
   const pole=new T.Mesh(new T.CylinderGeometry(.07,.14,7.4,12),metal);pole.position.copy(p).add(new T.Vector3(0,3.7,0));pole.castShadow=true;posts.add(pole);
   const curve=new T.CatmullRomCurve3([p.clone().add(new T.Vector3(0,6.65,0)),p.clone().add(new T.Vector3(-.25,7.1,0)),p.clone().add(new T.Vector3(-1.0,7.40,0)),p.clone().add(new T.Vector3(-1.7,7.42,0))]);
   const arm=new T.Mesh(new T.TubeGeometry(curve,16,.061,8,false),metal);posts.add(arm);
   const lum=new T.Mesh(new T.BoxGeometry(.52,.11,.21),new T.MeshStandardMaterial({color:0xededcf,roughness:.33,emissive:0xffe6a4,emissiveIntensity:1.55}));lum.position.copy(curve.getPoint(1));posts.add(lum);
 }
 scene.add(posts);return g;
}

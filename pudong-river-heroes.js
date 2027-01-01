// Source-informed physical geometry for two important waterfront silhouettes.
// Geometry and dimensions from OSM fitted arcs and MAP's published hall dimensions.
// Heights/material response not surveyed; no panorama projection. See docs.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld} from './bund-frame.js'
const p=(e,s,h)=>new T.Vector3(...toWorld(e,s,h))
const mat=(name,color,roughness=.55,metalness=.1,night=0,emit=0)=>{const m=new T.MeshStandardMaterial({name,color,roughness,metalness});m.userData.night=night;m.userData.emit=emit;return m}
export function addRiverHeroes(scene,{architecture2=false}={}){
 const g=new T.Group();g.name='Convention Centre and MAP source-bounded geometry';scene.add(g)
 const all=[];const hero2Phase={value:0};
 function make(geo,m,pos){const o=new T.Mesh(geo,m);o.position.copy(pos);o.name=m.name;g.add(o);all.push(o);return o}
 const stone=mat('convention stone cream',0xc6bdb0,.7,0,0xcca0d5,.13);
 const stoneLit=mat('convention pink-lit stone columns',0xd2c7ba,.63,.03,0xcfa2dc,.4)
 const glass=mat('convention tall ribbon windows',0x375355,.25,.3,0x3e333b,.5)
 const frame=mat('convention metal glazing ribs',0x929e97,.35,.55,0x729f8a,.27)
 const globe=mat('convention translucent globe envelope',0x426b67,.32,.5,0xa4e4c3,.58)
 globe.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSphere;').replace('#include <project_vertex>','#include <project_vertex>\nvSphere=normalize(position);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSphere;float hashGrid(vec2 p){return fract(sin(dot(p,vec2(23.41,91.27)))*42351.17);}')
  .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n=normalize(vSphere);float lat=asin(n.y),lon=atan(n.z,n.x);
    vec2 grid=vec2(lon*10.1859,(lat+1.57)*12.1);
    float h=hashGrid(floor(grid));vec2 f=fract(grid);
    float rib=1.-smoothstep(.035,.12,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    diffuseColor.rgb=mix(diffuseColor.rgb*(.62+.51*h),vec3(.11,.15,.13),rib);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float band=smoothstep(.15,.43,fract(grid.y))*(1.-smoothstep(.65,.94,fract(grid.y)));
    float strength=.13+.87*step(.40,h);totalEmissiveRadiance*=band*strength*(1.-rib*.8);`)
 };globe.customProgramCacheKey=()=> 'source-convention-globe-v1'
 if(architecture2){
  // Actual curved glazing has strong horizontal interior floor strip
  // illumination, not isolated random dots. The reflected sky and floor
  // zones are analytic; real source screen patterns are not copied.
  const prior=globe.onBeforeCompile;
  globe.onBeforeCompile=(sh,r)=>{
   prior(sh,r);sh.uniforms.hero2Phase=hero2Phase;
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float hero2Phase;')
    .replace('float strength=.13+.87*step(.40,h);totalEmissiveRadiance*=band*strength*(1.-rib*.8);',`
      float level=fract((lat+1.57)*4.85);
      float floorRibbon=smoothstep(.03,.13,level)*(1.-smoothstep(.20,.35,level));
      float tenancy=.38+.62*hashGrid(vec2(floor(lon*4.8),floor((lat+1.57)*4.85)));
      vec3 interior=mix(vec3(.29,.50,.40),vec3(.69,.75,.56),floorRibbon)*tenancy;
      totalEmissiveRadiance=interior*hero2Phase*(.14+.52*floorRibbon)*(1.-rib*.82);
    `);
  };
  globe.customProgramCacheKey=()=> 'source-convention-globe-v2';
 }

 const rim=mat('convention foundation ring',0xafa99b,.55,.3,0xd3c2a2,.18)
 // Radius from least-squares circles fitted to OSM ring vertices 3..18 / 25..34,
 // respectively. Vertical installation inferred from source photos, not surveyed.
 for(const [e,s,r,h] of [[613.5745,-247.3952,25.712,27.0],[540.0019,-147.2587,21.1915,22.0]]){
   const centre=p(e,s,h)
   const ball=make(new T.SphereGeometry(r,80,48),globe,centre)
   // Physically modeled elongated latitude and longitude steel mullions,
   // with continuous geometry around the globe, no screen-facing billboards.
   for(let i=1;i<15;i++){
     const a=-Math.PI/2+i*Math.PI/15,rr=r*Math.cos(a)
     const ring=make(new T.TorusGeometry(rr,.085,5,80),frame,centre.clone().add(new T.Vector3(0,r*Math.sin(a),0)));ring.rotation.x=Math.PI/2
   }
   for(let i=0;i<24;i++){const mer=make(new T.TorusGeometry(r,.072,5,72),frame,centre);mer.rotation.y=i*Math.PI/24;}
   const base=make(new T.CylinderGeometry(r*.87,r*.915,3.8,64),rim,p(e,s,4.2))
   make(new T.CylinderGeometry(r*.92,r*.92,.8,64),stone,p(e,s,7.0))
 }
 // Curved riverside main hall, following the arc between the two map lobes.
 // Approximate height and count from the distinct colonnade in 2026 reference.
 const edge=[[579.12,-241.74],[558.28,-223.36],[543.99,-204.26],[534.8,-185.15],[530.6,-166.24]]
 const wallTop=31,base=1.5
 function segment(a,b,h,centerHeight,depth,m,offset=0){
  let A=p(...a,centerHeight),B=p(...b,centerHeight);const d=B.clone().sub(A),n=new T.Vector3(d.z,0,-d.x).normalize();if(n.x<0)n.negate()
  const o=make(new T.BoxGeometry(d.length(),h,depth),m,A.clone().add(B).multiplyScalar(.5).addScaledVector(n,offset));o.rotation.y=-Math.atan2(d.z,d.x);return {o,d,n,A,B}
 }
 for(let i=0;i<edge.length-1;i++){
   const a=edge[i],b=edge[i+1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const N=Math.max(2,Math.round(L/6.1))
   let wall=segment(a,b,wallTop-base,(wallTop+base)/2,.85,stone,.15)
   // Vertical glazed panels between cream stone columns; two cornices are
   // physical geometry providing actual parallax and depth.
   for(let j=0;j<N;j++){
     const t=(j+.5)/N;const mid=wall.A.clone().lerp(wall.B,t).addScaledVector(wall.n,.74);mid.y=toWorld(0,0,16.2)[1]
     const panelW=L/N*.69;
     if(!architecture2){const panel=make(new T.BoxGeometry(panelW,21.5,.20),glass,mid);panel.rotation.y=wall.o.rotation.y;}
     else {
       // The actual old convention hall has narrow arched glazed bays.
       // Physically distinct curved head, pale surround and long metal grid.
       glass.side=T.DoubleSide;stoneLit.side=T.DoubleSide;frame.side=T.DoubleSide;
       const W=panelW,H=21.5,R=W*.5,baseY=-H*.5,spring=H*.5-R;
       const shape=new T.Shape();shape.moveTo(-R,baseY);shape.lineTo(R,baseY);shape.lineTo(R,spring);
       shape.absarc(0,spring,R,0,Math.PI,false);shape.closePath();
       const panel=make(new T.ShapeGeometry(shape,16),glass,mid);panel.rotation.y=wall.o.rotation.y;
       // Ring of stone voussoirs, separate from the recessed glass plane.
       const rimW=.19,outer=new T.Shape();
       outer.moveTo(-R-rimW,spring);outer.absarc(0,spring,R+rimW,Math.PI,0,true);
       outer.lineTo(R,spring);outer.absarc(0,spring,R,0,Math.PI,false);outer.closePath();
       const arch=make(new T.ShapeGeometry(outer,16),stoneLit,mid.clone().addScaledVector(wall.n,.20));arch.rotation.y=wall.o.rotation.y;
       for(const off of [-R+.1,R-.1]){
        const v=make(new T.BoxGeometry(.20,H-R,.22),stoneLit,mid.clone().addScaledVector(wall.d.clone().normalize(),off).addScaledVector(wall.n,.21));v.position.y-=R*.5;v.rotation.y=wall.o.rotation.y;
       }
       for(const off of [-W*.25,0,W*.25]){
        const v=make(new T.BoxGeometry(.11,H-R-.18,.11),frame,mid.clone().addScaledVector(wall.d.clone().normalize(),off).addScaledVector(wall.n,.16));v.position.y-=R*.5;v.rotation.y=wall.o.rotation.y;
       }
       for(const h of [-6.0,-1.7,2.4,6.6]){const v=make(new T.BoxGeometry(W,.11,.14),frame,mid.clone().addScaledVector(wall.n,.16));v.position.y+=h;v.rotation.y=wall.o.rotation.y;}
     }
     
     const col=make(new T.CylinderGeometry(.68,.82,22,12),stoneLit,mid.clone().addScaledVector(wall.n,.25).addScaledVector(wall.d.clone().normalize(),-L/N*.46))
     col.position.y=toWorld(0,0,16.1)[1]
     for(const z of [5.0,27.2]){const cap=make(new T.BoxGeometry(1.75,.65,1.35),stoneLit,col.position.clone());cap.position.y=toWorld(0,0,z)[1];cap.rotation.y=wall.o.rotation.y}
   }
   for(const H of [3.8,28.2,30.5,31.0])segment(a,b,.72,H,2.4,stoneLit,.40)
   // Deep continuous solid roof slab behind the river-facing cornice. Not an interior.
   segment(a,b,2.0,30.3,17.5,stone,-7.2)
 }
 // MAP published halls: 53 m x 6 m and 53 m x 11 m; measured facing wall
 // from OSM contour 513.87/-87.79 to 514.13/-33.26. Existing solid behind.
 const ma=[513.87,-87.79],mb=[514.13,-33.26]
 const granite=mat('MAP white granite',0xdad7ce,.45,.02,0xc9d2cc,.20)
 const blueHall=mat('MAP mirror hall source blue LED wash',0x527a90,.16,.54,0x91ddff,1.4)
 const lowerHall=mat('MAP lower mirror hall',0x6d8d97,.24,.52,0xa9d2d3,.54)
 const mullion=mat('MAP structural mullion',0x9ea7a4,.38,.55,0x7d95a2,.18)
 if(architecture2){
   // The actual west display is set within two monumental glass halls.
   // Source-supported cyan-blue and pale gallery light, deliberately
   // generated abstract light field rather than a copied artwork.
   blueHall.userData.emit=.92;blueHall.roughness=.24;
   lowerHall.userData.emit=.39;
   for(const [m,mode] of [[blueHall,1],[lowerHall,0]]){
     m.onBeforeCompile=sh=>{
       sh.uniforms.hero2Phase=hero2Phase;sh.uniforms.mapHall={value:mode};
       sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vMAPUV;varying vec3 vMAPPos;')
       .replace('#include <project_vertex>','#include <project_vertex>\nvMAPUV=uv;vMAPPos=(modelMatrix*vec4(transformed,1.)).xyz;');
       sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMAPUV;varying vec3 vMAPPos;uniform float hero2Phase,mapHall;')
       .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       float ux=vMAPUV.x,vy=vMAPUV.y;
       float edge=smoothstep(.035,.075,ux)*(1.-smoothstep(.925,.965,ux))*smoothstep(.08,.15,vy)*(1.-smoothstep(.86,.95,vy));
       float intensity=.73+.14*sin(ux*12.566+.4*sin(vy*9.))+.07*sin(ux*63.);
       vec3 blue=vec3(.08,.38,.72),pale=vec3(.58,.79,.78);
       float field=smoothstep(.10,.30,vy)*smoothstep(.10,.22,ux)*(1.-smoothstep(.78,.93,ux));
       if(mapHall>.5){totalEmissiveRadiance=mix(blue*.36,mix(blue,pale,field)*intensity,edge)*hero2Phase;}
       else {float interior=.52+.48*sin(56.5*ux)*sin(56.5*ux);totalEmissiveRadiance*=interior*(.42+.58*edge);}
       `);
     };m.customProgramCacheKey=()=> 'map-hall-source-v2-'+mode;
   }
 }

 // Per official source, exact internal hall height not overall facade dimensions.
 const A=ma.map((v,i)=>v+(mb[i]-v)*.014),B=ma.map((v,i)=>v+(mb[i]-v)*.986)
 const glassTop=segment(A,B,11,19.1,.20,blueHall,1.15)
 const glassBottom=segment(A,B,6,8.8,.20,lowerHall,1.15)
 for(const [h,y] of [[1.1,5.25],[1.2,12.4],[2.5,25.9]])segment(ma,mb,h,y,1.15,granite,1.0)
 for(const t of [0,1]){const pos=glassTop.A.clone().lerp(glassTop.B,t).addScaledVector(glassTop.n,1.4);pos.y=toWorld(0,0,15.4)[1];make(new T.BoxGeometry(1.5,23,1.4),granite,pos);}
 for(let j=0;j<=18;j++){const pos=glassTop.A.clone().lerp(glassTop.B,j/18).addScaledVector(glassTop.n,1.30);pos.y=toWorld(0,0,19.1)[1];const top=make(new T.BoxGeometry(.17,11,.16),mullion,pos);top.rotation.y=glassTop.o.rotation.y
 const lo=make(new T.BoxGeometry(.17,6,.16),mullion,pos.clone());lo.position.y=toWorld(0,0,8.8)[1];lo.rotation.y=glassTop.o.rotation.y}
 // Merge the static non-globe pieces by material, retaining globe-local position
 // shader coordinates for the two globe surfaces. Two spheres remain separate.
 const groups=new Map();for(const o of all){if(o.material===globe)continue;o.updateMatrix();let geo=o.geometry.clone().applyMatrix4(o.matrix);if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(geo);g.remove(o);o.geometry.dispose();}
 for(const [m,geos] of groups){const mixed=geos.some(x=>x.index===null)&&geos.some(x=>x.index!==null);const merged=mergeGeometries(mixed?geos.map(x=>x.index?x.toNonIndexed():x):geos);if(!merged)throw new Error('incompatible static geometry '+m.name);g.add(new T.Mesh(merged,m));for(const geo of geos)geo.dispose();}
 return {group:g,setMode(mode){
   const strength=mode==='night'?1:mode==='dusk'?.48:0;hero2Phase.value=strength
   for(const o of all){const m=o.material;m.emissive.setHex(m.userData.night||0);m.emissiveIntensity=(m.userData.emit||0)*strength}
 }}
}

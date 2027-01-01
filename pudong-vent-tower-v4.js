// MAP secondary sign tower: the re-clad Yan'an East Road tunnel ventilation
// structure, not the previously suppressed generic 74m old fallback.
// Day-photo fit is conditional, source2 night position is not independently
// calibrated; exact interior/cooling functions are not modeled.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld} from './bund-frame.js';
const ID='165166855';
const FIT={xmin:-13.14765079,xmax:13.89985728,zmin:-17.17985588,zmax:13.61721331,lo:39.01260962,hi:54.89820686};
export async function addVentTowerV4(scene,native,{maskURL='./private-assets/pudong-vent-sign-mask-v4.png'}={}){
 let proxy=null;native.traverse(o=>{if(o.isMesh&&o.material?.name==='Dusk bays '+ID)proxy=o;});
 if(!proxy||proxy.visible||(proxy.geometry.index?.count||proxy.geometry.attributes.position.count)/3!==24)throw Error('Vent tower requires exact stale native proxy suppression');
 const ring=bundFrame.context.find(q=>q.id===ID).ring,c=ring.reduce((a,p)=>[a[0]+p[0]/ring.length,a[1]+p[1]/ring.length],[0,0]);
 const E=new T.Vector2(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]).normalize(),S=new T.Vector2(-E.y,E.x);
 const root=new T.Group();root.name='MAP second sign tower (source-fitted ventilation housing)';
 const M=new T.Matrix4().makeBasis(new T.Vector3(-E.x,0,-E.y),new T.Vector3(0,1,0),new T.Vector3(-S.x,0,-S.y));M.setPosition(...toWorld(...c,0));root.matrix.copy(M);root.matrixAutoUpdate=false;scene.add(root);
 const atlas=await new T.TextureLoader().loadAsync(maskURL);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const phase={value:0},gs=new Map(),modeMats=[];
 function mat(name,color,roughness,night,emit,texture=null){
  const m=new T.MeshStandardMaterial({name,color,roughness,metalness:.03,side:T.DoubleSide});
  if(texture){m.map=texture;m.emissiveMap=texture;}
  m.userData.ventNight=night;m.userData.ventEmit=emit;
  m.onBeforeCompile=shader=>{
   shader.uniforms.ventPhase=phase;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vtPos,vtNorm;').replace('#include <project_vertex>','#include <project_vertex>\nvtPos=position;vtNorm=normal;');
   if(texture){shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
vec4 signTex=texture2D(map,vMapUv);float glyph=smoothstep(.15,.72,signTex.r);diffuseColor.rgb*=glyph;
#endif`);}
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vtPos,vtNorm;uniform float ventPhase;')
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 an=abs(normalize(vtNorm));vec2 uv=vec2(an.x>an.z?vtPos.z:vtPos.x,vtPos.y);if(an.y>.6)uv=vtPos.xz;
      vec2 grain=uv/vec2(2.4,1.30);vec2 f=fract(grain);float j=1.-smoothstep(.007,.007+max(.015,min(fwidth(grain.x),.1)),min(min(f.x,1.-f.x),min(f.y,1.-f.y)));diffuseColor.rgb*=1.-j*.09;
    `)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       // The current photograph shows subtle golden uplights, not an
       // intrinsically luminous whole tower. Light falloff is authored.
       float up=max(.18,1.-(vtPos.y-39.)*.023);
       float rib=.67+.33*smoothstep(.03,.25,fract(vtPos.y/2.5));
       float frontage=vtPos.y>38.?max(.44,max(0.,dot(normalize(vtNorm),normalize(vec3(-.72,.1,-.60))))):rib;
       totalEmissiveRadiance*=up*frontage;
    `);
  };m.customProgramCacheKey=()=> 'map-vent-tower-v4';modeMats.push(m);return m
 }
 const stone=mat('Vent shaft white granite',0x858480,.73,0xffd18a,.37);
 const cap=mat('Vent sign housing white granite',0x858483,.72,0xffda95,.33);
 const rib=mat('Vent projecting stone horizontal bands',0x9b9890,.73,0xffd48c,.40);
 const shadow=mat('Vent recessed horizontal shadow',0x444640,.85,0x614d29,.055);
 const dark=mat('Vent recess black shadow',0x2a2a27,.88,0x55452d,.06);
 const louvre=mat('Vent dark metallic gills',0x6e6c63,.49,0x8e744b,.12);
 const led=mat('Vent warm recessed linear soffit lighting',0xddceb0,.53,0xffdc92,1.5);
 const sub=[];
 for(let i=0;i<2;i++){const t=atlas.clone();t.repeat.set(.5,1);t.offset.set(i*.5,0);t.needsUpdate=true;sub.push(mat('Vent graphic mask face '+i,0x858483,.70,0xffdb9c,.33,t));}
 function A(g,m){if(!gs.has(m))gs.set(m,[]);gs.get(m).push(g)}
 function box(x,y,z,w,h,d,m){A(new T.BoxGeometry(w,h,d).translate(x,y,z),m)}
 function quad(a,b,c,d,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();A(g,m)}
 const cx=(FIT.xmin+FIT.xmax)/2,cz=(FIT.zmin+FIT.zmax)/2,W=FIT.xmax-FIT.xmin,D=FIT.zmax-FIT.zmin,H=FIT.hi-FIT.lo;
 // Real tower has narrower ribbed shaft, deeper lower ventilation boxes,
 // then a broad white cantilever sign enclosure and warm soffit strip.
 box(cx,3.8,cz,25.9,10.35,30.5,stone);
 box(cx,20.8,cz,16.3,36.4,19.1,stone);
 box(cx,8.1,cz,23.2,3.0,28.8,rib);
 for(let y=10.4;y<FIT.lo;y+=2.23){box(cx,y,cz,18.05,.60,20.85,rib);box(cx,y-.35,cz,17.45,.19,20.25,shadow);}
 // Dark vertical reveal(s) in the white ribbed shaft.
 for(const x of [cx-1.6])box(x,24.5,cz-10.55,1.17,29.0,.38,dark);
 for(const z of [cz+.2])box(cx-9.16,24.5,z,.38,29,1.17,dark);
 // Three actual vent-louver volumes. Positions are inferred from both
 // source views; kept inside the historical mapped footprint envelope.
 for(const [x,z,w,d] of [[cx-8.5,cz-8.5,7.8,9.1],[cx+7.7,cz-8.6,8.4,8.4],[cx-8.9,cz+8.9,7.7,8.3]]){
  box(x,17.1,z,w,8.0,d,dark);box(x,21.5,z,w+.45,1.25,d+.45,rib);
  box(x,12.95,z,w+.45,1.15,d+.45,rib);
  for(let y=13.8;y<20.8;y+=.72){
   box(x,y,z-d/2-.06,w,.22,.46,louvre);box(x-w/2-.06,y,z,.46,.22,d,louvre);
   box(x+w/2+.06,y,z,.46,.22,d,louvre);box(x,y,z+d/2+.06,w,.22,.46,louvre);
  }
 }
 box(cx,(FIT.hi+FIT.lo)/2,cz,W,H,D,cap);
 // Reflective warm continuous soffit at the cantilever rim.
 for(const z of [FIT.zmin+.11,FIT.zmax-.11])box(cx,FIT.lo-.095,z,W,.18,.16,led);
 for(const x of [FIT.xmin+.11,FIT.xmax-.11])box(x,FIT.lo-.095,cz,.16,.18,D,led);
 // Fixed two physical faces; exact image crop reduced only to neutral glyph
 // mask. Plane is 2.5cm outside stone, no depth/order ambiguity.
 const lo=FIT.lo,hi=FIT.hi,a=FIT.xmin,b=FIT.xmax,d=FIT.zmin,f=FIT.zmax;
 quad([b,lo,d-.025],[a,lo,d-.025],[a,hi,d-.025],[b,hi,d-.025],sub[0]);
 quad([a-.025,lo,d],[a-.025,lo,f],[a-.025,hi,f],[a-.025,hi,d],sub[1]);
 for(const [m,geos] of gs){const g=mergeGeometries(geos);if(!g)throw Error('Vent mesh mismatch '+m.name);g.computeBoundingSphere();root.add(new T.Mesh(g,m));geos.forEach(q=>q.dispose())}
 const metrics={id:ID,fit:FIT,triangles:root.children.reduce((s,o)=>s+o.geometry.index.count/3,0),drawCalls:root.children.length,conditionalFit:true,oldProxyVisible:false};
 return {group:root,metrics,setMode(mode){const k=mode==='night'?1:mode==='dusk'?.38:0;phase.value=k;for(const m of modeMats){m.emissive.setHex(m.userData.ventNight);m.emissiveIntensity=m.userData.ventEmit*k}}}
}

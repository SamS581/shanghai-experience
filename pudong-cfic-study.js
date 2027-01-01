// China Financial Information Center, OSM 965004738. Existing mapped
// silhouette retained; approximate chamfered triangulated lighting grammar
// from 2026 CC0 source views (3) and independently observed (4). The
// individual steel/light strip geometry is not surveyed.
// Owner and architect source notes in reference/pudong-cfic-source.json.
import * as T from 'three';
import {toWorld} from './bund-frame.js';
const centre=toWorld(1046.0,-450.0,0);
export function cficSurface(material,phase){
 const previous=material.onBeforeCompile,priorKey=material.customProgramCacheKey?.bind(material);
 // Keep material isolated: only exact source mesh primitive selected.
 material.color.setHex(0x2d4556);material.roughness=.29;material.metalness=.22;
 material.emissive.setRGB(1,1,1);material.emissiveIntensity=1;
 material.onBeforeCompile=(sh,r)=>{
  previous.call(material,sh,r);
  sh.uniforms.cficPhase=phase;sh.uniforms.cficCenter={value:new T.Vector2(centre[0],centre[2])};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cficWorld,cficN;')
   .replace('#include <project_vertex>','#include <project_vertex>\ncficWorld=(modelMatrix*vec4(transformed,1.)).xyz;cficN=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 cficWorld,cficN;uniform float cficPhase;uniform vec2 cficCenter;
  float cfSeg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
  float cfHash(vec2 q){return fract(sin(dot(q,vec2(99.43,37.14)))*43155.17);}
  // Faceted diamond network, non-regular triangles, source-style top and
  // base lattice. Each sector has continuous edge line, three storey groups.
  float cfNetwork(vec2 p){
   float d=1000.;
   d=min(d,cfSeg(p,vec2(0,0),vec2(0,83)));d=min(d,cfSeg(p,vec2(38,0),vec2(38,83)));
   d=min(d,cfSeg(p,vec2(0,82),vec2(38,82)));d=min(d,cfSeg(p,vec2(0,1),vec2(38,1)));
   d=min(d,cfSeg(p,vec2(0,82),vec2(10,65)));d=min(d,cfSeg(p,vec2(10,65),vec2(0,44)));
   d=min(d,cfSeg(p,vec2(10,65),vec2(30,75)));d=min(d,cfSeg(p,vec2(30,75),vec2(38,82)));
   d=min(d,cfSeg(p,vec2(30,75),vec2(24,56)));d=min(d,cfSeg(p,vec2(24,56),vec2(38,44)));
   d=min(d,cfSeg(p,vec2(10,65),vec2(24,56)));d=min(d,cfSeg(p,vec2(24,56),vec2(19,22)));
   d=min(d,cfSeg(p,vec2(0,44),vec2(8,15)));d=min(d,cfSeg(p,vec2(8,15),vec2(19,22)));
   d=min(d,cfSeg(p,vec2(19,22),vec2(38,44)));d=min(d,cfSeg(p,vec2(19,22),vec2(30,5)));
   d=min(d,cfSeg(p,vec2(30,5),vec2(38,0)));d=min(d,cfSeg(p,vec2(8,15),vec2(0,0)));
   d=min(d,cfSeg(p,vec2(8,15),vec2(30,5)));return d;
  }`);
  // Perform after all previous diffuse/emissive customization; replace the
  // generic random office grid only on the explicit CFIC surface.
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
   vec2 cfp=cficWorld.xz-cficCenter;
   float cfAngle=atan(cfp.y,cfp.x);
   float cfu=fract((cfAngle+.52)*.63661977)*38.;
   float cfh=cficWorld.y-14.;
   vec2 cfp2=vec2(cfu,cfh);
   float cfd=cfNetwork(cfp2);
   float cfee=max(.14,min(.55,fwidth(cfd)*.65));
   float cfside=1.-smoothstep(.72,.93,abs(normalize(cficN).y));
   float cfupper=smoothstep(-.8,1.,cfh)*(1.-smoothstep(82.5,84.,cfh))*cfside;
   float cflattice=(1.-smoothstep(.14-cfee,.25+cfee,cfd))*cfupper;
   float floorBand=1.-smoothstep(.07,.20,abs(fract(cficWorld.y/4.2)-.08));
   float pane=cfHash(vec2(floor(cfu/2.5),floor(cficWorld.y/4.2)));
   vec3 glass=mix(vec3(.027,.051,.082),vec3(.073,.111,.145),pane);
   // Larger real lateral reflections, subtle floor seams, dark central jewel.
   float facet=.72+.28*abs(normalize(cficN).z);
   glass*=facet;glass=mix(glass,glass*.50,floorBand*.45);
   vec3 podium=mix(vec3(.095,.105,.112),vec3(.037,.045,.054),floorBand*.7);
   diffuseColor.rgb=mix(podium,glass,cfupper);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.40,.42),cflattice*(.8-.45*cficPhase));
   #include <roughnessmap_fragment>`);
  // Hook immediately before light accumulation, after the previous night
  // emissive code. Day remains non-emissive. Blue hour partial illumination.
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_fragment>',`
   float cfn=smoothstep(.15,.9,cficPhase);
   vec3 lineColor=mix(vec3(.16,.76,.58),vec3(1.,.95,.79),smoothstep(8.,29.,cfh));
   lineColor=mix(lineColor,vec3(1.,.44,.36),smoothstep(58.,83.,cfh));
   float sparse=step(.96,pane)*floorBand*cfupper;
   totalEmissiveRadiance=(lineColor*cflattice*(.08+.94*cfn)+vec3(.31,.41,.53)*sparse*.3)*cficPhase;
   #include <lights_physical_fragment>`);
 };
 material.customProgramCacheKey=()=> (priorKey?priorKey():'')+'-cfic-source-study-v2';
 material.needsUpdate=true;return material;
}

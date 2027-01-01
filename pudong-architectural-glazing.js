// Architectural glazing appearance study for the newly lofted Shanghai Tower.
// Not a captured exact light program. The 144-panel segmentation, 4.5m floor
// scale, spiral notch, and multi-zone envelope derive from Gensler's design.
import * as T from 'three'
export function architecturalGlazing(source,phase,lightStudy=false){
 const m=source.clone();m.name='Shanghai Tower 144-panel architectural glazing';m.metalness=.22;m.roughness=.24;m.color.setRGB(.10,.15,.19);m.emissive.set(1,1,1);m.emissiveIntensity=1
 m.onBeforeCompile=shader=>{
  shader.uniforms.heroPhase=phase;shader.uniforms.heroLightStudy={value:lightStudy?1.:0.};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vTowerUV;varying vec3 vTowerW,vTowerN;').replace('#include <project_vertex>','#include <project_vertex>\nvTowerUV=uv;vTowerW=(modelMatrix*vec4(transformed,1.)).xyz;vTowerN=normalize(mat3(modelMatrix)*normal);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 vTowerUV;varying vec3 vTowerW,vTowerN;uniform float heroPhase,heroLightStudy;
  float hashH(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
  float bandH(float h,float at,float width){return 1.-smoothstep(width*.45,width,abs(h-at));}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
     float h=vTowerUV.y*632.;
     float p=vTowerUV.x*144.;
     vec2 grid=vec2(p,h/4.5);vec2 f=fract(grid),c=floor(grid);
     float footW=clamp(fwidth(grid.x)*.5,.008,.3),floorW=clamp(fwidth(grid.y)*.5,.008,.25);
     float vert=1.-smoothstep(.028-footW,.028+footW,min(f.x,1.-f.x));
     float spandrel=1.-smoothstep(.085-floorW,.085+floorW,min(f.y,1.-f.y));
     float zone=max(max(max(bandH(h,45.,1.4),bandH(h,105.,1.4)),max(bandH(h,169.,1.4),bandH(h,235.,1.4))),max(max(bandH(h,302.,1.4),bandH(h,369.,1.4)),max(max(bandH(h,435.,1.4),bandH(h,501.,1.4)),max(bandH(h,561.,1.4),bandH(h,580.,1.4)))));
     float core=hashH(vec2(floor(c.x/3.),floor(c.y/2.)));
     float minor=hashH(c);
     float gleam=clamp(vert*.66+spandrel*.82+zone,0.,1.);
     vec3 n=normalize(vTowerN),v=normalize(cameraPosition-vTowerW);float fres=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
     vec3 glass=mix(vec3(.045,.078,.115),vec3(.105,.155,.195),minor*.45+core*.22+fres*.33);
     vec3 frame=mix(vec3(.074,.10,.118),vec3(.24,.30,.34),fres);
     diffuseColor.rgb=mix(glass,frame,gleam);
   `)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec3 refl=reflect(-v,n);
     float horizon=1.-smoothstep(.02,.85,abs(refl.y));
     float facing=.25+.75*max(0.,dot(normalize(vec3(-.6,.15,.8)),n));
     vec3 daySky=mix(vec3(.12,.21,.33),vec3(.27,.34,.39),horizon);
     vec3 eveningSky=mix(vec3(.025,.045,.080),vec3(.07,.12,.19),horizon);
     vec3 sky=mix(daySky,eveningSky,smoothstep(0.,.65,heroPhase));
     float transmitted=(.16+.84*clamp(f.y*2.,0.,1.))*(1.-vert)*(1.-spandrel);
     float occupancy=smoothstep(.78,.89,core)*smoothstep(.30,.48,minor);
     vec3 interior=mix(vec3(.58,.36,.15),vec3(.20,.35,.47),step(.7,minor));
     // Visible glass reflection of broad sky and floor/tenant light. No
     // arbitrary large random white rectangles. A slim cyan seam follows
     // the physical spiral notch instead of wrapping a full broad cyan stripe.
     float seam=1.-smoothstep(.010,.026,abs(vTowerUV.x-.081));
     float crown=smoothstep(603.,631.,h);
     float crownLED=crown*(.15+.85*pow(max(0.,cos(vTowerUV.x*18.85+h*.22)),16.));
     vec3 neon=vec3(.018,.39,.66)*seam*(.35+.65*facing)*1.3+vec3(.035,.13,.82)*crownLED*.42;
     // Source #2 shows bright narrow blue/cyan spiral edges and roof lines,
     // not just dark interior lamps. This is a separate approximate lighting study.
     if(heroLightStudy>.5){
       float edge=pow(fres,2.4)*smoothstep(80.,160.,h);
       float ribbon=max(seam,1.-smoothstep(.005,.022,abs(vTowerUV.x-.416)));
       neon+=vec3(.025,.35,.76)*(edge*.42+ribbon*.9)+vec3(.016,.09,.75)*crownLED*.72;
     }
     float city=smoothstep(.06,.68,heroPhase);
     totalEmissiveRadiance=sky*(.25+.75*fres)*(.70+.30*facing)*(1.-.6*heroPhase)+
       interior*transmitted*occupancy*city*.42+vec3(.35,.25,.13)*zone*city*.16+neon*city;
   `)
 };m.customProgramCacheKey=()=> 'tower-144-aperture-glaze-v1-'+(lightStudy?1:0);return m
}

// A source-conditioned NIGHT LIGHTING CANDIDATE. No photo projectors, no claim
// of exact window occupancy or absolute photometry. See PUDONG-NIGHT-SOURCES-01.
// Representative color samples from CC0 April 17 2026 image (2) at 1200 px.
import * as T from 'three'
export const nightPalette={pearlRed:[188,53,67],pearlBright:[255,68,95],sphere:[166,59,67],swfcBlue:[88,137,188],shanghaiBlue:[80,200,238],gold:[204,150,101],warmBright:[239,187,126],sky:[83,71,57],water:[88,82,78]}
const lin=rgb=>new T.Color().setRGB(...rgb.map(v=>v/255),T.SRGBColorSpace)
const tint=(name)=>{
 const n=name.toLowerCase();if(n.includes('pearl'))return 1;if(n.includes('shanghai tower'))return 2;if(n.includes('swfc'))return 3;if(n.includes('jin mao')||n.includes('crown silver'))return 4;if(n.includes('aurora')||n.includes('shangri'))return 5;if(n.includes('citi'))return 6;
 if(/(tree|leaves|leaf|trunk|planting|foliage|vegetation|retaining|ground|soil|paving|riverfront concrete|stone edge|bank walk|canopy|terrain)/.test(n))return 0;return 7
}
export function nightMaterial(source,citiPanel=null){
 const m=source.clone();const mode=tint(source.name);m.name=source.name+' — reference-conditioned night';m.emissiveMap=null;m.emissive.set(1,1,1);m.emissiveIntensity=1;m.color.multiplyScalar(.55);m.roughness=Math.max(.35,m.roughness);m.userData.nightStyle=mode;
 m.onBeforeCompile=shader=>{
  shader.uniforms.neonStyle={value:mode};shader.uniforms.neonCitiPanel={value:citiPanel};shader.uniforms.neonUsePanel={value:citiPanel?1.:0.};for(const [k,v] of Object.entries(nightPalette))shader.uniforms['neon_'+k]={value:lin(v)}
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNeonPos;varying vec3 vNeonNormal;').replace('#include <project_vertex>','#include <project_vertex>\nvNeonPos=(modelMatrix*vec4(transformed,1.)).xyz;vNeonNormal=normalize(mat3(modelMatrix)*normal);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vNeonPos;varying vec3 vNeonNormal;uniform float neonStyle;uniform sampler2D neonCitiPanel;uniform float neonUsePanel;uniform vec3 neon_pearlRed,neon_pearlBright,neon_sphere,neon_swfcBlue,neon_shanghaiBlue,neon_gold,neon_warmBright,neon_sky,neon_water;
    float nhash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float pulse(float v,float a,float b){float w=max(.025, min(.22,fwidth(v)*.65));return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec3 w=vNeonPos;vec3 an=abs(normalize(vNeonNormal));float h=w.y-1.97;float s=neonStyle;
     // Exact geographic axes remain fixed; inferred lower-shell and observed upper-shell
     // materials of the same building receive a common lighting grammar.
     vec2 st=w.xz-vec2(-1436.7074,-906.4488);vec2 sw=w.xz-vec2(-1634.5126,-794.0792);vec2 jm=w.xz-vec2(-1507.9361,-722.2869);vec2 pp=w.xz-vec2(-870.9382,-200.8951);
     if(length(st)<57. && h>40.)s=2.;if(length(sw)<46. && h>40.)s=3.;if(length(jm)<42. && h>36.)s=4.;if(length(pp)<44. && h>45.)s=1.;
     float u=an.x>an.z?w.z:w.x;vec2 cell=vec2(u/2.5,h/3.6),f=fract(cell),q=floor(cell);float rr=nhash(q+floor(w.xz/48.));float facade=1.-smoothstep(.72,.93,an.y);
     float win=pulse(f.x,.14,.87)*pulse(f.y,.18,.77)*facade;
     vec3 windowColor=mix(neon_gold,vec3(.39,.55,.72),step(.7,rr));
     float lit=smoothstep(.63,.67,rr);
     float buildTone=nhash(floor(w.xz/95.));
     vec3 facadeGlow=mix(vec3(.006,.009,.012),vec3(.047,.031,.018),buildTone)*facade;
     // Larger subdued light zones and nonuniform window grouping reduce game-like pixel sparkle.
     float tenant=nhash(vec2(floor(cell.x/4.),floor(cell.y/3.)));
     float group=step(.73,tenant)*pulse(f.y,.15,.78)*facade;
     vec3 emit=facadeGlow+windowColor*win*lit*(.22+.42*rr)+windowColor*group*.18;
     if(s<.5){emit=vec3(0.);}
     else if(s<1.5){
       float sphere=(1.-smoothstep(19.,25.,abs(h-95.2)))+(1.-smoothstep(18.,23.,abs(h-275.1)))+(1.-smoothstep(7.,11.,abs(h-346.3)));
       float az=atan(pp.x,pp.y);float dots=pulse(fract(az*12.),.39,.61)*pulse(fract(h/2.5),.30,.70);
       float segment=.58+.42*pulse(fract(h/13.8),.07,.75);
       emit=mix(neon_pearlRed*segment*.95,neon_sphere*.40+neon_pearlBright*dots*.85,clamp(sphere,0.,1.));
       if(h>407.)emit=mix(neon_pearlRed*.7,vec3(1.,.92,.74)*1.5,smoothstep(435.,447.,h));
     }else if(s<2.5){
       float az=atan(st.x,st.y);float twist=h*.0025;float rim=pow(max(0.,cos(az-twist+.5)),30.);
       float crown=smoothstep(610.,633.,h);emit=emit*.38+neon_shanghaiBlue*(rim*.85+crown*.45*(.7+.3*sin(az*4.)))+vec3(.005,.009,.015);
     }else if(s<3.5){
       float ax=abs(sw.x),az=abs(sw.y);float edge=smoothstep(27.,37.,max(ax,az));float crown=smoothstep(440.,495.,h);emit=emit*.45+neon_swfcBlue*(edge*.48+crown*.4)*facade;
     }else if(s<4.5){
       float band=pulse(fract(h/9.),.05,.10);float top=smoothstep(385.,423.,h);emit=emit*.9+neon_gold*(band*.55+top*.95);
     }else if(s<5.5){float band=pulse(fract(h/4.0),.04,.10);emit=emit+neon_gold*(.09+.30*band)*facade;
     }else if(s<6.5){float line=pulse(fract(h/6.4),.15,.42);emit=emit*.35+mix(neon_shanghaiBlue,neon_pearlRed,step(.3,rr))*line*1.15*facade;}
     // Source (1) shows this actual broad Citi facade face. Rectified visible panel only;
     // do not extend the image over neighbouring buildings or unobserved roof/base.
     vec2 ca=vec2(-869.1293,-869.3344),cb=vec2(-955.1693,-794.4143),cd=cb-ca;
     float ct=dot(w.xz-ca,cd)/dot(cd,cd);float cdist=length(w.xz-ca-clamp(ct,0.,1.)*cd);
     float gate=neonUsePanel*(1.-smoothstep(1.7,3.8,cdist))*pulse(ct,.035,.965)*pulse((h-8.)/143.,.025,.975)*facade;
     if(gate>0.){vec2 panelUV=vec2(clamp(1.-ct,0.,1.),clamp((h-8.)/143.,0.,1.));vec3 observed=texture2D(neonCitiPanel,panelUV).rgb;emit=mix(emit,observed*1.22,gate);}
     totalEmissiveRadiance=emit;`)
 }
 m.customProgramCacheKey=()=> 'pudong-night-grammar-v2-'+mode+'-'+(citiPanel?1:0);return m
}

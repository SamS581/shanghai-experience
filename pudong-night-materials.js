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
export function nightMaterial(source,citiPanel=null,observedPanels=null,architecturalAxes=false,ifcPanels=null){
 const m=source.clone();const mode=tint(source.name);const panelCode=source.name==="Aurora curved gold glass"?1:source.name==="Mirae curved glass upper trial"?2:source.name==="River hotel bays"?3:source.name==="East corner silver glazing"||source.name==="Aurora shadow return"?4:0;m.name=source.name+' — reference-conditioned night';m.emissiveMap=null;m.emissive.set(1,1,1);m.emissiveIntensity=1;m.color.multiplyScalar(.55);m.roughness=Math.max(.35,m.roughness);m.userData.nightStyle=mode;m.userData.neonPhase={value:1};
 m.onBeforeCompile=shader=>{
  shader.uniforms.ifcPanels={value:ifcPanels};shader.uniforms.ifcEnabled={value:ifcPanels?1:0};shader.uniforms.ifcMaterial={value:source.name.startsWith("IFC photographic upper glass trial")?1:0};shader.uniforms.neonStyle={value:mode};shader.uniforms.neonAxisST={value:new T.Vector2(...(architecturalAxes?[-1428.516,-913.2358]:[-1436.7074,-906.4488]))};shader.uniforms.neonAxisSW={value:new T.Vector2(...(architecturalAxes?[-1596.9804,-799.6575]:[-1634.5126,-794.0792]))};shader.uniforms.neonAxisJM={value:new T.Vector2(...(architecturalAxes?[-1441.4130,-724.7647]:[-1507.9361,-722.2869]))};shader.uniforms.neonAxisPearl={value:new T.Vector2(...(architecturalAxes?[-856.6357,-208.8238]:[-870.9382,-200.8951]))};shader.uniforms.neonPhase=m.userData.neonPhase;shader.uniforms.neonPanels={value:observedPanels};shader.uniforms.neonUsePanels={value:observedPanels?1.:0.};shader.uniforms.neonPanelCode={value:panelCode};shader.uniforms.neonCitiPanel={value:citiPanel};shader.uniforms.neonUsePanel={value:citiPanel?1.:0.};for(const [k,v] of Object.entries(nightPalette))shader.uniforms['neon_'+k]={value:lin(v)}
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNeonPos;varying vec3 vNeonNormal;').replace('#include <project_vertex>','#include <project_vertex>\nvNeonPos=(modelMatrix*vec4(transformed,1.)).xyz;vNeonNormal=normalize(mat3(modelMatrix)*normal);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vNeonPos;varying vec3 vNeonNormal;uniform float neonStyle,neonPhase;uniform vec2 neonAxisST,neonAxisSW,neonAxisJM,neonAxisPearl;uniform sampler2D ifcPanels;uniform float ifcEnabled,ifcMaterial;uniform sampler2D neonPanels;uniform float neonUsePanels,neonPanelCode;uniform sampler2D neonCitiPanel;uniform float neonUsePanel;uniform vec3 neon_pearlRed,neon_pearlBright,neon_sphere,neon_swfcBlue,neon_shanghaiBlue,neon_gold,neon_warmBright,neon_sky,neon_water;
    float nhash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 atlasPanel(float index,float u,float v){return texture2D(neonPanels,vec2((index+(8.+clamp(u,0.,1.)*496.)/512.)/6.,(8.+clamp(v,0.,1.)*1008.)/1024.)).rgb;}
    float pulse(float v,float a,float b){float w=max(.025, min(.22,fwidth(v)*.65));return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     vec3 w=vNeonPos;vec3 an=abs(normalize(vNeonNormal));float h=w.y-1.97;float s=neonStyle;
     // Exact geographic axes remain fixed; inferred lower-shell and observed upper-shell
     // materials of the same building receive a common lighting grammar.
     vec2 st=w.xz-neonAxisST;vec2 sw=w.xz-neonAxisSW;vec2 jm=w.xz-neonAxisJM;vec2 pp=w.xz-neonAxisPearl;
     if(length(st)<57. && h>40.)s=2.;if(length(sw)<46. && h>40.)s=3.;if(length(jm)<42. && h>36.)s=4.;if(length(pp)<44. && h>45.)s=1.;
     float u=an.x>an.z?w.z:w.x;vec2 cell=vec2(u/2.5,h/3.6),f=fract(cell),q=floor(cell);float rr=nhash(q+floor(w.xz/48.));float facade=1.-smoothstep(.72,.93,an.y);
     float win=pulse(f.x,.14,.87)*pulse(f.y,.18,.77)*facade;
     vec3 windowColor=mix(neon_gold,vec3(.39,.55,.72),step(.7,rr));
     float lit=smoothstep(.63+.20*neonUsePanels,.67+.20*neonUsePanels,rr);
     float buildTone=nhash(floor(w.xz/95.));
     vec3 facadeGlow=mix(vec3(.006,.009,.012),vec3(.047,.031,.018),buildTone)*facade;
     // Larger subdued light zones and nonuniform window grouping reduce game-like pixel sparkle.
     float tenant=nhash(vec2(floor(cell.x/4.),floor(cell.y/3.)));
     float group=step(.73,tenant)*pulse(f.y,.15,.78)*facade;
     vec3 emit=facadeGlow+windowColor*win*lit*(.22+.42*rr)*(1.-.56*neonUsePanels)+windowColor*group*.18*(1.-.45*neonUsePanels);
     if(s<.5){emit=vec3(0.);}
     else if(s<1.5){
       float sphere=(1.-smoothstep(19.,25.,abs(h-95.2)))+(1.-smoothstep(18.,23.,abs(h-275.1)))+(1.-smoothstep(7.,11.,abs(h-346.3)));
       float az=atan(pp.x,pp.y);float dots=pulse(fract(az*4.8+.5*floor(h/2.45)),.32,.68)*pulse(fract(h/2.45),.28,.72);
       float segment=.58+.42*pulse(fract(h/13.8),.07,.75);
       emit=mix(neon_pearlRed*segment*.95,neon_sphere*.40+neon_pearlBright*dots*.85,clamp(sphere,0.,1.));
       if(neonUsePanels>.5){
         // Source (2) has strongly illuminated continuous red shaft with
         // repeated recessed vertical apertures (not horizontal striped bands).
         float u=fract(az*3./6.2831853+.25),v=fract(h/15.6);
         float inset=pulse(u,.25,.75)*pulse(v,.24,.83);
         float frameRed=pulse(u,.17,.83)*pulse(v,.15,.92)-inset;
         float axisGlow=.64+.36*pow(max(0.,cos(az-1.6)),4.);
         vec3 shaft=neon_pearlRed*(.82*axisGlow)+neon_pearlBright*frameRed*1.65;
         shaft=mix(shaft,neon_pearlRed*.24,inset*.93);
         float sphereUnder=(1.-smoothstep(3.,7.,abs(h-78.)))+(1.-smoothstep(3.,7.,abs(h-255.)));
         vec3 ball=neon_sphere*.22+neon_pearlBright*dots*1.4+neon_pearlBright*clamp(sphereUnder,0.,1.)*.95;
         emit=mix(shaft,ball,clamp(sphere,0.,1.));if(h<70.)emit=neon_pearlBright*(.60+.36*axisGlow);
       }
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
     if(gate>0. && neonUsePanels<.5){vec2 panelUV=vec2(clamp(1.-ct,0.,1.),clamp((h-8.)/143.,0.,1.));vec3 observed=texture2D(neonCitiPanel,panelUV).rgb;emit=mix(emit,observed*1.22,gate);}
     
     if(neonUsePanels>.5 && facade>.1){
       // The glTF model uses scene x=west, z=north; recover physical E/S.
       vec2 en=vec2(12.550708-w.x,-452.59435-w.z);
       float panel=-1.,pu=0.,pv=0.,bounds=0.;
       // Curved fronts have actual footprint depth. Use approximate source-conditioned
       // front chart along geographic south (not camera-facing texture).
       if(neonPanelCode==1.){
          panel=0.;pu=(en.y-324.)/52.;pv=(h-6.)/167.;bounds=1.;
       }else if(neonPanelCode==2.){
          panel=1.;pu=(en.y-246.)/71.;pv=(h-27.)/147.;bounds=1.;
       }else if(neonPanelCode==3.){
          vec2 A=vec2(792.,200.8),B=vec2(745.9,223.8),C=vec2(762.5,256.8);
          float t1=dot(en-A,B-A)/dot(B-A,B-A),t2=dot(en-B,C-B)/dot(C-B,C-B);
          float d1=length(en-mix(A,B,clamp(t1,0.,1.))),d2=length(en-mix(B,C,clamp(t2,0.,1.)));
          if(d1<d2){panel=2.;pu=t1;bounds=1.-smoothstep(.7,1.8,d1);}
          else{panel=3.;pu=t2;bounds=1.-smoothstep(.7,1.8,d2);}pv=(h-1.)/88.;
       }else if(neonPanelCode==4.){
          // Re-evaluate the two Citi faces independently. Source left blue return
          // faces north; source red front extends south. Correct previous swapped patch.
          vec2 A=vec2(967.3,341.8),B=vec2(881.2,416.74),C=vec2(925.3,465.38);
          float t1=dot(en-A,B-A)/dot(B-A,B-A),t2=dot(en-B,C-B)/dot(C-B,C-B);
          float d1=length(en-mix(A,B,clamp(t1,0.,1.))),d2=length(en-mix(B,C,clamp(t2,0.,1.)));
          if(d1<d2){panel=4.;pu=t1;bounds=1.-smoothstep(1.0,2.4,d1);}
          else{panel=5.;pu=t2;bounds=1.-smoothstep(1.0,2.4,d2);}pv=(h-3.)/151.;
       }
       if(panel>=0. && pu>-.01 && pu<1.01 && pv>-.01 && pv<1.01){
          float fade=pulse(pu,0.,1.)*pulse(pv,0.,1.)*bounds*facade;
          emit=mix(emit,atlasPanel(panel,pu,pv)*1.25,fade);
       }
     }
     // Limited observed upper IFC face charts, source (2), only on native IFC glazing.
     // Approximate curved shell unwrap of west-facing side; no texture on roof or rear.
     if(ifcEnabled>.5 && ifcMaterial>.5 && facade>.1){
       vec2 en=vec2(12.550708-w.x,-452.59435-w.z);
       float n=step(1045.,en.x);
       float u=mix((en.y-100.)/49.,(en.y-42.)/51.,n);
       float v=mix((h-148.)/92.,(h-151.)/99.,n);
       float west=1.-smoothstep(mix(1019.,1113.,n),mix(1031.,1128.,n),en.x);
       float gate=pulse(u,0.,1.)*pulse(v,0.,1.)*west*facade;
       if(gate>0.){
         vec2 uv=vec2(((1.-n)+(8.+clamp(u,0.,1.)*496.)/512.)/2.,(8.+clamp(v,0.,1.)*1008.)/1024.);
         vec3 observed=texture2D(ifcPanels,uv).rgb;
         emit=mix(emit,observed*1.05,gate);
       }
     }
     totalEmissiveRadiance=emit*neonPhase;`)
 }
 m.customProgramCacheKey=()=> 'pudong-night-grammar-v3-'+mode+'-'+panelCode+'-'+(citiPanel?1:0)+'-'+(observedPanels?1:0)+'-'+(architecturalAxes?1:0)+'-'+(ifcPanels?1:0)+'-'+(source.name.startsWith('IFC photographic upper glass trial')?1:0);return m
}

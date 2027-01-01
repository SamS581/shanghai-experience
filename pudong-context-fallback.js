// Physically facet-oriented, antialiased fallback for unobserved native
// context buildings. The source-built hero materials, photo-supported
// chart primitives and newly modeled buildings remain untouched. This is
// explicitly inferred architectural appearance, not an actual surveyed facade.
import * as T from 'three';
import {bundFrame} from './bund-frame.js';
const excluded=new Set(['165166856','165985305','520990197','965004738']);
const explicit={
 '164905211':{style:0,bay:1.55,floor:3.85,shade:.86}, // dark DBS glazing observed behind Foxconn
 '164971463':{style:0,bay:1.70,floor:4.15,shade:.87}, // office context, not asserted exact
 '965030362':{style:0,bay:1.75,floor:4.40,shade:1.0}, // One Lujiazui glass tower
 '40779113': {style:3,bay:2.70,floor:4.1,shade:.92}, // commercial floor ribbons, no copied logos
 '520990201':{style:2,bay:2.20,floor:3.85,shade:.91}, // inferred stone/glass office
};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h/4294967296}
export function attachContextFallback(material,name,phase){
 if(!name.startsWith('Dusk bays '))return false;
 const id=name.slice(10);if(excluded.has(id))return false;
 const f=hash(id),r=explicit[id]||{style:f<.62?0:f<.82?1:2,bay:1.5+1.00*hash(id+'u'),floor:3.45+.70*hash(id+'v'),shade:.75+.42*hash(id+'c')};
 const o=bundFrame.context.find(x=>x.id===id);
 const center=o?new T.Vector2(bundFrame.frame.anchorEN[0]-o.center[0],-320-(o.center[1]-bundFrame.frame.anchorEN[1])):new T.Vector2();
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey?.bind(material);
 material.onBeforeCompile=(sh,renderer)=>{
  prior.call(material,sh,renderer);
  sh.uniforms.ctxStage=phase;sh.uniforms.ctxCenter={value:center};sh.uniforms.ctxGram={value:new T.Vector4(r.style,r.bay,r.floor,r.shade)};sh.uniforms.ctxSeed={value:f*127.};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cFbPos,cFbNormal;')
  .replace('#include <project_vertex>','#include <project_vertex>\ncFbPos=(modelMatrix*vec4(transformed,1.)).xyz;cFbNormal=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 cFbPos,cFbNormal;uniform float ctxStage,ctxSeed;uniform vec2 ctxCenter;uniform vec4 ctxGram;
float cbHash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float cbBand(float r,float lo,float hi,float d){float w=clamp(d*.48,.006,.42);return smoothstep(lo-w,lo+w,r)*(1.-smoothstep(hi-w,hi+w,r));}
`)
  .replace('#include <color_fragment>',`#include <color_fragment>
vec3 nCtx=normalize(cFbNormal);float vertCtx=1.-smoothstep(.40,.83,abs(nCtx.y));
vec2 tCtx=normalize(vec2(-nCtx.z,nCtx.x)+vec2(.0001,.0000));
vec2 cellCtx=vec2(dot(cFbPos.xz-ctxCenter,tCtx)/ctxGram.y,cFbPos.y/ctxGram.z);
vec2 fCtx=fract(cellCtx),qCtx=floor(cellCtx),aaCtx=abs(fwidth(cellCtx));
float wCtx=cbBand(fCtx.x,.08,.92,aaCtx.x);float floorCtx=cbBand(fCtx.y,.16,.86,aaCtx.y);
float gridCtx=wCtx*floorCtx;
float stoneCtx=step(.5,ctxGram.x)*(1.-step(2.5,ctxGram.x));
if(ctxGram.x>2.5)gridCtx=cbBand(fCtx.y,.26,.78,aaCtx.y)*(.74+.26*wCtx);
if(stoneCtx>.5)gridCtx*=cbBand(fCtx.x,.17,.80,aaCtx.x);
float coarseCtx=cbHash(vec2(floor(qCtx.x/3.),floor(qCtx.y/2.))+ctxSeed);
float randCtx=cbHash(qCtx+vec2(ctxSeed,ctxSeed*.73));
float mechCtx=step(.94,fract((qCtx.y+ctxSeed*.1)/13.));
float officeCtx=clamp(.65*coarseCtx+.35*randCtx,0.,1.);float onCtx=smoothstep(.48,.65,officeCtx)*(1.-mechCtx*.8);
vec3 VCtx=normalize(cameraPosition-cFbPos),RCtx=reflect(-VCtx,nCtx);
float fresCtx=pow(1.-clamp(abs(dot(nCtx,VCtx)),0.,1.),4.);
float horCtx=1.-clamp(abs(RCtx.y)*1.8,0.,1.);
float warmCtx=pow(max(0.,dot(normalize(vec3(RCtx.x,0.,RCtx.z)),normalize(vec3(.82,0.,-.43)))),4.);
vec3 dayCtx=mix(vec3(.079,.128,.177),vec3(.23,.29,.34),horCtx);
vec3 duskCtx=mix(vec3(.035,.056,.084),vec3(.067,.093,.13),horCtx);
duskCtx=mix(duskCtx,vec3(.15,.101,.063),warmCtx*horCtx*.38);
vec3 nightCtx=vec3(.010,.015,.022)+horCtx*vec3(.012,.017,.023);
vec3 skyCtx=ctxStage<.5?mix(dayCtx,duskCtx,smoothstep(0.,.48,ctxStage)):mix(duskCtx,nightCtx,smoothstep(.48,1.,ctxStage));
skyCtx*=ctxGram.w*(.88+.20*randCtx);
float blindCtx=1.-.26*cbBand(fCtx.y,.70,.85,aaCtx.y)*step(.68,randCtx);
vec3 wallCtx=mix(vec3(.043,.047,.052),vec3(.15,.14,.12),stoneCtx);
vec3 tintCtx=mix(vec3(.42,.29,.155),vec3(.32,.43,.56),step(.72,coarseCtx));
vec3 litCtx=tintCtx*onCtx*blindCtx*gridCtx;
vec3 reflectCtx=skyCtx*(.48+.65*fresCtx)*(.20+.80*gridCtx);
vec3 baseCtx=mix(wallCtx,skyCtx,gridCtx);
diffuseColor.rgb=mix(diffuseColor.rgb*.28+baseCtx*.72,diffuseColor.rgb,1.-vertCtx);`)
  .replace('#include <lights_fragment_begin>',`
  // Distant city context is rendered as reflected sky + interior light,
  // not colored square LEDs scattered across opaque walls.
  float occupationCtx=smoothstep(.30,.96,ctxStage);
  vec3 radianceCtx=reflectCtx*(.7+.3*(1.-ctxStage))+litCtx*occupationCtx*(.38+.73*ctxStage);
  totalEmissiveRadiance=mix(totalEmissiveRadiance,radianceCtx,vertCtx);
  #include <lights_fragment_begin>`);
 };
 material.customProgramCacheKey=()=> (key?key():'')+',context-fallback-v1-'+id;
 material.needsUpdate=true;
 return true;
}

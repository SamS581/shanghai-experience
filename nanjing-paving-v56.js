// Optional ECADI nominal module + finish review. Source-confirmed formats,
// two finish types and five anti-slip grooves. Placement, groove dimensions,
// roughness, wetness and UV zoning authored estimates, NOT as-built survey.
// No new geometry, normal texture, environment or reflection framebuffer.
import * as T from 'three';
export const CELL_M=.15, MODULE_M=1.8, GROOVE_WIDTH_M=.003, GROOVE_DEPTH_M=.0008;
export const NOMINAL_FORMATS=[[4,4],[4,3],[2,2]]; // 600×600,600×450,300×300 mm
const ROWS=[[4,4,4],[3,3,3,3],[4,3,3,2],[3,4,2,3],[2,3,4,3],[3,2,3,4],[4,2,2,4],[2,4,4,2],[2,2,2,3,3]];
export function makeFinishModules(){
 const W=12,N=8,data=new Uint8Array(W*N*W*4),records=[];
 for(let k=0;k<N;k++){
  const tiles=[];
  for(let strip=0;strip<3;strip++){
   const seq=ROWS[(k*2+strip*3)%ROWS.length];let y=0;
   for(const h of seq){
    if(h===2){tiles.push([strip*4,y,2,2,0],[strip*4+2,y,2,2,0]);}
    else tiles.push([strip*4,y,4,h,0]);
    y+=h;
   }
   if(y!==12)throw Error('Incomplete source nominal module');
  }
  // Periodic authored insert locations, not exact historic survey: one or
  // two full-size honed slabs (<18% module area) staggered across strips.
  const candidates=tiles.map((t,i)=>({t,i,rank:(i*17+k*11)%37})).filter(({t})=>t[2]===4).sort((a,b)=>a.rank-b.rank);
  let area=0,usedStrip=-1;
  for(const {t} of candidates){
   if(area+t[2]*t[3]>26||t[0]===usedStrip)continue;
   t[4]=1;area+=t[2]*t[3];usedStrip=t[0];if(area>=24)break;
  }
  if(area<=0||area>26)throw Error('Bad honed area');
  let occupied=new Uint8Array(144);
  for(const t of tiles){const [x,y,w,h,finish]=t;
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const pixel=j*W+i;if(occupied[pixel]++)throw Error('Overlapping module tile');
    // Highest bit not needed; 8 offset separates finish and height exactly.
    data.set([x,y,w,h+8*finish],(j*W*N+k*W+i)*4);
   }
  }
  if(occupied.some(v=>v!==1))throw Error('Incomplete coverage');
  records.push(tiles);
 }
 return {data,width:W*N,height:W,records};
}
const mod=(a,b)=>((a%b)+b)%b;
export function moduleIndex56(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Nonfinite source floor UV');
 const bx=Math.floor(x/MODULE_M),by=Math.floor(y/MODULE_M),zone=Math.abs(x)>=5.4?1:0;
 return zone*4+mod(bx*3+by*5,4);
}
export function lookupFinish56(modules,x,y){
 const k=moduleIndex56(x,y),lx=mod(x,MODULE_M)/CELL_M,ly=mod(y,MODULE_M)/CELL_M;
 const ix=Math.min(11,Math.floor(lx)),iy=Math.min(11,Math.floor(ly)),q=(iy*modules.width+k*12+ix)*4;
 const [tx,ty,w,packed]=modules.data.subarray(q,q+4),finish=packed>=8?1:0,h=packed-8*finish;
 return {module:k,finish,shape:[w,h],within:[(lx-tx)*CELL_M,(ly-ty)*CELL_M],extent:[w*CELL_M,h*CELL_M]};
}
export function grooveCenters56(extentY,finish){
 if(!Number.isFinite(extentY)||extentY<=0)throw Error('Bad tile height');
 return finish?Array.from({length:5},(_,i)=>(i+1)*extentY/6):[];
}
const GLSL=String.raw`
uniform sampler2D finish56Tiles;
struct Finish56 { vec2 within;vec2 extent; float finish;float seed; };
float finish56Hash(vec2 q){return fract(sin(dot(q,vec2(23.41,77.13)))*43758.53);}
Finish56 finish56At(vec2 metres){
 vec2 b=floor(metres/1.8),local=mod(metres,1.8)/.15;
 float zone=step(5.4,abs(metres.x)),module=zone*4.+mod(b.x*3.+b.y*5.,4.);
 vec2 cell=clamp(floor(local),vec2(0.),vec2(11.));
 vec4 t=floor(texture2D(finish56Tiles,vec2((module*12.+cell.x+.5)/96.,(cell.y+.5)/12.))*255.+.5);
 float finish=step(8.,t.w);t.w-=8.*finish;
 return Finish56((local-t.xy)*.15,t.zw*.15,finish,finish56Hash(b*12.+t.xy));
}
`;
const FIELD=GLSL+String.raw`
float finish56Noise(vec2 q){vec2 b=floor(q),p=fract(q);p=p*p*(3.-2.*p);return mix(mix(finish56Hash(b),finish56Hash(b+vec2(1.,0.)),p.x),mix(finish56Hash(b+vec2(0.,1.)),finish56Hash(b+1.),p.x),p.y);}
float finish56Field(vec2 p){return finish56Noise(p*.55)*.56+finish56Noise(p*2.1)*.32+finish56Noise(p*8.)*.12;}
float finish56Pore(float f,float m){return smoothstep(.15,.72,f)*m;}
float finish56Coverage(float f,float m,float honed){
 // Rough stone retains broken films in micro-relief; honed inserts hold a
 // smoother wet layer. Authored wetness, no as-built water depth.
 return clamp(m,0.,1.)*mix(.18+.55*smoothstep(.20,.80,f),.48+.50*smoothstep(.15,.70,f),honed);
}
float finish56WaterFresnel(float c){c=clamp(c,0.,1.);float eta=1.333;float ct=sqrt(max(0.,1.-(1.-c*c)/(eta*eta)));float rs=(c-eta*ct)/(c+eta*ct),rp=(eta*c-ct)/(eta*c+ct);return .5*(rs*rs+rp*rp);}
`;
function once(s,needle,replacement){
 if(s.split(needle).length!==2)throw Error('Exact V35 shader pin mismatch: '+needle.slice(0,100));
 return s.replace(needle,replacement);
}
function range(s,first,last,replacement){
 if(s.split(first).length!==2||s.split(last).length!==2)throw Error('Exact V35 shader section pin mismatch');
 const i=s.indexOf(first),j=s.indexOf(last,i);if(j<i)throw Error('Invalid V35 section');
 return s.slice(0,i)+replacement+s.slice(j+last.length);
}
/** Exact off/restore literal original callback, cache key, native reflector
 * source and color. The on variant replaces V35's map/roughness/normal
 * candidate; the same finish texture controls one native real planar view. */
export function patchNanjingFinish56(paver,reflector,{enabled=false}={}){
 if(!paver?.material?.isMeshStandardMaterial||!reflector?.material?.isShaderMaterial)throw Error('Expected native V35 paver and shared reflector');
 const m=paver.material,rm=reflector.material,oc=m.onBeforeCompile,key=m.customProgramCacheKey,oldColor=m.color.clone(),oldNormal=m.normalScale.clone(),oldF=rm.fragmentShader;
 if(key.call(m)!=='nanjing-measured-format-granite-v35'||!rm.uniforms.n35On||!rm.uniforms.n35Fade||!rm.uniforms.n35Wet)throw Error('Exact V35 baseline required (V47 independently disabled)');
 const geom=paver.geometry,modules=makeFinishModules(),tex=new T.DataTexture(modules.data,modules.width,modules.height,T.RGBAFormat,T.UnsignedByteType);
 tex.colorSpace=T.NoColorSpace;tex.magFilter=tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
 const uniform={value:tex};
 const f56=once(oldF,'void main(){',FIELD+'\nvoid main(){');
 const receiver=range(f56,'float p35=n35(n35Meters*.55)','gl_FragColor=vec4(r35*vec3(.97),a35);',String.raw`
   Finish56 tile56=finish56At(n35Meters);
   float field56=finish56Field(n35Meters);
   float coverage56=finish56Coverage(field56,n35Wet,tile56.finish);
   float pore56=finish56Pore(field56,n35Wet);
   // Existing planar target only; broad diffusion from bush-hammered
   // granite, more coherent reflection on the source-supported honed inserts.
   vec2 uv56=vUv.xy/vUv.w,texel56=vec2(1./512.,1./384.);
   vec2 warp56=(vec2(finish56Noise(n35Meters*5.1),finish56Noise(n35Meters.yx*6.3))-.5)*texel56*mix(2.4,.42,tile56.finish)*(1.-.6*coverage56);
   uv56+=warp56;
   float blur56=mix(3.2,1.15,tile56.finish)*(1.-.22*pore56);
   vec2 d56=texel56*blur56;
   vec3 refl56=texture2D(tDiffuse,uv56).rgb*.40;
   refl56+=(texture2D(tDiffuse,uv56+vec2(d56.x,0.)).rgb+texture2D(tDiffuse,uv56-vec2(d56.x,0.)).rgb+texture2D(tDiffuse,uv56+vec2(0.,d56.y)).rgb+texture2D(tDiffuse,uv56-vec2(0.,d56.y)).rgb)*.15;
   float edge56=smoothstep(0.,.015,min(min(uv56.x,1.-uv56.x),min(uv56.y,1.-uv56.y)));
   // Energy-conserving dielectric Fresnel × partial actual water coverage;
   // preserve a very restrained dry honed glint, not painted neon.
   float a56=clamp((coverage56+tile56.finish*.025*(1.-n35Wet))*finish56WaterFresnel(facing),0.,.62)*n35Fade*edge56;
   gl_FragColor=vec4(refl56,a56);
 `);
 function onCompile56(sh,renderer){
  oc.call(this,sh,renderer);
  sh.uniforms.finish56Tiles=uniform;
  let fs=once(sh.fragmentShader,'varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;','varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;\n'+FIELD);
  fs=range(fs,'vec2 n33Block=floor(n33Meters/1.8)','diffuseColor.rgb*=1.-n33Seam*.20;',String.raw`
   Finish56 tile56=finish56At(n33Meters);
   vec2 edge56=min(tile56.within,tile56.extent-tile56.within);
   float jointDist56=min(edge56.x,edge56.y),aa56=max(.001,max(fwidth(n33Meters.x),fwidth(n33Meters.y))*.66);
   // Source face sizes suggest nominal 5 mm joints, area-filtered. Never
   // widen seams to fake detail at this 1.65m eye/floor perspective.
   float seam56=(1.-smoothstep(.0025,.0025+aa56,jointDist56))*min(1.,.005/max(.005,aa56*2.));
   float field56=finish56Field(n33Meters);
   float pore56=finish56Pore(field56,n33Wet),wet56=finish56Coverage(field56,n33Wet,tile56.finish);
   float tileTone56=.92+.16*tile56.seed;
   // Existing scanned CC0 analog albedo retained. Honed stone slightly
   // darker due different finish, not a second invented mineral species.
   diffuseColor.rgb*=tileTone56*mix(1.,.91,tile56.finish)*(1.-.18*pore56);
   // Designer photo shows a narrow muted longitudinal accent near the
   // leisure-zone transition. Nominal 55mm width/5.4m offset inferred.
   float band56=1.-smoothstep(.025,.0275+aa56,abs(abs(n33Meters.x)-5.4));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.82,.88,.92),band56*.65);
   // Five parallel anti-slip grooves only on smoother insert stones.
   float gParam56=tile56.within.y*6./tile56.extent.y,gI56=floor(gParam56+.5);
   float gSigned56=(gParam56-gI56)*tile56.extent.y/6.,gDist56=abs(gSigned56);
   float gAA56=max(.0006,fwidth(n33Meters.y)*.65);
   float gMask56=tile56.finish*step(1.,gI56)*(1.-step(6.,gI56))*smoothstep(.013,.025,edge56.x);
   float groove56=gMask56*(1.-smoothstep(.0015,.0015+gAA56,gDist56))*min(1.,.003/max(.003,2.*gAA56));
   diffuseColor.rgb*=1.-seam56*.27-groove56*.11;
 `);
  fs=range(fs,'roughnessFactor=mix(max(.70,roughnessFactor),.31,n33Film);','roughnessFactor=mix(roughnessFactor,.93,n33Seam*.60);',String.raw`
   // Measured analog rough map retained as variation, broad rough stone vs
   // honed inserts. Values are look-dev ranges, not measured Kameijin BRDF.
   float roughBase56=mix(max(.76,roughnessFactor),.51+(roughnessFactor-.75)*.32,tile56.finish);
   roughnessFactor=mix(roughBase56,mix(.55,.28,tile56.finish),wet56);
   roughnessFactor=mix(roughnessFactor,.91,clamp(seam56*.68+groove56*.35,0.,1.));
 `);
  fs=once(fs,'normal=normalize(mix(normal,nonPerturbedNormal,clamp(n33Film*.40+n33Pool*.45,0.,.85)));',String.raw`
   // Original CC0 source normal enhanced only on broad rough finish;
   // attenuate on honed inserts and where water smooths micro-surface.
   normal=normalize(mix(normal,nonPerturbedNormal,clamp(tile56.finish*.54+wet56*.34,0.,.84)));
   #ifdef USE_NORMALMAP_TANGENTSPACE
    float grooveSlope56=gMask56*sign(gSigned56)*smoothstep(0.,.0008,gDist56)*(1.-smoothstep(.0013,.003,gDist56))*min(1.,.003/max(.003,gAA56*2.))*.28;
    normal=normalize(normal-tbn[1]*grooveSlope56);
   #endif
 `);
  // CPU exact section checks ensure no surviving V35 local block references.
  sh.fragmentShader=fs;
 }
 let active=false,disposed=false;
 function setEnabled(on){
  if(disposed)throw Error('Disposed finish56 review');on=!!on;if(on===active)return active;active=on;
  if(on){m.onBeforeCompile=onCompile56;m.customProgramCacheKey=()=>key.call(m)+':source-finish-v56';m.color.setHex(0xede9e0);m.normalScale.set(1.10,1.10);rm.fragmentShader=receiver;rm.uniforms.finish56Tiles=uniform;}
  else{m.onBeforeCompile=oc;m.customProgramCacheKey=key;m.color.copy(oldColor);m.normalScale.copy(oldNormal);rm.fragmentShader=oldF;delete rm.uniforms.finish56Tiles;}
  m.needsUpdate=rm.needsUpdate=true;return active;
 }
 const api={setEnabled,audit(){return {enabled:active,nominalFormatsM:NOMINAL_FORMATS.map(t=>t.map(v=>v*CELL_M)),moduleCount:8,moduleAreaM2:MODULE_M**2,honedAreaFractions:modules.records.map(ts=>ts.reduce((n,t)=>n+t[2]*t[3]*t[4],0)/144),groovesPerHonedTile:5,grooveWidthM:GROOVE_WIDTH_M,grooveDepthM:GROOVE_DEPTH_M,zoneHalfWidthM:5.4,nominalAccentWidthM:.055,geometryUnchanged:paver.geometry===geom,sameMaterial:paver.material===m,sameReflectorMaterial:reflector.material===rm,sharedFinishTexture:active&&rm.uniforms.finish56Tiles===uniform,baselineRestored:!active&&m.onBeforeCompile===oc&&m.customProgramCacheKey===key&&rm.fragmentShader===oldF&&m.color.equals(oldColor)&&m.normalScale.equals(oldNormal),limits:'ECADI formats/rough+honed finishes and five grooves source-confirmed; periodic placement, dimensions, BRDF and 5.4m central half-width authored estimates; no new geometry or target.'};},dispose(){if(!disposed){setEnabled(false);tex.dispose();disposed=true;}}};
 api.setEnabled(enabled);return api;
}

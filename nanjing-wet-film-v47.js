// Optional physical wet-film review on exact V35 paver and single existing
// reflector. No geometry, route, light, texture, or framebuffer allocation.
// Inspired by two-layer wet-material optics, not measured wetness.
import * as T from 'three';
const waterIOR=1.333;
export function waterFresnel(c){
 c=Math.min(1,Math.max(0,c));const ct=Math.sqrt(1-(1-c*c)/(waterIOR*waterIOR));
 const s=(c-waterIOR*ct)/(c+waterIOR*ct),p=(waterIOR*c-ct)/(waterIOR*c+ct);
 return .5*(s*s+p*p);
}
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export function wetLayers(field,moisture){
 const m=Math.min(1,Math.max(0,moisture));
 return {pore:m*smooth(.15,.72,field),coverage:m*(.12+.88*smooth(.26,.73,field)),pool:m*smooth(.64,.86,field)};
}
const WET_GLSL=`
float wet47Pore(float f,float m){return clamp(m,0.,1.)*smoothstep(.15,.72,f);}
float wet47Coverage(float f,float m){return clamp(m,0.,1.)*(.12+.88*smoothstep(.26,.73,f));}
float wet47Pool(float f,float m){return clamp(m,0.,1.)*smoothstep(.64,.86,f);}
float wet47Fresnel(float c){c=clamp(c,0.,1.);float eta=1.333;
 float ct=sqrt(max(0.,1.-(1.-c*c)/(eta*eta)));
 float rs=(c-eta*ct)/(c+eta*ct),rp=(eta*c-ct)/(eta*c+ct);
 return .5*(rs*rs+rp*rp);}
`;
function replaceOnce(s,needle,replacement){
 if(s.split(needle).length!==2)throw Error('V47 V35 shader pin mismatch: '+needle.slice(0,80));
 return s.replace(needle,replacement);
}
export function patchWetFilm47(paver,reflector,{enabled=false}={}){
 if(!paver?.material?.isMeshStandardMaterial||!reflector?.material?.isShaderMaterial)throw Error('Expected V35 paver and shared reflector');
 const material=paver.material,rm=reflector.material,orig=material.onBeforeCompile,key=material.customProgramCacheKey;
 if(key.call(material)!=='nanjing-measured-format-granite-v35'||!rm.uniforms.n35On||!rm.uniforms.n35Fade||!rm.uniforms.n35Wet)throw Error('Expected exact installed V35 modules');
 const state={value:enabled?1:0};
 const originalFragment=rm.fragmentShader;
 let f=replaceOnce(originalFragment,'void main(){',`uniform float wet47On;${WET_GLSL}\nvoid main(){`);
 const reflOld='gl_FragColor=vec4(r35*vec3(.97),a35);';
 f=replaceOnce(f,reflOld,`
  if(wet47On>.5){
   float c47=wet47Coverage(p35,n35Wet),pool47=wet47Pool(p35,n35Wet);
   float Fresnel47=wet47Fresnel(facing);
   vec2 uv47=vUv.xy/vUv.w;
   vec2 texel47=vec2(1./512.,1./384.);
   // Moisture only smooths the actual reflected view; no invented neon.
   vec2 warp47=(vec2(n35(n35Meters*5.1),n35(n35Meters.yx*6.3))-.5)*texel47*2.0*(1.-pool47);
   uv47+=warp47;
   float blur47=mix(3.2,.75,pool47)*(1.-.22*c47);
   vec2 d47=texel47*blur47;
   vec3 rr47=texture2D(tDiffuse,uv47).rgb*.40;
   rr47+=(texture2D(tDiffuse,uv47+vec2(d47.x,0.)).rgb+
          texture2D(tDiffuse,uv47-vec2(d47.x,0.)).rgb+
          texture2D(tDiffuse,uv47+vec2(0.,d47.y)).rgb+
          texture2D(tDiffuse,uv47-vec2(0.,d47.y)).rgb)*.15;
   float edge47=smoothstep(0.,.015,min(min(uv47.x,1.-uv47.x),min(uv47.y,1.-uv47.y)));
   // Water/air exact dielectric reflectance, weighted by partial coverage.
   float alpha47=clamp(c47*Fresnel47,0.,.62)*n35Fade*edge47;
   gl_FragColor=vec4(rr47,alpha47);
  }else{${reflOld}}
 `);
 rm.uniforms.wet47On=state;rm.fragmentShader=f;rm.needsUpdate=true;
 material.onBeforeCompile=function(sh,renderer){
  orig.call(this,sh,renderer);
  sh.uniforms.wet47On=state;
  let fs=replaceOnce(sh.fragmentShader,'varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;',`varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;uniform float wet47On;\n${WET_GLSL}`);
  const col='diffuseColor.rgb*=n33Variance*(.94+.12*n33Macro)*(1.-.27*n33Film);';
  fs=replaceOnce(fs,col,`
   float pore47=wet47Pore(n33WetField,n33Wet),cover47=wet47Coverage(n33WetField,n33Wet),pool47=wet47Pool(n33WetField,n33Wet);
   if(wet47On>.5){
    // Source ash-beige analogue, not source-photo relighting. Pore absorption
    // and surface reflection are different terms; leave existing grit maps.
    float tile47=.90+.20*n33Hash(n33Block*12.+n33Tile.xy);
    diffuseColor.rgb*=tile47*(.96+.08*n33Macro)*(1.-.19*pore47)*vec3(1.08,1.11,1.14);
   }else{${col}}
  `);
  fs=replaceOnce(fs,'diffuseColor.rgb*=1.-n33Seam*.20;', 'diffuseColor.rgb*=1.-n33Seam*mix(.20,.27,wet47On);');
  const rough='roughnessFactor=mix(max(.70,roughnessFactor),.31,n33Film);\n   roughnessFactor=mix(roughnessFactor,.10,n33Pool);\n   roughnessFactor=mix(roughnessFactor,.93,n33Seam*.60);';
  fs=replaceOnce(fs,rough,`
   if(wet47On>.5){
     // Planar layer handles the strongest wet mirror; retain a broader
     // microfacet lobe on damp rough granite to avoid doubling that mirror.
     roughnessFactor=mix(max(.70,roughnessFactor),.44,pore47);
     roughnessFactor=mix(roughnessFactor,.24,pool47);
     roughnessFactor=mix(roughnessFactor,.91,n33Seam*.65);
   }else{${rough}}
  `);
  const normal='normal=normalize(mix(normal,nonPerturbedNormal,clamp(n33Film*.40+n33Pool*.45,0.,.85)));';
  fs=replaceOnce(fs,normal,`
   if(wet47On>.5){
    normal=normalize(mix(normal,nonPerturbedNormal,clamp(cover47*.32+pool47*.44,0.,.80)));
    // Sub-mm chamfer on the physical 5mm nominal joint. Analytic derivative
    // footprint suppresses subpixel geometry shimmer at walking distances.
    #ifdef USE_NORMALMAP_TANGENTSPACE
     float bevel47=(smoothstep(0.,.0025,n33Distance)*(1.-smoothstep(.003,.008,n33Distance)))*min(1.,.003/max(.003,n33AA));
     vec2 edgeDir47=vec2(n33Within.x<n33Tile.z*.075?1.:-1.,n33Within.y<n33Tile.w*.075?1.:-1.);
     vec2 slope47=(n33Edge.x<n33Edge.y?vec2(edgeDir47.x,0.):vec2(0.,edgeDir47.y))*.22*bevel47;
     normal=normalize(normal-tbn[0]*slope47.x-tbn[1]*slope47.y);
    #endif
   }else{${normal}}
  `);
  sh.fragmentShader=fs;
 };
 material.customProgramCacheKey=function(){return key.call(this)+':wet-film-v47';};material.needsUpdate=true;
 const geom=paver.geometry,reflectGeom=reflector.geometry;
 return {setEnabled(on){state.value=on?1:0;},audit(){return {enabled:state.value===1,source:'V35 existing texture and nominal joint; partial water coverage authored, exact IOR 1.333 dielectric Fresnel; no new reflection target',nativeGeometryUnchanged:paver.geometry===geom,initialReflectorGeometry:reflectGeom.uuid,sameMaterial:paver.material===material};}};
}

/** T1 source-pinned diagnostic: correct GLTF V inversion and model two skins
 * at physical world height in all moods. Optional T2 dusk core radiance test;
 * no new geometry, textures, live passes or broad scene light changes.
 */
import * as T from 'three';
export const TOWER=Object.freeze({
 mesh:'measured_upperLandmarks001_106',material:'Shanghai Tower 144-panel architectural glazing',
 citySHA:'71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef',
 proxySHA:'274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9',
 attributeSHA:{normal:'f671a688e2fa26dc8fe421009730c29c5f46915ef32e94d825c78868cfa49c77',position:'21a61682f81d8bed3e5518c63afe2180475262da93168c8cea70846b5bed6ef9',uv:'b406d6d456bdc852a79f20c4574936d7cd4099e487a1ee4803926ecc375f3521',uv1:'b406d6d456bdc852a79f20c4574936d7cd4099e487a1ee4803926ecc375f3521',index:'8b7ffe7204f8581c1b38f0cc2d9f39940085712cc68748183c7b4302a7e1a3eb'},
 centerXZ:[-1428.5159658909538,-913.2358150578532],grade:-2.03,height:632,panels:144,triangles:39452,
 // Native source height breaks are provisional (not a survey). The architect
 // documents 4.5 / 4.3m ring-pipe spacing, 9 zones, 580/561/632m anchors.
 // Radius chosen >=2.5m inside observed native min over entire interval.
 // Zone 9 (above 561m) has no separate cylindrical inner curtain wall.
 zones:[[0,45,34.8],[45,105,32.4],[105,169,30],[169,235,27.8],[235,302,26],[302,369,24],[369,435,22.2],[435,501,20.5],[501,561,19.1]],bandLevels:[45,105,169,235,302,369,435,501,561,580],
 min:[-1479.5977021611486,-2.076366904970598,-954.0817458555255],max:[-1376.706180203081,630.047538243502,-858.3412142230904]
});
const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength)))).map(x=>x.toString(16).padStart(2,'0')).join('');
export const worldHeight=y=>Math.max(0,Math.min(TOWER.height,y-TOWER.grade));
const sat=x=>Math.max(0,Math.min(1,x));
export function bandCoverage(h,half,foot,at){const lo=h-Math.max(.0001,foot)/2,hi=h+Math.max(.0001,foot)/2;return sat((Math.min(hi,at+half)-Math.max(lo,at-half))/(hi-lo))}
export function periodCoverage(x,width,foot){const d=Math.min(1,Math.max(0,width)),w=Math.max(.0001,foot),integral=t=>{let k=Math.floor(t+d/2);return k*d+Math.min(d,t+d/2-k)};return sat((integral(x+w/2)-integral(x-w/2))/w);}
export function innerSkinHit(world,dir){
 const h=worldHeight(world.y),q=[world.x-TOWER.centerXZ[0],world.z-TOWER.centerXZ[1]],a=dir.x*dir.x+dir.z*dir.z,b=q[0]*dir.x+q[1]*dir.z;
 if(a<1e-8||b>=0||h>=561)return null;let best=null;
 for(const [lo,hi,r] of TOWER.zones){let c=q[0]*q[0]+q[1]*q[1]-r*r,d=b*b-a*c;if(d<=0||c<=0)continue;let t=(-b-Math.sqrt(d))/a;if(t<=0||t>75)continue;let hh=world.y+dir.y*t-TOWER.grade;if(hh<lo||hh>=hi)continue;if(!best||t<best.t)best={t,h:hh,radius:r,point:[world.x+t*dir.x,world.y+t*dir.y,world.z+t*dir.z],lo,hi};}
 return best;
}
export async function inspectTowerV89(scene,assetSHA){
 if(![TOWER.citySHA,TOWER.proxySHA].includes(assetSHA))throw Error('Unexpected exact city asset SHA');
 scene.updateMatrixWorld(true);let targets=[];scene.traverse(o=>{if(o.isMesh&&o.name===TOWER.mesh)targets.push(o);});if(targets.length!==1)throw Error('Native tower mesh count changed');
 const o=targets[0],g=o.geometry,mat=o.material;if(!mat||Array.isArray(mat)||mat.name!==TOWER.material)throw Error('Native tower shader material changed');
 const cache=mat.customProgramCacheKey?.();if(cache!=='tower-144-aperture-glaze-v1-1-local-photo-depth-v2-5-2-day-balance-v1-6-bluehour-tower-v1-blueglass-v2-tower')throw Error('Native tower shader cache chain changed '+cache);
 let owners=0;scene.traverse(x=>{if(x.isMesh&&[].concat(x.material||[]).includes(mat))owners++;});if(owners!==1)throw Error('Shared tower material');
 for(const [k,v] of Object.entries(TOWER.attributeSHA)){const a=k==='index'?g.index:g.attributes[k];if(!a||await sha(a.array)!==v)throw Error('Native tower buffer mismatch '+k);}
 if(g.index.count!==TOWER.triangles*3)throw Error('Native tower triangle mismatch');
 const box=new T.Box3().setFromObject(o),dist=(a,b)=>a.distanceTo(new T.Vector3(...b));if(dist(box.min,TOWER.min)>.002||dist(box.max,TOWER.max)>.002)throw Error('Native tower world bounds changed');
 let bottomN=0,topN=0,maxInverseDeviation=0,clearance=Infinity;const p=g.attributes.position,uv=g.attributes.uv,v=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const h=worldHeight(v.y),vv=uv.getY(i);if(h<1&&vv>.99)bottomN++;if(h>630&&vv<.004)topN++;
  // Flat cap UVs are deliberately degenerate; evaluate regular curtain-wall
  // vertices, and prohibit relying on inversion in rendered physical height.
  if(vv>0.005&&vv<.995)maxInverseDeviation=Math.max(maxInverseDeviation,Math.abs((1-vv)*632-h));
  const z=TOWER.zones.find(([lo,hi])=>h>=lo&&h<hi);if(z)clearance=Math.min(clearance,Math.hypot(v.x-TOWER.centerXZ[0],v.z-TOWER.centerXZ[1])-z[2]);
 }
 if(bottomN<100||topN<1||maxInverseDeviation>.22||clearance<2.2)throw Error('Native height/inner envelope evidence changed '+JSON.stringify({bottomN,topN,maxInverseDeviation,clearance}));
 return {o,mat,proof:{assetSHA,cache,owners,bounds:[box.min.toArray(),box.max.toArray()],bottomN,topN,maxInverseDeviation,minInnerClearanceM:clearance,triangles:TOWER.triangles}};
}
const zones=TOWER.zones.map(([lo,hi,r])=>`towerT1Hit(${lo.toFixed(1)},${hi.toFixed(1)},${r.toFixed(2)},qw,dir,hw,innerT,innerH,innerR);`).join('\n');
const band=TOWER.bandLevels.map(h=>`towerT1Band(hw,3.2,towerT1fo,${h.toFixed(1)})`).join('+'); // integrate finite coverage, then clamp
const common=`uniform float towerT1Enabled;
uniform float towerTrueWorldHeight;
float towerT1Integral(float x,float w){float f=floor(x+w*.5);return f*w+min(w,x+w*.5-f);}
float towerT1Period(float x,float w,float fp){fp=max(.0001,fp); return clamp((towerT1Integral(x+fp*.5,w)-towerT1Integral(x-fp*.5,w))/fp,0.,1.);}
float towerT1Band(float h,float halfw,float fp,float at){fp=max(.0001,fp);return clamp((min(h+fp*.5,at+halfw)-max(h-fp*.5,at-halfw))/fp,0.,1.);}
void towerT1Hit(float lo,float hi,float rr,vec2 q,vec3 d,float h,inout float bt,inout float bh,inout float br){
 float a=dot(d.xz,d.xz),b=dot(q,d.xz),c=dot(q,q)-rr*rr,disc=b*b-a*c;
 if(a<.00000001||b>=0.||disc<=0.||c<=0.)return;
 float t=(-b-sqrt(max(0.,disc)))/a,hh=h+d.y*t;
 if(t>0.&&t<bt&&t<75.&&hh>=lo&&hh<hi){bt=t;bh=hh;br=rr;}
}
`;
const shading=`if(towerT1Enabled>.5){
  // Use native metric y, never glTF's inverted UV V. World-space smooth
  // normals remain source-native. The glass is a thin parallel sheet;
  // the view ray reaches a separate physical-depth interior cylinder.
  float hw=clamp(vTowerW.y+2.03,0.,632.),towerT1fo=fwidth(hw);
  vec3 vn=normalize(vTowerN),vv=normalize(cameraPosition-vTowerW),dir=-vv;
  float angle=clamp(dot(vn,vv),0.,1.);
  vec3 rr=reflect(dir,vn);
  float skyDirection=max(0.,dot(normalize(vec3(rr.x,0.,rr.z)+vec3(.00001,0.,0.)),normalize(vec3(.94,0.,-.34))));
  float broad=pow(skyDirection,4.);
  vec3 skyR=mix(vec3(.10,.146,.204),vec3(.166,.193,.223),smoothstep(-.15,.42,rr.y));
  // Effective dusk sky term, constrained with numerical appearance only.
  // Fresnel is angle-dependent; large reflectance variation is broad and
  // coherent with actual normals, not panel hash or screen-projected noise.
  float fr=.09+.48*pow(1.-angle,3.);
  vec3 reflected=skyR*(fr+.088)*(.75+.48*broad);
  float mech=clamp(${band},0.,1.);
  float floorH=(hw>435.&&hw<561.)?4.3:4.5;
  float outerFloor=towerT1Period(hw/floorH,.356/floorH,fwidth(hw/floorH));
  float panel=vTowerUV.x*144.;
  float mullion=towerT1Period(panel,.035,fwidth(panel)); 
  vec2 qw=vTowerW.xz-vec2(-1428.515966,-913.235815);
  float innerT=76.,innerH=0.,innerR=0.;
  if(hw<561.&&angle>.015){
   ${zones}
  }
  float hit=step(innerT,75.);
  float innerFloor=clamp(innerH,0.,561.)/((innerH>435.&&innerH<561.)?4.3:4.5);
  vec2 iq=qw+dir.xz*min(innerT,75.);
  float iu=atan(iq.y,iq.x)*innerR; // Gensler inner curtain-wall B module 1m
  float inLine=towerT1Period(innerFloor,.095,fwidth(innerFloor));
  float inMull=towerT1Period(iu,.045,fwidth(iu));
  float lobby=clamp(${TOWER.bandLevels.slice(0,9).map(h=>`towerT1Band(innerH,1.3,fwidth(innerH),${(h+5.0).toFixed(1)})`).join('+')},0.,1.);
  // Transmitted low-frequency atrium/inner stack response; no invented
  // tenant-light map. Small warm lobby glows limited to source-supported
  // level transitions. Same physical effect in a reflected camera.
  vec3 core=vec3(.036,.047,.056)*(1.-inMull*.35)+vec3(.016,.017,.017)*inLine+vec3(.050,.030,.013)*lobby;
  vec3 voidCore=vec3(.009,.015,.020);
  vec3 transmitted=mix(voidCore,core,hit)*(1.-fr)*(.65+.35*angle);
  vec3 exterior=reflected+transmitted;
  exterior*=1.-.47*mech;
  exterior=mix(exterior,exterior*vec3(.75,.80,.85),mullion*.56);
  exterior+=vec3(.031,.035,.037)*outerFloor*(1.-mech)*(.42+.40*broad);
  // Upper Zone 9 has a distinct empty envelope, not an inverted bright
  // animated crown below the river. No unobserved ad content.
  if(hw>580.)exterior=reflected*.82+vec3(.009,.017,.025)+vec3(.018,.021,.027)*outerFloor;
  outgoingLight=exterior;
}
`;
function once(s,needle,repl){if(s.split(needle).length!==2)throw Error('Pinned tower shader token mismatch: '+needle);return s.replace(needle,repl);}
export function augmentTowerShaderT1(shader,uniform,heightUniform){
 // Fail closed on exact V89 shader assembly; old day and night path remains
 // bitwise source expressions. Preserve all original uniforms and texture
 // bindings. Only replace tower outgoing radiance in the requested dusk state.
 for(const token of ['float h=vTowerUV.y*632.;','varying vec3 vTowerW,vTowerN;','vec3 reflectSky=mix(vec3(.055,.078,.099),vec3(.101,.123,.143),litSide);','if(blueGlassV2>.5){','uniform float blueHourTower;'])if(!shader.fragmentShader.includes(token))throw Error('Unexpected source tower shader '+token);
 shader.uniforms.towerT1Enabled=uniform;shader.uniforms.towerTrueWorldHeight=heightUniform;
 shader.fragmentShader=once(shader.fragmentShader,'#include <common>','#include <common>\n'+common);
 shader.fragmentShader=once(shader.fragmentShader,'float h=vTowerUV.y*632.;','float h=(towerTrueWorldHeight>.5)?clamp(vTowerW.y+2.03,0.,632.):vTowerUV.y*632.;');
 shader.fragmentShader=once(shader.fragmentShader,'#include <opaque_fragment>',shading+'\n#include <opaque_fragment>');
 return shader;
}
export async function prepareTowerT1(scene,assetSHA){
 const {o,mat,proof}=await inspectTowerV89(scene,assetSHA);
 const hook=mat.onBeforeCompile,cache=mat.customProgramCacheKey,uniform={value:0},heightUniform={value:0};let enabled=false,mode='day',compiled=false;
 const wrapper=function(sh,r){hook.call(mat,sh,r);augmentTowerShaderT1(sh,uniform,heightUniform);compiled=true};
 const cacheWrapper=function(){return cache?.call(mat)+'-tower-T2-worldheight-radiance-v89'};
 // Install only on actual review request. Disabling restores exact hooks.
 function setEnabled(on){on=!!on;if(on===enabled)return audit();if(on){if(o.material!==mat||mat.onBeforeCompile!==hook||mat.customProgramCacheKey!==cache)throw Error('Native tower shader ownership changed');mat.onBeforeCompile=wrapper;mat.customProgramCacheKey=cacheWrapper;}else{if(mat.onBeforeCompile!==wrapper||mat.customProgramCacheKey!==cacheWrapper)throw Error('Tower T1 hook ownership changed');mat.onBeforeCompile=hook;mat.customProgramCacheKey=cache;}enabled=on;heightUniform.value=enabled?1:0;uniform.value=enabled&&mode==='dusk'?1:0;mat.needsUpdate=true;return audit();}
 function setMode(m){if(!['day','dusk','night'].includes(m))throw Error('Invalid tower mood');mode=m;uniform.value=enabled&&mode==='dusk'?1:0;}
 function audit(){return {...proof,enabled,mode,active:uniform.value===1,physicalHeightActive:heightUniform.value===1,compiled,sourceRestored:!enabled&&mat.onBeforeCompile===hook&&mat.customProgramCacheKey===cache,additionalDraws:0,additionalTriangles:0,additionalTextures:0,additionalRenderPasses:0};}
 return {setEnabled,setMode,audit};
}

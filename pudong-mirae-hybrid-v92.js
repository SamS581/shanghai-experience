// Numeric source appearance anchors on physically distinct surfaces. No photo
// texture, no camera-facing image; source-supported and inferred colors tagged.
// Output radiance preimage approximates the preview's Three ACES/exposure1.1.
const A=[[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]],B=[[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]];
const IA=[[1.76474097,-.67577768,-.08896329],[-.14702785,1.16025151,-.01322366],[-.03633683,-.16243644,1.19877327]],IB=[[.64303825,.31118675,.04577546],[.05926869,.93143649,.00929492],[.0059619,.06392902,.93011838]];
const dot=(a,v)=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2],mul=(M,v)=>M.map(a=>dot(a,v)),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const linear=x=>{x=clamp(x/255,0,1);return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
const srgb=x=>{x=clamp(x,0,1);return 255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);};
// Solve componentwise RRTAndODTFit positive root after inverse ACES matrices;
// preserve actual display-color target without claiming measured albedo.
export function sourceRGBToRadiance(rgb,exposure=1.1){
 const q=mul(IB,rgb.map(linear)).map(y=>clamp(y,0,.98));const x=q.map(y=>{const a=1-.983729*y,b=.0245786-.432951*y,c=-.000090537-.238081*y;return Math.max(0,(-b+Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a));});
 return mul(IA,x).map(v=>clamp(v*.6/exposure,0,20));
}
export function radianceToSourceRGB(v,exposure=1.1){const x=mul(A,v.map(q=>q*exposure/.6)).map(q=>(q*(q+.0245786)-.000090537)/(q*(.983729*q+.432951)+.238081));return mul(B,x).map(srgb);}
export function validateMiraeHybridData(data){const s=data?.summary;if(s?.schema!=='mirae-hybrid-v92-sampled-appearance'||s.sourceNativeGLBSHA256!=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'||s.sourceEmbeddedDaySHA256!=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2'||s.sourceNight1SHA256!=='ce60d155982685d5f2d2afe3bb3bd4c41f0fc129debe067d15d462da98454284'||s.physicalPanes!==2744||s.observedNativeEdges!==18||s.observedDayPaneColors!==494||s.observedDaySpandrelColors!==518||s.observedDayCrownEdges!==14||data.edges?.length!==41)throw Error('Mirae hybrid numeric sample provenance mismatch');
 const validRGB=q=>Array.isArray(q)&&q.length===3&&q.every(x=>Number.isInteger(x)&&x>=0&&x<=255);let total=0,observed=0,spandrel=0,crown=0;
 for(const [j,e] of data.edges.entries()){if(e.edge!==j||!validRGB(e.crownTarget)||![0,1].includes(e.crownSupport)||!Number.isInteger(e.panesPerFloor)||e.rows?.length!==28)throw Error('Mirae hybrid edge mismatch');crown+=e.crownSupport;for(const row of e.rows){if(row.length!==e.panesPerFloor)throw Error('Mirae hybrid pane row mismatch');for(const c of row){if(c.length!==8||![c[0],c[1],c[2],c[7]].every(validRGB)||!c.slice(3,7).every(x=>x===0||x===1))throw Error('Mirae hybrid numeric sample malformed');total++;observed+=c[3];spandrel+=c[4];}}}
 if(total!==2744||observed!==494||spandrel!==518||crown!==14)throw Error('Mirae hybrid source support counts changed');return data;}
export async function loadMiraeHybridData(url='./private-assets/pudong-mirae-hybrid-v92.json'){const res=await fetch(url);if(!res.ok)throw Error('Missing private Mirae numeric sample asset');return validateMiraeHybridData(await res.json());}
export function createMiraeHybridAppearance(data){validateMiraeHybridData(data);const cache=new Map(),sample=rgb=>{const key=rgb.join(',');let x=cache.get(key);if(!x){x=sourceRGBToRadiance(rgb);cache.set(key,x);}return x;};
 const crown=data.summary.sourceNightCrownStats,bright=sample(crown.brightRGB),dark=sample(crown.darkRGB),duty=clamp(crown.brightRedFraction220*.76,.13,.24);
 const observed=new Set([0,1,2,3,4,5,6,30,31,32,33,34,35,36,37,38,39,40]);
 const neutral={day:[0,0,0],night:[0,0,0],weight:[0,0]};
 function pane(e,j,i,role){const q=data.edges[e].rows[j][i],glass=role==='glass',frame=role==='frame';const day=sample(glass?q[0]:q[1]).map(v=>v*(frame?.84:1)),night=sample(glass?q[2]:q[7]).map(v=>v*(frame?.73:1));const evidence=glass?q[3]:q[4];const local=q[6]===1;
  // Inferred source-like material on unobserved segments, not labelled as
  // precise real window color. Source-covered pane confidence is explicit.
  const wd=evidence?.88:observed.has(e)?.69:.42,wn=local?.84:.63;
  return {day,night,weight:[wd,wn]};
 }
 function crownPane(e,media=false){const q=data.edges[e];return {day:sample(q.crownTarget),night:media?dark:sample([28,39,45]),weight:[q.crownSupport?.88:observed.has(e)?.68:.42,media?.88:.60]};}
 return {pane,crownPane,neutral,bright,dark,duty};
}
export function attachMiraeHybridAppearance(material,phase,role,appearance){
 const hook=material.onBeforeCompile,prior=material.customProgramCacheKey?.bind(material);
 material.onBeforeCompile=(sh,renderer)=>{hook.call(material,sh,renderer);sh.uniforms.hybridMiraePhase=phase;sh.uniforms.hybridMiraeBright={value:appearance.bright};sh.uniforms.hybridMiraeDark={value:appearance.dark};sh.uniforms.hybridMiraeDuty={value:appearance.duty};
 sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nattribute vec3 aMiraeDay,aMiraeNight;attribute vec2 aMiraeWeight;varying vec3 vMiraeDay,vMiraeNight;varying vec2 vMiraeWeight;`).replace('#include <project_vertex>',`#include <project_vertex>\nvMiraeDay=aMiraeDay;vMiraeNight=aMiraeNight;vMiraeWeight=aMiraeWeight;`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vMiraeDay,vMiraeNight;varying vec2 vMiraeWeight;uniform float hybridMiraePhase,hybridMiraeDuty;uniform vec3 hybridMiraeBright,hybridMiraeDark;
 float hybridLedIntegral(float x,float duty){return floor(x)*duty+clamp(fract(x)-(.5-duty*.5),0.,duty);}`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 // Source display appearance, not measured de-lit PBR albedo. Inferred and
 // observed numerical samples carry different weights; physical geometry,
 // reflectance, view response, lighting and fog always remain in the mix.
 float hPhase=hybridMiraePhase;float fromDay=1.-smoothstep(.0,.56,hPhase);
 float fromNight=smoothstep(.22,.91,hPhase);float nightMix=smoothstep(.26,.86,hPhase);
 vec3 dayAnchor=vMiraeDay*mix(1.,.34,smoothstep(.0,.52,hPhase));
 vec3 nightAnchor=vMiraeNight*mix(.36,1.,smoothstep(.27,.98,hPhase));
 ${role==='media'?`float hx=muv.x/.83;float fw=max(.006,fwidth(hx));float duty=hybridMiraeDuty;float cov=clamp((hybridLedIntegral(hx+fw*.5,duty)-hybridLedIntegral(hx-fw*.5,duty))/fw,0.,1.);
 // Sampled darker red background and bright red bars, exact filtered
 // coverage even when individual strips are smaller than a screen pixel.
 nightAnchor=mix(hybridMiraeDark,hybridMiraeBright,cov)*mix(.30,1.,smoothstep(.35,.98,hPhase));`:''}
 vec3 target=mix(dayAnchor,nightAnchor,nightMix);float w=mix(vMiraeWeight.x,vMiraeWeight.y,nightMix);w*=max(fromDay,fromNight);
 // Preserve a material/view-dependent physical contribution and do not
 // let the measured display-radiance anchor erase all spatial response.
 outgoingLight=mix(outgoingLight,target,clamp(w,0.,.92));
 #include <opaque_fragment>`);
 };material.customProgramCacheKey=()=> (prior?prior():'mirae')+'-hybrid-appearance-v92-'+role;material.needsUpdate=true;return material;
}

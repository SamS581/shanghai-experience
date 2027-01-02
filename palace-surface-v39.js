/** Source-conditioned Palace facade material and architectural-light transfer.
 * The 2020 N11/N12 day and N14 dusk primary photos are reference only.
 * No site pixels copied into maps; CC0 brick interior grain and native geometry.
 */
import * as T from 'three';
export const PALACE_TILE={w:.145,h:.072,joint:.005};
export const PALACE_UPLIGHT_BANDS=[5.25,9.75,14.33,18.91,23.49,28.10];
export const PALACE_ROOF_TEXT={centerM:13.4,widthM:9.6,heightM:.72};
export function palaceBandWeight(y){return Math.max(...PALACE_UPLIGHT_BANDS.map(a=>Math.exp(-Math.abs(y-a+.035)/.28)));}
export function preparePalaceV37({enabled=true,textures,cleanMineral}={}){
 const on={value:enabled?1:0},records=[],grain=[.3,.08125];
 function config(m,kind){
  let old={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,metric:m.userData.metric,color:m.color.clone(),normalScale:m.normalScale.clone(),roughness:m.roughness};
  // Preserve the existing geometry UV metric when moving to a finer scan.
  // Set the *texture repeat* to original geometry metric divided by swatch period.
  let maps=null,color,normalScale,roughness;
  if(kind==='cream'){maps=[textures.cream,textures.normal,textures.roughness];color=0xf0e6d8;normalScale=new T.Vector2(.26,.26);roughness=.80;}
  else if(kind==='red'){color=0xf3e5d8;normalScale=new T.Vector2(.36,.36);roughness=.78;}
  else if(kind==='trim'){maps=[textures.clay,textures.normal,textures.roughness];color=0xffeee2;normalScale=new T.Vector2(.29,.29);roughness=.75;}
  else if(kind==='base'){if(cleanMineral)maps=[cleanMineral.color,cleanMineral.normal,cleanMineral.roughness];color=0xc4b9a9;normalScale=new T.Vector2(.34,.34);roughness=.83;}
  const localMaps=maps?.map(t=>{if(!t)return null;const p=t.clone();p.wrapS=p.wrapT=T.RepeatWrapping;p.anisotropy=8;
       const metric=old.metric??[1.6,1.6];p.repeat.set(metric[0]/(kind==='base'?1.6:grain[0]),metric[1]/(kind==='base'?1.6:grain[1]));p.needsUpdate=true;return p;});
  function apply(state){m.map=state&&localMaps?localMaps[0]:old.map;m.normalMap=state&&localMaps?localMaps[1]:old.normalMap;m.roughnessMap=state&&localMaps?localMaps[2]:old.roughnessMap;m.color.copy(state?new T.Color(color):old.color);m.normalScale.copy(state?normalScale:old.normalScale);m.roughness=state?roughness:old.roughness;m.needsUpdate=true;}
  records.push({m,kind,apply});apply(on.value>0);
 }
 return {on,config,setEnabled(v){on.value=v?1:0;for(const x of records)x.apply(!!v);},audit(){return {enabled:on.value>0,materialCount:records.length,roles:records.map(x=>x.kind),tile:PALACE_TILE,roofText:PALACE_ROOF_TEXT,lightBands:PALACE_UPLIGHT_BANDS,source:'N11/N12/N14 photo study; approximate physical tile spacing and modeled light, not measured photometry'};}};
}
export function installPalaceSourceLight(mat,frame,grade,kind,role,control,bayPlan){
 // Call only after native HN1 light hook; preserve prior program when off.
 const prior=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey.bind(mat);
 const L=frame.L;
 const visibleBays=bayPlan.bays.filter(x=>![6,7,10,11].includes(x.i));
 const returnAxes=visibleBays.flatMap(b=>[b.x-b.w*.5-.27,b.x+b.w*.5+.27]);
 const boundaryAxes=[0,...bayPlan.bays.slice(1).map((b,i)=>(b.x+bayPlan.bays[i].x)*.5),L];
 const axes=[...returnAxes,...boundaryAxes].map(x=>x.toFixed(4));
 
 mat.onBeforeCompile=(sh,renderer)=>{
  prior(sh,renderer);sh.uniforms.p37On=control.on;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   uniform float p37On;
   float p37Hash(vec2 c){return fract(sin(dot(c,vec2(41.37,93.13)))*43758.5453);}
   vec2 p37Grid(vec2 p,vec2 sz,float width){vec2 q=vec2((p.x+mod(floor(p.y/sz.y),2.)*sz.x*.5)/sz.x,p.y/sz.y);vec2 d=min(fract(q),1.-fract(q))*sz;float a=max(.001,max(fwidth(p.x),fwidth(p.y))*.55);float j=(1.-smoothstep(width*.5,width*.5+a,min(d.x,d.y)))*min(1.,width/max(width,2.*a));return vec2(j,p37Hash(floor(q)));}`);
  if(kind==='cream'||kind==='base'){
   const sz=kind==='cream'?'vec2(.145,.072)':'vec2(1.04,.45)',j=kind==='cream'?'.005':'.009';
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(p37On>.5){vec3 p37N=normalize(hnNorm);float face=max(0.,dot(p37N,hnNormal));
    vec2 p37Coord=vec2(dot(hnWorld-hnOrigin,hnAxis),hnWorld.y-hnGrade);
    vec2 cell37=p37Grid(p37Coord,${sz},${j});
    diffuseColor.rgb*=mix(1.,(.96+.08*cell37.y)*(1.-cell37.x*${kind==='cream'?'.22':'.28'}),face);
    }`);
  }
  const oldNeedle='reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.55,.24)';
  if(!sh.fragmentShader.includes(oldNeedle))throw Error('Missing native palace HN1 wash');
  sh.fragmentShader=sh.fragmentShader.replace(oldNeedle,'if(p37On<.5) '+oldNeedle);
  // HN1 vars xx,yy,forward,relief are already in same lights_fragment_end
  // scope. Add a finite soft strip near the actual projecting horizontal mouldings,
  // with supplementary downward/upward geometry normals and vertical returns.
  const needle=sh.fragmentShader.indexOf('if(p37On<.5) '+oldNeedle);
  const semi=sh.fragmentShader.indexOf(';',needle);
  sh.fragmentShader=sh.fragmentShader.slice(0,semi+1)+`
   if(p37On>.5){
    float strip37=0.,rise37=0.,wallRise39=0.,axis39=1000.;
    ${(bayPlan.lightBands??PALACE_UPLIGHT_BANDS).map(h=>`strip37=max(strip37,exp(-abs(yy-${h.toFixed(2)}+.035)/.36));rise37=max(rise37,exp(-abs(yy-${h.toFixed(2)}-.35)/.92));wallRise39=max(wallRise39,step(${h.toFixed(2)}-.12,yy)*exp(-max(0.,yy-${h.toFixed(2)})/.98));`).join('\n')}
    
    ${axes.map(x=>`axis39=min(axis39,abs(xx-${x}));`).join('\n')}
    float shaft39=exp(-pow(axis39/.38,2.))*wallRise39;
    vec3 pn37=normalize(hnNorm);float wall37=max(0.,dot(pn37,hnNormal));
    float side37=abs(dot(pn37,hnAxis)),under37=max(0.,-pn37.y);
    float clay37=${kind==='trim'?'1.10':kind==='red'?'0.95':kind==='cream'?'0.66':'0.40'};
    float panel37=1.0-.12*abs(cos(xx*1.13));
    float flux37=(.42*wall37+5.5*strip37*(.78*wall37+.45*under37+.20*side37)+1.65*rise37*(.39*wall37+.58*side37)+3.0*shaft39*(.53*wall37+.65*side37))*panel37*clay37;
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.64,.255)*(hnAmount*flux37*RECIPROCAL_PI);
   }
  `+sh.fragmentShader.slice(semi+1);
 };
 mat.customProgramCacheKey=()=>key()+';palace-source-v39-'+kind;
 mat.needsUpdate=true;
}

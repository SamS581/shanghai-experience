// Blue-hour curtain-wall appearance study; no screen-aligned image.
// Numerical palette: Lloyd Tudor (CC BY-SA, statistics only, 2024-02-10).
// Independent structural appearance reference: DvTor8303, CC0, 2026-04-18,
// 18:39:38 camera clock, Century Avenue (opposite side of tower).
// Physical floor/zone scales inherit the reviewed 144-panel tower model.
function augment(material,phase,tag,edit){
 const hook=material.onBeforeCompile,cache=material.customProgramCacheKey?.bind(material);
 material.onBeforeCompile=(sh,renderer)=>{
  hook.call(material,sh,renderer);sh.uniforms.blueGlassV2=phase;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float blueGlassV2;');
  edit(sh);
 };
 material.customProgramCacheKey=()=> (cache?cache():'')+'-blueglass-v2-'+tag;
 material.needsUpdate=true;return material;
}
export function attachBlueGlassTower(m,phase){
 return augment(m,phase,'tower',sh=>{
  // The actual outer glass is a continuous envelope over nine vertical zones.
  // Reference shows wider darker mechanical rings, broad floor glow and sparse
  // tenant lights, rather than tiny random blue blocks. Preserve upper geometry.
  sh.fragmentShader=sh.fragmentShader.replace('totalEmissiveRadiance=sky*(.25+.75*fres)',`
   if(blueGlassV2>.5){
     float zoneDistance=min(min(min(abs(h-45.),abs(h-105.)),min(abs(h-169.),abs(h-235.))),min(min(abs(h-302.),abs(h-369.)),min(min(abs(h-435.),abs(h-501.)),min(abs(h-561.),abs(h-580.)))));
     float mechanical=1.-smoothstep(3.,10.,zoneDistance);
     float lowZone=1.-smoothstep(25.,60.,zoneDistance);
     // Analytic reflected sky follows each physical normal/view reflection.
     // It is intentionally not an exact calibrated HDR illumination field.
     float litSide=pow(max(0.,dot(n,normalize(vec3(.75,.05,-.65)))),1.5);
     float glassF=.22+.78*pow(1.-clamp(abs(dot(n,v)),0.,1.),2.);
     vec3 reflectSky=mix(vec3(.055,.078,.099),vec3(.101,.123,.143),litSide);
     float floorline=spandrel*(1.-mechanical);
     vec3 interiorZone=vec3(.27,.20,.115)*(.16+.48*lowZone);
     // Multiple readable floors, suppress one-pixel noise with analytic fwidth
     // footprint as the tower recedes; glints remain linked to geometry.
     float windowWide=mix(.20,.75,smoothstep(.86,.95,core))*(1.-vert)*(1.-spandrel);
     totalEmissiveRadiance=(reflectSky*(.72+.55*glassF)*(1.-.77*mechanical)+
        vec3(.14,.16,.17)*floorline*(.24+.52*litSide)+interiorZone*windowWide*(1.-mechanical)+
        vec3(.15,.16,.145)*zone*.42+neon*.075)*(.74+.26*clamp(h/260.,0.,1.));
   }else totalEmissiveRadiance=sky*(.25+.75*fres)`);
 });
}
export function attachBlueGlassCity(m,sourceName,phase){
 const tag=/pearl/i.test(sourceName)?'pearl':/swfc/i.test(sourceName)?'swfc':/jin mao|crown silver/i.test(sourceName)?'jinmao':'other';
 if(tag==='other')return m;
 const group=tag==='pearl'?1:tag==='swfc'?2:3;
 return augment(m,phase,tag,sh=>{
  // Base night materials retain all atlas, actual source and night overlays.
  // Replace only dusk lighting on specific native materials.
  sh.fragmentShader=sh.fragmentShader.replace('totalEmissiveRadiance=emit*neonPhase;',`
  if(blueGlassV2>.5){
   vec3 normBlue=normalize(vNeonNormal);
   vec3 viewBlue=normalize(cameraPosition-w);
   vec3 reflBlue=reflect(-viewBlue,normBlue);
   float fresBlue=.12+.88*pow(1.-clamp(abs(dot(viewBlue,normBlue)),0.,1.),2.5);
   float sideWarm=pow(max(0.,dot(normBlue,normalize(vec3(.45,.04,-.89)))),2.);
   ${group===1?`
   float sphereBlue=clamp(1.-smoothstep(19.,25.,abs(h-95.2))+1.-smoothstep(18.,23.,abs(h-273.)),0.,1.);
   float aperture=pulse(fract(atan(pp.x,pp.y)*3./6.2831853+.25),.26,.74)*pulse(fract(h/15.6),.24,.82);
   vec3 shaftBlue=mix(vec3(.070,.073,.085),vec3(.028,.036,.047),aperture*.88);
   vec3 ballBlue=vec3(.032,.039,.061)+vec3(.14,.026,.046)*pow(max(0.,cos(h*.39)),16.);
   vec3 mutedBlue=mix(shaftBlue,ballBlue,sphereBlue);
   if(h>422.)mutedBlue=mix(mutedBlue,vec3(.35,.29,.12),smoothstep(425.,449.,h));
   emit=mix(emit,mutedBlue,.80);
   `:group===2?`
   // Broad blue and warm reflected panels visible in the reference, with
   // repeated true curtain-wall scale, not a narrow artificially white edge.
   vec3 reflTone=mix(vec3(.018,.056,.084),vec3(.20,.157,.111),sideWarm);
   float slab=pulse(fract(h/4.55),.025,.095);
   float mull=pulse(fract(u/2.5),.03,.095);
   vec3 panelBlue=reflTone*(.72+.40*fresBlue)*(1.-slab*.45-mull*.25);
   float tenantBlue=step(.93,rr)*win*.19;
   emit=panelBlue*1.35+windowColor*tenantBlue+emit*.30;
   `:`
   // Jin Mao's tiered steel crowns show alternating warm edge and dark recess.
   float ledge=pulse(fract(h/8.9),.035,.13);
   vec3 steelBlue=mix(vec3(.045,.054,.063),vec3(.125,.108,.083),sideWarm);
   float topBlue=smoothstep(320.,414.,h);
   emit=steelBlue*(.68+.46*fresBlue)+vec3(.21,.17,.12)*ledge*(.2+.65*topBlue)+emit*.43;
   `}
  }
  totalEmissiveRadiance=emit*neonPhase;`);
 });
}

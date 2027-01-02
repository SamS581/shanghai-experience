// Source register (2), CC0, and the exact architectural city's five material groups.
const names=['Pearl observed lattice','Pearl concrete','Pearl deck trim','Pearl recessed glass','Pearl spire steel']
export const power={value:0}
export function pearl(m,name){
 const id=names.indexOf(name)
 if(id<0)return m
 const prev=m.onBeforeCompile,cache=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>cache+'-pearl-r1-'+id
 m.onBeforeCompile=function(s,r){
  prev.call(this,s,r)
  const token='totalEmissiveRadiance=emit*neonPhase;'
  if(!s.fragmentShader.includes(token))throw Error('Expected native emission hook')
  s.uniforms.pearlsOn=power
  s.fragmentShader='uniform float pearlsOn;\n'+s.fragmentShader.replace(token,token+`
  if(pearlsOn>.5){
   float bearingP=atan(pp.x,pp.y)/6.2831853;
   float hueP=clamp(neonPhase,0.,1.);
   vec3 ruby=vec3(1.,.014,.059);
   vec3 coral=vec3(1.,.092,.126);
   vec3 glow=vec3(0.);
   float tier=clamp(floor((h-133.5)/21.),0.,4.);
   float deck=144.+21.*tier;
   float dh=abs(h-deck);
   
   float central=1.-smoothstep(4.,13.,length(pp));
   ${id===0?`
    bool low=h<150.;
    float t=(h-(low?95.2:273.))/(low?25.1:22.55);
    float lat=asin(clamp(t,-.999,.999));
    vec2 uv=vec2(bearingP*(low?38.:34.),lat*6.15);
    vec2 fw=min(vec2(1.),fwidth(uv));
    uv.x+=.5*mod(floor(uv.y+.5),2.);
    vec2 d=fract(uv+.5)-.5;
    vec2 blur=.006+fw*fw*.125;
    float dotP=exp(-.5*dot(d,d/blur))*.006/sqrt(blur.x*blur.y);
    float panel=smoothstep(-.52,-.38,t)*(1.-smoothstep(low?.29:.7,low?.43:.91,t));
    float belt=exp(-pow(abs(t+(low?.045:.22))*22.,2.));
    float bowl=smoothstep(.29,.99,-t);
    float spot=pow(max(0.,-t),10.);
    glow=ruby*(.027+.076*panel+bowl*1.02)+vec3(2.5,.39,.085)*spot;
    glow+=panel*(mix(coral,vec3(1.,.58,.19),belt)*dotP*6.2+vec3(.34,.038,.021)*belt);
   `:id===1?`
    float down=exp(-abs(fract((h-144.)/21.)-.76)*5.);
    float side=.5+.5*dot(normalize(vNeonNormal.xz+vec2(.0001)),normalize(-pp));
    float gap=mix(.74,1.,smoothstep(2.,5.,dh));
    glow=ruby*(.094+.34*side+central*(.82+2.1*down))*gap;
    if(h<110.)glow=ruby*(.16+.66*side+.65*central);
   `:id===2?`
    float edge=exp(-abs(dh-2.)*3.);
    glow=h<240.?ruby*(.075+.23*edge):coral*(.09+1.4*exp(-abs(h-313.)*.65));
   `:id===3?`
    float pin=pow(.5+.5*cos(bearingP*113.097),5.);
    glow=h<240.?ruby*(.028+.17*pin):coral*(.48+1.38*pin);
   `:`
    float rings=exp(-abs(h-388.)*.7)+exp(-abs(h-417.)*.65)+exp(-abs(h-336.)*.7);
    glow=ruby*(.12+rings*3.1);
    if(h>418.)glow=vec3(1.22,1.14,.87)*(smoothstep(419.,430.,h)-smoothstep(448.,460.,h));
   `}
   // Retain the subdued earlier phase. No daytime override.
   totalEmissiveRadiance=mix(totalEmissiveRadiance*.68+glow*.047,glow,smoothstep(.4,.99,hueP));
  }`)
 }
 return m
}

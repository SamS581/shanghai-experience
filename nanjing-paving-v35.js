// Source-informed nominal module, not an as-built survey. 2023 maintenance tender
// records 595/445/295 mm stone faces; nominal 600/450/300 mm joints inferred.
import * as T from 'three';
export const shapes=[[4,4],[4,3],[3,4],[4,2],[2,4],[3,3],[3,2],[2,3],[2,2]];
export function makeModules(){
 const W=12,N=8,data=new Uint8Array(W*N*W*4),records=[];
 for(let k=0;k<N;k++){
  const cells=Array(W*W).fill(-1),tiles=[];let attempt=0;
  const solve=()=>{
   if(++attempt>200000)throw Error('module search bound');
   const at=cells.indexOf(-1);if(at<0)return true;const x=at%W,y=at/W|0;
   const order=shapes.map((s,i)=>({s,rank:((i*19+k*31+x*13+y*17+i*k*7)%29)-s[0]*s[1]*1.65})).sort((a,b)=>a.rank-b.rank);
   for(const {s:[w,h]} of order){
    if(x+w>W||y+h>W)continue;const is=[];for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)is.push(j*W+i);
    if(is.some(i=>cells[i]>=0))continue;is.forEach(i=>cells[i]=tiles.length);tiles.push([x,y,w,h]);
    if(solve())return true;tiles.pop();is.forEach(i=>cells[i]=-1);
   }return false;
  };
  if(!solve())throw Error('tiling impossible');
  for(let i=0;i<cells.length;i++)data.set(tiles[cells[i]],((i/W|0)*W*N+k*W+i%W)*4);
  records.push(tiles);
 }
 return {data,records,width:W*N,height:W};
}
export function addNanjingPavingV35(nanjing,{enabled=true,path='./nanjing-v33-assets'}={}){
 const original=nanjing.floor.material, m=new T.MeshStandardMaterial({color:0xd2c0aa,roughness:.92,metalness:0,side:T.DoubleSide});
 const wet={value:.72},lookup=makeModules(),LUT=new T.DataTexture(lookup.data,lookup.width,lookup.height,T.RGBAFormat,T.UnsignedByteType);
 LUT.colorSpace=T.NoColorSpace;LUT.magFilter=LUT.minFilter=T.NearestFilter;LUT.generateMipmaps=false;LUT.needsUpdate=true;
 const loader=new T.TextureLoader();
 for(const [key,name] of [['map','stone'],['normalMap','normal'],['roughnessMap','rough']]){
  const t=loader.load(path+'/'+name+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(5.6);t.anisotropy=8;if(key==='map')t.colorSpace=T.SRGBColorSpace;m[key]=t;
 }
 m.normalScale.set(.62,.62);
 m.onBeforeCompile=sh=>{
  sh.uniforms.n33Wet=wet;sh.uniforms.n33Tiles={value:LUT};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 n33Meters;').replace('#include <project_vertex>','#include <project_vertex>\nn33Meters=uv*2.8;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;
  float n33Hash(vec2 q){return fract(sin(dot(q,vec2(23.41,77.13)))*43758.53);}
  float n33Noise(vec2 q){vec2 b=floor(q),p=fract(q);p=p*p*(3.-2.*p);return mix(mix(n33Hash(b),n33Hash(b+vec2(1.,0.)),p.x),mix(n33Hash(b+vec2(0.,1.)),n33Hash(b+1.),p.x),p.y);}
  `).replace('#include <map_fragment>',`#include <map_fragment>
   vec2 n33Block=floor(n33Meters/1.8),n33Local=mod(n33Meters,1.8)/.15;
   float n33Module=floor(8.*n33Hash(n33Block));vec2 n33Cell=floor(n33Local);
   vec4 n33Tile=floor(texture2D(n33Tiles,vec2((n33Module*12.+n33Cell.x+.5)/96.,(n33Cell.y+.5)/12.))*255.+.5);
   vec2 n33Within=(n33Local-n33Tile.xy)*.15;
   vec2 n33Edge=min(n33Within,n33Tile.zw*.15-n33Within);
   float n33Distance=min(n33Edge.x,n33Edge.y);
   float n33AA=max(.001,max(fwidth(n33Meters.x),fwidth(n33Meters.y))*.66);
   float n33Seam=(1.-smoothstep(.0025,.0025+n33AA,n33Distance))*min(1.,.005/max(.005,n33AA*2.));
   float n33Variance=.93+.14*n33Hash(n33Block*12.+n33Tile.xy);
   float n33Macro=n33Noise(n33Meters*.32);
   float n33WetField=n33Noise(n33Meters*.55)*.56+n33Noise(n33Meters*2.1)*.32+n33Noise(n33Meters*8.)*.12;
   float n33Film=smoothstep(.20,.78,n33WetField)*n33Wet;
   float n33Pool=smoothstep(.69,.86,n33WetField)*n33Wet;
   float n33Stripe=1.-smoothstep(.038,.044+n33AA,abs(abs(n33Meters.x)-.68));
   diffuseColor.rgb*=n33Variance*(.94+.12*n33Macro)*(1.-.27*n33Film);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.82,.92,1.04),n33Stripe*.65);
   diffuseColor.rgb*=1.-n33Seam*.20;
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(max(.70,roughnessFactor),.31,n33Film);
   roughnessFactor=mix(roughnessFactor,.10,n33Pool);
   roughnessFactor=mix(roughnessFactor,.93,n33Seam*.60);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(mix(normal,nonPerturbedNormal,clamp(n33Film*.40+n33Pool*.45,0.,.85)));
  `);
 };
 m.customProgramCacheKey=()=> 'nanjing-measured-format-granite-v35';
 let active=enabled;
 const api={setEnabled(on){active=!!on;nanjing.floor.material=active?m:original;return active;},setMode(mode){wet.value=mode==='day'?.07:mode==='night'?.62:.72;},audit(){const p=nanjing.floor.geometry.attributes.position;let lo=Infinity,hi=-Infinity;for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i));}return {active,tiles:lookup.records.map(x=>x.length),grainPeriodM:.5,jointM:.005,groundGradeRange:[lo,hi],geometryUnchanged:nanjing.floor.geometry===geometry,modeWet:wet.value,source:'2023 municipal maintenance tender, 2020 official construction report; layout, joint width and wetness inferred, original granite scan is CC0 analog.'};}};
 const geometry=nanjing.floor.geometry;api.setEnabled(active);return api;
}

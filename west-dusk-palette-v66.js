// Optional source-conditioned low-frequency western dusk sky, no source pixels.
// Keep existing overcast weather texture contribution and unmodified east.
import * as T from 'three';
import model from './reference/west-dusk-palette-v66.json' with {type:'json'};
const inM=new T.Matrix3().set(.59719,.35458,.04823,.07600,.90834,.01566,.02840,.13383,.83777);
const outM=new T.Matrix3().set(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602);
const inInv=inM.clone().invert(),outInv=outM.clone().invert();
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function srgbLinear(x){x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}
function displayLinear(x){return (x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)*255;}
export function invertSourceDisplayACES(rgb,exposure=1.08){
 if(!Array.isArray(rgb)||rgb.length!==3||!rgb.every(x=>Number.isFinite(x)&&x>=0&&x<=250)||!Number.isFinite(exposure)||exposure<=0)throw Error('Invalid bounded LDR sky palette');
 let v=new T.Vector3(...rgb.map(srgbLinear)).applyMatrix3(outInv);
 v.set(...v.toArray().map(y=>{y=clamp(y,0,.975);const a=1-.983729*y,b=.0245786-.432951*y,z=-.000090537-.238081*y;return (-b+Math.sqrt(Math.max(0,b*b-4*a*z)))/(2*a)}));
 v.applyMatrix3(inInv).multiplyScalar(.6/exposure);
 return v.set(Math.max(0,v.x),Math.max(0,v.y),Math.max(0,v.z));
}
export function sourceDisplayACES(v,exposure=1.08){
 const x=v.clone().multiplyScalar(exposure/.6).applyMatrix3(inM);
 x.set(...x.toArray().map(t=>(t*(t+.0245786)-.000090537)/(t*(.983729*t+.432951)+.238081)));
 return x.applyMatrix3(outM).toArray().map(x=>displayLinear(clamp(x,0,1)));
}
export function attachWestDuskPaletteV66(sky,{exposure=1.08,amount=.84}={}){
 const m=sky?.material,u=m?.uniforms;
 if(!u||!m.fragmentShader?.includes('gl_FragColor=vec4(c,1.);')||u.west66Enabled)throw Error('Expected native sky material, one attachment only');
 if(!Number.isFinite(amount)||amount<0||amount>1)throw Error('Invalid sky mix');
 const names=['horizon','lower','mid','high'];
 u.west66Palette={value:names.map(n=>invertSourceDisplayACES(model.palette[n].displayRGB,exposure))};
 u.west66Enabled={value:0};u.west66Amount={value:amount};
 const decl=`uniform float west66Enabled,west66Amount;
 uniform vec3 west66Palette[4];
 vec3 west66Sky(vec3 d){
  float e=degrees(asin(clamp(d.y,0.,1.)));
  vec3 c=mix(west66Palette[0],west66Palette[1],smoothstep(0.,12.,e));
  c=mix(c,west66Palette[2],smoothstep(12.,25.,e));
  c=mix(c,west66Palette[3],smoothstep(25.,50.,e));
  return c;
 }`;
 const replacement=`float horizontal66=length(d.xz);
 float west66Weight=smoothstep(.02,.72,d.x/max(horizontal66,.0001))*smoothstep(.0,.28,horizontal66);
 c=mix(c,west66Sky(d),west66Enabled*west66Amount*west66Weight);
 gl_FragColor=vec4(c,1.);`;
 m.fragmentShader=m.fragmentShader.replace('varying vec3 v;','varying vec3 v;'+decl).replace('gl_FragColor=vec4(c,1.);',replacement);
 if(!m.fragmentShader.includes('west66Weight'))throw Error('Sky shader insertion failed');
 m.needsUpdate=true;
 let active=false,mode=null;
 function sync(){u.west66Enabled.value=active&&mode==='dusk'?1:0;}
 return {setEnabled(on){active=!!on;sync();return this.audit();},setMode(v){mode=v;sync();},audit(){return {requested:true,enabled:active,active:u.west66Enabled.value===1,mode,amount,exposure,sourceDisplayRGB:Object.fromEntries(names.map(n=>[n,model.palette[n].displayRGB])),geometryUnchanged:true,eastUnchanged:true,duskOnly:true,radiometric:false,sourcePixelsEmbedded:false};}};
}

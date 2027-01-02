// Exactly one existing planar framebuffer; switch its mathematical reflector
// plane to the independently verified flat Nanjing surface when inside pocket.
// Keep upper deck geometry and material baseline intact outside pocket.
import * as T from 'three';
import {buildCoplanarPaverContinuation} from './coplanar-paver-extension-v1.js';
export function addNanjingReflectionV70(nanjing,mirror,{enabled=false}={}){
 if(!nanjing||!mirror)throw Error('Native paver mesh / shared reflector required');
 const baseline=mirror.geometry,year=mirror.position.y,original=nanjing.floor.geometry,p=original.attributes.position;
 let lo=Infinity,hi=-Infinity;for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i));}
 if(hi-lo>.001)throw Error('Pavement is not on one verified physical plane');
 const geom=original.clone();let q=geom.attributes.position;
 for(let i=0;i<q.count;i++)q.setY(i,0);geom.rotateX(Math.PI/2);geom.computeBoundingSphere();
 const y=hi+.003,mode={value:0},fade={value:0},wet={value:.72};
 const m=mirror.material;
 m.uniforms.n35On=mode;m.uniforms.n35Fade=fade;m.uniforms.n35Wet=wet;
 m.vertexShader=m.vertexShader.replace('varying vec3 vWorld;','varying vec3 vWorld;varying vec2 n35Meters;').replace('void main(){vUv=','void main(){n35Meters=uv*2.8;vUv=');
 m.fragmentShader=m.fragmentShader.replace('varying vec3 vWorld;','varying vec3 vWorld;varying vec2 n35Meters;uniform float n35On,n35Fade,n35Wet;')
 .replace('void main(){',`
 float h35(vec2 q){return fract(sin(dot(q,vec2(23.41,77.13)))*43758.53);}
 float n35(vec2 q){vec2 b=floor(q),p=fract(q);p=p*p*(3.-2.*p);return mix(mix(h35(b),h35(b+vec2(1.,0.)),p.x),mix(h35(b+vec2(0.,1.)),h35(b+1.),p.x),p.y);}
 void main(){`)
 .replace('gl_FragColor=vec4(r*color,a);',`
  if(n35On>.5){
   float p35=n35(n35Meters*.55)*.56+n35(n35Meters*2.1)*.32+n35(n35Meters*8.)*.12;
   float film35=smoothstep(.20,.78,p35)*n35Wet,pool35=smoothstep(.69,.86,p35)*n35Wet;
   float f35=.02+.98*pow(1.-facing,5.);
   float a35=clamp((.02+.23*film35+.12*pool35)*f35,0.,.29)*n35Fade;
   vec2 q35=vUv.xy/vUv.w;
   vec2 nr=(vec2(n35(n35Meters*5.1),n35(n35Meters.yx*6.3))-.5)*.009*(1.-pool35);
   q35+=nr;
   vec3 r35=texture2D(tDiffuse,q35).rgb*.40;
   float blur35=.0015+.005*(1.-pool35);
   r35+=(texture2D(tDiffuse,q35+vec2(blur35,0.)).rgb+texture2D(tDiffuse,q35-vec2(blur35,0.)).rgb+texture2D(tDiffuse,q35+vec2(0.,blur35)).rgb+texture2D(tDiffuse,q35-vec2(0.,blur35)).rgb)*.15;
   gl_FragColor=vec4(r35*vec3(.97),a35);
  }else gl_FragColor=vec4(r*color,a);
 `);
 m.needsUpdate=true;
 let active=enabled,inside=false,continuation=null,continuationMesh=null,continuationEnabled=false;
 const identity=new T.Matrix4();
 function sourceVisible(){if(!continuationMesh)return false;for(let p=continuationMesh;p;p=p.parent)if(!p.visible)return false;return true;}
 function useContinuation(){return inside&&continuationEnabled&&!!continuation&&sourceVisible();}
 function swap(on){
  const was=inside;inside=on;
  const target=on?(useContinuation()?continuation.combined:geom):baseline;
  if(mirror.geometry!==target)mirror.geometry=target;
  if(was!==on){mirror.position.y=on?y:year;mirror.updateMatrixWorld(true);mode.value=on?1:0;}
 }
 function prepareContinuation(mesh){
  if(continuation)throw Error('Continuation already prepared');
  if(!mesh?.isMesh||mesh.name!=='Visual continuation of native paver surface'||mesh.material!==nanjing.floor.material)throw Error('Expected exact visual continuation native paver mesh');
  mesh.updateWorldMatrix(true,false);
  if(!mesh.matrixWorld.equals(identity))throw Error('Continuation world transform must be exact identity');
  const c=buildCoplanarPaverContinuation(original,mesh.geometry,{toleranceM:.0005});
  if(!c.audit.acceptedTriangles||Math.abs(c.mirrorY-y)>1e-8){c.dispose();throw Error('No eligible continuation on exact reflector plane');}
  // Confirm the complete indexed native projection, expanded in the same
  // index order, is exactly the prefix of this review-only merged geometry.
  const ref=geom.index?geom.toNonIndexed():geom.clone();
  try{for(const [name,attr] of Object.entries(ref.attributes)){
   const prefix=c.combined.attributes[name]?.array;
   if(!prefix||prefix.length<attr.array.length||!attr.array.every((v,i)=>Object.is(v,prefix[i])))throw Error('Native reflector projection prefix mismatch: '+name);
  }}catch(e){c.dispose();throw e;}finally{ref.dispose();}
  continuationMesh=mesh;continuation=c;return continuationAudit();
 }
 function continuationAudit(){return {prepared:!!continuation,selected:continuationEnabled,active:useContinuation(),sourceVisible:sourceVisible(),sourceGeometryUnchanged:!continuation||continuation.audit.sourceUnchanged,geometryAudit:continuation?.audit??null,oneFramebuffer:true,planeY:y};}
 function setContinuationEnabled(on){if(!continuation)throw Error('Continuation reflection review not prepared');continuationEnabled=!!on;swap(inside);return continuationAudit();}
 function update(e,s,lighting){
  wet.value=lighting==='day'?.07:lighting==='night'?.62:.72;
  const end=nanjing.rows[0].center;
  const d=end[0]-e;
  fade.value=active&&nanjing.allowed(e,s)?T.MathUtils.smoothstep(d,.6,5.):0;
  swap(fade.value>0);
 }
 return {update,prepareContinuation,setContinuationEnabled,continuationAudit,setEnabled(on){active=!!on;if(!active){swap(false);fade.value=0;}},audit(){return {active,inside,planeY:y,nativeFloorRange:[lo,hi],baselineY:year,fade:fade.value,geometryUnchanged:nanjing.floor.geometry===original,sharedReflector:true,triangleCount:(geom.index?.count??geom.attributes.position.count)/3,activeTriangleCount:(mirror.geometry.index?.count??mirror.geometry.attributes.position.count)/3,continuation:continuationAudit()};}};
}

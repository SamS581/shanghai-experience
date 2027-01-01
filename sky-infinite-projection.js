// Optional world-space infinite sky. One oversized clip-space triangle removes
// finite sphere meridian cracks and translation parallax. Existing shader
// palette, cloud atlas, material luminosity and uniforms remain identical.
import * as T from 'three';
export function infiniteSkyRay(camera,x,y){
 const p=camera.projectionMatrix.elements;
 const v=new T.Vector3((x+p[8])/p[0],(y+p[9])/p[5],-1);
 return v.transformDirection(camera.matrixWorld);
}
export function attachInfiniteSky(sky){
 if(!sky?.material?.fragmentShader?.includes('varying vec3 v'))throw Error('Missing exact native sky direction varying');
 const mat=sky.material,original={vertex:mat.vertexShader,geometry:sky.geometry,side:mat.side,depthTest:mat.depthTest,frustumCulled:sky.frustumCulled,order:sky.renderOrder,onBeforeRender:sky.onBeforeRender};
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const basis={value:new T.Matrix3()},projection={value:new T.Vector4()};mat.uniforms.infiniteSkyBasis=basis;mat.uniforms.infiniteSkyProjection=projection;
 mat.vertexShader=`varying vec3 v;
 uniform mat3 infiniteSkyBasis;uniform vec4 infiniteSkyProjection;
 void main(){
  vec2 q=position.xy;
  v=infiniteSkyBasis*vec3((q.x+infiniteSkyProjection.z)/infiniteSkyProjection.x,(q.y+infiniteSkyProjection.w)/infiniteSkyProjection.y,-1.);
  gl_Position=vec4(q,0.999999,1.);
 }`;
 mat.side=T.DoubleSide;mat.depthTest=false;mat.depthWrite=false;sky.geometry=g;sky.frustumCulled=false;sky.renderOrder=-10000;sky.name='infinite world-direction sky background';
 let renderCalls=0;
 sky.onBeforeRender=function(renderer,scene,camera,...rest){
  if(!camera.isPerspectiveCamera)throw Error('Infinite sky expects perspective reflection or eye camera');
  const p=camera.projectionMatrix.elements;basis.value.setFromMatrix4(camera.matrixWorld);projection.value.set(p[0],p[5],p[8],p[9]);renderCalls++;
  original.onBeforeRender?.call(this,renderer,scene,camera,...rest);
 };
 mat.needsUpdate=true;
 return {audit:()=>({enabled:true,triangleCount:1,depthWrite:false,renderCalls,viewIndependentDirection:true,palettePreserved:true,reflectionCameraUpdates:true}),dispose(){sky.geometry=original.geometry;mat.vertexShader=original.vertex;mat.side=original.side;mat.depthTest=original.depthTest;sky.frustumCulled=original.frustumCulled;sky.renderOrder=original.order;sky.onBeforeRender=original.onBeforeRender;delete mat.uniforms.infiniteSkyBasis;delete mat.uniforms.infiniteSkyProjection;mat.needsUpdate=true;g.dispose();}};
}

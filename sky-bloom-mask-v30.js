import * as T from 'three';
// Keep calibrated display-sky out of the emissive bright-pass while retaining
// real geometry bloom and downstream blur over the skyline. No extra scene pass.
export function installSkyBloomMaskV30(composer,bloom,depthSource=()=>null){
 if(!composer||!bloom?.materialHighPassFilter) throw Error('Expected native bloom pass');
 for(const rt of [composer.renderTarget1,composer.renderTarget2]){
  if(!rt.depthTexture){
   const depth=new T.DepthTexture(rt.width,rt.height,T.UnsignedIntType);
   depth.minFilter=depth.magFilter=T.NearestFilter;rt.depthTexture=depth;
  }
 }
 const uniforms=bloom.highPassUniforms; uniformCheck();
 function uniformCheck(){if(!uniforms?.tDiffuse)throw Error('Missing native luminosity shader');}
 uniforms.v29Depth={value:composer.readBuffer.depthTexture};uniforms.v29ExcludeSky={value:0};
 const mat=bloom.materialHighPassFilter;
 mat.fragmentShader=mat.fragmentShader.replace('uniform sampler2D tDiffuse;','uniform sampler2D tDiffuse;uniform sampler2D v29Depth;uniform float v29ExcludeSky;')
  .replace('gl_FragColor = mix( outputColor, texel, alpha );','if(v29ExcludeSky>0.5 && texture2D(v29Depth,vUv).r>=1.0)alpha=0.0;\n gl_FragColor = mix( outputColor, texel, alpha );');
 if(!mat.fragmentShader.includes('texture2D(v29Depth,vUv)'))throw Error('Missing native high-pass expression');
 mat.needsUpdate=true;
 const nativeRender=bloom.render;
 bloom.render=function(renderer,writeBuffer,readBuffer,...rest){
  uniforms.v29Depth.value=depthSource()??readBuffer.depthTexture;
  return nativeRender.call(this,renderer,writeBuffer,readBuffer,...rest);
 };
 return {setEnabled(enabled){uniforms.v29ExcludeSky.value=enabled?1:0;},audit(){return {active:uniforms.v29ExcludeSky.value===1,depthMapped:!!uniforms.v29Depth.value,geometryBloomRetained:true}}};
}

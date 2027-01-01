// Private optional weather analogy from CC0 pure-sky photographs.
// Texture calibrated to the existing Shanghai east-facing sky palette,
// rather than importing a foreign horizon or flat city panorama.
// The actual 3D city, water, geometry and parallax remain unchanged.
import * as T from 'three';
export async function attachPhotographicSkyV1(sky,{variant='overcast'}={}){
 const file=variant==='clear'?'./private-assets/sky-hdri-v1/bluehour-pure-sky.webp':'./private-assets/sky-hdri-v1/overcast-candidate/bluehour-pure-sky.webp';
 const tex=await new T.TextureLoader().loadAsync(file);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 const material=sky.material,u=material.uniforms;
 u.pureSkyTexture={value:tex};u.pureSkyMix={value:0};
 material.fragmentShader=material.fragmentShader
  .replace('uniform float day,skyStudy,skyCloudAmp;','uniform float day,skyStudy,skyCloudAmp;uniform sampler2D pureSkyTexture;uniform float pureSkyMix;')
  .replace('gl_FragColor=vec4(c,1.);',`
    float azSky=fract(atan(-d.x,d.z)/6.28318530718+1.);
    float elevationSky=asin(clamp(d.y,-1.,1.));
    vec3 photoSky=texture2D(pureSkyTexture,vec2(azSky,.5+elevationSky/3.14159265359)).rgb;
    c=mix(c,photoSky,pureSkyMix);
    gl_FragColor=vec4(c,1.);`);
 if(!material.fragmentShader.includes('uniform sampler2D pureSkyTexture'))throw Error('Pure sky requires observed sky shader variant');
 material.needsUpdate=true;
 return {variant,texture:tex,setMode(mode){u.pureSkyMix.value=mode==='dusk'?1:0;},audit(){return {variant,width:tex.image.width,height:tex.image.height,mode:u.pureSkyMix.value,source:'CC0 weather analogy; measured display palette, not captured Shanghai HDR or flat city panorama.'}}};
}

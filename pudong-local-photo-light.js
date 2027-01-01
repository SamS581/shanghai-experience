// Limited, depth-gated source radiance on physical geometry, never camera-facing.
// Eight building material groups from CC0 #2; the source pose is conditional.
// Private atlas, actual depth map and metadata must be restored from manifest.
import * as T from 'three';
export const photoGroups=[
 ['Limestone','IFC photographic upper glass trial.002','Blue metal','Dome ribs'],
 ['BOC upper glazing','BOC steel','BOC silver'],
 ['BOCOM steel glass','BOCOM silver ribs'],
 ['Northern bank observed surfaces','Slate roof glass','Tower steel'],
 ['IFC photographic upper glass trial'],
 ['Shanghai Tower parametric curtain wall','Shanghai Tower 144-panel architectural glazing'],
 ['SWFC blue silver glass','SWFC recessed mullions'],
 ['Jin Mao stainless steel','Crown silver']
];
async function loadView(base,view){
 const loader=new T.TextureLoader(),suffix=view===2?'':'-3';
 const [atlas,depth,meta]=await Promise.all([
 loader.loadAsync(base+'pudong-projected-local-charts'+suffix+'.webp'),
 loader.loadAsync(base+'pudong-source'+view+'-depth.png'),
 (await fetch(base+'pudong-projected-local-charts'+suffix+'.json')).json()
 ]);
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;atlas.generateMipmaps=true;
 depth.colorSpace=T.NoColorSpace;depth.minFilter=depth.magFilter=T.NearestFilter;depth.generateMipmaps=false;
 const sha=view===2?'8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51':'5b4b23998d64c376d7f5fa9645acfe158ba29ca8d43bf10e928f6ba634e6e5ef';
 if(meta.groups.length!==8||meta.sourceSHA256!==sha)throw Error('Local photo chart provenance mismatch');
 return {atlas,depth,meta,view};
}
export async function loadLocalPhotoLight(base='./private-assets/',dual=false){
 return await Promise.all([loadView(base,2),...(dual?[loadView(base,3)]:[])]);
}
export function attachLocalPhotoLight(m,name,assets,phase){
 if(!assets)return m;const g=photoGroups.findIndex(ls=>ls.includes(name));if(g<0)return m;
 // Source #3 fills otherwise-unobserved surfaces; source #2 remains primary.
 for(const a of [...assets].reverse())if(a.meta.groups[g].visibleNativeSupportPixels>0)attachOne(m,name,a,phase,g);
 return m;
}
function attachOne(m,name,assets,phase,g){
 const {atlas,depth,meta,view}=assets,c=meta.camera,bb=meta.groups[g].boundingXYXY;
 const tag=s=>s.replace(/\b(photo\w+|vPhoto\w+|observedLocalRadiance|observedLocal|sourceSupport|photoTime)\b/g, '$1_'+view);
 // Preserve existing material appearance and its source-specific fallback.
 const hook=m.onBeforeCompile,cache=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=(shader,renderer)=>{
  hook.call(m,shader,renderer);
  const localUniforms={
   photoLocalAtlas:{value:atlas},photoLocalDepth:{value:depth},photoLocalPhase:phase,
   photoCamera:{value:new T.Vector3(...c.cameraSourceENY)},photoRight:{value:new T.Vector3(...c.rotationWorldToCamera[0])},photoDown:{value:new T.Vector3(...c.rotationWorldToCamera[1])},photoForward:{value:new T.Vector3(...c.rotationWorldToCamera[2])},
   photoFocal:{value:c.focal},photoCentre:{value:new T.Vector2(...c.centre)},photoSize:{value:new T.Vector2(c.width,c.height)},photoRadial:{value:c.radialUnapplied},
   photoBox:{value:new T.Vector4(...bb)},photoTile:{value:new T.Vector2(g%4,Math.floor(g/4))},
   photoGain:{value:view===3?(g===0?1.12:1.26):1.}
  };for(const [k,v] of Object.entries(localUniforms))shader.uniforms[tag(k)]=v;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',tag('#include <common>\nvarying vec3 vPhotoWorld,vPhotoNormal;')).replace('#include <project_vertex>',tag('#include <project_vertex>\nvPhotoWorld=(modelMatrix*vec4(transformed,1.)).xyz;vPhotoNormal=normalize(mat3(modelMatrix)*normal);'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',tag(`#include <common>
  varying vec3 vPhotoWorld,vPhotoNormal;
  uniform sampler2D photoLocalAtlas,photoLocalDepth;
  uniform float photoLocalPhase,photoFocal,photoRadial,photoGain;
  uniform vec3 photoCamera,photoRight,photoDown,photoForward;
  uniform vec2 photoCentre,photoSize,photoTile;uniform vec4 photoBox;
  vec4 observedLocalRadiance(){
    vec3 pos=vec3(12.550708-vPhotoWorld.x,vPhotoWorld.y-1.97,-452.59435-vPhotoWorld.z);
    vec3 d=pos-photoCamera;float z=dot(d,photoForward);if(z<=0.)return vec4(0.);
    vec2 norm=vec2(dot(d,photoRight),dot(d,photoDown))/z;
    vec2 ideal=norm*photoFocal+photoCentre;
    vec2 pix=norm*(1.+photoRadial*dot(norm,norm))*photoFocal+photoCentre;
    vec2 uv=(pix-photoBox.xy)/(photoBox.zw-photoBox.xy);
    if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec4(0.);
    vec2 duv=ideal/photoSize;if(any(lessThan(duv,vec2(0.)))||any(greaterThan(duv,vec2(1.))))return vec4(0.);
    // The visibility test includes actual depth, not just projected material ID.
    vec3 code=texture2D(photoLocalDepth,vec2(duv.x,1.-duv.y)).rgb;
    float depth=(floor(code.r*255.+.5)*256.+floor(code.g*255.+.5))/16.;
    float depthGate=step(.99,code.b)*(1.-smoothstep(1.5,4.0,abs(depth-z)));
    vec3 n=normalize(vec3(-vPhotoNormal.x,vPhotoNormal.y,-vPhotoNormal.z));
    float face=smoothstep(.07,.34,dot(n,normalize(-d)));
    vec2 local=(vec2(8.)+uv*vec2(496.,1008.))/vec2(512.,1024.);
    vec2 tex=vec2((photoTile.x+local.x)/4.,1.-(photoTile.y+local.y)/2.);
    vec4 a=texture2D(photoLocalAtlas,tex);
    float y=dot(a.rgb,vec3(.2126,.7152,.0722));
    vec3 pseudoRadiance=a.rgb*mix(.90,1.7,smoothstep(.35,.90,y));
    return vec4(pseudoRadiance*photoGain,a.a*depthGate*face);
  }`));
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',tag(`
    vec4 observedLocal=observedLocalRadiance();
    float photoTime=smoothstep(.59,.87,photoLocalPhase);
    float sourceSupport=observedLocal.a*photoTime;
    totalEmissiveRadiance=mix(totalEmissiveRadiance,observedLocal.rgb*photoLocalPhase,sourceSupport);
    diffuseColor.rgb*=1.-.72*sourceSupport;
    #include <lights_fragment_begin>`));
 };
 m.customProgramCacheKey=()=> (cache?cache():'pudong')+'-local-photo-depth-v2-'+g+'-'+view;m.needsUpdate=true;return m;
}

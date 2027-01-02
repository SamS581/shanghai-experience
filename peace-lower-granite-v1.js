/** PLG1 source-calibrated relative granite variation, optional.
 * Source Supanut Arunoprayote, Peace Hotel - Sassoon House 20251127.jpg,
 * CC BY 4.0, adapted source stone-only swatches. Attribution and processing
 * in reference/peace-granite-relative-v1.json. Native HR2 texture + normal +
 * roughness and geometric joints retained. No photographic geometry or lighting.
 */
import * as T from 'three';
import pin from './reference/peace-granite-relative-v1.json' with {type:'json'};
const KEY='hn1-wash-peace-0.67-hr2-macro-v1',TAG='PLG1 source granite';
const SELECTORS=[['ffffff',147060],['f9f3e7',13536]];
const OLD='diffuseColor.rgb*=wetHR2*(.94+.12*randHR2+.027*sin(pHR2.x*.63+pHR2.y*.71));';
const NEW=OLD+`
  float plgFront = dot(hnWorld-hnOrigin,hnNormal);
  float plgRange = smoothstep(43.54,44.04,pHR2.x)*(1.-smoothstep(85.85,86.36,pHR2.x));
  plgRange *= smoothstep(.16,.25,pHR2.y)*(1.-smoothstep(7.43,7.56,pHR2.y));
  plgRange *= smoothstep(-.075,-.02,plgFront)*(1.-smoothstep(.42,.47,plgFront));
  plgRange *= smoothstep(.65,.94,dot(normalize(hnNorm),hnNormal));
  float plgGroup = fract(sin(dot(vec2(courseHR2,blockHR2),vec2(38.725,19.661)))*26781.843);
  vec2 plgUV= pHR2 / 0.5166051660516605 + vec2(randHR2,plgGroup);
  vec4 plgPatch=texture2D(plgRelative,plgUV);
  float plgR=plgGroup<.25?plgPatch.r:plgGroup<.50?plgPatch.g:plgGroup<.75?plgPatch.b:plgPatch.a;
  diffuseColor.rgb *= mix(1.,clamp(2.*plgR,.8,1.2),plgRange);
`;
async function sha256(bytes){const d=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(d)].map(n=>n.toString(16).padStart(2,'0')).join('');}
export async function loadPeaceLowerGraniteV1(url,fetcher=fetch){
 const r=await fetcher(url);if(!r.ok||r.redirected)throw Error('PLG1 source asset unavailable');const bytes=await r.arrayBuffer();
 if(bytes.byteLength!==pin.bytes||await sha256(bytes)!==pin.sha256)throw Error('PLG1 source asset checksum mismatch');return makePeaceLowerGraniteTextureV1(new Uint8Array(bytes));
}
export function makePeaceLowerGraniteTextureV1(bytes){if(!(bytes instanceof Uint8Array)||bytes.byteLength!==pin.bytes||bytes.some(v=>v<100||v>155))throw Error('PLG1 source relative asset malformed');const t=new T.DataTexture(bytes,64,64,T.RGBAFormat,T.UnsignedByteType);t.name=TAG;t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
export function preparePeaceLowerGraniteV1({heritageGroup,texture,enabled=false}={}){
 if(!heritageGroup?.isObject3D||!texture?.isDataTexture||texture.name!==TAG||texture.image.width!==64||texture.image.height!==64)throw Error('PLG1 source input invalid');
 const records=SELECTORS.map(([c,n])=>{let a=heritageGroup.children.filter(o=>o.isMesh&&o.material?.userData?.hn1Material===true&&o.material.color?.getHexString()===c&&o.material.customProgramCacheKey?.()===KEY&&o.geometry?.attributes.position?.count===n);
 if(a.length!==1)throw Error('PLG1 native HR2 mineral pin missing '+c);
 const m=a[0].material,hook=m.onBeforeCompile,prior=m.customProgramCacheKey;
 const decorated=function(s,...args){hook.call(this,s,...args);if(!s.fragmentShader.includes(OLD)||!s.fragmentShader.includes('varying vec3 hnWorld,hnNorm;')||s.fragmentShader.includes('uniform sampler2D plgRelative;'))throw Error('PLG1 exact HR2 shader changed');s.uniforms.plgRelative={value:texture};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D plgRelative;').replace(OLD,NEW);};
 const cache=()=>KEY+'-PLG1-relative';return {m,hook,prior,decorated,cache,map:m.map,normal:m.normalMap,roughness:m.roughnessMap};});
 let active=false,disposed=false;
 function audit(){return {active,sourceMaterials:records.length,additionalDraws:0,textureBytes:pin.bytes,periodM:pin.periodM,nativePBRShared:records.every(r=>r.m.map===r.map&&r.m.normalMap===r.normal&&r.m.roughnessMap===r.roughness)}}
 function setEnabled(v){if(disposed)throw Error('PLG1 disposed');v=!!v;for(const r of records)if(r.m.onBeforeCompile!==(active?r.decorated:r.hook)||r.m.customProgramCacheKey!==(active?r.cache:r.prior)||r.m.map!==r.map||r.m.normalMap!==r.normal||r.m.roughnessMap!==r.roughness)throw Error('PLG1 source material ownership conflict');if(v===active)return audit();for(const r of records){r.m.onBeforeCompile=v?r.decorated:r.hook;r.m.customProgramCacheKey=v?r.cache:r.prior;r.m.needsUpdate=true;}active=v;return audit();}
 const dispose=()=>{if(disposed)return;setEnabled(false);disposed=true;};
 if(enabled)setEnabled(true);return {audit,setEnabled,dispose};
}

import * as T from 'three';import {Water} from 'three/examples/jsm/objects/Water.js';import {applyDirectionalWater} from '../dusk-combined/pudong-atmospheric-study.js';import {applyRiverChop} from '../dusk-combined/pudong-river-chop.js';import {applyRiverReflV4} from '../dusk-combined/pudong-river-refl-v4.js';import {installF09WakeV2} from './ferry-wake-f09-v2.js';import {installF10Water} from './ferry-water-f10.js';
const w=new Water(new T.PlaneGeometry(10,10));
w.material.fragmentShader=w.material.fragmentShader.replace('vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );',`vec2 refUV=mirrorCoord.xy/mirrorCoord.w+distortion;
vec3 reflectionSample=texture2D(mirrorSampler,refUV).rgb*.40;
reflectionSample+=.15*(texture2D(mirrorSampler,refUV+vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV-vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV+vec2(0.,.0028)).rgb+texture2D(mirrorSampler,refUV-vec2(0.,.0028)).rgb);
reflectionSample=mix(reflectionSample,waterColor,.09);`);
applyDirectionalWater(w);applyRiverChop(w);applyRiverReflV4(w,{gain:3.4});const f09=installF09WakeV2(w);let before=w.material.fragmentShader;const f10=installF10Water(w,{textures:Object.fromEntries(['gravity','chop','capillary'].map(k=>[k,new T.Texture()]))});
let order=[w.material.fragmentShader.indexOf('surfaceNormal=normalize(vec3(-f10Spec.x'),w.material.fragmentShader.indexOf('vec4 f09Effect=f09WakeField'),w.material.fragmentShader.indexOf('vec2 f10Distortion')];console.log('shader order',order);if(!(order[0]>=0&&order[1]>order[0]&&order[2]>order[1]))throw Error('wrong order');
f10.restore();console.log('restore exact',w.material.fragmentShader===before);if(w.material.fragmentShader!==before)throw Error('restore failed');

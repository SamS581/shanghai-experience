# UCF1 — mapped street canyon indirect illumination, source-conditioned

Independent optional V82 local west-street lighting review. The V82
actual Mid260 dusk image remains too gray/dark on the local street
architecture even after facade and pavement refinements. Root native
renderer explicitly sets scene.environment=null, and V45 shared IBL
is disabled in the default review options. V45's selected root list
also does not include new inland/north/south/Jialing context groups.
Global exposure is inappropriate: it changes the already selected sky
and distant Pudong skyline, and does not restore relative urban bounce.

Primary [Snøhetta N13 dusk reference](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N13_webimageport.jpg)
shows broad warm-lit historic architecture, a blue sky, darker neutral
stone lower walls and blue-gray diffuse pavement. The encoded class
samples give approximate median display RGB sky [103,169,201], warm
lit wall [229,148,58], neutral darker wall [83,63,47], pavement
[69,82,102]. These source photos have unmatched exposure, unknown
radiometry and different camera; source numeric color classes are
relative qualitative evidence only. Existing source V66 sky and all
scene sky/skyline shaders remain unchanged. Actual pavement source
looks mostly dry; do not infer wet reflectance from that source.
Existing V56 post-rain physically configured material/planar reflection
remains unchanged; brighter diffuse base may reduce the relative
metallic appearance. No new or copied source-photo pixels.

## Mapped geometric field

Use existing exact OSM route rows and 77 source building footprint
rings / 589 edges, with current native interpreted nominal envelope
heights (including warm historic wall group, taller rear volumes
conservative, neutral modern context). These are not surveyed facade
heights; field is low-frequency approximate geometric visibility,
not exact mesh radiosity. At 1,404 probe samples along full mapped
west context, three cross-street positions and six height levels,
sample 384 equal-solid-angle directions. Find first extruded
building wall intersection at actual horizontal edge ray distance,
or ground below or unoccluded sky. Cosine-normalize each of six axis
directions into four classes (sky, warm wall, neutral wall, ground).
Interpolate by actual source EN path metadata and height, approximate
arbitrary normals by squared-axis interpolation. 4 probes nudged
inward, zero unresolved probes, upper center sky factor .954 vs
ground .506. Quantized category sum max error 1/255 before runtime
renormalization. Small source field 34,008 raw texture bytes and no
new draws or geometry.

Source class approximate radiance inverse existing ACES at exposure
1.08; warm wall source diluted 43% toward the source lower neutral
stone, neutral wall low-frequency 22% visible sky cue, normalized
authored gain default1.4. This is not calibrated HDR/Lux, measured
illuminant or accurate multi-bounce radiosity. Field physically treats
geometric sky and wall/ground occlusion, provides plausible warm
secondary urban bounce without emissive facades or global light.
Replace only 65% native hemisphere diffuse inside bounded mapped
corridor (fade at ends, side/height, street-facing surfaces), preserving
other lights including existing authored facade wash/fixture energy.
Exclude active baked, envmapped, glass, transparent, high-metal,
shared/unrelated, instanced/skinned/batched or incompatible V45 IBL
native material targets. Preserve geometry/material identities,
source textures, specular/reflection, global environment, sky and
east skyline; dusk only, day/night/off exact prior shader branch.

## API

Install *after* selected source V56 pavement and context controls
are active. Do not toggle another material's overriding callback
after installation (dispose/reinstall after changed source candidates).
Select root membership deliberately; not a global material sweep.

```js
import {attachStreetCanyonLightV1} from './street-canyon-light-v1.js';
const p=attachStreetCanyonLightV1({scene,
 roots:[wgroup,ground,nanjing?.group,inland?.group,northFront?.group,
   southFront?.group,jialingFacade?.group,terminusContext?.group,context.group],
 enabled:false,mode:'dusk',gain:1.4,replace:.65});
p.setEnabled(true);
p.setGain(1.0); // [0,2.5] authored relative source strength
p.setReplace(.65); // [0,1] fraction legacy hemisphere replaced
p.setMode('day'); // off, original branch
p.dispose(); // restores original source callbacks/cache keys
```

Two native CPU tests passed: 2,208 field/incident samples, class partition
and sky view gradient, actual Three native shader marker insertion,
target ownership/shared/unrelated/transparent/baked exclusion, no
global environment or geometry/callback changes outside target,
reversible mode/strength toggles and disposal. Root integrated actual
WebGL matched views, visual quality and performance selection pending.

Generate the compact field on restored V82 project source:
```
python tools/build-street-canyon-field-v1.py .
node --test street-canyon-light-v1.test.mjs
```
Generated JSON includes exact source file hashes and numerical field
data. Private source reference/readout and CPU proof will be archived
with checksum manifests. No source pixels included in repository.

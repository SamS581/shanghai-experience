# PGL1 — source-conditioned upper Palace masonry grazing light

Independent optional **native V75 geometry/shader** change, not a promoted
default or a new architectural survey. Preserve the existing V42 source
geometry, V39 surface shader, physically authored V2 lightmap and UV2,
V1 independent cream PBR UV3/map, PRT1 upper retail transoms and PRD1 lower
retail display correction. No site photo, copied brand/campaign art,
new tenant name, public raw reference, baked photograph, or new geometry
is inserted.

## Evidence and defect

Primary [Snøhetta Nanjing Road East Extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
[N14 dusk](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
shows repeated broad softly grazing warm illumination on the pale wall
fields, illuminated vertical red-clay pilasters/returns, warm horizontal
belts and recessed dark undercut details. The latest actual V75 full
corridor render shows relatively dark gray walls and almost black red
vertical returns, emphasized narrow saturated orange horizontal lines.
[N11 daytime](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N11_webimageport.jpg)
shows fine clean pale brick tile and shallow mortar, with dark/warm lower
windows and actual brick/terracotta relief. N14 shows blue-gray sky
reflection in some higher panes but much darker lower glass.

Manual encoded-image source samples and V75 actual render class samples
are pinned by bounds in `reference/palace-grazing-v1.json`. These are
unmatched camera and uncalibrated exposure; use within-image class ratios
only as qualitative guidance, never equivalent to lighting radiance or
albedo measurements:

- N14 median mid pale wall luminance .1569, bright mid red pier .2125,
  broad warm cornice .3853: ratios pier/wall 1.35 and cornice/wall 2.46.
  V75 same class manual samples .0582/.0163/.2044: ratios .28 and 3.51.
- N14 near-white high panes reflect source sky; source upper glass class
  .1736 vs sky .6182 (encoded linear luminance). Lower dark warmer
  glass class .0486. Source colors are not projected onto geometry.
- Four N11 even-light cream-brick patches have local linearized
  p10/p90 .595–.682. Current existing independent cream atlas has
  p10/p90 .441, overemphasizing dark grain/mortar. A bounded luminance
  exponent .62 at full effect predicts ratio .602, preserving existing
  fine geometry/UV/material pattern; source photo optics and lighting
  prevent calibrated albedo inference.

The newly identified [engineering restoration case](https://m.shhorse.com/Mobile/MArticles/wwjzjgdxal_1_page2.html)
includes a dimensioned north elevation. The root integration separately
registers it and audits architectural proportions. **PGL1 does not
move or rescale any opening or cornice** and does not infer actual
fixture positions from structural floor levels. Its authored light
bands use the currently verified V75 native geometry, not a survey.
If V76 geometry warping or future geometry edits change exact
source attributes, the candidate deliberately fails closed until
the proper source lightmap and pins have been rebuilt.

## Physical incident-light correction

Three original opaque cream/red/trim material batches are verified
through all 12 original position/normal/UV/UV1 SHA-256 pins, original
mesh ownership, exact original source shader markers, the existing
UV2 light map and source audit. Includes optional original cream
metric UV3 map/normal hook if active. Source material values and
object/geometry identities are unchanged; no additional draw calls
or texture allocations. 79,736 native source triangles.

Existing physically authored V2 bake is still the base light source.
The candidate compresses extreme incident irradiance on trim while
lifting low-energy red-clay surfaces and pale fields. A separately
authored upper incident diffuse component evaluates soft finite-strip
and point-luminaire lobes at the actual native model's six band heights
and 29 bay-return/column axes. The direction, inverse distance or
inverse-square softened falloff, incidence cosine, broad U-shaped
source alignment and next-band fade are evaluated on actual world-space
normals and positions. A bounded secondary wall bounce broadens
low-frequency fill. Existing baked luminance and validity alpha gate
the added term, preserving established shadow contrast; no alpha-invalid
texel gets fictitious fill. Source positions, emitting profile, strength
and color are authored physically motivated normalized values,
**not measured luminaires or calibrated lumens**. No broad self-emissive
masonry, no direct scene lights, and no new photographic backdrop.

Effect strictly bounded to the source long upper plane (x interior
of 69.968 m edge, y 5.25–28.80 m and |z|≤1.10 m local) with smooth
margins. Native ground, lower retail, roof, PC1 neighboring curve outside
target plane, other buildings, original baked maps and all geometry
remain untouched. Day/off/zero-gain retains original shader route;
candidate light response also requires existing native V39 and V2 bake
on. Optional cream texture response applies on the exact prepared
cream UV3 PBR route only: source albedo luminance contrast compander
about existing atlas median and bounded normal-map relief response,
not new image pixels or geometry. Separate cream gain can be zero.
 
### Optional upper-only sky response

The Palace shared native physical Fresnel reflection shader is a
separate opt-in. It verifies all source glass position/normal/UV hashes
and exact 1,560 original triangles before installation. It preserves
the existing Fresnel/absorption and alpha formula, texture, source
glazing geometry/mullions and lower retail. Calculate the view-reflected
world ray on the visible front upper glass. Require that it exits
the existing 72 exact authored V42 source openings, including arched
width profile and a conservative z=.40m projected reveal-envelope
crossing. Then require an upward crossing of the actual mapped
opposite Peace Hotel face within its interior and above its modeled
41.2m roof with tapered height margin. Only there blend the existing
IBL reflection radiance toward the source-derived low-frequency
dusk sky color, inverse ACES from N14 encoded sky patch. This is a
physically motivated simple sky-visibility cue, not a complete sky ray
trace or measured radiometry. Any blocked, lower, adjacent or unsupported
ray retains original IBL. Dusk-only; night/day/disabled/zero-gain exact
prior branch. Optional shader is not prepared when not requested
(no needless glass compile cost).

## API and verification

Install **after** source V2 bake and optional Brick V1, with exact V75
geometry, current source materials. Use the existing selected bake
gain 12 for first comparison.

```js
import {preparePalaceGrazingV1} from './palace-grazing-v1.js';
const p=await preparePalaceGrazingV1({
  heritageGroup:wgroup, enabled:false,
  mode:'dusk', gain:1, creamGain:.85,
  includeGlass:false
});
p.setEnabled(true);
p.setGain(.65);       // 0..1.3, source candidate normalized
p.setCreamGain(.85);  // 0..1, independent contrast/normal attenuation
p.setMode('day');    // native previous light branch exactly preserved
p.dispose();         // restore original shader/cache-key identities
```

For separate actual sky A/B set `includeGlass:true,glassEnabled:false`
at prepare, then `.setGlassEnabled(true)` and `.setGlassGain(.82)`.
The existing lower glass shader path and transparency remain unchanged.

Five actual native tests: strict source hash/marker/ownership failure
and no partial edits, exact V2 bake + Brick PBR hook interoperability,
numeric field bounds / orientation / smoothed band continuity / source
contrast, 32/32 actual native physically visible glass-reflection
rays unoccluded, and exact original hook/geometry/map/material identity
retained and restored. A broader independent 100 selected positive sky
probe audit found 57 camera-visible glass samples and **57/57 actual
reflected outgoing rays clear of all opaque native heritage up to 180m**.
This does not validate all full-scene obstructions or actual WebGL color.

Actual native light-atlas class audit used 68,786 geometry centroid
samples in the bounded face (11,391 front-facing candidates), area
weighted at bake gain12 and hnAmount .74. Native incident irradiance
Y median/p90 values (not rendered RGB accuracy):

| Source native class | native median | PGL1 median | native p90 | PGL1 p90 |
|---|---:|---:|---:|---:|
| cream/front | .26246 | .88261 | .57376 | 1.42482 |
| red/front | .11252 | .75417 | .57376 | 2.61115 |
| red near pier | .12250 | 1.08851 | .64774 | 2.90200 |
| trim/front | .24773 | .53963 | 1.46965 | 1.49751 |

The isolated CPU proof uses the actual native 13,037-triangle subset,
original decoded authored atlas, original brick-map/UV sample and
approximate Lambert+tone mapping; confirms the direction of broader
wall light, reduced grungy mortar and warm vertical piers versus thin
horizontal light. It is not WebGL/PBR, measured radiometry, photo-match
or a claim of photorealism. Full matched real eye-height/translated
browser renders, source aesthetic review and scene budget comparison
are required before selection.

Reproduce on restored exact V75 source in a disposable local workspace,
not the tracked main checkout:

```
node --test tools/palace-grazing-v1-native.test.mjs
node tools/palace-grazing-v1-native-fixture.mjs
python tools/palace-grazing-v1-atlas-sample.py
node tools/palace-grazing-v1-profile-audit.mjs
node tools/palace-grazing-v1-sky-audit.mjs
node tools/palace-grazing-v1-proof-export.mjs
python tools/palace-grazing-v1-proof-render.py
```

All generated native buffers, annotated architect photographs, source
screenshots and CPU proof are retained privately in Drive checksummed
manifest. None are committed as public binaries or runtime imagery.

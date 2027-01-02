# PCW1 — V79 engineering Palace pale cream material response

Optional independent exact V79 native façade material extension; does not
replace the engineering geometry, earlier V79 CC0 metric brick maps,
normal map, roughness map, or UV3. No new draw calls, textures, source
photo pixels, signage or external raw references. Commit code and numeric
evidence only; the private reference/audit images are in Drive.

## Source and diagnosis

Primary [Snøhetta Nanjing Road East Extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
[N11 daytime source](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N11_webimageport.jpg)
shows pale warm off-white fine rectangular masonry facing and dark
terracotta details, over a warmer and somewhat darker granite base. The
root actual V79 survey material comparison has improved native brick
relief, but the cream panels appear mostly cool slate-blue.

The source is not calibrated to the renderer. Six manually selected
paired flat cream/granite class samples from N11 and six from actual V79
hero-local day provide directional evidence of their *within-image*
relationship. Exact source photo/render hashes and sample rectangles are
in `reference/palace-survey-cream-warm-v1.json`. These captures have
different poses and illumination; granite vs upper-wall heights also
have different shade. Do not equate encoded RGB samples or their
linearized class ratios to spectral albedo or scene radiometry.

| Approximate median encoded class | N11 source | V79 actual |
|---|---|---|
| Cream | (169,150,135) | (94,106,121) |
| Granite | (148,110,83) | (75,73,66) |
| Relative cream / granite luminance | 1.695 | 2.119 |

Both classes shift strongly cooler in V79. This is a material and
illumination/white-balance discrepancy, not solely cream-wall color.
The source relative cream/granite unit-luminance chromaticity transfer
is modest (1.07094,1.06179,0.88237). The apparent source/render granite
unit-luminance chromatic transfer (1.52192,0.86564,0.59702) is much
stronger. It is not a measured illuminant or neutral gray-card
calibration; do not blindly tint every building to match source RGB.

## Candidate

- Verify exactly the engineering V76 source geometry (35,628 vertices
  / 11,876 source triangles), existing position/normal/UV/UV1 SHA-256
  pins, regenerate and verify the source metric UV3 attributes, and
  require the exact V79 Brick and SurveyCream79 native shader hook chain.
  Prior map/geometry/material reference identity unchanged, no source
  changes to geometry or maps. Other material batches untouched. The
  independent next engineering bake key is also recognized *only* if
  the correct exact V79/CC0 hook chain has already been attached; this
  V79 native qualification does not validate the later V80 renderer.
- Linear texture material chromatic tint from same-image relative
  source class transfer, applying to cream material only. Per-texel
  normalization keeps linear luminance unchanged, hence preserves
  relative architectural brightness and shade. Original source atlas
  and UV detail retained.
- A separate bounded `daylightCompensation` is an explicit **authored
  review adjustment**, addressing part of the unexplained cooler source
  render illumination discrepancy without claiming it as albedo.
  Multiply the relative tint by a fractional power (0…0.75) of the
  apparent granite class transfer, normalize luminance. Default
  day 0.50; 0 means conservative source-relative only; 0.75 is stronger
  review. The nighttime/dusk material uses only relative correction,
  never the daylight compensation. Prefer this controlled, mode-specific
  test over misrepresenting source illumination as permanent physical
  pigment. If future daylight lighting is corrected, reduce or disable
  this compensation.
- The V79 source contrast and normal hooks are extended, not stacked
  a second time. Four N11 even-light pale masonry patches had linear
  P10/P90 contrast .595–.682, the actual atlas before V79 .441 and V79
  contrast-adjusted at .85 amount .577. New default power .56 (V79 .62)
  moves existing exact native atlas ratio to .602 at .85, preserving
  median .343380457. Existing normal map .53 scale and V79 .72 relief
  attenuation are retained as source, with an authored extra default
  .62 attenuation only while PCW1 is selected. Encoded normal XY RMS
  moves .05378→.04778 (11.2%); this is not measured mortar depth.
- No changes to visible brightness beyond bounded existing contrast:
  unit-luminance tint exactly preserves each texel's luminance. Actual
  1,048,576 existing source texels tested: zero out-of-range reflectance
  values, maximum linear error in tint luminance ≤2.22e−16; all trials
  within [0,1] and unchanged median. Strong trial max reflectance .790.

The source-relative normalized linear multipliers are
(1.019182,1.010478,.839724). Day default .50 gives
(1.274470,.952969,.657677); stronger .75 gives
(1.415410,.919112,.578049). The material atlas proof shows the source
texture only, no site-photo pixels. The encoded class-chip direction is
not an actual render and does not predict exact final pixels.

## API

Attach after native engineering V79 `bindPalaceBrick` and
`attachSurveyCreamV79`, even if those optional controls currently off;
PCW1 effect is gated by both active metric brick and contrast source
uniforms. Candidate on/off and all parameters are uniform-only changes.

```js
import {attachSurveyCreamWarmPCW1} from './palace-survey-cream-warm-v1.js';
const p=await attachSurveyCreamWarmPCW1(wgroup,{
  enabled:false, mode:'day', strength:1,
  daylightCompensation:.50, contrastPower:.56, normalResponse:.62
});
p.setEnabled(true);
p.setMode('day');               // source-relative + partial day compensation
p.setDaylightCompensation(0);  // source-relative only
p.setDaylightCompensation(.75);
p.setMode('dusk');              // relative correction only
p.setStrength(0);              // exact original V79 shader path
p.setEnabled(false);
p.dispose();                   // exact original shader/cache-key identities
```

Actual native tests use the exact source engineering geometry, Customs13,
actual shared terrain grade and source V79 hook, dummy map objects with
actual 1024² contract, fail-closed pin mutation and exact UV3 test.
Four tests passed: native source hash/UV ownership, exact prior V79
shader hook coexistence and independent toggle/restore, luminance/
chromaticity numerical bound, exact disposal and unrelated identity.
No browser used. Actual source atlas bytes and class comparison separately
audited with Pillow/NumPy. Source artwork/reference views remain private.

Reproduce in restored V79 disposable project workspace:

```
node --test tools/pcw1-native.test.mjs
python tools/pcw1-source-atlas-audit.py
```

The actual visual pass requires root V79 eye-height matched camera
before/after day with 0.50 and 0.75 candidates, and dusk/night audit
without daylight compensation. Prefer the least correction achieving
pale warm off-white without making the source wall over-saturated or
shifting the rest of the city. If the rest of the source scene remains
cool/dark, address global day lighting/IBL rather than disguising it
through stronger material tint.

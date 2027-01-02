# PRT1: source-conditioned Palace retail transom backlight

An independent opt-in native patch solely to the V42/V41 Palace Hotel
lower retail geometry: mapped ID 177998982, edge 27. It does not replace
any building mass, source wall, pane/glass shader, logo, label, canopy,
lower retail display, or existing material. It is not a promoted default.
No photo pixels, copied ornament or signage are placed in runtime.

## Evidence and defect

The [Snøhetta Nanjing Road East Extension project](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
architect photograph [N14](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
shows a repeated line of warm bright amber/cream upper shop transoms
with darker vertical Deco-like central inserts, above the dark sign
band and illuminated displays. Existing V41 source geometry already
creates six actual punched compartments in a bronze grille, behind its
front glass, with an opaque dark upper backing. It has separate source-
conditioned lower display cases, sign geometry, shelves and lights.
The root actual street comparisons' near lower Palace façade is instead
mostly dark; the upper compartments lack the source light/dark pattern.

Six manual tight reference window crops (native N14 image 2048×1366)
and adjacent granite samples give linearized encoded-image p85 transom
to median stone luminance **10.29–21.59×**, and p85/p15 within-transom
contrast **11.50–27.13×**. This is a relative same-photo readout,
**not scene radiance or calibrated photometry**. Exposure, tone mapping,
JPEG and light conditions are unknown; do not directly project, copy or
equate sampled RGB to rendering radiance. N11/N12 daytime images support
dark/reflective glass; the patch is entirely hidden in day. N13 shows a
different eastern Peace Hotel arch/retail pattern, requiring independent
calibrated bay registration; this work intentionally does not alter it.

The source pin and readouts are in `reference/palace-retail-transom-v1.json`.
Raw source photographs and the private annotated readout remain in the
private Drive reference pack. No redistribution rights inferred.

## Candidate

- An exact V42/V41 audit pin requires ten retail records, 60 native grille
  holes and source glass metadata. The face length/grade and all original
  retail centers, recess, height and width must match the pinned values.
- The native ray audit found 57 hole centers have the expected transparent
  Palace glass as the first surface (z≈−0.446 m). Three at the eastern
  corner have an existing opaque native shadow obstruction first:
  those three holes are left untouched except by the original geometry.
- 57 physically separate thin amber/cream backlight panels and small
  original dark geometric inserts behind actual pierced openings provide
  a warm surrounding perimeter and dark center. They occupy local z
  −0.652 to −0.590m (behind original front glass −0.446 to −0.474m and
  ahead of original dark backing at −0.910m). Existing metal grille takes
  precedence in front. Their overfill is hidden by the original grille
  to avoid exposing void at translated view. The inserts are independent
  authored generic relief, not site pixels or reconstructed brand artwork.
- Source-adjacent east bays get warmer stronger emission; more distant
  western bays use a subdued amber cue. Authored mode-controlled
  emissive intensity: not measured luminaires or a calibrated exposure.
  No new direct scene light, no broad material/shader modulation.
- Candidate is a sibling independent group by default (parent inherited
  from heritage group), so original heritage mesh child list and exact
  range-cull assumptions remain intact. Day/off/gain0 hide this entire
  group; no source material state is altered and no geometry resampling.

## Integration API

```js
import {preparePalaceRetailTransomV1} from './palace-retail-transom-v1.js';
const p=preparePalaceRetailTransomV1({
  heritageGroup:wgroup, parent:scene,
  enabled:false, mode:'dusk', gain:1
});
p.setMode('dusk');
p.setEnabled(true);
p.setGain(1); // bounded 0–1.55, zero hides candidate completely
p.setEnabled(false); // exact original visible geometry/materials
```

The optional parent defaults to the existing heritage group's parent.
Only install against exactly matching V42/V41 runtime (requires the
Palace source glass material). `p.audit()` reports visibility,
skipped centers, source face bounds, 57 qualified slots, actual draw/
triangle counts and authored light limits. `p.dispose()` owns only
the new geometry/materials and removes its sibling group.

## Actual CPU verification

`node --test palace-retail-transom-v1.test.mjs`: four native tests pass:
- exact native V42/V41 face/aperture pin, fail-closed invalid audit,
  independent parent and no original heritage child/material edits.
- **114/114 actual Three normal rays** through 57 center and perimeter
  sample pairs: first original glass hit object and distance unchanged,
  and dark insert or warm perimeter behind it at the intended depth.
- **114/114 actual moderate translated rays** retain the identical
  first native surface and intersect the candidate behind it; original
  opaque shadow corner remains unchanged and receives no insert.
- exact source geometry/material signature and original child identity
  survive off/day/gain zero and disposal. Mode and gain bounds tested.

A lightweight private CPU diagnostic uses actual native triangle subset
and native color/emission cues with approximate compositing, showing dark
grille holes vs warm perimeter/dark center, not actual WebGL output,
reflections, photometry, or scene-quality acceptance. Full browser
representative walking view, actual glass/environment response and visual
selection by the root integrator are still needed.

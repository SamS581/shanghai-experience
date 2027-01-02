# Northeast Palace rooftop lantern — bounded source-conditioned optional replacement

## Why this is a useful geometry correction

N14's existing long-face rectification, independently checked against the
same rendered source HN1 plan, shows the repeating three-bay cycle: a pair
of rectangular last-story windows in two bays, a pair with rounded tops
in the following bay; stronger alternating segmental and triangular
pediments below. HN1 already largely captures this; keep its main geometry
and newly baked facade lighting untouched. Its generic radial fan-light
bars, simplified molded tympana and band relief remain future corrections,
but would alter currently pinned V57/V58 cream/red/trim geometry.

A more distinct mismatch is the northeast rooftop lantern: PC1 explicitly
preserved the old roof and native fallback `palaceCupola()`. N13 shows a much
narrower recessed green bell/dome cap, a wide pale cornice, genuine round-top
lantern windows framed in terracotta including a keystone, and a narrow
central finial. N14 independently confirms the arched apertures/simple
horizontal transoms and pale bands; the source cap is mostly obscured
from that low angle. Old fallback `openings` creates rectangular 1.92m
panes, no dusk warm inside, generic bankStone and two simple cylinder
frusta without finial. In N13 the visible green skirt vs cornice widths
are approximately 87/165=.527, body vs cornice 146/165=.885; source native
radial ratios .839 and .777 respectively. These image-plane ratios
are not a survey; use them as broad visible relative-shape constraints.
Source N14 also shows a distant west green cap requiring separate
geographic corroboration—do not invent it now.

## Exact native subset and proposed geometry

CPU rebuild and PC1 backing-core correction performed before auditing.
Eight source fallback material batches contain exactly **1,752 triangles**
inside the proposed roof lantern scope, no crossing triangles. Entire
native position/normal/UV hashes and selected triangle-index hashes are
pinned. Broad cylinder alone is not safe: it also intersects adjacent roof
cap and V57 cream top faces. These are explicitly excluded. Replacement
copies all remaining original material batch attributes and preserves
original geometry objects for exact restoration. No V57/V58 cream/red/trim,
roof, geometric seams or original material modified. All source record
checks complete before any replacement is installed.

Preserve prior mapped center and nominal 2.65m lantern radius and lower
28.7m roof junction. Narrow upper crown to authored radius 2.98m and green
skirt to 1.58m: ratio .5302, lantern/crown .8893, within source-guided shape
bounds. Eight round-top recessed openings with sculpted two-layer archivolt,
keystone, sill, transparent glazing, simple source transom and separate
warm inner panel. Physical octagonal crown bands, curved copper cap and
thin finial; height 35.75m including authored needle finial. Copper finish
and bounded warm pane/cornice lighting estimated, not measured photometry.
Old footprint preserved; no surveyed window/spire dimensions claimed.
Uses optional source-conditioned CC0 pale brick (previous Palace brick V1
assets) for ceramic lantern wall; no reference photo texture. Geometry
candidate 8,008 triangles in 9 material draws, exact native suppressed 1,752.

## Reproduce and inspect

```sh
node tools/audit-palace-cupola-v1.mjs > /tmp/native-cupola-audit.json
node --test tools/palace-cupola-native.test.mjs
```
The native test proves precise source hashes, zero crossing selections,
reversible geometry identity, all unrelated native geometry/material
objects unchanged, independently rechecks bounds, and 16 actual near
facade geometric rays (first hit glazing on each arched aperture, solid
above). This is CPU-native geometry proof, not an actual browser render.
The prepared candidate may be added after PC1 correction and before static
range cull/optimization, only in optional review mode:
```js
import {preparePalaceCupola} from './palace-cupola-v1.js';
import cupolaPins from './reference/palace-cupola-v1-native-pins.json' with {type:'json'};
const cupola=await preparePalaceCupola(wgroup,cupolaPins,brickPins,{enabled:false});
cupola.setMode('dusk');
cupola.setEnabled(true);
```
Use current Palace brick pins/maps from the separate verified source
checkpoint. During actual reversible A/B, exact range-cull cache must be
reset after toggling geometry, and candidate is kept optional. Full
translated eye-height renders of source-visible skyline/roof, including
silhouette/arch material, are required before promotion. No claims of
photorealism or hardware timing.

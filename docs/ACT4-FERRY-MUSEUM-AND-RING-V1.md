# FM1 lower museum and FR1 upper ring — independent source-quality candidates

Base root checkpoint: `385843023f535c98230fad446e01a1b7cbd3beac`.
Both are reversible review-only improvements on the actual 27 m × 10.6 m
Shanghai Ferry 11 contemporary F04/F06 vessel. Default remains original.
No browser or Blender executed in this scoped independent checkpoint.

## Source and actual visual diagnosis
Reviewed the existing verified F04 exterior/ring and F06 v2 800×520
daytime source browser comparison (lower cabin, stair, upper cabin,
seat and translated ring), and F10 v2 matched native dusk deck and
translated deck water comparison. These show an extremely empty lower
passenger cabin with small independent side boards, and a uniform dark
metallic tubular rail in foreground dusk views. Do not equate previous
material metrics with lifelike experience. The complete skyline and
water still require broader quality review.

The 2024 launch photographs and municipal/transport descriptions establish
a major missing physical interior feature: the lower deck is a small
museum, not an empty passage. The central corridor contains longitudinal
glossy red display islands with pale inset panels and tall slender pale
suspended framing, paper ticket boards and real token displays. The
upper ring has pale horizontal rails and upright posts with a narrow
satin darker cap, observed directly in the close source view.
Source links (photographic visual reference only; **no source photo
pixels in assets, no copied historical ticket graphics or logo**):
- Shanghai municipal government, 2024-07-18: [launch report](https://www.shanghai.gov.cn/nw4411/20240718/13501d14b6064922bc1f0b88b204f694.html).
- Shanghai Yangpu official account on The Paper, 2024-07-20:
  [launch photographic article](https://m.thepaper.cn/newsDetail_forward_28137955).
  [Central museum source photograph](https://imagepphcloud.thepaper.cn/pph/image/314/627/851.jpg),
  [upper close ring source](https://imagepphcloud.thepaper.cn/pph/image/314/627/858.jpg),
  [aft exterior](https://imagepphcloud.thepaper.cn/pph/image/314/627/852.jpg),
  [forward exterior](https://imagepphcloud.thepaper.cn/pph/image/314/627/850.jpg).
  [Aft stair and large red wall map](https://imagepphcloud.thepaper.cn/pph/image/314/627/859.jpg)
  exposes a remaining mismatch: native F04 single longitudinal stair is
  an interpreted route; actual photo shows paired side flights and red
  map wall. Their complete 3D geometry and navigation are not measured
  and should be rebuilt separately, not fabricated in this pass.
- Transport Ministry newspaper, 2024-07-31:
  [vessel passenger description](https://www.zgjtb.com/2024-07/31/content_424836.html).
- Actual Dongjin route May 2026 operator interview with onboard museum
  and ring: [Labour Daily](https://www.51ldb.com/shsldb/lbxw/content/9df5eaac-4c6a-49b1-849d-71dad4537283.html).
  This corroborates the exact vessel on the route; published daytime
  service window is not a real 19:15 crossing authorization.

## FM1 physical central museum
Two longitudinal case islands, 3.18 × 1.04 m footprint each, source-
conditioned approximate dimensions/center positions z=-4.90 and +4.48.
Glossy red steel frames with pale silver inset side panels, separate
display glass and authored representative paper passes/token discs in
3D, slender pale ceiling supports, six distinct original informative
Chinese/English graphic variants per island. Runtime CanvasTexture
graphics contain **only newly drawn informational text and shapes**,
not reproduced actual historical documents. Geometry remains genuinely
walk-around 3D at 1.65 m eye height. Clear transparent ends preserve
view-through, native ceiling and seat geometry remains. Merge exact
shared opaque materials into 27 added draw meshes; transparent glass
stays separately sorted. 25,680 added triangles; two 2304×768 original
artwork atlases generated per browser, no additional asset fetch.

Lower collision adds only two padded case footprints (body clearance
0.24 m), using exact source `advanceF04` reversible substeps. Both sides
retain walkable travel lanes; midship boarding cross-aisle z≈0 and
native stair z≥7.9 clear. Original native floor and stair geometry
unmodified; not a new collision floor or route teleport.
Six passing native tests with F04/F06 actual geometry (Canvas mocked
for native texture creation, no actual browser shading):
- 18 actual lower floor ray samples, negligible numerical vertical
  offset; 76,968 case vertices, 54,708 standing-height vertices, zero
  collision intrusions; 4,680 legal native side-aisle samples, closest
  tested physical case clearance 0.63 m (0.24 m required).
- Eight swept crossing attempts blocked, both port/starboard source
  boarding-side → existing stair → upper deck routes passed.
- Native F05 west boarding, 82 s crossing, and east disembark passed
  with injected optional movement. Unmodified default F05 step
  behavior compared exactly. 51 original F04/F06 source meshes,
  26,669,772 bytes of position/normal/UV/color/index arrays and material
  identities/transforms unchanged after toggle/dispose.

## FR1 exact native ring
Reconstruct **the exact original F04 rail construction stream** and
verify one unique contiguous match in actual native source steel
position, normal and UV byte arrays. Extract only that range:
145,020 source vertices / 48,340 triangles; all other 9,720 original
steel triangles and 233,280 retained attribute values preserved exactly.
Two added draw meshes: continuous softly bevelled narrow satin cap,
white intermediate profiles, painted square posts and feet. Original
138 sampled rail centers, five elevations and all 61 post positions
retained precisely; the profile section shape is source-informed,
not surveyed. 24,216 replacement triangles, saving 24,124 original
triangles and adding only two calls. 72,648 upper path vertex samples,
zero native upper walk-domain intrusion; original geometry/material
restored on disable/dispose (5,573,760 B source rail digest identical).
Three native tests pass. No board, stair rail or life ring removed.

Together: +1,556 native triangles and +29 draw meshes at vessel level
when both selected (actual render submissions include separate passes,
so measure; not browser FPS or GPU memory). Both independently
switchable. FM1 collision must be selected with geometry, never just
show exhibit geometry in a free unrestricted lower aisle.

## Integration
After F04 vessel creation and optional F06 appearance application,
before native terminal traversal construction:
```js
const fm1=prepareFerryCentralMuseum(ferry,{enabled:false});
const fr1=prepareFerryRingRail(ferry,{enabled:false});
const terminalTraversal=makeF05Traversal({deckY,tide,advanceDeck:fm1.advance});
```
The tiny F05 source change injects the optional compatible step at both
actual berth transfer and ordinary deck movement; omitted means identical
native behavior. Apply only those two substitutions plus default param
if root has newer F05 changes. On selection:
```js
fm1.setEnabled(true,terminalTraversal.state); // refuses if already in case
fr1.setEnabled(true);
```
Disable independently with `setEnabled(false)`; both keep native route,
source surfaces and collision floor, and expose `audit()`. For fixed-view
A/B, prepare selected geometry before boarding or use legal camera
positions. Do not place lower diagnostic stations inside new cases.
F07 native optional standing passenger placements remain outside the
central case zone; no new random crowd or furniture outside source
evidence. Actual full matched lower passenger and upper ring browser
views (day/dusk), actual transition/navigation regression, rail
reflection and native laptop frame times still required before promotion.

```sh
FM1_REPORT=private-review/FM1-native.json node --test ferry-central-museum-v1.test.mjs
FR1_REPORT=private-review/FR1-native.json node --test ferry-ring-rail-v1.test.mjs
```
Private geometry verification/plans and manifest store the evidence.
No private Drive IDs or reference-photo pixels in public source.

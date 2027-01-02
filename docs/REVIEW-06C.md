# Checkpoint 06C · Native Bund physical scene and metric walk

This is a substantial consolidation checkpoint in the Phase 2 development
branch. It is not a phase exit or photorealistic release. Five immutable
shared GLB leases now supply the same primary WebGL2 renderer/camera, rather
than separately rendered experimental overlays:

* 365 remaining context proxy footprints: four original hero IDs and all
  129 east source IDs are excluded, plus 15 verified west native IDs;
* reused, mapped source-native east hero and context assets, with corrected
  actual native material/emissive maps for the 2026-style architectural night
  program. Exact original geometry, normals, base UVs and image bytes preserved
  by the source asset audit. Real red Pearl, cyan/violet Shanghai, cobalt SWFC,
  warm Jin Mao tiers, illuminated Convention and MAP, not a pasted skyline;
* the existing strongest 11 west heritage and 4 Nanjing building models
  (Palace, Peace, Customs, Bank/HSBC and other source-calibrated assets),
  1,552,693 original runtime triangles; and 264 m of newly consolidated
  native source-backed paving, seawall, rail, granite coping, 22 lamps and
  Nanjing apron. This replaces blank context around the reveal, not a second
  viewer. Geometry/proportions source-conditioned rather than surveyed.
* night sky warm-gray urban scattering from qualitative 2026 reference
  photos, no reference photo pixels. Genuine neon intensity modes and 22
  actual source-geometry lamp centers (nearest four inverse-square local
  lights), explicit nine West fixture/sign roles plus bounded nonfixture
  interior material strength; all day emission disabled. Original baseline
  shared HDRI and renderer remain. No uniform glowing matte or bogus neon.

## Real west route

The primary HTTP development build `--metric-city` now has an actual
interactive start at the Nanjing arrival point. No separate renderer.
WASD, touch, free-look, tap-to-walk, Guided Drift and Breeze Thread implement
real-distance motion in the modeled corridor. Legacy folded city and
legacy ferry pose are disabled while the live mapped route is active.

`reference/metric-west-route.json` contains the exact 903.055 m derived
route. The first 90.740 m leads to the actual reveal; the subsequent 150+ m
follows the **curved actual bank**, not the earlier straight chord that
intersects water. The remainder follows actual OSM paved paths 909213000,
909084827, 914661627 and ends 1.25 m landward of actual Jinling terminal
reference. Explicit source pier polygon 160033700 supports the endpoint
at an inferred grade. 2,259 source-center/body-width checks at 0.4 m, actual
land/footprint clearance, and source promenade rail clearance. Lateral steer
is conservatively bounded by map support even at tight corners. The actual
walk is longer than the original condensed 240 m brief; no map stretching
or shortened geographic distances were introduced. Further design may use
an explicitly disclosed diegetic transport/threshold, never a hidden
mid-street warp. Act 3 route end stops before ferry boarding; no false deck
or terminal gangplank claim. Act 1/2/5 and full journey remain outstanding.

## Exact inputs and verification

Compile requires private `dist/metric/manifest.json` plus the five assets
(specific SHA256 in the private manifest; public deterministic source code
and sources kept clean). Agent source/pipeline commits (not bulk-merged):

* source-native Pudong masters `376f3acf327840b4317aed9388cfa971ac979670`;
  fixed native night derivative `43f876bcccf5b59b3ab093ec49c6df9e4f090568`;
* west heritage source `ce9060e77c9cd5d90fdd1dfcab66d14ae8f66466`;
* actual native promenade `bb761d7d51a7710f048f2857c044afd02b45650d`.

| Asset | bytes | SHA256 |
|---|---:|---|
| context.glb |332032|a69cc15aec7114c5a63328f17126d237e9c270a5d5a0f961d5aff22009c1414e|
| heroes.glb |15982180|474a43d563cf564bb06e5521b7ea3f393dad6b971ca1ac26275f124bfd726f9e|
| east-context.glb |13368704|9b1135f2308d1e7086900d799f9cd92be2d30cdbf31de3451430c2eb9996be90|
| west-promenade.glb |61861996|4d8031f7f4245a4e43551c246a73771c5f42c03506147cdf37173b26f04b625e|
| west-heritage.glb |123523436|e03208946e140b4e1f41f18f5c5d6c8685efbc91d34d674e341aaa49e4108699|

`python tools/metric/f10-generate-spectral.py`, `npm run prebuild`,
`node tools/build-static.mjs --metric-city`, `python -m tools.verify_metric_city`
and `python -m tools.verify_metric_walk`. Main baseline remains runnable;
exact merged Phase1 main push 53306915998 green. 41 Node tests (including
new corridor real-distance movement, reverse, tap and no-warp test).

Actual WebGL after final material fixture correction: three 1280×720 actual
views, daytime west architecture, blue-hour and neon night. All five model
UUIDs remain identical, no console/WebGL errors, zero legacy visible nodes,
zero untagged glowing matte violations and zero bloom emitter violations.
Actual mapped top vertex geometric angles worst 0.050065° across the four
hero points in those views, relative to Overture source centroid + published
height, NOT independent calibrated photo validation or a visibility test.
Old incompatible historical pose reference retained separately. All three
views support the eye at ~1.650 m. Peak draws 1,272; peak triangles
7,055,032 incl. shadow/reflection; texture allocations estimate 723.38 MiB;
no hardware FPS measurement, release budgets fail as expected for master tier.

Actual 960×540 browser user entry, WASD +0.135m, translated shore sample,
Guided Drift +0.135m, terminal approach and bounded endpoint passed six
frames at 1.65m floor support; geometry/control version same, prior to final
West material classification and native top measurement-only changes. Entire
903m walking simulation passes unit test at 1.35m/s, not a full rendered
end-to-end traversal across all five acts. No errors. Old scene not visible.

## Honest visual evaluation

Major visual leap from the initial plain proxy city: both sides of the river,
near physical stone/metal railing and lit landmarks now coexist in actual
first-person renders. Still clearly short of the target: repetitive and
washed-out lower west detail, incomplete close lush planting/paving and
street furniture, too-clean repetitive stone/curtain glazing and simplified
background silhouettes, thin night skyline illumination compared to real
photographs, flat dark urban night sky and shoreline vegetation, synthetic
water far reflection. The geographic walk is currently plain mapped ground
beyond the 264m master promenade; real pier boarding and ferry upper deck
remain next work. The user's realism-first direction guides master authoring;
optimization is a later release gate, not a reason to reject the assets now.

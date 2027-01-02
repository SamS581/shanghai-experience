# PRF1 — Opposing architecture in native Peace / Palace straight glazing

**Status: source-native CPU candidate; explicit compile only. Actual WebGL color/depth sample and visual selection not done.** No production defaults, approved geometry, aperture profiles, people, cars, room appearance, lighting gain, material absorption, or collision changes.

## Source and diagnosis

The integrated V96 day Peace joint and the actual scoped previous PRP1 reflection review still show near-uniformly dark glazing. PRP1 physically captured six exact coplanar PRV86 panes (36 vertices / 12 triangles) but invalidated on any moved camera. A generalized photographic/proxy bake cannot establish viewpoint-dependent façade reflections and the earlier V46 façade proxy was not selected. This candidate keeps the proven source-native reflected-camera approach and expands it conservatively into the real wide street canyon.

Reference review (no source photograph pixels embedded, copied into this repository, or packaged):

- Snøhetta, Shanghai Nanjing Road East Extension, architect project photography: https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension
- N14 twilight: https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg — 2048×1366, retrieved SHA-256 `5d08988bf74759bf6ba4049f18b77bbee3bb7413f2593cce14f614e82c59f8d6`.
- N12 view: https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N12_webimageport.jpg — 1440×1893, retrieved SHA-256 `0c98ea75766ab34ff390ce53830a8af210aa24ebee644d7896ded8c15b735648`.
- Native source plan: `reference/nanjing-hotel-approach-hn1.json` (SHA-256 `ce64e9277fabfd6096bb0c83fe55884bc00fc3b17ca75fea05467627c8909d9a`), existing measured and surveyed place-bound façade reference.

N14 upper glazing contains genuine cool grey-blue façade/sky reflection, not one uninterrupted black material; some interior lights are warmer and lower retail is conspicuously luminous. The photograph is not calibrated radiometry; actual pane coatings and room contents cannot be inferred. The faithful correction is to restore geometric reflected surroundings, not increase global Fresnel, invent warm rooms, or paste a static glossy texture.

## Source ownership / geometry scope

The exact V89 adapter pins the source JS, HTML, native HN1/V42 material factory and HN1 plan bytes. Enabled PRV86 must be the same source ownership and no competing UCF1/other pane hooks. Native CPU fixture reproduces these owners:

| Named source material | Vertex owners | Outward-qualified straight triangles | Physical pane offsets, metres |
|---|---:|---:|---|
| HR2 Peace | 3,570 + 36 (PRV86) | 1,178 + 12 | -.660, -.630, -.600, -.560, -.340, -.280 |
| Palace V37 | 5,664 | 628 of 1,888 | -.600, -.520, -.503, -.502, -.446 |

The source facade spans are 133.384 m and 69.968 m respectively. A shared source clone only conditionally changes reflected radiance for outward straight faces in the measured plan, with normal correlation >.996. Curved Palace turret, rear-facing/side windows, out-of-frame source surfaces, nonqualifying sky or depth samples keep the existing shader. No physical geometry or its buffers are changed. This does not claim that every eligible triangle will see the opposing building; distance, visible coverage and existing own window reveals govern that.

## Actual geometry and conservative reuse

Use existing exact native PRP1 reflected camera with representative physical plane at local z=-.56 (Peace) or -.52 (Palace), and oblique near clip. A 22° overscan on the source first-person perspective camera provides a bounded reuse window. Capture an explicit, no-tone, HalfFloat LinearSRGB native scene target with standard depth attachment, up to 640 pixels on the longest dimension (no offscreen render each walking frame). Same-face panes are excluded from capture as recursive receivers; actual opposing building/interior/opaque geometry stays in scope. Recursive water/wet mirror/transients explicitly hidden. No photographic/proxy cube or resource created from external imagery.

A fragment traces the physical direction from its *actual* pane depth and current camera position. Seed the hit at the opposing mapped plane, then iteratively project to the cached native RGB/depth view, unproject exact depth texel centres and refine ray distance (3 iterations). Require:

- Facing/normal and physical mapped straight aperture bounds; 6–90 m reflected ray, near the mapped opposite façade's extent and within 3.5 m of that façade plane.
- Actual depth present and finite; 2-texel capture border; per-fragment ray/depth residual ≤0.30 m; all eight neighboring depth pixels available with forward-depth discontinuity ≤0.65 m.
- Source mood, actual enabled PRV86 and exact source mesh/material/compile-hook identity; primary (not auxiliary mirror) camera, ≤2.5 m translation and ≤15° orientation from cached capture. Mode change invalidates both targets. Explicit invalidation available if scene changes; review scope cannot change while prepared.

All failures leave exact native IBL, rather than a stale reflection. HDR color replaces only the native reflected component before HR2/Palace Fresnel/absorption/transmission. No added gain. Rendering and disposing restore original materials, render state, source visibility and render callbacks. No permanent renderer changes.

This is not equivalent to exact dynamic planar reflection, ray tracing or a measured coating. The opaque depth underlying transparent opposing glass is approximate. Cached depth cannot guarantee new-view visibility at disocclusions; own aperture walls, thickness and substantial motion can cause conservative fallback. Sky rays and more distant opposite geometry outside the surveyed façade deliberately stay native IBL. Optical roughness filtering, smooth acceptance transition, full-scene reflection parity, frame times and practical recapture frequency remain future work if this candidate visibly succeeds.

## Native verification

```sh
./node_modules/.bin/esbuild street-facade-reflection-prf1.test.mjs --bundle --platform=node --format=esm --external:three --outfile=.street-facade-reflection-prf1.test.mjs
node --test .street-facade-reflection-prf1.test.mjs
./node_modules/.bin/esbuild street-facade-reflection-prf1.test.mjs --bundle --platform=node --format=esm --external:three --minify --outfile=.street-facade-reflection-prf1.min.test.mjs
node --test .street-facade-reflection-prf1.min.test.mjs
./node_modules/.bin/esbuild prf1-native-ray-audit.mjs --bundle --platform=node --format=esm --external:three --outfile=.prf1-native-ray-audit.mjs
node .prf1-native-ray-audit.mjs
```

Six native tests and six minified native tests pass. Both real source facade plans, CPU analytic depth and ±1.25m true translated reflected rays, invalid depth and discontinuity rejection, exact source shared owner counts and energy-source GLSL preservation, mock explicit HDR/depth capture with state restoration, auxiliary-camera and >2.5m pose rejection, mood invalidation and restoration are covered. CPU tests are not a GLSL runtime compile. Separately, a deterministic Three Raycaster audit sampled 18 actual outward native pane ray centroids per façade, using 1.65 m eyes 9 m outward at each sample. Twenty-six (11 Peace, 15 Palace) first opaque native geometry hits lie in the mapped opposing face bounds, approximately 24–28 m away. The remaining ten first-hit own frame/backing/near aperture pieces, not the opposite building. This is measured native ray evidence for the scope of the approach, not frame coverage. Log in private checkpoint.

## Optional root integration and eventual actual review

```sh
python tools/street-facade-reflection-prf1-adapter.py
./node_modules/.bin/esbuild act34-roam-v89-prf1.js --bundle --platform=browser --format=esm --minify --outfile=staged-dist/act34-roam-v89-prf1.js
# Parent-authorized actual browser slot only:
python tools/verify_act34_v89_prf1.py --face peace --view mid --mode dusk --out private-review/prf1-peace
python tools/verify_act34_v89_prf1.py --face palace --view mid --mode dusk --out private-review/prf1-palace
```

Review URL uses exact V89 selected source options and `streetFacadePRF1=review`. Actual driver is prepared but **unrun**. Review API: set local-west scope before prepare, select exact same native geometry/mood/camera, explicit `prepareStreetFacadePRF1()`, `captureStreetFacadePRF1('peace'|'palace')`, `setStreetFacadePRF1(face,true|false)`. Compare OFF / ON / restored OFF with exact matched 1.65m view. One selected façade at a time; scope preserves actual west heritage, pavement, local structures, lights and sky, not a standalone artificial room. Native draw audit reports primary pose qualification rather than per-pixel acceptance. Actual pixel acceptance/occlusion and visual adequacy must be confirmed from real HDR/depth browser comparisons. Inspect reflected architectural rhythm/direction, no appearance of duplicated opaque backdrop, no geometry or exposure changes, same-pose restore exact, and translated view/moved-camera fallback. Compare to independent N12/N14 and do not select if weak or artificial. Source-scope object selection must not change after capture unless reprepare; do not capture moving-world glossy reflections. Full interactive performance not measured.

**Gate:** do not promote if closer views show incorrect placement, reflection edge artifacts, or near-uniform darkness persists. The existing optical material may remain the best option where source cannot support actual reflected radiance. If no eye-height improvement, the next stronger route is a separately tested true dynamic scoped planar capture with adaptive cadence on appropriate hardware, or physically verified material/interior reference calibration; not arbitrary amplification.

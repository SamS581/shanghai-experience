# PRP1 optional native planar radiance for the three Peace Hotel storefront bays

## Source-supported diagnosis

The prior V87 actual hero-local OFF/ON/OFF proof at Mid260 and translated Start58 (both 1.65 m) verified improved window proportions and louvres, but the panes remain almost uniformly dark. This is unfavorable even though native shader HR2 provides generic distant IBL and Fresnel transmission.

Primary restoration elevation (2010): https://imagepphcloud.thepaper.cn/pph/image/286/658/822.jpg; more recent street-level view: https://youimg1.c-ctrip.com/target/0100x1200083ebo4j2081.jpg; architect-led public realm project: https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension and its independently photographed N13/N14 twilight views:
- https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N13_webimageport.jpg
- https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg

Inspection of native resolution photos shows clear directional reflected opposite masonry/window features in the two clearer bays, a pale closed sheer in the neighboring bay, and narrow warm light highlights in the twilight street-facing panels. N13 shows considerable occlusion and lighted entrances; it does not identify exact store contents, independently resolve nighttime interior illumination of all three bays, or provide absolute radiance calibration. Do not invent illuminated merchandise, signs, ceilings, lightboxes or brighten the entire frontage. Instead use the visible actual native opposing scene as a physically meaningful reflection source. No photographs are embedded or archived.

## Physical approach and constraints

All six selected PRV86 panes share one calibrated local z=-.56 m plane. Exact source hero geometry (36 original pane vertices, 12 per bay), material ID, source HR2 transparent/depthWrite contract, ownership and per-position source plane are required. The PRP1 clone affects only the existing candidate pane mesh; exact original source vertices, geometry, material, route and all other meshes remain untouched. Reversible original material and render callback restoration. Original HR2 two-interface Fresnel and absorption approximation are retained **without gain**; only its reflected radiance changes from generic distant IBL to actual local native scene HDR for the matching captured pose. Curtain/backing geometry and colors remain unchanged. The HR2 alpha blend is still an approximation to optical transmission, not a fully linear refractive multi-interface renderer.

The exact reflected camera reflects position, forward direction and up across the physical glass plane. An oblique clip excludes the interior, and the world-to-reflected-projective texture matrix maps the actual pane locations independently of the camera's orientation. Conservative viewport crop to native projected pane vertices, clamped to the original target with two-pixel filtering border. For a behind-camera or invalid projected vertex, preserve full rectangle; if definitely offscreen, reject. No crop alters the optical rays or clip plane.

Explicit one-off capture only, <=512 pixels longest full-target dimension by default, HalfFloat linear HDR and no tone exposure baked into the target. During capture hide target pane plus explicitly supplied recursive reflectors/transients; reject any active unhidden water/mirror/refractor or ancestor hide. Renderer target/viewport/scissor, clear, tone, exposure, XR, shadow flags and visibility restored in finally. Raw scene render, not postprocessing. A moved camera (matrix mismatch >1e-7), changed mood, disabled geometry, failed capture or owner conflict cannot silently use stale reflection. Exact same-pose candidate only, no automatic extra per-frame render or claim of real-time viability. Later, if source proof passes, optimize actual camera update scheduling and visibility/LOD before considering default use.

## Root integration / review

After PRV86 is prepared and its geometry selected, before other competing pane-material hook ownership:
```js
const prp=preparePeaceRetailPlanarV1({
 retail:peaceRetail, renderer:R.renderer, scene,
 hidden:[R.water,mirror,/* all recursive reflector/transient roots in actual graph */],
 maxPixels:512
});
prp.setMode('dusk');
// First settle the exact actual root review camera and selected mood.
// Select/restore PRV86 itself only after disabling PRP1.
const result=prp.capture(R.camera,'dusk');
if(result.ok) prp.setEnabled(true);
// Render exact same camera/mood; audit reflectionUsedLastDraw.
prp.setEnabled(false); // exact source glass
```

Actual A/B should be source PRV86 ON (both sides), then PRP1 OFF/ON/OFF at Mid260 and independent Start58; same selected source geometry, lighting, scope, exposure, no conflicting pane or source-depth ownership; check actual reflection pattern and occlusion, correct projected opposite facade, source geometry/paving unchanged. Preserve original if not convincing or if capture too expensive. The prior V70 local cube attempt was too slow for software full-scene first frame; this is one cropped planar render, not six cubemap passes. Hero-local proof explicitly limited; full integrated proof later.

## Native gates

```sh
PRP_REPORT=private-review/peace-retail-planar-v1/native-report.json node --test peace-retail-planar-v1.test.mjs
./node_modules/.bin/esbuild peace-retail-planar-v1.test.mjs --bundle --platform=node --format=esm --minify --outfile=peace-retail-planar-v1-minified-test.mjs
PRP_REPORT=private-review/peace-retail-planar-v1/native-minified-report.json node --test peace-retail-planar-v1-minified-test.mjs
```

Native exact source + minified tests verify three translated eye-height cameras / 81 pane-local reflected projection probes, actual near-plane front/back clip signs, <=2.5e-14 reflected projection error and near-plane error <=2.5e-14; crop-transform parity <=1.1e-14. Example target areas 451×181, 369×237, 282×202 versus 512×329 full target (51.5%, 48.1%, 66.2% fewer target pixels). These are native CPU matrix results, **not measured GPU/frame-time savings**. Test checks mock renderer restore, native geometry/material/attribute SHA invariance, exact source HR2 energy formula, failure/mood/stale-pose/recursive reflector and ownership guards. The actual reflection render and actual visual evaluation are pending.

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

## Exact V89 root adapter (actual proof pending)

The derivative pins V89 entry JS SHA `657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd` and HTML SHA `80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59`. All unique source insertion points must match. Never overwrite baseline V89. From exact root, with the three candidate/source files present:
```sh
python tools/peace-retail-planar-v1-adapter.py --root .
./node_modules/.bin/esbuild act34-roam-v89-peace-planar.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-peace-planar.js
# Parent-authorized actual browser slot only:
python tools/verify_act34_v89_peace_planar.py --view mid --mode dusk --scope local-west --out private-review/v89-prp1-mid
python tools/verify_act34_v89_peace_planar.py --view start --mode dusk --scope local-west --out private-review/v89-prp1-start
```

Local-west scope retains the entire native west heritage including engineering Palace opposite, exact source pavement/ground and wet mirror, native west mapped context, selected North/South/Jialing/terminus/No61 structures, sky and local lights. The east city/river/ferry and transients are deliberately outside the diagnostic, not absent from the source project. During explicit capture only, recursive wet mirror/water and transients are hidden and exactly restored. Root scope itself uses direct source objects and stores visibility snapshot, and applies its mask after native scene mode/visibility update. It does not replace geometry. All three native bay geometry corrections and selected V89 Palace source survey/cream/denoised light remain ON in every frame. Competing UCF1/material/geometry owners cannot activate while the candidate is prepared.

Driver uses legal source Mid287 and Start58 (1.65 m), selected exact camera mode; first OFF native scene view, explicit native capture, ON same-pose source radiance, exact OFF restore. Require actual `reflectionUsedLastDraw`, geometry unchanged, preserved west context and exact restored pixels; all errors/failed/external requests zero. Report actual render and capture wall seconds as software time, never hardware FPS. Actual review remains parent-only.

Generated source JS SHA `1a103eddcc6442c7f3fe283420cc52f29ea61f77f5012183e790f51960098b1a`, HTML SHA `9a76ee37dddc63599d368898fca24e793f1b075e6e3c4bd678e5a216def1b9bc`. The actual minified root dependency bundle compiled successfully at 4,713,905 bytes SHA `4b9bbe45c9770886d538aa815594d284bbc2a56dae7f2b7b6e22400df58257ef`. Exact generated entry and bundle are stored privately; Git carries only the reproducible adapter, driver, native implementation/tests and docs.

### V89 actual primary-frame audit correction

The first actual west-local Mid287 dusk boot reached OFF, native source support and 1.65 m exact view passed, and native capture succeeded at 197×184. The ON pre-existing assertion saw `reflectionUsedLastDraw=false`, so no ON visual proof was selected. A visible wet mirror renders recursive camera work which may follow the actual transparent glass draw; a single 'last callback' boolean cannot disambiguate actual camera versus auxiliary reflection. This is a plausible diagnosed audit defect, not proof of actual successful primary sampling.

The revised adapter calls `beginPrimaryFrame(R.camera)` before native draw, and the module records exact original camera identity, primary and auxiliary draw/match counts, and each maximum world/projection matrix difference. Auxiliary callback fallback cannot erase primary evidence. On every draw the uniform still requires exact unchanged mood/source and <=1e-7 matrix differences; no tolerances were widened. A genuine primary camera moved by 1 cm remains rejected, while a later stale auxiliary camera independently samples the native fallback (prpValid=0). Actual driver preserves the ON pre-assert row and requires both last primary match and primaryMatched>0. Native esbuild-minified 3/3 tests PASS, including this regression. Actual rerun pending.

Revised generated JS SHA `78caa581d181fa2bb1605013a0995d6feb23ce2745a9de889041c519bf75da1b`; HTML unchanged. Root bundle 4,714,693 B SHA `e6d2dfb20a3353a8e62a3512638370428b0b843517d0245cc8727b9d9e01a6f7`.

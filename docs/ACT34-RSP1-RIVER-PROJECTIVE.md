# RSP1: physical directional reflection on the actual V97 Huangpu planar receiver

**Opt-in review only, no visual selection.** Source root V97 full native actual
comparison is the verified a77c0c0afd018d976d4ded00a027d2039b955fda checkpoint.
It retains the original real water reflection buffer but has repetitive broad
high-contrast horizontal streaks, especially foreground. Existing F10 already
has three world-space procedural metric spectral slope/mip-variance maps;
V4 adds night-only radiance compensation; F09 local hull and wake perturbation.
Do not replace these with arbitrary waves, fake city reflections or wallpaper.

## Evidence and limits

- Lloyd Tudor, [Pudong skyline at dusk](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg), February 10 2024, CC BY-SA 4.0, original photo and 1280×853 thumb inspected. Lower water is subdued, relatively fine/irregular, with distinct muted vertical columns of actual city light. The source [day ferry view](https://commons.wikimedia.org/wiki/File:The_skyline_of_Pudong_from_the_Huangpu_river.jpg), February 12 2024 same author/license, shows actual localized wake and fine irregular capillary structure. No pixels embedded or photo-derived texture, rights retained for research.
- Dusk source thumb SHA256 7f344393044c2f919e156c408d9fa9e902bd658ef2b5aad3061939f8af0e4f82, resized at equal 640px view width. Three clear manually selected water boxes highpass gradient vertical/horizontal ratios 1.12,1.13,1.09. Current actual V97 far water ratios 8.77,2.59,4.03 and near clear strips 5.22,4.29,4.32. Actual crop locations, RGB luma quantiles and diagnostics in reference/rsp1-river-dusk-evidence.json. Different camera pose, height, FOV, shutter, exposure and weather; no calibrated photo fit, no claim of measured surface spectrum. The overlapping two source boxes are descriptive rather than independent holdouts.
- [Cox & Munk 1954, JOSA DOI 10.1364/JOSA.44.000838](https://www.wip.osapublishing.org/josa/abstract.cfm?uri=josa-44-11-838) measured how the distribution of surface slopes and view geometry govern glint; wind-dependent slope MSS is an ocean field analogy, not Huangpu measurements. Existing F10 nominal independent slope quadrature sum (.09²+.16²+.09²)×1.18² ≈ .058. The lower trial multiplier .62 relative to exact F10 suggests MSS≈.022; plausible calmer/moderately rippled water, not a wind-speed inference. The candidate scales the mip variance by .62² as well as mean slope, retaining spectral content and phase.
- [Heitz 2014, JCGT masking-shadowing](https://jcgt.org/published/0003/02/03/) explains projected-area constraints and grazing/masking failures of normal-map-only models. RSP1's five-ray local projected slope weighting and Fresnel are a cheap conditional quadrature, not a fully normalized multiple-scattering Smith microfacet BRDF. Near geometry requires finite-depth intersection, unavailable from the planar color-only buffer, and self-occlusion remains approximate.

## Implementation

* Reuses exact source Water F09/F10 installed shader hashes, geometry, material, original mirror render target `textureMatrix`, time and map textures. Pin both native shader strings and owner/target. Explicit review only; fail closed if source changed, scope collision, or R2 footprint optimization already prepared. R2's sampled footprint bound is for native shader and cannot be reused without recalibration; guard excludes both simultaneously.
* `calm` independently reduces only undisturbed ambient F10 mean slope and unresolved variance while preserving capillary/gravity bands. `projective` independently replaces the supported fraction of ambient reflection using existing mirror-camera matrix applied to actual physical reflection directions (rather than heuristic screen offset). At flat N=up, reflected direction ray equals water point-minus-mirrored eye direction; direction homogeneous w=0 and textureMatrix projection are exactly equivalent to original planar UV. For nonflat distant direction the approximation is valid in the angular limit, not close-world hit. For near <12m, smooth transition up to 60m, and invalid projection/offscreen/direction below horizon, use the unchanged original fallback instead of clamping a new sample. Low confidence blends back to original.
* Five deterministic slope quadrature taps exactly reproduce zero mean and variance trace for isotropic unresolved F10 mip variance. Weighted by view-projected local surface area, actual exact unpolarized dielectric Fresnel for water n=1.333 per sampled facet, and valid reflected color target support. Reflectance/radiance blended in premultiplied form to avoid artificial energy addition. Existing F10 color scatter and small gain retained. No added passes/textures/geometry. At most five extra local color samples only active in permitted water; actual hardware FPS unmeasured. Existing shader samples run before conditional candidate, optimization deferred until visual acceptance.
* F09 wake: the original f09Effect local active foam, slope or damping makes both candidate paths false, so all original local wake calculations/appended foam remain exact, no changed geometry or timing. Outside local F09 effect, qualifying ambient water may change. In V97 F10 is only enabled dusk, so day/night candidate branches are not active. No modifications to any sky, city, ferry, rail or material not the source Water.

## Native verification and actual-review procedure

Five native CPU tests pass, actual V89 native Water/textureMatrix/source shader recreated by pin_reflection_shaders_v89 fixture; exact original shader and uniform keys restored; tampering refused; 972 angular-vs-planar flat-ray checks across translated, yawed and pitched cameras, FOVs, side offsets, distances, max UV error 5.0e-15; reflected direction, support/hemisphere, Fresnel endpoints/monotonicity and quadrature slope moments all pass. This does not constitute a GLSL GPU compile or actual scene render. Root actual browser visual proof still required. Use one fixed scene with V97 bank/map/T1 held active across OFF, calm-only, projective-only, joint, restore (joint-only optional first gate); actual water and rails retained, zero external requests. Run near ferry and another translated viewpoint, day/night exact-byte control, moving camera/temporal wake gate before any promotion. Inspect images not only MAE.

```
python tools/compose_act34_rsp1_river_projection.py --root .
node_modules/.bin/esbuild act34-roam-v97-rsp1-river-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v97-rsp1-river-review.js
node_modules/.bin/esbuild river-projective-reflection-rsp1.test.mjs --bundle --platform=node --format=esm --packages=external --outfile=.rsp1-native.mjs
node --test .rsp1-native.mjs
CHROME=/tmp/chromium python tools/verify_act34_v97_rsp1_river_review.py --out private-review/rsp1-river --views reveal --joint-only --size 640 410
```

Source and compiled SHA256: module 3a436294889550896ad7f57cf6fedaf97a1bd6f49555b0cb3e46c6588db955b8; runtime derivative fe5fba15d3ffc2788b53a5d92d1f65dac84e7d4b9021b02c56403030e7ce851e; HTML 2ab33a3184cf371feb8c1e7d85ee617166c0a8419884b5768e2441174d5a8dd5; compiled a1c8a9abc7e56169e727913627ac7d49fa69ae35983ca9dd611dee4d8d5a8975. Private exact overlay and manifest archived, no raw source photos in repo or overlay.

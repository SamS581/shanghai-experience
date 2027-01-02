# Ferry 11 passenger saloons — source-native PBR transport (FCV1)

**Optional material/lighting review candidate only, not a visual fidelity claim.** V89 validated the separate FC1 and FRo1 directions in real vessel-local browser renders. The shared source scene intentionally hid all distant city/river during those comparisons, so a plain sky through the windows was expected in this scope. However the source root renderer explicitly leaves `scene.environment=null` and `scene.environmentIntensity=0`; F06 environment-intensity settings alone supply no actual reflected cabin geometry. Its legacy unoccluded hemisphere/directional illumination also ignores the upper/lower saloon enclosure and the native overhead practicals. The real source cabin photographs show materially directional light, bright ivory ceiling contact, smooth grey/satin floor with bright broad reflections, and true transparent sky glazing. This candidate replaces only scoped physical shading and the exact native clear glazing appearance; **all navigation, floors, stairs, collisions and geometry are preserved**.

## Reference evidence and limits

Actual exact-vessel Wenhui [upper lounge](https://image.whb.cn/image/5821b155b3004966b58f845a9179b31a.jpg), [lower museum #06](https://image.whb.cn/image/6c72b198442449aaaab88c0af43e2aa0.jpg), [reverse #07](https://image.whb.cn/image/3d998fbf58094d719effb70dab570ce5.jpg) show pale longitudinal painted ceiling panels, recessed round practicals, soft satin marine flooring, pale window profiles and large clear exterior views. The [2026 operator-guided interview](https://www.51ldb.com/shsldb/lbxw/content/9df5eaac-4c6a-49b1-849d-71dad4537283.html) corroborates the lower museum, and [No.11 identified first-person roof](https://above.guide/china-f1/things-to-do/water-coast/dongjin-ferry) plus [2026 Shobserver route photos](https://www.jfdaily.com/wx/detail.do?id=1129495) show clear daylight through physically framed glass, not a diffuse blue ceiling. ST2 source hashes and independent projected geometry evidence are preserved; copyrighted source photographs are reference-only. No identifiable bystanders, copied graphics, photos or protected source pixels are included.

General materials corroboration is deliberately not represented as a specific supplier or certified product on Ferry 11. [Forbo marine flooring](https://www.forbo.com/flooring/en-us/commercial-products/transport-flooring/marine-floor-coverings/bppt43) identifies smooth practical transport floor coverings for passenger ferries with slip, cleaning and marine certification concerns. [R&M marine ceiling systems](https://www.rm-group.com/en/portfolio/products/ceilings.html) and [Lautex panel ceilings](https://lautex.com/en/tuoteryhmat/lautex-panel-ceilings-shipbuilding/) document painted metal panel systems with joints, fittings and service elements, consistent with the photographed material class. [Pilkington clear-glass/OptiView optical comparison](https://www.pilkington.com/en/zz/products-training/product-categories/special-applications/pilkington-optiview) cites about 8% standard clear-glass visible reflection, physically consistent with a neutral uncoated thin plate with n≈1.5 (two-interface normal-incidence reflection ~7.69%). Exact Ferry 11 glass construction, thickness, coatings, floor/ceiling supplier, spectral response, photometry, unseen landing and absolute reflectance remain unverified. Day source contrast guides the look-dev; dusk and night are inferred within the established authored scene moods.

## Native geometric view-factor field

Two deterministic fields were rebuilt from **actual V89 Three r188 F04/F06 mesh triangles, selected FC1, FRo1 and FR1**, with FM1 separately enabled/disabled. Transparent glass excluded from the BVH for exterior transmission. The material scalar bounce coefficient is drawn from source-native material classes, with explicitly interpreted floor/seat/map values; this is not calibrated path-traced GI. The source opaque geometry stream is 219,834 triangles (FM1 off; SHA-256 `911c8545cac7f8f931b11afac25d8bfb47abc83d907094a97fec47b47f095f02`) or 245,442 (FM1 on; SHA-256 `b59583d22e2b9d574db03538ac6545b075197379932b853f75dbb295b4764a43`). A compact C++ median-split BVH casts 128 stratified sphere rays per cell, weighted by cosine in six local axis directions. Samples 19×41×5 heights×2 levels = 7,790 positions; **997,120 rays per variant**, 1,994,240 total. Four channels per directional sample encode exterior sky view, lower exterior view, material-albedo/distance-weighted interior bounce, and contact visibility. Near-ray handling starts at 26 mm, contact length .85m. Measured center of upper cabin floor sky opening ~.54 vs lower center ~.04; the two FM1 fields differ locally due native center exhibit occlusion (no invented geometry). Relative diffuse-class radiances are authored in the existing scene units, not measured photometric intensities. Interpolated field provides low-frequency approximated indoor diffuse irradiance and coarse direction-aware masking of external directional light; it is **not exact shadow mapping**. Opposite-deck unshadowed practical leakage is strongly reduced while same-deck actual F06 spotlights remain physically operative.

Reproduce the numeric, generated source asset (only 358,670 B JSON, no raw source textures):

```sh
mkdir -p tmp/fcv1
node tools/ferry-cabin-export-v1.mjs tmp/fcv1/native-off
node tools/ferry-cabin-export-v1.mjs --museum tmp/fcv1/native-on
g++ -O3 -std=c++17 tools/ferry-cabin-bake-v1.cpp -o tmp/fcv1/bake
tmp/fcv1/bake tmp/fcv1/native-off.bin tmp/fcv1/field-off.bin
tmp/fcv1/bake tmp/fcv1/native-on.bin tmp/fcv1/field-on.bin
python tools/pack-ferry-cabin-field-v1.py tmp/fcv1 reference/ferry-cabin-field-v1.json
```

In browser the selected deflate stream decodes to 186,960 bytes (19×2460 RGBA8). WebCrypto verifies exact SHA before creating texture. On a given selected variant, a small continuous surface-local six-direction lookup uses interpolated native vessel coordinates and normal. Mixed exterior/interior source meshes retain an exterior mask; actual outside hull, wheelhouse, exposed deck, upper roof top are not shaded by the cabin field. F06 source floor paint, red bands, wall panel geometry, upholstery maps/colors and existing practical fixtures remain; fine marine vinyl roughness and reduced original bump amplitude occur inside floor mask only. Existing geometry/material source remains restorable.

## Real transparent glazing / optional one-off reflection

Exact original side window shape mesh, FRo1 closed glass, two closed gate windows use a neutral thin-dielectric shader. Front/back normal corrected and no added geometry. Two-interface Schlick approximates specular reflection of an uncoated glass plate, R=2F/(1+F), F0=.04. Near-normal R .0769, increases to grazing. A small neutral absorption is authored; **real exterior image is the underlying renderer framebuffer**, transmitted by transparent blending. No opaque tinted flat pane, fixed sky texture or projected photo. Without actual reflective capture, use clear-only weak absorption (specular reflection is not faked). Closed glass meshes FrontSide, native single-pane side shapes DoubleSide forceSinglePass; depth write remains disabled.

Optional explicit actual scene `CubeCamera` + PMREM at current selected deck center, 64 or 128 px faces, one cache only. Captures actual root scene geometry/light/sky at that pose (subject to current scene visibility/staged assets) and excludes exact target glass panes and caller-declared recursive reflectors. Renderer state restored in `finally`. Capture is only allowed on idle default framebuffer with HDR target support, no recursive reflector unhidden. No live per-frame render pass. Captured raw cube used only for the selected deck glazing; PMREM specular contribution is likewise scoped to the current deck and interior surfaces, not globally bound. Other deck or unavailable capture gets transparent clear-only fallback. Mode changes and >4m displacement or >.035 rad rotation invalidate and dispose capture; no stale stationary city texture during travel. Capture is a local approximation, not exact parallax-corrected reflection or continuous physically ray traced specular. Full city visibility/reflection requires actual integrated root comparison; vessel-local scope intentionally omits the city. Preserve source if capture/visual gate fails.

## Optional API in current root

```js
// Existing FC1, FRo1 and FR1 active first, FM1 chosen explicitly.
const cabin = await prepareFerryCabinLookdev(ferry,{museum:false});
cabin.setEnabled(true); // review only
cabin.setMode(mode);    // whenever root mood changes
cabin.update();         // after native ferry pose, before actual render
// Optional only on explicit visual proof, after scene mood/visibility set:
cabin.capture({renderer:R.renderer,scene:R.scene,deck:'upper',hidden:[R.water]});
// Add any other actual active recursive reflectors to hidden, never hide city
// for a claimed full-scene reflection proof. Disable/dispose cabin before
// toggling upstream geometry reviews or changing the museum variant.
```

## Proof and limitations

Native tests only, actual Three r188 CPU geometry and exact selected source streams with stub canvas original map construction, no browser/GPU:

```sh
FCV1_REPORT=fcv1-report.json node --test ferry-cabin-lookdev-v1.test.mjs
```

5/5 tests passed; both hash-verified fields decode, source aperture comparison and material interior/outside mask checks, actual pinned Three physical shader include marker tests, thin optical Fresnel equation, reversible actual native F04/F06+FC1/FRo1/FR1 for both museum states. 36/57 scoped opaque material objects plus four actual glass meshes. **No new triangles/draws or route change** (2,058 native positions per state); geometries exact reference identity, source material exact restore; neither default nor main selected. Shader GLSL compilation, actual renderer capture, hardware memory/frame rate and eye-height visual quality all unverified. Root should test candidate OFF/ON/OFF at lower and upper legal 1.65m eye positions, comparison day/dusk/night with full city/river visible and independently with vessel-local only, actual pane reflection optional, then assess ceiling contact, floor broad reflections, geometry continuity and true transparent exterior. Do not equate field data or native test pass with photorealism.

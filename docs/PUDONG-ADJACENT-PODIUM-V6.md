# Act 3–4 | Source-identified white podium immediately south of MAP vent tower

**Optional V6 candidate, no commercial/business identity inferred.** Mall V5 is fully matched actual-browser-verified but mostly obscured by two inherited generic old-height proxies. This addresses only one that has a defensible source match. The nearby named tunnel-management proxy 165166858 is **not modified**; its current separate elevation and physical identity are not recovered.

## Evidentiary basis for target 165166871

The actual [2026 Bund daylight CC0 photograph](https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg) shows a lower pale gray-white podium immediately south of the distinctive MAP vent sign tower, with a taller rectangular frame, two stacked recessed dark glass levels and low white flanks. The large blue Super Brand Mall wing is visibly behind it. The [separate night2 CC0 river photograph](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg) unmistakably shows the same white framed building adjacent to the vent tower, its warm-toned pale masonry and greenish lower glass. DvTor8303, CC0; source hashes verified from the existing reference pack. No reference photo or artistic work copied into the materials.

The specific [OSM way 165166871](https://www.openstreetmap.org/way/165166871) is directly south of the previously verified vent footprint, and the same conditional 2026 day pose projects its inherited 44m envelope over x951–1024/y523–580. This physically obscures the actual visible blue mall glass behind, whereas the source shows a lower podium. Its near footprint corner axes are almost exactly orthogonal and the projected upper-frame roof can fit inside this footprint: observed three corners x≈987.9/1000.5/1012.6,y≈554.7/555.6/556.1.

The source-fitted physical upper frame dimensions are 11.58 m × 8.60 m, with 1.30 m inset from the closest footprint edge; upper elevation 25.71 m and surrounding low wing roof 22.77 m. Conditional-source three-corner residual 0.18–0.60 px, not independent triangulation or surveyed structure. The lower roof width/height is inferred from visible flanks and map; the separate low mark x offsets are retained as uncertainty.

The separate night camera has a substantial global local-registration problem documented in V4. Fitting a local affine transform **only** on six nearby V4 vent sign corner projections (not the adjacent target) predicts the adjacent podium roof to within 4.93, 6.29 and 10.48 px of separate night-source marks. This is corroboration of relative local location/form, **not an independent geographic calibration**; the mapped footprint/day fit is retained and not drifted to fit the night image. Fit data and both raw/locally-adjusted residuals are in `reference/pudong-adjacent-podium-v6-fit.json`.

## Physical construction and exact scope

The exact native GLB has 12/12 triangles in `Dusk bays 165166871` wholly within the intended mapped polygon; base −1.367m, inherited top 43.075m. Its four shared roof triangles are wholly at that target height inside that footprint, no partial overlap. Exact prior stale/context/V3/V5 scopes already applied: the shared roof goes 17,105 → 17,101 triangles preserving unrelated attributes/index order. F02B shared-roof cleanup remains separate. Unit test verifies 165166858 explicitly unchanged and atomic rejection on scope mismatch.

The physical low base is a solid pale footprint volume with a shallow cut-out for the taller fitted frame instead of a generic checkerboard. Real side piers, lintel and low roof enclose recessed two-level reflective glazing, separate horizontal transoms, dark backing and source-supported lower side slit openings. Small warm evening/night illumination is authored, not copied from the photograph. Source fit, not a survey; unobserved rear elevation and exact lower windows inferred.

Node Meshopt boot after prior scopes passes, geometry 188 triangles/5 calls. Diagnostic adds `waterfrontpodium=1` after existing V3/V4/V5. API `const adjacentV6=addAdjacentPodiumV6(scene,native);` with `setMode(mode)`. No new textures/binaries.

```bash
python tools/recover_waterfront_conditional_poses.py --out review/recovered-poses
python tools/fit_adjacent_podium_v6.py --day-pose review/recovered-poses/geotagged-day-audit.json \
  --night-pose review/recovered-poses/source-pose-study-v3-report.json --out reference/pudong-adjacent-podium-v6-fit.json
node pudong-adjacent-podium-v6.test.mjs
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/compare_pudong_adjacent_v6.py --out review/pudong-adjacent-v6 --v5 review/pudong-superbrand-v5 \
  --day-pose review/recovered-poses/geotagged-day-audit.json --night-pose review/recovered-poses/source-pose-study-v3-report.json
```

## Actual V6 render acceptance and remaining material issue

Two final actual WebGL candidate views matched to frozen V5 framebuffer baselines (conditional day and independent translated southern night at 1.65 m), no browser/console errors, failed or external requests. The exact native target scope passes, not a generic context replacement. The tall checkerboard obstruction is lowered and replaced by the physically supported white frame, visibly opening the real curved/ribbon mall behind it. The translated night image now exposes recognizable warm signage, bands, and darker media-glass wing. The upper portion of the white low podium is visible; remaining unverified smaller dark blocks and the 165166858 mass still obscure much of the lower foreground.

**No full-scene quality selection yet.** The same conditional source's 1,918 manually marked visible mall/podium pixels have RGB MAE 0.1553 → 0.1971 (26.96% worse). The previous generic flat gray block happened to be closer in average color; the newly exposed V5 blue wings are too bright and striped. Actual source blue glass is darker and nearly continuous with subtle dark transoms. The corrected geometry is worth preserving, but V5 media materials need a targeted dark-glass / dark-transom correction before selecting the complete appearance. This is explicitly not an independent fit-source measure or an accuracy claim.

Actual changed-pixel ratio >8/255 is 3.256% in translated south night and 0.329% in conditional daylight (difference, not accuracy improvement). The source-fit comparison, actual frames, fit report, same-source region record, and browser report are archived as `Pudong-adjacent-podium-v6-proofs.zip`, 2,277,607 bytes, SHA-256 `cfe12c560ab1546fc041bb0c828250b06b0ffbf3104823ee00c84961de9ea076`; checksum-verified private Drive.

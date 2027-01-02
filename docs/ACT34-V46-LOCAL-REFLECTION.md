# Optional depth-aware local storefront reflection (V46 independent)
The primary street designers' [East Nanjing Road East Extension photographs](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension), particularly N11–N14, are qualitative references only. The existing source-grounded Peace/Palace facade model and shallow non-traversable interiors remain unchanged. Candidate lower straight storefronts reflect the *actual modeled opposite frontage* rather than relying solely on distant source sky. No copied source-photo radiance, new geometry, per-frame reflection camera, artificial billboard, or change to the original Fresnel/transmission.
## Native candidate
Two 512×792 RGBA PNGs carry 512×256 low-frequency linear-radiance/depth snapshots for day, dusk and night with 4-pixel repeated row borders. Native source orthographic rasterization uses opaque physical triangles, front-closest bounded depths, base/emissive material factors and authored broad mode-specific wash. RGB represents model-derived approximate linear radiance, not calibrated field photography or a true mirror image. Alpha quantizes front depth between −1.6 and +3.0 m (0 is invalid).
Actual fragment world position and reflected world ray intersect only the opposite finite mapped facade. One nearest-texel depth correction is applied. Reject invalid or discontinuous corrected hits (>0.35 m difference), do not interpolate nonexistent intermediate depths; use bilinear radiance only amid four valid near-coplanar samples (<0.18 m spread); fallback exact existing HDR when no supported hit. Lower 6.78m of both source straight facades only. Near atlas edge/near parallel ray fade retains existing HDR.
Two atlas files are individually pinned by exact size/SHA256 in reference/local-reflection-v46-pins.json; same-origin HTTP(S) fetch checks them before decoder. No new user data shared; atlas and compiled candidate remain private Drive. Failure retains original appearance.
## Reproducible CPU gates
Restore exact V46 dependencies/209 assets from private runtime via tools/restore_act34_v46_from_runtime.py (documented in RESUME.md), then install pinned packages. From root:
```sh
node tools/heritage-local-reflection-bake.mjs private-review/local-façade
python tools/heritage-local-reflection-pack.py private-review/local-façade local-reflection-v46-assets reference/local-reflection-v46-pins.json
node tools/heritage-local-reflection-native.mjs private-review/local-façade
python tools/heritage-local-reflection-adapter.py
node_modules/.bin/esbuild act34-roam-v46-local-reflection.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-local-reflection.js
```
Original V46 source adapter pinned at SHA256 834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7; candidate remains separate. Two PNGs total 130645 B wire, 3244032 B decoded RGBA8. Native projected source coverage 98.013% Peace/97.768% Palace and 97.784%/100% ground-level band. Native exact opaque source depth comparison 40/40 checks passed (max error 5.51e−8 m); 256,615 quantized pixels max depth error 9.053 mm. The independent re-run verifies 1,363,444 native geometry triangles untouched, two expected glass hooks, two distinct texture assignments, mode/toggle restore, and 56/232 sampled lower pane rays retained after depth guard. These are geometric samples, not actual screen coverage or visual proof.
## Actual browser gate pending
Use an explicitly granted single browser slot. `CHROME=/tmp/chromium python tools/verify_act34_v46_local_reflection.py --out private-review/v46-local-reflection-review --face peace --station nanjingMid --mode dusk --restore` compares exact 1.65 m native eye and gaze with same original settings, preserved route/support, optional off/on/off, identical triangle and draw-call counters, no browser/HTTP/external errors and PNG restore pixel equality. Repeat for Palace, Start or opposite/translated source poses and day/night. Inspect the actual paired images, notably if glass looks like flat tinted panels or overly blurred duplicate façades; do not select by numerical difference alone. This is a bounded low-frequency proxy, not captured local lighting, animated reflections, full recursive ray tracing, or a hardware performance claim. No production flags changed.

## Actual browser gate: passed native, REJECTED visual selection
One actual off/on/off pair and restoration from exact V46 at NanjingMid, source
Peace-target gaze bearing 236.638753°, pitch 1.635731°, 1.65 m native eye,
dusk, 640×410. This is a single fixed camera, not proof of all visible
glazing or translated/multi-mode views. The two exact atlas resources
(80,808 and 49,837 B) were requested once, hash-checked and decoded.
Both installed native glass hooks and all 3,672 connector + 1,641 terminal
and Nanjing route samples passed; zero browser, HTTP or external failures.
Three frames submitted **identical 3,546,944 triangles / 460 draw calls**.
Off→on changed 4,570 pixels above maximum-channel >8 threshold; mean RGB
absolute difference 0.269099/255, max 37/255. Off→on→off final screenshot
is exactly pixel-identical (zero per-channel difference).

**Visual inspection rejects this candidate for the default.** The localized
change is real (transom and lower glazing), but the coarse opposite
façade proxy produces jagged irregular reflected arch/stone silhouettes
that resemble flat tinted patches rather than convincing glossy
architectural glass. A low MAE is not evidence of lifelike rendering.
The geometrically consistent technique remains useful as a diagnostic only.
It needs a substantially stronger source radiance/lighting/material
foundation and independent larger translated day/dusk/night captures,
not stronger arbitrary reflection strength. Retain the original HDR
fallback and leave V46/V47 root and production unchanged. No hardware FPS
or complete photorealistic claim. Actual images/cropped comparison/
difference and report privately archived in Drive.

Correction: the 236.638753° actual diagnostic heading was preserved exactly
in all three frames, but the original CPU accepted-ray heading label used
atan2(-dx,-dz). The native V46 drawPose convention is (-sin az,+cos az), so
atan2(-dx,+dz) is the correct projected ray heading. The fixed actual pose,
restoration parity, localized glazing change and visual rejection remain
valid. Do not call the old image a verified Peace-pane target. The CPU
report source is corrected for any future ray-based camera selection.

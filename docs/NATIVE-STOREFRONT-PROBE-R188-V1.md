# Native textured storefront reflection capture (r188, offline prep only)
The earlier low-frequency base-color proxy passed actual reversibility but failed
perceptual glass quality. Instead derive a local HDR radiance cube by rendering
the exact source-model mesh, its full native material maps, light state, and
existing sky (no photograph reprojection). Existing `createPeaceHotelV42.refreshProbe`
renders an on-demand 128px cube, hides recursive Peace glass, and creates PMREM;
that path is insufficient as a global uncorrected scene probe. Use a separate
offline 256/512px capture with source-bounded probe placement and distance
validation, never live CubeCamera in the walkthrough.
## Native anchor results
The prior 56 conservative depth-approximate sample rays were independently
rechecked against the FIRST actual opaque native hit along each ray. Only 27
matched the expected opposite surface within .45m, exposing why an orthographic
radiance proxy was unreliable. A second exact ray from each proposed outside
glass anchor to that measured hit requires same mesh and target point within
.10m, source bounded ±20m. Peace: 15 actual opposite hits, 13 unique supported
by two anchors; Palace: 12 actual opposite hits, 9 matched by one anchor.
Exact positions, 3.1m height, .75m outward and spans are committed in
reference/native-storefront-probe-plan-v1.json. These are native sample
geometric checks only, not full screen/per-pixel coverage. The complete rejected
and accepted CPU plan is privately archived.
## Capture and orientation
Three 0.188 changed PMREM to actual prefiltered cubemap mip chains, not the
older CubeUV atlas. `native-storefront-probe-r188.js` captures the actual frozen
linear RGBA16F render target, masks known dynamic objects and planar
reflectors explicitly and restores render target, tone mapping, visibility,
clear and XR state. Existing source glass uses original HDR only; no local
recursion is active in the capture entry. RGBE8 storage is a bounded high-dynamic
range transport encoding (6.29MB raw per 512 probe, 1.57MB per 256); preserve
the actual half-float readback as private source master when available. Must
compress/stage near active pocket rather than preload every probe/mood.
All six raw faces retain GL bottom-up and native right-handed convention.
External CubeTexture input r188 negates x on PMREM import, so the exact inverse
preparation swaps ±X and mirrors U on all six faces without flipping rows.
CPU synthetic direction test verifies this involution; actual GPU orientation
comparison against original render-target PMREM remains mandatory.
## Parallax and fail-closed visibility
For each eligible source lower plane, intersect true world Fresnel reflection
ray with opposite mapped depth. Require finite corrected hit and source span.
Compute direction from probe anchor to that corrected physical point. A
radial-depth cube captured from the SAME anchor must independently confirm
first hit within .35m. Else use existing HDR. Sample r188 local PMREM using
native cube world direction and roughness mip mapping; do not apply arbitrary
environment rotation to the source probe and preserve original Fresnel and
absorption. tools/storefront-probe-parallax-v1.js contains CPU and GLSL
lookup draft. Nothing installs it automatically; no radial-depth cube has
been captured yet, so all actual runtime activation remains forbidden.
Capture depth in a separate aligned native pass and verify alpha-tested
occluders against actual source geometry before any production integration.
## Reproduction and actual gate
```sh
node --test tools/native-storefront-probe-r188.test.mjs
node tools/plan-native-storefront-probes.mjs private-review/local-façade
python tools/native-storefront-probe-adapter.py
node_modules/.bin/esbuild act34-roam-v46-native-probe-capture.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-native-probe-capture.js
# Only with independently granted exclusive browser slot:
CHROME=/tmp/chromium python tools/capture_native_storefront_probe.py --out private-review/native-probe-palace-x40-dusk --kind palace --index 0 --mode dusk --size 512 --raw
```
CPU codec/direction/parallax tests pass; no actual native capture, color
readback, GPU PMREM parity, radial-depth validation or visual quality proof.
The candidate must not affect V46/V47/V48 or deploy any local reflection.
First actual capture one 512 dusk probe, compare readback/PMREM against live
native cube, then verify matched 1.65m translated views before adding other
probes. High-quality source architecture/lights remain the limiting factor.

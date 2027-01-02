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

## Depth witness revision: exact native color and depth in a single cube render
The earlier concept of rerendering six scene depth passes is superseded. Three
r188 source explicitly supports CubeDepthTexture attachment to each framebuffer
of WebGLCubeRenderTarget. The *same* six native color renders now also produce
the device depth. Six tiny screen quads reconstruct radial distance from the
actual device depth using standard finite-perspective near=.08/far=650 and
each native cubemap face's exact world-axis ray. The 24-bit millimetre output
stores validity in alpha, rejects depth=clear and distance >160m. This avoids
six additional whole-city passes and avoids modifying alpha-test/transparency
materials for depth. It sees the actual first depth-writing surface; it is not
a physical model of true transparent layers. Extra full-scene occluders can
only cause conservative fallback. All 150 exact r188 CubeCamera pixel-ray
directions agree to <1e-14 vector error and 324 analytic projected depth tests
round-trip within .51mm (including quantization; not measured GPU accuracy).
The capture command now pins **Palace x40 dusk only**, native position
(137.6742995086328,3.1,-341.16086176947147), source x interval [20,60]m. This
one candidate supports 9/12 verified native opposite rays before angular
quantization; no other probe is needed until actual visible quality is convincing.
All unqualified source spans and directions must preserve original HDR.
Native depth and raw local cubemap use direct world samplerCube orientation;
the external radiance upload correction is only required by PMREM import.
No material installation, no GPU color/depth readback, no apparent-realism
claim yet. The preview's planar water/ground reflectors are deliberately
excluded to avoid recursive draws; some native wet materials may still use the
prior baked planar color, so ground roughness is not a validated probe signal.
The exact native Palace anchor ray preflight after pixel quantization retains
8/9 rays at 256px and 9/9 at 512px within .35m of the source-gated hit.
The corresponding native face-index/pixel/distance witnesses are committed in
reference/native-storefront-probe-palace-witness-v1.json. The actual capture
harness checks these independently against the real GPU depth readback,
retains failed witnesses as diagnostic evidence, and produces a contact sheet
from the actual linear HDR and radial-depth face bytes. It never silently
promotes missed witnesses or the material itself.
A single additional 25×6 GPU quad (150 samples, pixel-centred across all
six faces) now tests raw native cube versus separately RGBE-decoded external
cube orientation. Qualification requires every dominant-channel relative
difference at most 1.2% (a .02 floor avoids meaningless near-black relative
errors), no source target sampler changes, and valid readback. This is
actual raw upload parity, not PMREM or visible material fidelity.
Extraction/orientation failures are retained explicitly and never erase
otherwise readable original native color bytes, allowing diagnosis without
a second costly full-city capture. PMREM parity and matched physical-glass
A/B remain future gates.
Before using an expensive actual source scene, compile and run the strictly
synthetic technical microcheck (with a granted browser slot):
```sh
node_modules/.bin/esbuild tools/native-probe-microcheck.js --bundle --minify --format=esm --outfile=staged-dist/native-probe-microcheck.js
CHROME=/tmp/chromium python tools/verify_native_probe_microcheck.py --out private-review/native-probe-microcheck
```
Six unequal-distance radiance walls and three asymmetric interior patches
test native color/depth attachment, GPU raw cube upload and 150 independently
raycast synthetic depth samples (≤2cm error). This is only a hardware/software
engineering test and says nothing about Shanghai visual fidelity. The microcheck
has not yet been executed.

### Actual synthetic GPU check (Jan 2)
The independently granted, synthetic-only WebGL2 preflight passed. Six 256px
linear HDR color/depth faces yielded 393216 valid depth pixels. 150 exact
native synthetic raycasts matched GPU radial depth to at most 6.161 mm.
150/150 separately uploaded RGBE color direction checks passed, with maximum
dominant-channel relative error 0.3113%. Zero page/console errors. Browser
closed on completion. Actual Shanghai capture, PMREM prefiltering parity and
visible storefront realism remain unverified. This result is solely an
engineering feasibility check; no root production changes were made.

### Actual complete-source 512px capture attempt
The exact V46 Palace x40 dusk 512px native browser boot passed: source assets
and review entry loaded, with no page/HTTP/external errors observed at
readiness. The subsequent combined mode preparation + cube render + readback
did not return within the hard 265-second process budget. Browser terminated
and exclusive slot released. No color/depth bytes were returned and no
actual visual result exists. Future capture should split explicit per-face
stages and archive each completed face instantly; timeouts must retain
partial evidence. Keep unrendered directions invalid, not silently filled
as if captured. Material remains disabled pending actual full source proof.
Draft source API `captureNativeProbeFace` now renders exactly one pinned
r188 CubeCamera face into a native HDR/depth cube target and extracts only its
same-pass radial depth. It returns isolated native color and depth bytes;
a subsequent harness must persist each face immediately, separately verify
native source witness and avoid loading absent faces into PMREM. No browser
verification of this one-face API yet. Start with +Z (8/9 Palace native
512px witness rays) and +X (1/9) after separately timing exact mode setup.

### Incremental source face harness
The separate adapter and Python runner persist boot, resource readiness, exact
root mode selection, and each individual source face as separate stages. A hard
kill leaves the last completed stage plus the running stage. The first run is
strictly Palace x40 dusk +Z (8/9 qualifying source witness rays), then +X (1/9)
in a separate invocation, 512px each. Both color and original HalfFloat bytes
are persisted atomically before depth/visual audit. The face uses exact native
r188 view orientation and existing source-native frustum/static range culling,
not unvalidated deletion of visible geometry; no new material or scope filtering
except the previously audited dynamic actor/recursive planar reflector exclusions.

```sh
python tools/native-storefront-probe-face-adapter.py
node_modules/.bin/esbuild act34-roam-v46-native-probe-face.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-native-probe-face.js
# only in an explicitly scheduled exclusive browser slot
CHROME=/tmp/chromium python -u tools/capture_native_storefront_probe_face.py --out private-review/native-probe-palace-x40-z --face 4
# +X only after +Z review and another explicit slot if needed
```
Both Python files compile and the generated JS passes Node syntax check. No local
bundle or actual browser proof is claimed for this revision; local environment
was read-only while preparing it. Missing faces cannot be used in a full cube.

### Actual eager source +Z face (512px)
The eager exact original texture pipeline (immutable source verification, no lazy wire demand) and state-only mode setup preserve the native source scene. The unmodified mode/camera setters execute at the exact Nanjing Mid point, with only the redundant viewer compositor raster temporarily suppressed and restored. The real CubeCamera face still renders the native static scene with its source lighting/materials.

Actual WebGL: boot 46.616 s, resource preparation 2.753 s, state-only mode 0.0157 s, independent +Z capture 111.768 s. Original RGBA16F (2,097,152 B), encoded RGBE (1,048,576 B) and same-color-pass depth (1,048,576 B) persisted. All 262,144 color pixels positive; max linear radiance 1.0654296875. Eight independent 512px source depth witnesses all passed, maximum absolute depth error 2.031 mm (not 35 cm tolerance). No console/page errors, failed or external requests. Native face visually shows the original static surrounding architecture and soft light in correct local radiance, not a photorealistic storefront. Debug cube-face storage orientation is intentionally not an upright photograph; human-readable display rotation is separate and raw bytes are unchanged. The +X face and four other faces remain absent at this checkpoint, so no complete cubemap, PMREM, parallax or selected material is claimed. The source is exact V46 and still needs eventual recapture against the accepted final lighting and asset revisions.

### Actual +X and bounded two-face lookup
The second independent native +X face succeeded (boot 58.871 s, resources 1.923 s, state-only mode 0.041 s, face capture 108.113 s). All 262,144 pixels had positive radiance, max 6.45703125; the ninth independent source depth witness matched within 0.649 mm. No console/page errors, failed or external requests. Together +Z and +X validate all nine predeclared 512px source depth witnesses (maximum 2.031 mm). Four faces remain absent; never reconstruct, fill, or submit the incomplete cube to PMREM.

The new CPU utility native-storefront-partial-faces-v1.js relies on exact native world direction projection and pin-verified RGBE/depth data. Only +X/+Z are accepted, unknown or tied directions and invalid/mismatched depth fail closed, and bilinear radiance is limited to four valid coplanar samples with no edge borrowing. Both CPU tests passed against actual captured bytes and all nine raw pixel-centre witness coordinates. This is a bounded sampler for a possible local glass test, not a selected shader or full cubemap. Next actual rendering should use the existing global HDR when unsupported, retain glass Fresnel/absorption, and compare translated native glass views. Recapture against the accepted final source lighting/geometry; V46 still has synthetic dark facade.

### Optional native two-face Palace glass shader draft
Using the two actual source RGBE/depth faces, the new separate entry loads exact pinned same-origin byte maps as nearest linear data textures and uses the existing native opposite-façade atlas only for target depth (no prior proxy radiance). It accepts only dusk, Palace source x20–60 m and a corrected target hit whose captured first-hit depth agrees within 35 cm. World-direction +X/+Z are the only accepted directions; missing-face edges and invalid target depth fall back to the original source HDR. A bounded five-tap low-roughness local approximation samples only depth-consistent neighbors on the same captured face. This is not a complete PMREM or full GGX prefilter. The original source Palace Fresnel/absorption remains in the shader. Other material and geometry identities are untouched. One native actual-source shader-injection test and two captured-data lookup tests passed; the shader has not yet been compiled by a real WebGL renderer or visually selected.

Restore the exact +Z/+X private face proof archives and copy only their face-*.rgbe and face-*-depth.rgba8 bytes (verified against reference/native-storefront-partial-faces-v1-pins.json) to partial-storefront-v1-assets. Do not copy debug display images to runtime. Then use:

```sh
node --test tools/native-storefront-partial-faces-v1.test.mjs tools/heritage-partial-storefront-reflection-v1.test.mjs
node_modules/.bin/esbuild act34-roam-v46-partial-reflection.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-partial-reflection.js
python tools/verify_act34_v46_partial_reflection.py --out private-review/v46-partial-reflection-palace --station nanjingMid --source-x 40 --mode dusk --restore --size 640 410
```
The camera target is computed from the actual source EN segment and source x40, not prior guessed compass bearings. A zero-effect or artifact result is preserved and rejected; next capture and integration must update to final source geometry/lighting if selected.

### Actual bounded Palace glass proof
Actual full native V46 off/on/off 640×410 images from mapped NanjingMid, eye-height 1.65 m, actual Palace x40 target-derived heading 201.693619°, pitch 4.784853°. All 3,672 connector + 1,641 terminal + 162 Nanjing checks passed; 6,034,164 submitted triangles /737 draws unchanged. Zero errors, failed/external requests; restored image pixel-identical. Active MAE .14434/255; 2,214 pixels differ >8 channels, max163. The observed change is bounded to localized store glazing, giving actual source-reflected dark/blue forms compared to pristine global HDR. It is not a decisive visual improvement: the source V46 opposite building remains dark and synthetic, the store windows lack the P2 interior depth, and the wider stone/trim and pavement remain game-like. No selected material or photorealism claim; recapture the accepted current source scene before any meaningful promotion.

The independently projected source ray support audit accepted Mid9/10, Start2/3, MidNorth8/10 and MidSouth6/9 in-span Palace candidate rays using actual two-face depth. This is diagnostic native ray support, not final pixel coverage. Four faces are still absent. The actual matched render is proof of bounded real source reflection and reversible fallback, not PMREM or full cubemap.

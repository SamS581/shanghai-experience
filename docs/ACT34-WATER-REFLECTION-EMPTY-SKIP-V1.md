# V70 optional whole Water reflection skip — no normal-route benefit

**Status: independent source-native CPU candidate, not selected.** Root base `7f12adb216da36779d5dc38ad424bc408767a627`, Three r188, V70 imports `pudong-preview-v49-smaa.js`. No changes to root runtime, water geometry, native source callbacks, wet-ground reflector, clipping projection, lighting, colors, material, scene visibility, or main render. Unlike V55 sampled-reflection footprint/range trimming, this candidate does not crop, omit or alter individual reflected meshes or texture samples. It skips only the whole original Water nested scene render when every actual receiver triangle is **proved outside** the main camera clip space and the owned target/nested side-effect scope is known.

## Why this is not a west-street optimization

The actual Water constructor makes a 6500 m × 6500 m flat plane at world (-600, -3.63, -500), rotation -π/2 about X. V6 `cutWestLandFromWater()` removes the exact local land polygon only (89 mapped hole samples from southing -246 to 270, 93 result triangles, 93 vertices). The remaining distant water is mathematically within ordinary horizontal/downward camera frusta even when buildings occlude it. We do not guess real occlusion, infer visibility from compass direction/distance or replace the receiver with a smaller geometric approximation. At 51° actual root vertical FOV, sufficiently steep upward views have no receiver; downward ground inspection can also fall entirely in the mapped hole. Ordinary walkthrough/guided camera does not benefit.

Actual native source fixture reconstructs that Water and `cutWestLandFromWater` path, actual V6 `createHeritageGround`, V40 Nanjing geometry/sourced floor-ray heights and source F05 vessel-local diagnostic camera formulas. The optional Sichuan inland diagnostic ground is rebuilt using the unchanged inland source floor generator with original track geometry; its building geometry is unnecessary for receiver-frustum proof. Source coordinates/readbacks are not a survey claim. The exact receiver position/index SHA-256 is `f328bb459c202e6e8fb44692710c4d5b312523934f60882832ed07e537b595ed` (mapped cut); original uncut receiver `67b6e8d877cd5404cba85122fbb08c3035afb2a6e5f4d352ad5b5748a784ddf6`. Source constructor snippet hash `c9dee49b38cd552337c3a8b8f493823552b7731fc83d1729564b727cd95160b7`. Actual V49 source and shader chunk hashes, known fragment variants and static geometry pins are in `reference/water-skip-pins-v1.json`. Private road controls byte hash is in the verification report; source controls/photos not committed.

## Conservative homogeneous emptiness proof

Actual source Water vertex shader uses separate `modelViewMatrix * vec4(position,1)` and `projectionMatrix * mvPosition`; Three r188 vertex shader/chunk graph pinned, no position warp. For each source Float32 position, calculate double arithmetic center using the **actual uniforms rounded to Float32**; propagate a deliberately conservative 16 × 2^-23 relative bound per matrix dot plus absolute floor and input error through both multiplications. Require runtime WebGL vertex highp ≥23 bits, known WebGL clip convention/no reversed/logarithmic depth, no unsupported shader/geometry/morph/index/group/draw-range variants. For each triangle and each plane L = w ± x/y/z, add the max over its three vertex coordinate-error bounds to L, plus a separate 10^-5 + 10^-4 max-absolute-clip slack. These are homogeneous clip coordinate margins, not guessed world distances.

Let exact-ish source vertices be c_i and actual float32 shader outputs c_i + e_i within those intervals. Any point of the actual triangle is a convex barycentric combination. Because each clip plane is linear, if a barycentric point of the actual triangle satisfies L ≥ 0, the corresponding CPU point necessarily satisfies L_cpu + max_i(error_w + error_component) ≥ 0. Thus clipping the CPU triangle against all six outward-expanded halfspaces produces a **superset** of possible actual receiver intersections. Empty superset proves receiver cannot contribute any fragment through the source position path. This avoids perspective divides and the unstable behind-eye / near-plane assumptions of bounding boxes or vertex-inside checks. Homogeneous Sutherland–Hodgman handles triangles crossing w=0 and the near plane, large triangles with no vertex inside, and intersections occurring between edges. A single expanded separating plane can reject; otherwise clip all six. Any surviving polygon, edge, point, nonfinite value, uncertain intersection or unsupported precision retains native. This proof assumes the source-pinned shader and stated highp arithmetic model, not an arbitrary unreviewed graphics implementation; actual runtime pixel A/B is still required before selection.

The runtime verifies exact initial receiver bytes (mapped or native uncut), source vertex and recursively expanded chunk graph, known fragment variant, native shader hooks, then checks source geometry object/attribute identities, content bytes and update versions at candidate time. A same-count CPU mutation or unuploaded geometry version/content mismatch fails closed to avoid an inaccurate CPU-vs-GPU receiver assumption.

## Preserve original callback and source scene scope

An ordinary receiver-intersection result calls the original Water callback directly; no renderer wrapper installed for that draw. For a qualified empty receiver, only temporarily intercept the synchronous `renderer.render(scene, mirrorCamera)` invoked by the original callback. The native Water callback itself still runs, computes eye/textureMatrix/mirror camera, sets and restores target, depth mask, viewport, shadow/XR and receiver visibility exactly as before. Root mutual Water/wet-reflector recursion wrapper remains original. Recheck source geometry/camera emptiness at the nested call. Suppress only the one nested render if:

- current renderer/scene/main camera, actual geometry/material and original callback ownership remain pinned; native mirror camera and owned target (same exclusive `mirrorSampler` texture, target not prior target, no depth texture/custom multisample/scissor/mips) match;
- no scene material, uniforms, userData, background/environment or hidden-node texture-source alias uses the target elsewhere; override material absent. Caller must explicitly attest reviewed source scope for external composer/readback and closure-only accesses that object inspection cannot prove;
- scene and other visible nested hooks default; unexpected object or material callback retains original; only the source-pinned `infinite world-direction sky background` may have the reviewed unconditional draw callback replayed. That actual callback is invoked with native mirror camera/geometry/material and modelView/normal matrix update to preserve sky uniform/counter side effects. Other nested renderer internals are intentionally not run; source scope must not rely on arbitrary nested render side effects/frame counters.

Root V70 source review: Water uses `mirrorSampler` only in its own reflection shader (current preview and F09/F10 fragment modifiers); ordinary root callback hides wet reflector during Water pass. The known infinite-sky vertex formula/clip triangle and `sky-infinite-projection.js` source are pinned. Its per-camera basis/projection + diagnostic counter are re-created by replaying the **original** source callback, not substituting guessed uniforms. Unknown shader hooks/chunks, custom scene hooks, target alias, texture ownership mismatch, source changes or unavailable highp/secure SHA fail closed. Native target may remain cleared/stale on a skipped frame, but cannot be sampled in the source-attested invisible receiver scope; next visible Water callback restores ordinary nested render before its draw. Wrapper restored in `finally`, including native render exceptions. No reflection texture disposal, camera change, visible geometry toggle or main scene draw suppression by this module.

### Optional diagnostic integration only

```js
import {installWaterReflectionEmptySkip} from './water-reflection-skip-v1.js';
// AFTER final Water shader/wake modifiers and existing mutual recursion guard.
// Only opt in after reviewing exact scene/external target consumers and side effects.
const waterSkip = await installWaterReflectionEmptySkip(R.renderer,scene,R.camera,R.water,{
  enabled:false,
  reviewedExclusiveReflectionTarget:true,     // source-audited exact root only
  reviewedNestedRenderSideEffects:true,      // source-audited exact root only
  knownInfiniteSky:scene.getObjectByName('infinite world-direction sky background')
});
// Explicit A/B review, NOT a default selection.
waterSkip.setEnabled(true); console.log(waterSkip.audit());
waterSkip.setEnabled(false); // native behavior
waterSkip.dispose();         // restore original callback identity if still owned
```

Do not combine with V55 reflection-footprint wrapper. Root source's exact current optional review remains unmodified on this branch. If root later performs GPU proof, use matched +35° sky view and steep downward −45° inland view, then rotate to ordinary visible-water view and confirm actual native target redraw / byte-identical settled framebuffer, shader correctness and callback states. Include known external consumers/actual program audit. A normal-west A/B is not a sensible performance validation for this candidate: it will intentionally retain the water render. No forced camera steering, visual omission or lower-quality water allowed. Actual render timings / GPU FPS / memory / byte-identical pixels have not been measured. A skip count represents avoided nested render invocation only.

## Actual CPU verification and limits

- **9/9 native CPU tests passed.** Independent 12,000 triangle tests with actual rounded GPU-style Float32 matrix math and separate 2D barycentric linear-feasibility oracle: 2,523 proved empty, 9,469 actual-oracle intersections, 7,569 additional adversarial vertex interval perturbations; zero false empty, zero interval violations. Near/behind-eye/w=0 crossings, no input vertex inside large triangles, tangency, malformed draw ranges/indices, camera coordinate-system changes retained where uncertain. Source geometry/content and shader/chunk/precision gates fail closed.
- Actual original Water callback (native source, uncut original geometry, mocked native renderer state + real Three camera) and source infinite-sky callback: compared baseline nested render against empty proof skip. Eye vector, texture matrix, viewport/target/depth clear events, XR/shadow/receiver/mirror flags, sky basis/projection/counter and sky modelView/normal matrices exactly equal. Visible Water and re-entered Water views render normally. Hidden target alias/clone, mismatched owned target, changed source receiver bytes/version, unknown nested hook, changed sky callback, modified shader/chunk, lower precision or missing attestation retain native. Native exception restores original renderer wrapper. Mock fixture does not establish hardware renderer pixel parity.
- Actual mapped receiver: 93 triangles. **0/60 named land + 0/60 modern ferry pose/profile checks** qualify (15 named land and 15 modern ferry poses across 3 actual 51° aspect variants and a narrower 42° diagnostic). Includes actual source inland Sichuan diagnostic ground ray. Dense source route coordinates: 162 Nanjing, 183 crossing, 321 quay samples (666 total); 1,332 normal 4° eye checks (two headings) all retained, 1,332 +30° sky checks all qualify, zero unknown. No terminal/interior coverage claim.
- At actual 51° FOV, 38 approximately 10 m spaced legal path positions ×8 compass headings ×15 elevation samples = 4,560 angular diagnostics, 2,030 qualify, zero uncertain; all selected sky elevations ≥25.5° qualify and tested +25.25° and below retained except steep downward −45° (Nanjing 80/80, crossing 75/88, quay 51/136, 206 total). All 2,030 qualifying poses still pass original native Three receiver bounding-sphere check, so they are genuine candidate skip opportunities rather than already culled by the sphere. The angular grid is a diagnostic envelope, **not** a user-look distribution or estimated saved frame fraction.

**Recommendation:** retain as optional source-safe free-look optimization experiment, do not allocate normal-street browser testing or claim a primary west-street performance gain. Primary ordinary reflection cost remains unresolved; continue work there using other legitimate exact reductions. Keep current root/default unchanged until meaningful actual eligible-view A/B proves pixel/state/performance suitability.

## Reproduction

Run in repo root with exact private V6 source road/street control prerequisite restored. Bundling resolves older JSON imports in the project; no browser/GPU needed:

```sh
node_modules/.bin/esbuild tools/pin-water-skip-v1.mjs --bundle --platform=node --format=esm --outfile=tools/pin-water-skip.bundle.mjs
node tools/pin-water-skip.bundle.mjs
node_modules/.bin/esbuild tools/audit-water-skip-native-poses.mjs --bundle --platform=node --format=esm --outfile=tools/audit-water-skip-native-poses.bundle.mjs
node tools/audit-water-skip-native-poses.bundle.mjs
node_modules/.bin/esbuild water-reflection-skip-v1.native-test.mjs --bundle --platform=node --format=esm --outfile=water-reflection-skip-v1.native-test.bundle.mjs
node --test water-reflection-skip-v1.native-test.bundle.mjs
```

Audit writes `proof/native-water-clip-audit.json`; create the proof directory first. Private checksum manifest contains report/log/chart; no raw road controls, photos, generated heavy bundles, credentials or Drive IDs committed.

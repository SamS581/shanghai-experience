# Optional source-depth range review (V75 Palace walking view)

Base: V75 source checkpoint `44017c4f45958f34a2cd365059acafe47dc5ef96`.
The actual V75 full native dusk frame (480×308, NanjingMid, heading 195°,
pitch 4°, FOV 51°, eye height 1.65 m) submitted 7,189,602 triangles/1,051 calls.
That is an actual browser submission count including both reflections, **not**
a hardware frame-rate or full 3D quality benchmark. Its existing ordered
range wrapper registered 2,366,538 candidate triangle submissions, retaining
1,599,640. The gap cannot be solved by skipping Water on this natural look.

## Most useful observed source burden
Reconstructed a source subset using actual HN1/V42/PC1 and selected V75
Palace retail/transom geometry, measured terrain, actual V16/V15b vegetation,
traffic, material-batched southern F03C context, native bank wash and
Customs mode. The true Three Water and Reflector `onBeforeRender` callbacks
produce the two actual mirror camera matrices (mocked renderer capture only).
The selected main camera world position is
[130.61234430444492, 1.5380000039935093, -324.55379429515926]; the Water
mirror's Y is -8.798000003993586 and wet mirror's Y is -1.7559999960063424.
The source is not an inferred camera or generic synthetic street.

Native unbatched F03C southern context alone submits 722,568 triangles in
each of these three passes. It is not outside the south-facing frustum but
much of it is fully hidden by near foreground architecture in the main view.
Broad frustum trimming without depth reasoning leaves most of it. Exact
already-written depth certification is much more useful than forced
distant-building removal. This is a conservative renderer-only optimization,
not a new art asset, lower-quality texture, or blanket visibility distance.

## Algorithm and invariants
- Work only on actual, immutable, ordinary opaque static MeshStandard/
  Physical source meshes and default shader hooks. Source vertex/index
  references and version checks, material identity, fixed topology, no groups/
  morph/skin/instancing/displacement/transparent/custom shader hooks.
- Pin recursive Three r188 native standard shader graph by SHA-256. Require
  trusted default depth pass (caller review), highp WebGL vertex precision,
  native non-reversed/no-log depth, no global/local clipping/scissor/override
  material, at least 16-bit depth, fixed target/viewport/face/mip and original
  camera identity. Actual qualifying occluder GL depth-test/write mask,
  function, range, stencil/cull/coverage/offset state are checked after
  submission. Unknown state fails closed. Source arrays must obey Three's
  standard immutable-until-versioned attribute contract.
- Precompute local AABBs of **consecutive original triangles**, no triangle
  reorder, repacking, cloning, decimation, or changed source attribute.
  Bounds are padded. Per actual render camera, conservative homogeneous clip
  half-spaces reject only wholly outside source blocks using rounded float32
  model-view and projection uniform matrices and propagated interval errors.
- On the main camera only, construct a depth certificate **after and only
  from actually submitted original native opaque source triangles**.
  Do not assume a future draw exists, or raycast an approximate wall.
  Expand screen tiles by subpixel/viewport guard. Certify full tile coverage
  by one triangle with interval edge determinants; reject ambiguous orientation,
  near/far straddles, nonstandard depth. Store a conservative upper NDC depth
  plus 0.00015 margin. A candidate block can be hidden only if the projection
  of its enclosing AABB is covered in every overlapping tile, with depth
  lower bound minus 0.00015 strictly behind the certificate. No partial tile
  coverage, no uncertainty or equal-depth rejection. No reuse across frames.
- All already-written depth certificates are discarded on unqualified state/
  nonmonotone depth writes; depth clear resets the current main attachment's
  certificate. Nested receiver renders have independent stack entries and
  preserve the original main attachment certificate only under the caller's
  verified distinct depth-target contract. **Both mirrors always render**
  normally; their actual independent oblique clip cameras can get clip-only
  trim, never main-depth inference or cross-pass depth reuse.
- Integrate **inside** existing range culling and observe its actual active
  triangle drawRange. Retain one contiguous original range surrounding all
  unproven blocks, including every hole in the middle; no multi-draw or
  extra index upload. Empty ranges skip the existing triangle call only.
  Original source geometry/index/attributes/material/route/visibility remain
  untouched; temporary drawRange restored with `finally`, including errors.
  Direct and mirrored source raycasts outside a draw see original geometry.
  No added geometry-buffer bytes; CPU source bounds/grid only.

## CPU source qualification (not GPU measurement)
The independent 8-test native suite passed: 40,000 independently float32-
rounded clip-point checks including randomized oblique projections, 1,805
whole-box clip classifications with no sampled intersecting points, 177,420
independent tile point containment/depth checks, exact source index/range
restoration, actual-written vs future occlusion, nested target clear, native
state/mutation/shader fail-closed paths.

Recommended 80×52 certificate grid, 256 m² minimum source triangle area,
2,048-triangle consecutive blocks. The actual reconstructed subset's
source draw submissions, **after the existing root contiguous range trim**:

| View | Existing triangles / calls | Candidate triangles / calls |
|---|---:|---:|
| Direct | 2,163,336 / 228 | 1,351,832 / 191 |
| Water mirror | 2,118,448 / 219 | 1,975,304 / 208 |
| Wet mirror | 2,161,288 / 227 | 2,030,840 / 224 |
| Total | 6,443,072 / 674 | 5,357,976 / 623 |

Thus **1,085,096 fewer submitted original triangles and 51 fewer draw
calls in this native mock subset**, 16.84% less geometry. Only two large native meshes qualify in the selected fixture: the source
shadow backing (730 total triangles; 110 above the threshold) and roof
(472 total; 56 eligible). The direct F03C
portion alone falls 722,568 → 103,920 triangles. Direct heritage falls
1,205,262 → 1,106,670, vegetation 161,012 → 66,748. Both mirrors keep
their true cameras and native receivers. Under the candidate, direct
certificate proves 715,384 candidate triangles occluded, but contiguous
range retention deliberately leaves intervening uncertain blocks. All
257 native source meshes, 235,639,300 attribute/index bytes and draw-range
digest remained exactly identical before/after; original restore mock
submission counts are byte-exact. Grid and source bounds allocate no
additional geometry buffer. CPU mock bookkeeping varied roughly 16–58 ms
for three passes on the shared cloud; not a measured browser cost/FPS.
Finer blocks gave ~1.24M reduction but higher CPU overhead. Prefer the
coarser reviewed preset pending actual hardware results.

The fixture uses the exact native component constructors and camera
matrices, substitutes textures only to avoid browser loads in CPU geometry
proof, and simulates ordinary material-first opaque draw ordering. It
does not reconstruct all V75 runtime objects, selected texture/lighting
attachments, actual full renderer passes or hardware contextBatch behavior.
If WEBGL_multi_draw is available and the actual F03C source is BatchedMesh,
this candidate intentionally leaves those batches alone. The 1.085M is
**not** subtracted from the entire V75 actual count or claimed actual GPU
savings. The 1M triangles/250 calls release budget still fails. No browser
or Blender ran for this scoped candidate.

## Review integration (off by default)
After selected source geometry is prepared, with immutable native attributes,
install before root `installStaticRangeCull` (which becomes the outer wrapper):

```js
const sourceDepth = await installSourceDepthRange(R.renderer, scene, R.camera, {
  occluderRoots: [wgroup],
  targetRoots: [wgroup, southContext?.buildings, southContext?.street, planting?.group],
  enabled: false,
  reviewedNativeDefaultDepthPass: true
});
```

This opt-in attestation means root has reviewed the exact r188 normal-depth
pipeline, nested reflection targets are distinct depth attachments and no
untracked hook issues raw GL depth clears/state/attribute mutations. Do
not combine with unreviewed alternate reflection wrappers, depth hacks,
XR, custom visibility/shader passes or nonstandard composer callbacks.
Install after constant V75 display and transom selection if testing that
view; source geometry swaps subsequently fail closed (reprepare if needed).
Call `sourceDepth.setEnabled(true)`, `audit()`, and toggle off for actual same-page
OFF/ON/OFF pixel comparisons; keep same source scene/moods/time and camera.
Dispose outer range wrapper first, then this one. No production/default
promotion absent full actual primary and both reflected pixel parity,
translated/other headings, altered moods, and native laptop FPS/CPU budget.

```sh
node --test source-depth-range-v1.test.mjs
node tools/audit-source-depth-range-native-v1.mjs private-review/source-depth-range-v1.json
```

The private quantitative proof and source archive can be restored using
the Drive checkpoint manifest. No private IDs or reference-photo pixels
in this commit. No main repository changes.

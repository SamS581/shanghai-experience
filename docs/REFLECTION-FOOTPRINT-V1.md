# Reflection sampled-footprint culling native V1 (optional)

Exact V44 root parent fed7755d334b77afb53e656cd736a1f9e3b3563c,
tree bcdda2171b6cda5f5901560161b6382312ee8ba6, entry blob
9acc49f591d7dd3aca9928480bcf01b754ddd336, HTML
e5bd1abd2dc1016fe506c0afff9af04a0a93f04e. Separate candidate entry;
no selected V44/main file modified.

Actual V42 submission profile measured two 2,265,344-triangle /
294-call reflection passes. Together 4,530,688 triangles/588 calls
(66.9% of 6,775,585/893 actual aggregate). V44 exact source ordered
range and planting chunks already reduce cost; no double-counted
savings assumed for this candidate.

## Derivation
Actual Water V4+F09+F10 and wet V35 shader bytes are reconstructed from
exact source in native Three, pins in reflection-shader-pins-v1.json.
The independent module verifies actual shader text hash at installation
and exact same strings / native material hook prior to each invocation.
Any unknown shader/transform/texture target filter/mip/phase/consumer
fails closed to original. Water base distortion samples at
`(.024+.36*invDistance)*distortionScale` times bounded 1.38 x / 1.47 y
with maximum .00551 x / .02465 y lobe. F10 alternate capped inverse
distance .08, .029+.27*.08 times .88/1.44, +.0066/.0784 lobe. F09
renormalizes unit surface normal and changes only reflected light color.
Max unit view tilt (rigid camera), runtime phase 0..1, bounded
distortionScale 0..4 and union of all samples verified in native tests.
Wet baseline perturb+blur <=.0085/.0095; N35 <=.011 both. Expand slightly
for floating arithmetic and four texels total, clamp-to-edge and linear/
nearest filtering with no mipmaps/anisotropy >1. The source fixture
checks actual Water/Reflector target settings. Shader pins protect even
a subtle change in later shader equations.

Clip every actual receiver triangle in homogeneous main-eye clip
coordinates (six conservatively expanded planes), interpolate the
actual source TextureMatrix xyzw and world xyz attributes. With strictly
positive reflected w over each convex clipped polygon, projective UV
extrema occur at its vertices. Eye-to-clipped-world-AABB distance is a
lower bound for inverse-distance margin, with extra 1cm guard. Unknown
geometry, nonfinite bounds, near-degenerate w or unbounded perturbation
never suppress samples. If receiver clips entirely empty and no other
scene texture consumer, skip only nested reflection render, retaining
original receiver camera/update/target restoration. No depth occlusion
guess; stale target not sampled that frame and next visible frame
redraws. No screen-space reflection substitution.

Otherwise use expanded sample rectangle to create a CPU-only cropped
view projection. Actual renderer, texture target, camera/projection,
lighting, scene visibility, draw ordering, materials, UVs and collision
geometry stay original. Only draw submission is skipped for an eligible
native nontransparent default-shader static Mesh whose conservative
local AABB cannot overlap sampled XY rays. Exclude all custom shaders/
material hooks, displacement, instancing, skinning, batching, morphs,
unknown geometry and groups. No arbitrary omission by camera heading.
Optional reflectionRange=v1 uses already-audited exact original ordered
source blocks and one contiguous drawRange; restores immediately,
including exceptions. Root pre-existing range wrapper falls back to
native range when nested range is supplied; actual renderer counts, not
that wrapper's fallback metric, judge combined result. First test can
omit reflectionRange and preserve V44 prior rangeCull/bankChunks/hdrStream.
No change to persistent GPU buffers. No hardware FPS/memory claim.

Native tests: 10/10 pass, including dense barycentric sample containment,
all audited perturbations, actual source Water/Reflector callback with
source object inside full frustum but outside expanded sampled rectangle,
skip-empty only when target unused, shared consumer/invalid sampler
fallback, unknown shader rejection, exception restore, one contiguous
original 4,096 of 12,288 triangle range and exact restoration.

## Source-native actual receiver projection (not GPU proof)
Exact V44 underlying water hole and wet ground/nanjing receiver geometry
rebuilt using native source rows, terrain, floor rays and current source
shader. At exact V42 camera fields now reused by V44:
- NanjingMid dusk/day water area .31066, wet .40486;
- NanjingStart dusk water .30322, wet .42675.
- NanjingMid alternate west/north/south headings still produce bounded
  nonempty samples. Looking downward (-30°) water clips empty while wet
  needs whole target; looking upward (+30°) both clip empty.
- Source-native reveal / centralEast / actual F05 ferryEast upper eye
  all have wet receiver empty. Water retains sample area .545/.565/.568.
This uses true local geometry/math and a no-op mock renderer, no full
city draw counts or pixel equality claim. Root actual A/B required.

## Rehydrate and proof
Restore exact V44 baseline code/private assets from root manifest.
Run from a separate workspace resolving V44 dependencies:
```sh
npx esbuild reflection-footprint-v1.native-test.mjs --bundle --platform=node --format=esm --outfile=reflection-test-native.mjs
node --test reflection-test-native.mjs
npx esbuild audit_reflection_footprints_v1.mjs --bundle --platform=node --format=esm --outfile=reflection-audit-native.mjs
node reflection-audit-native.mjs
npx esbuild act34-roam-v44-reflection-footprint.js --bundle --minify --format=esm --outfile=reflection-dist/act34-roam-v44-reflection-footprint.js
python verify_reflection_footprint_v1.py --out private-reflection-test --station nanjingMid
```
Separate review URL with exact V44 flags including
reflectionFootprint=review (disabled initially, same-page off/on);
reflectionFootprint=v1 explicitly enables. Module exposes
`installReflectionFootprintCull(renderer,scene,mainCamera,receivers,{enabled,rangeRoots})`,
`audit()`, `reset()`, `setEnabled()`, `dispose()`.
Actual harness uses full atlas and same native appearance/route flags,
raw PNG byte/pixel parity and exact draw counters; optional
--candidate-only compares matched earlier V44 full JPEG if time-limited,
which is weaker than same-page raw comparison. No actual browser launch
at this source checkpoint, no default selection. User's scene remains
synthetic; only source-preserving efficiency targeted.


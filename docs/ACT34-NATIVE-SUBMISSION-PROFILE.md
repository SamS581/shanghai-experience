# Actual full V42 submission profile

Independent V42 native browser run at Nanjing Mid dusk, eye 1.65m,
640×410 actual full scene, no visibility scope. All native route/terminal
checks passed, no failed or external requests or browser errors. Profile
sum exactly matches renderer.info: 6,775,585 triangles, 893 calls,
zero counter anomalies. JPEG is byte-identical to the original V42
unprofiled full view (SHA-256
096c336b069f6561591dc18de823426536a39d3cbf4a1ae9e67840fadb31685c).

| Actual pass | Submitted triangles | Calls |
|---|---:|---:|
| Primary eye | 2,244,883 | 291 |
| Reflection target A (secondary camera) | 2,265,344 | 294 |
| Reflection target B (secondary camera) | 2,265,344 | 294 |
| Post passes (aggregate) | 14 | 14 |

The two secondary world passes together are 66.9% of submissions.
They are separate render cameras/targets, not proof of identical pixels.
Do not substitute one projection for the other without visual proof.

Dominant three scene clusters in primary:
- Heritage architecture: 927,622 tris, 72 calls.
- Prior-bank planting: 737,104 tris, 3 calls.
- Native east skyline: 187,113 tris, 75 calls.
- Rail: 113,996 tris, 6 calls.
- Optional lower-road traffic: 53,932 tris, 15 calls.

Prior-bank planting alone submits 2,211,312 tris across all three world
passes, or 32.6% of the actual frame. Geometry comprises 92 trunks,
644 crown lobes and 30,912 small leaf-cluster instances spanning a
long shore segment. The new exact tree-instance partition retains every
matrix, color, material, geometry and instance order. Contiguous groups
of 12 source trees create 24 independent InstancedMesh bounding objects,
sharing unchanged original instance arrays and geometry. Their bounds
allow each actual reflection/main camera to cull off-screen instances.
Originals remain the raycast identity and can be restored. Source
position/GLSL world-coordinate shading is unchanged; actual visual
parity and potential draw trade-off still need measurement.

Native three-case tests: all 31,648 instance matrices/colors are exact
shared contiguous subviews, version mutation rejects activation, and
independent frustum culling retains in-frame source trunk. CPU geometry
data unchanged; if original instanced attributes were already uploaded,
separate GPU instance views may allocate additional instance buffers.
Do not claim GPU memory reduction before residency measurement.

For combined actual review, build both review-only modules:
`npx esbuild tools/act34-static-range-cull.js --bundle --minify --format=esm --outfile=dist/act34-static-range-cull.js`
`npx esbuild tools/act34-bank-planting-chunks.js --bundle --minify --format=esm --outfile=dist/act34-bank-planting-chunks.js`
then run `python tools/verify_act34_v42_range.py --scope all --one --planting-chunks --out private-review/v42-range-planting`.
Compare exact camera view against this baseline. Verify actual primary
and each reflection counter, identical or genuinely equivalent pixels,
no extra missing native source geometry. Full release still fails budget.

A native CPU source reconstruction using the actual 736-component JSON,
original instancing RNG/meshes, exact recorded Nanjing world-pose and mirror
plane equations predicts 480,720 submitted planting tris (15 chunk calls)
per pass versus 737,104 (3 calls), for all three fixed baseline stations.
That is 34.8% fewer planting triangles / 769,152 fewer total modeled
submissions across the primary and both reflections, with 36 extra modeled
draws. This is an exact geometric/frustum prediction, not an actual
renderer result; the code prints the source and per-view audit. Use
`node tools/estimate-bank-planting-chunks.mjs` with the pinned private
source and baseline report present. Actual combined candidate must verify
visual parity and actual draw trade-offs. The new source LOD research
should reduce geometry/calls further rather than claim this alone meets 1M.

New actual-upload review estimator enumerates only native renderer-owned
WebGLTexture handles referenced by the scene, deduplicating by actual
handle rather than Texture object identity. Explicit compressed/native mip
byte payloads are counted directly; ordinary color allocations are
conservatively estimated from dimensions, type and integer mip chain.
It reports how many renderer texture handles cannot be discovered from
scene/material references, unknown dimensions and conflicting estimates.
Never call this hardware-resident VRAM or treat omitted internal targets
as zero. Two mock cases passed; real candidate frame audit added to
range/planting and lazy HDR harnesses.

## Actual full-scene combined exact cull, Nanjing Mid dusk

The combined existing-geometry draw-range + source tree slicing review
passed the full native route/terminal/PC1 checkpoints and one actual
matched 1.65m eye frame, zero errors/failures/external URLs. Submitted
triangles fell **6,775,585 → 4,564,815 (−32.628%)**, draw calls increased
893→922 (+29). Renderer counter sum exactly 4,564,815/922, zero anomalies.
Encoded JPEG is byte-identical to unoptimized full V42, SHA
096c336b069f6561591dc18de823426536a39d3cbf4a1ae9e67840fadb31685c.
This preserves the exact visible result at the proven pose; additional
matched translated/ferry/day views remain mandatory.

- Ordered range: 23 existing material meshes, 782 blocks, 788,846 source
  reference triangles; 52 actual submissions, 7 completely skipped,
  2,144,238→702,620 (1,441,618 exact off-frustum triangles removed across
  actual render cameras), zero fallback, no added geometry buffers.
- Exact prior-bank planting: 737,104→480,720 per observed pass,
  769,152 fewer across the three actual world passes, same source
  matrices/colors and no geometry changes (24 logical chunks, 15 visible
  per camera). Increased draws are a real trade-off.
- Primary 1,559,357/303 vs 2,244,883/291. Two actual secondary
  passes 1,453,542/301 and 1,551,902/304 vs each 2,265,344/294.
  No reflection projection or material change.
- Actual discovered uploaded texture handles: 110 unique /137 renderer
  allocations; 128 referenced texture objects with handles, 18 shared,
  estimated 309,242,180 B (~294.9 MiB) for discoverable handle allocations,
  zero conflicting or unknown discovered handle dimensions. 27 renderer
  texture allocations not discoverable through visible/hidden scene
  material references; this is NOT total VRAM or proven resident budget.

Scene still fails 1M/250 release budget and remains a synthetic-looking
candidate. The improvement is genuine lossless submission reduction,
not proof of lifelike realism or hardware FPS. Keep optional until
translated/multi-mode/ferry parity and true streaming tests.

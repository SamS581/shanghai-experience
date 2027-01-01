# Exact ordered static draw ranges (V42 review-only candidate)

The roadmap's triangle budget is rejected by actual V42 full-scene renders.
Before adding more geometry or approximating source façades, test whether
large native material batches submit many triangles outside the actual
camera's primary, reflected or shadow frustum.

`tools/act34-static-range-cull.js` builds conservative local bounding boxes
over consecutive blocks of the original triangle stream (no sorting,
decimation, vertex/index copies, scene clone, shader changes or new draws).
During WebGLRenderer.renderBufferDirect it computes the local frustum
from the **provided** render camera projection, view and mesh world matrix.
The first through last potentially visible block are submitted as one
contiguous draw, keeping any invisible holes between them. Zero visible
blocks skip the draw. It restores the original draw range synchronously
even if the renderer throws. Thus other native raycasts/collision and
the original material/attribute/geometry bytes remain unchanged. Indexed
and nonindexed meshes are supported; dynamic, skinned, instanced,
BatchedMesh, custom-shader/displacement, transparent, multi-material or
non-global draw-range meshes are excluded. Updated position/index versions
or malformed camera matrices fall back to the original range. Bounding
boxes are conservatively inflated for floating-point tolerance.

This is not source LOD, geometry memory reduction or hardware FPS.
It preserves input order and does not use a main-camera-only distance
test for reflected/shadow passes. It does not introduce any vertex/index
buffers. The exact candidate can reduce submitted triangles while increasing
neither model density nor calls, depending on original ordering.

Five native unit cases passed (indexed/nonindexed, translated eye, crossing
frustum edge, exact range restoration on exception, mutation/unsafe material
fail-closed), preserving original geometry and draw ordering. Actual browser
parity and savings remain mandatory. Review only:

1. `node --test act34-static-range-cull.test.mjs`
2. `npx esbuild tools/act34-static-range-cull.js --bundle --minify --format=esm --outfile=dist/act34-static-range-cull.js`
3. Verify standard V42 full matched baseline first, then
   `python tools/verify_act34_v42_range.py --scope all --one --out private-review/v42-range-one`.
   The candidate imports the review module after normal native checks
   and only selects three static existing groups (heritage architecture,
   heritage ground, rail). Record exact aggregated renderer submissions,
   per-mesh removed triangles, fallback counts, screenshots and errors.
   Compare output with same viewport, time, camera and lighting; do not
   promote if any visible shift. Further translated/ferry and primary
   daylight proof needed. Use actual full budget gate separately.

# Context BatchedMesh conservative trial V1

Base: exact repository checkpoint 23e71ccb33b68e285ed6f7ae2101b1e1cdde42dd, Three.js r188. **Native gate passes; actual framebuffer pending; disabled by default.** No independent FPS/VRAM claim.

The previous 694-object context partition reduced some submitted triangles but produced high draw-call overhead. Native Three WebGLRenderer r188 only uses multi-draw with WEBGL_multi_draw; the fallback loops each draw range. This candidate keeps one Three BatchedMesh per eligible original material, exact local triangles, identical instance transforms, native conservative per-cell bounding spheres, original visibility per toggle, and original Mesh as the sole native raycast target. No texture, material, geometry, positional, lighting, or route changes. Transparent, animated, custom-shader, multi-material, grouped, unsafe depth/stencil, custom callbacks, non-Float32 attribute, navigation and ground objects are not included. Destination batch values and ranges are verified against the exact earlier static partition before activation. Native tests may explicitly opt into the unsupported path to inspect the geometry; the production path refuses to build or activate unless WebGL multi-draw is reported.
 
Native exact F03C + west context audit using mocked TextureLoader **only for CPU material/geometry construction**, real procedural geometry from exact source, never a visual/texture comparison:
- 11 large meshes, 224 sub-geometries (96 m XZ cells, minimum12k triangles and110m local horizontal span), 600,568 triangles/1,801,704 corners, 14,413,632 attributes copied exactly both partition→batched; real source nonindexed.
- 208 native ray probes (132 with hits) exact first-hit object UUID, distance, face index and XYZ across baseline/active/reversed states. Original invisible mesh retained in parent, so raycaster can still hit it; batch raycast disabled to avoid duplicate hits. Route geometry excluded.
- Eight actual source-space camera frustums at 1.65m over southern context: candidate-scope total triangles 3,255,644→1,719,293 (47.19% reduction); 59→57 predicted API calls using supported multi-draw, but fallback 595 calls. Scope only, not whole city or measured actual hardware.
- Additional geometry storage 57,654,528 bytes (duplicate batched buffers + original retained CPU geometry plus small metadata/texture overhead; actual browser memory differs), bounded max96MiB for this trial. Native cutout foliage and standard PBR eligible; custom-shader west/outer far buildings remain exact original.
- Synthetic indexed and nonindexed tests: exact corner and index values, material identity, nonidentity parent/object transforms, shadow flags, ray identity and reversibility; custom/transparent excluded.

## Reproduce
```sh
node static-context-batches.test.mjs
node static-context-batches-native.mjs
```
For runtime import addStaticContextBatches([context.group,southContext.buildings,southContext.street], {renderer:R.renderer,enabled:false,cellM:96,minTriangles:12000,minSpan:110,axis:'xz',exclude:o=>... terrain/shore/seam exclusion ...}) only behind explicit trial query. Never enable the unsupported fallback. Record actual WebGL extension support and compare matched eye-height framebuffer with toggle before promoting, multiple actual headings including reflected views/shadow passes. Record actual renderer draw/triangle totals and CPU/GPU timings separately on target hardware. If extension unavailable, preserve unchanged runtime; do not promote 595-call fallback. Pixel differences must be investigated for ordering/coincident surfaces, alpha-cutout foliage and identity matrix precision before selection.

All source/docs lightweight. No new private asset compiled or uploaded; prior source assets unchanged. The read-only executor recovered after reset so actual browser proof is pending.

# V42 native hotel geometry optimization checkpoint (experimental)
Source: `24ead323cb5b20670295e78dcddbd804a00189bd`. This is a geometry-only, optional, bounded replacement of the actual HN1/HR3/Palace V41/PC1 material meshes, including the verified source core fix. No geometry, façade or material change is selected on main.

## Native results
| Candidate | Hotel triangles | Resident attribute/index bytes | Material mesh identities/draws |
|---|---:|---:|---:|
| Original | 398,523 | 42,585,120 | 67 |
| Exact near | 398,523 | 24,940,994 | 67 |
| Far, 0.10 m error limit | 304,250 | 19,978,588 | 67 |
The original heritage group has 1,363,444 triangles, 149 material meshes, 143,719,776 raw geometry bytes. Exact Float32 tuple deduplication retains every source index-expanded attribute value. Far meshoptimizer attribute simplification preserves existing positions, UVs and normals; transparent, alpha-test and emissive material meshes remain exact. The reduction is 23.65% of the hotel target, not of all city triangles. A stricter optional solid-material batching trial could reduce draws by four, but is not selected before rendered comparison.

Actual calibrated V42 NanjingMid near CPU direct (99,794 native hit pixels) and planar mirror (52,220) cover exactly matching material, depth and UV. Actual PC1 Bund corner pose and two floor-supported adjacent translations plus mirrored cameras: far six geometric raster audits have silhouette IoU >= .9996778, material mismatch <= .087173%, p99 depth <= 3.334 mm, normal and UV p95 ~0. Sixty actual Three Raycaster first hits across direct/reflected masks confirmed unchanged material ID and zero sampled candidate depth difference. No rendered image or FPS claim; these native tests are deliberately necessary but insufficient for visual selection. Far is currently validated only around the tested Bund-side region and not near the Nanjing approach.

## Reproducible packaging
From the rehydrated source root, following original V42 private checkpoint manifest:
```sh
npm ci
node hotel-lod-profile.mjs
node hotel-lod-visibility.mjs
node hotel-lod-ray-audit.mjs
node hotel-lod-package.mjs
node hotel-lod-replace-test.mjs
```
Scripts write V42 outputs to the parent directory. Exact `meshoptimizer@1.2.0` encoder and Three r188 MeshoptDecoder. Encoding specification: https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_meshopt_compression . Raw Float32 and original index sequence preserved, no quantization. Full GLTFLoader native round-trip verifies all 67 per-mesh attribute/index hashes per asset. The Khronos validator reported zero errors/warnings (informational extension support notice); actual decoder proves decoding.

Private compiled artifact `Shanghai-V42-hotel-meshopt.zip`: exact near GLB 12,717,092 B, SHA256 d6fa66a7629a23284b16058af90e27f0bdc61a481b206529dcdb6190d41fa11f; far GLB 10,612,120 B, SHA256 134610eeb0205e3894fed0bf4af98e1b50c5170e45249d0435700455ae7f65cf. Geometry-only placeholder materials are not renderable final architectural appearance; the adapter binds original authoritative material objects. The owner-private checkpoint manifest records exact filenames, byte sizes, hashes, targets. No raw photos or source imagery included.

## Integration, not an automatic selection
Read the exact binary GLB from a trusted same-origin asset path, configure GLTFLoader MeshoptDecoder, then:
```js
await replaceHotelGeometryFromGLB(heritageGroup, gltf, {
  mode: 'near', sourcePin:'24ead323cb5b20670295e78dcddbd804a00189bd', disposeOriginal:false
});
```
Adapter validates source geometry hashes before mutating, exact source IDs, decoder hashes and mesh count. It swaps BufferGeometry on existing Mesh identity, retaining actual material, hooks, casts/receives and unrelated objects. Native test near/far/restore confirms all149 original UUID/material references unchanged and changed source correctly fails closed before mutation. For eventual resident-memory savings, dispose original only after a validated load and use a single active variant. No automatic LOD switching now: actual near pixel comparisons, far direct/reflected views, stable transitions and supported broader source camera envelope needed first. Never apply far within unvalidated near/side/rear views. Do not equate exact buffer reduction or compressed disk size with measured GPU memory or frame rate.

# Optional native Pudong spatial index culling + conservative LOD V1

**CPU and source qualification only. Do not select or claim actual WebGL/performance/visual improvement until matched actual browser screenshots and submitted draw statistics pass.** Original root/V42 and main unchanged. This work excludes bank planting, separate parent optimization.

## Actual exact native scope

Immutable selected pudong-architectural-heroes-meshopt.glb SHA256 71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef. Original native source: 107 meshes, 255,894 triangles, ~11.235 MB referenced native buffer inventory (per-attribute sums may count interleaved buffers more than once; not GPU memory). Largest materials: SWFC glass 50,004; Shanghai Tower parametric curtain wall 39,452; Pearl lattice 21,112; broad Distant unobserved bays 17,153; Northern bank observed surfaces 15,578. Native source planting batches 52,624 triangles intentionally hidden/excluded; parent independently addresses actual high-triangle new planting. V42 full scene actual render had 6.775–6.897M submitted triangles across multiple passes; these native-only estimates are **not** whole V42 renderer totals.

## Structural, source-preserving LOD research

Offline meshoptimizer 1.0.1 (MIT) simplifyWithAttributes on actual decoded world-metre positions; open topological borders and exact world-axis extrema locked; no Prune, no vertex-location or attribute change; normalized normals, both UV sets weighted. SWFC glass and Jin Mao/mullions remain seam-locked (SWFC glass <3% possible, Jin Mao and mullions no reduction). Don't force generic proxy geometry or erase observed texture detail. Pearl actual high-tessellation lattice and parametric Shanghai Tower shell are the only CPU-qualified indices.

Frozen actual route/ferry 1.65 m cameras, 1280×720 FOV51, plus 12 m lateral shift and virtual water-reflection diagnostic. Strict native silhouette/depth/perspective-correct UV and normal check: minimum IoU .998, no interior changed pixels, depth p95≤.18 m / p99≤.40 m, UV p95≤.00035, normal (1-dot) p95≤.001. No browser/shaded-image claims. Train reveal/ferry midpoint, independent withheld south walk, Jinling, translated reveal, Dongchang, 25/75% ferry and reflection. Fixed source geometry; no photo quality measurements inferred.

- Pearl .08 m candidate: 21,112→14,626 (−30.72%). Two train + seven withheld native CPU projections pass. Worst IoU .9991896, **3 aggregate silhouette-edge sample changes**, no interior changes; depth p95≤.02002 m; UV p95≤.00010214. .16/.28 m variants rejected (ferry midpoint silhouette gate).
- Shanghai Tower original .16/.28 trials fail frozen training UV criterion despite good geometric silhouette; withheld views not tested. Source-aware V2 increases UV0 weights from 20 to 80 using only this training failure, gates unchanged. .16 m index-only candidate 39,452→31,062 (−21.27%). Two train + five independently withheld distant views pass, two nearest withheld positions retain full native source. Worst IoU .9996031, zero interior changes; depth p95≤.05573 m, UV p95≤.00018805. More aggressive .22 m rejected on training. Source exact vertex IDs, UV and normal buffers reused, no new positions or source-face textures.
- Combined 14,876 fewer source triangles when both are eligible (5.81% of complete native GLB or 7.42% of affected clustered native geometry), 274,128 B private little-endian uint16 pack SHA256 dd3d56fe8219b37493e27c0d2627abd4545bc554ff9751965b010df0cd8f8c24. Original mesh name, index hash and each source attribute hash verified before using per-mesh LOD. Exact fallback if source changed, viewer box distance <650 m, orthographic/unknown viewport, or higher actual focal pixel density requires farther threshold. 4K narrow-angle CPU test correctly chooses full native.

## Exact culling, not spatial decimation

pudong-native-cluster-lod-v1.js builds whole-triangle clusters from world metric centroid (128 m horizontal, 64 m vertical); every conservative cell AABB includes **all actual triangle corners**, not merely centroid cell. Interleaved quantized source attributes are referenced unchanged, not dequantized/repacked in drawable. Original Mesh stays in same existing hierarchy as sole collision/raycast target. Reversible single visual clone per original material, same transform and dynamic original material getter. No material/shader/group redesign. Install only after root completes source geometry repairs and material-pair setup. Parent pre-existing source mesh frustum culling retained. Actual render camera (including water or probe camera) independently chooses visible conservative cells by actual projection matrix; exact original triangle order preserved through ordered source index runs. Index-only dynamic buffer uses source index type, partially updates only submitted prefix, no multi-draw requirement. Three r188 source code confirms index attribute update in WebGLBindingStates.setup after onBeforeRender; actual runtime check is still required. Exact source shadows via onBeforeShadow, no approximation in shadows. No extra per-cell draw calls; zero-count draw may still count. **Guaranteed expected draw upper bound is unchanged, not a draw-call improvement claim.** Production releases temporary world-point arrays after plan creation; nativeAudit test only retains decoded points. Approximate extra index capacity 1,502,556 B + compact candidate 274,128 B, small CPU cell/run metadata, no duplicate vertex arrays. Reversible exact cluster-only or LOD-only controls for actual A/B.

### Native CPU exact checks

23 native meshes, 200,422 source triangles, 714 world cells, 11,700 ordered runs. 738,330 source-index corner containment checks including both qualified LODs; 2,555 conservative outside-cell plane certificates; 4,925,601 exact submitted index-order checks; 130 native ray first-hit identity/position checks. No geometry/material/visibility/parent-order changes after disable. Original source untouched and exact near/dense fallback. Actual native broad fixture tests use original complete source with source Dusk planting hidden; root V42 scene mutations are not included in these estimates.

| representative native-only pass | baseline coarse-frustum triangles | exact cluster only | cluster+LOD |
|---|---:|---:|---:|
| V42 NanjingStart | 203,168 | 196,428 | 181,552 |
| V42 NanjingMid | 203,168 | 197,804 | 182,928 |
| Bund reveal east | 203,270 | 202,366 | 187,490 |
| reveal reflected camera | 203,270 | 195,051 | 181,491 |
| ferry north | 145,320 | 74,955 | 68,469 |
| ferry south | 35,309 | 2,530 | 2,530 |
| Pudong terminal | 152,955 | 119,732 | 119,732 |
| ferry 4K zoom | 144,785 | 112,210 | 112,210 |

Expected draw upper bound matches source: Nanjing 94→≤94; ferry north 94→≤94 (92 nonempty); ferry south 9→≤9 (4 nonempty). Actual submitted frame, repeated reflection/bloom pass count, CPU cost, GPU uploads, and visible equality remain to verify; no FPS or photographic-realism claim. Dynamic prefix reorders neither source triangle winding nor source order. Exact branch does not cut visible measured geometry, only certified wholly outside-frustum cell boxes. LOD edge changes remain optional and distance guarded, not exact equivalence.

## Rehydrate / integration / actual test

Pinned dependency: three@0.188.0, Node, isolated offline meshoptimizer@1.0.1 (MIT; install npm install --no-save --package-lock=false meshoptimizer@1.0.1 in build workspace with permission; no runtime simplifier dependency), NumPy/Pillow. Restore private compact uint16 pack (see Drive milestone manifest) under selected private-assets/pudong-native-lod-v1.uint16. Source original GLB is immutable and already separately archived.

    // After exact base SHA validation, native geometry removals, materialPairs setup.
    const patches=await loadPudongLodPatchV1('./private-assets/pudong-native-lod-v1.uint16',sourceSHA);
    const ctrl=await installPudongNativeClusterLodV1(R.model,{sourceSHA,patches,enabled:true});
    // Material getter follows native normal source/night switches automatically.
    // exact-only: patches:null. LOD-only: cluster:false.
    ctrl.setEnabled(false); // exact original.
    
Repro commands:

    node tools/audit_pudong_native_inventory_v1.mjs /private/architectural-heroes.glb /tmp/inventory.json
    node tools/simplify_pudong_native_lod_v1.mjs /private/architectural-heroes.glb /tmp/lod-v1
    node tools/audit_pudong_lod_projection_v1.mjs /tmp/lod-v1 /tmp/proj-v1
    node tools/simplify_pudong_native_lod_v1.mjs /private/architectural-heroes.glb /tmp/lod-v2 shanghai-v2
    node tools/audit_pudong_lod_projection_v1.mjs /tmp/lod-v2 /tmp/proj-v2
    python tools/package_pudong_native_lod_v1.py --v1 /tmp/lod-v1 --v1-proof /tmp/proj-v1 --v2 /tmp/lod-v2 --v2-proof /tmp/proj-v2 --out /tmp/compiled
    node tools/verify_pudong_native_cluster_lod_v1.mjs /private/architectural-heroes.glb /tmp/compiled/pudong-native-lod-v1.uint16 /tmp/native-proof.json

Actual scoped native harness under tools/pudong-native-lod-proof: esbuild preview.js (do not commit bundle), one Chromium page sequential baseline/exact-cluster/cluster+LOD, current ACES OutputPass and native day/night materials, actual camera FOV. Require exact-cluster framebuffer byte identity, compare LOD visually, actual submitted triangles/calls and report shader/console errors. No browser launched this wake. Keep root default unchanged until that gate.

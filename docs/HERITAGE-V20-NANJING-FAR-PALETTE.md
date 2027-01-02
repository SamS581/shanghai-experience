# Optional Act 3 V20: repeated outer-lane source crowd, short-cycle GPU palette

Status: native CPU candidate only, based on the V19 source cohort and exact V47
native V40 geometry. No browser/GPU compile or actual visual selection; do not
enable by default or merge into the selected scene yet. Source provenance,
rights, anonymous authored trajectories and uncertainty inherit V19. No real
visitor counts or identities are asserted. Four native Rocketbox models already
used by the unique near V19 people are borrowed, not redownloaded. Source
material, source UVs and vertex geometry remain unchanged; no billboard or
fabricated surface model. Eight extra modest walkers on an outer west lane
between 32–77 m have varied phases/scales and alternated source wardrobes.
Companions from V19 are retained exactly. Repetitions will need actual visual
judgment; no user collision claim.

## Why bone-animation texture instead of vertex VAT

The 1.2 s source Walk loop per rig has 80 bones and 36 samples at 30 Hz.
The palette is RGBA32F, 320×36 pixels per source, 184,320 bytes each; four
models total 737,280 GPU bytes (versus 9,285,408 raw position RGBA16F + oct
normal/tangent RGBA8 bytes for 36 frames per unique mesh set). Matrix
interpolation reuses the native skin weights, normals, tangents, materials,
source indices and UVs. No baked vertex array or repeated image transport.
At far tier two copies of each source rig share 11 material draws plus one
contact draw, replacing 22 native skinned calls plus one contact draw, while
preserving 66,148 source triangles. Byte estimates exclude JS object overhead,
driver allocations and textures already borrowed from V19. Per frame nominal
matrix/frame attribute update when all far is 22×68=1496 bytes vs eight native
80-joint matrices at 8×80×64=40,960 bytes; not measured GPU upload. No FPS claim.
Total V19 remains 39 native material draws and 12 contact draws. V20 adds 11+1
far, or 22+1 native-near, so this is not a reduction from the prior sparse
12-person scene; it is a lower incremental draw budget for 8 additional
walkers.

The repeated walker switches to ordinary exact native skinning inside 22 m
and back to palette at 26 m, with distance hysteresis; V19 distinct people
never change. Actor position, source gait clock, native foot correction and
material are common across tiers. Both V20 tiers currently use one shared
approximate contact quad draw, no body shadow, so there is no body-shadow pop;
require actual ground/lighting/shadow quality proof before selection.
Far shader uses fixed per-mesh native bind matrices, shared vertex buffers and
source material clone. Source asset owner disposes dependent far resources
before original geometry/maps; no borrowed asset is disposed by the far tier.

## Native results

- 3,095,136 native source pose-vertex comparisons against all vertices at 144
  off-grid phases per model. Maximum interpolation error 9.165 mm, RMS
  0.365–0.513 mm, minimum tested normal dot 0.999787. The source clip's own
  native discontinuity when wrapping ≈ 8.0–10.8 mm; palette wraps continuously.
  Palette floor correction gives 6.00–9.26 mm above native support. The
  near exact source fallback yields 5.34–7.66 mm at sampled runtime frames.
- Direct V47 V40 native ground: 8,282 exact support queries, 124 independent
  Three Raycaster cross-checks, no discrepancy/floor step. Source envelope
  corners 6,464, clear guide 9.806 m, lamp 8.254 m. 1,200 s quarter-second
  conservative source envelope checks across V19+V20 actors: no overlaps;
  minimum added envelope separation .513 m. Min center far-to-near 1.330 m.
- Runtime tests with actual pinned source GLB bytes (image decoding stripped
  only in diagnostic parse): zero additional source fetches beyond V19's 12,
  49 sampled native soles, exact travel/pose matching, float32 instance
  matrix difference ≤14.48 µm, phase difference ≤1.77e-6 frame, tier
  hysteresis, source owner disposal before original shared buffers.
- Remaining gate: actual WebGL2 shader compile/matrix parity (including
  distance transition, normal/light response, wet reflections, close
  approach and silhouettes), credible source crowd appearance under dusk/
  day/night and actual hardware pressure. No default change.

## Reproduce native proof

From exact V19+V20 source repository and its verified private V18 compact
merged GLBs, with the V47 root and private source geometry recovered:

```sh
node scripts/v20-palette-proof.mjs heritage-v18-compact-merged reference/v20-palette-report.json
node scripts/v20-floor-proof.mjs . heritage-v18-compact-merged reference/v20-floor-report.json
node scripts/v20-runtime-test.mjs . heritage-v18-compact-merged reference/v20-runtime-report.json
```

Optional entry integration only after exclusive browser slot:
```js
const near = await addHeritagePeopleV20Near(scene, domain, existingV19Options);
const far = addHeritagePeopleV20Far(scene, domain, {
  enabled: true, sourceAsset: near.sourceAsset,
  registerDependent: near.registerDependent,
  groundAt, toWorld, mappedMargin
});
// same world clock/camera used for both, each frame:
near.update(t, camera); far.update(t, camera);
// after source environmental lighting updates:
far.syncBorrowedMaterials();
```
Dispose owning near tier once; it retires far before releasing shared sources.

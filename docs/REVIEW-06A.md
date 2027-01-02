# Checkpoint 06A · Unified geographic integration, development proof

This checkpoint is the start of **one metric city**, not the Phase 2 exit gate.
The exact Phase 1 PR #3 passed hosted checks and was merged into main
`b14b0cf458d6920538b88fb8462139bda8f6a194`. The metric work remains isolated
on `dot/phase2-metric-city`, to preserve the runnable five-act baseline.

## What is actually integrated

* Reused the earlier four authored Blender Pudong heroes (not generic tower
  stacks): Pearl, Jin Mao, SWFC and Shanghai Tower, with native silhouettes,
  rights-safe new PBR material textures and no private photo pixels in GLB.
  The earlier source master is retained separately. The new Shanghai crown
  uses local map-conditioned fin alignment, not a translation of the body.
* One actual mapped E/up/S coordinate system, rigidly transformed to the
  existing renderer coordinate frame; exact clipped Overture river and land
  polygons (1,963,852.97 m² river, 6,716,147.03 m² land, five contributing
  source features). Ground/water elevation is inferred.
* 509 unique OSM context footprints (244 mapped or height-derived), excluding
  four hero IDs so they cannot obscure the authored replacements. Existing
  context is a placeholder for accurate textured buildings; it is not the
  final detailed skyline. Deterministic Blender context master/export.
* The two GLBs use shared content-addressed asset leases across Bund, ferry
  and Lujiazui, including preload. The `--metric-city` primary app review
  mode uses the existing HTTP entry, camera, shared physical renderer, sky,
  reflection, and material registration. The legacy folded city is disabled
  when the metric proof is active. No separate renderer or overlapping
  skyline. The normal five-act control route remains the prior baseline
  pending the new metric route, deck/shore support, and thresholds.

## Reproduction

Restore the pinned private-source artifacts described in the accompanying
Drive manifest (no private URLs or IDs in Git). `dist/metric/context.glb`
SHA256 `45fad9888feb0fc348596871beba56fa0fc37436bb4970385cdda4d619717986`,
`dist/metric/heroes.glb` SHA256
`8e8156fcd3ae61e3ac39c855820e58b5b4b014989a695a8dfbb781689096e606`.
Restore `dist/metric/manifest.json` alongside them. Then:

```sh
npm ci
python assets/build.py
node tools/build-static.mjs --metric-city
python -m tools.verify_metric_city
```

The existing baseline `npm run build` does not use this private asset pack.
Development `metricPose` uses real easting/southing/eye height, not a
photographic impostor. Full metric locomotion and the exit gate are still
pending. Earliest metrics show actual 1280×720 reveal and 8 m translated
view at 1.65 m above mapped support, daylight, and a geographic ferry midpoint
camera (no deck support asserted). Four browser comparison views, zero WebGL
errors, same unique shared model UUIDs, zero legacy visible nodes. 36 native
Node tests pass. No hardware FPS claim. This is a technical consolidation
milestone with a major visual improvement in landmark silhouettes relative
to the generic baseline, not a declaration of lifelike realism. The visible
plain surrounding building masses, over-smoothed/hazy materials, unrealistically
wide water ripples, lack of detailed waterfront and missing deck are obvious
in actual renders. The next step is to reuse the existing source-native
context and heritage assets with real geometry and clean materials, not to
optimize or rebuild already useful assets unnecessarily.

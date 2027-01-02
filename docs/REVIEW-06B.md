# Checkpoint 06B · Source-native east-bank buildings and spectral Huangpu

Development integration milestone, not a phase exit. Same primary app and
shared geographic scene as 06A. Four prior hero meshes remain byte-identical.
All 129 east-bank context proxy IDs are excluded exactly once from the west
context Blender export, replaced by the corresponding existing native east
scene and nine more detailed architectural members. The original 380 west
footprints remain until detailed heritage replacement. The 120 exact-ID prior
footprints have maximum mapped-envelope outside distance 0.451 m; this is a
map cross-check, not an independent surveyed elevation or photographic fit.
The east GLB includes 244 meshes, 120,675 source polygons, 16 original authored
material maps, and no embedded private photo bytes. The two polished and
retained major members are the Convention Centre hall/globes and other
recognizable native waterfront forms. Further native surface/lighting work
is required. Source master and private reproducible backups are retained.

The F10 original metric-band spectral ripple textures and F10 V2 water
shader were reused unchanged from the prior branch. All three PNG hashes were
regenerated exactly using the deterministic build script; signed slope RMS
0.09001243 / 0.16000888 / 0.09001938. This renders on the actual mapped
Huangpu polygon in the same scene; no fake city-reflection billboard, sampled
source photograph, additional renderer, or prior folded water. Reflections do
appear substantially more plausible in the actual comparison, although the
lighting palette and longitudinal horizon remain incomplete. Authentic night
light patterns are the next major visual priority rather than indiscriminate
emissive/exposure increases.

## Exact build inputs

`dist/metric/manifest.json` accompanies these private assets:

| File | bytes | SHA256 |
|---|---:|---|
| context.glb (west only) |351676|1d8805cd346510365c0c84a65aa0e8f13ab08ce51bf1f2cf29a60b917c814cbd|
| heroes.glb (unchanged) |13185016|8e8156fcd3ae61e3ac39c855820e58b5b4b014989a695a8dfbb781689096e606|
| east-context.glb |12370536|97889b6c2dd27b110c871fe0753386f90c84b24acaf27f0e30e0cbd1779ea1bc|

Rebuild west context exactly using `tools/blender/metric_context.py` with the
pinned fourth argument `reference/metric-east-exclusions.json`. Rebuild
spectral textures with `python tools/metric/f10-generate-spectral.py`, verify
encoded pins, `node tools/build-static.mjs --metric-city`, then
`python -m tools.verify_metric_city`. The source-native east asset uses the
same rigid metric E/up/S registration and shared lease as heroes/west.

## Actual browser verification

37 Node tests passed; the four 1280×720 actual primary app metric views
passed with no console/WebGL errors and the same three shared-model UUIDs.
All legacy folded scene nodes are disabled. The two west station translations
and day view stand 1.65 m above mapped support; ferry midpoint is still an
unsupported review camera. Peak 830 draws, 547,044 triangles, 320.16 MiB
estimated resident texture allocations. Hardware FPS not measured. The final
web draw and texture limits are not yet met; the user's realism-first direction
keeps these as measured release goals rather than barriers to visual asset
consolidation. No changes were made to the original five-act normal build.

**Visual critique:** original east blocks are now distinct, textured buildings
with recognizable riverfront architecture; water ripples are finer and the
reflected silhouettes are real. Still not photoreal: blue-hour ambient is
pale and low-contrast, nighttime lacks the real intense localized facade and
Pearl lighting, city context remains visually truncated, the riverfront lacks
near rail, seawall, paving and vegetation, and the west heritage façades are
still proxy blocks. The actual ferry deck and continuous calibrated route
must be commissioned before claiming a playable metric experience.

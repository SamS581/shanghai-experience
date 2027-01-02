# Integrated visual master, not disconnected overlays

The authoritative Act 3–4 development target is `dot/phase2-metric-city`, using the actual primary WebGL2 app and one geographic world. `main` remains a runnable Phase 1 baseline until the integrated version is ready to merge; its default visual state is **not** the latest visual master. The private checksummed `dist/metric/manifest.json` identifies every heavy asset used by the master. Work on one visually coherent scene first; production bandwidth/frame-pacing limits remain release targets rather than reasons to abandon high-detail source assets.

## Selected 06E `/--metric-city` baseline

| Component | Master selection | Source lineage / limitations |
|---|---|---|
| Pudong landmarks | Four native calibrated heroes, native neon material program | `376f3acf327840b4317aed9388cfa971ac979670`, `43f876bcccf5b59b3ab093ec49c6df9e4f090568`; source-native geometry and material maps, not photo cutouts. Verify whether earlier high-resolution calibrated textures/appearance can improve current synthetic surfaces without losing translated views or exact geometry. |
| East-bank context | 129 native east models plus OSM proxies | Source footprints retained; unmodeled backdrop and shoreline still synthetic. |
| Bund/Nanjing | 15 native historic buildings, 264 m physical foreground | `ce9060e77c9cd5d90fdd1dfcab66d14ae8f66466`, `bb761d7d51a7710f048f2857c044afd02b45650d`; actual physical landmarks and materials, remaining plain route and facades. |
| Huangpu | Overture land/water, F10 spectral water | Shared reflection and world frame. Not yet reference-grade lighting or wave response. |
| Ferry and terminals | Native Ferry 11 + pair of modeled native terminals | `06D`/`06E`, real-distance route, source-informed physical supports, no surveyed authentic upper stair/berth claim. |
| Act 1, 2, 5 | Existing Phase 1 blockout only | Not yet converted to corresponding metric detailed physical scenes. |

## Promotion policy

Use experimental work only to answer a concrete visible defect. Keep its exact baseline and source, then test on the shared master camera, lights, materials, route and reflection. Carry forward useful elements with the highest validated visual quality, not just the newest revision or the smallest file. Do not lose earlier high-resolution calibrated materials in a geometry consolidation. Judge side-by-side actual translated eye-height renders against the earlier best and reference photos. If rejected, explicitly describe why and keep the last verified master; if accepted, update master asset pins and documentation in the same milestone. Consolidate accepted components promptly, don't leave all useful work trapped in optional demos. Commit code and lightweight manifest/pins, archive private heavy artifacts/proofs and maintain exact restore commands. Keep source masters editable for later LOD and web optimization. Keep `main` runnable and integrate the master once scene-level validation and the corresponding phase gate pass, without pretending a partial three-act milestone is the final release.

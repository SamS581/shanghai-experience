# Shanghai · Dusk to Neon

Create a lifelike, historically and architecturally credible first-person experience across five Shanghai pockets. Quality first; minimal interface and continuous agency. Never call a blockout or passing tests photorealistic. Use docs/PHOTOREALISM-MASTERPLAN.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, and the relevant repo-local skill under .agents/skills/.

## Gate and workflow

- Work in a dedicated branch with atomic checkpoints; keep main runnable. Before starting production, pin the exact base commit and private artifact manifest.
- Run `npm ci`, `npm test`, `npm run build`, `python smoke.py`, `python verify.py --corner`, `python verify.py --shops`, `python verify.py`, and `python ferry-proof.py`; inspect actual renders and compare a representative translated view against a held-out source. Record runner and errors, not assumed hardware FPS.
- Static HTTP `dist/app/` is the primary target; offline lite `python pack.py` is an optional compatibility export. Never inline new high-resolution PBR/HDRI/GLB assets. Use checked local assets, checksummed manifests, named relative paths and self-hosted decoders. No API credentials, private Drive IDs, source photos, or large caches in Git.
- Pin Three.js 0.188.0, use WebGL2; no unsupported peer-dependency override or unverified exported add-on names. Verify package APIs via installed source and peer metadata. Use one renderer-owned KTX2 loader initialized through detectSupport(renderer), MeshoptDecoder, optional Draco.
- Favor source-backed physically shaped and beveled hero geometry, metre scale (+Y up), UV0 metric material tiling, UV1 light/AO bakes, transparent provenance and actual collision/support. No fake universal 2–4 cm bevel: derive size from real join and source scale. Small procedural fixtures are acceptable when accurate; avoid building generic block armies.
- KTX2 UASTC for normals/ORM, ETC1S for color/emissive only; verify linear versus sRGB and actual GPU format fallback. Capture close grazing views. Target draws ≤250, triangles ≤1M, resident textures ≤300 MiB and initial transfer ≤12 MiB at stated quality level; treat failures as open defects, not excuses to erase visible context.
- One WGS84 metric frame for Bund, ferry and Pudong. Do not mix GCJ-02/BD-09 data without documented transform and independent controls. Maintain ODbL attribution and no unlicensed copied assets. Published reference photos are reference only unless rights permit distribution. Separate real geography and authored timing; ferry service times and elevator/ferry compression must be disclosed.
- Stream before thresholds; retain shared visible horizon, release district-exclusive assets after references reach zero. Dispose textures, material/geometry, image bitmaps and worker-owned resources only when not shared. Test route and revisits.
- Inspect actual images for grounding, silhouettes, wetness, artifacts, lighting and spatial consistency. Refuse P0/P1 visual regressions; numerical improvement alone cannot select a scene. Document unresolved gaps truthfully and checkpoint experimental work separately.

## Skills
- .agents/skills/visual-critique-loop/SKILL.md
- .agents/skills/blender-asset-bake/SKILL.md
- .agents/skills/pbr-material-ingest/SKILL.md
- .agents/skills/geospatial-calibration/SKILL.md

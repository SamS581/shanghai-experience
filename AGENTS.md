# Shanghai · Dusk to Neon — integration rules

Read PLANS.md before changing code. Stop after each phase gate until it passes.
Work in isolated git worktrees on named integration branches. Keep main runnable.
No new disconnected experimental overlays. Commit source and verified technical
review atomically; preserve old branches and use only qualified source assets.
Do not weaken or delete existing tests to force green CI.

- Five-act lifelike experience, continuous first-person freedom, minimal UI.
  Build physical architecture/environment first; detailed people/cars later.
  Metric +Y up, 1.65m eye above actual support, unified Bund/ferry/Pudong
  WGS84 frame. No legacyDeckZ, false geographic compression or invented
  sailing times/observation floors. See locked factual decisions in PLANS.md.
- Use Blender 4.3.2 headless deterministic hero GLBs, source geometry/PBR,
  correct UV2/TEXCOORD_1 diffuse/AO baking (no baked camera-dependent glossy).
  No raw JS primitive hero landmarks. Separate measured vs inferred.
- Primary modular dist/app HTTP ESM; pack.py optional lite. Exact compatible
  Three r188/postprocessing/n8ao pins verified locally. PMREM CC0 IBL,
  HalfFloat RenderPass → N8AO → merged selective bloom/SMAA/AgX last;
  3–4 texel-snapped CSM, physical height fog; emitter only bloom,
  no interior PointLight shadows. Exact source/native material integrity.
- Meshopt GLB + KTX2 ETC1S color/emissive only, UASTC+Zstd normal/ORM/lightmap,
  sRGB/linear verified. Two-pocket active/preload streaming, retain shared
  horizon, dispose exclusive resources on release. No raw base64 high-res
  textures. Hard final delivery budgets: <=250 draws, <=1M tris, <=300MiB resident GPU
  textures, <=12MiB initial transfer; actual bearings/elevations <=0.5°
  against verified source frame. Software SwiftShader is NOT hardware FPS;
  target real 1080p iGPU p95<33ms / dGPU<16.7ms.
- Use rights-cleared CC0 materials and audio with exact source URLs and
  checksums, ODbL attribution for licensed geographic datasets. Private Drive
  source/photos/IDs, unlicensed pixels, large builds and secrets never in
  public Git. Archive heavy proofs and exact manifests to private Drive.
- Run npm ci, npm test, npm run build, python pack.py, python smoke.py,
  python verify.py --corner, --shops, full, python ferry-proof.py,
  then python verify.py --development. Require complete evidence and
  green functional CI. Report every overage and every geographic or
  visual defect. A development pass never grants release approval.
  Run python verify.py --release for strict automated checks at delivery.
  Retain independent visual, geographic and real hardware gates.
  Author high-detail source first. Keep shared materials, LOD boundaries,
  compressed delivery, streaming and disposal viable. Optimize accepted
  visuals with matched views. Shipping limits do not restrict offline
  source complexity or block development. See docs/ADR-001-development-measurement.md.
  Inspect actual 1.65m and translated
  1280×720+ screenshots against owner-authorized private references.
  Track real metrics and blockers in docs/REVIEW-XX.md. No claimed
  photorealism from tests, numeric ratios or a hand-picked image.

# Shanghai Dusk to Neon repository engineering guidance

The goal is a source-backed, photorealistic five-act guided walk, with continuous
first-person agency. Quality comes before UI and distribution polish, but no
release may ignore the measured product budget. Read docs/ARCHITECTURE.md,
docs/DECISIONS.md, docs/ROADMAP-IMPLEMENTATION-AUDIT.md, docs/PROGRESS.md and
docs/RESUME.md before changing production assets. On older branches use the
closest applicable existing checkpoint docs; do not overwrite newer work.

- Preserve runnable main. Isolate candidates, record reproducible source,
  calibration confidence, exact baseline hashes, matched actual renders,
  and why a change was selected/rejected. Only source/rights-cleared
  assets in releases. Private source images and large binaries belong in
  the owner's artifact store with hashes, not Git; no credentials or IDs.
- Remain on pinned WebGL2 Three 0.188.0 for now. Use native verified HDR
  PMREM, selective HDR bloom, modern PCF/CSM or SunLight and N8AO when
  tested. Check package APIs before adoption. Never infer real FPS from
  software rendering. Keep source calibration when comparing tone mapping.
- Use metric WGS-84 source frames for real geography. Keep camera yaw/pitch
  and ground support through thresholds. Abridged ferry/lift duration and
  unknown dimensions must be clearly labeled. No unverified coordinate
  conversion, imagery rights or claims of survey-grade geometry.
- Build physically coherent, source-supported landmarks with authored
  bevels, clean recesses, appropriate glTF/meshopt, tiled PBR, baked indirect
  and AO, and spatial LOD. No unconstrained detail expansion or distorted
  photo overlays. KTX2 UASTC normals/ORM, ETC1S albedo/emissive only when
  visual parity passes; self-host decoders; avoid new Base64 asset payloads.
- Prioritize region streaming, shared textures, reference-counted disposal
  and deterministic fallback. Do not unload visible surfaces, a live camera's
  collision support or the shared skyline. Keep near source geometry exact
  and use actual eye-height proof to approve LOD falloff.
- For each change run applicable Node tests and reproducible asset checks,
  plus actual browser checks, source alignment and matched visual comparisons.
  Inspect close contact, grazing surfaces, four moods, silhouettes,
  material response, window parallax, continuity, shadow artifacts and CJK
  signage. Do not confuse zero errors, more triangles or low numeric error
  with photorealism.
- Act 3–4 release triage: run python tools/test_act34_release_budget.py
  and python tools/check_act34_release_budget.py <actual-full-report.json>.
  Passing the gate is eligibility for further visual/hardware review,
  not release sign-off. Targets: 1M submitted tris, 250 draws, 12 MiB
  cold delivery and 300 MiB referenced texture working set; verify physical
  integrated/discrete hardware p95 and mobile controls before claiming FPS.

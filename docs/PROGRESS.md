# Progress · independent coordination branch · 2027-01-01

This record concerns the new Shanghai: Dusk to Neon project, not the earlier Bund project. It is an independent workstream alongside the existing Work/Codex conversation and should be reconciled with current main when that session is idle.

| Phase | Current evidence | Status |
|---|---|---|
| 0 environment and architecture | Existing architecture & ADRs; cloud 9 logical CPUs, ~9.7 GiB RAM, Blender and Node, no CUDA device seen. Five private Drive subfolders initialized. | Prototype architecture established; hardware target not proved |
| 1 five-act greybox | main CP02 includes guided path, timing, controls, preliminary Wukang materials, browser renders; 992 s simulation | Prototype only, geographically compressed, not photorealistic |
| 2 Act 3–4 | New common metric coordinate frame, 263 mapped building rings, 4 hero landmark axes, actual terminal coordinates, reproducible tests | Calibration only; visual asset production and full in-engine review pending |
| 3 other three acts | Wukang early source-inspired prototype; remaining acts schematic | Not at final quality |
| 4 life/audio/tools | Prototype mechanics; Era Lens and source-accurate immersive details incomplete | Pending quality passes |
| 5 performance & free roam | Basic replay; no real GPU timing verified | Pending |
| 6 release | No validated full-quality release | Pending |

## Independent milestone

- Code commit `abdc36f06466cc98a107b61569fd914790bf7da9`, branch `dot/act3-4-calibration`. Main untouched. Eight Node tests pass in freshly rehydrated workspace, including three geographic frame tests. Calibration proves distances and continuity only, not appearance or actual docking.
- Private Drive: `01_research_and_references/Act3-4-metric-reference.png` (source geometry map; not an eye-height render), `05_manifests_and_checkpoints/Checkpoint-Dot-calibration-01.json` (verified hashes for CP01/02 prototype and new map). Preserve the earlier CP01/02 root file locations while the active Work session may reference them. New artifacts belong in the organized subfolders.
- Next: use the metric scene for a shared Act 3/4 two-bank visual comparison, with existing historic and skyline assets assessed against current sources before integration. Distinct from the current Work session's Wukang improvement. Assess actual visual quality with translated eye-height renders. No numerical overall realism score until real images are reviewed.
- Real itinerary issue: the municipal guide currently reports Dongjin ending service at 18:30 from East Jinling Road. See calibration notes for tradeoff between true route and 19:15 scripted time. Do not silently misrepresent the actual timetable.

## F02 · ferry terminal independent candidate (not promoted)
- Authored the mapped Jinling approach, recessed bilingual gate hall, covered articulated gangway and Dongchang terminal landing with east-side skywalk context. See [F02 source register, limitations and verification](FERRY-F02.md).
- The 59.046 m west and 61.850 m east local routes preserve the F01 geographic chord and authored 82 s crossing. Both present a 1.65 m native floor-supported viewpoint; no surveyed terminal grade or real-life accessibility determination.
- F02 is a distinct optional review only: no change to default tour, F01 vessel model or main. It requires its own coherent two-bank visual integration and contemporary vessel/berth reference before permanent selection. The target visual-quality bar is not yet met.
- Verified 15 Node tests, 1,455 native floor-support rays, 1 mm deck seams, stage/bridge interlocks. Owner-private compiled review archive preserved in Drive (8,338,551 bytes, checksum in F02 report). These are engineering gates, not visual acceptance.
- Actual lite browser visual disposition: west hall + gangway visible against existing city; isolated Dongchang translated views show modeled terminal, but integrated Dongchang frontage is occluded by an existing CP1424 city proxy. Do not select full integrated result. Fix precisely overlapping city geometry rather than warping terminal/location; distinct access point is preferable to claiming a nonexistent reconstructed connection. Navigation interlock passed on actual browser state (41 s afloat, 82 s east, 21 m native-supported east walk).
- F02B precisely removes only the duplicate mapped Dongchang ferry-building proxy from the exact city asset: 22 triangles of 17,153 in one shared material, no ambiguous boundary faces; all other triangles/attributes/geometry unchanged. Two actual corrected integrated east views and pixel-identical west gangway prove the bounded correction. Still an explicitly optional CG terminal candidate, not final scene quality. F02B private proof archive and compiled review stored by milestone name.
- F02B exact source/visual artifact manifest is `05_manifests_and_checkpoints/Checkpoint-F02B-terminal.json`, 4,533 bytes, SHA256 `e0200ff6ae11a3e02d79cd9e2ca8979c10a6a4600959e05f74f220eba52bc297`, owner-private Drive readback verified. Standalone `?repair=1` runtime proof, `04_visual_proofs_and_renders/F02B-standalone-proof.json`, 3,510 bytes, SHA256 `9c730fc417a07919d219717c5adbf072df5025a8468eaeb11f9d50ac54287e9a`: no page errors, failed or external requests. Its corrected images exactly match the two earlier repair renders.

## F03 · Bund to Jinling geographic connector candidate

The mapped route and continuous candidate now span 611.619m from the root V11 endpoint to the exact F02 west arc zero, preserving a literal map route to the actual shared OSM gate separately. Two short authored ties are explicit rather than implied geographic survey. Added OSM/primary-source-informed granite terrace, rail/lighting, CC0 small-twig 3D foliage, and the distinctive 49.8m Gutzlaff Signal Tower exterior. Native support passed 7,344/7,344; actual browser advanced to the F02 seam with 0.35m lateral preserved. This is a separate optional research candidate, not final photorealism, real access validation or source survey. See FERRY-F03.md for exact integration API and limitations.
- F03 exact source artifact manifest: 05_manifests_and_checkpoints/Checkpoint-F03-connector.json, 4,691B, SHA256 e1ef78dd45b6b49309147c12a4f5d66150dc438ec5db23ec94f03ee23044b23d, owner-private verified. There is also a separate 2.22MB CC0 derivative texture pack for root imports, named Shanghai-F03-texture-pack.zip.
- F03B candidate adds optional No.1 Asia Building and No.2 Shanghai Club exact map footprint/front edges with physically modeled distinctive source morphology. Three matched eye-height actual browser comparisons support the architectural change but not final photorealism. New connectorToTerminalJoin projects the true endpoint's lateral position into the first F02 segment without snap; rejects when the world position would land behind its segment. Full 23/23 Node tests.

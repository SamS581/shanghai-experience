# Photorealism roadmap reconciliation — January 1, 2027

Review of the complete owner-supplied *Shanghai Experience Photorealism Roadmap* (engineering audit of main at 3b64be7). It correctly identifies the production ceilings. The audit predates most Act 3–4 calibration-branch work; it is not evidence those fixes are absent in the current candidate. No private document identifier or unlicensed photo is committed.

## Decisions for current work

- Static HTTP, self-hosted codecs and streaming assets are production primary; offline single-HTML is a lite review only. Keep existing playable checkpoints recoverable. The independently verified foundation branch cc7a0e3 is the basis for merging this delivery architecture with the source-qualified Act 3–4 slice. No simultaneous duplicate high/low geometry.
- Retain WebGL2 pinned Three 0.188.0, actual verified PMREM, linear HDR bloom, N8AO and scoped cascaded shadow comparisons; use AgX only after matched four-mood visual/exposure comparison. Do not switch a calibrated sky to a new transform on faith.
- Keep commercially viable licensed OSM/Overture sources and measured hero dimensions, avoid noncommercial GBA redistribution and unlicensed photos. Use original private photo sets only for evidence unless derivatives are cleared. Mesh-first physical scene; no full-city fixed-light splats.
- Preserve exact WGS-84 ferry chord and footprint/route support (no invented geographic adjacency). Label the 75–90 s crossing and 15 s lift as narrative compression. Dongjin cutoff is independently verified, so prefer an 18:15–18:25 boarding label over presenting the brief's 19:15 as literal schedule. The afternoon-to-night visual progression remains an authored lighting arc, not real-time clock.
- No new broad primitive/detail pass until streaming and LOD address the actual scene cost. Source-backed hero corrections are allowed only in bounded replace-not-add modules. Favor authored bevels, tiled PBR, true recesses and baked AO over new disconnected geometry; do not arbitrarily apply 2–4 cm bevel to every feature or bake direct-light shadows into a relightable scene.
- Explicitly separate research artifact, technically passing candidate, visual selection and production release. Use representative eye-height and lateral views, close contact, grazing normal maps, all four moods, skyline alignment, signage, shadows and reflection quality. Isolated improvement or software CPU frame time is not release evidence.

## Audit crosswalk

| Roadmap phase | Current state / remaining prerequisite |
|---|---|
| 0 | Foundation HTTP/ESM and Meshopt+KTX2 smoke verified separately; pins present. Bring primary production path together, run exact asset/decoder, no-error and budget checks. New fail-closed full-scene budget gate in tools/check_act34_release_budget.py. |
| 1 | V30 physically scoped PMREM, native HDR selective bloom, N8AO/cascaded sun experiments and source sky. Full-scene lighting still too dark/empty in portions; independent contact, all-mood and tone-map comparison before promotion. |
| 2 | HR2 KTX2 native stone runtime verified; immutable shared texture keys plus private V18 crowd KTX2 and staged skyline prepared. Actual parity, per-role compression, near window depth and macro-wear remain. Avoid adding WebP data URIs. |
| 3 | Actual unified source geometry, WGS-84 connector/ferry, measured ferry terminals, native hero meshes, clean source-informed heritage/Palace/Peace. Legacy main still differs. Missing Acts 1,2,5 quality; no global release. Close architecture already overdrawn, consolidate with spatially bounded LOD and meshopt. |
| 4 | V35 wet paving and water F10 optical candidate, source-qualified rail, real lamp design, canopy and crowd studies exist. Near-scene lighting, varied pedestrians, practical reflection, vegetation and audio still unfinished; avoid repeating identical people/far hidden detail. |
| 5 | Staged skyline upgrade native tests pass; real HTTP/native browser comparison pending, district disposal and two-pocket accounting unproved. Archival lens clearance and physical-hardware sign-off still pending. |

## First production gate: live measured bottleneck

V39 actual three full-camera frames had 6,642,534–6,764,581 triangles and 856–980 draws. Cold HTTP declared lengths total 37,497,012 bytes. Compared with the existing 1M/250/12 MiB targets, this is up to 6.765× triangles, 3.92× calls and 2.98× first load. Referenced texture-source/sampler estimate 138,817,513 bytes is not measured resident VRAM. **Do not promote this candidate or call the slice photorealistic.** The release-budget tool independently rejects all three actual frames and cold HTTP. It cannot certify hardware or visual release even on a pass.

## Ordered engineering priority

1. Validate the exact staged skyline and transaction/fallback on actual cold browser, then split unrelated near, east, ferry, heritage and optional assets into separately loaded bundles. Start with visibility/route support preserved. Audit bytes and checksums via actual requests, not proxy ZIP size. No visible horizon or collision unload.
2. Instrument real render-pass contributions and individual scene clusters at matched fixed and translated poses. Cull only spatially irrelevant fine geometry, retain shared low silhouette, make near/far LOD material+geometry plans using actual visibility tests, not guesses. Preserve exact near surfaces. Batch repeated furniture/rails/facades with per-object frustum culling. Target <=1M submitted tris and <=250 calls, not merely object count. Compare identical views; reject visible holes, geometry shifts or detail loss close to the eye.
3. Evaluate exact KTX2 crowd parity, scoped spatial crowd cost and reuse; no new variants before cost/quality pass. Reuse street/terminal common texture sources and runtime codec singleton. Different sampler keys must remain distinct. Validate actual format, byte cost, device fallback and disposal during repeated threshold transitions.
4. Once above structural gates pass, use representative Act 3+4 full-scene visual critique to select precise architecture, wet ground, natural sky, shaded contact, realistic water and moving life improvements. Then extend the proven approach to Acts 1,2,5. Do not mark any phase complete because a narrower prototype passes.

Preserve the user's broader full five-act journey, visual realism and smooth controls. This is an implementation correction to the ongoing work, not a change of project scope.

Additional conservative texture gate: V39 entire scene referenced inventory
is 726,881,565 bytes (~693 MiB), over 2.31× the 300 MiB target. It includes
duplicate, hidden and unuploaded references, so it is not resident VRAM.
The 138.8 MB texture-sharing subset is not the entire scene. For promotion,
measure actual live working set and allocations on a real device; the
current full-inventory budget gate deliberately fails conservatively until
streaming removes irrelevant references. A partial three-camera run is also
rejected if any required baseline view is missing.

# Phase 1B · Native district lifecycle and source-relative material calibration

Integration lineage `dot/phase1-shared-light`, parent exact
`331411b026484123aa11b4688dffa75b43067d4c`. Phase 0b merged into main
`20bc14763e60aebdb894b165b83f3e6ce89ee22c`, hosted run 53300635104 green.
The prior Phase1A physical renderer and all functional/strict delivery
assertions remain. This is a development checkpoint, not a release pass.

## Shared native asset ownership

Reuse the previously verified content-addressed lease coordinator from
`dot/act34-streaming-foundation-v1` (source only). The modular HTTP app now
has a deterministic pocket manifest: active district and next directional
district, shared horizon lease, exact payload sizes and SHA-256. A retained
lease keeps shared dependencies alive even while superseded work is
cancelled. Failed SHA, staging or readiness cannot publish a replacement.
Backward walking switches the preloaded neighbor after a 0.35 m movement
hysteresis. Retired exclusive geometry/material/texture objects are
explicitly disposed; dynamic CSM and bloom references unregister.

The first actual authored example replaces precisely 33 Wukang spandrels
and their original trim batches while retaining the other street geometry,
collision surface and shared horizon. It uses exact Meshopt GLB and UASTC
UV2 sidecar from the native asset pipeline, not a flat replacement picture.
A complete legacy fallback remains visible while data fetches and uploads;
no hero data is required for the default build. This Wukang detail is an
optional proof (`--stream-arcade`), not a newly selected production facade.
The other four native district manifests remain empty; the full legacy
world is not yet a streamed high-detail city. That work belongs to the
next metric environment phases. The real source pilot verifies the shared
loader lifecycle, not memory bounds for a fully populated city.

Actual software WebGL2 controller replay: 10 settled 1280×720 views across
all five stops and observation gallery, then reverse to the starting pose.
The 1.65 m support is unchanged (legacy observation glass still 1.655017 m,
a known release defect). The source-native model posts 33 placements,
two instantiated zone batches, five visible BC7 slots. The shared horizon
identity is unchanged. The GLTF source/clone texture ownership captures six
texture disposal events, one geometry and one material, exactly matching
all acquired source handles including the linear sidecar. Actual BC7
resident estimate 6,990,640 bytes with model, 0 after retirement, identical
on revisit. Two verified fetch/decode generations, the first retired;
starting and final JPEGs byte-identical (SHA-256
`83385717c3c89fa985ab4d7b5ede56e877db9e3ccfaf009a9b766a3949a364f3`).
The matching Bund, ferry and Yuyuan reverse images are also identical.
Global legacy texture counts still grow as old content first becomes
visible; the actual optional authored payload releases its compressed
allocations. No claim of zero memory leaks for the future full city.

## Physically meaningful base-color fix

The Phase1A native arch material multiplied the dark CC0 white-plaster
scan by the independent authored stone factor. Its source median linear RGB
(.27050,.24620,.19807) multiplied by (.620,.515,.400) produced approximately
(.168,.127,.079), much darker than the surrounding stone. Calibrate the
source texture's linear median to the existing authored target before
encoding, with an explicit neutral baseColorFactor; retain high-frequency
material grain, normal and roughness, AO and indirect. The target is
artist/source-relative, not a measured absolute reflectance. Per-channel
clipped fractions 0.1658%, 0.0092%, 0.0010% (all <1%); the tool refuses
larger clipping. No private pixels in the asset. The unchanged native mesh
and UV2 texture remain in the exact Blender pipeline. The calibrated
Meshopt GLB and KTX2 sidecar reproduced byte-for-byte twice:

- GLB 3,215,380 B SHA-256 `4f1bd446772bf6201e0f3fc87a23023444f797e92ee25b1010ebfd1866e2a0e8`
- indirect KTX2 378,980 B SHA-256 `095223625ad1bc0c647b67099b19a77b33aff7f29a3f1cd24206de9f49b8f0f5`

Six actual close and translated day/dusk/night captures (two positions) pass native UVs/format, 1.65 m support, genuine emitter and GL checks. Matched captures visually confirm the stone spandrels no
longer read dark brown against the adjacent pale piers. Actual nearby
geometry and texture remain comparatively simplistic, and the particular
CC0 plaster is not a survey of Wukang masonry. Keep this as an authoring
pipeline qualification, not a Phase 3 selection or claim of photorealism.

## Lighting and delivery checks

Only explicit lamp, fixture and genuinely illuminated room materials enter
selective bloom. A test exposed the genuine ferry lamp as untagged; tag it
without multiplying the standard material's base color. Ordinary materials
stay below the high-HDR threshold. On dynamic retirement, preserve the
original callbacks/defines and remove CSM and selection ownership. This
also prevents retained shader/material references on district revisits.

| Actual optional scene lifecycle sample | Observed |
|---|---:|
| Views | 10 |
| Peak draws (all passes) | 504 |
| Peak triangles (all passes) | 4,343,521 |
| Peak estimated texture allocation | 267.97 MiB |
| Initial transfer (Resource Timing estimate) | 12.48 MiB |
| Peak legacy proxy bearing error at sampled Bund station | 93.404° |

These are software SwiftShader results, not measured hardware FPS or total
GPU VRAM. Release caps remain mandatory; the large native master stays
intact for authoring. The actual geographic error is from the old generic
skyline proxies, not accepted source geometry. Phase 2 must address it.

Local Node 33 tests and Python 8 tests pass; original test assertions
preserved. Full hosted development sweep verified below.
Actual moving-camera shadow-grid proof below passes; full hosted branch CI
verified. Main PR integration remains pending. Do not equate passing tests with a visually finished city.

## Private recovery evidence

- `Phase1B-calibrated-native-payload.zip`: 3,361,499 B, SHA-256
  `812e87ad55618203d4fc874ffca384a48c785f250eb53520837abfd2300c3d49`.
  Contains the compiled model/sidecar, calibration and exact file manifest;
  restore the unchanged editable source from the Phase1A manifest if needed.
- `Phase1B-stream-native-visual.zip`: 5,085,731 B, SHA-256
  `5b7c0b2e2acd29da4ed0ed6d040c1045fe99631efc1035697e6d0d8cba479fcb`.
  Contains actual route/revisit frames and six material views/reports,
  comparison plates. Owner-only private Drive, no public asset pixels.

## Final exact runtime replay and CSM stability

The complete stream replay reran on the final `60ff09d` runtime. All ten
JPEGs matched the prior ten byte-for-byte, including the two opposite
traversals and original start/return. The occupied BC7 estimates were
exactly 6,990,640 bytes, then zero through seven distant poses, then
6,990,640 on preloading/revisit; owned event counts and genuine emitter
checks all passed. Native resource disposal is proven for this example,
not asserted for unbuilt districts. Both primary HTTP and optional offline
start/drift/postcard/ferry/lift/unlock smoke checks passed.

The default shared engine was also rendered at 18 actual 1280×720 poses:
Wukang and Bund, day/dusk/night, original pose, 0.1 mm lateral and 25 cm
lateral translations. All three 1536² cascade world projection matrices
kept their orientation, and X/Y shadow texel origins moved only integer
texel steps (max numerical residual 7.77e-11 texel). The submillimetre
whole-frame RGB MAE ranged 0.0187–0.1818/255. No arbitrary screen-camera
rotation or alternate render pipeline. All image captures passed actual
1.65 m support and clean WebGL, half-float, PMREM, contact shading and
emitter checks. This is finite translated proof, not a claim of zero
shadow crawl on all hardware or moving routes.

| Default 18-view sample | Result |
|---|---:|
| Draws, maximum | 474 |
| Triangles, maximum | 1,511,181 |
| Estimated textures, peak | 251.97 MiB |
| Initial transfer (Resource Timing estimate) | 8.50 MiB |
| Legacy proxy bearing error, maximum sampled | 93.404° |

The raw images are correct 1280×720. The separately generated true-aspect
contact sheet supersedes the earlier montage's stretched thumbnail layout;
there is no change to the original frames. Review shows stable shadows,
more physically readable light, but generic Bund architecture and skyline
still deeply synthetic. This foundation is ready for source-authored
metric districts following hosted verification, not release selection.

Final private proof files, all independently verified owner-only:
- `Phase1B-final-stream-60ff09d.zip`, 1,968,229 B, SHA-256
  `b5d88de2547ef6c9dd6c1acfeac4f6b31a9ab080c0776b22b86a5555ec1088dc`.
- `Phase1B-shadow-stability.zip`, 19,646,029 B, SHA-256
  `6b3809186153a7f88560aa9610d489ed1718d31d6cc35636531694838cfd54de`.
- `Phase1B-shadow-contact-true-aspect.jpg`, 763,953 B, SHA-256
  `835f013c86267edc01c13dd4de46e6f46ec87d99e5529072f1aa40cb39b0e9a1`.
- `Phase1B-HTTP-default.zip`, 8,064,709 B, SHA-256
  `a23322447ca02f2913dd6fe94339d783fb09a4c558dff871eaf3ec550388bb6e`.

## Hosted development gate and next source work

Exact runtime commit `60ff09d661c35bfc9df80a97f031a3ad69f6322c`, branch
`dot/phase1-shared-light`, [Tour checkpoint 53302675213](https://github.com/SamS581/shanghai-experience/actions/runs/53302675213)
completed successfully at 13:26 UTC. All 33 Node + 8 Python tests, original
functional suite, decoder proof and 120 actual full-route native renders
passed development with zero measurement errors. Peak draws 724; peak
triangles 1,645,103; CDP initial transfer 8,504,083 B (8.11 MiB).
Release is still blocked in 120/120 views (42 triangle overages, all
120 draw overages, nine support mismatches and actual geographic defects).
Full texture peak/angle detail retained in report once workflow retention
is enabled; the observed local peak above is an estimate, not hardware VRAM.
Phase 1 **development** shared renderer/asset-lifecycle qualification is
complete, pending integration PR. Full geometric and visual qualification
remains the purpose of Phase 2/3; no production-quality city claim.

Read-only Phase 2 source preparation (no scene production before phase gate):
Python DuckDB 1.5.6 successfully queried the official pinned
[Overture release](https://docs.overturemaps.org/getting-data/duckdb/)
`2026-12-16.0` directly from S3 with a feature bbox around the Bund and
Pudong (121.475,31.215,121.520,31.263). The STAC release index returned
HTTP410 so the direct ODbL partitions were used. 73 water features and
217 building parts validated unique IDs, valid geometries and non-null
source provenance. The native source contains four pertinent parent
building-part groups at the real tower locations, with 16 / 12 / 56 / 7
parts and tagged maximum heights 630 / 492 / 468 / 420 m (Shanghai Tower,
SWFC, Pearl, Jin Mao respectively; compare actual published dimensions).
These are OSM-contributed geometry, not independent surveys or visual
coverage. Full footprints/roads still pending. Archive
`Overture-2026-12-16-Shanghai-water-and-building-parts.zip`, 310,325 B,
SHA-256 `015a8e106229b8014973c50de73da6fa7c7c050a8b191c847a3838caad3a85fd`,
verified owner-only private Drive research. Attribution per [official guide](https://docs.overturemaps.org/attribution/): © OpenStreetMap contributors,
Overture Maps Foundation, ODbL 1.0; original per-feature sources preserved.
No map geometry has yet been promoted to the world.

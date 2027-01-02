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
preserved. Full hosted development sweep following integration required.
Phase 1 exit also requires actual moving-camera shadow-grid proof and
review of retained integrated visuals, not simply passing unit tests.

## Private recovery evidence

- `Phase1B-calibrated-native-payload.zip`: 3,361,499 B, SHA-256
  `812e87ad55618203d4fc874ffca384a48c785f250eb53520837abfd2300c3d49`.
  Contains the compiled model/sidecar, calibration and exact file manifest;
  restore the unchanged editable source from the Phase1A manifest if needed.
- `Phase1B-stream-native-visual.zip`: 5,085,731 B, SHA-256
  `5b7c0b2e2acd29da4ed0ed6d040c1045fe99631efc1035697e6d0d8cba479fcb`.
  Contains actual route/revisit frames and six material views/reports,
  comparison plates. Owner-only private Drive, no public asset pixels.

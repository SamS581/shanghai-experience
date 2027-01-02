# Phase 0b · native measurement checkpoint

**Development evidence complete locally. Hosted confirmation pending. Release blocked.** Keep the validated Phase 0a baseline on main. No geometry or lighting
promotion. Integration branch `dot/phase0-v2-native-gates` starts at
`9cf81adc8d367487977e7aeadf8b03322176215f`. Only the pinned dependency
files, ignores, HTTP/ESM build, smoke, loader and codec tools come from
`cc7a0e3a07e1f37d269749033b73f975e24bb84f`. The merged JPEG fix,
PR/main/consolidation triggers and all original tests remain. The push
trigger also covers this integration branch. The larger timeout accommodates
software rendering. Development measurement is mandatory and reports release failures
after writing the full sweep. No new private photos or extended captures
are included in the hosted artifact.

## Local replay

Node 24.24.0, Chromium 158.0.8127.0 with SwiftShader, localhost. Hardware frame times unknown.

1. `npm ci`, `npm test` (25/25 including all prior 21), `npm run build`,
   `python pack.py`. Packed SHA-256
   `f1a5714209740554a8a1c494101f6b99fe4dc3616c9ad3850d271e4ee071a425`.
2. `python smoke.py` and `python smoke.py --offline` passed. Corner (4),
   shops (5), default route (8) via verify.py and ferry-proof.py (6) passed.
   The eight legacy route JPEGs match byte-for-byte against the same pins
   before adding instrumentation. This tests rendering parity. Geographic accuracy is checked separately.
3. Follow the workflow's decoder step with the checked KTX 4.4.2 archive.
   The local 2,612-byte GLB exercised EXT_meshopt_compression and
   KHR_texture_basisu, compressed BC7 upload, one draw, two triangles,
   both color regions and local WASM. This fixture only checks decoder readiness.
4. `python -m unittest tools.test_phase0` (5/5).
   `python verify.py --extended` on dist/app writes
   `review/phase0-v2/report.json` and one 1280×720 JPEG per entry.
   The three manual dial settings are Afternoon, Golden dusk and Night.
   Ten groups × four route positions × three states. The fourth pose
   targets oblique or grazing detail. All poses use goto, legal route
   offsets, regular camera, scene update and renderer with a frozen clock.
   Crossing samples are at 41 s of the legacy 82 s animation. This is
   diagnostic coverage of the blockout, including the folded crossing.
   Its geography, observation floor and sailing time remain unapproved.
5. After the owner workflow update, the same stored 120-frame measurements
   passed the development evidence checks and failed release. Both decisions
   report exactly the same 66 defective frames. Commands are
   `python verify.py --development` and `python verify.py --release`.
   See [ADR 001](ADR-001-development-measurement.md). No release claim.
6. Hosted Phase 0a push and PR passed. This independent functional workflow
   is unverified at authoring time. A green earlier workflow is insufficient.

## Observed limits

The strict browser run exited 1. Of 120 frames, 66 failed at least one
gate. Overlapping failures include 42 draw counts, 27 triangle counts,
9 support heights and 12 skyline frames. There were no captured
console, request, page or WebGL errors. The final cold-transfer rule
also checks both entry paths and was replayed on the recorded requests.

| Subject | Views | Draw range | Triangle range | Failed views |
|---|---:|---:|---:|---:|
| wukang | 12 | 159–222 | 730,394–797,776 | 12 |
| yuyuan | 12 | 216–229 | 518,860–809,584 | 0 |
| bund | 12 | 258–520 | 530,614–1,000,318 | 12 |
| ferry | 12 | 193–229 | 520,834–584,262 | 0 |
| lujiazui | 12 | 165–188 | 425,718–492,354 | 0 |
| observatory | 12 | 331–344 | 558,386–561,218 | 12 |
| river | 12 | 79–296 | 168,170–547,814 | 3 |
| heritage | 12 | 81–285 | 232,146–539,410 | 3 |
| arcade | 12 | 156–220 | 720,578–797,772 | 12 |
| deck | 12 | 298–316 | 543,718–546,586 | 12 |

The CDP cold load with cache disabled received 2,835,874 encoded bytes
including headers across the document and tour.js (limit 12 MiB). The
browser's separate Resource Timing transfer estimates include approximate
header charges. CDP loadingFinished is authoritative here. Texture objects
started at 36 bytes of placeholder images, reached 113,068,832 after
the first draw and peaked at 132,030,772 bytes (limit 300 MiB). The review
observes WebGL creation-time bindings, storage, image replacement, mip
generation and deletion. Counts include shadow and reflection textures,
array layers and cube faces. DEPTH_COMPONENT24 is costed at four bytes per
texel. Estimates exclude renderbuffers, buffers, alignment and driver
overheads. Before/after snapshots cannot prove a short-lived intra-frame
peak. Unknown allocations, absent telemetry and mismatched draws fail.

Each ordered pass is a contiguous draw sequence by actual framebuffer.
Repeated names indicate resumed targets. Native submissions including
instances are checked against Three counters reset only before the outer
render. At s=320.5 in afternoon, shadow target0 contributed 45 draws,
canvas segments 125, wet reflector target2 115, river target4 235 in
two visits. Total 520 draws and 1,000,318 triangles. Counting only the last
canvas segment (102 and 209,078) would hide this defect. The caps are
250 and 1,000,000, with 650,000 triangles for Act 1. A visible downward
mesh hit checks 1.65 m to 1 mm. Observatory glass returns 1.655017 m
at three positions while the solid floor returns 1.65 m.

## Geographic and visual comparison

The four native instance top centres are projected through the actual
camera and reconstructed from screen x/y as bearing and elevation.
Compare to the east/south axes and heights of reference/bund-frame.json
with the camera transformed through fromWorld. Angles wrap at 360°.
The four legacy tags identify provisional counterparts by role and height.
The 381 m stack is only a suspected Jin Mao proxy. The Pearl tag uses
the mast top. These are projected control points, without pixel segmentation
or proof of unobstructed visibility. Missing and off-screen controls fail.
The frame itself still needs independent physical survey holdouts.

| Proxy | s=320.5 bearing error | Elevation error |
|---|---:|---:|
| SWFC | 67.647° | 8.488° |
| Pearl | 91.491° | 1.041° |
| Shanghai Tower | 67.812° | 10.932° |
| Jin Mao candidate | 82.144° | 5.737° |

All four miss 0.5° across the three translated skyline stations.
The grazing shot also clips three tops. Do not fit a camera rotation
to absorb the old folded horizon. The following comparisons use private
plates for qualitative identity checks. Viewpoints and exposure differ.

- Wukang's curved nose and arcade read clearly. Against CC0 Wukang Mansion
  photos from May 2025 and April 2026 the bays repeat too uniformly and
  the masonry and glazing lack tonal depth.
- Yuyuan has repeated towers, empty shore and a regular bridge waveform.
  [OSM way 62072384](https://www.openstreetmap.org/way/62072384) v16
  records an irregular 97.18 m path. The mapped pond spans about 53×54 m.
  This is map evidence only (© OpenStreetMap contributors, ODbL).
- The CC0 Bund panorama of 2026-04-17 separates the Pearl, financial
  centre and tapering tower against a layered bank. The app stacks towers
  along the walk and washes out the reveal. West-side columns and dark
  windows repeat throughout, missing the individual porticoes, deep
  openings and upper setbacks visible in the CC0 Bund 18 and North
  China Daily News references.
- The cabin and open deck are legible. The roughly 25 m long, 8.8 m
  wide hull proxy conflicts with the [reported 27 m by 10.6 m electric
  vessel](https://www.zgsyb.com/news.html?aid=688752). Reference register
  only, no matched interior photograph.
- CC0 April 2026 IFC and Shanghai Tower views show articulated crowns
  and varied illuminated elevations. The app repeats a dark slab family.
  The observatory has a sparse void and exposed perimeter. A matched
  interior photo comparison is still needed.

## Development exit and release backlog

Phase 0 needs a green hosted functional checkpoint and reproducible,
complete measurements. Preserve these open defects throughout authoring.
First establish a source-proven visual target. The following are delivery
work items once a compelling reference exists.

1. Inspect nested reflector and river draws against the actual visible
   projected water footprint. Reuse only identical camera/clip/light
   results. Require full matched pixel and reflected-silhouette checks.
   Batch repeated opaque static details by compatible material and spatial
   cell. Retain each visible silhouette and all required shadow casters.
2. Split oversized Wukang instance bounds by cell. Test light-frustum
   culling and conservative shadow proxies against the same corner,
   arcade and grazing views. Check both triangles and extra batch draws.
3. Align the glass support and controller floor. Investigate the native
   tower identities and metric anchors jointly with both banks and route
   constraints. Resolve the geographic blocker in a separately reviewed
   plan before changing any physical layout. Do not mark off-screen or
   uncertain points as passes.
4. Re-run every gate, inspect private comparisons and require hosted
   success before delivery. No production selection or hardware claim.

### Hosted follow-up

Run 53296845953 completed the build, original checks, codec proof and
120 draws of the route harness, then failed at verdict dispatch. A nested
CDP callback shadowed the verdict writer. Renamed it and pinned the
binding with a regression test (6/6 local). Thresholds and evidence rules
are unchanged. A fresh hosted run is required.

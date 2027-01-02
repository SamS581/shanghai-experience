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

### Independent portability checkpoint 01

Reused the owner's detailed CP1424 geometric east bank as a separate private, metric real-time skyline candidate. 1,024 source objects, 236,395 faces, 107 material primitives. The compressed model is 10.43 MB; eight fixed and translated view comparisons on each of three variants passed. Actual frames expose the remaining blur, blank contextual facades, vegetation and sky/water quality issues; no photorealistic acceptance. The actual prior native Blender and browser comparison is in the private Drive proof. See [portable skyline notes](PUDONG-WEB-PORT-01.md) for reproduction. Root is also coordinating an independent ferry/terminal branch and heritage workstream; preserve main throughout.

### Actual night sources and material trial

Five CC0 original source photos acquired/verified, three train and two whole-photo reserves. Pose fitting failed physical plausibility, so no whole-photo projection was selected. Source-color emissive material trial and actual source Citi panel applied to the metric geometry; still a visibly synthetic night scene. See [night-source register](PUDONG-NIGHT-SOURCES-01.md) and [material experiment](PUDONG-NIGHT-MATERIAL-TRIAL-01.md). This remains separate from playable main. Continue using actual whole-scene view comparisons and source-supported close-detail assets.

### Physical waterfront + blue-hour/night v3

Six source-specific facade charts replace generic windows on the four distinctive
south-bank towers; the museum's published mirror-hall dimensions and mapped
Convention Centre globe arcs now have actual physical 3D geometry. Source
preserved 92-tree layout with instanced finer foliage; Pearl shaft treatment,
new wave normal field and real reflection with controlled bloom. Five actual
night views and four offline day/dusk/night/translated views worked without
browser/network errors. Visual progress is clear relative to earlier trial but
the wider skyline and nearby environment remain synthetic. See
[Pudong physical waterfront v3](PUDONG-PHYSICAL-WATERFRONT-V3.md) and private
`Checkpoint-Pudong-physical-waterfront-v3.json`. This is diagnostic only,
not the integrated tour. Independently verified heritage v2
`816bd93b6c6ed43305e19b347f44d0aee7134d85` materially differentiates Peace/Bank/
Palace with source-based geometry and wet-stone reflection; keep its main
unchanged and continue the source-supported Customs/adjacent frontage.

### Act 3–4 joint metric diagnostic 01

Integrated pinned heritage v2, ferry F01, Pudong waterfront v3, 119 mapped
context buildings, a provisional textured deck-edge rail/seawall and two
reflection passes with explicit recursion protection. The dated intermediate
corrected scene rendered eight human-eye-height positions without errors
including translated ferry and both banks; exact extracted local-server
package passed all eight views with no browser errors or failed requests.
The first awaited-material package render fixes the previous untextured pavement initial frame. See
[Act 3–4 joined diagnostic 01](ACT34-JOINT-DIAGNOSTIC-01.md). This is an
inspection candidate, not an accepted photorealistic slice or completed
walkthrough. Full-close-context and actual boarding remain unresolved.

### Pudong architectural registration candidate
Reconstructed Shanghai Tower with the architect's taper/twist parameters and
re-registered four major tower axes to mapped footprints and published heights.
1,430 native objects are unchanged. Thirteen diagnostic and six conditional
photo-pose WebGL captures passed; independent pose results were mixed and
night glass appears too dim. The new model is optional, not selected. See
[Pudong architectural registration](PUDONG-ARCHITECTURAL-REGISTRATION.md).
The private artifact manifest is Checkpoint-Pudong-architectural-heroes-01.json.

### Pudong source-light, atmosphere and day material balance
Eight geographically gated local night material groups with actual depth and
source facing tests, 26,818 + 13,730 source pixels from two CC0 photographs;
directional sky fit and animated wave study; independent geotagged day geometry
check with mixed anchor/holdout results. Day color fitted to 11 visible
material groups using a new CC BY photo and actual same-pose WebGL output.
The broad scene still CG, especially northern geometry and foreground, and
all modes remain optional pending independent visual validation. See
[Pudong source-light study](PUDONG-SOURCE-LIGHT-AND-ATMOSPHERE.md). Private
manifest Checkpoint-Pudong-source-light-atmosphere-01.json.

Independent clear-sky 2025 daytime reference (Ernest Jourdier, CC BY 4.0)
original hash verified, reserved from the 2024 material fit. Pose not fitted.
Source register and private Checkpoint-Pudong-independent-day-01.json support
the next independent color/geometry validation; no render improvement claimed.

### Act 3–4 combined roam diagnostic V7

The exact V6 source-derived heritage joint and improved east-city source-light model are combined in a separate playable diagnostic. Actual browser traversal covered 243.0675 m, preserving free look and 1.65 m eye height; the ferry supports local movement throughout its authored 82 s crossing. Both boundary tests passed and the whole run was offline. The blue-hour palette uses measured colors from a clearly attributed reference, not a projected photo. See [integration notes](ACT34-UNIFIED-V7.md). Private Drive 03_compiled_builds_and_bundles/Shanghai-Act34-Roam-V7.zip, 04_visual_proofs_and_renders/Shanghai-Act34-Roam-V7-Views.jpg and 05_manifests_and_checkpoints/Checkpoint-Act34-Roam-V7.json. Not a complete tour or quality gate: the ferry/piers aren't joined, geometry, surfaces, city context and living detail still visibly look synthetic. Keep prior main playable.

### Independent level-camera quality gate

A new reserved whole-photo night/day landmark pose study incorporates real horizon/vertical cues. The geometric fit is still mixed: architecture improves withheld Jin Mao and slightly improves Shanghai Tower in the night view; daytime Shanghai Tower withheld roof error worsens from 5.51 to 12.04 px. The day camera reaches its permitted position bound. Do not select either fitted view as physical calibration for texture projection. See [level pose audit](PUDONG-LEVEL-POSE-AUDIT.md). Private proof and manifest: Pudong-Level-Pose-Audit-01.zip and Checkpoint-Pudong-Level-Pose-Audit-01.json.

### China Financial Information Center surface study
The formerly generic box receives an optional reference-conditioned dark jewel/triangulated light pattern on unchanged native geometry. The dimmed V2 candidate is recognizable under both conditional source-camera poses but does not pass a photorealistic or exact silhouette expectation. Remains opt-in via ?cfic=1. See [study](PUDONG-CFIC-STUDY.md); private proof and manifest accompany code.

### V8 western frontage candidate
The exact final heritage V7 branch is imported as the default in a separate V8 roam diagnostic (not main). This replaces four generic western frontage volumes with a more source-accurate post-renovation building and varied historic elevations. The old V6 geometry remains an explicit comparison. Agent branch passed 22 automated tests, three pair renders and joined native route. Root 17 tests pass; final independent root comparison and extracted-package input audit underway, so no photorealistic acceptance. See [V8 notes](ACT34-ROAM-V8.md).

Root V8 three actual matched pairs pass (6 renders, no failed/external requests or browser errors); no added wash, shape correction selected in experimental V8 only. Exact extracted software input smoke needs completed displacement check. This does not meet realism or hardware performance quality bar.

V8 final exact extracted input PASS (real movement 0.956205 m, unchanged 90°/4° gaze, native support and pointer release, no browser/failed/external requests). Private V8 proof archive includes the six paired full-resolution actual views and audit JSON. Candidate remains visibly synthetic.

East context V3: Wanxiang, Foxconn, Bank of Shanghai now have distinct sourced physical structures; 41,024 new triangles replace three generic native primitives and 16 isolated old roof triangles. Eight final actual V3, eight matched baseline views passed; geometric pose conditional not a survey. Alternative irregular river and source-informed native-supported distant bank life (83 lamps, 103 visitors, 61 walking) passed ten actual views each. MAP/Convention V2 arch/glass/lighting candidate passed ten actual views; broader fallback remains experimental, too bright in first night view. See docs/PUDONG-EAST-CONTEXT-RIVER-V3.md. Main untouched. 

V10 combined streetscape: exact V9 western façade/canopy and illustrative
20-vehicle road context, east V3 mapped architectures, new river and distant
bank. Four actual full scene views and native route/traffic checks passed.
Exact extracted V10 input movement 1.20366m with gaze retained, no
browser/failed/external requests. F02 optional local terminal support
1,455 probes passes, but eastern duplicate city proxy visual clash is
explicitly rejected in V10. Agent F02B exact source correction tested
independently; V11 root correction is a separate candidate.

V11 guarded terminal correction: actual WebCrypto native asset hash and 22 index faces verified in root city; all retained data untouched, 1,455 terminal support and main walk/traffic gates pass. Agent F02B separately proves two actual corrected east images and pixel-identical west, root actual view screenshot still in progress. Opt-in candidate, no fictitious full Bund-to-pier link.

### Act 3–4 V11 local terminal integration
Controlled duplicate-proxy on/off renders and complete local runtime
terminal-to-deck-to-terminal traversal passed; 1,455 exact native floor
samples, no blocked moves and zero external requests. F02B independently
validated geometry imported with exact asset hash. Private V11 compiled
zip and proof archive are recorded by filename in the recovery manifest.
The Bund-to-pier connection and a real contemporary vessel remain separate
work, and photorealism is still unmet.

V11 was independently extracted from the 33,735,454-byte private ZIP
and replayed; all six PNGs and the full JSON report are byte-identical.
All 19 root unit tests passed. Exact checksum manifest:
`Checkpoint-Act34-Roam-V11.json`.

### Optional blue-hour tower material study
The independent reference from 2026-04-18 confirms the wide mechanical
zone rings and continuous curtain wall. The new physical shading shows
clearer floors and zone structure, not a projected photo. Three actual
960×600 comparisons pass; day and night controls remain bit-exact.
This remains an opt-in study. Reference and proof packages are recorded
in `Checkpoint-Blueglass-V2.json`; see PUDONG-BLUEGLASS-V2.md.

### Optional stale-context cleanup
Current two 2026 photographs contradict the unnamed 2016 74 m proxy
at the near Pudong bank. In a scoped diagnostic, hide 24 wall triangles
and remove exactly 10 orphan roof triangles (zero ambiguous faces).
Actual two eye-height views reveal the previously blocked geometry;
native model and map remain intact. Conditional camera review honors
rough source pose uncertainty. See PUDONG-STALE-CONTEXT.md.

### Optional joined V12 material and lighting
Verified source-linked west frontage V10 and separate blueglass V2
are combined via opt-in parameters. Four actual root eye-height views
and 3 cached per-mode local HDR environment probes pass; all 1,455
terminal floor probes and prior native geometry gates pass. Existing
default untouched, realism still substantially incomplete.

### Optional V13 native geographic connector
Independent F03 provides a truthful 611.619m Bund-to-pier connection;
root native overlap audit showed 250.5m already supported, so only
new deck after S270 is added. Root joined native 3,672 floor rays,
zero failures, exact centerline seam and 1.90mm elevation mismatch
to F02. Root actual traversal proof in progress. V13 remains a distinct
candidate built on V11, preserving separately verified V12 material
improvements for future integration. The F04 contemporary electric
vessel is independently verified and lower-side berth work remains.

V13 actual source-connected walk test completed from existing root
endpoint over all 611.619m, through the geographic seam and into the
western ferry terminal, with zero blocked moves, console, failed or
external requests; 95° gaze unchanged. The new route is technically
connected but color, people, detailed architecture and real ferry
boarding still need work. Exact package and proofs in private manifest
`Checkpoint-Act34-Roam-V13.json`.

V12 and V13 private packages independently extracted/replayed.
V12 west dusk frame byte-identical with actual 0.405m click/keyboard
movement; V13 all five frames and complete native traversal report
exact byte-identical. Private verified recovery manifests saved.
Next join V12 materials with V13/F03B geometry, check the forward
and reverse terminal seam and authentic contemporary F04 lower-side
berth separately. No final photorealism claim.

### Combined Act 3–4 V14
A source-backed V12 material and F03B connected geometry variant passes
the actual route from streetApproach to connector, Jinling terminal,
historical proxy ferry and Dongchang terminal. Zero blocked moves;
3672 joined native rays, 1.896mm center seam elevation. Valid lateral
seam projection and reverse entry verified. Actual render archive
includes weak reverse landward view, where current south context is
incomplete. Active F03C land-side context and independently verified
F04/F05 contemporary lower-side berth are next, not promoted as final.

### Optional authentic sky/weather analogue and night river appearance
Source-checked CC0 real pure-sky photographs (not a city panorama) now
provide direction-dependent calibrated twilight sky and planar water
reflection. Dusk-only, night byte-identical; separate haze candidate.
Night river V4 physically timed short-wave cross spectrum and calibrated
actual planar reflection improve luminance distribution across both
reserved 2026 photos plus the training source. Actual 18 paired views
and unchanged dusk pass. Both candidate flags remain separate until
integrated full scene visual acceptance; source documents explain
estimated radiance and remaining repetitive ripples.

### Optional joined contemporary side-berth V15
Independently verified F04/F05 geometry integrated into F03B connector;
actual source guided traversal enters the lower side opening, refuses
departure from unsafe transfer zone, walks real staircase to upper deck,
crosses 82s with free gaze, descends and exits other side. Zero blocked
movements and network errors. Full-range native floor audit corrected
to use actual modern route lengths; extracted candidate replay underway.
Quality still distinctly CG; F06 cabin/surface refinement and source
southern context/people/east frontage candidates underway independently.

**V15 extracted replay verified.** Exact private compiled archive independently extracted and exercised end-to-end. All 3,672 connector probes and 1,641 terminal probes passed, max terminal floor offset 3.49 mm; all four actual framebuffer images byte-identical to source. Every recorded movement/state/test matched except intentionally expanded terminal probe count. No browser errors, failed or external requests. `Checkpoint-Act34-Roam-V15-Verified.json` in private checkpoint store records proof ZIP and report SHA-256. Root V16 source-pinned waterfront/sky/water integration remains an optional, not-yet-visually-verified candidate.

V16 combined actual startup remains unverified: both 200s and 100s waits for the joined review interface timed out. Retry captured no page errors, failed or external requests. No rendered image or native assertion was reached; do not treat as an aesthetic defect or approval. Added boot-phase tracing to distinguish preview startup, material loading and review exposure on the next attempt. This does not change rendering or movement logic.

V17 staged exact V11 initial animated people, source-informed mapped F03C
context and V4 ventilation sign tower using opt-in flags on a separate preview
entry. Source objects and private assets verified; compile succeeded. Root
startup/visual/native verification is pending, and previous V15 remains
verified playable. Component-specific evidence is preserved separately.

V16 load isolation after cloud rehydration: exact 157-file V15 archive and
pinned source restoration passed. Diagnostic boot skips the costly default
first draw only (`bootonly=1`); all subsequent review views still draw the
actual renderer. Boot trace reached preview import/material completion/review
exposure. Actual root native 3,672 connector + 1,641 terminal probes, all
passed, native waterfront scope unchanged (41,120 new tris / 15 calls); zero
browser errors, failed or external requests. This isolates the earlier
startup timeout to work after review exposure or first-frame scheduling;
actual integrated appearance still needs to pass eye-height visual proof.

V17 all three options enabled: actual native browser boot passed, 3,672
connector and 1,641 terminal probes zero misses, 22 people with 648 native
floor samples, 120 additional integrated southern-context low-body probes
zero obstruction. Actual vent and southern-context metrics present. No page,
failed or external requests. First-frame/eye-height visual proof pending.

F06 verified standalone eleven paired complete-city renders (all native
2,130 floor and 903 body probes passed), with glare removed and physical
cabin panels, practical lighting, coatings and seating. This exact optional
source is staged in V17, preserving actual native material-name metadata.
Root integrated verification with this fourth flag remains pending.

V16 local-probe-enabled explicit first render did not complete in the bounded
software-rendering slot (~3.5 min after native proof), and was interrupted to
avoid blocking independent quality work. No completed image or failure cause
is claimed. Added an explicitly labeled no-local-probe visual diagnostic
switch to isolate the broad waterfront/sky/water and V17 context options;
this is not automatically equivalent to the local irradiance-probe variant.

V18 wet-stone staging: exact independently rendered V12 61-line physical
band model and verified granite maps imported after local light material
hooks. Three standalone matched real views improved surface detail with no
native geometry or support changes. Root integrated views still pending.

V16 local-probe-disabled actual integrated west/east dusk images recorded
and archived, representative geometry does load and render, but broad
architecture/vegetation still visibly synthetic. Remaining night captures
interrupted for V18 renderer slot. Private checkpoint
`Checkpoint-Act34-V16-partial-dusk.json` holds exact proof hashes. V18 staged
source includes independently verified wet stone, F06 passenger appearance,
V11 pedestrians and mapped F03C context; full native audit passed with
all flags before actual look review. V19 optional V5 actual Super Brand Mall
source is staged separately. Old foreground proxies still occlude substantial
mall from west; adjacent podium trial is under separate evidence review.

V18 actual matched west dusk and reversed terminal view passed under explicitly
isolated no-local-probe rendering. The real 2.2s manual reverse transition
walked 2.60m at 1.65m eye height, no blocked moves, and native terrain support.
All prior integrated native gates plus F06 41 original geometry arrays and
wet-stone 61 line audit passed; zero browser/network errors. Visible south
context is substantially more complete but heavily CG. Source/asset archive
is retained as an unselected candidate, not promotion to default or main.

V19 adds independent adjacent V6 and animated F07 ferry standing passengers
as opt-in flags only. V6 fitted geography and translated render pass, but
visible daytime media glass still has a worse source-region error; do not
promote. F07 two actual lite city-off matched views and native geometry,
clearance, motion pass. Their full root combination is an engineering
candidate pending actual tests. V19 retains V18 no-probe verified partial
review and V15 full continuous journey as independent fallback.

V19 root actual boot-only with all selected-by-query diagnostics enabled
passed: prior 3,672 + 1,641 route probes, 648 pedestrian floor samples, 120
southern context rays, V5/V6 exact native replacement scopes and 12 F07
standing actors; no page/failed/external requests. No integrated V19 visual
proof yet. Candidate 171-file compiled archive is private, not promoted.
F07 actual two-view lite proof separately verifies visual presence and
motion. V7 dark media correction independently improved the same-fitting
source day region and geometry remained exact, but night still needs proof;
V7 source is not included in this compiled V19 archive and should be a
separate optional next candidate after verification. Exact recovery manifest
`Checkpoint-Act34-V19-native-unselected.json`.

V20 optional performance candidate: exact, reversible static geographic
batch partition (96 m true-bounds cells, no LOD/decimation) to reduce wasted
full-scene draw work while preserving quality. Four CPU unit tests pass;
root native/framebuffer A/B is running, so not selected. Exact V7 dark-media
material imported as a separate opt-in (day proof only; night/dusk pending).

V20 96 m grid actual root A/B: native audit exact; west framebuffer byte
identical and reverse only three pixels differ, but draw calls increased
substantially (430 to 1,027 reverse). 16% fewer reverse triangles is not
enough to select under this overhead. Original renderer kept; testing a
coarse 192m longitudinal-only split on large southern context batches.

V21 optional sky-IBL investigation: physically prefiltered dynamic-range
CC0 sky radiance analogy for seven native glass materials at dusk only,
retaining all independently fitted materials and existing global lighting.
Reversible native material unit test passed; actual before/after still
pending. No global scene environment or new geometry. Previous 96m spatial
split rejected; coarse longitudinal split is being tested.

V20 coarse longitudinal plan native A/B is exact, 9 source meshes and
517,898 triangles → 38 true-bounds chunks. Browser target crashed before
first visual frame during the shared rendering slot. Neither grid nor
longitudinal split is selected. Private exact rejection and native reports
preserved. V21 sky IBL is still opt-in only, with actual radiance artifact
restored and prefilter test to be performed in a bounded east-only review.

V21 actual east-only 4-view IBL trial completed no errors, unchanged draws/
triangles. Broad .72 profile is visually rejected: reflections wash out
actual dark gold Aurora and far residential glazed faces. V22 conservative
four-material .16 IBL profile isolates this correction; actual proof pending.

V22 source staging: independently verified scoped V8.1 corrected River Wing
hotel (day/night), V7 mall glass day/dusk/night, and F08 actual moving cargo
boats integrated as separate opt-in flags. Narrow .16 sky IBL isolated
trial underway. Native root and actual V22 combined view remain unverified;
no selected default, no claims of final photoreal scene. Source research
branch (Wukang exact mapped frontage and public Origin Plaza) prepared for
later Act1 production without consuming current visual test slots.

V22 narrow sky-IBL actual 4-frame review passes, eliminates broad washout
but only subtle local reflection shift, not a convincing quality leap.
Preserve optional; default unchanged. V22 source-pinned hotel/cargo candidate
compiles; root combined native and cargo-height actual view now under test.

V22 source/174-file compiled candidate archived owner-private with exact
verification manifest `Checkpoint-Act34-V22-unselected.json`. Actual root
review interface boot and native hotel/river-traffic checks passed; the
current software render is still drawing the first cargo-height full-city
frame. Keep the candidate unselected pending a settled image/report.
Act2 exterior route research complete: actual mapped public Nine-Turn Bridge
and Yuyuan Old Street route, 255.08m, with ticketed garden closed at 17:15.
No Act1/Act2 production replacements before Act3/4 quality gate.

V22 actual scoped full-city cargo-height dusk frame has now completed.
Verified native all options: 3,672 connector + 1,641 terminal probes zero
miss, 648 pedestrian floor samples, 120 context probes, F08 14,778 hull
clearance probes (minimum conservative 29.93m), zero browser/request errors.
At actual 1.65m eye height and 31.7/82 crossing progress, cargo silhouette
and live river context visible. Actual 3.70M triangles/770 draw calls; dark
vessel and CG architecture still far from lifelike. This one scoped no-probe
view is not final full journey qualification or selected default. Exact
proof archived separately from unselected compiled candidate.

V23 exact Codex No.12 masonry relief/evening light is now wired into the
V22 runtime as an optional independent entry. The three private CC0-derived
2K materials match the worker's verified source manifest. All 177 compiled
runtime members checksum-verified; paired actual V22/V23 dusk review underway.
Main and prior verified runtime preserved; no final visual gate claimed.

V23 root four matched actual browser renders completed: identical 1.65m
eye cameras, native connector/terminal probes passed and no errors or
external requests. No.12 relief and warm masonry clearly improve evening
legibility, but observed stone speckling and synthetic trees/adjacent
context disqualify final promotion. Retain opt-in; archive actual proof.

V24 native ray audit isolated observed cargo-sky strokes to distant sky
projection, not a near static visible object. Optional translation-invariant
one-triangle sky passes two numerical tests; full actual render crashed
under software Chromium, so no visual selection. V25 source-calibrated
80m Nanjing approach adds the actual pedestrian-way geometry, Stone
PBR and source-informed central lamps; native mathematical walking
tests passed. Actual V25 browser proof underway.

V25 native browser boot passed: 162/162 new route support probes, minimum
mapped footprint clearance 8.52m on the guide, maximum adjacent floor
step 18mm. Existing 3672 connector and 1641 terminal gates also pass;
actual walking-height frames are still in render. V26 integrates optional
exact F09 V2 child verified near-stern foam shader; compiled 177-file
candidate checksummed, full joined visual qualification pending.

Actual scoped V26 street walk now passes 86.4m continuous guided movement
into the existing crossing at 1.65m native eye height, zero blocked moves
and independent 20-degree gaze. Two real west-only framebuffer views
show the new directional paving and correct side relationship of hotel
frontages; stylized geometry, no crowd and absent distant context remain.
Full combined first V25 draw stalled, not accepted. V24 scoped actual
sky shader confirms meridian artifact elimination and translation
invariance (80m shift, candidate framebuffer byte-identical).
F09 V2 root boot passes exact 2463 frame native wake audit.

V27 source-pins verified Codex Customs House and No.14 geometry/light
from 17b75b1, reuses three existing Bank12 stone textures and excludes
only two overlapping context parts when enabled. Root V27 compile
passes; actual root proof pending. Main and V15 complete-walk fallback
unchanged. Codex is now improving near Nanjing-facing hotel architecture.

V26 actual root scoped river-only side and native stern matched frames
passed, native 1.65m, 41 authored seconds, exact 2463 wake domain frames
with zero invalid, no browser/failed/external requests. Earlier glowing
detached V is replaced by a connected, cloudy actual water wake; ambient
river remains coarse and not near-lifelike. Scope excludes both city banks.

V27 root six matched actual 1.65m scoped west frames passed, zero
browser/network errors and native 3672 connector+1641 terminal+162
Nanjing probes. Full candidate draw timed out; no full-scene claim.
Customs and No.14 now have recognizably source-informed geometry and
light clock/portico, overlapping dark context blocks removed; still
visibly synthetic. V28 optional reference-informed rail and lamps
compiled: two central independently triangulated lantern centers and
two separately labelled partial/inferred centers, slanted black supports,
six bars, real frosted lantern profile, rounded caps, stone piers,
preserved mapped deck envelope. Actual rail comparison pending.

V28 actual six matched native river-edge comparison captures passed:
two dusk and one daytime pair, eye 1.65m, unchanged route probes and zero
browser/network errors. Source-informed slanted dark six-bar rail and
lanterns look more like the observed Bund; close material and water
remain synthetic, city banks were deliberately excluded. V29 source-fit
clear dusk sky adds a 16-coefficient directional sky from six fit/four
reserve source panoramas. 19 actual sky-only compositor frames verify
ACES display calibration, exact 80m translation invariance and
depth-masked bloom with actual emissive geometry retained.
Optional clear weather only; actual combined city check pending.
The stronger optional three-tree V15b and dusk spectral water F10 V2
are separately verified, not promoted. V9.2 Mirae remains rejected
because its actual materials became washed out.
V29 actual four scoped root sky/river views pass native route and render
checks, with a much richer east blue-to-pink gradient and reflected
colors. Low western horizon near inferred sky boundary is too yellow
and bright; keep clear sky study optional and refine the source-supported
low-elevation boundary before full-city visual selection.

Roadmap adaptation: main's separate Phase0 branch cc7a0e3 implements
HTTP-first ESM, self-hosted decoder GLB probe and exact pins, actual
user-entry HTTP and offline-lite smoke passes. Root retains verified
V29 and prepares V30 structural lighting: source-conditioned PMREM with
hemi energy replacement, native two-cascade day sun, depth-aware AO,
selective HDR bloom. 40 actual independent material calibration cases
identified nonselective bloom contamination, while source-anchor fog
was accurate in isolation. Avoid another arbitrary facade gain pass.
Actual root scope pending. No full-city performance/photoreal claim.
V30 actual 11 scoped west frames and six east-only matched bloom frames
passed, source and final proof archived. Selective bloom improves actual
east day/nocturnal highlight separation (not source metric); full physical
lighting adds night reflected warmth and subtle contact depth, but daylight
cascade multiplies submitted geometry and exceeds performance ceiling.
Retain full rig optional and prefer selective bloom in the next joint
candidate. Phase0 compressed codec + main HTTP/lite controls verified
separately. Physical source/authoring pipeline now the central priority.
V31 joint root candidate prepared from exact HN1 distinct hotel façades,
V15b moderate physical canopy, and dusk-only F10 V2 spectrum, verified
independently. Reuses Phase0 singleton KTX2/Draco/Meshopt loader + self-
hosted codecs; selective bloom preferred for this review, other V30
features optional. Full root actual/native visual gate not yet passed.
V31 native full preflight and one actual west-scope translated
NanjingStart view now pass (927496 submitted triangles/122 calls,
1.65m, no errors). Source-conditioned hotel changes visible, but clearly
not photorealistic. Added resource inventory/deduplication unit fixture to
identify largest texture and geometry allocations before static stream and
compression work. No full rendering claim.

V32 optional integration prepared: source-backed V16 organic canopy
independent actual pair improves branch silhouette, lowers submitted
triangles ~5.6%. Context BatchedMesh independently verified exact
geometry/rays, actual scoped submitted triangles -40.7%, one pixel
raster difference investigated, extension-only fallback. Added buffers
mean a memory tradeoff; no hardware FPS or root quality selection.
V31 whole native inventory 788MB estimated referenced texture memory
(not measured resident), up to 4.73M logical triangles; prioritizing
KTX2, duplicate texture sharing, and source-real physical asset pilots.
V31b actual full native scene (no visibility scope) now renders one
Nanjing-start dusk eye-height frame with the actual hotel approach and
Pudong across the river, zero browser/failed/external requests. 6.32M
submitted tris/909 calls, 135s software draw evaluation plus encoding;
actual renderer allocation count311 geometry/149 texture after frame.
Not real-time hardware proof; full scene still stylized. V32 batch
candidate will compare this same actual baseline and lower unnecessary
work while preserving geometry. New material asset pipelines verified
separately; global geometry/texture fidelity remains ongoing.
V32 full actual native NanjingStart dusk compared with V31b: decoded
frame RGB exactly unchanged, no change in submitted tris/calls (6.32M/909)
at this location. Native connector/terminal/Nanjing support gates pass.
The scoped southern benefit is not a global draw saving. V33 optional
East Nanjing source-calibrated paver material prepared: actual municipal
maintenance tender sizes, designer modules, CC0 seam-free metric grain,
5 mm inferred joints and variable wetness. Route and geometry unchanged;
fixed-pose visual review pending. See NANJING-PAVING-V33.md.
V34 optional duplicate-texture Source sharing integrated before west/F03
loads; all 44 URI pins verified locally. Independent actual agent test
same RGB at three poses, 65→35 eligible GPU allocation keys, estimated
65.24MB savings within scope. Full-root proof pending; no global claim.
V33 six actual matched west-only frames passed native geometry and network
gates, but V33 paving too light day and too-dense dark joints. Retain V1
and exact V33 comparison privately; do not select V33. V35 prepared a
warmer, larger-format granite and single target native wet-plane switch
based on the actual flat plane Y=-0.111999996m. Two deterministic geometry/
tiling tests passed. Actual V35 review pending. No main change.
V35 9 actual matched west scoped frames verified with exact native flat
plane reflection, 3,672/1,641/162 connector/terminal/Nanjing samples,
zero browser/network errors. Day stone much warmer, distance seams better,
but dusk still too dark and no convincing neon highlights from the
underdetailed frontage. Keep optional. Root texture pool adoption passed
(93 eligible objects,25 Sources,48 keys); 34.8MB local HTTP declared
content transfer, still far over 12MiB initial target. See
ACT34-STREAMING-PLAN.md; source-backed HR2B front and compact V17 crowd
experiments remain separate until quality/budget qualified.
V36 root optional HR2B frontage integration compiled, exact committed
agent source; independent 15 actual matched views and PNG/KTX proof pass,
but root shared IBL variant not visual-tested. More accurate signage,
recessed architectural profiles and clean stone. V36 keeps HN1 fallback,
all existing native geometry and source licenses. State-offul streaming
foundation independently committed d902c6877735460ad55f2dd559e706ba0d686477,
actual V35 cold 100 paths/83 unique hashes; 2.23MB potential exact network
dedup, source-backed visible skyline LOD and ESM split required.
V36 actual full three representative eye-height Nanjing views passed, exact
native 3,672/1,641/162 checks, zero errors/requests outside local. 6.55–6.68M
multipass triangles/835–952 calls, actual 35.8MB HTTP declared. Real
improvement in lower Peace front but full scene remains visibly synthetic.
Next targeted physically coherent Palace cream tile/red clay bay returns,
restored upward cornice wash and source directional glaze reflection.
V37 candidate source study N11/N12/N14 actual close and dusk, identified
fine white tiles, red molded projecting bays and strong warm cornice
lighting; 24 source-supported lower-profile returns with all outside
geometry 1,092,048 triangles exactly unchanged, 24 native opening rays
recessed -0.50250m; source-sized tile analog and raised roof Chinese.
Independently calibrated daylight material and warm band brightness,
using existing source HDR PMREM only on dated glazing; root actual proof
pending; source analogs do not claim camera-derived albedo or photometry.
V38 combined V37 Palace + HR3 Peace upper opt-in prepared. Native
composition exact outside Peace upper (1,122,814 triangles), all 504
actual aperture rays recessed, lower 22 and modes unchanged. HR3 source
independent verified eight actual views. V37 first root actual interrupted
by pending material readiness timeout without browser/HTTP errors; native
loading manager now tracks own URL counts and retains diagnostic.
Combined root visual proof is still pending.
V37b retry full native actual proof completed (3 matched scenes, root
source HDR glazed materials and 24 window profiles, zero errors).
Lifelike source light rhythm visibly closer but thin orange oversaturated
lines remain. V39 combined HR3 and V37 actual-based refined warm wall
wash, native geometry unchanged; upcoming full integrated root test.
V39 actual native root + west scoped NanjingStart dusk passed all
connector/terminal/Nanjing route and texture gates; source HR3 upper
and Palace broad light confirmed, 2.15M multipass/277 scope. No whole
V39 actual yet. Next source-backed Palace NE turret (short edges
23–26, edge27 exposed backing), actual mapped 40-ray diagnosis.
Source texture-only skyline LOD actual scoped proof passed near-identical
2048/full frames at fixed Bund and middle ferry, atomic one allocation
upgrade; keep deferred full before approaching Pudong, root not selected.
V39 actual three full native dusk/day views complete, same 1.65m positions
and all route checks, zero errors. Clearer historic grouped facade and
warmer light, realism still not achieved. V40 independent source-informed
modern East Nanjing lamp row with actual published 14m spacing, inferred
first phase, source photo-proportioned clear casings and direct downward
projectors. Native ground/path byte identical; 3 CPU tests passed. V40
actual root proof pending.
V41 Palace retail-source candidate: actual N11/N12 brick/metal storefront
proportions, six pierced physical top grille cells per 10 windows, real
smoked transom and independently typeset source Omega names on known bays,
brass case architecture and original generic watch display. No copied
campaign/art or invented brands. Native exact 1,177,527 outside triangles
and ten actual recess rays pass; visual proof pending.
V42 combined native PC1 source sweep (3 base arches +15 upper openings),
exact unsupported shadow core correction (50 merged vertices/22 faces,
existing exterior preserved), V41 retail and V40 lamp candidates.
Native six tests pass; source agent ten actual matched views fully
remove black corner mass. Root complete actual visual proof underway;
main unchanged. 

### Full owner-roadmap review and production gate
Reviewed the complete engineering analysis, including the six structural ceilings, phased implementation, governance and decision alternatives. See ROADMAP-IMPLEMENTATION-AUDIT.md. The V39 full-scene report fails the original 1M triangle/250 draw/12 MiB cold delivery targets. New fail-closed gate tested against the actual report and four automated unit cases. Next work prioritizes staged skyline, region/collision-aware streaming and source-preserving LOD rather than expanding the geometry load. V42 bounded PC1 correction is separate from release selection.

V42 actual full-scene proof completed (three eye-height renders and all native route/terminal/PC1 gates, zero errors). Full-scene cost increased to 6.90M peak triangles while peak calls remained 980. Cold 37.53MB declared; reference texture inventory remains ~692MiB. The visual scene is not photorealistic. Native render-pass and cluster submission profiler added with two deterministic counter/restore tests; actual profiling pending. Prioritize source-preserving transfer and culling milestones; do not accept candidate for release.

Actual V42 submission profiler now matches the full uninstrumented 6,775,585 triangles /893 calls exactly, including 2 separate full reflection cameras; frame is byte-identical. Heritage and prior-bank 737,104-triangle instanced foliage dominate. Added exact render-camera draw-range trimming (no source geometry/index copies) and exact spatial prior-tree partition (shared original arrays, every instance retained); eight native tests pass. Actual combined comparison pending, no production default changed. See ACT34-NATIVE-SUBMISSION-PROFILE.md.

Additional exact CPU frustum projection estimates 737,104→480,720 prior-bank planting triangles per primary and reflection pass (modeled 34.8% fewer, 3→15 calls each). Deferred HDR mode controller separately implemented against V42 (four native lifecycle tests, pinned build works); predicted two noncurrent 529457B requests avoided, pending actual mode parity. No production defaults changed.

V43 optional staged skyline+exact wire source integrated: actual cold
declared HTTP 28,941,118 B vs V42 37,530,148 B (22.89% lower). One actual
full-scene NanjingMid dusk initial proxy has RGB MAE .03128/255 (32 pixels
max channel >8); after exact full atlas the matched JPEG is byte-identical.
Same 6,775,585 submitted triangles /893 calls, unchanged native geometry
and route support; full total 35,880,596 B. No errors. Whole-route
throttled readiness/free-look/continuous reverse seam test prepared, not
yet executed. Source V43 optional, previous main remains unchanged.

Actual V42 exact static range + bank planting partition passed full native
route and matched dusk: 6,775,585→4,564,815 submitted triangles (−32.63%),
893→922 calls, byte-identical encoded JPEG. 1,441,618 ordered-range +769,152
planting off-frustum triangles removed. Actual discovered native texture
handles 110/137; conservative 309,242,180 B for those handles, not total
resident VRAM. Strict budget still failed, further draw/geometry and
translated/multi-mode quality gates pending.

V44 combined actual pair now passed: cold 27.89MB (−25.68%), final
34.84MB, both actual views 4.56M triangles/922 calls (−32.63% triangles
vs V42). Full exact atlas JPEG byte-identical, initial proxy only 32
pixels >8. One initial HDR and full native route/material checks passed,
no browser errors. Next delivery gate is delayed reversible free-look
route plus translated/day/night proof; current scene still fails target
budget/photorealism.

V43 actual server-held-atlas connector-from-end replay: 611.619m guided
progress with 180° look retained, zero blocked support, real .945m
retreat, exact native 1.65m pending frame, atomic source upgrade retained
pose and crossed to terminal. Reverse assertion failed because test used
connector reverse heading while terminal turns 125.75°, and independent
source analysis exposed a real one-sided signed-seam assumption. V46
optional corrects actual seam crossing independent of sign, retains
native forward projection and support, protects against same-held-key
bounce while allowing steer/guide. Three native source tests pass;
corrected explicit terminal-heading actual replay pending. No full
route claim. V45 shared physical mode rig also compiled and lifecycle
tested; no actual lighting selection.

Corrected V46 actual connector-from-end held-atlas native replay qualified:
611.618639m guided progress and free-look, .945m pending retreat, atomic
full detail preserving pose, terminal .128m, explicit terminal-tangent
reverse onto connector seam, held movement no bounce, .54m steered
retreat and guided recross to terminal2.048m. Zero blocked moves, native
5,313 support checks and no request/browser errors. This is not full
Bund/ferry/whole journey visual coverage; continue source fidelity.

Native optional production HTTP delivery helper verified on localhost
against exact observed V44 request-file set. Brotli-managed immutable
sidecars with decoded SHA equality, correct MIME/Vary/ETag/HEAD/Range and
identity fallback. Actual encoded response body cold 22,539,489 B vs
declared decoded 27,892,934 B (−19.19%), total after atlas 29,480,615 B vs
34,836,494 B. This is a native HTTP replay, not a fresh actual browser
transfer measurement or external deployment. Still above 12 MiB. No
source bytes or render changed. See ACT34-STATIC-HTTP-V1.md.

V45 actual scope: matched full NanjingMid dusk baseline is pixel-identical
to V42, one shared HDR only, all support checks passed. The optional IBL
and N8AO candidate gives only a modest cooler/contact change; no promotion.
The facade/ground/context quality gap remains. V46 cloud reset recovery
verified every artifact and exact source recompile (see RESUME). No visual
quality claim based on recovery.

V47 actual full native wet-film review: three fixed dusk views at
1.65 m, −15° pitch. Original source V35 restored pixel-identically;
4,697,429 triangles /917 calls unchanged; all 3,672 connector +1,641
terminal probes passed, no browser/failed/external requests. More
recognizable real scene reflections on wet stone, still artificial
dark ground and empty street. Optional only. New owner strategy
review reconciles earlier main audit with latest independent native
work and prioritizes physical irradiance/clean upper stone, glazed
storefronts, living context and terminal before broad expansion.
See ACT34-V47-ACTUAL-REVIEW and PHOTOREALISM-STRATEGY-RECONCILIATION.

V48 physical source-grounded bake: four exact upper Peace masonry material
meshes (25,416 unchanged native triangles), 225,532 native blockers,
2016×2012 independent non-overlapping UV atlas, source/UV validation.
Three actual CPU Cycles diffuse direct+indirect bake trials; layered
long-throw candidate improves modeled upper wall illumination. Native
source/shader reversible checks pass; optional review entry compiled.
Actual WebGL appearance still pending; no selected visual default.
See ACT34-V48-PEACE-BAKE.

V48 actual corrected full native upper Peace source target test passed
all 3 frames (off/on/off), 1.65 m eye, 1,758,614 tris/383 calls unchanged,
all 5,475 support probes, no errors and pixel-exact restore. Physical
UV2/Cycles illumination creates genuine local architectural light cues,
but the spot-pattern pools remain too uneven versus reference broad
wash, and surfaces still look synthetic. Reject visual promotion; retain
the repeatable native bake pipeline and previous default. Full native
26-test regression passed. Scoped terminal V3 independent actual proof
reduces ceiling glare and retains original granite; still synthetic,
full city integration unverified. Storefront proxy reflection visually
rejected despite exact native parity. V19 and V20 native crowd candidates
prepared, actual full scene pending. Continue larger physical quality
work, not cosmetic tweaks.

V49 optional exact Three r188 SMAA pass added before existing HDR
OutputPass, official lookup decode guarded, three screen quads and no
new native scene rendering. Two lifecycle/ordering tests passed.
Actual matched visual and resource review pending; old V48/47 remain.

V50 optional continuous upper Peace physical wash: rebuilt discrete
spot pools as overlapping linear area emitters, actual 64-sample CPU
Cycles bake complete. The exact native first-hit illuminance diagnostic
shows continuous lower and upper wall light, unlike V48's scalloped
pools. Preserved all source geometry/material UV attributes and
1,289,553 chart interior texels with zero overlap. Two native tests
passed; runtime proof still pending. Raw and compact recovery artifacts
and checksummed manifest are private in Drive.

V19 independent crowd branch completed actual optional browser review;
the pedestrians add human scale but look subdued and synthetic.
Terminal V3 independent scoped correction removes clipping native sill
from the source-based kiosk, with exact restored browser frames; still
requires whole-scene selection. Neither is the root visual default.

V49 actual full scene matched browser off/on/off passed. SMAA adds
three screen draws only and exactly restores prior frame; 976 pixels
changed >8 channel levels, MAE .1047/255. Minor edge smoothing visible
in magnified crops, not a decisive photorealism improvement. Keep it
optional while physical environment work continues.

V50 actual full-scene matched browser passed; continuous physical
wall-wash removes discrete V48 blobs. Native camera/geometry/draws
unchanged and restored frame exact. Color shifts toward warm stone
but remains too dark relative to site photography; retain optional
and test bounded source-relative lighting intensity, not global exposure.

V51 bounded gain review tests 6/36/96/180 normalization on exactly
V50's source-native physical wash. No geometry, material color or
exposure changes; all intensity changes reversible on the existing
light map and arbitrary inputs fail closed. Native tests retained
source pins and reject unapproved gains; actual visual review pending.

V51 actual six native gain sweep frames passed, fixed geometry/draws
and exact restored baseline. Gain96 produces a convincingly stronger
broad golden wall wash without clipped target pixels, but the result
is still too yellow and lacks the source's realistic warmth/material
reflections. Retain as optional candidate for further source-spectrum
calibration, translated full-frame and reflection views. Do not select
prematurely. Glass native HDR/depth synthetic GPU microcheck passed;
actual source capture pending. Terminal V3 full-scene native adapter
passed route/clearance and reversible geometry checks, actual pending.

V52 optional spectrum-corrected warm wash candidate uses the exact V5
physical bake at gain96 with lower green/blue contribution based on
source relative dusk color. Native UV and source pins, quantized
companding, resident gain and reversal checks pass. No global scene
exposure or albedo changed. Actual visual selection pending.

V53 source-exact optional spectral A/B adapter prepared: swaps the
two already pinned physical wash textures at fixed gain96 and
unchanged material identity/camera/exposure, supports translated
native route and exterior façade poses, exact restore. Two native
tests pass; actual translated scene and visual selection pending.

V52 actual matched full scene passed: warm source spectrum gives
amber instead of yellow stone, fixed geometry/draws and exact restored
baseline. Under the same native projected mask, linear green/red
.656→.426 and blue/red .216→.140 versus V51. Promising, but cutoff,
grain, dark glazing and other synthetic scene details remain; not selected.
V53 same-render translated A/B underway; higher-sample physical bake
started with source geometry unchanged to test visible noise.

V53 wide full-scene native browser captured off and V51 neutral at
Nanjing Mid (4,564,815 triangles/922 draws fixed); timeout before
warm/restore and translated poses. Partial actual proof only, no
selection. Source detail and crowd/ground fidelity remain poor.

V54 actual 128-sample source-native physical wash bake complete.
Same area fixture geometry and exposure, irradiance mean stable
within .0565%; neighbor P90 reduced in all height bands. Source
material untouched; warm optional runtime repack and actual visual
comparison needed before selection.

Independent Palace local-source reflection: two actual 512px HDR/depth
faces successfully captured from the exact V46 scene, all nine native
depth witnesses pass within 2.031mm; no errors. A bounded two-face
candidate retains existing HDR for missing or depth-invalid rays, with
source Palace Fresnel/absorption and other geometry/material identity
preserved. Native shader-injection and actual raw-face lookup tests pass.
Actual WebGL glass shader render still pending and any final capture
must use accepted source geometry/lighting.

Independent F05 terminal V50 actual native browser recovery completed:
prior V50 baked assets restored exactly, baseline/combined/restore
all 3,672 connector +1,641 terminal probes zero failures/errors.
Full software render timed out before frame; retain scoped V3 evidence
and native full integration, no promotion yet.

Codex Palace P1 independent Blender authored retail bay completed:
64-sample UV2 AO/indirect, native PBR and compressed delivery, 12
translated actual eye-height images verified. Pipeline accepted for
reuse; selective exact-root integration and less repetitive materials
remain in progress on its independent branch. Main unchanged.

V55 optional source-exact reflective receiver footprint culling restored
from independent prior V44 branch and integrated into V54; all 10
native clipping/shader/source-preserving tests pass. Candidate-first
actual pixel parity and actual draw savings required. Intended to
make representative wide view tests efficient without sacrificing
visual data; not selected.

V54 actual matched close browser proof passed, stable source amber and
reduced visible masonry neighbor variation by ~10.6% mean (same
geometry/material/camera; 128 vs64 samples). Retain as best optional
physical wash, not a default scene or whole-city realism claim.

Palace upper actual-source physical lighting prepared: export 79,736
exact native cream/red/trim triangles, 60,453 nearby opaque blockers;
source measured model cornice relief guides inferred continuous
area strips. Initial quantized UV candidate rejected two collapses;
revised2656px atlas preserves all source triangle UV corners.
Actual24-sample diffuse Cycles bake underway. No source geometry
or default lighting change.

V55 actual native browser installed and verified both exact source
reflection shader pins, all native route support and zero errors.
Full candidate-first wide render timed out before initial readback;
no draw savings/pixel parity claim or default selection. Preserve
existing renderer. V56 dual finish source-based pavement independent
candidate native CPU tests pass and actual downward 1.65m review underway.

Palace V57 actual24-sample physical source bake completed; exact UV2
no chart interior overlap, 97.93% native face centroids defined.
Lossless RGBA validity fallback preserves existing wash on undefined
samples and lower trim. Native source and optional shader tests pass;
24spp projected wash noisy and cornice highlights concentrated,
actual source-relative gain sweep and higher-sample comparison needed.
No selected material or scene change.

V56 source dual-finish pavement independent branch full-root downward
attempt captured baseline only (timeout before candidate); local
West source scoped actual matched OFF/ON/OFF passes 1,287,956 triangles
and216 draws unchanged, zero errors and exact restoration. Ground
slab/finish rhythm and color contrast now visible; still slightly
checker-like and not final Kameijin roughness. Prefer continuing this
source-derived design approach; actual full scene and translated
day/night still outstanding. Do not select solely on local proof.

Palace P2 independent source branch verified selective one-bay
integration and 5 matched scoped day/dusk walking-height views,
86.4m guided walk, exact restoration, surrounding 1.30M triangles
preserved; full root actual render timed out. Codex continuation
stopped at reported usage limit, so preserve P2 and resume P3 when
available rather than duplicate its uncommitted continuation. Root
bounded real source glass actual off/on/off proof also passed with
small localized effect, not visually decisive; source should be
recaptured once stronger lighting/frontage is accepted.

### January 2 — V57 physical Palace review and recovery
The complete five-frame actual gain comparison passed exact source,
native support and restoration. It exposes severe Monte Carlo noise
and a flat cream masonry material; none of the 24-sample gains is
selected. A higher-sample source-identical bake and source-surface
noise filtering are underway, with pale-brick material update as a
separate test. The consolidated private V57 exact review checkpoint
and checksummed manifest preserve 966 files; V57 rebundled identically
after empty-workspace recovery. Current phase remains the Act 3–4
hero-quality vertical slice; full photorealism and desktop performance
are not yet achieved.

V58 replaces the pale Palace facade material using a measured
texture period from a real CC0 scan and physically bounded
source-relative recolor, with native 32,020 geometric edge checks.
Physically baked illumination is source-space-filtered instead of
a screen-space blur. All five actual full-root matching close views
passed and restored exactly to the V57 image. Source-visible brick
and warm relief are substantially clearer, but architecture and
glazing remain synthetic; gain24 preferred only as a review candidate.
V56's translated daylight local-scene review also passed three
reversible frames; source-conditioned slate-gray ground is clearer but
full-scene and night validation remain outstanding.

V59 now passes both scoped and full-root matched dusk native street
comparisons, all source audits and exact restoration. Its combined
brick, physically baked architectural light and stone reflection
improvements are favored for subsequent look-development only.
Actual full context reveals nearest street continuation and material
quality, dark empty storefronts, sky and living urban motion as
larger remaining bottlenecks than isolated shader tweaking.
V60 reconstructed the mapped Palace northeast roof lantern with
actual eight arches, recessed glazing, terracotta trims and green
copper cap. Exact native 1,752 fallback triangle suppression,
9 merged draws/8,008 replacement triangles and 16 native aperture
rays passed. Scoped browser verification is separate.

Two V60 native cupola views pass exact reversible rendering. Visible
arched lanterns are better aligned in appearance with the reference,
but the dome/needle are hidden by current low camera angles; retain
optional until a farther calibrated viewpoint verifies silhouette.
No further high-sample Palace lightmap result: the 64-sample CPU
trial timed out at its stated cap without final output.

Next substantial target: replace generic street continuation west of
the Peace/Palace frontage and populate believable human-scale street
life. Independent source research branch
dot/nanjing-west-context-research-v1 (aa3deb4ae89acea07fa6e808db1d4ff5642067bf)
has a fresh OSM bounding map and municipal/architect/operator evidence
for actual nearest street blocks; the current west context ends
near 200m inland, leaving visible gaps where real buildings extend
to the full 495m pedestrian extension. See its source-supported note.
Avoid expanding walkable route until the visual evaluation of the
actual corridor is compelling; use mapped sightline context first.

**V61 mapped inland continuation review (not default):** passed actual
full-scene NanjingMid 1.65 m dusk A/B and byte-exact restoration. Native
mapped 486 m pedestrian continuation and 12 source-supported buildings
close part of the distant empty street horizon, but most are occluded here;
+237 draws is too expensive for the small visible gain. Private runtime,
source references and visual proof have checksum manifests. Do not select
before the wider V62 context/sightline review.

**V62 optional actual context synthesis:** integrated the two near
source-conditioned facades, twelve mapped inland buildings and three
Henan terminus masses; actual 1.65 m native dusk A/B restored exact V62
baseline. Visual benefit is modest and added submission cost substantial
(2.31 M → 3.63 M triangles, 419 → 809 calls); no promotion. New near
occluding buildings identified via exact mapped ray intersections:
1196704494 and 1196704492. Prioritize evidence-based reconstruction of
these large visible obstructions and source-preserving distant LOD.
Private proofs, exact runtime and checksum manifest archived. Optional
native pedestrian candidate has independent grounding verification,
but still requires actual user-eye-height visual validation.

**V62 street life actual review:** actor-disabled matches architecture
ON PNG exactly; enabling source-native 24-actor layout adds visibly
restrained pedestrian activity, four near visible and twelve enabled
far actors. Exact off/on/off with no browser failures. +380,700 total
pass submissions / +153 draws for 863 changed pixels >8, too expensive
for current impact; far actor LOD and near density/contact realism
need visual and motion verification. No default promotion.

**V63 near southwest visual target:** researcher verified exact No.61
financial building developer exterior, with brown polished rose-granite,
paired cyan casements, upper arches and projecting monumental bay. Our
native review replaces only OSM 1196704494, preserves full mapped
footprint and provisional 59.2m rear envelope behind a separately
interpreted 38.5m street height. 23,328 tris/13 draws, 92 actual recessed
glazing rays, all four local tests including independent original
batch visibility passed. Source height/setback remain explicitly
uncertain. Actual native A/B underway; no default selection. The
Jialing adjacent restored Art Deco stepped mass is a separate source
candidate, not part of this replacement.

**V63 actual southwest facade proof:** source-specific No61 improves
street-level silhouette and architectural rhythm in actual full-root
dusk render. 6,451 materially changed pixels of 147,840, +69,764
submitted triangles/+34 calls (all passes), no browser failures.
Still visually synthetic; keep review optional until translated
view and restore. Separate distant terminus material-projected LOD
CPU candidate achieved 246,880→2,030 triangles / 20→8 calls (native
source geometry retained near); three silhouette masks IoU >.99,
actual web shading parity pending.

**V64 actual distant Henan material LOD:** exact source-native near vs
source-model-projected far, verified same-root NanjingMid dusk pair and
byte-identical native restoration. 734,550 fewer submitted triangles
(-19.86%) and 36 fewer calls for the full scene in this view; only 233 of
262,400 pixels change >8, visually tiny distant-only difference. Keep
optional pending translated and other lighting views before selecting
automatic mode. Not a hardware FPS claim. This reduces oversubmission,
not yet the scene's shader/material/geometry realism gap.

**V63 translated source facade and V66 western blue hour:** V63 native
translated 640×410 close view restores exactly, 69,754 changed pixels
and ~70k additional submitted triangles, proving the new geometry while
exposing unrealistic beige storefront glazing. Source-specific repair and
Jialing stepped Art Deco neighbor underway. V66 same-scene dusk actual
source-conditioned sky pair and byte-identical restore passed; no new
draws/triangles, improved cooler blue sky and reflection; still too smooth
and explicitly optional. V64 distant LOD already visually validated in
one full view, not hardware or full route performance sign-off.

**V67 source-conditioned glazing + Jialing actual translated proof:**
the previously flat No61 storefront now has physical window grid,
subdued shallow interior and independently verified bank-name fascia;
neighbor Jialing has reconstructed stepped source shape. Actual full
NanjingStart dusk paired 640×410 and exact restore passed; +127k submitted
triangles/+99 calls for more accurate near appearance. Visually still
dark, empty and synthetic. V68 inland distance projection and V69
source-index native actors/density options are prepared separately with
native integrity/source diagnostics, awaiting actual render gates.

**V68 actual inland per-building source LOD:** source-mapped two
closest hero buildings stay exact native, ten distant source buildings
switch. Full current near-source street dusk view saves 259,662
submitted triangles (8.4%) and 72 draws (7.9%), only 117 changed
pixels >8 and full pixel-identical restored native image. This is
strong eligibility for optional distant use at this camera, not a
general selection or hardware FPS claim. Combined V69 native
pedestrian LOD/density candidate now under fresh-root actual review.

**V69 actual candidate single frame:** full native dusk 480×308
with new near source phase arrangement and validated far index-only
LOD gives 8 visible close actors, 10 active far LODs, 60,806 logical
far triangles, 3,205,109/1,042 total frame submissions/calls. Actual
visual scale/activity improved but remains sparse/synthetic. Capture
identical fresh-root native arrangement baseline before comparing
render cost or visual distribution. No promotion.

**Next foreground look:** V67 translated view showed continuous
mapped paver surface but no real continuation reflection beyond
the original route. V61 mapped floor spans -1.02777 to -0.112m;
native reflector floor is exactly -0.112m. New standalone
coplanar-paver-extension-v1 helper (2 CPU tests) extracts only
upward triangles within 0.5mm of that same verified plane, preserves
original projected vertex/UV bytes as prefix and original floor
unchanged. Next integrate optional continuation into the single
V35/V56 planar target geometry, never project non-coplanar slopes
or secondary asphalt. Actual A/B/restore, visibility and seam checks
required; no additional framebuffer or navigation change.

**V69 actual matched fresh-root baseline:** same west-eye dusk camera
and scene with 4 nearby people (full native far rigs) versus 8 nearby
people (10 source index LODs). Actual total 3,211,635/993→3,205,109/1,042;
logical far body 96,962→60,806, 6,526 fewer total submitted triangles
but +49 calls, so not a universal performance improvement. More
human scale; still far short of the lived-in source street. Optional
candidate only, not pixel parity because authored initial positions
intentionally differ. Both actual fresh views passed.

**V70 actual same-plane continuation reflector:** 115 source paver
triangles, 2,338.82m², eligible within 0.5mm of exact documented
native plane; other 335 paver triangles excluded, secondary crossings
not included. Actual translated NanjingStart dusk paired 640×410 and
byte-identical native restoration passed. Real continuous wet reflection
now extends under the street facades, +115 submitted triangles and
unchanged 768 total draw calls (same existing planar target). Strong
local appearance improvement, no default promotion until further
native viewpoints. V69 matched crowd arrangement doubled nearby
visible people at same camera, but more calls and still sparse.

V70 second actual full-native view (NanjingMid, dusk): +115 triangles,
unchanged 840 draws, MAE 0.08019/255; exact restoration. Reflection
improvement is strongest at NanjingStart, subtle at Mid. Both actual
view proofs preserved privately; no default or main promotion.

**V71 continuation lamp row (source candidate):** original 5 posts
plus 8 source-informed mapped placements ahead of Sichuan Middle Road;
9 instanced batches, 6 local lights, no new shadow pass. Two native
tests pass; no surveyed placement claim. Actual browser A/B pending.

**V72 Palace retail transom candidate:** 57 source-qualified native
openings with warm independent inserts behind existing glass/grille;
3 skipped. No copied source pixels, 3,648 triangles/5 draws, no added
lights or shadow passes, existing geometry untouched. Native tests
qualify; actual direct walking-height comparison pending.

**V71 actual dusk lamp A/B:** source paver supports all eight bases,
2.625m route-center margin; actual OFF→ON→OFF restored exactly,
+43,968 tris/+30 calls, no failed requests/errors. It adds plausible
rhythm/ground illumination, but a close pole dominates one fixed
view; inferred positions and expensive global spotlight variant
remain optional. Private actual comparison archived.

**V73 native human look and mid-layer option:** source-fitted original
phone and two totes, 2,136 additional prop triangles and three draws;
same actor count, six existing context actors redistributed to nearer
loops. Independent exact native attachment/pose/support checks passed;
root combined V71 pole margin 2.150m over 460,896 samples. Matched
new fresh-boot browser validation pending; dense crowd remains unmet.

**V74 local Peace east retail reflection:** native exact source
partition (24 target triangles, 1,166 other lower/upper untouched);
source shading retained and one 128px HDR cube/PMREM only upon
explicit capture, no live extra pass. Root native shader/geometry/
ray/mock restoration test reproduced. Actual HDR/browser quality
remains unverified, optional.

**V75 source physical Palace storefront reveal:** diagnosed the
generic backing which conceals otherwise-existing real-depth store
displays. Source-exact two-triangle clipping and lower interior
light/material correction, no touching actual glass or upper facade.
Five native tests pass (117 lower translated/normal rays); actual
root A/B pending.

V72 actual full source dusk A/B and restoration passed: visible
amber transom detail behind native grille, MAE 1.0625/255; +10,800
submitted triangles/14 calls including existing reflection passes.
This exposed the persistently blocked lower retail display, leading
to V75. The eye-height direct view still exceeds triangle/draw budget.

**V75 actual physical display correction qualified:** exact full
native OFF→ON→OFF PNG restoration. Existing display geometry and
new glass-bounded illumination become visible, and the light now
reflects in wet stone; visible meaningful improvement over almost
black recesses. +2,442 triangles and 27 calls across actual passes,
no errors or external/failed requests. Still needs translated
views, day/night, material refinement and hardware budget work.

V73 matched full native root actual comparison: -41,776 submitted
triangles, -25 calls, same 8 visible close actors. Native phone,
totes and middle depth active but subtle difference at this camera;
not a crowd-density leap. All actual browser checks passed.

**V76 major engineering elevation discovery and native alternative:**
dimensioned 2009 Palace restoration north/east drawings reveal
actual six rectangular east shops, five west arches, two smaller
central flanks, central main portal and different structural levels.
Construction alternative moves an approximately misplaced portal
8.73m east, adds the correct real shapes/bay pattern, and applies
monotone source level correction to all Palace faces for continuity.
Two native tests: unrelated 10 building attribute hashes exactly
unchanged, 11 direct true geometry aperture rays pass, native PC1
core repair still exact. Major source accuracy leap, not actual
visual proof; actual day/dusk verification pending.

**V77 source upper light and central Peace arrival depth:** independent
PGL1 exact decoded native baked-field correction improves broad
vertical grazing profile, preserves UV/material maps and geometry;
PCV1 removes 60 specifically pinned shallow proxy triangles, builds
true recessed modeled revolving-door vestibule, all exterior glass
and adjacent source geometry retained. Native gates each passed.
Both independently integrated, old native source variant only;
actual visual comparisons pending, no default promotion.

**V78 substantial native source cohort and depth-range candidates:**
24 distinct licensed additional native avatars (10 near,14 context),
native geometry/pose/contact/temporal clearance proofs pass; root
optional exact paver integration and explicit tiers. Independent
source depth proof removes ~1.085M submitted triangles over the
three CPU subset passes, no actual parity/hardware claim yet.
Both compile and remain separately optional; actual browser gates pending.

V76 actual full-native matched day geometry proof passed (same staged
skyline proxy; 1.65m) with the visibly corrected portal and arched
west shop rhythm. V79 addresses actual observed flat cream surface
and incorrect red ground trim: exact newly mapped native cream
PBR pin, 35,620 metric edges max relative .00882%, no degenerate
triangles; source maps/shader/geometry exact restore tested. Actual
V79 visual proof pending. Next continuous source quality gate.

V78 first actual ten-distinct-near A/B passed all native source,
movement state, PNG restore checks. +47,386 submitted triangles /
+24 calls; groups mostly behind/to sides at Mid west bearing, only
106 pixels >8. Need eastward and full-context population visual
proof before claiming a street-life quality leap.

V79 actual hero-local day gate completed: visible metric brick relief,
but a cool-blue gray cast contradicts the source pale warm off-white.
Candidate not selected. Both 1,236,993 triangles/138 draws; no browser
errors/failed/external requests. Private matched comparison and report.
Next source-relative color correction before full-scene lighting review.

V80 engineering Palace new illumination source prep: 93,136 exact
receiver triangles with 71,864 source blockers; all UV charts retain
their area through normalized uint16, native 2/2 exact/hash/shader
tests passed. Physically simulated broad wash follows corrected
structural levels; 24-sample CPU Cycles bake ongoing. Source and
recovery pack archived; no rendered realism claim or default change.

V81 source-relative PCW1 material integrated as optional exact V79
engineering review. All 1,048,576 actual source texels checked,
native source pin/lifecycle tests passed; partial day-only authored
color compensation is not calibrated reflectance. No geometry or
draw changes. Actual matched visual comparison pending.

V77 actual PGL1 west-local dusk OFF/ON/OFF completed, same local
heritage/real planar receiver (not far skyline). All 2,972,565
tris /484 calls, exact restore; walls visibly brighten with a more
continuous wash. Old geometry only; no production selection; V80
new engineering native bake separate. Verified private proof.

V80/V81 native compatibility: exact source UV2 irradiance, UV3
metric maps, contrast and warm material shader chain 3/3 tests passed.
Actual source image bake remains in progress.

V80 actual CPU Cycles bake complete (24 samples, 4.437M defined
texels); 2.233M strict interior overlap audit passes, 90.65% native
face-centroid validity, source geometry exact. Linear/source atlas
packed and private manifest verified, actual dusk gate pending.
V81 actual daylight hero-local PCW1 corrects cool-blue gray toward
neutral warm stone, still too dark compared to pale source tile.
Both scopes exact 1.237M triangles/138 draws, no browser errors.
New V82 expanded street flow integrated as optional exact source
cohort, 56 total figures incl 44 distinct underlying identities.
Actual scene density comparison underway; native silhouette
projection indicated ~4.8× fresh visible body pixels, not photorealism.

V83 new exact engineering baked light compiled into optional
review, V79 metric source and PCW1 hooks compose; old native V2
source remains separate. Actual dusk visual comparison queued.

V84 source-supported ferry central museum and pale upper ring
integrated separately (default OFF), native F04/F06 exact source
and F05 movement injection 9/9 root tests pass. Both together
+1,556 native triangles and 29 draw meshes; actual browser/eye
views and boarding tests pending. Real twin aft stairs still
unresolved; no new invented stair layout.

V82 actual full staged-proxy dusk pair passed: 24→32 added native
models, 3.531M/1167→3.577M/1182 submissions. Clearly more visible
close figures, though game-like lighting, material and character
quality remain. No errors/failed/external requests. Full matched
proof privately archived. V83 actual new engineering light next.

V83 actual engineering illumination at gain36 rendered both
same-source native frames cleanly but failed visual gate due
severe Monte Carlo noise/bright speckle. Not selected. Source-
space geometry-aware denoise in progress, then gain/visual review.

V85 source-world denoise completed, 2.233M qualified interiors,
source alpha unchanged, mean light ~1.7% lower. Packed exact native
source and optional subdued gain18/legacy.35 compiled; actual
dusk comparison pending after ferry visual gate.

V84 actual local lower deck museum OFF/ON/exact restore passed;
real source-supported central museum changes visible, native
floor/eye preserved. Still synthetic material/lighting and stair
topology; no production promotion. Ring actual next.

V86 source-conditioned street-canyon diffuse candidate integrated
as optional after selected native geometry/material controls.
77 mapped envelopes, 1404 probes; native 2 tests passed;
actual matched visual comparison pending. Cloud reset recovered
all exact V57–V85 runtime and actor assets; new partitioned backup
avoids repeated incremental downloads.

V85 actual denoised light eliminates severe prior raw-speckle and
shows coherent more natural warm bands, both exact same source
geometry, no browser errors. Still stylized. V86 first actual
shader compile exposed negative-coordinate subtraction; syntax
fixed + native regression, rerun actual. V87 three source-supported
Peace bays integrated optional; native test and actual visual pending.
Private consolidated core + pedestrian partition manifests verified,
all four chunks owner-only SHA verified; exact recovery now needs
four downloads, not twelve incrementals.

Actual V86 UCF source local 3-frame pass, same draw/triangle count
and exact restore; walls brighter but pavement turns pink versus
source, reject blanket trial. V88 wall-only candidate preserves
upward-facing native paving and uses lower gain. Actual isolated
MakeHuman/native motion candidate 8/8 rendered without errors,
but higher resource use and less convincing generic logo outfits/
hair than existing Rocketbox, not selected. Source rights and
native archive retained; seek materially better human appearance.
V87 integrated Peace actual root native 6/6 passed; visual pending.

V89 optional ferry source upholstery and beam-aligned skylight,
root actual native 9/9 passed; independent source appearance
render gates pending. Preserve existing route and native floor.

V88 actual corrected wall-only diffuse native 3-frame local
proof passed; floor blue-gray preserved, modest warm wall fill,
same native submissions and exact restore. Still visibly synthetic;
no production promotion. Verified private actual proof.

PRV86 actual root boot refuses mismatched native material pin
877965. Native tests still pass; no actual visual or promotion.
Agent investigating exact runtime source signature; preserve guard.

Two consenting source-native HSRD-100 stationary scans visually
promising in 32 actual isolated front/back day/dusk 3m/8m
frames, realistic clothing and pose vs existing Rocketbox.
No visual claim for movement or integrated scene. Optional
source-bound stationary contact/placement and in-scene tests next.

V87 fixed minified native pin now passes actual hero-local three
frames, exact restoration. Source storefront morphology improved
but dark glazing remains and translated third bay not tested.
No production selection, actual proof privately archived.

V89 FRo1 and FC1 actual local-vessel browser gates now pass both
three-frame daylight eye-height OFF/ON/OFF sequences with exact
restoration, zero errors/failed/external requests. Correct source
lower grey-green upholstery and broad roof beams are evident,
but glass and cabin materiality remain synthetic. Keep optional,
not selected for release. Private comparison and SHA manifest
verified; see ACT34-V89-FERRY-CABIN.md.

FR1 V84 actual vessel-local dusk OFF/ON/OFF passes 1.65 m
and exact restoration, 24,124 fewer submitted triangles, two
extra calls. Corrected rail profile visible; still synthetic.
Optional only. Verified private actual proof and manifest.

V87 translated Start58 source-registered hero-local dusk triple
passed, exact restoration, no error/failed/external; dark glazing
persists, so preserve morphology as optional. Reference evidence
suggests real directional opposite-façade reflection rather than
unsupported emissive fill. Independent optics candidate underway.

V89 integrated latest source candidates passed 4 actual full-scene
640×410 dusk 1.65 m views with native Palace V76/denoised lighting,
PRV86, V79 crowd and FC1/FRo1/FM1/FR1; actual full skyline upgrade.
No errors/failed/external requests. Representative visual quality
still synthetic; 1.75–7.63M aggregate triangles and 450–1486 calls
exceed architecture budget. Source-bound lighting, cabin/glass,
human realism and exact reflection work reduction prioritized.
See ACT34-V89-INTEGRATED-QUALITY.md and verified private proof.

V90 HSRD one source-native stationary adult actual six-frame 3m/8m
west-local integrated dusk review passed. Existing moving/standing
cohort snapshots and disabled frames exact; no requests/errors.
The scan is visibly more natural than synthetic people but static,
optional only. Full-scene attempt stopped before first frame due to
software cost; no claim full integration or real-world measured visitors.
See ACT34-V90-HSRD-ACTUAL.md and private actual proof.

V90 stationary B source and native-resolution BC7 passed actual scoped
3m/8m matched renderer parity. Actual BC7 sRGB format confirmed, source
and codec disabled/render restores exact; scan region MAE .513/.655 and
p95 max-channel 3/4. The screenshot pair visually preserves detail.
Retain canonical PNG; optional BC7 for verified B only. Not a hardware
VRAM measurement or walking-human claim; additional actual gates remain.

FCV1 lower cabin actual daylight vessel-local three-frame gate passed.
Geometry-derived light field and clear glazing improve brightness and
material separation, but the cabin still feels synthetic and the city
reflection remains unverified. Exact OFF restore, zero errors/failed/external
requests, 231,488/72 to 229,140/69. Optional, not promoted. See
ACT34-FCV1-ACTUAL.md and private checksum proof.

Owner priority update: defer detailed people and vehicle development until
the buildings, materials, streets, vegetation, water and physical lighting
achieve convincing lifelike quality. Existing optional actor work is
preserved without further refinement in the environment-quality phase.

DVB1 Palace shaft actual two independent eye-height heritage-local dusk
triples pass; exact restores and no errors/failed/external requests.
Very small shaft visibility improvement (MAE .166/.381), but synthetic
bright cornice bands remain. No selection. Source/material correction
underway; see ACT34-DVB1-ACTUAL.md and verified private proofs.

PRP1 actual primary/aux camera audit repaired; west-local matched Mid
dusk triples pass with exact restore and no errors. Actual native
opposite-building reflection is faintly visible, same geometry and
draw counts; strict moved-camera fallback retained. No promotion.
See ACT34-PRP1-ACTUAL.md. Source-pinned V90 optional one-boot environment
review lab composes PRP1, DVB1, FCV1 and R2 without changing production
entry; deterministic pin/tamper tests and ESM compilation pass,
actual joint verification pending. See ACT34-V90-ENVIRONMENT-LAB.md.

R2 exact V56 native full-scene profiling boot passed; the actual start
baseline render was stopped before the first framebuffer after excessive
cloud software time, so no pixel parity or performance selection.
Prioritize physical environment verification before optimization.

V92 source-pinned optional physical environment lab composes PCF1
ceramic/terracotta, NSF1 genuine granite wet finish, V91 source-textured
bank foliage, MAP M1 paired mirror halls and FPD1 ferry physical detail.
All independent native gates passed, 2/2 deterministic/tamper lab tests
and compile passed. Actual co-enabled quality proof underway. User
priority: buildings/physical scenery first, no detailed actors/vehicles.
See ACT34-V92-PHYSICAL-LAB.md. No production entry or defaults changed.

PCF1 actual Mid195 facade-only dusk triplet passed (1,259,378 triangles,
152 calls unchanged, MAE1.9695, 29,613px>8, exact restore). Ceramic and
terracotta read somewhat cleaner, but intense orange bands/dark glass
remain far from lifelike. Optional only. V92 full reveal baseline
stopped before readback, and joint west NSF1 guard rejected exact native
Finish56 shader ownership change. Repair NSF1 registration to selected
V56 source rather than loosening its gate; no joint quality claim.
A source-native Cycles lookdev comparison is next to diagnose
geometry/material vs browser lighting. See ACT34-PCF1-ACTUAL.md.

FPD1 upper-day FCV1+museum source vessel-local actual three-frame
review passes exact restore, 238,348/53→260,472/56, MAE2.5684,
7,268 pixels>8. Pale casings and ceiling closer to source; dotted
distance edge artifacts still visible, no selection. Diagnostic
geometry/shading refinement underway. See ACT4-FPD1-ACTUAL.md.
V93 selected-V56 lab fixes NSF1 exact shader registration lazily
after native source modes; preserves ownership and opt-in gates.
2/2 native composition tests/compile pass, actual review pending.
See ACT34-V93-SELECTED-V56-LAB.md.

Exact source-native Cycles Mid195 1.65m physically based local street
lookdev completed: 847,383 triangles, 316 fixtures/lights, 640×410 raw
32 spp CPU2; bracketed sky-exposure +2.4 EV, no claim of calibrated
photometry. Official standalone OIDN 2.4.0 independently verified and
applied twice to raw linear EXR (color-only and approximate native
feature guides); all repeated display frames exact. Ray-traced shadows
and less uniform warm trim improve the look, but actual geometry and
blank lower interiors remain recognizably synthetic. Major source-backed
ornament/bay and actual shop-depth reconstruction next, then physical
lighting bakes, not more arbitrary lamp/exposure tuning. No production
selection. See ACT34-CYCLES-OIDN-REVIEW.md and private actual proofs.

V93 exact selected V56 joint PCF1/NSF1 west-local Mid195 actual
OFF/ON/OFF passes 3,072,715/464 unchanged, MAE2.288,28,728px>8,
exact restore, zero errors. Cleaner upper materials, slightly more
matte stone; not a major realism leap, joint only. Isolated NSF1
close view pending. See ACT34-V93-WEST-ACTUAL.md.

Actual source Cycles transport separation recombines native diffuse,
glossy, emission and environment to scene-linear Y residual <1.7e−7.
Sparse native role samples show direct diffuse dominates cream 83.2%,
red 66.1%, trim 82.0%, with view-dependent glossy 6–16% and diffuse
bounce 5–18%. The flat storefront emissive cards remain apparent.
This directs a depth-rich source hero and actual fixture/UV2 diffuse
bake rather than baking glossy into albedo or adjusting global gain.
Not calibrated photometry. See ACT34-CYCLES-TRANSPORT-AUDIT.md.

V95 actual narrower source east asset review excludes west/water/ferry/rail,
preserving full native skyline and source MAP/foliage/sky/lights.
Joint V91+M1 Reveal dusk 1.65m off/on/restore exact, aggregate
1,067,584/205→341,224/190 (68.0% fewer triangles in this scope),
MAE .318, 1,034px>8, zero error/failed/external. Visual change is
subtle, more organic dark bank and less luminous low-bank screen.
No hardware performance or full-scene reflection claim, no selection.
See ACT34-V95-EAST-ASSET-ACTUAL.md, independent translated proof next.

V94 Palace lower physical aperture/case source actual Mid195 640×410
dusk 1.65m scoped review passes three frames: 1,259,378/152→
1,260,281/156, MAE7.099, 46,747px>8, exact restore and zero errors.
Visible true recessed warm display framing improves from flat black
apertures; central dark spaces retained, the Omega display brightness
needs lower-gain/other heading test. No production selection.
See ACT34-V94-PALACE-LOWER-ACTUAL.md. Source-specific structural
and physical material reconstruction remains the quality priority.

V94 Palace lower west-facing source Mid225 at gain .7 actual heritage
triplet 1,000,178/99→1,001,081/103, MAE.434,2,345px>8, exact restore,
zero errors/failed/external. Visible real warm inner case surfaces
ahead of native backing; lower gain restrained, still source-limited.
See ACT34-V94-PALACE-LOWER-ACTUAL.md. Peace relief V94 first actual
runtime refused exact V76 base batch count changed by Palace
engineering geometry; corrected V94b selected source variant tested
native/minified4/4 with upper bake and PRV86, actual proof underway.

V94b actual exact selected V76 Peace lower frieze/granite source
joint review passes Mid287 680×460 1.65m dusk west-local:
1,719,772/462→1,767,068/464, MAE.26597,2,039px>8,
exact restore, zero errors/failed/external. Visible actual curved
medallion/shield relief replaces generic crossed motifs, while
surrounding lighting/material realism still insufficient.
See ACT34-PEACE-RELIEF-ACTUAL.md, optional only.

PHB1 source-calibrated Palace bay8 three-storey native geometry actual
daylight scoped Mid195 640×410 at1.65m with PCF1 held on: three frames,
1,259,365/139→1,260,849/142, MAE1.259,7,515px>8, exact restore and
zero errors. Real deep layered pale cornice and curved return
morphology clearly changes one bay; transition to old neighbors is
deliberate prototype, not continuous lifelike facade. New surface
unbaked; actual matched physical Cycles scene prepared and unchanged-rig
render underway. See ACT34-PHB1-ACTUAL-DAY.md. Do not select default.
Codex 10:05 quota reset attempt immediately failed with same reported
12:05 PM limit (timezone unconfirmed); root continues source work.

V96 optional source-pinned architecture lab combines actual scoped
Peace V94b frieze/stone, PHB1 unbaked upper hero geometry with PCF1
active, and V94 lower Palace case/structural occlusion. 3/3
deterministic/tamper-failure composition tests + compile passed,
exact upstream material/bake owner guarded. Daylight joint controlled
comparison pending, no default. See ACT34-V96-ARCHITECTURE-LAB.md.

PHB1 matched actual physical Cycles 640×410 32-spp original rig:
source bay's layered relief and depth are materially clearer, but broad
pale band is hot and the one-bay seam still visibly breaks continuity.
Matched 320×205 24-spp equal-power fixture trial rejected (new ceramic
linear luminance 2.88×, little clay benefit). Actual HDR retained; OIDN
color and approximate-guide diagnostic, paired plates, and private
checksummed manifest archived. See ACT34-PHB1-PHYSICAL-LOOKDEV.md.
Next extend verified regular geometry continuously, preserve specials and
turret, then fresh diffuse bake. No default or photorealism claim.

V96 combined day architecture lab actual source-west-local completed:
two fixed 1.65m stations, six actual browser frames, both exact OFF
restores and zero browser/failed/external requests. Palace:
3,072,702/451→3,122,844/457 triangles/draws; 7,515px >8, MAE 1.259.
Peace: 1,748,723/468→1,788,297/470; 1,713px >8, MAE .341.
Visible source relief/geometry but one-bay discontinuity and flat
lighting remain. No selection. See ACT34-V96-ARCHITECTURE-ACTUAL.md.

PHB2 replaces the isolated PHB1 sample with ten source-supported regular
Palace bays (30 apertures, 360 rusticated courses, continuous profiles).
Native geometry 4/4; source endpoint joins within0.117mm, ordinary joins
within2.9e-9m. Actual two-view 640×410 day six-frame native heritage
scope passed, each +23,844 triangles/+3 draws; exact restores and zero
errors/failed/external requests. More coherent relief but new trim is too dark
and unbaked; physical-lookdev/fresh diffuse bake needed. See
ACT34-PHB2-ACTUAL-DAY.md. No production default.

Shanghai Tower T1 world-height/double-skin dusk material actual native east
scope at two translated shore positions and closer ferryEast, 9 frames with
all exact restores, unchanged triangle/draw counts and no browser errors.
Noisy inverted old shader replaced by coherent glass/level structure; still
too dark and flat. Source photo color-ratio diagnostic suggests localized
lighting/material calibration rather than global gain. No default. See
ACT34-TOWER-T1-ACTUAL-DUSK.md.

V97 source-pinned optional native full river/skyline lab composes T1 with
the V95 museum and foliage candidates; deterministic generator/tamper
test passes. Compiled separate derivative, actual full native reveal
A/B underway, no promotion or full visual claim. See
ACT34-V97-RIVER-TOWER-LAB.md.

V97 full actual reveal dusk 640×410 1.65m: all three full unmasked
frames passed; source rails/water/reflections visible. Joint V91+MAP+T1
3,914,720/888→1,735,640/843 triangles/draws, exact restored frame;
MAE.81435, 5,742px >8, no browser/failed/external requests. More coherent
foliage and smoother tower appearance but visibly synthetic buildings;
not hardware FPS or photorealism. Full actual source proof privately
archived. No default. See ACT34-V97-RIVER-TOWER-LAB.md.

T2 optional source-pinned Tower material candidate corrects physical
height in all moods, not just dusk; bounded source-informed dusk inner
core radiance trial without global gain. Source/fixture native 5/5 and
compiled derivative pass, actual dusk/day/night visual checks still needed.
See ACT34-TOWER-T2-WORLDHEIGHT-CALIBRATION.md, no default.

NPM1 actual Peace daylight native West-local five independent frames pass,
all1,748,723/468 triangles/draws, exact restore and zero browser errors.
Source-mapped shadow is visible, less glaring warmth; fixed V56 projected
satin >235 fraction44.07%→1.45% joint (material10.41%,transport37.29%),
far74.12%→7.06%. Still synthetic; facade-specific sun/sky physical
transport under development. See ACT34-NPM1-ACTUAL-DAY.md. No default
before additional views and light-mode tests.

NPM1 additional actual two daylight views (Palace and downward Peace):
six frames, unchanged geometry/draws and both exact restores.
More coherent shadow and matte warmer ground, some insert glints remain
too bright. Material and daytime visibility candidate is promising,
actual dusk/night material/transport controls now in progress.

V98 optional full native river scene composes exact RSP1 physical water
and C1 Convention Centre geometry/glass/stone with V97 held active.
Deterministic source/tamper test and compile pass. Separate and joint
full actual visual proof pending. Main unchanged. See
ACT34-V98-RIVER-CONVENTION-LAB.md.

NPM1 actual dusk/night 8-frame independent transport/joint checks passed
bounded neutral gate (one pixel/channel max1 each; exact source OFF
restores, no errors). Richer matte daylight appears credible but joint
material substantially darkens dusk/night and loses wet highlights.
Keep daytime combination as review candidate; retain original dusk/night
for coherent integrated visual work. Source mood gate bounded not
bit-identical in the transport-only installed shader.

V99 optional West integrated actual review source prepared: continuous
PHB2 geometry+V94b Peace relief and lower Palace, verified NPM1 daylight,
separate PCR1 clay color trial. Deterministic source/tamper test and
compile pass, ownership guarded. Actual four frames/view pending.
No main change or photorealism selection. See ACT34-V99-WEST-PHYSICAL-LAB.md.

V98 actual full reveal dusk five independent/joint native frames pass,
new OFF identical previous V97 joint; exact restore, zero errors.
Water1735640/843 unchanged; C1/joint1738040/843 aggregate mirrored draws.
Far reflection stripe ratio8.77/2.59/4.03→6.90/1.97/2.59 water-only
(fixed actual crop diagnostic, uncalibrated source), near little change.
C1 replaces cartoon green/pink waterfront with neutral darker physical
glass/hall; closer view needed. No default. See ACT34-V98-RIVER-CONVENTION-LAB.md.

Updated ACT34-HERO-ENVIRONMENT-QUALITY-GATE.md consolidates the subjective
actual visual scorecard and ordered work: joined West review, facade
physical lighting/glass, moving-ferry source water/skyline, physical
cabin, then complete Act3/4 full representative quality gate. People/cars
deferred per owner; no claim that technical tests equal near-photo.

V99 actual joined West day Palace and Peace eight frames pass,
both exact restores and zero browser errors. PHB2/Peace relief/lower
Palace/NPM1 co-ownership proven; incremental PCR1 near Palace MAE .296,
max21, Peace unchanged. Geometry and pavement better but dark flat
source glazing and facade light still fail quality bar. Actual FDT1
opaque façade native daylight physical light transport next.

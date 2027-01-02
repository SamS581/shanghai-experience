# Checkpoint 06E · Paired modeled ferry terminals and continuous route

Development integration, not the Phase 2 exit gate. Reuses the exact prior
F02/F05 physical terminal halls, roofs, rails, bridges and pontoons, with
source-supported West renewal material palette from October 2026 Shanghai
Observer photos (works stage, not surveyed final terminal). No private
reference image pixels. Source-native asset branch
`dot/phase2-paired-terminals-native` exact commit
`14679ae372344442c163072b4dd873242c9f330c`; GLB 29,733,480B, SHA256
`d91939380f48ba702038b2dd96e98da2f73b38f2befbc017fd6b9afc10aee5b6`.
354 meshes, 201,658 native triangles, 30 authored lights. Independent
imported source verification: 3,597 floor rays, max offset 2.337mm; eight
open plate support rays and two actual closed-barrier physical ray checks.
Portable terminal native source proofs and owner-only masters archived.

## Explicit geographic and physical evidence

West mapped route reaches actual source ticket threshold at 860.772485m
(E235.159174, S580.983725). Do not append the terminal after the former 903m
map-only preview end. The integrated controller enters the modeled narrow
source gate after the traveler reaches its center, continues along the actual
source hall/gangway centerline, then reaches exact flexible plate and lower
source vessel floor edge. East reverse route leads across its native bridge
and actual hall to modeled city exit. Agent native imported source floor rays
and gate/plate states passed before integration. Actual root terrain land
height remains modeled 0m; root removes old flat pier support when native
terminals mount (the downward bridge centerline remains over water, not
intersecting mapped land). Native absolute E/up/S registration unchanged.

Real 967.4357m terminal-reference chord. The original source F05 authored
side-berth center path (not a measured maneuver) clears each modeled pier
sideways 21m, turns into chord and glides to eastern side berth. Center path
length 977.041042m incl. clearances, compressed 82s. Reproduced independently
with actual Overture full water and OSM pier polygons: 601 time samples ×
647 rounded source hull points = **388,847** checks, zero outside water or
inside pier polygons. This is a geometric source-polygon check, not real
marine navigation, maneuver verification, or claims of actual berth grade.
The West/East exact modeled plate joints align source vessel local side
floor (lower −1.60 world, upper 1.12 world) and float −1.48. Authored route
maximum grade West7.19%, East9.15%; no surveyed pier, floor height, accessibility,
current real docking, or actual paired upper staircase evidence. Authentic
West 18:10–18:20 winter departure narrative, time compression disclosed.

## Same primary app controller

On the metric development route, arrival at the gate threshold transitions
continuously into the source terminal route. No geographic space warping.
Source modeled ticket gate centered, then bounded corridor and hall, native
gangway plate and exact lower deck local handoff. Vessel doors and berth
plates open **only** when at their own modeled berth; opposite barrier
closed, both closed underway. Guide or manual departure from safe interior,
user free-look and movement on the verified lower cabin corridor during
motion. User cannot depart from exposed side gate, walk through museum
cases, through closed gates or into unverified upper stair. At east berth
native side threshold handoff opens exit corridor, stops at mapped-source
terminal city approach (Act 5 skywalk not yet commissioned). Root still
retains direct upper off-berth preview as development review, not a fictional
seamless staircase. Source actual imported lower safety proof: 180 floor
rays and 7,200 radial body clearance rays, no fails in conservative corridors.

47 static Node tests verify the gate/plate world continuity, safe body
position, modeled crossing time and full guide path across both terminal
routes and vessel. `tools/metric/audit_berth_motion.py` reproduces all
source-map hull samples; `tools/verify_metric_port_journey.py` exercises the
actual primary controller and real native asset floor/state/lighting in the
browser. Actual integrated verification is pending; do not claim phase exit
or release before it passes and images are inspected.

### Integrated seam audit and correction

Nine actual primary browser frames passed independently at 1.65m eye height:
west gate approach, actual gate handoff, sloped gangway, native plate, exact
lower-deck boarding, safe cabin, departure with both plates/doors closed,
midcrossing and actual time advancement. The first east-open gate audit
then found a real existing source sill: at local x−4.8,z0, a downward ray
hit F04 white Y−2.660, not the nominal lower floor Y−2.720. Source code
confirms the modeled sidewall opening bottom `lowerY+1.15−2.18/2=−2.66`;
this is an authored 6cm doorway threshold, NOT terminal collision overlap.
No surveyed sill thickness claim. The actual eye height was 1.59m over
that physical sill. Root now samples explicitly tagged native terminal and
ferry walkable source surfaces and the existing sill **only within the
open doorway seam region**, following the true local support (+.06m at
that specific point) without changing the model or globally lifting the
camera. Any larger deviation than 0.1m remains a failure, not silently
accepted. East-only actual rerun pending; preserve earlier west/crossing
proof and the failing East ray as evidence.

### Final integrated controller verification

All four east rerun actual primary frames passed after localized source sill
support correction: open native gate eye 1.65 over actual F04_white step
(+.06000015m), continuous east disembark seam eye 1.65 over native lower
floor, native east sloped gangway eye 1.65, and exact city forecourt endpoint
arc62.394738m eye 1.65. Combined thirteen actual WebGL primary browser
proofs: nine West/gate/boarding/underway frames and four corrected East
frames. Open gate and source plate states matched both modeled berths;
all actual eyes within 0.000131m of 1.65, no GL/console errors or matte/bloom
violations, actual user-guide gate/boarding/disembark transitions pass.
Full route time and real-world modeled motion also covered by 47 Node tests.
These are sampled actual frames/control transitions, not a fully rendered
whole tour, independent real mooring survey, or photorealism acceptance.
Native architecture/interior is recognizable but sterile, sky and materials
synthetic, urban waterfront and greenery still incomplete. Work remains.

# F05 — contemporary lower-side berth and terminal adapter

**Scope:** independent reversible candidate for Act 4 of Shanghai: Dusk to Neon. Preserve F02 historic upper-end gate variant and F04 contemporary vessel. This is not a surveyed or certified berth, not actual vessel operating guidance and not the full Bund/Pudong route. No changes to main, root integration, or F02 source.

## Contemporary source evidence and map constraints

[Shanghai's 14 October 2026 facility renewal](https://sh.people.com.cn/n2/2026/1015/c138654-41722532.html) replaced the Jinling East Road pier and steel access bridge. The [operator's 29 October announcement](https://www.shobserver.cn/sgh/detail?id=4084708) scheduled Dongchang pier and steel access bridge replacement for 12 November 2026. New drawings, actual dock levels, exact berth heading and stern/bow positions were not available. Do not copy older visitor photographs as exact post-replacement geometry.

The [July 2025 Labour Observer ferry report](https://www.51ldb.com/shsldb/2025xlrx/content/83ae56b6-9d29-4403-bf51-6ec36176a353.htm) specifically describes real level differences between vessel edge and dock and an attendant controlling passenger admission. The [2024 Shanghai Observer F04 source photo](https://www.shobserver.cn/sgh/detail?id=1379926) visibly shows the contemporary vessel's lower central side opening onto a boarding platform and a bilingual level/gap warning. The source photo is at a launch-era dock, not evidence that the actual Dongjin berth looks identical. Historical photos of both ferry terminals show metal trusses, plate decking and curved blue gangway canopy: [Dongchang](https://sg.trip.com/travel-guide/attraction/shanghai/shanghai-ferry-94502/) and [Jinling](https://you.ctrip.com/sight/shanghai2/132467.html). Appearance class is used, not a reconstruction of actual 2026 replacement steelwork. No source images embedded.

Use exact prior pinned F02 OSM documents (OpenStreetMap contributors ODbL) and shared geographic frame:
- West original OSM stop node 530696825 v9 at EN [269.490300610,559.981100000], seaward edge way 160033700 v4; routed shore/gangway nodes way 914661627 retained.
- East original node 530695728 v13 at EN [1187.388693653,865.585962500], platform way 165246084; routed shore/gangway nodes way 964420101 retained.

A real nominal 27×10.6 m rounded hull centered perpendicular to the west marker at a short side gap intersects the nearby mapped pier protrusion. Rather than alter geographic scale or pretend the F02 marker is a door, F05 retains that marker and follows the existing mapped seaward pier edge to a **separate authored contact 10 m along tangent**, EN [276.181482994,567.412659615]. The east contact at the original OSM node fits. Both vessel side orientations are derived from pier-edge tangents; selected sides +1 west / −1 east match the respective shore, but actual sailing-specific mooring orientation remains unknown. Mapped strip testing and hull coverage checks are computational bounds, not a professional navigation clearance assessment.

## Local heights, tide and transfer

F04's published hull depth/draft support the 0.8 m lower freeboard (not an exact passenger door level survey). The F04 visual model has upper floor worldY=-0.11 m nominal, lower floor -2.72 relative, waterline -3.52 relative. F05 keeps those model values; no datum conversion. The [published Huangpu Park gauge table](https://www.shmh.gov.cn/shmh/shmh/upload/202111/1115_142919102_200.pdf#page=17) lists long-term mean high 3.14 m and low 1.29 m using Wusong datum, difference 1.85 m. The [TU Delft/SWA study](https://repository.tudelft.nl/file/File_a4b74af6-22e0-446e-a3a0-59e6f681218c#page=29) independently reports 1.83 m. F05 tests an authored nominal ±0.925 m envelope only. Do not infer the gauge value at actual 19:15, historical tide, storm/flood level, gangway safety, or certified accessibility.

- Floating deck follows the vessel and tide, set 0.12 m higher than lower passenger floor, not the original fictitious upper F02 end access.
- Nominal physical hull-to-platform gap 0.55 m; actual authored deck edge 0.63 m from contact. Ramp plate spans 1.67 m including inward hinge start at 1.04 m from edge, 7.19% nominal grade. The extra 0.34 m on the native boat floor transfers to x=±4.88, not a jump. Plate top has actual deck cutout/notch and tiny physical overlap lip at native seam; route endpoint coordinates remain exact.
- F05 routes 73.619 m west and 62.395 m east, keeping fixed F02 hall coordinates and original mapped gangway bends. Local changes are explicitly authored. Grade family about 15.10%/14.88% nominal and at most ~19.34%/19.22% across chosen mean-tide range. These are engineering checks of the authored model, **not accessibility compliance claims**.
- Afloat both side ramps retract/hide and the closed boarding barrier is shown; F04 vessel opens only the appropriate lower door at corresponding endpoint. Departure blocked while player is at the threshold. Continuous lower side walking, authored ride, lower east exit, no teleport. The same F04 stairs and upper ring remain free to inspect; actual stair position is inferred.
- Centerline excursion first clears west berth sideways, transitions toward geographic chord, then takes east berth tangent near the dock. The authored turn maneuvers and 82 s crossing preserve scale, but deliberately compress transit time. This is an appearance model, not an actual navigation or vessel-control simulation.
- F04 research identified public 2026 summer Dongjin service ending by ~18:30. 19:15 is the narrative twilight beat, **not a factual timetable**.

## Physical candidate

F05 calls F02 hall builder with previous pier envelopes disabled, removes only old route groups from the **new candidate instance**, retains exact prior F02 west/east buildings and elevated east bridge, then constructs new mitered lower graded steel gangway and floating deck. Material/geometry changes are reversible via independent module. Bounded pontoon body, realistic broad blue curved canopy and steel rib/truss geometry, textured metal plate decking, rail posts/flanges, rubber fenders, mooring motifs, bilingual gap warning, warm small lamps, explicit plate and operator-style closed gate. All are original geometry and material maps, no projected photograph. Current close surfaces still CG; do not promote as final realism. F02/F04 public source and main are unchanged.

## Reproduce / integrate

From separate F05 branch:
```sh
npm ci
node --test ferry-side-berth-f05.test.mjs
npx esbuild ferry-f05-review.js --bundle --format=esm --minify --outfile=dist/ferry-f05-review.js
python -m http.server 8789
```
Restore owner-private `private-assets/pudong-architectural-heroes-meshopt.glb` using previously verified F04/other bundles (SHA256 `71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef`), then localhost:8789/ferry-f05-review.html. Debug 1–5 station jumps separate from actual live route; WASD walk, drag-look, G optional local drift, Space departure when inside. For actual proof, `python ferry-f05-proof.py --out private-review/f05-full --native-deep`. The same renderer with `?tide=-0.925`/0/+0.925 tests authored tide, `?lite=1` uses shallow visual diagnostics, `?city=0` removes distant context only. For full proof use the actual native city asset with existing exact F02B Dongchang duplicate removal.

API for later integration:
- `f05Routes(deckY,tide)`, `sampleF05(bank,arc,lateral,deckY,tide,routes)`, `berthFrame(bank)`, `fixedSideSeam()`, `safeSideHandoff()`, `crossingF05(t)`. All geographic metrics fixed.
- `buildTerminalF05(scene,{deckY,tide,includeEastBridge,includeShore})` creates independent terminal candidate with floor meshes and `setProgress(t)`; includeShore off by default to avoid duplicate root shoreline.
- `makeF05Traversal({deckY,tide})` stage-based route/deck state, routeAdvance and deckAdvance, departure gate, preserves lateral transfer. Use shared root camera bearing as independent user-controlled orientation, never force camera to path.
- F04 `buildContemporaryF04().update(t,dockedSide(t))` closes side openings when afloat; F05 wake is visual only.
- Private recovery artifact manifest pins exact source revision/build/proofs in owner Drive. Never put private Drive IDs, raw photos or heavy assets into public Git.

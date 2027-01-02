# Inland Nanjing source-specific middle context (V61)
## Source research and visual interpretation
The native V59 full west-facing comparison reveals generic extrusions and
a vacant continuation beyond the detailed Palace/Peace walls. A fresh
public OSM extract, sourced by the independent research checkpoint
aa3deb4ae89acea07fa6e808db1d4ff5642067bf, supplies exact versioned
way geometry for the **visual** corridor, not an expansion of travel.
The 486.1117m polyline is the two connected actual pedestrian OSM ways
177993351 and 226657316, using the same EN coordinate origin and scale
as the original. The existing actual 80m route and first-person
collision domain remain intact. Municipal planning description:
https://ghzyj.sh.gov.cn/hp/20200927/d24fca6050f043b8b69e87d7f5b32953.html
confirms the pedestrian extension crosses Henan, Jiangxi and Sichuan.
Municipal commerce source:
https://sww.sh.gov.cn/swdt/20200927/66a808810b0840548834f938220379d0.html
identifies the restored commercial and brick/timber frontages.
Government tourism source:
https://www.meet-in-shanghai.net/cn/news/return-to-nanjing-road-walk-like-this-522242/
describes the six-level neoclassical Meilun and connected Central
historical buildings; the courtyard is not filled by this candidate.

Reference-only fresh licensed architectural source photographs
(no reference pixels in runtime or Git):
- Central restored commercial corner, Antigng, CC BY-SA 4.0,
  https://commons.wikimedia.org/wiki/File:改建后的中央商场.jpg
  source dark gray classical relief, chamfer, large semicircular glazing,
  simpler pale modern top band (2017).
- Meilun restored facade, Antigng, CC BY-SA 4.0,
  https://commons.wikimedia.org/wiki/File:改建后的美伦大楼.jpg
  source dark gray rustication, true two-story gallery with three
  projecting upper columns and layered roof cornice, modern roof inset.
- Meilun older exterior, Livelikerw, CC BY-SA 4.0,
  https://commons.wikimedia.org/wiki/File:Meilun_Building_Shanghai.JPG
  corner articulation reference only; old tenant/media signs not reproduced.
- Ci'anli (Fu Li), Livelikerw, CC BY-SA 3.0,
  https://commons.wikimedia.org/wiki/File:Fu-Li_Building.JPG
  historical 2014 grey brick, pale horizontal trim, arched window
  surrounds, visible balconies and pale roof dormers.
- Ci Chang Li, Shwangtianyuan, CC BY-SA 4.0,
  https://commons.wikimedia.org/wiki/File:Kakao_Friends_at_172_East_Nanjing_Road-20220828.jpg
  contemporary red brick corner, pale projecting pilasters/trim,
  actual arched retail openings and dark upper sash; old tenant
  brands not asserted now or reproduced.
- Central/Bund commercial ground, Shwangtianyuan, CC BY-SA 4.0,
  https://commons.wikimedia.org/wiki/File:Bright_Bakery_at_139_East_Nanjing_Road-20220828.jpg
  large upper semicircular glazing, rusticated piers, framed retail below.
Private reference archive retains the exact original downloaded JPEG
bytes and credits; source notes and model geometry only committed.

## Explicitly mapped geometry versus look-dev inference
Four source-characterized exact OSM footprints: 1196709516 Central,
1156620261 Meilun, 380339993 Ci'anli, 380339997 Ci Chang Li; eight
additional level-tagged mapped rear/distant buildings, all verified
nonoverlap with prior root western footprints and independent hero IDs.
Central source OSM 8 levels conflicts with visible facade photo bands;
five street-visible bands and 23m model total are provisional. Meilun
6 floors/25.3m assumed, Ci'anli four main levels + visible roof dormers
19.2m provisional, Ci Chang Li 4 levels/16.8m provisional. None surveyed.
Background heights are OSM level count times nominal 3.65m, and facades
low-detail without identity-specific ornament. Actual physical apertures
and inset opaque glazing rather than window texture over a slab. Four
hero facades use distinct forms/relief and prior real-source CC0 mineral,
red brick and pale ceramic scan textures, not source-photo projection.
Roof profiles approximate and tenant logos not invented. Bounded warm
dusk wash authored, not measured photometry.

Mapping generator verifies source SHA, uses pinned Shapely 2.1.2 for
validated plan geometry. Source path 80m to 486.1117m, 212 section rows,
476 triangulated source-footprint-clipped visual-ground triangles,
8,840.32m², disjoint mapped secondary-road crossing asphalt patches
with provisional widths from lane tags. All triangles provably have
zero source-building intersection area (within tolerance). Original
80m paving end vertex seam preserved within 0.000014m; visual extension
shares native paver shader but not the nearby planar reflection target.
Grade is sampled on the original native ground/context sheet, not a
survey. No migration of route/physics or widening of walk domain.

The first browser attempt with heavy all-building fine frame geometry
crashed before native proof (no frames, no selection). Compact candidate:
149,549 building triangles/77 per-building material batches (original
348,545 triangles/16 global batches). Source hero geometry retained;
distant mapped rear buildings use actual geometric window recesses without
unnecessary frame boxes. Per-building transforms and bounds allow visibility
culling, intermediate geometry wrappers promptly released and vertex
support cached. Three CPU tests pass, actual ray probes hit retail
glazing at 0.36m recess and correct solid wall for all four buildings.
154 arched apertures, 3,025 rect apertures, 174 retail openings, 44 modeled
columns, 22 dormer positions and 62 balconies (authored model, not survey).
Native compact actual browser review required.

### Actual compact native eye-height proof (V61)

Full native WebGL review, 640×410, NanjingMid, heading 260°, pitch 4°,
dusk at 1.65 m; all prior selected V59 material states on in both variants.
Baseline 2,310,202 triangles / 413 draws; review 2,760,277 / 650.
The image changes 3,361 pixels by more than 8/255 in at least one channel;
mean absolute RGB difference 0.861/255. OFF→ON→OFF returns the exact
original PNG and draw counts; no browser, network or connector/terminal
navigation errors. Visual inspection: real additional street volumes appear
at the previously empty vanishing point; nearer generic blocks still obscure
the heritage detail. The scene remains conspicuously synthetic and empty.
The additional cost is disproportionate to this single view's improvement;
keep optional pending a wider source-specific near/far context and culling
test. Private Drive runtime and native image proof are checksum verified.

# Act 3–4: geographic foundation and quality gates (Jan 1, 2027)

Independent Dot handoff for the existing prototype. This is a geographic calibration deliverable, not an accepted photorealistic scene. Work on this branch does not alter main or any of the five paused projects.

## Why change the current geometry

The existing template puts generic towers behind the same straight route coordinate as the ferry, makes the old city a row of interchangeable blocks, and translates the vessel hundreds of metres along the walking path. This cannot preserve the actual view from both banks or from the moving deck. Use one fixed metric map for the shoreline, heritage buildings, eastern skyline and vessel. Keep the two pocket walk coordinates and the geographically compressed threshold separate from world coordinates. Do not bend or scale the skyline to fit the trip's authored length.

The reproducible `reference/bund-frame.json` carries 263 source building rings, 241 shoreline cross-sections, four independently located hero axes and compass/range targets for five stations. It is an ODbL database derivative, not a fully modeled set of buildings. Heights marked `estimated` or `levels` are not architectural measurements; use them only for coarse background envelopes. The input is the earlier publicly committed geographic extract, **not** private images or splats. Its raw origin is 31.23970 N, 121.48613 E, with local x east and z south. The new scene uses a rigid 180° yaw, x west/z north, one unit per metre. The reveal anchor is placed 3 m landward of the mapped river edge at the latitude of East Nanjing Road's pedestrian endpoint; it is a proposal, not a surveyed camera. Preserve walking-eye height relative to the actual floor when a deck is fitted.

## Ferry and temporal honesty

- Mapped terminal nodes [530696825](https://www.openstreetmap.org/node/530696825) and [530695728](https://www.openstreetmap.org/node/530695728) have coordinates confirmed using their public OSM API records (versions 9 and 13). They are terminal reference points, not specific boarding ramps or vessel berth poses. The chord between them is **967.44 m**, bearing 108.41° clockwise from true north. The suggested reveal-to-Jinling chord is **738.70 m**; the actual pedestrian route is longer. The 240 m Act 3 is necessarily a curated pocket rather than a full geographic walk to the ferry. Use a hidden, legible threshold rather than moving the skyline with the player.
- The [municipal ferry guide](https://english.shanghai.gov.cn/en-Individuals-Transportation-PublicTransport/20260813/474fc35ff5a54d51aeeb68b2cb981088.html) identifies the Dongjin route from East Jinling Road to Dongchang and reports west-departure service ending at 18:30. This conflicts with the brief's 19:15 choice. The Dongfu line runs to 21:00 from East Fuxing Road, reaching the same Pudong pier. Keep the requested artistic itinerary pending explicit choice; do not claim a factual 19:15 Dongjin sailing. A realistic option preserving the named route is to board before 18:30 and compress the twilight progression, or preserve 19:15 and research the Dongfu departure instead. The [municipal visitor guide](https://english.shanghai.gov.cn/en-240-hourtransfer-stayinShanghai/20240104/11c79bb6632944aea9814cee6ec823bb.html) reports roughly ten minutes for the Bund ferry; the 82-second authored crossing compresses time by approximately 7.3×. Do not claim the actual boat travels at the scripted 11.8 m/s average chord speed. Use a smooth pose curve with gentle deck sway, then verify actual landing orientations/gangplanks. For realistic modern boarding, [the municipality describes ticket machines at both Dongjin terminals](https://english.shanghai.gov.cn/en-Latest-WhatsNew/20261120/9bc15216333f460ea070fdc0720c8724.html).
- The [Shanghai Tower official observatory](https://en.shanghaitower.com/shagnhai.html) lists B1 exhibition hall and level 118 at 546 m. The 15 s ride/glass-backed cabin of the brief is a devised experience, not established by that source. Confirm real cabin and access before claiming accuracy.

## Reproduction and licenses

`git show` exact source `f8b0a85278ca9989b05ca5fdde367320789114c2:data/bund-osm.json` from the existing public `SamS581/shanghai-bund` repository, e.g.:

```sh
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/SamS581/shanghai-bund.git /tmp/bund-reference
git -C /tmp/bund-reference fetch --depth 1 origin f8b0a85278ca9989b05ca5fdde367320789114c2
git -C /tmp/bund-reference show f8b0a85278ca9989b05ca5fdde367320789114c2:data/bund-osm.json > /tmp/bund-osm.json
python tools/calibrate_bund.py /tmp/bund-osm.json /tmp/bund-frame.json
cmp /tmp/bund-frame.json reference/bund-frame.json
node --test bund-frame.test.mjs
```

The public numerical prior landmark anchors come from `docs/checkpoint-311-pearl-triangulation.json` and `docs/checkpoint-320-three-landmark-triangulation.json` at that same exact revision. These represent fitted roof/axis points and are not cadastral base centres. All data derived from OpenStreetMap in `reference/bund-frame.json` are available under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/); © OpenStreetMap contributors. Preserve this attribution and link in the eventual experience. No raw photos or binary meshes are included. Prior numerical calibration must be checked against new reference photos before asserting exact reconstruction.

## Next implementation gate

1. Replace both Act 3 and Act 4 skyline proxy placements with one shared frame, not separate facing cards. Fit each tower silhouette from actual independent views (Pearl spheres, Jin Mao spire and steps, SWFC opening, Shanghai Tower taper/twist) before filling secondary blocks. Restore a physically consistent river/banks. The old map ends at southern z=720 m, before Dongchang terminal; extend via authoritative OSM, rather than inventing the missing bank/dock. Do not extrude every height as if surveyed.
2. Reconstruct the East Nanjing Road crossing and its transition into the deck; select two real eye-height references looking up the historical facades and three eastward skyline stations (reveal, south translated view, ferry mid-crossing). Source actual view materials legally; [city architectural route](https://english.shanghai.gov.cn/en-CityTour/20240124/f7e7a55118fc43b4aa5d191bb18253a3.html) establishes landmark sequence and [city heritage article](https://english.shanghai.gov.cn/en-Latest-WhatsNew/20261008/69cd932510f3433c92c687ca134faaf0.html) contextualizes Peace Hotel. Planar texture fragments in near scenery are not an acceptable final substitute for solid geometry and clean materials.
3. Solve material/lighting in the actual 3D scene: wet but non-mirror stone via roughness variation and real micro-normal, source-conditioned blue-hour sky, stable city reflection with angle-dependent water roughness. Use true rendered scene views, compare at three translations. Reject stretched facades/duplicated lights/unconvincing foregrounds. Do not promote solely on regression metrics.
4. Model real ferry with independent source views before geometry acceptance. Main stays runnable. Tests here only cover frame, map ranges and continuous terminal interpolation; no actual visual quality or service schedule claim.

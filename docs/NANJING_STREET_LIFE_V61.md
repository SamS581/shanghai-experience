# Nanjing street-life V61: native mid/far context (candidate)
Base: exact V60 root commit `77fa607724b684a7e0e081c7450fe3dd21064447`. Independent branch; no production default change, no browser/realism claim.

## Evidence and scope
The earlier N13/N14 architect photograph references (Snøhetta Peace Hotel/Nanjing East streetscape restoration) support anonymous pedestrian activity and an open forecourt rather than decorative clutter. The density and path timing here are representative authored movement, not a population survey or tracked pedestrians. Exact preserved OSM pedestrian way 177993351 v15 coordinates from the existing repository proof define the continuation. The 80 m walkable branch is unchanged; two continuation-only circulation loops run at arc 112–169 m and 116–166 m. Twelve different authorized MIT Rocketbox source rigs (all original textures, mesh, motion) join the existing 12 unique near people. Repeated source silhouettes remain far from the original cohort; projected angular-size suppression is available for potentially recognizable same-source silhouettes in the same direct view, with hysteresis. It is not a recognition or identity system. Camera/reflection continuity and crowd appearance still require visual testing.

## Integration
`addStreetLifeV61(scene,nanjing,{enabled:true,groundAt,toWorld,mappedMargin})` creates an optional composite group. Exact source WebP meshes and notices are required under `heritage-v18-compact-merged/`; each GLB is independently verified against `heritage-v19-source-pins.json`. The source owner loads once; far actors borrow native geometry/material references and own their separate native skeletons. No alpha/skin tint or source texture change, no far custom skin shader or impostors. Native walk cycle uses distance-integrated source speed and source-sole correction; far animations update at most 30 Hz and recover absolute phase across visibility changes. One instanced contact draw uses posed foot+toe joints and actual floor as support, not a cast-sun-shadow substitute. Max additional 39 body draws / 96,962 triangles + one contact draw; no extra source fetch beyond the near owner. Retire dependents before source disposal.

The review-only `act34-roam-v61-street-life.html` / JS are a V60-derived integration example gated on `approachPeople=v61`; use the existing V60 query flags including `nanjing=v1&lightrow=v40`. It excludes the optional crowd during static ambient probe captures and restores visibility. New inland paving must be installed before the group invokes its ground callback.

## Native results
* 3,904 mapped body/floor tests; 4,392 unique exact floor positions; 61 direct native Three rays cross-check exact triangle support to floating tolerance. Old V60 context ground is an existing backing plane at -0.13 m (not a measured pavement). Minimum mapped footprint margin 6.54 m, guide clearance 32.38 m, minimum native pair center spacing 2.30 m and near/far cohort separation 37.44 m over 1,200 seconds.
* All 12 original source hashes and sizes verified. Diagnostic native GLTF parse strips image declarations only; actual source skeletons and meshes. 156 posed foot checks: planted source mesh floor clearance 4.60–7.93 mm; exact 156 actor root positions and 156 contact matrices; source geometry/material identity and independent skeletons verified; disposal of far dependents caused zero borrowed source disposals. Six explicit angular-guard/hysteresis checks and 16 candidate camera trials. At 2 m arc, 8 far actors within range; at 35/65/80 m, all 12 visible within distance as a cohort; none needed duplicate guard in these particular views. Root actual frustum rendering, silhouettes, motion, reflection, facial detail and contact shader appearance are unverified.
* Full route remains untouched. Native support fixture should be rerun against the eventual selected inland paving. Exact V60 validation used flat backing only. No target FPS or hardware VRAM claim.

## Reproduction
```sh
node scripts/v61-floor-proof.mjs /path/to/rehydrated-v60 heritage-v18-compact-merged /tmp/v61-floor.json
node scripts/v61-native-runtime-proof.mjs heritage-v18-compact-merged /tmp/v61-native-runtime.json
node --check heritage-people-v61.js
node --check act34-roam-v61-street-life.js
```
The private source archive is already stored under source scenes/assets with the previous V18/V19 checkpoint manifest. This checkpoint reuses it byte-for-byte; source binary stays out of GitHub. Reference JSON reports store only source hashes and CPU diagnostics, no private Drive identifiers. 

## V62 inland native support follow-up
The actual current inland context candidate (source and plan SHA pins in `reference/nanjing-street-life-v61-inland-floor-proof.json`) was passed to the native proof on the root's independent workspace. All 5,121 unique route/support positions are on the new continuation paving only, at -0.112 m; zero asphalt or backing-land hits. All 71 independent Three native rays match exact triangle interpolation, with zero sampled .30 m route floor discontinuities; updated mapped footprints pass. This is native verification of the **optional V62 candidate**, not final scenery selection. Re-run with `node scripts/v61-inland-floor-proof.mjs /path/to/rehydrated-v62 heritage-v18-compact-merged /tmp/v61-inland-floor.json`. Keep far crowd hidden when the inland paving is not visible.

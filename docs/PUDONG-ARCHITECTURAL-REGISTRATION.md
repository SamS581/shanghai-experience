# Pudong architectural registration candidate — January 1, 2027

**Diagnostic, not accepted.** This is a new Dusk to Neon asset derived from the owner's previously authorized private scene, not a change to the former Bund project. Original CP1424 model and all preceding preview assets remain untouched. Compare with the v3 physical waterfront baseline.

## Architecture and evidence

Use area centroids of the four original ODbL mapped footprint polygons in reference/bund-frame.json, rather than the previous estimated tower axes. Relative to the existing local grade of -4 m, use published architectural heights. The following shifts are map-registration proposals, not independently surveyed coordinates.

| Landmark | Axis shift (m) | Height (m) |
| --- | ---: | ---: |
| Pearl TV Tower | 16.35 | 468 |
| Shanghai Tower | 10.64 | 632 |
| World Financial Center | 37.94 | 492 |
| Jin Mao Tower | 66.57 | 420.5 |

Shanghai Tower uses a continuous rounded triangular loft based on the mapped base contour, not stacked truncated cones. The reference profile is at 45 m, rotating 120 degrees to 605 m with exponential taper to 55.86%, 144 curtain-wall subdivisions and nominal 4.5/4.3 m levels. The crown is an approximation, not an official construction surface. SWFC is resized/reoriented around the map and published 58 m base, retaining the original aperture topology; Jin Mao retains the original tiered structure. Pearl Tower uses 50/45/14 m spheres, corrected antenna height and three source-informed 7 m inclined supports. An approximate physical glass shader replaces the generic turquoise stripe only when requested. An independent native object audit found **1,430 unchanged** mesh objects, 14 modified, four removed and four added.

Primary evidence consulted:
- [Gensler Shanghai Tower facade design process](https://www.gensler.com/uploads/document/242/file/Shanghai_Tower_Facade_Design_Process_11_10_2011.pdf), pp. 1–3, 10–11.
- [KPF SWFC](https://www.kpf.com/project/shanghai-world-financial-center); [LERA technical paper](https://global.ctbuh.org/resources/papers/download/1324-shanghai-world-financial-center-without-compromise.pdf); [building operator](https://www.swfc-shanghai.com/about_intro.php?l=en).
- [SOM Jin Mao Tower](https://www.som.com/projects/jin-mao-tower/); [SOM design history](https://www.som.com/news/som-and-jin-mao-tower-part-1/).
- [Shanghai municipal tourism Pearl Tower](https://www.meet-in-shanghai.net/en/pudong-new-area/the-oriental-pearl-tv-tower-341119/); [Otis Pearl Tower](https://www.otis.com/en-QA/our-company/global-projects/project-showcase/oriental-pearl-tower).
- OpenStreetMap contributors, ODbL 1.0; Huangpu water corridor way 71118583 v63, https://api.openstreetmap.org/api/0.6/way/71118583/full.json. The derived 1,276 water cross-sections use the widest contiguous water interval, only for diagnostic camera constraints, not navigation.
- CC0 night photographs dated 2026-04-17; exact register in reference/pudong-20260417-source-register.json. Whole photo 4 was reserved from construction.

## Honest visual gate

13 actual WebGL diagnostic views (five night, eight day/dusk) passed with no browser errors, and six additional same-pose old/new conditional photo-pose renders passed. The manual photo pose is approximate: GPS EXIF reports CELLID, not satellite GPS; approximate focal/crop, elevation and lens distortion remain unresolved. Fit used plausible mapped water positions, not exact photographer locations. On images 2/3, leave-one-feature-out medians (1200 px) changed from 9.93/5.15 to 11.24/5.81 px; independent photo 4's held-out Shanghai roof/Jin Mao tip errors changed from 16.83/14.66 to 28.61/8.61 px. This is **mixed and not improved aggregate alignment**. Candidate fits touch elevation bounds. Render pairs share the candidate-fit camera, without radial lens warp. Do not equate conditional poses with surveyed camera matches. Compared with original photos, both versions are much too dark, lack real roof and commercial facade illumination, and have artificial window patterns. New Shanghai Tower silhouette and taper are clearer but the facade is too dim. This candidate is an architectural foundation only; do not promote as final or change main/default. Next correct distributed glass/glowing roof and facade materials using the distinct source views, actual illumination scale and explicit held-out checks, then improve full integrated context.

## Restore / reproduce

Restore the exact private artifact manifest Checkpoint-Pudong-architectural-heroes-01.json, original source and v3 materials. No private source IDs or binary assets in Git. From repo root:
```sh
blender -b private-assets/Bund-Skyline-CP1424-source.blend -P tools/calibrate_hero_geometry.py -- reference/bund-frame.json private-assets/Pudong-architecture-hero-candidate.blend
blender -b private-assets/Pudong-architecture-hero-candidate.blend -P tools/export_prior_pudong.py -- private-assets/pudong-architectural-heroes-web.glb
npx --yes @gltf-transform/cli@4.5.1 meshopt private-assets/pudong-architectural-heroes-web.glb private-assets/pudong-architectural-heroes-meshopt.glb
npm ci
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/evaluate_hero_georegistration.py --sources private-assets/pudong-20260417 --candidate private-assets/Pudong-architecture-hero-candidate.json --out private-assets/hero-pose-audit-final
python tools/render_hero_pose_audit.py --audit private-assets/hero-pose-audit-final/pose-audit.json --out private-assets/hero-physical-camera-renders --chrome /tmp/chromium
```
Serve locally and open pudong-preview.html?meshopt&context&nightpanels&riverheroes&atmosphere&planting&architecture. Use without architecture for prior model. Source model checksum 7761472846de79211f5567f2bb1cdf42db340cb851db57e90c2b5c77c6b46dc8. New source scene SHA256 9998fe9925b53be020ff2e13e87dd0392dd3d14e57d537420d837e282c5d8b16; compressed GLB SHA256 71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef. See private proofs for native preservation and all browser images.

# Act 3–4 combined eye-height roam prototype (1 Jan 2027)

First joined roam diagnostic, not final photorealism. Exact heritage V6
5bcb90d916f72329603e9e15ad3a79f19f65392e joins root source-light
dc435f5f82d06059db67ac22f5ff3cf37ece9a34 and pinned F01 ferry.
Prior versions and main remain untouched.

## Actual verification
- Single metric east/west frame, native terrain seam, reflective level road,
  river-only water, local F01 ferry deck. Eight matched root source-light
  versus previous-east views in real WebGL passed in both offline variants.
- At 1.65 m eye height and 1.35 m/s, guided traversal covered 243.0675 m
  in 190 simulation seconds without blocked movements or changing bearing.
  Native ground ray support checked each 0.05 s movement substep.
  Modeled centerline 250.9347 m (start is inside the route).
  321 path positions, 963 native ground rays, 183 crossing probes, 15 seam
  probes; max mismatch 0.098 mm, upper floor offset 15 mm. Lateral rail
  stop after 1.89 m, 172 blocked substeps. No certified road safety or
  general polygon collision claim.
- Native ferry floor supported actual 0/41/82 second renders, fixed eye
  offset and distinct geographic positions. Attempted deck exit stopped after
  5.635 m. Crossing deliberately compresses 967.44 m into 82 s, not actual
  service speed. Land-to-pier and pier-to-city connections are absent.
- 17 Node tests, seven actual fixed eyes plus continuous land/ferry proof.
  Zero failed, external, or browser-error requests. Software WebGL only:
  1.96–5.83 M rendered triangles in selected forward frames; 145–510 calls.
  No hardware FPS/mobile claim.

## Blue hour study
2024-02-10 CC BY-SA4.0 Lloyd Tudor photograph
[Pudong skyline at dusk](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg)
informs numeric colors only. Elevated, uncalibrated source, not an
eye-height holdout, no picture displayed or projected. Dim Pearl shaft and
spheres, darker glass, warm reflected SWFC face, distinct riverfront colors,
grey-blue sky. See reference/pudong-twilight-appearance.json. Optional old
palette via ?bluehour=old. Night remains earlier source-light experiment.

## Visual judgment
Actual views depict recognizable skyline and coherent paving, but dark/stiff
facades, simplified landmark silhouette, missing context, mirror-like water,
lack of realistic near-field detail, pedestrians and traffic, and blank
terminal horizon. Motion is a real navigation advance, NOT realism proof.
Next: verified post-renovation No.15–18 west heritage, authentic piers and
boarding, facade and river light/material response, context skyline, populated
eye-height shots and geometry LOD. Do not scale to remaining acts yet.

## Recovery
Obtain private manifest Checkpoint-Act34-Roam-V7.json and dependencies.
Restore exact pinned heritage commits and east assets following
docs/ACT34-HERITAGE-JOIN-V6.md and docs/PUDONG-SOURCE-LIGHT-AND-ATMOSPHERE.md.
Use npm ci; python tools/restore_act34_heritage_v6.py --packs /path/to/verified-packs --east-inputs /path/to/verified-east;
restore additional source-light assets into private-assets/ matching private
manifest. Run npx esbuild act34-roam-v7.js --bundle --format=esm --minify --outfile=dist/act34-roam-v7.js;
npm test; python tools/audit_act34_roam_v7.py --out private-review/unified-roam-v7;
python tools/pack_act34_roam_v7.py private-review/Shanghai-Act34-Roam-V7.zip.
Compiled runtime is locally serverable; see README for controls. Keep private.

Input follow-up: the real headless pointer-lock click exposed a synthetic
large initial movement delta (90°/4° changed to 36°/41.2° without a drag).
The corrected handler skips lock-transition impulses and rejects
single-event deltas above 160 pixels; Escape explicitly exits pointer lock.
Actual click/WASD smoke then starts and ends at 90°/4° and moved 0.81 m
without browser errors. Software WebGL renders slowly, so duration is
not hardware walking performance. Code test: tools/audit_act34_input.py.

# Daylight source façade transport: scoped native diagnostic and next review

NPM1 material and pavement transport corrected real V96 day white patches; root's subsequent actual NPM1 Peace review verifies a fixed projected mask satin >235 fraction 44.07% off to 10.41% material, 37.29% transport, 1.45% joint; 85 far satin samples 74.12% to 7.06% joint, exact restore and no browser errors. This is actual native scoped comparison, not calibrated photo accuracy.

The neighboring Palace/Peace architecture still lacks physical daylight shadowing: native V49 actual authored daytime sun azimuth 260°, elevation16°, hemisphere plus source directional light with no enabled shadow map. Daylight architecture should receive local directional source and sky visibility rather than global gain/color; dusk and night use existing physical fixture maps and should not receive duplicate light attenuation or warm wash. User prioritizes physical urban environment, no pedestrian/cars work.

## Exact scoped source triangle diagnostic
Source PHB2 export scene SHA256 `290c3ddb0252717389adb338a8ad302c852b96d2dd13a5c4d528bcddd9becef1` (actual source native PCF-selected V76 + PHB2 extension, local camera-centered 120m scene), verified each geometry position binary SHA. 871,227 source triangles, 846,670 opaque source triangles for actual native ray BVH. Transforms exactly source frame x,y,z→x,-z,y after native camera horizontal origin subtraction. Source `THREE@0.188.0` and `three-mesh-bvh@0.9.9` pinned. Opaque-only source geometry excludes transparent or transmitting glass; frontmost relative samples do not include all return angles/behind apertures. Uses authored existing sun and 64 deterministic cosine-oriented hemisphere samples, discards below horizon for relative upper-sky openness. No actual framebuffer, no shadow map selection or calibrated photometry.

| Relative front samples | Count | Sky visibility median (range) | Sun-facing surface samples / geometrically blocked |
| --- | ---: | ---: | ---: |
| Palace | 77 | .1613 (0–.4839) | 74 / 74 |
| Peace | 76 | .4194 (0–.9677) | 8 / 8 |

Palace sample blocker distance median1.40m, .037–42.1m; most sun-facing normals at grazing cosine≈.044; Peace .008–.95m and near blockers require further origin-bias audit before selection. Independent brute-force Three raycasting on exact same triangle mesh validates 12 of these sampled sun blockers, max distance disagreement 7.11e-15m. These results explain why uniform raw hemisphere illumination misses street canyon and window relief. Lower sky visibility on Palace strongly suggests neighboring modeled building occlusion; scene local extent clips distant context and may overestimate light openness. No accurate full-city shadow claim.

Private full source diagnostic includes positions, sample rays, direct distances and sky results; public summary `reference/nanjing-facade-daylight-v1-summary.json` has no source photo. Local exact physical source export is independently archived by PHB2 physical workstream; use its source manifest, never store source binaries/photos in GitHub. Source HN1 face positions retained. Diagnostic script requires source scene dir and canonical repo. Install pinned ephemeral dependencies in an isolated work directory and copy script there:
```
mkdir -p /tmp/day-facade-review
cp tools/diagnose_nanjing_facade_daylight_v1.mjs /tmp/day-facade-review/
cd /tmp/day-facade-review
npm install --no-audit --no-fund --cache /tmp/day-facade-cache three@0.188.0 three-mesh-bvh@0.9.9
node diagnose_nanjing_facade_daylight_v1.mjs /restored/PHB2-source-scene /restored/canonical-root diagnostic.json
```

## Next: source-native daylight transport atlas (not implemented yet)
Use exact native PHB2 source geometry as an opaque local BVH, augment only outside its measured scope with trusted mapped building envelopes without duplicating near modeled footprints. First construct separate Palace/Peace native local face atlases (along-facade x, height), projecting rays from street-side front/back oblique geometry and encoding exact hit depth + normal class with quantized tolerance. Native front and two bounded oblique views can represent relief returns that one normal projection misses. Derive independently sampled sun disk and sky visibility per source texel, reject grazing/backface hits, uncovered depth and normal mismatches; no single broad rectangular attenuation of interiors or a photographer's baked sky on source mesh. Compare native ray probes against each atlas first, then use runtime world-position frame and depth/normal pin before applying bounded lighting transport only in matched day source material callbacks. Direct visibility only for actual source sun vector; Hemisphere-light sky component/indirect diffuse term bounded by visible upper-sky and unresolved source envelope bounce; leave native individual material albedo/roughness/normal/clearcoat, geometry, UV2, reflection probe response unchanged. Do not blanket attenuate direct/indirect glass reflections or dusk fixture/UV2 bakes. Keep glass/transmitting materials original unless physically separate glass path warranted. Source pin guards PHB2 geometry/material ownership and reference recovery; reversible exact off, no collision changes. No native atlas generated or actual visual selection in this diagnostic checkpoint; owner quality bar still unmet.

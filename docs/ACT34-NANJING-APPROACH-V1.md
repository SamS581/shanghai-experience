# Act 3 eastern Nanjing Road — 80 m source-based approach

The original root scene begins at 7 m east of the mapped pedestrian-street
endpoint. Its first walking segment is a crossing, not the requested
urban-canyon approach. This optional V25 candidate adds the actual
western 80 m of OSM way 177993351 v15, without moving the geographic
skyline, river, heritage buildings, previous connector or ferry.

## Source and architectural intent
- [OSM way 177993351](https://www.openstreetmap.org/way/177993351), ©
  OpenStreetMap contributors ODbL 1.0, current v15 fetched as full JSON.
  Maps 204.6445 m of pedestrian paving stone way, beginning at the exact
  root mouth node 1883880248. The 80 m westward segment ends at EN
  (-156.8029,-117.9408) in the unchanged root frame; the approach heads
  east-southeast. 161 half-metre samples carry nearest mapped
  facade intersections. With both hotel façades present, the measured
  *map-derived* gap is about 21.5–24.7 m in this segment, not a 3 m
  alley; the open junction has only one nearby mapped boundary.
- [Snøhetta's completed eastern extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
  documents the 495 m project with ECADI, directional/varied paving
  patterns and a single central row of lighting. StudioSZ/Justin
  Szeremeta daytime photos show large muted stone rectangles and thin
  longitudinal bands, fine stone joints, central vertical light poles
  and the Palace Hotel's recessed brown/cream frame and ground doors.
  The commissioned images are visual research only, not included or
  redistributed as textures.
- Independent [2025 night approach photo](https://commons.wikimedia.org/wiki/File:Evening_crowds_on_East_Nanjing_Road.jpg)
  by Benlisquare, CC BY-SA 4.0, 85mm lens, from the east; displays dense
  crowds, lit flanking masonry and repeated white central lanterns.
  This is a night appearance reference, not a matched eye camera or
  calibration target, and no people/photo pixels are incorporated.
- [Municipal visitor site account of opening](https://www.meet-in-shanghai.net/en/news/famous-commercial-street-of-shanghai-stretches-to-the-bund-673479/)
  confirms public pedestrianization through to the Bund in 2020.

## Implementation and limits

The source path is rigidly joined into the existing crossing with native
floor support and mapped footprint constraints. Conservative paving
widths cap the open junction and retain at least 0.85 m setback from
mapped wall intersections. Slab pattern, thin parallel bands, four
central light placements and height are **informed estimates**, not
measured curb/lighting survey. Paving reuses the verified CC0-derived
stone grain with separate meter-scale seams and spatial wetness-controlled
roughness, not a photographic floor billboard. The new surface checks
the existing ground before construction; it does not invent an elevation.
A guide lane offsets 1.7 m north of modeled central lights; user retains
free look and can move laterally within the conservative clear strip.
No new crowds, advertisements, shops or real-time ground reflector are
claimed. The first 80 m is historic frontage rather than generic neon
canyon; contemporary references show illuminated hotels and dense crowds.

## Reproduce / verify

Restore V23 source/assets as documented. Reproduce the map samples
(`tools/calibrate_nanjing_approach.py`) with exact private original
`way-177993351.json` and root `reference/bund-frame.json`; emitted
`reference/nanjing-east-approach-v1.json` SHA and all numeric sources
are preserved. Run:

```sh
node --test nanjing-approach-v1.test.mjs
node_modules/.bin/esbuild act34-roam-v25.js --bundle --format=esm --minify --outfile=dist/act34-roam-v25.js
python tools/verify_act34_v25_nanjing.py --out private-review/v25-nanjing/actual
```

Open the normal combined query with `nanjing=v1`. Existing
`streetApproach` station becomes the real 80m west start; inspection
stations nanjingStart/nanjingMid are accessible through the diagnostic
API. Omit nanjing to retain the earlier route. Native numerical tests
pass source path, pole clearance and 64-second continuous guidance
across the seam; actual root browser validation still pending at this
checkpoint. Full photorealism not claimed. The additional optional
`infiniteSky=1` projection trial defaults off.

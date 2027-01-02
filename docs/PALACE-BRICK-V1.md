# Palace source-conditioned ceramic brick, optional review V1

Snøhetta's photographer views N13/N14 from the Nanjing Road East Extension
project show fine, cool pale-gray brick courses with clear mortar between
warm terra-cotta trim. The 2020 project reference is photography used only
to evaluate hue/material character, not embedded pixels. Existing cream
surface largely reads as white plaster due to cropped interior-clay grain
plus a shallow mathematical mortar pattern. This candidate replaces **only**
the 10,676 native triangles of the exact Palace cream material; red clay,
ornaments, glazing, granite and all other native materials remain original.

Source: [project / photographer references](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
(N13 portrait and N14 landscape), existing pinned private V7 CC0 Poly Haven
full red_brick scanned color/normal/roughness maps. Original scan color
R-G gives soft segmentation of fired face/mortar. Face/mortar source luminance
variation and pore grain are retained independently; source-derived color
only is transferred to a qualitatively source-matched neutral/cool pale gray
(158,162,164 median sRGB fired face; 116,119,118 mortar), **not measured
albedo or calibrated exposure**. Original normal and roughness arrays are
copied lossless decoded-byte-exact. No generated photo facade, no painted
periodic grid, no reference photographs in assets. All inputs and outputs
have exact SHA256/bytes pins.

Native scanned mortar pattern has 20 horizontal courses (dominant FFT),
and horizontal correlation peak 172 of 1024 px (~6 bricks per row). The
existing V39 reference estimate of 145×72mm brick pitch yields one 0.87m ×
1.44m repeating physical module. A new independent uv3 channel projects
metric plane tangents per native nonindexed triangle, aligned horizontal/up
on vertical faces. Horizontal surfaces use world x/z; hard plane seams
preserve native geometry. Native test checks 32,020 triangle edges,
max relative metric error 0.00008557 (0.00856%); no degenerate triangles.
Source position/normal/UV0/UV1 hashes verified exactly; input UV2 physical
lighting untouched. Preserve baseline maps and color/normalScale/roughness.
Masonry normal amplitude .53 and roughness scalar .92 are authored look-dev,
not surveyed BRDF. On candidate only, bypass exact old V39 procedural
cream grid with a uniform gate (avoids duplicate joints); no change to
existing wash or physical lightmap. Optional binder works after V57
physical bake; strict source key and prior shader marker required.
The proof is CPU material atlas only, **not an eye-height render**.

## Restore and compare

Retrieve the private artifact manifest from Shanghai Experience > manifests
and recover the named files to palace-brick-v1-assets and staged-dist.
Alternatively prepare from source input maps:
```sh
python tools/make_palace_brick_v1.py private-assets/heritage-v7/texture palace-brick-v1-assets reference/palace-brick-v1-pins.json
node --test tools/palace-brick-native.test.mjs
python tools/act34_palace_brick_v1_adapter.py
node_modules/.bin/esbuild act34-roam-v57-palace-brick-review.js --format=esm --bundle --minify --outfile=staged-dist/act34-roam-v57-palace-brick-review.js
```
V57 exact adapter SHA checks and default-off, with explicit query
`palaceBrick=review&palaceBake=review` alongside native V57 query. On the
already-loaded page, call `act34Review.setPalaceBrick(true)` to compare and
`setPalaceBrick(false)` to restore. The combined physical bake remains
independent. Select neither visual option before translated day/dusk
and independent actual visual review. Main untouched.

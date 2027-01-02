# V51 — bounded relative wall-wash intensity trial

V50 physical area wash is much smoother but still too dim/desaturated
against real dusk source photographs. Under the fixed native camera and
unchanged exposure, its conservative target median sRGB only moves from
[59,56,47] to [69,62,48]. N13 reference color samples from illuminated
stone are much brighter and warmer. Unknown camera spectral response,
exposure and fixture photometry prevent matching numeric photograph
brightness as an absolute measurement.

This review tests gain 6, 36, 96 and 180 on the exact same V50 baked
field. No global scene exposure, albedo, geometry, material texture,
reflection, UV or other light changes. The bounded set represents
relative authored normalization, not measured source watts. All gains
are reversible, resident material intensities only; arbitrary gain
inputs are rejected. Default stays off. Inspect highlights, source
warmth, local visibility and seam behavior before any selection.

```sh
node --test tools/peace-upper-gain-native.test.mjs
node_modules/.bin/esbuild act34-roam-v51-peace-gain.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v51-peace-gain.js
python tools/verify_act34_v51_peace_gain.py --out private-review/v51-peace-gain --station nanjingMid --fraction .78 --target-height 15 --restore
```

## Actual sweep
Six matched 640×410 native WebGL frames, off/6/36/96/180/off, NanjingMid
eye 1.65 m, heading 42.091667°, pitch 43.090039°. Native connector
(3,672), terminal (1,641) and Nanjing (162) support passed; 1,758,614
triangles and 383 draws identical in all six; zero errors, failed or
external requests. Restored baseline exact; gain6 matches V50 actual.
The conservative projected native visible masonry mask (95,207 pixels)
yields median sRGB off [59,56,47], 6 [69,62,48], 36 [110,91,59],
96 [166,137,81], 180 [205,177,111]. At 96 median linear luminance is
.265 vs .03994 off; no near-clipped pixels. At 180 it is .459 with 12
near-clipped mask pixels, and stone appears overlit and more desaturated.
Gain96 is the most promising visual candidate, but it looks too
yellow rather than the site's warmer orange and exposes unnatural
hard cutoff and bake noise. Retain all as optional, do not claim
photorealism. Next: source-relative spectrum calibration and actual
translated wide/refl review with the same geometry; avoid replacing
visual judgment by numeric photo matching.

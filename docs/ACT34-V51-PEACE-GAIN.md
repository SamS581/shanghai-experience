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

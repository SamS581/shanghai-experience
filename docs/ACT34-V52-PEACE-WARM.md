# V52 — source-relative spectral wall-wash candidate

V51's actual gain96 candidate has a much fuller architectural wash,
but appears yellow rather than the site's warm amber. In the exact
native visible mask its output median sRGB [166,137,81] corresponds
to linear RGB normalized to red 1/.656/.216; source N13 visible
illuminated stone samples are around [193,117,52] (linear ratio
1/.334/.064), with unknown photographic white balance/exposure.
These are different viewpoints, not calibrated radiance or photo
pixel targets.

Use the same 64-sample exact native V5 CPU irradiance bake, light UV,
surface geometry, occluders, original textures, material, and
rendering exposure. Test a reduced green/blue spectral contribution
(1/.60/.24 compared with V50 1/1.02/.58) before real linear
companding, at V51's promising gain96. This is a bounded authored
lamp spectrum trial based on relative color, not a global tint,
measured spectral distribution or arbitrary source-photo painting.

The packer explicitly applies positive RGB scale (alpha unchanged)
and validates decoded texel/corner errors against that scaled linear
field. Source hash/UV pins unchanged, optional runtime remains off.
Actual matched and translated scene/ferry reflection proof needed
before selecting. If warm correction creates overly orange stone
or visible cutoff, reject it. No photographic reference included in
runtime.

```sh
python tools/pack_peace_irradiance_v1.py /path/to/rig-v5 peace-light-v3-assets --trials /path/to/rig-v3 --rgb-scale 1 .60 .24 --gain 96
cp peace-light-v3-assets/peace-upper-light-pins.json reference/peace-upper-light-v3-pins.json
node --test tools/peace-upper-warm-native.test.mjs
node_modules/.bin/esbuild act34-roam-v52-peace-warm.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v52-peace-warm.js
python tools/verify_act34_v52_peace_warm.py --out private-review/v52-peace-warm --station nanjingMid --fraction .78 --target-height 15 --restore
```

## Actual matched native proof
Three matched full-scene native WebGL images, 640×410, off/96/off,
Nanjing Mid eye 1.65 m, heading42.091667°, pitch43.090039°. All
3,672 connector, 1,641 terminal and 162 Nanjing supports pass;
1,758,614 submitted triangles /383 draws identical, zero errors,
failed/external requests, exact restored image. Active MAE23.0474/255,
94,946 pixels max-channel >8. In the unchanged conservative 95,207
pixel masonry mask, median sRGB [163,110,64], linear red-relative
1/.4257/.1400, vs V51 gain96 [166,137,81] 1/.6560/.2158. Median luma
.192 vs .265; 28 near-clipped pixels (.0294%). The effect is physically
warmer, amber rather than yellow, and closer to the source site
photography. Some near areas still show strong grain and an abrupt
lower wash cutoff; glass and ornament remain synthetic. Retain the
stronger optional spectrum as a candidate, not final visual selection.
V53 exact same-browser translated/wide comparison is next, plus a
higher-sample native bake to determine if visible grain is MC noise.

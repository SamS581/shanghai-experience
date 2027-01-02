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

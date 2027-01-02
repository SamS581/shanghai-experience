# V54 — higher-sample physical wall wash

Same exact V5 area-light rig, native source meshes, opaque blockers,
UV atlas, source geometry, original PBR maps, spectral scaling
1/.60/.24 and gain96 as V52; only Cycles samples 64→128. No
image-based denoising, albedo edits, geometry changes or added
runtime draw calls. The actual source-native irradiance convergence
audit confirms lower neighbor variation across all five height
bands and practically unchanged mean irradiance.

The same exact source pins and normalized linear companding are
validated before binding. Two native tests pass. The actual V52/V54
same-camera comparison is still required: reduced Monte Carlo
variation may not solve the visibly synthetic stone material or
lower cutoff. Keep this optional and unchanged default.

```sh
python tools/pack_peace_irradiance_v1.py /path/to/rig-v6 peace-light-v4-assets --trials /path/to/rig-v5 --rgb-scale 1 .60 .24 --gain 96
cp peace-light-v4-assets/peace-upper-light-pins.json reference/peace-upper-light-v4-pins.json
node --test tools/peace-upper-sampled-native.test.mjs
node_modules/.bin/esbuild act34-roam-v54-peace-sampled.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v54-peace-sampled.js
python tools/verify_act34_v54_peace_sampled.py --out private-review/v54-peace-sampled --station nanjingMid --fraction .78 --target-height 15 --restore --size 640 410
```

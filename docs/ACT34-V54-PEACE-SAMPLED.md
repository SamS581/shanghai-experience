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

## Actual native matched close proof
Three native 640×410 WebGL frames off/on/off under same NanjingMid
source gaze, eye 1.65 m. Exact 1,758,614 submitted triangles /383
draws unchanged; connector3,672, terminal1,641 and Nanjing162 native
support checks pass, zero errors/failed/external requests. Restored
baseline exactly identical to prior V52 baseline. V54 active MAE
23.3597/255, 95,403 pixels changed >8 code levels, max229.
Between V52 64spp and V54 128spp, the conservative 95,207 pixel
native masonry mask median sRGB [163,110,64]→[165,111,65], maintaining
warm source-relative color. The active-frame difference is
6.964/255. Across 184,701 adjacent mask pairs, luma delta median
5.507→4.353 and mean 11.759→10.518 (10.55% reduction).
This measures visible local variation including real source texture
edges, not isolated stochastic noise. Visual inspection confirms
some lighter-grain variation and a more stable wash; hard lower
cutoff and synthetic glazing/material details remain. Prefer V54
over V52 for the optional physical wash candidate; no full-scene
default or realism claim pending actual translated view and direct
source integration.

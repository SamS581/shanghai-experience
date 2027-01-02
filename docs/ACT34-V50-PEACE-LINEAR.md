# V50 — continuous upper Peace Hotel wall-wash review

V48's actual matched renders demonstrated that true source-native baked
irradiance can be bound without changing geometry or draw submissions,
but narrow discrete spot pools were visibly unlike N13/N14 reference
photography. V50 is an optional replacement of that specific physical
bake, not a new city lighting default.

## Method and evidence
- Exact source V46/HR3 native upper masonry, 25,416 triangles and 76,248
  vertex corners, same existing UV2 charts and source hashes; 225,532
  opaque blocker triangles. Existing material and collision attributes
  are unchanged. No photograph pixels in runtime textures.
- Source N13/N14 photographs show broadly continuous warm illumination of
  granite piers and surrounding architectural features. Camera response,
  fixture power, spectrum and beam distribution are not surveyed.
- Trial linear-v4: use contiguous authored rectangular area emitters,
  31 approximately 4.24m frieze segments at three elevation aims, plus
  a crown return. Actual 24-sample CPU Cycles integration; raw energy was
  too high. Trial linear-v5 preserves distribution, scales authored
  emission by 0.0075 and uses 64 samples to reduce Monte Carlo noise.
- Source photos provide only relative color cues, not photometry; packer
  accepts explicit positive RGB contribution scaling before companding,
  preserves alpha and audits quantization against scaled linear values.
- The projection audit estimates spatial continuity on the same first-hit
  native façade surfaces. It is not a browser or photograph comparison.
  Final visual selection requires actual matched browser images.

## Reproduction
```sh
# Restore exact source and light UV from the V48 recovery material.
blender -b -t 4 --python tools/blender_peace_irradiance_v1.py -- /path/to/rig-v5 64 linear-v5
python tools/audit_peace_wash_projection_v1.py /path/to/rig-v5 --trials /path/to/rig-v3 /path/to/rig-v5 --out /tmp/peace-wash-projection-v5
python tools/pack_peace_irradiance_v1.py /path/to/rig-v5 peace-light-v2-assets --trials /path/to/rig-v3 /path/to/rig-v4 --rgb-scale 1 1.02 .58
cp peace-light-v2-assets/peace-upper-light-pins.json reference/peace-upper-light-v2-pins.json
node --test tools/peace-upper-linear-native.test.mjs
node_modules/.bin/esbuild act34-roam-v50-peace-linear.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v50-peace-linear.js
python tools/verify_act34_v50_peace_linear.py --out private-review/v50-peace-linear --station nanjingMid --fraction .78 --target-height 15 --restore
```

## Observed native projection
V5 finished 64 samples in 372.27 s. Exact linear raw max .207312,
95th percentiles R/G/B .020094/.013700/.008095; V4 was far too bright.
On 143,685 visible target pixels, compare 98,791 adjacent flat same
material samples. Lower (8.42–14 m) median red .000775→.012026 and
median-normalized neighbor-delta P90 16.06→.435. 14–22 m .662→.455,
22–30 m .542→.520, 30–36 m .876→.376, crown 9.146→1.653. This is
a real improvement in light continuity, not an actual runtime visual
score. The right comparison is a browser image at matched eye height.

## Actual V50 browser proof
Three matched native full-scene WebGL frames (off/on/off), 640×410,
eye-height 1.65 m, NanjingMid, heading 42.091667°, pitch 43.090039°.
3,672 connector + 1,641 terminal + 162 Nanjing native probes passed.
1,758,614 submitted triangles /383 calls unchanged. No errors, failed
or external requests. Restored baseline exact. Active MAE2.8272/255,
59,050 pixels >8, max122. Exact native projected conservative visible
surface mask 95,207 pixels: median sRGB [59,56,47]→[69,62,48],
linear R:G:B 1:.904:.650→1:.809:.497, median luma .03994→.04982.
The render shows a distinctly more continuous but still underpowered
wash: the obvious repeated spot pools disappear; the stone is subtly
warmer but still too dim/desaturated versus the real N13 reference.
Keep optional, not default. Next test source-relative intensity
calibration without any new lighting geometry or global exposure.

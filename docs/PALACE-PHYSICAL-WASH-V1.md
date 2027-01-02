# Optional source-backed Palace upper physical cornice wash

The actual V46/V53 street render reveals overly orange, uniformly
bright horizontal bands on Palace Hotel, reading like neon strips
rather than the photographed broad warm architectural illumination.
The published Snøhetta N13/N14 references (see the native HN1 source
record) show warm local cornice/eaves wash and actual masonry
relief, not a fully emissive facade. Fixture optical distributions,
spectral response, wattage and exact mount positions are unknown.
Use the same physical-light-map technique proved on Peace Hotel,
not a new procedural tinted facade or an image texture.

Native V54 source exact three material targets: source V39 cream
10,676 triangles, red19,820, trim49,240 (total79,736 native triangles,
239,208 face corners), all source position/normal/UV0/UV1 pinned.
Trim includes lower geometry: retain its original lower light with
a bounded smooth transition at the observed first cornice
5.10–5.40m. Source cream/red/trim and original physical relief remain
untouched. Native opaque nearby blockers60,453 triangles, exact
source native frame Palace70m principal frontage. Six cornice source
heights5.25/9.75/14.33/18.91/23.49/28.10m; native modeled outward
cornice max about0.53m. Authored area emitters at outward0.68–0.73m
are physically plausible relative to source model but not surveyed.
Use 17 contiguous ~4.06m strip segments per band, broad upward and
shorter lower lobe, much weaker local return, all lights native
Cycles, no new browser light geometry. Raw unit-white diffuse
irradiance, no photograph colors embedded.

Xatlas 0.0.11 exact face-corner UV2 atlas. Initial 2560 resolution
request yielded 3722×3722 with two uint16 collapsed faces, rejected
quantized candidate. Second request1792/padding2 generated 2656×2656,
17,350 charts, .8937 utilization, zero lost native and zero quantized
collapsed faces. Preserve original UV0/UV1/native geometry. Verify
texel-center overlap before packing; true broad irradiance not
surface texture. 24-sample initial physical bake underway; actual
photo-relative energy/gain and visual pass required. The exact
lower stone and store P2 source integration remain independent.

```sh
node tools/export_palace_lightmap_v1.mjs /path/to/rig
# exact xatlas 0.0.11; install in an isolated Python target if absent
PYTHONPATH=/path/to/xatlas python tools/unwrap_peace_lightmap_v1.py /path/to/rig --resolution 1792 --padding 2
blender -b -t 4 --python tools/blender_palace_irradiance_v1.py -- /path/to/rig 24
python tools/pack_palace_irradiance_v1.py /path/to/rig palace-light-v1-assets --rgb-scale 1 1 1 --gain 36
```

The proposed runtime binder requires exact original material pins,
adds only independent UV2 and physically simulated light-map
contribution, keeps lower trim analytic light, attenuates upper V39
analytic band to 10% only during enabled test. No visual result
or acceptance until actual browser comparison and source review.

## Actual source-native bake and V57 candidate
The first exact24-sample CPU Cycles run completed417.60 s, raw
SHA256 d2498eaa9a843a1219b0c1dd58f163f43fd7251bf7ea876fa6c4cfcd44b9279e.
Source target79,736 triangles, occluder60,453. On exact exterior
projection 162,561 visible native pixels and139,565 same-material
adjacent pairs, floor-band median red .0059–.0083, upper crown
.04156; positive coverage82.8–88.0%, with obvious high-frequency
Monte Carlo variation and thin real cornice highlights. The sampled
ortho diagnostic is illumination only, not a browser or photo.
Raw RGB peak .88644, P95 [.02176,.01522,.01020].
Independent UV chart audit: 2,859,122 interior texels, zero overlap,
25,440 subpixel faces and 97.9257% centroid defined. The 2.1%
undefined centroids and imperfect micro-ornament UV density prohibit
blindly treating missing irradiance as black light. Therefore lossless
RGBA stores the actual raw Blender validity mask in alpha, invalid
RGB zero; both physical contribution and upper analytic reduction
gate on the decoded validity. Source analytic wash is retained if
undefined, lower native trim remains unchanged. This is a conservative
fallback, not fabricated light. Companding validated exact encoded
RGBA, sample-corner linear MAE .000571, P95 .002841; normalized
gain36 initial (optional bounded sweep6/36/96), sample-noise
and actual browser validation required. Two native tests pass across
all three exact material instances and original geometry/UV identity.

```sh
cp palace-light-v1-assets/palace-upper-light-pins.json reference/palace-upper-light-v1-pins.json
node --test tools/palace-upper-light-native.test.mjs
node_modules/.bin/esbuild act34-roam-v57-palace-physical.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v57-palace-physical.js
python tools/verify_act34_v57_palace_physical.py --out private-review/v57-palace-physical --station nanjingMid --fraction .55 --target-height 15 --restore --size 640 410
```

## Actual V57 gain sweep, January 2
All five actual WebGL2/SwiftShader full-root native frames (640×410,
NanjingMid, eye 1.65m, source-derived heading 197.667521°, pitch
37.025107°) completed successfully. 3,176,907 submitted triangles
and 534 draw calls in every frame. All native terminal, connector
and Nanjing probes passed; no errors, failed or external requests.
The final off framebuffer exactly matches the first off framebuffer.
Gains 6, 36 and 96 differed in mean RGB by 16.655, 24.012 and
41.990 per 255, respectively. These are not quality scores.

**Do not select the 24-sample bake visually.** Source N13/N14
shows amber-lit actual horizontal cornice relief and darker
blue-gray individual brick walls. The existing analytic baseline
has an overly uniform cream wall and oversaturated line strips.
Gain 6 replaces much of the orange but visibly darkens the wall
and produces severe mottled illumination. Gain 36 and especially
96 create prominent speckled hotspots unlike the real stone/brick
surface. The exact geometric pipeline and reversibility are proved,
but the physical light map requires much better noise control and
a source-conditioned masonry material before selection. The
private proof archive contains baseline, three active gains,
restored framebuffer and complete observed native report.
A higher-sample bake of the identical rig is a separate trial.

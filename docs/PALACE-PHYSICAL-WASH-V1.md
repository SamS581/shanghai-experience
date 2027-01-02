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

# DVB1: source-relative evening Palace vertical shaft lighting

Independent optional V89 review. The actual full 640×410 native V89
Start78 dusk is not yet lifelike. In particular broad warm horizontal
cornice stripes look authentic in isolation, but dark vertical terracotta
returns and isolated bright fragments dominate contrast. The architect's
[N14 dusk photograph](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
shows both horizontal warm bands **and** continuous softly lit red-clay
shafts extending much farther up each storey. N13 is a westward twilight
view and cannot justify blindly applying the same sky to eastward Start.
No photograph pixel enters a material or light map.

## Numeric evidence, not calibrated radiometry

The source N14 encoded median values for previous source-sampled pale
wall, warm mid-pier and cornice are .1569, .2125, .3853 (linearized sRGB
luminance); the pier/wall ratio is 1.3544. Recovered exact V76 native source
geometry, projected the same root V89 Start camera, and checked a sparse
3-pixel grid against local native first-hit triangles, with 71,864 source
opaque local occluder triangles and actual face normals. In 845/348/481
front-plane samples of cream/red/trim, respective linearized screenshot
medians are .103209/.029421/.150654; the red/cream ratio is just .28506.
These are unmatched viewpoints/exposures; source selected illuminated
piers while runtime red includes other red vertical faces. No exact
photometric or photo registration claim. The actual source bands should
not be dimmed wholesale: source cornices are brighter than walls as well.
Numbers and source hashes in `reference/palace-dusk-shaft-v1.json`.

The N14 three paired mid/low shaft samples give .80/.81/.69 ratio across
roughly 0.7–1.6 m separations when scaled by adjacent visible storey
height (structural 4.25 m, perspective uncertain). Existing analytic V39
upward decay .98 m is too short to broadly reproduce that visual pattern.
Conservative 2.5 m e-fold is a trial derived from the low end of observed
ratios, not actual surveyed fixture photometry. Existing V76 bands and
bay axes are retained. The bounded half-log ratio trial sqrt(1.3544/.2851)
=2.179715 limits red baked irradiance correction; it is **not** a measured
lamp power or an output RGB fit. Source field valid alpha, actual front
normal, existing native structural axes and 0.48 m soft shaft support
restrict the correction to the same material/geometry. Extra legacy
vertical component is only the difference between broader and original
profile, bounded by existing denoised V85 .35 mix; retains source shadows,
original upward direction and lamp spectrum. No added global exposure,
new texture/scene light, albedo edits, route changes, or arbitrary new
shop content. Cream, trim (including visible orange bands), all other
surfaces, modes and lower facade stay exactly original. Dusk-only,
strict source alpha gate and 6.10–28.55 m bounded native face, no light
on unobserved chart texels or back/underside. Source key, all four
original geometry arrays and exact UV2 slice verified, exact gain18
source field and .35 legacyMix shader required. CPU fixture proof uses
real source UV bytes and hash, dummy same-dimension texture state,
not actual rendering. No claim of equal energy because new relative
incident correction is authored source-motivated lighting, not a
measured photometric calibration.

## Reproduction

```
node --test tools/palace-dusk-shaft-v1-native.test.mjs
python tools/palace-dusk-shaft-v1-adapter.py --root .
node_modules/.bin/esbuild act34-roam-v89-dusk-shaft.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-dusk-shaft.js
CHROME=/path/to/chromium python tools/verify_act34_v89_dusk_shaft.py --out private-review/dvb1-start --view start --scope hero-local --mode dusk --restore
# Also Mid195, translated full scene if possible; same day and night exact control.
```

Root exact V89 derivative starts OFF. Native checks 3/3 including exact
source SHA fail-closed, original hook/attributes/materials exact restore,
33,600 field samples, 21,704 affected; max scale 2.11101 (bound 2.179715),
max extra legacy term .500815. Day/night and alpha0/no bake/no control/
back/upward/outside/disabled leave field exact. Browser actual visual
selection waits for root; if overbright or still visibly artificial,
reduce amount or reject rather than promote. No actual browser run made
in this task. All reference photographs are diagnostic only. The raw
source and large runtime assets remain private; the proof archive
contains only generated native numeric/model outputs and actual root
image mask (not redistributed source photos).

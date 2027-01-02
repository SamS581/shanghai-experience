# PCF1 — Palace physical ceramic / terracotta material and fascia assignment

Independent optional exact V89 derivative, source checkpoint `a2e835b`.
The recent full actual V89 Start78/Mid195 still looks like gray-green
large stone with repeated bright orange projecting mouldings. No new
lamp, emissive wall, global exposure, sky tint or texture projection
is introduced here. DVB1 source shaft lighting is independent and OFF.

## Source-grounded material distinction

Architect [Snøhetta Nanjing Road East Extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension),
[N11 daylight](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N11_webimageport.jpg)
and [N14 dusk](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
show pale fine ceramic facing; reddish-brown ribbed terracotta returns;
and **a pale tile frieze between reddish-brown horizontal profiles**,
interrupted by the projected sill and pillar forms. N11 close panels at
source pixels around x740–780/y995–1015 and x970–1010/y1195–1215 confirm
the material separation, not a painted white line. N14 shows the same
assembly warmed by lamps. Actual V89 currently assigns all three
horizontal boxes to the same clay material, including the center band.
The source engineering [2009 reinforcement case](https://m.shhorse.com/Mobile/MArticles/wwjzjgdxal_1_page2.html)
also documents white facing tile and granite lower wall. The close source
shows true narrow joints rather than local round worn rough brick. Source
photos remain private diagnostic evidence, not copied texture pixels.

Within-image relative, uncalibrated samples (exact coordinates and
source hashes in `reference/palace-ceramic-fascia-v1-evidence.json`):
linearized display Y medians upper cream .3344, nearby flat red upper
pier .1779; lower shaded rusticated red return .0863, red cornice lip
(not black underside) .0812; pale frieze .2942, nearby lower cream wall
.3185. Existing physical clay swatch on trim [177,109,77] has effective
linear Y .1911 after native material multiplier. Existing red brick
face median effective Y .1297. Existing cream face Y .3579.
Relative chromaticity transfer for paired same-image role references,
using conservative half-log correction, changes cream face target from
[158,162,164] to approximately [175,159,139] sRGB, **preserving face
luminance**, rather than simply brightening the whole material. Trim
same-image lip/return contrast guides bounded half-log relative
luminance .7991 and source-relative chromatic multiplier [0.7393,0.8591,
0.7959] in linear RGB. Source lip and return geometry shade differ;
these are material review trials, not calibrated albedo or photometry.
No palette transfer at the global lighting level. All mood lighting,
source V85 irradiance, ambient shading, and red pier material stay
unchanged.

## Native physical tile atlas

The existing V58 recolored CC0 brick scan uses broad irregular brick
edges and hard mortar 21.09% (face/mortar segmentation). The earlier
source N11 close read estimates nominal units .145m × .072m, joint
.005m (not measured: individual joint subpixel). PCF1 uses exactly
120 different periodic source CC0 brick interior crops, preserving
native micrograin but attenuating face normals to suit the smoother
ceramic material. Source crop interior coverage 95.42% before a
local normalized scan-face fallback for unsupported old mortar.
No synthetic photo warp. Physical staggered atlas 0.87 × 1.44 m,
1024², narrow joint area 10.15%, hard mortar 8.05%, face median
Y .35748 vs target .35790. Authored shallow .7mm recess normal from
metric spatial derivatives plus restrained real source face micrograin,
no geometry or measured BRDF claim. Matte ceramic face roughness .78,
mortar .89, scanned small-scale variations. Actual source unit color,
roughness, normal texture integrity pinned and lossless decoded WebP.
Atlas sheet is actual material output, not an actual 3D render. Shared
new three textures across both native materials, no extra scene draws
or duplicated source image memory. No site-image tint/geometry injection;
all source provenance and generated assets in private artifact store.

## Physical material allocation on exact existing geometry

V76 corrected engineering geometry and V85 bake/UV2 are not moved.
Exact native front plane z=.49m on the middle box (height .16m before
V76 warp) is isolated from existing combined trim batch. Source native
12 exact long-band front triangles found; 8 middle-band triangles
57480/81, 57696/97, 57912/13, 58128/29 selected (exclude first/base
and highest/crown bands). One optional Uint8 vertex classifier marks
24 source corners. Between exact source bay sill footprints and
pilaster widths only, the planar face receives shared ceramic PBR
map, physical normal/roughness with verified common wall metric
phase. Native source frontage UV3 direction and phase reproduced to
1.74e-6; geometric material mask 30.39m cumulative per band, 18.52m²
of 42.64m² potential four strips. Preserve all original dimensions,
curves, window and pilaster protrusions, lower and upper profiles,
source side/underside shadows, UV0/1/2/3 and other material identity.
Source close photograph fascia may be wider than native center strip;
do not fabricate a new surveyed thickness or rewarp V85 after baking.
Native geometry/source hashes fail closed. Candidate all OFF reverts
exact texture objects, roughness, normal scale, native material hooks,
triangle arrays and source state; separate independent component
controls are available while disabled. Existing V79/PCW contrast and
normal remap are gated off only for replaced cream atlas (already
source-relative, avoid duplicate adjustments), exact prior behavior
when candidate cream disabled. No extra light, no texture pixels from
site photographs, no changes to route or public main.

## Reproduction and visual gate

```
python tools/make_palace_ceramic_fascia_v1.py private-assets/heritage-v7/texture palace-ceramic-fascia-v1-assets --pins reference/palace-ceramic-fascia-v1-assets.json
node --test tools/palace-ceramic-fascia-v1-native.test.mjs
python tools/palace-ceramic-fascia-v1-adapter.py --root .
node_modules/.bin/esbuild act34-roam-v89-ceramic-fascia.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-ceramic-fascia.js
CHROME=/path/to/chromium python tools/verify_act34_v89_ceramic_fascia.py --out private-review/pcf1-mid --view mid --mode dusk --scope hero-local --restore
# Start78 and day, then full native translated walk when available.
# --component cream|fascia|trim isolates individual decisions.
```

Exact native test 4/4 and fully bundled/minified 4/4 pass: altered native
position/UV2/gain reject before mutation, actual 8 source geometries and
physical phase, all modes and map/texture/hook identities restore,
source source-based relative chroma and joint widths checked. Driver
requires same eye 1.65m, source geometry counts, source material and
V85 status with exact off restoration and no console/request errors.
No actual browser execution by task. New material still requires visual
review; a sparse photo-relative numeric result cannot certify realism.

## Supplemental native material-visibility projection

Sparse eye-height source-native first-hit rays at the exact V89 rendered
start78 and mid195 cameras, including local opaque native occluders,
estimate 26,289 and 52,576 affected pre-street-prop-occlusion pixels
respectively (approximately 10% and 20% of the 640x410 frame). The pale
strip itself is estimated at 424 and 526 weight-equivalent pixels. This
independently checks that the proposed broad ceramic/trim allocation is
not confined to an invisible part of the asset and prioritizes mid195
for the actual A/B. It is not a renderer, includes no reflected regions,
omits nonheritage occluders, and predicts neither color nor visual gain.
The script `tools/audit_palace_ceramic_fascia_v1_projection.py` reproduces
the projection from the SHA-checked native export, actual V89 frame and
its camera report. Private proof archive includes the exact native
export and the two role masks for deterministic replay.

Existing owner-private overlay and native proof archives:
- `Dusk-to-Neon-PCF1-source-runtime-overlay.zip`, SHA256
  e647fb4891898a20a4ebf16f3506e2367305393c5a9b20c7fa790f495d74a83f
- `Dusk-to-Neon-PCF1-native-material-proof.zip`, SHA256
  a2146d44dbc051c0cd4855e3c1075021de9569e0c7763bc33453782ae9eaff35

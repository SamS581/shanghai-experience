# F05 west terminal: isolated physical canopy and static receiver irradiance review (V1)

**State: optional, unselected. Native exact source checks and CPU bake pass.
Actual scoped WebGL image comparison is pending. No photorealistic promotion,
no full-city performance or hardware FPS result.**

## Why a scoped bake

The prior full-city terminal candidate's actual native browser boot
proved exact source material/controller and native support parity
(1,641 terminal and 3,672 connector probes, zero failures). Both
candidate and baseline geometry had identical native results.
The first full-city image draw did not complete before the available
session ended. There are zero verified actual image frames in that report.
The prior optional candidate replaced 10 source point lights with 10 global
spotlights; even though the count was unchanged, it changes the Three
shader light-permutation throughout the city. That is not a scalable
way to author a localized entrance.

This checkpoint retains exact original 18 diffuser geometries and applies the
same source-conditioned matte diffuser, narrowly grooved satin soffit and
CC0 granite forecourt treatment from the V46 review. The new `baked`
candidate sets the ten exterior canopy source points to zero intensity
while retaining their original scene nodes and point-light count (reversible);
adds **zero new global spotlights**; and supplies local static baked diffuse
irradiance only to seven exact floor meshes. Existing unrelated interior
light sources remain unchanged.

Source fixture positions are exactly native x = -6.8,-3.4,0,3.4,6.8 m;
z = 1.7,5.7 m; y = 3.11 m in the west terminal local frame. The photographs
support small recessed downward emitters and gray fine-linear soffit, not
calibrated IES photometry, actual wattage or precise texture measurement.
The authored 12-cd intensity (as original native), 4.7 m cutoff, decay 2,
50° cone half angle and 0.35 penumbra are held consistent with the earlier
candidate. Day uses one-sixth output; dusk/night use nominal. No global
exposure, bloom, environment, material/geometry source or route is changed.
Original source research and explicit controls are in the prior F05 review.

## Native export and bake

```sh
node terminal-canopy-floor-source-v1.mjs /tmp/f05-bake-source
blender -b -t 2 --python terminal-canopy-floor-bake-v1.py -- /tmp/f05-bake-source terminal-irradiance-assets
node terminal-canopy-appearance-v46.test.mjs
node_modules/.bin/esbuild terminal-canopy-scoped-review-v1.js --bundle --minify --format=esm --outfile=staged-dist/terminal-canopy-scoped-review-v1.js
```

Source geometry: nominal deckY=-0.13 m, tide=0, exact west F05 previous
architecture + contemporary west group. 57 meshes, 90,350 native triangles;
7 exact receivers (36 triangles). Native per-geometry attribute/index
hashes, ordered world-to-west matrices and all ten native fixture state
pins are in the lightweight reproducible source descriptor. The exact
triangle soup SHA-256 is
`0a488648463f9d542d6de34c2904204b65c7fc833f8d77e0a8eae60cc01be944`.
Native BVH uses actual opaque geometry/rails for occlusion; no extra floor
or invented mesh, no private reference photo pixels.

A separate receiver BVH resolves the highest native support surface for
each sample. The native all-geometry BVH traces actual receiver-to-source
point visibility using Three r188 distance falloff, smoothstep cone and
N-dot-L. Four samples per texel antialias static occluder edges. 131,072
source subpixels, 130,410 qualifying cone rays with 17,156 occluded.
RGBA8 linear 256x128 atlas, 131,072 bytes, SHA-256
`e0d934779e5f39f406e2c097506eade20d9f86cbec8e4d6c9064c2b9a2fc8447`.
The actual 16,593 lit texels have max incident irradiance 0.809189;
scale 0.875, R quantization max absolute error 0.001716.
Independent deterministic 1,800 continuous sample validation, not a byte
self-comparison: mean absolute irradiance error 0.007280, p95 0.021534,
p99 0.214840, max 0.503118; large discontinuity errors at narrow native rail
shadow edges are retained, not omitted. Native support height p95
interpolation error 1.44 mm, max 10.32 mm.

Shader applies the exact direct irradiance and native point color to
`BRDF_Lambert(material.diffuseContribution)` after Three's direct lighting
stage. Existing surface maps and roughness/normal response are retained.
The map uses projected world-to-west coordinates, exact source geometry
pins, native support-height and geometric upward-facing gates. It does
not generate emissive floor, fake glows, change the route or move geometry.
Baked direct diffuse is not full bounced GI, does not include specular
bounce for the muted fixtures or dynamic visitor shadows; vertical walls
or figures won't receive these baked lamps. Local candidate should remain
optional pending visual quality and full render verification.

Native CPU gate retained unchanged: 13 fixed camera rays, 1,749 route
floor rays including baseline standalone 12 misses (vessel absent),
identical geometry attributes/index/child identity and material restore.
Baked variant has 10 original nodes at zero total intensity and 0 added
spotlights; restored original total is 120; bad atlas bytes fail closed.
Both material shader templates patched successfully, same one immutable
linear atlas shared, proper daylight scalar, no extra runtime asset
except 128 KiB atlas.

## Actual scoped visual gate (not full rendering claim)

The separate entry builds only the true-source terminal/connector and
shows west hall/group. Native translated eye-height cameras raycast actual
floor (1.65 m), orientation and camera remain identical within A/B. It
does not include city/skyline, ferry, water, reflection or HDR composer,
so it is a **physical material/light diagnostic** only and not a whole
scene candidate or frame-rate claim. It uses the original V45 day/dusk
directional/hemi settings and ACES exposure. It has zero interactive
global spotlights in baked mode. Original shaft material/geometry and
fixtures remain exact throughout. Actual proof script records before,
candidate, restored, independent PNG comparison, source geometry/point
state and renderer summaries.

```sh
CHROME=/tmp/chromium python verify-terminal-canopy-scoped-v1.py --out private-review/canopy-scoped --pose translatedLeft --mode dusk
# optional --all captures translatedRight dusk, translatedLeft day, and floorNear dusk
```

The optional standalone ES module is 868,104 B (SHA-256
`cf22921286774e96dbc83ddd637e4c265205993f1c49c912ad5379a0f66e73a8`);
this and the atlas are privately archived, not committed. Existing verified
V42/V46 base assets and their manifests must be restored before this
source can run. Rebuild only from exact branch and pinned dependencies.

## Optional full-source adapter (compiled, not actual)

For later whole-root verification, `build-terminal-canopy-baked-review-v46.mjs`
generates a **separate** entry from exact preserved V46 source.
Its flag `terminalCanopy=baked-review` pin-checks the native atlas and
shares checked source granite textures; default V46 and V47 are untouched.
`act34TerminalCanopy.setVariant('baked')` enables the optional candidate,
`'baseline'` restores. This branch's previous full-source proof (no frames)
is not evidence for the new baked mode. The full separate ES build is
3,781,897 B, SHA-256
`8b1e8c909fcc64a96fa57374ce47b8b86f19972730f0fdfb6bab0969705fd900`.

```sh
node build-terminal-canopy-baked-review-v46.mjs
node_modules/.bin/esbuild act34-roam-v46-terminal-canopy-baked-review.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v46-terminal-canopy-baked-review.js
```

Actual isolated material review first; only on useful visual improvement
should the full-source integration be tested with normal root settings
and supported free-look/translation, exact native route parity and
whole-scene proof. No source or asset selection by compilation alone.

## Actual V1–V3 review, 2027-01-02 UTC

The full-source first draw originally stalled in software Chromium, even
though native route/connector gates passed. No whole-root proof resulted.
Instead the isolated native source and F03 connector were inspected. V1
rendered four independent 960×620 view/mode pairs (translated left/right,
day and near floor), each with an exact restored baseline. There were no
GLSL, browser, request or external network errors. The excessive upward
ceiling flare vanished, but the new forecourt granite produced visually
obvious rectangular dark patches where native pavers meet it. Rejected.
V2 then projected the same replacement granite in native local metric XZ
on all seven receiver floor meshes (map, normal and roughness UVs set to
`vF05FloorLocal.xz * vec2(0.3333333333,0.25)`). Near-floor A/B revealed a
larger, darker material seam at the unchanged connector. Rejected.

V3 retains the original native materials, texture UVs and vertex/index
arrays; only the validated direct irradiance component is added to cloned
original floor materials. The previous optional `full` mode retains the
independent granite/spotlight trial, not the baked mode. Accordingly V3
fixes the conspicuous floor-patch artifact while retaining the source
soffit/diffuser dimensional pattern and reduced glare. The slate-grey
ceiling remains darker and the hall interior still looks synthetic; the
appearance is not photo-calibrated. No source-exact photometry is claimed.

V3 actual scoped test: twelve frames, three unique A/B comparisons plus a
repeat of the floor view. Each of 595,200-pixel frame restorations is
byte-identical and eye height is exactly 1.65 m. Floor dusk 126,678 native
triangles/60→62 calls; right dusk 135,602/61→63; left day 126,680/61→63.
The candidate RGB channel absolute differences vs baseline are 14.6168,
21.3617 and 14.7407 /255 respectively: **not** an accuracy or realism
metric. Zero request, external, console or shader errors. Native tests
also passed 13 fixed and 1749 floor rays and verified unchanged source
geometry. The material seam disappeared in the actual translated and
near-floor images, but preserving source pavers is preferable to using a
physically unsupported proxy for the whole hall.

Scoped V3 ES module SHA-256
`181b0a701aa243acc793bbf32b4056aa71af30540b95ac09cbd65c4f23d1f6c6`.
Private proof archives: `F05-west-canopy-scoped-v1-v2-actual.zip`
(14,783,221 B, SHA-256 `fd1af14c68838b4ac66b4eaab77eade5994c24476dafa604a50a02b5f9691ab4`),
`F05-west-canopy-scoped-v3-actual.zip` (9,378,149 B, SHA-256
`cde7f0699e2ec264993a09353e23754bcf7755897444a4bd057d99a9942b8f13`),
`F05-west-canopy-scoped-v3-compiled.zip` (298,904 B, SHA-256
`915b727554565f44e2b411c1546d27edf5a83838d581f852d51370cfdb77bc7b`).
Earlier V1 full adapter compiled archive is not a V3 build; rebuild its
separate builder against this revision if selecting further integration.
V3 is a scoped, optional candidate only. No main/root change and no claim
of full-scene native performance, actual desktop FPS or photorealism.

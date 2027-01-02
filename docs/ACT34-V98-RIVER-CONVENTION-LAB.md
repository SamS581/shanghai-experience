# Optional V98 physical full river and Convention Centre scene

Combine the exact source-pinned V97 RSP1 physical water candidate
(branch dot/river-rsp1-v97, 87993307fb8e811430969a67d74b9ea3cc65cbea)
with exact C1 Convention Centre source preview
(dot/convention-c1-physical-v89, e0ac29b7067d047803b8fd4312be64756c70b6ed).
Both previously native-verified, neither visually selected. V97 actual
T1 tower/museum/foliage candidates are held active across all variants.
C1 preserves the geographic shell and distinctive globes, revises hall
glazing proportion and physical capital layers (+800 native tris),
ray-depth glass tint/Fresnel and localized warm-white stone lighting.
RSP1 changes the physical angular Fresnel reflection sample and lower
ambient wave slope, preserves actual planar reflection target/geometry
and active F09 wake. No actor work.

Unlike separate east-only scope, this exact full scene review tests
actual river and architecture together, with alternative C1 and RSP1
states independently switchable. Source and camera state held constant.
Version is still optional only; no main/default change. Actual
acceptance requires appearance comparison and exact restoration; neither
native metrics nor image pixel change means photorealism.

Generated JS SHA256 5136ed255a24a87ec802678b379ad767f9887aab6ad0ee6fc8ddcc922e723dce,
HTML 534ab0c0821219d3f771c3f5f47aa04043fa18d918fe9b27e419f4e6facb6e0b,
compiled 446e5f53fe274c227c2f753dc5686f4596dc2dddca15095b1d8c9560942d8d1b.
Source composition deterministic and exact input tamper failure tested.

```sh
python tools/compose_act34_v98_river_convention.py --root .
python tools/compose_act34_v98_river_convention.test.py
./node_modules/.bin/esbuild act34-roam-v98-river-convention-review.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v98-river-convention-review.js
CHROME=/tmp/chromium python tools/verify_act34_v98_river_convention.py --out private-review/v98-full-river --views reveal --size 640 410
```

By default five variants OFF, RSP1 only, C1 only, joint and restore.
Separate C1/RSP1 native toggles retained. `--joint-only` provides three
frames when constrained, not independent evidence. Source full scene
first, `--east-local` fallback clearly scoped if software cannot render.
Actual verification pending; private source overlay and manifest archived.

## Actual full render, independent and joint

Fixed native 1.65m reveal dusk 640×410, fully retained river, rail,
all V97 selected scene candidates. New V98 OFF exactly pixel-identical
to prior actual V97 joint frame (source unchanged). Five actual frames,
zero browser, failed or external requests, exact OFF restore.

| State | Triangles/draws | Mean abs RGB | Pixels >8 |
|---|---:|---:|---:|
| Off | 1,735,640/843 | – | – |
| RSP1 water | 1,735,640/843 | 2.10381 | 24,409 |
| C1 convention | 1,738,040/843 | .96448 | 6,807 |
| Joint | 1,738,040/843 | 2.97417 | 29,936 |
| Restore | 1,735,640/843 | 0 | 0 |

Aggregate +2,400 triangles includes native mirrored draws of C1 +800
source geometry, not an added render pass. Actual far-water reflection reads
less stretched horizontally, source region calmer but near-rail wave strips
are still visibly repetitive. Fixed same V97 display luma / Gaussian
high-pass crop gradient vertical/horizontal ratios far 8.77/2.59/4.03 →
6.90/1.97/2.59 water-only; near 5.22/4.29/4.32→4.78/4.32/4.28.
Joint far 6.90/1.87/2.59. Reference uncalibrated source far ratio
approx1.09–1.13, not matched error; far improvement only, no claim of
calibrated flow. C1 corrected previous cartoon-green globes and pink hall
to darker glass, more coherent neutral stone proportions; may be too dark
and insufficiently transparent at this distance. Closer independent ferry
view remains needed. Geometry and water candidates not selected as default;
compare actual camera motion and daylight/night source protection before
promotion. Still clearly synthetic skyline, not photoreal. Actual report,
source-restored frames, all variants, fixed crop diagnostics in private
checksummed archive.

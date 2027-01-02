# V49 source-preserving SMAA review

The full native V48 close Peace Hotel image exposes dotted 6/9 mm
masonry joints and stair-stepped window/metal edges. The older source
does have physical mortar gaps with backing, not arbitrary line textures;
the low-resolution HDR composer uses its own render targets rather than
canvas MSAA. The owner's Photorealism Strategy explicitly calls for
SMAA. Add the exact Three r188 native SMAAPass (official embedded area
and search LUTs) before the existing OutputPass, as required by the
addon's linear-sRGB convention. Do not remove source stone geometry,
alter physical UVs, change source light, globally blur images, or claim
post-process antialiasing can repair incorrect architecture.

Optional new V49 entry and query smaa=review, starts off. Await complete
official LUT decoding before exposing review. Pass inserted after
existing bloom/AO and before original output; three lightweight full-
screen triangle draws, no added scene render or reflection camera.
True pagehide disposes pass and its render targets; BFCache preserved.
The pass keeps 2 RGBA16F full-frame buffers (~4.20 MB at 640×410 /
33.18 MB at 1920×1080 plus LUTs, estimate not measured resident VRAM).
The current scene remains over delivery/performance budgets; quality
review first, profile reduced target precision separately only if
actual native visual parity.

Two source lifecycle/ordering tests pass, V49 bundle
3,824,812 bytes SHA a5b62a6723a2d07053350eb7118067aa9de22a716bb8640f2d4f0cd8f8a53db9
(+63,220 bytes vs V48, including actual LUTs). No heavy new assets.
Use exact V48/V47 baseline geometry without optional bake, and matched
source-target pose from the corrected camera audit:

```sh
node --test tools/smaa-review-native.test.mjs
node_modules/.bin/esbuild act34-roam-v49-smaa.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v49-smaa.js
python tools/verify_act34_v49_smaa.py --out private-review/v49-smaa --station nanjingMid --fraction .78 --target-height 15 --restore
```

Actual native shader, matched image/restoration, source support and
three-quad accounting are pending. Inspect both real material details
and crisp silhouette; no selection or hardware frame rate claim from
native-only tests.

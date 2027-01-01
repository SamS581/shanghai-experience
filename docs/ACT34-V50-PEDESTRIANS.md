# East Nanjing Road · pedestrian review

The independent contemporary Peace Hotel street reference in the private HR2 study shows visitors walking on both sides of the central poles and a clear view toward Pudong. The camera, date and crowd density differ. The image informs composition only. No reference pixels were copied. The four character conversions and animation tracks come from the already-restored V11 MIT Rocketbox asset set. Distribution includes both upstream notices and the avatar manifest.

At 1.65 m the empty street lacked scale. V50 combines the corrected V49 clip with an optional four-person test. Two offset circuits follow the V40 plan in metres, with rounded returns, 2.36 m lane separation, and different speeds on opposite sides. Movement follows distance along each offset curve. The path test checks samples every 0.1 m for native domain validity and clearance from the guided centerline. The path is authored. The people do not represent actual visitors. They do not currently avoid a viewer who steps into a lane.

Each actor has a distinct native walk cycle. Its playback rate uses the measured source root speed. Forty samples of the deformed body per cycle supply a periodic foot-height correction above the native level paving. Contact is approximated by a small soft footprint. The browser test records deformed foot height for 48 times per person. The route and all passes use the same scene time. This test is specific to the Nanjing surface and does not change promenade control or ferry time.

## Reproduce from a restored V48b source workspace

```sh
node --test nanjing-walkers-path.test.mjs
node tools/build-act34-v48.mjs --walkers
python tools/verify_act34_v48.py --walkers --out private-review/v50 --reference private-review/v49/clip.png
node tools/serve-act34-v48.mjs
```

Generate clip.png with the V48b verifier's --optics option first. Keep other high-memory browser tests stopped until each run finishes. The V50 build includes the V48b comparison entry. The default local URL selects V50. Append ?walkers=off to exclude the additional pedestrian transfer. Use the private package script to retain allowlisted assets and both license notices. Treat the result as an isolated review.

## V51 derivative

Use `node tools/build-act34-v48.mjs --compact` for the smaller V51 delivery. This retains the V50 page name. Only the image buffer views of the four licensed GLBs change. The pipeline checks the original manifest and each source GLB hash. Resize each WebP inside a 512 × 512 box. Preserve alpha, use lossless WebP for resized roughness and normal data, and quality 88 for color. The normals are filtered in their encoded channels. Check hair edges, skin and jacket detail near the camera before selecting a permanent distance threshold. The original source GLBs remain recoverable.

The GLB writer verifies all 2,939 non-image views after serialization and checks the parsed scene graph, animation, skin, accessor and material data against the input with only buffer lengths and offsets updated. The total output is 8,092,384 bytes. Twenty-eight 512-square RGBA images with a full mip chain have an approximate footprint of 37.33 MiB, down from 405.33 MiB for the original image sizes. This estimate assumes one allocation per image and excludes other scene contents.

Run the same browser command twice with separate output directories and their respective builds. Compare with `python tools/compare-act34-actors.py private-review/v50 private-review/v51`. It checks exact pose records, timing, mesh submissions and both frames without pedestrians before measuring the four occupied views. The actor mask includes reflected pixels, preventing the background from hiding changes. The larger background still dominates full-frame statistics.

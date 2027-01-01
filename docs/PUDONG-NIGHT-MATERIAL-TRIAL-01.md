# Night-lighting material trial 01 — source-colored, not photorealistic

The prior skyline web port preserved physical geometry but only rendered daylight-trained textures under a lighter dusk sky. To progress toward actual neon, use the five geotagged CC0 reference photos in the previous source-pack checkpoint. Initial shared-pinhole/radial pose fitting using eight manually marked landmark positions on each of source photos (2) and (3) did not pass. Shared fit median leave-one-feature-out errors: 76.7 px and 124.3 px at 1200 px width. An independent fit yielded 6.9 px and 37.3 px respectively, but both camera heights collapsed to -11 m (below the model's -5.6 m water surface) and GPS offsets ran to bounds. Reject those poses, do not project whole photographs into the scene. The physically plausible, actual-camera fit remains unfinished. Source (1) geotag is also ~43 m landward of the previous mapped east bank at its latitude, so the close diagnostic station is constrained to water, **not** claimed as its exact photo camera.

## Material path

- Exact source train image (2) palette is sampled by `tools/sample_pudong_night_palette.py` with deterministic visibly relevant regions and chroma masks. Source colors are RGB appearance, not measured lumens or de-lit albedo. Pearl red 188/53/67 median, ruby sphere 166/59/67, SWFC blue 88/137/188 upper percentiles, Shanghai Tower cyan 80/200/238 upper percentiles, warmer facades 204/150/101 median, sky 83/71/57 median, water 88/82/78 median. Reserved whole image (4) and independent daytime photograph not used for fitting.
- `pudong-night-materials.js` applies view-independent emissive material rules to real geometry for distinctive hero lighting: red Pearl structural zones and sphere dots, cyan/blue Shanghai Tower vertical accent and crown, SWFC opening edges, warm Jin Mao tiers. Other building lights are visibly inferred window grids, not measured actual tenants or building patterns. East bank lights are provisional mapped points, not surveyed fixtures. Day/dusk modes retain previous material sets; N cycles all three modes. Actual night candidate lacks precise full-building window and light pattern, realistic vegetation, surface light scatter and bloom. It is not accepted final art.
- Source (1) visibly shows Citi's broad red illuminated fascia close from the river; `tools/rectify_citi_night.py` crops one interior planar panel with manual four-corner homography at full original resolution. The 512x1024 private JPEG aligns repeating horizontal illumination; not a full facade or exact calibrated camera. Only apply the visible panel to the actual existing physical Citi facade segment A–B (OSM 520990202, world coordinate edge from geographic frame), with a limited edge and y gate. Do not spread onto unrelated buildings. Near rendering still reveals geometry/texture uncertainty, and missing upper/lower panels use inferred completion. `?citiface` enables the source panel, kept optional. The image is CC0 but belongs in the artifact store rather than the Git repository.

## Reproduction

Restore the prior private meshopt GLB and the source archive via their preceding checksummed manifests; run:

```sh
python tools/sample_pudong_night_palette.py 'private-assets/pudong-20260417/Pudong skyline at night from Huangpu River 20260417 (2).jpg'
python tools/rectify_citi_night.py 'private-assets/pudong-20260417/Pudong skyline at night from Huangpu River 20260417 (1).jpg' private-assets/citi-night-panel.jpg
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
CHROME=/tmp/chromium python tools/verify_pudong_preview.py --meshopt --context --citiface --night --out review/pudong-night
python tools/pack_private_pudong.py private-assets/pudong-CP1424-web-meshopt.glb private-assets/Shanghai-Pudong-Web-Diagnostic-02-night.html --context --citi-panel private-assets/citi-night-panel.jpg
```

The offline diagnostic still includes the owner-photo derivative privately. Five real night views inspect reveal, old native camera, two water-constrained close angles, and ferry translation. The present renderer is a prototype material candidate; it should not be promoted into the playable main. Continue toward source-faithful material atlases per building, actual close waterfront planes, photographic night sky and correct broad reflection lobes. Compare reserved night views and independently validate truly close settings. Preserve previous checkpoints and the original source images.

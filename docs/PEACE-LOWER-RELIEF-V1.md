# Peace Hotel lower carved frieze and calibrated granite PLR1 / PLG1

Optional visual review, not production selection. Based on exact HR2/HR3 native Nanjing elevation and V93 root physical lab; current source includes generic 1.17 m-spaced boxes, crossed cylinders and rectangular medallions. The frontal tilt-shift source resolves circular medallions, shield cartouches with shallow vertical ridges, stepped fan/flute work and curled volute terminals; the central portal has a real uninterrupted central stone panel. The present native source is not faithful to this design.

## Source/rights and metric calibration

- **Supanut Arunoprayote, [Peace Hotel - Sassoon House 20251127.jpg](https://commons.wikimedia.org/wiki/File:Peace_Hotel_-_Sassoon_House_20251127.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).** Original 5484 x 4387, Nov. 27 2025, Canon tilt-shift. Wikimedia SHA-1 and our SHA-256 in `reference/peace-granite-relative-v1.json`. Changes: selected flat stone-only patches, removed local linear illumination gradients, bounded normalized relative luminance, mirrored tiling; modeled ornament independently from measured image landmarks. Source image is neither a runtime façade nor copied ornament texture. Carry this attribution and license into release asset attribution/README and credits.
- [Sassoon House 20250501.jpg](https://commons.wikimedia.org/wiki/File:Sassoon_House_20250501.jpg), Suicasmo, CC0, secondary oblique reference. Reference only, no pixels in runtime.
- Three existing plan-assumed portal axes and source image x coordinates approximately establish 108.4 pixels per metre; disc period 151 px / 1.393 m, compared with incorrect native 1.17 m. Image discs roughly 0.46 m diameter; authored fit to original cornice envelope is 0.38 m. No claim to survey accuracy or measured relief depth. The material sample patches are near-frontal 28 × 28 px, roughly 0.258 m square, centrally cropped away from mortar, people, brand signs, windows and unrelated objects. A tiny frontal patch is not a full facade perspective reconstruction; the metric scale is conditional.
- Scope only photographed central strip x 43.496–85.563 m, source decorative partition 43.545–86.355 m. Exact existing continuous cornice, base, openings, all retained triangles, route, collision and source PBR remain. 26 source-registered medallion centers; no invented signage/merchandise. Depth and bevels authored within earlier max depth.

## Engineering gates

PLR1 uses two exact source triangle interval index views: 2,664 removed old ornament triangles. All original retained attributes and vertex ordering shared. Native new merged physical relief 26,312 triangles, one added draw, z 0.421–0.533 m, y 7.649–8.029 m. Native material reused. All 26 disc centers hit actual face within source depth; central untouched stone hit z 0.43999 m. Seven other rays outside and below unchanged; all source object/material identity exact when disabled. Ownership/position hash guard fails closed. Source geometry tests passed in unminified and esbuild-minified Node.

PLG1 adds no geometry/draw. Four real stone-only grayscale relative variations, encoded as channels of 64 × 64 RGBA8 data texture (16,384 bytes; mirror repeat 0.516605 m). Shader samples in metre-local coordinates with stable existing masonry block selection; affects only front-normal low-level central section. Does not replace or infer absolute photo albedo; no photographic height/normal claim. Bounded factor 0.8–1.2 in linear space, local detrend; original source granite color, roughness, normal, lighting and joints remain. Exact native shader/hook identity and pixel asset SHA-256 verified; invalid bytes and ownership fail closed. Native tests 3/3 in both forms. Source texture manifest and generator under reference/scripts.

## Rehydrate / actual optional visual review

Source-only code can be checked out from this branch. Recover latest exact root V93 review and its dependency/asset manifests first; overlay archive in Drive has compiled ESM, derived source entry, source-only shader modules, packed stone swatches, private diagnostic photo/geometry plates and native reports. No raw image in GitHub or derived runtime other than the isolated stone-only linear microvariation texture.

Build from exact V93 source:
```bash
python tools/compose_peace_lower_relief_v1.py ROOT_V93_DIR DERIVATIVE_DIR
# copy new PLR1/PLG1 source files + reference json into derivative same directory
# exact native source module dependencies and node_modules from V93
node_modules/.bin/esbuild act34-roam-v94b-peace-relief.js --bundle --format=esm --minify --target=es2022 --outfile=staged-dist/act34-roam-v94b-peace-relief.js
PLG1_BYTES=peace-lower-relief-v1-assets/peace-granite-relative.rgba8 node --test peace-lower-relief-v1.test.mjs
python tools/verify_peace_lower_relief_v1.py --out private-review/v94-peace --views mid start --mode dusk
```

Actual driver is prepared but not run here. It keeps existing source physical west scene, legal native 1.65 m positions, prior Peace retail and other root verified controls; toggles independently source carving and source finish, compares OFF/ON/OFF exact restore. Additional daytime validation recommended. The private CPU geometry plate is exact native triangle rasterization, neutral approximate depth/flat-normal diagnostic, **not an actual browser render or photoreal claim**; the material plate comparison shows source flat granite swatches and normalized source-only variation. Full-scene realism still requires eye inspection and source lighting.

## V94b exact selected-source correction

The first real V94 boot qualified native scene and route but preparation stopped before any frame at b7afa0 pin. The engineering V76 Palace survey uses a dedicated base for its arched entrance instead of the earlier generic portal. This removes one unrelated 12-triangle Palace box that shared the PeaceBase material batch. The exact V76 position count is 4,104 rather than 4,140 and the same Peace ornament partition starts at triangle 444 (not 456), ends exclusively at 888 (not 900); its ordered local millimeter FNV remains **272f7323**. The trim partition is unchanged 30,888 positions, [5148,7368), FNV 76791ad1. Variant is selected from exact native survey audit, never guessed from a count or fuzzy matching. Legacy source remains separately pinned. Both require the original wash program key, exact material color, native topology and bounded ordered-position signature. The V76 test selects actual V4 upper bake at gain 96 and PRV86 lower storefront, proves neither is affected and rejects one moved vertex under unchanged count and shader. No browser proof yet; corrected entry is distinct v94b and original v94 remains intact.

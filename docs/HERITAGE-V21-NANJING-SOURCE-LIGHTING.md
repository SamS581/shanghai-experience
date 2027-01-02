# Optional Act 3 V21: source-faithful material audit and normalized light transfer

Status: native CPU verified, isolated compiled candidate. **No actual browser
shader compile or visual selection yet.** Parent V19 actual full root review
passed reversible hide/show/hide, but people were too dark/flat against a
synthetic scene. V21 changes only the crowd's relative indirect lighting,
not the existing source images, source colors, clothing, geometry, roughness,
normal strength, opacity threshold, global exposure, or surrounding scene.

## Diagnose the actual source before changing it

- 12 exact licensed preserved Rocketbox GLBs, 39 native material primitives,
  89 source WebP image records, 387,696 local mesh area-weighted UV samples.
  Native GLTFLoader parser checked 123 texture role assignments; base color
  uses sRGB, normal and roughness/metal data use linear/no color space.
  No image has a conflicting sRGB/data role. All source vertex COLOR_0
  is white or absent; no multiplicative vertex tint error.
- 28 source normal/roughness-map materials. Median geometric normal length
  exactly 1; source tangent-space map median vector lengths 0.986–1.004.
  No sampled negative tangent Z. No basis/sign correction justified absent
  actual independent source proving otherwise. A few local mesh faces have
  opposing vertex normals (largest area fraction 2.57% on one Skin_shirt
  node); not a global defect. Source roughness medians 0.8597–0.9098.
  Existing native dielectric material factor zero, no emissive maps, no
  occlusion maps invented.
- Source scan albedo is already quite dark: closest visible V19 companion
  Olivia's combined outfit/skin body material median linear luminance .02825
  (60.11% of sampled area below .05), Noah's .13328 (46.34% below .05).
  These are mixed clothing/skin texture regions, not skin reflectance per
  person. Source baked photography may retain lighting; do not identify
  skin tone from combined surfaces or bleach source maps to brighten.
- Eleven original hair materials use BLEND; V19 already changes them to
  opaque alpha-tested cutouts (.42). Area pass fractions .429–.774 in
  diagnostic UV samples. Preserve the existing V19 alpha behavior for the
  light-only test; separate alpha/blend appearance/overdraw requires actual
  visual proof rather than assuming it will fix silhouettes.

## Correct supported directional radiance, not blanket brightness

The exact V47 dusk parent has HemisphereLight intensity .95, sky c0d4e4,
ground 64605a, direct sun .08. Global environment is null; optional prior V19
shared probe was .72 environment intensity and .72 retained hemisphere,
which does not match the pre-normalized V30 HDR source. The V30 manifest
already normalized mean diffuse irradiance at up + four horizontal normals
to replace 45% of daylight/dusk and 30% of night hemi. Source RGBE hashes
verified, directionally integrated using the same oriented cosine quadrature
as source V30. No new imagery or raw HDR bytes.

| Mode | keep native hemisphere | use existing relative HDR | 5-anchor mean luminance change vs original |
|---|---:|---:|---:|
| Day | .55 | 1 | -0.189% |
| Dusk | .55 | 1 | -0.176% |
| Night | .70 | 1 | -0.150% |

The earlier .72/.72 optional mix differs +4.26%, +4.27% and -6.51% at those
anchors. V21 retains both diffuse and specular hemisphere fractions using
the pinned native shader functions, then borrows the exact mode HDR PMREM.
The new dusk relative diffuse ratio spans .860–1.248 across vertical normals;
the camera-facing western orientations of the nearest pair (about 239–246°
from the actors to the frozen camera) have about 23.7–24.3% higher
source-normalized diffuse input, while other directions decrease. This is
a measured directional redistribution of already-existing relative lighting,
not an exposure boost or predicted display RGB improvement. PMREM actual
shader integration, local occlusion from street walls, and source-mixed
material responses must still be visually tested. Source relative HDR is
not an absolute on-location radiometric measurement.

The candidate includes 11 alpha cutouts in the same physically relative
environment rather than leaving them in an unrelated directional lighting
state. It does not change alpha, transparency, depth, normals or source
textures. It requires the already source-pinned shared PMREM owner (actual
r188 isPMREMTexture cube target), refuses competing V19 shared probe or
unverified source identity, creates no new source fetch, and restores exact
material env maps, callbacks, cache keys and source properties. Borrowed
mode textures never disposed by this wrapper. Actual V30 source helper is
the independently tested owner-pinned HDR fetch/decode lifecycle implementation
copied byte-identically as an isolated review dependency, not new source.

## Native proof and bounded actual review

Native Three r188 parsed the original 12 GLBs and all 89 original image
bufferViews, with only native ImageBitmap construction substituted by a
dimension-aware CPU WebP header stub. Python PIL separately decoded actual
source WebP pixels. 117 material shader hook string checks across modes,
wrong source pin/non-PMREM rejection, exact revert, and zero borrowed
environment disposal passed. No actual GPU compile claim.

From exact V19 review copy and V21 branch:

    python scripts/v21-material-audit.py heritage-v18-compact-merged out-full-material.json heritage-v19-source-pins.json
    python scripts/v21-irradiance-audit.py . reference/v21-irradiance-report.json
    node scripts/v21-native-material-test.mjs heritage-v18-compact-merged out-native-material.json
    python scripts/v21-root-adapter.py <isolated-V19-review-copy> --component .
    cd <isolated-V19-review-copy>
    node_modules/.bin/esbuild act34-roam-v47-crowd-v21.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v47-crowd-v21.js
    # Only with exclusive assigned browser slot:
    python <branch>/scripts/v21-root-review.py --out <out-dir> --station nanjingMid --codec webp --scope west

The west-only scope is a bounded diagnostic, not full-scene approval. Use
full matching root when timing permits. Compare V19 crowd always visible
with V21 off/on/off, inspect the nearest pair and actual body/skin/hair
lighting, direct/wet reflection, far groups and scene parity. Require
baseline restoration and actual visual benefit before selection. No default
changes, no photorealism claim; full source-based architecture and scene
quality still dominate.

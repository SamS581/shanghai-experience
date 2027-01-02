# Physical look-development: actual Cycles + standalone HDR denoise

The owner's realism goal requires separating transport/lighting defects
from inaccurate source geometry, not further indiscriminate texture or
exposure changes. This is diagnostic only, never a production render
substitution or a photographic ground-truth claim.

The independent source-native Cycles benchmark (source branch
`dot/palace-cycles-lookdev-v1`, build commit
`3fb187e03d4602d2c7a92d62325352e8527577bb`, actual raw proof commit
`2fbd80729b9288a19a587c9ee0d7979f163baa0e`) renders native V76/PCF1
facade and adjacent source geometry, exact Mid195 1.65 m perspective,
640×410, CPU2, 32 spp, with actual source-relevant HDR and fixture
hypothesis. It omits V85 baked irradiance and screen-space AO in the
physical GI pass; the wet surface/sky shader translation and exposure
+2.4 EV are explicitly approximate, based on a bracketed source sky
reading rather than calibrated radiometry. Raw full multilayer float
EXR SHA-256 `f77c88d00cf8ef6c4144bc18e8cd2450a06769f50d85d2ef6d044dc18943f2a5`
preserved and archived separately. Blender's installed build lacks
internal OpenImageDenoise support.

We verified and executed standalone official [Open Image Denoise
v2.4.0](https://github.com/RenderKit/oidn/releases/tag/v2.4.0) Linux x86_64
package, Apache-2.0; release API digest and local archive SHA-256
`9ec7a60688de12c41f8437b42e0c29508bc13b03733af536f48e473d1a9fa677`
matched. Use the official [HDR/PFM example documentation](https://github.com/RenderKit/oidn/blob/master/doc/examples.md)
and [filter documentation](https://www.openimagedenoise.org/documentation.html).
OpenEXR Python 3.4.4 pinned wheel SHA-256
`1085ca20a6ae9870ec27d4f1e1f7cc0ee87a39a672f9971f036a80bd11d8c8e8`.
No external model content or synthetic image insertion; only noise filtering
of our actual rendered source radiance. Original raw is retained.

Two actual CPU1 HDR filter diagnostics, approximately 2 seconds each:
color only and color with approximate clipped DiffCol+GlossCol plus
world normal guide. These are native EXR data but NOT dedicated Blender
Denoising Albedo features, so no cleanAux assumption. The same
AgX, EV+2.4, look None, gamma 1 display reconstruction from raw EXR
matches the independent raw PNG with RGB MAE .4544/255, max2,
zero pixels max-channel >8. Repeated full filtering and display
conversion produced pixel-identical diagnostic previews in all three
states. The filtered raw HDR can smooth detail and change display
brightness; do not score or report noise suppression as new geometry.

The physical render has noticeably more coherent shadows, softer
terracotta-and-cream response, recessed glass and ground illumination
than the raster diagnostic. Feature-guided denoise preserves more
trim/recess detail than color-only. However, the overall environment
still looks synthetic. Dark flat ground floor, undifferentiated
windows, opaque apertures, repetitive simplified architectural detail
and small floor clipping artifact are evident. True physical transport
can improve rendering, but cannot create absent architectural details.

## Follow through
- Build a source-calibrated multi-plane hero bay (real relief profiles,
  window frame cross-section and physically visible recesses) and
  verify translated eye-level views before modular replication.
- Repair source-proven lower shop shadow occlusion and real existing
  shelves and liner geometry where justified; retain unobserved areas
  as approximations. Peace Hotel detailed source stone/frieze and
  Palace lower source geometry are being developed independently.
- Profile and bake physically plausible direct/indirect source fixtures
  into metric UV2 where possible; source native material maps remain
  separate from light. Do not copy filtered view images into live
  facade textures. Validate baked daylight/dusk/head-turning
  fidelity from translated views, not one static camera.
- Treat the raw vs filtered stills as look-dev proof only; WebGL and
  Cycles scopes differ (heritage-only WebGL vs local street Cycles).
  No pixel-level photo-match metric and no main/default change.

## Reproducibility
```sh
# Install official pinned OIDN binary and OpenEXR package separately.
# Preserve raw EXR; verify source SHA first.
python tools/denoise_cycles_hdr_review.py --exr mid195.exr --expected-sha f77c88d00cf8ef6c4144bc18e8cd2450a06769f50d85d2ef6d044dc18943f2a5 --oidn /path/to/oidnDenoise --out proof
blender -b --factory-startup -t 1 --python tools/display_cycles_hdr_review.py -- proof
```

Actual diagnostic images, HDR PFM/EXR outputs, exact tool checksums and
comparison proofs are archived privately. No source pixels or heavy
binaries are checked into Git.

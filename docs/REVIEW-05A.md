# Phase 1A · Shared physical lighting and a native authoring check

Development candidate on `dot/phase1-shared-light` from exact Phase 0b
`4152695b26862811b8c0e18cadb04ef511cac2f8`. No Phase 1 exit or release
acceptance. Read ADR 001. Only the modular HTTP build uses the new
engine. The single-file lite build keeps its previous renderer and
requires no network. Neither navigation nor the legacy geographic
defects have been reauthored.

## Replay

- Run `npm ci`, `npm test`, `npm run build`, `python pack.py`, then both
  smoke modes and all original browser checks as in the Tour workflow.
  The build downloads four licensed HDRs into dist/app/assets/hdri,
  checks exact lengths and hashes, and serves only local files at runtime.
  Serve dist/app as HTTP root. A stale or damaged HDR fails the build.
- Run `python -m tools.verify_light --reference /path/to/phase0-v2`
  for 14 matched 1280×720 captures and comparison plates. Omit the
  reference option to capture only. The regular `python verify.py
  --development` still measures all 120 frames. `--release` remains strict.
- For the optional authored arcade, use Blender 4.3.2 on PATH, the same
  pinned KTX Software 4.4.2 as CI, and Pillow. After the normal build,
  run `python tools/build_districts.py`, then
  `node tools/build-static.mjs --arcade` and
  `python -m tools.verify_light --arcade`. The build verifies the two
  delivery files against dist/districts/wukang/manifest.json.
  Restore the default with `node tools/build-static.mjs`. The same
  controller and renderer serve both, without an alternate viewer.

## Lighting model

Poly Haven CC0 source URLs, bytes and SHA-256 are in assets/skies.json.
Kloofendal, Qwantani, Kloppenheim and Moonless Golf are illumination
references, not Shanghai panoramas. Sky-only night sampling excludes
foreign ground and low lights. Probe rotation follows the brightest
sky pixels for the first three sources. Azimuth is shared and artistic.
Elevation, color balance, density, exposure, window occupancy and pole
intensities are interpreted. They are not measured solar ephemerides.
Clip extreme radiance before PMREM filtering to avoid double-counting
the explicit sun. Blend adjacent scene-linear sky and r188 PMREM
cubemaps at the requested roughness mip. Use the active view matrix
for each sky draw, including the mirrored water camera.

- Three practical cascades at approximately 17.36, 42.06 and 180 m,
  lambda .72, 1536² maps, PCF, texel snapping, 0.02 normal bias,
  −0.0001 bias. Preserve tree deformation, metric surface UV shaders
  and curtain wall shader callbacks. Use the current controller camera
  before updating cascade transforms. A subtexel unit test covers light
  placement. A moving-camera shimmer study remains open.
- The surface shader integrates exponential density along the eye ray
  with a 155 m scale height. Custom water materials retain their own
  fog implementation. Sky, water sun and environment use the same dial.
- Linear half-float RenderPass, half-resolution N8AO, then a merged
  selective mip bloom, SMAA and AgX pass. The renderer has no additional
  tone mapper. Bloom threshold 1.1, explicit lamps and active fixture
  materials in the selection. Disable the old leaf self-emission.
  Existing street lamp heads drive finite-range inverse-square lights
  without interior shadow maps. Verify pixel-level emitter isolation
  and shadow stability before signoff.
- One renderer owns loaders, probes, composer and shadow resources.
  Release these on non-cached page exit. This is not yet the planned
  two-pocket streaming and shared asset refcount/revisit implementation.

## Authored spandrel

Use the existing Wukang survey estimates in docs/WUKANG.md. The local
4.10 m bay, 1.59 m clear radius and 19 divisions follow the authored
street. Profile steps, joint widths and bevels are inferred. Replace
only matching spandrels and their trim in the native batch. Reuse
the dequantization transform and the same 33 station/rotation/width
matrices. No new camera or duplicate frontage.

The editable Blender master has metric UV0 and packed UV1. CPU Cycles
bakes AO and indirect diffuse only at 1024², 32 samples, fixed seed.
Filter with a small offline Gaussian kernel. The neutral diffuse response
has an interpreted per-mood gain and 8-bit intermediate precision.
Unverified absolute irradiance, UV edge padding at distance and denoising
remain open. No camera-dependent glossy bake. White plaster from the
existing checked material cache stands in for weathered stone.
Use ETC1S albedo, UASTC/Zstd data maps and sidecar linear indirect,
and Meshopt geometry. The 21,928-triangle master is retained per bay.
The compressed loader requires two UV channels, exact color spaces,
compressed slots and a metric bounds check.

## Evidence and open defects

Local Node 27/27 and gate regressions 6/6. Actual SwiftShader review
observed all 33 bays and five BC7 slots, AO on channel 1, sRGB base,
uncolored normal/roughness/AO and linear indirect. The authored arcade
close day test submitted 387 draws and 4,351,785 triangles including
shadow and post passes. The earlier shared-light prototype's same view
submitted 380 and 1,507,833. These captures also differ in haze and
pole lighting. They do not isolate geometry cost. No hardware FPS claim.

Rejected the first dusk exposure as too bright and the initial leaf
emission as implausible. Later comparisons show more legible balcony
relief and less white glare in the night water. The generic waterfront,
repetitive offices, flat doors, sparse surroundings, exposed observatory
and Yuyuan horizon leaks remain evident. The authored arch reads darker
than adjoining piers with dark fine joints. Keep it optional pending
stone matching and additional grazing proof. Source photographs stay
in the private Phase 0b evidence set. Hosted status and final captures
are recorded separately in the private checkpoint. No budget exception
or geographic approval is implied.

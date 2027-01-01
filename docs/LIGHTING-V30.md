# Roadmap implementation: physically informed lighting V30

## Reconcile January 1 external audit with the actual current branch

The supplied Photorealism Roadmap examined main at `3b64be7`. Its critique
of main's folded route and primitive geometry remains useful, but must not
erase the independently verified WGS-84 Act 3–4 route, actual private
Meshopt GLB assets, source-conditioned façades, and native HDR compositor
on `dot/act3-4-calibration`. Start with renderer/foundation work rather than
more isolated primitive detail. Foundation work on a separate branch
establishes static HTTP-first delivery, exact package locks, compressed
asset tests, and repeatable visual governance. Retain the V15 verified
continuous walk and prior optional render candidates; main stays runnable.

The supplied audit recommends modern PMREM, contact AO, cascaded shadows
and selective HDR bloom. Three r188's native composer already uses a
high-precision linear HalfFloat buffer + OutputPass. Verify actual runtime
behavior rather than unverifiable FPS claims. The published pmndrs main
branch metadata is older than registry 6.39.7; check actual peers before
adoption. AgX should be compared, not substituted blindly, because V29
clear-dusk sky is explicitly calibrated to ACES. For native AO use
[n8ao's documented Three.js pass](https://github.com/N8python/n8ao) rather
than removed legacy AO passes. A direct grade change doesn't restore lost
geometry/material variation.

## Source radiance and normalization

Official Poly Haven free CC0 HDRI assets, each exact 1K file MD5 from
the source API and SHA-256 verified on download:
- [Shanghai Riverside](https://polyhaven.com/a/shanghai_riverside), Alex
  Radosnov, clear sunrise; use as an environment analogy, not the exact
  current location/time. Rotate solar bearing toward existing day sun;
  remove only 173 solar core pixels, blend with neighboring sky, to avoid
  double-counting the separately rendered directional light.
- [Shanghai Bund](https://polyhaven.com/a/shanghai_bund), Greg Zaal,
  nighttime local panorama. Align Oriental Pearl in source x≈602/1024
  approximately to 82.9° from the authored Bund reveal. No local geometry,
  dated skyline, or image-backed background in the experience.
- [Castel St. Angelo Roof](https://polyhaven.com/a/castel_st_angelo_roof),
  Andreas Mischok, wet overcast *lighting analogy only*. No Rome geometry
  or visible HDR background. Prepared for future weather dial.
- Dusk retains V21's verified [CC0 pure-sky
  derivative](https://polyhaven.com/a/kloppenheim_01_puresky), relative
  source-informed color, not calibrated absolute luminance.

Compute the hemispherical cosine-weighted diffuse irradiance for the top
and four vertical orientations. Normalize to a prescribed share of the
previous hemi's *relative* diffuse energy (45% day/dusk/overcast, 30%
night), not a physical lux claim. Bound extremely concentrated source
luminance to 24× average before downsampling in linear space. Preserve
source RGB ratios and orientation; direct lights remain separate. Derived
actual mean irradiance 0.5043, 0.1834, 0.0515, 0.5049 relative linear units
with targets 0.5064, 0.1841, 0.0518, 0.5064. This is a controlled starting
point for material/lighting A/B, not proof of improved real-world shading.
Use only in actual physically authored materials; exclude source-baked
or custom photo-colour materials from double illumination. Ensure restore
returns baseline materials exactly.

Reproducible source: `tools/prepare_lighting_v30.py`, hashes and parameters
in `reference/lighting-v30-manifest.json`. Raw and derivative HDRs and
source API metadata are separate private heavy-artifact ZIP; no raw
HDRI or unlicensed source images in Git. Actual near-world verification
must include grounded contact, grazing angle, varied lighting and proper
native shadow/ambient depth; do not call the lighting finished beforehand.

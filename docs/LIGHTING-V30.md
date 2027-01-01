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

## Structural V30 runtime candidate

Pinned Three.js 0.188.0, esbuild 0.28.2, postprocessing 6.39.7 and n8ao
2.1.2. The registry dependency ranges of 6.39.7 (Three >=0.168.0
and <0.189.0) and n8ao 2.1.2 are compatible; this supersedes the audit's
stale upstream peer snapshot. Retain the existing native EffectComposer
and ACES transform to avoid recalibrating known source-relative sky.
`lighting30=review` prepares but does not select the experimental rig;
`lighting30=v30` selects its four provisional flags. No change to baseline
without the query. Independent per-feature toggle exposed for root actual
comparison.

- PMREM prefiltered 512×256 HDR maps per current mood. Three.js r188
  hemisphere light contributes to both diffuse and specular. On selected
  authored west-side PBR materials, scale both terms by the exact retained
  fraction (including the existing V9 local diffuse bounce) and replace
  this fraction with normalized environment radiance. Avoid a global
  environment on source-baked/custom photo-calibrated east targets. Exclude
  translucent, alpha-tested, explicit environment/lightmap or shared
  out-of-scope materials; restore originals and compile hooks exactly.
- Native SunLight two-cascade day close shadow maps: 2048²/cascade,
  65m range, 12mm normal offset, -0.00004 depth bias, PCF. Same directional
  colour/strength/location while active; no invented sun shadows after
  sunset. Conservative shadow caster scope excludes ground and transparent
  cards; no claim of complete foliage shadow/occlusion. The actual root
  scene probes remain unchanged. Actual cost, contact and stability must
  be measured before promotion.
- Native N8AOPass replaces native RenderPass (not extra scene renders),
  linear gammaCorrection off, half-resolution, 0.65m radius, 12 samples,
  4 denoise samples, intensity 1.1. No temporal accumulation; no extra
  transparency render in first scope. Depth mask uses actual N8AO beauty
  depth if active; no stale composer-buffer depth.
- Selective bloom threshold 1.12 in HDR linear space, sky depth excluded
  while preserving real emissive bloom, no daytime bloom. Forty actual
  independent material swatch cases (b68bbcb982a01b6f8f1462caca16836638083eb5)
  verify source anchor calibration in isolation and demonstrate bright
  nearby backgrounds can wash out dark detail under the old 0.52 threshold.
  Source-to-frame comparison remains necessary. Preserve V29 ACES sky
  inversion; no AgX claim beyond separately tested swatches.

Build `npm ci` (if the builder home cache is unavailable, use a writable
npm cache); `esbuild act34-roam-v30.js --bundle --format=esm --outfile=dist/act34-roam-v30.js`;
`python tools/pack_act34_roam_v30.py /tmp/Act34RoamV30.zip`.
Existing V29 177 files + three normalized runtime HDRs; raw source only
in separate source ZIP. Scoped actual proof script
`tools/verify_act34_v30_lighting.py`. The 30 inherited root unit tests pass.
All actual visual gates still pending on this candidate. This is a
renderer/material pipeline step, not a new final scene.

## Actual V30 native review

Eleven actual scoped west browser frames completed: one matched daylight
pair, three dusk approach/three night promenade/three 0.95m contact
frames (baseline, selective bloom alone, all features). 1.65m actual eye
for normal walking views, 0.95m explicitly a contact inspection. Native
3672 connector, 1641 terminal and 162 Nanjing unchanged; zero errors,
failed or external requests. 127 physically authored material targets,
179 shadow targets; all active material maps restored on disabling.
Day 1,248,433 submitted triangles / 103 draws to 3,196,858 / 199 with
two cascaded shadow passes, above budget; no hardware FPS claim.
Dusk/night/contact AO adds only six submitted fullscreen triangles/calls
in this scope. Daytime large ground hotspot/halo is suppressed, metal and
paving somewhat more dimensional; dusk contact is subtle; night warm
environment reflection on stone improves lighting variation but still
CG. The west-only scope excludes both river mirror and east skyline;
not a complete quality gate. Full lighting remains optional. Measured
frame differences are not a source accuracy metric.

Independent actual native east-only (same V3 waterfront/GLB, real water)
three matched day/dusk/night pairs all pass. Selective bloom versus prior
changes 13.26%, .98%, 30.46% of screen pixels >8 RGB respectively.
Day high-radiance haze is reduced and glass edges read clearer; nighttime
bright bank remains emissive but broad glare and river smear lessen.
This is a visible correction, not solved landmark geometry/texture
or photorealism. Keep the verified selective bloom profile as preferred
next joined review candidate (half-float linear, day disabled,
dusk/night threshold 1.12, sky depth masked), with previous legacy
available and full AO/PMREM/cascades separately controlled. Actual main
hardware budgets still open.

# Act 3–4 built environment quality gate (Jan 2, 2027)

The user's latest direction is to defer people/cars until the physical
environment is convincingly lifelike. This is the ordered visual plan,
not a new production branch or an estimate of percentage completion.
Phase 2 remains open. Main is intentionally runnable, all tested
source derivatives remain reversible, and a passing native/graphics
test does not pass the visual standard.

## Actual state and next large milestones

Review scale (subjective visual assessment of actual 1.65m frames,
not calibrated accuracy): 0 absent, 1 schematic, 2 recognizable but
clearly synthetic, 3 convincing in some representative views,
4 near-photo across translated eye-height views, 5 photo-like without
obvious 3D artifacts. Target minimum 4 in **each** visible primary
environment category, not average scores or a carefully framed still.

| Environment | Current visual grade | Latest actual evidence / failure |
|---|---:|---|
| Palace / Peace façade morphology | 2 | PHB2 ten continuous regular bays, native openings and sculpted trim, peace frieze. Architecture recognizable, relief remains simplified and light/glass synthetic. |
| Day pavement and localized physical light | 2–3 | NPM1 three actual views show physically derived shadow and substantially muted inappropriate over-white stone. Still flat/clean and buildings lack source-specific transport. |
| Dusk/night façade lighting and storefront glass | 1–2 | Actual Cycles physical scene has better depth and broad bands, still too orange, weak glass; strictly reject 8spp and inconclusive high-sample fixture transport until reliable. Existing nighttime floor retained. |
| Pudong skyline and low waterfront | 2 | V98 full actual lets recognizable landmarks and improved bank/Convention glass replace stark pink/green placeholders; dark tower and generic secondary skyline remain. |
| Huangpu water | 2 | V98 actual far reflection is less horizontally repetitive, but near wave strips and dynamic reflection still synthetic. |
| Ferry physical enclosure | 2 | Source-native cabin geometry and glass is walkable, lower/upper finish and coherent lighting still below target. |

## Ordered next work, no premature promotion

1. **One coherent East Nanjing review scene.** V99 integrates the
   physical 10-bay Palace geometry, Peace relief, lower Palace structures
   and verified day pavement. PCR1 remains a separate source-motivated
   clay tone trial; actual OFF / geometry+ground / PCR1 / restore.
   Add FDT1 mapped/native geometry sky and direct solar transport only
   after actual same-camera independent tests. Compare source N12/N14
   for silhouette, floor joints, light falloff, relative warm clay/pale
   bricks and the actual reflected opposite façade. Preserve clear
   caveat where source proportions are inferred.
2. **Physically credible materials/glazing.** PRF1 uses actual mirrored
   scene depth/radiance with original Fresnel and strict bounded camera
   reuse; test near-mid and translated views, including fallback.
   No flat photo placement over glass. Stable diffuse-only fixture irradiance
   for native PHB2 requires chart-specific independent-seed confidence and
   actual AOV/receiver normalization; don't bind noisy preview data.
   More important than adding secondary prop detail.
3. **Coherent river/skyline from the moving ferry.** V98 full tested
   river/Convention state at reveal with exact baseline; actual closer
   ferryEast and relative source silhouettes still needed. T2 source corrects
   inverted tower height for all moods and bounded dusk core material;
   actual dusk/day/night review. Prioritize visible geometry, source glass
   and compatible atmosphere across camera translation. Keep F09 wake and
   physical bank position exact. Source variants reject if the new
   appearance is smoother but overly dark, featureless or unrealistic.
4. **Ferry interior physical lighting and source terminals.** Existing
   FPD2 removes double surface geometry and keeps native gaskets; actual
   closer upper/lower source views, material/ceiling transport, and full
   horizon continuity. Verify movement/rail and source view from gangplank.
5. **Full joined Act 3–4 quality pass.** Only after each component has
   actual visual proof, compose accepted daytime and dusk/night native
   states (unselected candidates off), then render full unmasked start,
   mid, river reveal, ferry, translated positions and four time/weather
   moods. Require continuous first-person routes, no native source drift,
   no broken reflective transfer, no cinema-only screenshot substitutions.
   Verify source-reference image plates and clear qualitative acceptance
   before shifting to full other-act production.

## Actual frame and runtime protocol

- One exact source baseline and same fixed eye-height view/pitch/FOV/mood
  per A/B; before/after/restore, report errors/requests and actual camera.
- Source-native scope diagnostics explicitly labeled and never claimed
  as full scene. Full reviewer frames retain physical route, rail, water,
  skyline and local environment. Inspect all angles; use source-resolved
  morphology and licensed/material proxy provenance with limits.
- Source metric diagnostics (e.g. actual draw counts, glare sample
  intensity, exact ray/UV/geometry pin) corroborate, not replace sight.
  Camera exposure/weather differing from reference is not calibrated
  image error. Keep source raw and actual raster output/metadata.
- Exact source restores expected. Non-day NPM installed-neutral shader
  had one pixel/channel rounding (max1); no physical transport change
  but not bit-identical, and source OFF restores remain exact.
- Current submitted aggregate calls across passes are still above the
  1M triangles/250 draws target in many views. V97 actual reveal has
  55.67% fewer aggregate triangles vs baseline, not a hardware FPS claim.
  Quality before further pruning; visible resource removal not a
  performance success. Once coherent source asset geometry/materials
  accepted, perform hardware tests, source-preserving culling and
  streaming. No claim of browser-optimized final deliverable yet.

Private actual proofs and heavy source/checksum manifests are preserved
in the project's owner Drive. Source/docs only committed to GitHub.

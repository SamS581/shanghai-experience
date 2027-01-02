# V65 near-density candidate (construction-time only)
Separate optional branch after V64 far index-only LOD. In actual V62 NanjingMid west dusk, only about four close source pedestrians appeared while distant ones were tiny and expensive. N13/N14 architect source photographs support active pedestrian movement and an open forecourt rather than decorative crowd filler. No exact real-world visitor count or identities are measured here.

Preserve all twelve native close source identities, original skin geometry/material/animation, four paired walk loops, integrated speed modulation, native foot contacts, original path/guide and mapped collision domain. V65 changes **only** the fixed initial positions (master path phase) of the four companion groups and the location of two stationary pairs: one near the existing frontage edge at arc 58m and the other at arc 6.5m. All animation times remain continuous; this option is only chosen at scene construction, never teleporting existing actors during a walk. No additional models, triangles, draws, downloads, or user collisions introduced.

## Camera/time density design
Deterministic 1,200-proposal phase/anchor search over the same source-shaped walking loops, with author-defined representative guide eye-height stations, two compass street headings, walking times and west-view focus. Count approximate unoccluded source centers within projected camera cone and 2–38m, with simple angular overlap suppression. **Not rendered persons or a survey.** First predeclared candidate passing native center separation selected. 103 development probes weighted mean 3.25→4.36 estimated visible, near west-focus 3.85→7.69; fraction with >=6 estimates 16.9→39.4%. In 97 **independent camera/time probes** not used for optimization, weighted mean 3.27→4.34, west-focus 4→8, fraction >=6 17.3→37.0%, max remains 8. This does not claim eight continuously visible along the entire route; occupancy varies in both directions. Main-camera and mirrored image verification pending.

## Native floor, body and route gates
Actual V60 root native V40 paved floor rehydrated without image-only materials. All 12 exact GLB hashes verified and **1,152 sampled original clip poses** independently recomputed. 20,146 native floor support probes on actual V40 paver (all highest-root matches), 301 sampled Three native ray comparisons, zero discrepancy. 9,472 envelope corner checks incl. floor/domain/map/guide. 316,866 oriented source body-pair checks over 4,801 temporal samples (20 min) yield **zero envelope overlaps**, minimum body-envelope gap .239m, guide margin 1.403m, lamp clearance 2.683m; center mapped footprint margin 2.223m. Original guide path is unchanged, no user collision radius changes.
Independent actual V62 continuation floor proof with the V65 layout: all 5,121 paver hits and 71 direct native rays passed, min near/far separation 37.864m, min same-source near/far separation 38.118m, min far pair 2.300m. No route expansion, source alpha/hair/gait changes, or extra native submissions.

## Integration
`nearDensityV65:true` option in existing `addStreetLifeV61` construction (leave false in original review). Source-owned near and far map-separation audit both consume same plan. This is a separate candidate; V64 far LOD remains an independent option. Compare actual walking views at same phase using fresh page boots, not toggling the phase on an active scene. Existing native paver and root scene remain unchanged. Review source-facing close occupancy, stationary conversational orientation, reflection/contact and per-pass cost before selection.

Reproduce:
```sh
node scripts/v65-density-optimizer.mjs /tmp/v65-occupancy.json
node scripts/v65-near-density-native-proof.mjs /path/to/rehydrated-v60 heritage-v18-compact-merged /tmp/v65-native-near.json
node scripts/v65-far-separation-proof.mjs /path/to/rehydrated-v62 heritage-v18-compact-merged /tmp/v65-native-far.json
```
The exact source binaries and native LOD pack are reused from the prior private manifests; no new heavy assets. This checkpoint includes only source code and native diagnostic reports.

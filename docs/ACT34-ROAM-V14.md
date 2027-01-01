# Act 3–4 combined V14 quality/navigation candidate

V14 combines V12 west heritage material/probe (source 8d6018b6…),
blueglass, optional scoped stale context exclusion, and V13 geographic
connector using exact F03B source (d7b79adf…).
Manifests: Checkpoint-Act34-Roam-V12-Verified.json,
Checkpoint-Act34-Roam-V13-Verified.json and Checkpoint-F03B-connector.json.
Pins in reference/act34-v14-pins.json. F03B two specific southern
heritage facades are substituted only for exact mapped Asia Building
178410323 and Shanghai Club 178410325; exact Gutzlaff proxy removed
as in V13. Existing source geometry, no general masking of city.

Root actual integrated 3,672 native floor rays, all pass; first new
deck S270, maximum 0.015m, F02 seam zero horizontal and 1.896mm native
height. Lateral projection -0.35m obtains exact F02 arc0.284046/lateral
+0.204494, delta 1.70cm; centerline passes; positive +0.35m deliberately
rejects as behind F02 first segment. Reverse terminal→connector crossing
into the connector domain works without force-changing gaze; further
steering is required because the two route tangents differ. Do not equate
same local lateral coordinates with same world position. Main remains
unchanged.

Full actual controller traversal from streetApproach (root current
Nanjing approach pocket) passes after 720 s of logical simulation including
waiting on historical deck, with 913.68m walked and 90-degree independent
gaze. Actual compressed 82s crossing then user-controlled exit entered
east terminal at arc2.014m after 823.1s cumulative logical time. No
blocked moves, no external/failed requests or errors. 69 west-only
local HDR probe materials, one cached dusk probe on this test. Source
massive visual improvements remain needed: reverse landward view at the
southern connector reveals blank flat ground/poor context. That is a
real known failing of appearance, not an omitted screenshot. F03C
southern context work is separate. The F01 vessel remains an older
proxy; F04/F05 contemporary lower-side berth is a separate candidate.

Actual views, including the weak reverse view, preserved in private
Shanghai-Act34-Roam-V14-proof.zip. No final photorealism or device FPS
claim. Run restore V11/V12 and V14 pinned components, bundle:
`npx esbuild act34-roam-v14.js --bundle --format=esm --minify --outfile=dist/act34-roam-v14.js`
then serve locally:
`act34-roam-v14.html?frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02`.
Test `python tools/verify_act34_v14_joined.py --out private-review/v14-joined`.
Packaging private only with `tools/pack_act34_roam_v14.py`.

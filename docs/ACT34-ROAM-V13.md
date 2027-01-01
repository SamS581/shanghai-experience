# V13 native connector candidate, independent from V12 material experiment

The Act 3–4 actual geographic gap is longer than the 240m curated
reveal pocket. Independent F03 c4d05362b7bea0e17295b07460a74e37041bdf14
uses mapped footway 909213000 and 909084827 with explicit authored
10.216m tie and 25.211m terminal forecourt spur. 611.619m total,
no compression/folding of geography. At 1.35m/s this adds about
7.55 minutes; final 15–20 minute tour timing is still a design constraint.
The route and widths/grades are authored from map and photographs,
not a surveyed access/collision certification.

A root read-only native overlap test sampled the exact connector at
0.5m intervals and ±1m lateral. Existing root pavement covers the
first **250.5m** at all three sample offsets, with maximum height
difference 0.015m. The first loss of support at arc 251m occurs at
southing 270.077m (native root ground ends S270). Root route-path
endpoint is exactly the F03 centerline start EN
15.442452000004888,27.405650000061087, native floor Y0. Do not duplicate
this 250m of root pavement. V13 only adds the source-modeled physical
path deck from S270, with 0.6m overlap caps; root existing upper
deck and rail cover the first portion. Root generic context remains
except exact mapped Gutzlaff Signal Tower building 440730276, replaced
by the independent physical source-informed 49.8m model.

Actual integrated native audit **passes 3,672 floor rays**, zero misses,
maximum floor-height offset 0.015m, centerline coordinate seam exact
0m and native F02 west height seam 0.001896m. Independent F03 verifies
7,344 native rays and actual local movement. Root V13 local connector
stage and source-native support checks are implemented; end-to-end
actual integrated movement proof is underway, not yet a full verified
playable release. At F02 centerline transition retain gaze and elapsed
time, reject misaligned lateral offsets rather than jumping. The
independent F03B native-safe projection helper is a next optional
upgrade; V13 initially only supports centerline alignment at the join.
Current route uses F01 historical vessel. F04 contemporary electric
ferry has a lower-side entry that cannot use F02's upper end gates.
Do not claim authentic current boarding until a separate berth
interface is reconstructed and verified.

Restore V11 then `python tools/restore_act34_v13_components.py`, use
private F03 texture pack and exact pinned hashes. Bundle
`npx esbuild act34-roam-v13.js --bundle --format=esm --minify --outfile=dist/act34-roam-v13.js`
and serve with `?connector=f03&terminals=f02`. Native overlap
diagnostic: bundle act34-roam-v13-overlap.js similarly, run
`python tools/audit_act34_connector_overlap.py --out private-review/v13-overlap`.
Full candidate test: `python tools/verify_act34_v13_connector.py --out private-review/v13-connector`.
This optional connector never changes V11/V12 default route.

## Root actual connector traversal verified
The full runtime candidate passed the native audit above and guided
walk from the existing root endpoint into F03, along the entire
611.619m connector, and into the native western terminal. The
logical-time test used actual 0.05s substeps and ray support; no
coordinate fold or teleport beyond the ≤0.055m center seam guard.
Actual renders at 0, 175.5, 310.5, 526.5, and 612.83m total
traversal. Arrival at F02 west arc 1.215m with original 95-degree
independent camera heading, zero blocked moves, and all console,
failed/external requests empty. The connector is now a source-joined
walkable candidate, not an actual surveyed curb grade. Reverse
connector-to-root centerline supported in code; reverse transfer
from F02 is not yet verified and is not claimed complete.
Private actual proof ZIP `Shanghai-Act34-Roam-V13-proof.zip`;
compiled runtime `Shanghai-Act34-Roam-V13.zip`. Reproduce
`python tools/pack_act34_roam_v13.py Shanghai-Act34-Roam-V13.zip`
after restoring pinned files and building. The new scenery remains
CG; keep V12's light/material candidate separately available.

Independent exact extracted ZIP replay matched all five actual native
framebuffers and complete traversal report byte-for-byte; the 3,672
support checks, 612.83m continuous movement and arrival at west arc
1.215m repeated with no errors. See
`Checkpoint-Act34-Roam-V13-Verified.json`, which records the existing
source proof report hash rather than duplicating that same artifact.

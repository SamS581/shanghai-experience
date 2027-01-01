# V15 contemporary commuter ferry in the connected root scene

Exact, independently verified source F04 and F05 branch implementation
4d26044a337dc9d53359a925605b12dc6dc4e60e, recovery
a10b8b1b7cde39d5d6abe2ad0772d5fecc75a880; pins
reference/act34-v15-pins.json. Prior historical F01 and upper end-gate
F02 remain available on prior flags. Modern F05 wrapper removes its own
old route group and old pier envelope, retaining exact F02 halls without
duplicating them. Native modern side route and 27×10.6m vessel grounded
in source data; inferred berth geometry, tide/grade, route, cabin/steps
and movement timing are explicitly authored. 2026 official reported
operating service until 18:30; the brief's later 19:15 timing is
narrative, not a real schedule. F05 source verified 3 tidal scenarios
(total 6,390 native floor rays, ≤4.761mm maximum, 903 body-center/side
headroom probes and hull-map exclusion); root uses nominal tide only,
does not claim surveyed grade or accessibility.

The root joined V15 actual source test at nominal deckY -0.13 proved
3672 F03B native floor rays, zero misses, 0 horizontal and 1.896mm
centerline seam to modern hall; safe -0.35m lateral projection
native 1.70cm height delta, +0.35 rejected. Modern native route sample
audit passed previous 1455 partial samples, with maximum 3.489mm,
no city occlusion. Audit loop now uses actual F05 lengths (73.619m
west, 62.395m east) and exact endpoints instead of legacy length;
full-range native audit is being independently replayed from the
exact extracted candidate.

Actual source traversal: start at verified root end, guide across
611.619m connector and 73.619m western terminal into real interpreted
lower side door at local x4.835m. Preserve genuine geographic endpoints
and user's gaze. The departure interlock rejects boarding-zone request.
Actual walking from x4.835 to 2.6m, then x−0.8m and z+11.719m
climbs the real rendered sixteen-step staircase to the upper deck,
free look. Authored 82-second crossing with real wake/3D parallax;
at other side, actual descent, walk to midship and opposite lower side
opening, exit then guide 18.14m into eastern terminal. Total walked
736.45m from root endpoint including stair/exit, 662.26s logical test
time including waiting, no blocked movements, browser, failed/external
requests. Actual 640×410 native screenshots of lower boarding, upper
deck, crossing, remote exit. The boat, dock, and scenery are recognizable
but still computer generated, especially cabin material/shadow and
surrounding low scenery. Native/collision gates are not adequate proof
of visual realism.

Tested opt-in URL:
`act34-roam-v15.html?connector=f03b&terminals=f02&frontage=v9&blueglass=1&stalecontext=1&vessel=f04`.
Optional V10 west lighting and sky/water V4 material studies may be
selected separately; full combinations not yet checked. Keep V14
and V13 candidates intact. Restore V11/V12/V14/F05 source/distributed
assets and sky derivatives verified via private manifest and
`tools/restore_act34_v15_components.py`, build with
`npx esbuild act34-roam-v15.js --bundle --format=esm --minify --outfile=dist/act34-roam-v15.js`
then local HTTP serve. Actual test
`python tools/verify_act34_v15_modern.py --out private-review/v15-modern`.
Private ZIP via `tools/pack_act34_roam_v15.py`, exact references
Checkpoint-F05-contemporary-side-berth.json and Checkpoint-SkyWaterV4.json.

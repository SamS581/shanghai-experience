# Act 3–4 combined V8 geometry candidate

Exact source-supported heritage branch e9db1c239d23b17550b3dfd4c883dd40124b3994
provided new building-scale geometry for central Bund No.15–1, 16, 17,
18. The primary architect's post-renovation evidence shows No.15–1
Bund International Building as a stone grid with deep bronze glazed
entrance, not the generic full curtain wall. The other three now have
distinct source-conditioned stone rhythms, rusticated base, modeled
columns and roof pavilions. See the upstream exact branch docs and
private V7 manifest. No reference photo bytes from the architect are
embedded; the three material swatches have CC0 provenance.

The integrated V8 candidate imports the exact V7 geometry and source
coordinate file from pinned commit/tree, adds only the three licensed
material textures to a separate private folder, and keeps V6 prior
geometry available via ?frontage=v6. The optional broad facade wash
is intentionally NOT applied, because the evidence indicates it still
flattens the facade. This candidate keeps the fixed V7 pointer-lock
correction; CFIC trial remains opt-in via ?cfic=1. Main unchanged.

Visual gates: upstream V7 final 22 tests and exact joined terrain audit
passed, with three actual baseline/candidate matched eye views. Clear
architectural identity gain; generic adjacent towers, barren plaza,
lack of convincing depth and surface detail remain. The root integrated
candidate is separately undergoing matched renders and input audit rather
than inheriting a full visual or collision claim.

## Restore
First restore V7 combined dependencies (docs/ACT34-UNIFIED-V7.md). Fetch
exact heritage commit and check its tree, then
python tools/restore_act34_heritage_v7.py --materials /path/to/act3-heritage-v7-materials.zip.
Run npx esbuild act34-roam-v8.js --bundle --format=esm --minify --outfile=dist/act34-roam-v8.js.
Use tools/audit_act34_roam_v8.py and tools/audit_act34_input.py --html act34-roam-v8.html;
package via tools/pack_act34_roam_v8.py. Keep all private inputs and
compiled package off Git. Not a complete or photorealistic experience.

Root final matched visual gates: all three real WebGL pairs passed with
zero browser errors, failed or external requests. Fraction of full-frame
pixels with any RGB-channel difference >8: heritage 7.77%, central west
19.17%, translated central west 17.52%. Visual inspection shows a more
distinct roofline, facade arrangement, arch and stone-grid identity,
but materials remain dark and simplified and there is no real street
activity. Geometry selected within the experimental V8 diagnostic only.
Private image sheet Shanghai-Act34-Roam-V8-Views.jpg. Exact extracted
runtime native audit and initial gaze passed, but first real keyboard
smoke observed no displacement within the short software test interval.
A longer event-driven displacement check is underway: do not claim
final extracted input pass until its report exists.

Final exact extracted V8 input audit PASS: the second test waits for
observed displacement rather than a fixed 900 ms software-WebGL frame
timer. Actual WASD displacement 0.956205 m, yaw 90° and pitch 4°
unchanged on entry and after walking. Native support/shore seam audit
passed; pointer lock released; zero browser errors, failed or external
requests. This is a local executable prototype check, not hardware
performance or a complete real route. Private proof archive includes
six paired original frames and both actual browser reports.

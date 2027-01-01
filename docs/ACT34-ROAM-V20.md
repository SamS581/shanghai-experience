# V20 optional exact static-context frustum partition and V7 media material

V20 is an independent performance review on the V19 candidate, not an
attempt to improve appearance by lowering detail. The broad static west
context building batches and southern mapped building/tree batches are
partitioned into 96 m spatial cells for **conservative per-camera** Three.js
frustum culling. Every triangle has exactly one assigned cell by world
centroid; actual triangle corners, winding, vertex attribute values, material
objects and mesh transforms are preserved. Bounding spheres enclose the true
triangle extents, even where a triangle crosses a cell border. Existing
reflector/probe/shadow cameras independently cull the chunks; no global
camera visibility flag can wrongly hide a reflection. No decimation,
texture resolution reduction or hidden altered geometry.

Only eligible static, single-material, opaque/non-transmissive meshes are
partitioned; animated/skinned/instanced, grouped, blended, terrain seam,
collision and native route meshes are not targeted. Baseline originals stay
available detached for exact reversible A/B; production should release the
unused variant only after acceptance. CPU unit tests cover indexed/nonindexed
attribute and winding preservation, ray intersection and reversal, and
exclusion of blended/grouped geometry. Actual root comparison is necessary
before selection: native connector/terminal/context/people/passenger audit
must match, and actual identical-camera framebuffer comparison must preserve
appearance. Measure submitted triangle/call totals (includes reflection
passes); no performance claim from GPU memory or FPS unless hardware-tested.

`chunks=review` prepares exact partitions but starts with baseline; `chunks=1`
activates them; absence skips construction. V20 also pins the independently
validated V7 dark-media material change in `darkmedia=v7` (with `mall=v5`;
otherwise no change). V7 same-fitting-source daylight error improved 39.7%
versus V6 with identical coordinate triangle multiset; dusk/night not yet
verified, and V20's chunk test isolates it by leaving darkmedia disabled.
The V19 complete set is still an unselected native-boot candidate; V18 has
scoped actual west/reverse dusk proof, V15 remains verified full connected
walk. None is claimed photorealistic.

Restore V19 assets and sources, fetch exact V7 source commit in
`reference/act34-v20-pins.json`, run `python tools/restore_act34_v20_components.py`.
Build `npx esbuild act34-roam-v20.js --bundle --format=esm --minify --outfile=dist/act34-roam-v20.js`.
Run `python tools/verify_act34_v20_chunks.py --out private-review/v20-chunks`.

## Actual 96 m grid review: do not select

All native baseline/chunk audits exactly equal, 31 source static meshes,
633,454 triangles, 1,900,362 triangle corners, 15,202,896 exact attribute
values preserved; 694 true-bounds chunks. Actual matched 640×410 walking
views: west pixel-identical and reverse differed in only three pixels
(RGB MAE 0.000126 on 0–255, max difference 19), no browser errors/network.
West: 4,749,103 → 4,745,921 submitted triangles, 765 → 824 calls.
Reverse: 3,644,733 → 3,062,703 (16.0% fewer triangles), but 430 → 1,027
calls. The extra call overhead is too high; software timings are order and
shader-cache dependent, so no speed claim. Keep originals as default.
Separate candidate `chunkplan=longitudinal` limits partition to large southern
building/street batches, 192 m longitudinal bands only. It must pass an
independent actual A/B and be visually unchanged before possible use.

192 m longitudinal candidate actual browser native audits matched exactly:
9 large source meshes, 517,898 triangle count preserved, 38 chunks,
1,553,694 exact corners and 12,429,552 exact vertex attribute values.
During the first explicit render the browser target crashed; no valid frame
exists for this plan. A concurrent high-detail vegetation rendering was in
progress, but the cause is not established by this error. Keep it unselected
until an isolated actual A/B is completed. This is not a speed improvement
claim and not evidence of appearance loss.

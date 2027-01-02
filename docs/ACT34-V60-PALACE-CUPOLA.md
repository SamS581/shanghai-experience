# Optional source-informed northeast Palace cupola reconstruction
Integrate isolated exact source geometry candidate adbc1df021fc218ad26f9bb28eb6001014e37b17
on V59 without altering the existing V58 cream/red/trim source geometry
or bake UV2 and brick UV3. Native original fallback 8 material batches
1,752 source triangles suppressed through exact native positions, normal,
UV and selected triangle hashes; no crossing geometry. The modeled
replacement has 8,008 native triangles in 9 material draws, actual eight
arched lantern apertures, projecting molded trim, recessed glazing
and a green copper cap/needle. Preserve mapped center (-82.6,-118.5)
and source radius 2.65m; manual source N13 same-view width ratios
~.527 cap/crown and .885 body/crown are visual proportion evidence,
not surveyed dimensions. Candidate .530/.889 vs old .839/.777.
Sixteen native rays hit actual apertures and solid above; exact
fallback geometry pointer restoration and all non-target identities pass.

The root optional `cupola=review` binds after physical facade/brick
pins and before static range-cull install. Range cull fails closed when
the source geometry pointer changes, preserving direct and reflected
draws. Mode is updated for the native scene. Baseline is preserved
and optional candidate is not selected. No new reference pixels.
See PALACE-CUPOLA-V1.md and agent's private source proof.

```sh
node --test tools/palace-cupola-native.test.mjs
node_modules/.bin/esbuild act34-roam-v60-palace-cupola.js --bundle --minify --format=esm --outfile=staged-dist/act34-roam-v60-palace-cupola.js
python tools/verify_act34_v60_palace_cupola.py --out private-review/v60-cupola --station nanjingMid --scope west-local --restore --size 640 410
```
The view targets actual mapped center and approximate lantern
height32.4m at native eye1.65m. Compare only the cupola change
while both variants have V58 brick and physical gain24 active.
Require actual images before visual selection.

## Actual scoped Mid source camera
Three actual 640×410 native dusk views at eye1.65m, source-derived
heading105.05823° and pitch40.04399° pass. All native upstream
support checks, exact source geometry and fallback restoration
passed; zero errors, failed or external requests. Baseline
1,703,536 triangles/229 draws, active 2,127,376/243, restored
exactly baseline. The 423,840 extra submitted triangles are not
all new geometry: conservative source range-cull fails closed
on original geometry pointer replacements, leaving some large
old source batches uncropped. New cupola itself is 8,008 tris.
Difference MAE .1788/255, 868 pixels >8 concentrated in a
46×32 pixel region. Actual view shows the new warm lantern behind
the parapet, with much of the dome hidden by viewing angle; the
result is technically valid but not sufficiently visible to
evaluate source roof shape or select as final. Test farther east
(crossing/reveal) and consider exact alternate-geometry range
records if selecting after actual visuals.

## Actual scoped crossing-view comparison
A second native eye-height view from crossing (heading245.2692°,
pitch42.3767°) passes all three matched actual WebGL frames,
no errors/failed/external requests, exact restoration. Baseline
1,368,219 tris/201 draws, active1,790,011/215, restored baseline.
MAE .3375/255, 1,559 changed pixels (>8 max channel). The illuminated
recessed lantern apertures are visible more clearly from this angle,
but cap/finial are still occluded by the upward sightline. The
warm candidate is a more plausible visible lantern than the dark
generic fallback, but the exterior dome silhouette is not verified
from either of these native ground stations. Keep optional and
test a farther mapped sightline before promotion. Source geometric
candidate itself remains exact and independently recoverable.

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

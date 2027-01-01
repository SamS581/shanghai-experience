# V18 independently rendered paving option

V18 adds the exact source-supported V12 Bund wet stone material from commit
33994273c51b2e842dfa2582eaaea91ba2c456c3, conditioned by 61 measured band lines
from the actual independent source atlas and the verified CC0 granite PBR maps.
Three translated matched actual V15 views verified independently with the
local irradiance probe enabled. The physical band pattern alternates narrow
and wide dark stone and preserves geometry; source line positions/slope and
native surface mapping are retained. The candidate is substantially sharper
at foot level but not photorealistic. The shader wraps the existing V10/V11
lighting material hooks rather than replacing geometry, reflection targets,
or collision support. It is enabled only with `wetstone=1`. V17 options and
V16 waterfront remain distinct exact candidates. Final root integrated
render/native verification is pending.

Restore V17 exact assets and source, then the private V12 overlay (three WebP
textures plus public CC0 source provenance manifest) and pinned Git source
objects. Run `python tools/restore_act34_v18_components.py`, then build
`npx esbuild act34-roam-v18.js --bundle --format=esm --minify --outfile=dist/act34-roam-v18.js`.

## Root actual scoped verification

With all V17 options and `wetstone=1`, diagnostic `bootonly=1&probe=0`, the
actual renderer completed two 640×410 walking-height views: matched
centralWest dusk, and west-terminal reverse after 2.2 s continuous manual
movement from the terminal into the connector, real camera height 1.65 m,
2.60 m walked and zero blocked moves. There were zero browser errors and
failed/external requests. All 3,672 connector + 1,641 terminal native samples
passed; 648 pedestrian floor samples, 120 native F03C low-body rays, 22 actual
rigged people and true V4/F06 metrics loaded. All 41 original F04 geometry
arrays/transforms preserved, 177,084 added-detail samples, 102,384 standing
height and zero unblocked. Wet-stone audit confirms 61 source traces, exact
geometry, and one existing mirrored view. No new reflector or image-plane
reflection. V18 west vs V16 (same 640×410 camera, same no-probe) difference
shows characters present and revised stone. The formerly empty south
approach has mapped urban context, but still clearly simple approximations.
At these viewpoints renderer totals 4.45M triangles / 621 calls and 3.45M /
332 calls; these totals include reflection passes and are not FPS or GPU
memory results. Software drawing is expensive. This is a scoped visual
review, not default local-probe/full night/crossing replay or a selected
photorealistic release. Preserve V15 verified continuous experience.
Exact private proof in `Checkpoint-Act34-V18-partial-integrated-actual.json`.

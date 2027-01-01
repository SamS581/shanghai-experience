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

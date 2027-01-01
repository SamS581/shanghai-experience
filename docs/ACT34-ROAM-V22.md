# V22 optional verified River Wing and moving cargo vessels; narrow sky IBL

Root V22 incorporates independently verified optional candidates without
promoting them to main/default or replacing V15 verified complete navigation.
V7 source day/dusk/night scoped correction is available via `darkmedia=v7`.
V8.1 River Wing (`riverwing=v81`, requires `mall=v5&adjacent=v6`) adds the
actual source-supported Shangri-La hotel fitted footprint and roof, recessed
window rhythm, corrected masonry and coherent glazing. Actual same conditional
source day image error reduced by 31.38% vs V7; two V8.1 actual day/night views
passed and shape qualitatively closer. Dusk V8.1 not independently verified;
heights are conditional source fits, not a survey. Same exact native scope
and private sign asset remain pinned. Use source module `coherent:true`.

F08 (`rivertraffic=f08`, modern F04 only) adds two representative 47m/64m
source-informed dry-bulk ships with 13,936 physical cargo triangles, moving
reflections and persistent wake. Native 5 tests / 14,778 hull probes passed;
actual five eye-height city-off real-mirror-water views verify moving boats.
No claim of actual AIS journey or final photorealistic foam. In root they are
only visible on the modern ferry/deck/terminal scope; time is bounded to
actual normalized crossing progress ×82 seconds (compressed journey) and
known clearance window. No loop/teleport, no unbounded ambient seconds,
observer position drives visual lamp sectors. Full root actual integrated
verification remains required.

V21 .72 IBL was rejected visually (washed-out glass). V22 optional narrow
`eastibl=review&eastiblprofile=narrow` or `eastibl=v2&eastiblprofile=narrow`
uses .16 intensity and four exact named native glass groups, excludes gold
Aurora, roof and residential glazing. Same sky-only relative HDR derivative;
actual matched dusk A/B underway. No global scene environment, no geometry
change; daylight/night restore original. Keep rejected broader profile off.

Restore V21 runtime assets and source, then exact V8.1 source + private sign
and F08 source in `reference/act34-v22-pins.json`,
`python tools/restore_act34_v22_components.py`. Build V22 explicitly:
`npx esbuild act34-roam-v22.js --bundle --format=esm --minify --outfile=dist/act34-roam-v22.js`.
No additional proprietary or raw photo textures are included.

Narrow IBL actual four-frame east-only A/B passed no errors/network, same
geometry/draw counts. The conservative four-material .16 scope changes
3,593/5,254 pixels >8 RGB in the two dusk views, frame MAE .125/.183 (0–255),
max delta 23. Unlike high .72 scope, no broad washed-out gold/residential
faces. The actual change is too subtle to count as a convincing realism leap;
keep this opt-in only, do not promote as a quality breakthrough. Native day
and night restore verified in unit test; no overall city photoreal claim.

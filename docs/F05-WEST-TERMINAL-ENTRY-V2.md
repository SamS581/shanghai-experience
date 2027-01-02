# F05 west terminal entry V2 — combined physical source-backed candidate

Native V1 source/commit and all prior V3 canopy code are retained, unchanged.
V2 is a separate optional controller and separate scoped actual review.
Primary references and their provenance: `docs/F05-WEST-TERMINAL-ENTRY-V1.md`.
No external photo texture, raw photo, icon or logo used.

## Kiosk correction, primary evidence
The 2026-10-30 operator-backed Foreign Affairs Office photo 2 shows the
physical TICKETS+ unit as a rounded, cream-colored wall alcove bordered
by burgundy trim with cream pill header, blue scalloped fascia and two
different dark visitor devices in the recess. The close photo 3 shows
one large upright information display and the right angled touch display
with a smaller separate payment keypad below it. The October 2026
installation and multilingual ferry ticket function are separately
corroborated by the Shanghai Normal University developer, 2026-10-16.
The old model's freestanding broad bright red box with one huge screen
is not source-supported. The new physical geometry includes backed
layered rounded panels, cream inner surface, dark burgundy edges,
scalloped fascia, warm header with authored bilingual labels, separate
upright information device, tilted payment device, physical keypad and
pedestal, smaller side posters. Screen content is author-created,
nonfunctional visitor information, not an actual checkout interface or
scannable code; no photo pixels copied. Approximate dimensions 1.98 x
2.18m; exact kiosk location not independently localized, retain old x
bay and move the board from queue into the native facade; native volume
backer spans the underlying window/panel plane. This is a source-backed
form reconstruction, not an exact survey of its absolute placement.
Measured against existing native footprint in the local scene, the
kiosk is at X 4.402–6.398, local Y -0.008–2.188, Z -0.134–0.576m,
leaving at least 0.250m clearance to the closest original queue endpoint
foot (not a user walking passage; user route remains unchanged).

## Source finish
2026 transport and operator photos show polished dark grey stone around
windows and entrance pilasters rather than the older light repetitive
generic concrete pattern. Eleven exact original panel surfaces (132
triangles) are transferred intact into a distinct dark graphite
physically shaded material, preserving positions, normals and UVs.
Shared image sources from the original F03 CC0 granite proxy are
SHA/byte-size/dimensions pinned; dark tint and adjusted roughness/
normal scale are an explicit material analogy, not a calibrated exact
stone scan. Geometry continues to use the true native wall envelopes,
not rebuilt primitives. Original other panel materials stay unchanged.
The kiosk opaque material families are grouped using vertex colors,
retaining different physical finish classes (paint, powdercoat/plastic,
metal rim, fabric) without one draw per color.

## Native validation and scoped review
Ten native merged material geometries verified by exact SHA-256, 22,260
target triangles removed by a reconstructed face multiset with ordered
six-decimal vertex keys; every other attribute copied byte-for-byte.
Both old kiosk plane positions/dimensions are pinned and hidden only
in the optional state. The independently created 32,290 replacement
triangles include the preserved 132 cladding triangles; net add 10,030
(also two original plane draws removed), 17 added material/plane calls.
30 source-floor contacts, 1,749 unchanged native floor ray results
(12 pre-existing misses at absent vessel connection) and all 255 open
lane clearance rays pass. Original canopy V3 is installed *before*
activation; on enable canopy first then entry; disable entry before
canopy. Native LED/metal source material group anchors survive by
remapping retained triangle intervals: original active canopy subset
count unchanged, all remaining vertices assigned to correct existing
groups. Restoration returns all native geometry pointers, groups,
textures/materials, and both kiosk plane visibility values.

```sh
node terminal-entry-native-v2.test.mjs
node_modules/.bin/esbuild terminal-entry-scoped-v2.js --bundle --format=esm --minify --outfile=staged-dist/terminal-entry-scoped-v2.js
CHROME=/tmp/chromium python verify-terminal-entry-scoped-v2.py --out private-review/entry-v2 --pose translatedRight --mode dusk --all
```

Actual scoped source build 885,932 B SHA-256
`fdf66a215a5b1c284599530edb22520e5a202ee20905bfdc47c5a02f4c4d1f74`;
no browser run at this checkpoint. The harness compares four exact eye-
height states: baseline, canopy-only V3, combined V2, restored baseline,
with independent translated wide, close gate and two kiosk views.
Scope excludes entire city/skyline/ferry/water/mirror/postprocessing;
actual visual candidate only, no whole-root performance or realism
claim, no default selected.

# Optional source-informed Bund rail and lamps V28

The old candidate had upright cylindrical balusters, eight silver infills,
a generic cone-capped yellow cylinder light and regularly spaced small
stone pier boxes. Actual waterfront photographs instead show dark
slanted rectangular braces, six thinner horizontal bars, square-tapered
dark pole, widening frosted glass held by thin dark ribs and a shallow
rounded black cap; pale stone rectangular piers with a flat slab and
small panel joints. Source: Balon Greyjoy, 20191112 Bund walkway-2.jpg,
Wikimedia Commons CC0 1.0, original SHA
c20e63b0e746bb2f97b80fad434b79f5a85e06d2d2cd4fe874ffb1ee668f937c.
The close fixture morphology is consistent with the previously modified
2026 source panoramas. No direct photo texture used. Existing CC0
granite material is retained, with a more neutral stone factor.

Reprojected 10 prior owner-source CP168 panoramas to calibrated east
pinhole (1200x820, f=700). Two heads B and C triangulated from two local
fit views each, pass three separately reserved views with projected
center errors .26, 3.54 and .96px. D is explicitly partially clipped
fit with one full fit and one reserved (3.25px); A is single-view inferred
along the observed trend. Apparent clear fixture size approximately
.40–.42m wide x .55m high. S locations -12.458, -1.708, 8.471, 19.416 are
only central longitudinal source inputs. Absolute source elevation and
lateral easting intentionally not transferred to the authored map deck:
actual lower/upper promenade datum differs. Elsewhere prior approximate
pier locations remain; no measured shoreline or lamp schedule claim.
Source attribution: andreymaznyak / Mapillary CC BY-SA 4.0, 20 Nov 2026,
previous modified image derivatives from exact prior CP168
7779f081e4645951c10266661a2bc94a26ea6607. All used images were prior
training, newly split locally; original prior global holdouts remain
excluded. Private evidence archived, no raw image in repository/runtime.

Optional rail=v28 changes fixture morphology along the existing root
rail, keeps exact shore coordinates, top rail 1.28m, pier depth .61m,
one rail group, same collision/path. Central stations replace three
approximate lamps with four source-informed ones, preserving between-
pier continuity. Longitudinal stone pier length 1.28m is approximate,
not a surveyed width. True widening faceted/lathed diffuser, shallow
dome cap, dark frame/pole, diagonal braces, slab seams and restrained
central area point lights. Source-informed fixture sizes, not a claim
of measured photometry. Existing V27 Customs, No.12, ferry, 80m Nanjing
approach and wet paving remain.

Reproduce node --test bund-rail-v28.test.mjs; numeric calibration from
tools/fit_bund_rail_v28.py and prior private pose split, reference
reference/bund-rail-v28-fit.json. Restore V27 assets and esbuild
act34-roam-v28.js (ESM/minify). Pack
tools/pack_act34_roam_v28.py. Native geometry compile and unit test
pass; root actual scoped rail comparison pending.

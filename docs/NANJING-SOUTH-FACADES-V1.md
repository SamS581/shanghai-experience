# NSF1: actual No.61 financial building and Jialing research

The root westward eye-height view identifies the near south-side generic
massing OSM 1196704494 as dominant. Exact source footprint is frozen in
`reference/bund-frame.json`; source references and photo checksum in
`reference/nanjing-south-facades-v1.json`. This is independent candidate
geometry; not selected in production or tested in a browser.

## No.61 Xinhuangpu financial building — source-conditioned candidate
The developer's exact-address 2020 project hero shows brown/rose polished
ashlar granite, reflective cyan square casements in offset pairs, upper
tall arched window slots, a monumental double glazed middle axis topped by
a shallow curved canopy, and tall dark lower bank glazing with bronze/gold
trim. This is not a gray prism with repetitive window shader. The
developer's generic 2026 image gallery does not depict this exact exterior
and is not relied on. Independent commercial listings report 15 floors and
3.6m story height; this is broker data, not a survey. The photographed street
face reads ~8–9 visible levels, so 38.5m **interpreted** street height is
implemented, with an explicitly provisional 59.2m native maximum retained
as clipped rear mass, behind an unsurveyed 18m setback. Neither is measured.
Both interpreted street height and rear setback are bounded configurable
parameters to compare against full-context photos. The exact horizontal
footprint is untouched. Rear/side walls are unverified neutral masonry;
no imaginary window pattern or invented tenant/retail lettering.

The near visible north edge receives 9 source-described macro-bays:
narrow inner single and paired square aperture bays, 4 rows beneath
tall arched upper slots, separately recessed glazing with real jambs and
steel sash, continuous pale stone pilasters, lower full-height panels,
bounded bronze moulding and a central glazed facade. Arch crowns use real
discretized masonry openings and curved metal tracery. The test only
validates native ray depth, not photorealistic glass response. Existing
caller-owned native PBR maps can be supplied for visible stone. Default
polished material is approximate.

## Jialing (OSM 1196704492) — research, not yet promoted
Shanghai heritage register and 2020/2024 restoration say the 1937 building
has 8/10/13-floor north-low, south-high stepped mass instead of native 16
levels. Restored north facade photo actually viewed: warm yellow-sand
cement scored ashlar, narrow outer channels, a central vertical fin group,
geometric frieze, gray granite plinth and stepped monumental entry. Street
width, tier boundaries, floor pitch and roof heights need calibration.
Do not promote a generic tower treatment. Jialing stays unchanged in NSF1
until its separate source-conditioned model is tested.

## API and verification
`NANJING_SOUTH_FACADE_IDS=['1196704494']`; call
`addWestContext(scene,{terrainPlan,excludeIds:NANJING_SOUTH_FACADE_IDS})`
then `addNanjingSouthFacades(scene,{terrainPlan,mineralMaps})`.
The supplied optional map trio is caller-owned `{map,normalMap,roughnessMap}`;
no mutation/disposal. Group can be toggled in a reversible scoped variant;
mode day/dusk/night. No raw photos or tenant brands embedded.

`node --test nanjing-south-facades-v1.test.mjs`: 3 native tests pass;
92 native Three aperture-center rays hit recessed glass; native rear maximum,
exact north edge and footprint, setback bounds and texture ownership pass.
No actual WebGL/full-city visual selection or speed claim.

## Actual full-root native integration V63

Native at NanjingMid, heading 240°, pitch 4°, eye 1.65m, 480×308 dusk
with the selected V59 material layers identical in both variants.
Actor and V62 inland/west context candidates disabled. Source-specific
No61 replacement only; in each variant the exact original OSM batch
and new facade have mutually exclusive visibility. OFF 3,107,500
triangles/463 calls; ON 3,177,264/497. Mean RGB difference 2.086/255,
6,451 pixels changed by >8 (approx. 4.36% of full viewport). Native
and actual pair qualified, no browser/asset/network errors. Visual
review: the conspicuous upper gray prism is replaced by a lower
street-scale silhouette with more coherent physical window rhythm
and visible dressed retail base. The actual source color remains
muted in the shaded web scene; glass/lighting/near neighbor are still
too stylized. This is a more promising, bounded local fix than the
distant blanket context addition; do not select before an additional
translated high-resolution native view and exact restoration proof.
Private native comparison and hashes archived.

## Translated actual NanjingStart review

Native full-root V63 at NanjingStart, heading 248°, pitch 7°, 640×410,
dusk eye 1.65m. OFF 1,934,267 /317, ON 2,003,951 /350, byte-identical
restored OFF, no browser/failed/external requests. MAE 7.460/255,
69,754 pixels change >8. The near source-conditioned stepped façade replaces
the uniform gray prism and reveals real window recesses, but the translated
close view exposes an unacceptable remaining issue: flat beige featureless
lower glazing and insufficient storefront material/architectural detail.
The viewport also looks west beyond the existing walkable 80m branch
with continuation candidate disabled, exposing untextured background ground.
Do not declare facade photorealistic. The next optional higher-priority
revision uses the source developer's lower segmented window grid, real
physical shallow interior and independently verified bank signage, with
unobserved interiors explicitly authored rather than claimed as exact.

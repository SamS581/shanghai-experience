# PHB1 — source-resolved physical upper Palace cross-section bay (review only)

## Source findings

Raw Snøhetta N11 near-frontal source shows the lower three storeys have
large uninterrupted pale ceramic panels between individual broad red
window returns, rather than the native full-height red standalone boundary
piers. The source red returns are smoothly swept rusticated masonry courses
with recessed transverse grooves; narrow curved sill returns/treads, broad
pale tile fascia, and deep multiple stepped molding undersides are clearly
visible. N14 oblique long view corroborates this lower typology and the
broader warm frieze/uplight wash. Upper architectural order is different
and is not removed. N11 resolves the first two straight-bay windows, not
selected bay8 itself; N14 corroborates repeating western typology but the
target region has perspective compression and street-lamp occlusion.
Exact ornament and depth are not resolved: do not claim a new survey.

Source SHA, photo URLs, hand observations and explicit uncertainty in
`reference/palace-hero-bay-v1.json`. N11 approximate apparent centers
872/1107 px; against exact V76 4.9597m adjacent bay pitch this suggests
~1.39m visible glass width (66px) and ~2.91m total wrapped surround
(138px). Source approximately 194px story pitch against V76 4.25m
means broad pale frieze 35px ~.77m and lower molding 43px ~.94m.
These are uncalibrated near-plane ratios with perspective, manual
point and structural-to-decoration datum uncertainty. Conservative
candidate widths 1.43m clear opening, 2.85m wrap, 2.83m sill; pale
frieze .58m and deep stepped molding .83m, relief depth authored
within exact original maximum .595m, not a measured extrusion.
No source photo pixels, arbitrary image decal, invented pediment or
new lower shop interior.

## Exact native geometry ownership

Source V89 a2e835baffa5b17f4d5d20556eae417d431e5f0c and PCF1
acfddb6c4b8536bd61b49801c8906a11c6a153e7. Selected visible
bay8 V76 center x44.1063m, native aperture width 1.75m; adjacent
bay boundaries x41.0950–46.6747m. Native aperture coordinates:
[6.889570,9.473124], [11.152673,13.766009],
[15.407314,17.987009] m. Existing lower entrance/retail and roof
unchanged. Retain the source wall and actual glazing/mullions and
inner backing. New stepped brown reveal/frame remains ahead of
actual glazing, clear center preserved; no new false interior.

The existing native append-hook provenance hashes exact component
positions/normals back to the merged native geometry buffers,
before any selection. Pin 104 whole source red/trim component
spans (3,996 triangles) covering old bay8 window surrounds,
raised tube joints, lower phantom boundary piers and their
unsupported brackets at the two interior bands. Clip six source
long-strip components only at exact bay boundaries for interior
cornices 10.35/14.60m. The 72 source old triangles become 168
outside-clipped retained triangles, with interpolated original UVs.
77,192 untouched original triangles retained bitwise, excluding
those clipped pieces; all original UV2 hashes and source mesh/
attribute identities stay unchanged. Hide originals only while
the exact filtered replacement meshes are active. Other source
materials and source objects remain unmodified. Two boundary
pier removals extend only .265m outside the pilot box by
construction. Existing base band and upper order brackets retained.

New model 36 six-course curved solid rusticated returns with
.014m actual recessed joints and cap returns, three broader
multi-plane sill and header profiles, three stepped inner
aperture frame profiles; two broad pale ceramic friezes and
crisp multi-plane molded red lower courses/lips. Native source
phase/period retained: same clay maps and source material UV,
same PCF1 ceramic map and plane metric UV3 .87×1.44m. New clay
linear tint from PCF1, source glass unchanged. Source V85
irradiance is reused **only on untouched/source-clipped original
faces** with original UV2 interpolation, never applied to new
geometry. New materials plain physically authored PBR, no old
V85 lightmap or procedural wash. This is a geometry lookdev
candidate, not a photometrically equivalent dusk A/B until
fresh bake/physical fixture pass. Local transition ends taper at
pilot perimeter only; these are not actual architectural endpoints
and must disappear in full-width scale-up.

## Native results

Final native 4/4: exact source component/UV2 pins, unchanged
original identities, finite meshes and native metric UV3,
bounded local relief max .590m, min inset -.390m, height
6.46957–18.16701m; true clearance of original aperture
center. Ray shows source prior plain plane at pale fascia
coordinate → .360m current relief, old erroneous standalone
pier .275m → original wall plane. Outside affected bay + .65m
two sides and five heights native ray depths match <.15mm
(allow Float32 world-coordinate clipping precision, not a
claim of surveyed accuracy). Exact off/restore and dispose.

Actual native CPU *geometry first-hit role/normal diagrams*:
source full local native export, selected geometric subset with
8,692 source triangles / 10,176 candidate triangles. Actual
V89 Mid195 pose and exact physical floor-supported translated
native path75 camera (both 1.65m eye above source floor) and
orthographic complete three-storey bay. No lights or material
textures rendered in these diagrams.
- Mid195 crop [373,0,502,162]; 20,898 common first-hit pixels,
  8,619 depth changes >1cm, 7,351 role changes.
- Translated path75 camera
  [133.0560863548451,1.5380000039935111,-325.081169674852],
  crop [326,0,464,157]; 21,666 common hits, 9,675 depth
  changes >1cm, 8,443 role changes.
- Zero candidate-only/source-only holes for both views.
  Ray depth changes are along view ray, not actual extrusion depth.
- Orthographic 663,310 common hits, 314,813 depth changes
  >1cm, role changes 272,854. Inspect separate role/normal diagrams,
  not photometric proof. They show strong improvement in form
  toward actual source: unbroken pale wall, curved return relief,
  broad architectural fascia/molding rather than thin boxes.
  Local prototype taper is conspicuous at boundaries, intentionally
  not production. Full-width native scaling necessary if physical
  render establishes convincing form.

Final PHB1 source native physical export patch: 117 meshes,
848,867 triangles in prior source local Cycles scene (5,384 new
hero triangles, +1,484 total net). New hero has no UV2. Existing
PCF1 exact materials, local source context, camera and physical
area rig retained. No actual browser or Blender render executed
in this task. No production selection.

## Reproduction / next visual gate

```bash
node tools/audit_palace_hero_components_v1.mjs /tmp/PHB1-components.json
PCF1_ASSETS=/private/PCF1-assets PHB1_EXPORT=/tmp/PHB-geometry node --test tools/palace-hero-bay-v1-native.test.mjs
python tools/audit_palace_hero_bay_projection_v1.py --source /private/PCF-Cycles-native-export --hero /tmp/PHB-geometry --out /tmp/PHB-projection
python tools/prepare_palace_hero_cycles_export_v1.py --source /private/PCF-Cycles-native-export --hero /tmp/PHB-geometry --out /tmp/PHB-Cycles-export
# First exact same source physical fixture hypothesis, no added energy:
blender -b --factory-startup --threads 2 --python tools/build_palace_cycles_lookdev_v1.py -- /tmp/PHB-Cycles-export --output /tmp/PHB-Cycles-build
# Actual 1.65m Mid195 render / translated view only when coordinator grants CPU slot.
# A separate local fixture position/aim hypothesis, not a survey:
blender -b /tmp/PHB-Cycles-build/Palace-Cycles-Lookdev-V1.blend --threads 1 --python tools/apply_phb1_fixture_v1.py -- --export /tmp/PHB-Cycles-export --out /tmp/PHB-fixture-review
```

Source photo N14 shows extensive luminous pale strip and warmer
vertical molded surfaces; original Cycles EXR showed cream
direct diffuse dominates (coordinator independent decomposition),
therefore fit physical mounting and contact shadows rather than
paint an emissive band. Optional local fixture hypothesis splits
only the exact original area lights' horizontal supports
intersecting bay8 and two affected bands; retained portions
have original aim and power per length. New local supports
aim at broad source-observed facing/return region with at least
.06m relief clearance; original total relative radiant power
conserved, no added energy. Script unexecuted until compute
slot. Compare unchanged rig first, then this explicit candidate;
fresh linear irradiance bake for new geometry after proven form
and illumination; no moving-camera glossy reflections as diffuse.

Optional actual WebGL geometry review on exact PCF1 source derivative:
```bash
python tools/palace-hero-bay-v1-adapter.py --root .
node_modules/.bin/esbuild act34-roam-v89-palace-hero-bay.js --bundle --format=esm --minify --outfile=staged-dist/act34-roam-v89-palace-hero-bay.js
```
Query `palaceHeroBay=review` with exact PCF1 review; standard
prior source V85 gain18 and active PCF1. Prepare once explicitly
`await act34Review.preparePHB1()`, then `setPHB1(true)`,
`phb1Audit()`, and exact restore `setPHB1(false)` before any
PCF1 changes. New materials intentionally unbaked so daytime
geometry or physically traced prototype first, not an unfair
dusk comparison. Do not select defaults.

## Packed physical benchmark build (build-only)

Exact patched source scene constructed in Blender 4.3.2 in 8.85s.
The actual source build audit and original PCF1 physical rig audit
match all 306 area fixture records exactly (position, aim, width,
relative energy and spread). Actual reopened scene verifies those
area lights' positions, mesh widths, relative energy and aiming
directions; 316 lights total including 10 native street sources.
The PHB1 scene has 117 meshes, 848,867 triangles and 3 new physical
meshes totaling 5,384 triangles; all three have no UV2/lightmap.
Independent reopen verifies 45 packed source images, zero unpacked,
same exact Mid195 camera, and prior actual physical benchmark
settings (640×410, 32spp, two CPU threads, no integrated denoise,
6 max bounces, source relative sky 2.222 and AgX EV+2.4 display
hypothesis, original physical fixture scale13.32). No rendering
performed. These are scene/build checks, not photorealism.

Standalone packed artifact `Palace-PHB1-Cycles-Mid195.blend`,
41,508,886 B, SHA256
1a944bcc36856556827c0f17d3a4b95cda803fac0d27874c997b916929035ee5.
Private source and packed scene kept separately for deterministic
recovery. Recreate exact ready settings after source build:
```bash
blender -b /tmp/PHB-Cycles-build/Palace-Cycles-Lookdev-V1.blend --threads 1 --python tools/prepare_phb1_packed_scene_v1.py -- --baseline-report /private/PCF-Cycles-build/cycles-build-report.json --hero-report /tmp/PHB-Cycles-build/cycles-build-report.json --out /tmp/PHB-Cycles-build
# Actual render only with explicit CPU review slot. The packed file
# defaults to multilayer EXR, no previous V85 or integrated denoise.
```

## Actual geometry and original-rig / local fixture physical review

Coordinator independently verified actual WebGL daylight source
Mid195 OFF/ON/OFF (640×410 native hero-local; 1,259,365 triangles/
139 draws →1,260,849/142, exact restoration, no old bake; geometry
A/B MAE1.259 with 7,515 pixels >8). Correct sculpted cornice,
curved surrounds, missing false lower piers visible; local prototype
seam obvious. This is actual native geometry improvement, not
photorealistic release.

Exact original physical fixture PHB1 full render completed
138.750s, 640×410, 32spp raw, CPU2, initial source fixture rig
unchanged (316 lights) and source actual previous benchmark exposure
and sky normalization exactly retained. Raw multi-layer scene-linear
EXR SHA b36cf57fc33329ac22bd5838d5233eff4cbb812287cf6dea874691ceecdb1eb7,
24,453,108 B; displayed raw AgX EV+2.4 PNG SHA
423d9a917514dad450025451b2e3619628ed928fcce6d3eefb925348fd24a9b1,
same raw scene EV0 PNG retained. No internal denoising (installed
Blender lacks OIDN). Direct/indirect diffuse, glossy, color,
normal, depth and AO pass retained. No composited AO or old V85
irradiance on new geometry. Source original physical frame and
candidate same exact eye-height camera, fixture/world, material
source phase; compare only changed axial geometry and material
allocation. Independent OIDN can inspect noise-free-ish lighting
as a diagnostic, not new detail or source evidence.

The original-rig physical raw crop shows materially better layered
shadow shape and broad pale frieze instead of three thin orange
boxes, but the new bright frieze is nearly whitish under AgX;
the adjacent older strip differs in profile and brightness.
One-bay transitional ends remain conspicuous. The deeper new
frame is dark and source window reflections/interior still not
lifelike. Do not select defaults.

The optional local equal-power fixture split physically built
and completed paired actual 320×205, 24spp, two CPU thread
raw smokes. Original fixture smoke 33.89s; changed fixture smoke 36.89s; changed fixture
smoke source split 18 original segments →318 area fixtures
from original 306, 328 total including fixed street lamps.
Area-fixture relative radiant power 1390.34163535→1390.34163490
(absolute difference 4.5e−7 relative W). Source segment geometry
outside bay remains retained; actual world, exposure, camera,
mesh, materials, resolution, sample count and total power same.
The local revised aim makes the pale fascia hotter even with
conserved total power. **Reject local fixture candidate**; this
is a useful failed physical transport trial, not an improvement.
Future source-constrained aim should direct the primary lobe
past the protruding pale frieze toward the shaded upper wall/
returns (higher vertical aim, narrower lobe if source evidence
supports it) and conserve energy; maintain some broad warm
wash on pale fascia like N14. No arbitrary global gain or
absolute photometry claim. Revalidate physical look before
whole-width propagation or baking.

Linear pass diagnostic from same exact CPU geometry Mid195
crop and supplemental distinct new-clay role mask (native
first-hit supports approximate pixel roles, excludes off-scope
geometry, not source-photo registration). Exact EXR pass
recombination residual ≤2.8e−7 scene-linear Y. In 834 new-ceramic
full-resolution role pixels source→PHB1 original fixture:
mean linear Y .0540→.1106, median .0151→.1001, aggregate R/G
3.213→1.718 (true pale material changes chroma, not measured
radiometry). Changed-depth 8,619 common role pixels mean Y
.0402→.0605; stable-source first hits 11,813 pixels mean
.0407→.0375, medians .0077→.0088 (raw Monte Carlo variance
and local changed occlusion, no exact pixel quality claim).
New frame region 719 full native-role pixels mean .0207→.0044
because real deeper frame shadows/opacity; this cautions against
equating geometric form with realistic glass/interior.

For paired 24spp smoke the conservative low-res mask requires
3/4 same high-res role coverage. Pale ceramic 193 pixels:
original→local fixture mean linear Y .1072→.3086 (~2.88×),
median .0872→.1580, direct diffuse energy fraction 83.0→89.1%.
Clay 1,178 pixels mean .0555→.0579, barely affected. Stable
source first-hit 2,795 pixels means .0358→.0346, medians
.0079→.0078. So proposed local fixture redistributes direct
light disproportionately into already hot frieze, not the
needed wall/return shadow detail. Reject, retain unchanged
source rig for further reference work.

Reproduce actual original and optional review fixture:
```bash
blender -b Palace-PHB1-Cycles-Mid195.blend --threads 2 --python tools/render_phb1_packed_scene_v1.py -- --mode full --variant original --out /tmp/PHB-actual
blender -b Palace-PHB1-Cycles-Mid195.blend --threads 2 --python tools/render_phb1_packed_scene_v1.py -- --mode smoke --variant original --out /tmp/PHB-smoke-original
blender -b Palace-PHB1-Cycles-local-fixture-review.blend --threads 2 --python tools/render_phb1_packed_scene_v1.py -- --mode smoke --variant local-fixture --fixture-audit /tmp/PHB-fixture-review/fixture-audit.json --out /tmp/PHB-smoke-local
python tools/audit_palace_hero_bay_projection_v1.py --source /private/PCF-Cycles-native-export --hero /tmp/PHB-geometry --out /tmp/PHB-transport-mask --mid-only --distinct-new-clay
# OpenEXR 3.4.4 helper reads actual scene-linear multi-layer files.
python tools/audit_phb1_transport_v1.py --mask /tmp/PHB-transport-mask/mid195-native-role-depth.npz --source /private/PCF-actual/mid195.exr --phb /tmp/PHB-actual/mid195.exr --smoke-source /tmp/PHB-smoke-original/mid195.exr --smoke-fixture /tmp/PHB-smoke-local/mid195.exr --out /tmp/PHB-actual/transport-diagnostic.json
```

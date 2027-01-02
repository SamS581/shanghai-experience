# C1 physical Convention Centre review — source-supported geometry and glazing

Optional derivative of V89, independent geometry/glazing/stone toggles; **native
CPU qualification only**; actual WebGL/Cycles and visual acceptance pending.

## Evidence

- Shanghai Municipal Commerce Commission's venue record
  https://expo.sww.sh.gov.cn/browser/detail.jspx?code=402881e144722a710144762b4a07000c
  identifies milk-white wall, transparent globe glazing assembled into a
  world-map figure, granite, microlite, aluminum and glass curtain walls.
  Original coating/material supplier project reference
  https://www.zhongnan.com.cn/landscape3/ corroborates the construction
  record and projecting heavy stone capitals. The two official diameters are
  reported as 50m even though rounded mapped rings differ; do not pretend
  the two source radii or visible heights are a surveyed architectural section.
  Existing source sphere positions, radii, cutoffs and full mesh attributes
  remain unchanged.
- Near-head-on geotagged 17 Apr 2026 16:04 CC0 whole reference by DvTor8303
  https://commons.wikimedia.org/wiki/File:Shanghai_International_Convention_Center_20260417.jpg,
  SHA256 39ce1a871c9a0b192249ca8858ac917322e61641937d30e44f43b6ebf4694282,
  original4380×2001. Shows ~10 regular arch bays, upper curved head zone
  approximately 40% of exposed glazing vs longer two lower window rows,
  engaged projecting rectilinear stone piers and detailed capitals, neutral
  cream-gray masonry, strong silver globe meridian/parallel glazing lattice,
  colored glass map panels. Photo remains research-only.
- Separate dated geotagged CC0 night photo Hermann Luyken,
  https://commons.wikimedia.org/wiki/File:2014.11.15.191344_Shanghai_International_Conference_Center_ship_night_Shanghai.jpg,
  SHA256 adc7bbb1f6ab81ba760e4099075e0524a40c2066dce44a616bb81ee3837eadd0,
  original2736×1824. Actual dark globe with horizontal white internal strips,
  warm interior near lower glazing and vertical neutral-white hall uplights +
  capitals, rather than uniform pink emission. Different season/date and
  exposure; neither photometry nor exact current LED schedule measured.
- Existing privately restored CC0 V3 globe atlas (SHA256
  61b45f1b6680b65d104941201859c5479ec3b8e3100038e2a41c461f16d15322)
  remains same native texture and source camera bases. Existing masked day
  quadrants alpha>230 contain 67,130 and 143,006 source pixels, median RGB
  [69,83,96]/[62,72,80] (sRGB coded). The night chart alpha>230 median
  [130,156,128]. Prior code linearly emits photographed day/night color
  during early dusk, carrying baked interior and exposure into the surface.
  New shader uses day chart only for alpha-supported normalized tint cues;
  no raw added reference textures, no chart mapping of unknown unseen
  territory, no copied night lighting. Color cue not a measured pigment map.

## Physical candidate

C1 regenerates exact original builder with a secondary hall branch; initially
off all geometry attributes/indices bit-identical to source. Only dedicated
Convention hall spans replaced in 6 material-batch geometries; unrelated
native base/globe/MAP component geometry stays exact. Upper arched glass spans
18.25–28.4 m instead of 13.7–28.4; lower extends 3.725–16.825 m instead of
3.725–12.175; visible window width and count unchanged and source upper head
remains circular. Shallow source-supported pilaster and layered stone
capital geometries replace rotational cylinders/generic box caps, +800 triangles
in total, same draw slots. Mapped points, plinth, top facade silhouette,
source sphere centers/radii/positions unchanged. Depth/height ratios inferred
from oblique photo, not elevation survey. Exact carved floral details not
resolved and not fabricated.

Physical-glass candidate keeps actual native shell and source panel rhythm.
Fixed object-space chart supplies only color ratios through alpha support,
neutral blue-grey glass elsewhere, smooth Fresnel reflection from sky/river
hemispheres, true ray intersection at deeper inferred cylindrical core inside
the spherical envelope and source-inspired horizontal interior strips. Analytic
pixel-footprint grid avoids hash panel noise and excessive flat green luminance;
not a solved reflection/lighting/material calibration. White neutral uplight
model for cream stone has vertical decay and localized capital accent, no
global pink/flood or lighting-state override. Day/dusk/night change separately
with existing scene mode; no global exposure, no additional render passes.
No people/vehicles. Actual selected image comparison is still required.

## Native proof and usage

4/4 fresh native tests: original off all group meshes/material cache keys,
geometry attributes/index SHA match exact initial source. Six geometry rows
reversible identity; +800 triangles on stone pilaster row, all others same.
Both source globe shells unchanged. Source shader assembly and hook restore
tested, local mood uniform .48 dusk/1 night/0 day. 702 actual native shell ray
hits in shore/translated/ferry central samples reached bounded inferred deeper
envelope; geometry outside covered area not claimed surveyed. Exterior
geometry and positions unchanged. Actual browser shader compilation and
translated visual quality not established by native tests.

Restore exact V89 + prior private atlas, overlay source files. Run
`python compose_convention_c1.py --root .`, then build with esbuild as usual.
Source .js SHA 073241f9568efe4e4e859e4601ec99626289bb1c442290cfb3256a0a4e2689a2;
compiled SHA 306f651a9f9299bc8a59abc832b67a4dbc4563c5ee3c1af648b61d058f736183.
Query `conventionC1=review` with `waterfront=v3`, use
`act34Review.setConventionC1({geometry:true,glazing:true,stone:true})`.
Separate toggles or empty object for restore. Actual source-only paired proof
harness `verify_act34_v89_convention_c1.py --root . --out private-review/c1-dusk --views reveal revealShift --joint-only`
(default named east asset+sky, no river reflection or full scene claim;
use `--full` for full source geometry). No browser executed here.

# NWF1 — optional source-conditioned northern Nanjing No.98/100

This is an isolated source interpretation against base commit
`77fa607724b684a7e0e081c7450fe3dd21064447`, not a promoted full-city
render. The preceding research branch
`dot/nanjing-west-context-research-v1` identifies the inland gap and
pinned OpenStreetMap ways. The reference URLs, raw-photo SHA-256 pins,
interpreted elevation scope and limitations are in
`reference/nanjing-west-facades-v1.json`. All reference pictures remain
reference-only: no photographic pixels, logos, guessed heritage text or
unlicensed photos are embedded in runtime assets.

## Architecture instead of a generic windows shader
* No.100 Huiluo/Whiteaway Laidlaw (OSM 380339984): preserved exact footprint
  and approximate mapped roof height. Current 2023 street and 2026 Shanghai
  municipal photographs show pale stone/render, four upper rows, articulated
  narrow vertical recessed casements, two panes on the broad chamfer, first
  upper-floor safety rails, stepped flaring pier crowns and fan-shaped
  decoration, a continuous dark/blue retail fascia, glazed storefronts.
  These replace the old uniform procedural grid; no claim to exact retail
  tenant or MEP/roof geometry.
* No.98 (OSM 1196676110): official Shanghai tourism hotel photograph reveals
  a warm stone body with giant pilasters through several levels, a strong
  horizontal cornice and a separately recessed two-storey upper mass.
  The adjacent hotel volume rises above Huiluo in the municipal photo.
  Existing OSM footprint preserved; 15m prior fallback height visually
  contradicts the apparent storey count. 33m is an explicitly approximate
  **relative silhouette interpretation**, not a measured value; all height,
  setback and bay proportions need independent calibrated street views.
* Both use independent physical wall strips, 3D shallow jambs and sills,
  separate recessed opaque glass/metal surfaces, a subdued synthetic
  diffuse/normal/roughness grain tile mapped in metric wall coordinates,
  and source-conditioned bounded nighttime fascia and pier luminance.
  The latter is a coarse local light cue, not true measured photometry.
* Party wall is exact shared OSM segment; rear elevations are unverified
  neutral masonry, not imaginary patterned windows. Existing unrelated
  context, terrain, route, collision, skyline and lighting remain untouched.

## Optional integration
```js
import {addNanjingWestFacades,NANJING_WEST_FACADE_IDS} from './nanjing-west-facades-v1.js';
const native=addWestContext(scene,{terrainPlan,excludeIds:NANJING_WEST_FACADE_IDS});
const newFacades=addNanjingWestFacades(scene,{terrainPlan});
newFacades.setMode('dusk');
```
For a true reversible A/B, build both alternatives only on a scoped
comparison, ensuring native generic target buildings are not duplicated.
On original production builds, do not exclude the IDs. The candidate API
adds only these objects and permits group visibility and complete disposal.
Mode follows day/dusk/night; unrelated light/materials are untouched.

## Native CPU verification
`node --test nanjing-west-facades-v1.test.mjs`: 4 tests passed: exact
frozen source footprint/height pins, positive orthonormal wall frames,
ground grade propagation, coincident party wall, distinct elevation row
counts, 192 actual Three center rays hit recessed glazing within 3 cm
of the intended depth (zero misses), additional solid masonry/mesh
attribute checks, reversible visibility and bounded illumination modes.
42,436 triangles and 33 material-grouped draws across both buildings,
224 physical apertures including 32 upper setback apertures.
Actual browser and full street scene visual selection remain outstanding.
The separate optional Blender CPU isolated geometry proof is a material
preview, not a loaded web scene, not measured photorealism.

### Optional existing scan PBR override
Caller can pass an existing licensed physical mineral scan:
`addNanjingWestFacades(scene,{terrainPlan,mineralMaps:{map,normalMap,roughnessMap}})`.
All three must be native Three textures in matching metric scale and suitable
color space; their sampling/UV transform and lifecycle remain caller-owned.
The native facade uses a 1.53m UV repeat at source wall scale, and supplies
only the material color/normal-strength/roughness factors; caller can adapt
texture repeat for the known scan physical tile dimensions. The default is
the original synthetic mineral tile. Upper tier and roof UVs now use the same
metric mapping as the main masonry. Fifth native test passes exact position
and UV array equality between the two map sets, rejection of partial override
before scene mutation, and no caller texture mutation/disposal.

### Isolated geometry proof refinement
The actual two Cycles CPU previews show much clearer coherent city mass and
vertical recess geometry than the generic source form, but also exposed
excessive ordinary Huiluo window width. The 2023 and 2026 source photos
indicate the ordinary casement width is materially narrower than the paired
chamfer opening; revised ordinary channel width is .44 of interpreted bay
(.65 for chamfer pair). This is a relative source fit, not a rectified measured
elevation. The side crown fan is aligned with the vertical pier rather than
centered over ordinary glazing. Retail emissive intensity is reduced to
avoid block-like luminous panes. The full actual web render is still needed.

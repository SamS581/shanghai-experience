# V76: Palace Hotel dimensioned engineering elevation reconstruction

## Why this is a structural change
A [2009 reinforcement project case published in 2018](https://m.shhorse.com/Mobile/MArticles/wwjzjgdxal_1_page2.html)
includes the north/east building elevations and architectural plan.
The source describes the actual main building's structural axes
87.06×21.25m and storey level spacings of 6.10m at ground, four
4.25m levels, then 5.18m. Its annotated elevations give datums
0/6.10/10.35/14.60/18.85/23.10/28.28/32.43m. The district archive
independently [describes a six-storey 30m building](https://web.chinamcloud.com/shhpdst/tzypc/dacl/348944.shtml).
Datums are structural levels, not exact decorative cornice edges or
ultimate ornament elevation. Main source N11/N12/N14 images confirm
the actual near-eastern shop shapes and proportions. No raw image
pixels or scan reproduced in runtime, no survey license inferred.

The previous HN1 native plan used approximate oblique photo
rectification: 10 rectangular retail apertures around a single
central arch placed at x44.78m of the 69.968m mapped north edge,
including incorrectly rectangular western shops. The engineering
north elevation unambiguously shows six rectangular eastern shop
openings, two smaller arches flanking the central main entrance,
and five large westward arches with fanlights. Hand-read source
drawing intervals and normalized tangent endpoints in
`reference/palace-engineering-v76.json` map the central entry to
x36.05m (8.73m eastward), eastern six and western five correct
shapes, and fourteen upper principal bay centers instead of twelve.
Horizontal normalization is approximate; the mapped straight edge
is shorter than structural axes spanning the curved ends and whole
main building; never apply total axis length to the straight edge.

## Native geometry and physical material preservation
Construction-time option `palaceSurvey=v76` selects the source
normalized layout and real recessed arched and rectangular
apertures/fanlights. Use source-supported V41 generic, unbranded
display geometry, compress interior depth behind original glass
but in front of generic core so illumination is actually visible;
east six retain documented letter signs only. West arched door
backing is a generic restrained warmth, not a reconstruction of
shop-specific interiors. Keep the existing mapped building footprint.
Entire Palace building's legacy floor-band y-datums map smoothly to
the new engineering datum heights (0→0, 5.25→6.10, 9.75→10.35,
14.33→14.60, 18.91→18.85, 23.49→23.10, 28.10→28.28, 28.70→28.70).
This keeps the near turret and legacy other faces physically joined;
normals use the inverse vertical Jacobian, metric UVs recomputed
from warped physical coordinates. The source roof/parapet and cupola
above 28.7 remain fixed, because whether the 32.43 label is the
highest ornament is uncertain. Corrected source-light band positions
only in engineering mode. Prior pinned Palace bake/brick override,
PRT1 and PRD1 are deliberately not activated on different geometry;
candidate has independent source-shaped warm transoms/visible
depth. Main remains unchanged, candidate optional.

## CPU qualification, actual visual gate next
Two native tests: 14 supported ground apertures, 14 upper bays,
monotone vertical profile derivative .581–1.233, exact listed
height knots. Source before/after geometry: Palace 210,964→236,158
triangles; all ten unrelated native building material/attribute
hashes and triangle counts identical. Actual 11 ray checks across
six rectangular and five western arch interiors find genuine
recesses; exact existing northeast core pin still applies (50
vertices). These are native geometry proofs, not photorealistic
renders. Next compare actual walking-height translated source views,
day & dusk, and re-bake/validate lighting on the new geometry before
selection. Source visual inspection still required. 

## Actual daylight browser proof
Fresh full native scene with same staged skyline proxy on both pages,
NanjingMid 195° bearing, 12° pitch, 480×308, exactly 1.65m eye. The
new shape shows the central projected canopy moved into the proper
three-arch group, and western arch rhythm replacing rectangular
storefronts. Native 6,986,641 triangles/967 calls vs candidate
7,069,564/967; difference intentional (MAE30.0786/255,85,083 pixels
>8); exact camera pose and zero browser errors/failed/external
requests. The source engineering candidate remains materially
synthetic and requires a separately exact re-pinned cream PBR
material/aligned arch trim, new lighting bake and whole-route
performance work. Do not equate this with photorealism.

# Optional source-coplanar continuation reflection V70

In the actual V67 west-view from NanjingStart, mapped pavers continue beyond
the original 80m route but appear as a flat checkerboard. The existing
V35/V56 planar target only covers original 5,760 native paver triangles.
V61 continuation grade ranges from -1.027771953 to -0.111999995m; the
exact original floor plane is -0.111999996m. This variation must never be
flattened across slopes. The 2020 municipal ECADI/Snøhetta construction
sources document Xinjiang Kameijin warm beige-grey granite and wet stone
intended to pick up storefront lights; existing V56 physically grouped
paving/grooves and reflectance remain unchanged (see NANJING-PAVING-V33
and V56 docs). This proposal extends the same real single planar reflection
only to actually coplanar portions of the existing source-mapped visual
continuation. No source ground, terrain, UV, navigation or collision change.

The pure helper coplanar-paver-extension-v1 extracts only upward triangles
within 0.0005m of the existing floor plane, rejects projected grades and
secondary crossing asphalt (explicitly only continuation native paver mesh).
V70 makes one optional reversible combined geometry with original V35
expanded projected attribute bytes confirmed as exact prefix, same mirror
height (floor + 3mm), existing V56 shader and same 512×384 framebuffer.
Require source paver component identity, actual native material identity,
world transform identity and ancestor visibility. If original route camera
is not eligible, restore upper-deck baseline and preserve prior fade; if
review disabled or source hidden, use exact original projection object.
No new framebuffer or additional scene pass. Native 8 tests pass including
exact source prefix and metric UV, coplanarity/transform refusals,
visibility gates, V56 exact shader callback and geometry restoration.
CPU source preparation and actual review flags are optional only.

Use continuationReflect=review with inland=review, paving=v35,
nanjingreflect=v35, finish56=review and established root source flags.
Call act34Review.setContinuationReflection(on) after successful native
continuationReflectionAudit. Verify actual NanjingStart west view, same mode
and pose, A/B/native restore exact; audit actual eligible area, no slope
projection, unchanged source floor, original domain and one framebuffer.
Do not claim physically measured puddle coverage; original V56 wetness
and materials remain authored estimates, and additional visible reflected
features only reflect the currently imperfect source geometry. Actual visual
and performance selection pending.

## Actual translated west-facing native start review

Native full root NanjingStart, heading 248°, pitch 7°, 640×410,
dusk at 1.65m eye height. V67 source architectural improvements, V66
source-conditioned sky, V64 source far terminus and V68 automatic inland
LOD all applied identically; only same-plane continuation receiver toggles.
Native source bootstrap confirms 115 triangles spanning 2,338.824m²
eligible, 335 triangles/6,142.58m² excluded (non-coplanar paver;
secondary crossings not considered). Maximum accepted height deviation
0.32252mm, tolerance 0.5mm. Exact original 5,760 projection triangles
become 5,875 only while enabled/visible. Full actual ON submits
2,563,917 triangles vs OFF 2,563,802, both exactly 768 calls: +115
receiver triangles and no duplicate pass/target or calls. MAE 1.8163/255
and 21,269 pixels >8, differences confined to visible ground region.
Restore PNG byte-identical to native OFF. Native/actual pair passed,
no browser failed/external requests. Full image review: actual
reflections continue under the restored façade, replacing the
flat checkerboard near the continuation with clearly meaningful wet
street texture/lighting. Source geometry, route and grade untouched.
This is a preferred optional look-development pass at this view, not
overall photorealism; still require translated west view, day/night
and actual hardware.

Second actual full-native view, NanjingMid, heading 260°, pitch 4°,
640×410 dusk at 1.65m eye height. Native OFF 2,830,935 triangles /
840 calls; ON 2,831,050 / 840. MAE 0.080194/255, 1,287 pixels
with a channel difference >8; OFF restoration exactly byte-identical.
No failed/external requests or browser errors. At this translated
position the baseline already covered the strongest near reflections;
the far continuation obtains a subtle change rather than a new visual
leap. This confirms conservative locality; it does not certify day,
night or real-device performance.

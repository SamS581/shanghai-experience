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

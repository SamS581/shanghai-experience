# Optional approach crowd: native geometry LOD feasibility

Preserved exact V18 original source, V36 HR2B and matched WebP actual proof. No added people or altered source geometry in the selected runtime. Candidate LOD controls remain unimplemented; this is a bounded native preparation.

`node scripts/heritage-v18-lod-native.mjs <exact compact merged source dir> <native JSON>`
uses the installed native Three loader and meshoptimizer 1.1. Texture refs are stripped only from ephemeral CPU diagnostic parsing; source assets are untouched. Simplification returns original indices and retains original skin/material/UV data. Locks source head, hair and shoe/foot region and open borders; normal, UV and three independent sampled displacement attributes constrain simplification. Independent samples across every source animation gate direct skinned bounds (mid <=25 mm, far <=50 mm). Four directions at three independently sampled phases for two clips gate opaque solid geometric projection occupancy (80x80, excluding texture alpha semantics); mid requires >=.96, far >=.92. All twelve mid candidates qualified, 96,962 unique source template triangles -> 69,704, min IoU .961756. Seven of twelve aggressive far candidates qualified; five rejected and must use the qualified mid fallback, not lower-quality approximations. This test is source skin/geometry feasibility, not actual material or visual LOD selection.

`node scripts/heritage-v18-lod-budget.mjs <exact root HN1 domain> <merge manifest> <native JSON> <out JSON>`
replays 303,408 source-informed camera/heading/time combinations. Distance-only actor triangles median/p95 177998/177998. Conservative cone median/p95 24952/145716. Cone plus source-qualified 12–30 m mid and >30 m far proposals (fallback mid) median/p95 23184/102764, max134470, near <12 m untouched. These are geometric per-pass counts, not measured frame statistics. Current logical draw estimates cone p95 77, optional bounded contact shadow p95 62, future source-preserving material atlas and far grouped posed mesh p95 20. Do not equate these proposals with implemented GPU draw batching.

Next gates:
1. Original exact V18 KTX2 actual same geometry/material scope vs prior WebP, inspect real compressed format/fallback and actual visual.
2. Same new diagnostic bundle, no change to materials/assignment/contact, conservative cone off/on equal-state image and reflection parity. Fail closed if shadows or orientation unknown.
3. Build index-derived source-qualified LOD geometry only when budget remains warranted, near exact and hysteresis. Verify actual silhouettes, PBR texture/alpha and skinned gait at translated walking views. Further bake grouped far native 3D source poses only after atlas seam, material, animation/contact and view gates. No flat billboard, no clipping real scenery, no extra models.
4. Production remains no crowd unless local candidate meets the independent quality and performance gate.

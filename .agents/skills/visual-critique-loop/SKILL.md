---
name: visual-critique-loop
description: Inspect actual browser eye-height, grazing, contact, multi-mood and translated renders; select changes only when visually stronger.
---
1. Pin branch, exact baseline and private manifest. Run npm test and rebuild the static app. Run smoke, corner, shops, route and ferry proof. Include actual eye height and lower detail camera, four matched lighting moods, lateral/translated eyes and fixed raw camera/crop registration.
2. Collect renderer.info render and memory counts, requests/errors and screenshots. Reject budget regressions above caps. SwiftShader is correctness only. Use `verify.py --extended` for additional cameras and `--golden DIR` to compare matching filenames by mean absolute RGB and explicitly windowed luminance SSIM; image error measures repeatability, not photorealism.
3. Inspect screenshots at full size and contact sheet. Compare held-out, calibrated source photos for grounding/contact, silhouette and bevel, material tiling/texture compression, window depth/reflections, water/puddle breakup, shadow acne, bearing/horizon/occlusion and legible actual CJK names.
4. Classify P0 broken agency or invalid geometry, P1 visibly false landmark/surface/lighting or serious artifacts, P2 subtle polish. Resolve regressions and repeat real renders; document baseline defects honestly. Archive output and manifest privately. Keep candidate optional until reviewable and no regression.

# V7 optional source-directed blue-wing material correction

V6 validated actual physical geometry but its same-conditional-source visible podium/mall region worsened RGB error (0.1553 → 0.1971) because the newly exposed V5 media glass wings were visibly too bright and striped. Actual 2026 day source shows nearly continuous deep-blue glass with subtle dark transoms; broad pale terracotta/limestone strips characterize the **curved main frontage**, not the blue glass wings. This is clear in the actual comparison and separate contemporary night source. The V5 physical curved stone frontage, ten-floor roof profile, sign and neutral night media dashes remain.

The new **explicitly optional** `darkMedia:true` parameter to `addSuperBrandMallV5(scene,native,{darkMedia:true})` (diagnostic query `waterfrontdarkmedia=1`) changes only the blue-wing upper media glass's view-dependent day reflection energy and assigns the existing physical wing floor bands, rims and mullions a dark blue-gray material instead of contrasting pale/gold striping. The night media lighting strength remains as previously verified. No geometry positions, indices, building scope, V6 geometry, MAP V3/V4, other context/route or prior default choices are changed. The new material choice adds one draw call (15,588 mall triangles, 13 calls when enabled; 188 podium triangles/5 calls).

Exact native prior-sequence Node Meshopt boot passes, shared roof removals still mall 22 and podium 4, with untouched attribute arrays. Earlier V5/V6 source and actual renders preserved in their immutable commits and private manifests. Actual new material visual check pending, **not selected**. The intended gate is a real conditional day framebuffer at the same frozen V6 pose, inspecting source color, wing geometry and contrast rather than accepting a numerical gain alone.

```bash
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/compare_pudong_darkmedia_v7.py --out review/pudong-darkmedia-v7 --v6 review/pudong-adjacent-v6 \
  --day-pose review/recovered-poses/geotagged-day-audit.json --night-pose review/recovered-poses/source-pose-study-v3-report.json
```

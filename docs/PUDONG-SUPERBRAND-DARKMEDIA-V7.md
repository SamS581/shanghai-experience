# V7 optional source-directed blue-wing material correction

V6 validated actual physical geometry but its same-conditional-source visible podium/mall region worsened RGB error (0.1553 → 0.1971) because the newly exposed V5 media glass wings were visibly too bright and striped. Actual 2026 day source shows nearly continuous deep-blue glass with subtle dark transoms; broad pale terracotta/limestone strips characterize the **curved main frontage**, not the blue glass wings. This is clear in the actual comparison and separate contemporary night source. The V5 physical curved stone frontage, ten-floor roof profile, sign and neutral night media dashes remain.

The new **explicitly optional** `darkMedia:true` parameter to `addSuperBrandMallV5(scene,native,{darkMedia:true})` (diagnostic query `waterfrontdarkmedia=1`) changes only the blue-wing upper media glass's view-dependent day reflection energy and assigns the existing physical wing floor bands, rims and mullions a dark blue-gray material instead of contrasting pale/gold striping. The night media lighting strength remains as previously verified. No geometry positions, indices, building scope, V6 geometry, MAP V3/V4, other context/route or prior default choices are changed. The new material choice adds one draw call (15,588 mall triangles, 13 calls when enabled; 188 podium triangles/5 calls).

Exact native prior-sequence Node Meshopt boot passes, shared roof removals still mall 22 and podium 4, with untouched attribute arrays. Earlier V5/V6 source and actual renders preserved in their immutable commits and private manifests. Actual new material visual check pending, **not selected**. The intended gate is a real conditional day framebuffer at the same frozen V6 pose, inspecting source color, wing geometry and contrast rather than accepting a numerical gain alone.

```bash
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/compare_pudong_darkmedia_v7.py --out review/pudong-darkmedia-v7 --v6 review/pudong-adjacent-v6 \
  --day-pose review/recovered-poses/geotagged-day-audit.json --night-pose review/recovered-poses/source-pose-study-v3-report.json
```

Exact geometry multiset verification independently compared default and dark-media material versions after decoding the same native GLB. Both contain the same 15,588 Float32-coordinate triangles, sorted normalized triangle SHA-256 `d923b33ad922214e2d3120fb2d0ddf61af127337cad78f06e0215d36e8fdd680`, recorded in `reference/pudong-superbrand-darkmedia-v7-geometry-hash.json`.

Final single actual conditional daylight framebuffer passes (no browser/console errors, failed or external requests). The exposed mall's blue wings are now suitably dark with restrained divisions, a visible improvement over V6's bright stripes. Same 1,918 manually marked source pixels: V5 0.15528, V6 0.19713, V7 0.11885 normalized RGB MAE, **39.7% reduction vs V6 and 23.5% vs V5** (same fitting/reference source, not a heldout test). This is only a scoped DAY appearance candidate; night/dusk have not been reverified, and full scene is still not lifelike. Preserve darkMedia optional pending integrated tests.

Private proof archive Pudong-darkmedia-v7-proofs.zip, 1,388,105 bytes, SHA-256 8ebe983c043fcb8fe5ce0ce803e2141f66876279affbbe46d08347b3fd923598, checksum-verified private Drive.

**2027-01-01 follow-up:** matched actual V6 `darkMedia:false` vs V7 `darkMedia:true` translated 1.65 m west-dusk and south-night WebGL comparisons completed in the V8 study (`reference/pudong-riverwing-v8-browser-verification.json`). Changed >8/255 frame pixels 0.257% and 1.1745%, respectively, with clearer continuous dark blue media glass and no evident loss of the stone curved foreground ribbon. This supports the local correction across tested dusk/night as well as previous conditional day, but it does not constitute a calibrated nighttime source error or broader scene-ready selection. See `docs/PUDONG-RIVER-WING-V8.md` and owner-private `Checkpoint-Pudong-riverwing-v8.json` for paired eye-height proof.

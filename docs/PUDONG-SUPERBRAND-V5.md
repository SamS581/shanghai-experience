# Act 3–4 | Super Brand Mall physical waterfront V5

**Status: source-conditioned optional diagnostic, not yet selected in the integrated tour.** Preserve both validated waterfront V3 and MAP ventilation tower V4. The present opaque generic checkerboard podium is not an adequate representation of a distinctive and large real Lujiazui retail landmark.

## Current architectural evidence

* The [operator's official current About page](https://www.superbrandmall.com/en/about-us) identifies 250,000 m² gross area, 10 above-ground and three basement floors, opened October 2002; the real mall connects to the Lujiazui Pearl Ring east and riverside promenade west. The [operator's address](https://www.superbrandmall.com/en/contact-us) is 168 West Lujiazui Road. This is the named [OSM way 40779113](https://www.openstreetmap.org/way/40779113) in our metric frame. OSM's 12 m fallback is not a survey; the existing native model applied a separate 35 m-height override.
* [Architect JERDE's official project page](https://www.jerde.com/projects/8354/super-brand-mall) describes its Huangpu River-facing entrance and shows curved buff and terracotta stone, continuous horizontal recessed glazed ribbons, large structural columns and a contrasting blue curtain wall. The archival photographs support physical design, but their pixels are not embedded (copyrighted reference-only).
* The exact 2026 source pack (DvTor8303, CC0) is reused: [day from the Bund](https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg), [night 1 from the river south position](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(1).jpg), [night 2 from the river closer position](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg), exact original SHA-256 values in the prior source register. Day shows the rounded buff/brick-red frontage behind the MAP ventilation tower and adjoining darker blue wings. The independently placed night1 image provides the real shape and appearance of horizontal floor glazing, bilingual bright sign and dark media-glass field with short horizontal warm light dashes. Night2 corroborates these elements from a different direction, though its conditional photo pose is not accurate enough for local position validation. No display artwork or advertisements are copied.
* [Current media operator Tianci](https://www.tcxmedia.com/en/zmtzy/id8109) documents two 15.4 × 22.9 m display panels and a 2026 upgrading programme, one panel facing the river and one the road/roundabout. Actual screen placement and timeline on the upper façade are not independently recovered, therefore V5 does **not** invent these large video screens at arbitrary locations. The source-observed small dash pattern is neutral physically shaded architectural media/glass, not a reconstruction of copyrighted advertising.

## Exact native geometry scope

Loaded native asset SHA-256 `71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef`. Node GLTFLoader + actual Meshopt decoder proved the unique mall wall primitive contains 48/48 triangles wholly inside mapped polygon; base −1.367 m, top 33.619 m. The shared `Distant unobserved bays` primitive contains 22 roof triangles wholly within that polygon at that exact roof height, with no partial/ambiguous crossings. The untouched full native original roof had 17,153 triangles; the existing stale and context switches already reduced it to 17,127 leaving the mall target still exactly 22. After mall replacement all 17,105 unrelated triangles retain exact original index order and attribute values. No additional generic adjacent block is hidden. Native checks are atomic before mutation. The exact target is recognized by material, height and mapped footprint, **not** arbitrary per-triangle indices; therefore independently applied F02B/Dongchang shared-roof cleanup remains separate.

The three coherent visible roof groups are fitted in the prior frozen conditional daylight camera using manually marked visible roof ridges along the corresponding mapped boundary. Results:

| Roof group | Physical world height | Median same-source projection residual |
|---|---:|---:|
| North blue wing | 55.046 m | 1.779 px |
| Curved main terracotta volume | 58.797 m | 0.315 px |
| South blue wing | 50.175 m | 0.135 px |

These are **same-source conditional measurements, not independent surveys**. The previously committed day camera was recovered without refitting from frozen renderer quaternion, focal length and six V4 corner projections (maximum projection difference 1.14e-13 px). Unknown camera crop/height and occlusions remain. Back roof faces and individual floor slab spacing are architectural inference. The source north ridge has more uncertainty than the other two. Three roof volumes partition the mapped footprint using an interior star point. The rounded curved frontage deviates no more than 0.127 m from the mapped line.

## Physical authoring

Ten above-ground floor bands are real separated recessed continuous glazing, buff limestone/terracotta joints, bronze metal strips and projecting floor/crown profiles. The distinctive curved facade has seven rounded physical lower columns, consistent with visual architect evidence; exact column spacing is inferred. The straight north & south wings use dark blue reflective curtain glazing and restrained source-informed horizontal media dash distributions at the appropriate upper floors. Analytic reflected sky and coherent interior light groupings respect viewer direction rather than a camera-facing texture. Day/dusk/night use explicit distinct material intensity, not a flat multiplied photograph.

The factual bilingual `正大广场 / SUPER BRAND MALL` sign is generated as a neutral glyph alpha mask (Noto Sans CJK SC Bold, OFL), affixed to the real curved roof band and separate emissive material. No raw image, video or brand advertisement is embedded. The text is a factual landmark depiction; review applicable mark/asset rights before public commercial distribution.

Node boot on exact native and prior stale/context/V3 scopes passes; final geometry 15,588 triangles / 12 draw calls. Unit test checks atomic rejection, exact scope and shared roof retention. At this checkpoint actual browser visual testing is pending, so not selected for root delivery.

## Rehydrate

```bash
python tools/recover_waterfront_conditional_poses.py --out review/recovered-poses
python tools/fit_superbrand_mall_roof.py --day-pose review/recovered-poses/geotagged-day-audit.json --out reference/pudong-superbrand-roof-fit.json
python tools/build_superbrand_sign.py --out private-assets/pudong-superbrand-sign-v5.png
sha256sum private-assets/pudong-superbrand-sign-v5.png
# 7f529ac8c575c9f310e722a157249ccb1a397b135fa19b24813def17f84a5414 (14,190 bytes)
node pudong-superbrand-mall-v5.test.mjs
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
```

With the prior exact V3/V4 charts restored, `stalecontext=1&waterfrontquality=1&waterfrontvent=1&waterfrontmall=1` selects V5 in the existing diagnostic. `addSuperBrandMallV5(scene,native,{signURL})` returns the usual `{group,metrics,setMode(mode)}`.

## Actual browser acceptance and critique

The first diagnostic identified a GLSL ES reserved word in the glass shader; images from that failed shader were rejected; a mechanical rename fixed it. The corrected candidate and V4 matched baseline completed **eight actual WebGL framebuffer captures** (two translated 1.65m user views, two conditional source poses per variant), no browser/console errors, failed or external requests. Native candidate scope passed the existing stale + context + V3/V4 switch sequence; exact 48 mall walls +22 roof triangles removed, all unrelated native geometry retained. The corrected mall has 15,588 triangles/12 calls as above.

The source-conditioned rounded buff/terracotta volume and south dark media-glass ribbon now visibly appear in the translated southern night view, with warm lit horizontal dashes and river reflections. **The west/dusk view and conditional source crops show only narrow upper pieces** because the nearby old 44m anonymous foreground proxies still block most of the real building, despite the new mall's geographically supported height. The full-frame changed-pixel ratio is 2.89% at the southern translated night view but only 0.146% at the west translated dusk view. These are differences, not improvements in accuracy. This is a validated physically grounded foundation and real improvement at the favourable southern view, not a substantial whole-scene photorealism leap by itself. Retain the optional candidate while addressing only verified adjacent obstruction.

The independent current 2026 photos show a much lower white glass-framed podium directly south of the MAP vent tower, and the same conditional day projected 44m OSM proxy 165166871 would occlude the visible mall behind. V6 must fit this particular structure carefully; preserve uncertified 165166858 and all other proxies rather than arbitrarily deleting them.

All actual V5 views, source crop comparison, roof-fit overlay and exact browser report are archived as `Pudong-superbrand-v5-proofs.zip`, 4,599,672 bytes, SHA-256 `81058412ba86658a6e2ee2719d2fbda8908b9157f2d1722d8fb65a53f58a09c1`; private Drive verified. Re-run with:

```bash
python tools/compare_pudong_superbrand_v5.py --out review/pudong-superbrand-v5 \
  --day-pose review/recovered-poses/geotagged-day-audit.json \
  --night-pose review/recovered-poses/source-pose-study-v3-report.json
```

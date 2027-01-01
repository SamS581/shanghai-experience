# Act 3–4 source-grounded MAP sign/ventilation tower V4

## Correct missing architecture, not a reinstated generic block

The previous experimental stale-context correction correctly suppressed the pre-2021 OSM 165166855 proxy (74m fallback derived from 20 levels). The actual 2026 photos show a much lower, distinct white sign enclosure on a stepped, ribbed shaft. [Architect Ateliers Jean Nouvel's project page](https://www.jeannouvel.com/en/projects/shanghai-pudong-art-museum/) explicitly identifies the second screen-sign atop a ventilation tower in the museum domain. [Pudong published renovation reporting](https://m.thepaper.cn/baijiahao_16024545) identifies this as the former Yan'an East Road tunnel ventilation structure re-clad with the same white stone while retaining its function. [MAP owner nighttime visit article](https://www.museumofartpd.org.cn/en/mediadetail?id=90) describes illuminated rooftop signage. No internal tunnel/ventilation mechanism is modeled.

The actual CC0 daylight source is a visually distinct candidate. The preserved map footprint orientation and conditional day camera put the old polygon centre at x946.5; the source sign box spans x910.8–978.5 at 1500px. The six visible upper/lower box corners fit to a projected median 0.88px, maximum 1.12px (same source used for fit, **not an independent accuracy figure**). The fitted box is 27.05 × 30.80 × 15.89m, upper elevation 54.90m and lower 39.01m. The fitted geometry is not a survey; model ground heights, lower shaft, louver housings and projecting horizontal granite ribs are authored from visible day/night proportions. Independent night source2 conditional camera has a median position residual of **109.3 px**: do not claim independent triangulation or warp the map to eliminate that error. Night source is used for appearance and building identification only; the mapped envelope/day fit is retained.

The old 74m native wall and roof remain hidden through the prior stale-context switch. The new tower refuses to load unless the unique 24-triangle stale native wall primitive is still hidden. It does not touch any more native triangles, nor does it touch F02B Dongchang roof remediation. The corrected shape reinstates an authentic missing landmark with physically protruding sign enclosure, soffit lighting, shaft bands, dark ventilation grilles, and real geometry under changed viewing direction. Unidentified adjacent OSM contextual buildings remain unchanged.

## Material authoring

The two visible sign faces carry only a planar-rectified, monochrome **glyph mask** from DvTor8303's CC0 17-Apr-2026 daylight source, not a stretched photographed facade. The underlying white granite is rendered with physical material, approximate metre-space ashlar joints, neutral overcast colour, warm recessed evening/night uplights, and separate dark horizontal ribs. The actual MAP signage is depicted factually as part of the building; no affiliation is implied. Review appropriate mark/asset rights before public commercial distribution.

Source path/hashes are in the existing source register and V3 references. Fitted parameters, source marks, error and uncertainty are recorded in `reference/pudong-vent-tower-v4-fit.json`. Both source fit and glyph-only mask preparation are reproducible:

```bash
python tools/fit_vent_tower_v4.py --day-pose /path/to/geotagged-day-audit.json \
  --night-pose /path/to/source-pose-study-v3-report.json --out reference/pudong-vent-tower-v4-fit.json
python tools/build_vent_sign_mask.py /path/to/dvtor8303-2026-day.jpg private-assets/pudong-vent-sign-mask-v4.png
sha256sum private-assets/pudong-vent-sign-mask-v4.png
# 68840ad1b5ec2be59492849a3162da08991347bff481983bfcb20764a4e7e0ef (44,648 bytes)
```

With the previously verified waterfront V3 chart, `stalecontext=1&waterfrontquality=1&waterfrontvent=1` selects this optional diagnostic, leaving unrelated geometry/code unchanged. The new module returns `{group,metrics,setMode(mode)}`; use the mode callback exactly like the existing river-hero system.


The first actual daylight render was too white despite correct silhouette and was rejected. The revised stone neutral colour and physical rib shadows make the source-sign region much closer: 1,965 manually defined static sign pixels, conditional-source MAE 0.1147 → 0.06816 (40.6% lower than missing V3; same fitted source, never an independent validation). The initial too-white trial was worse (0.26454). In the actual night comparison the tower's distinctive lit geometry, horizontal ribs and graphic sign are recognizable, although the conditional source2 location residual is still large. The night glow is somewhat too uniform; surrounding unidentified grey window blocks remain incomplete. This is a material/volume improvement, **not** release-level photorealism.

Run `node pudong-vent-tower-v4.test.mjs`: absent, visible, and wrong-sized old native proxies all reject before loading any asset. V4 does not modify the V3 globe and MAP geometry/materials.

## Final actual render acceptance

The final tuned candidate (1,984 triangles, 9 draws) passed the two source-camera conditional day/night renders and two new 1.65m translated views (each compared to identical baseline camera, six actual new captures total; zero browser/console errors, failed or external requests). Same V3 prior conditional frames form the day/night baseline. At the translated river views the missing MAP sign tower is now a coherent solid occupying the lower skyline with correct parallax and warm river reflection. The dusk view changes 3.93% of all pixels >8/255 and the translated night 5.84%; those are **image differences, not accuracy percentages**. The night glow and other context remain incomplete.

Proof archive `Pudong-vent-tower-v4-proofs.zip` (4,308,043 bytes, SHA-256 `c828fd4dc9c2231d694bd0993bd3c4dbbcf6ad501dde2b5539a74807b3c24bf1`) verifies privately. Both frame reports and the explicitly same-source sign metric are included in `reference/`. To reproduce:

```bash
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/compare_pudong_vent_tower_v4.py --conditional-only \
  --out review/pudong-vent-v4-conditional --v3 review/pudong-waterfront-v3 \
  --day-pose /path/to/geotagged-day-audit.json --night-pose /path/to/source-pose-study-v3-report.json
python tools/compare_pudong_vent_translated_v4.py --out review/pudong-vent-v4-translated \
  --day-pose /path/to/geotagged-day-audit.json --night-pose /path/to/source-pose-study-v3-report.json
```

This optional candidate can be selected in a subsequent integrated Act 3–4 variant, provided the stale proxy remains suppressed and the glyph mask is restored. The next broad lower-bank task is validating the actual mall/adjacent podium massing rather than recolouring anonymous 44m blocks or assuming their identities.

# Heritage v3: Customs / HSBC / No.14–15 connected physical block

**Optional look-development candidate, not final production art.** The previous v2 Peace/Bank/Palace candidate is retained without changes. This update specifically replaces the generic southern context with recognizable spatially calibrated heritage structures. The actual geographic coordinate system and old OSM outlines have not been compressed to force the complete 240 m desired act. No whole facade image has been used as a surface or a panorama. `block3:true` in the geometry module enables the new variant.

## Source and architectural measurements

Addresses and chronology: [Shanghai government official guide](https://www.meet-in-shanghai.net/en/guide/architect-of-shanghais-iconic-bank-of-china-066965/); [historic Shanghai Customs architecture](https://www.citynewsservice.cn/articles/shanghaidaily/news/iconic-customs-house-opens-to-public-for-urban-art-season-7kr59own); [Built Heritage paper on the former HSBC](https://link.springer.com/article/10.1186/s43238-022-00067-9); [Bund No.13–20 architectural register](https://www.travelchinaguide.com/attraction/shanghai/bund-architecture.htm); [No.14 Bank of Communications / Federation of Trade Unions](https://shanghairoots.com/places/bank-of-communications-building/). Older landmark measurement reports from frozen Bund repo `f8b0a85278ca9989b05ca5fdde367320789114c2` were read-only. Source geometry registration is inherited, not a new independent survey.

- Customs House No.13: OSM mapped east edge length ≈36.3m; prior calibrated body 41.1193m wide (discrepancy retained, not scaled across neighbors). Main body support top around 36.55m, independently prior measured clock-tower podium bottom 36.55 to41.937m, shaft approximate dimensions 8.934×10.273×6.312m, clock housing 7.259×7.395×8.186m, published dial diameter 5.4m. Prior measured flagpole axis EN(-58.859214,114.737131), base68.8021m to79.14826m, published overall79.2m. Older `customs-tower-native-614/scene-report-617-public.json` and `flagpole-scene-report-626-public.json` reports; `customs-podium-635/scene-report-636-public.json` two cap/pier centers and 6.389m pier height. Model uses dimensions at shared scale, real stepped tower volumes, four actual round clock discs and 18:30 hands, generated ornamental dial engraving based on 2025 source (not a photo of a different moment), source-observed small red flag at fixed wind phase, two roof corner pavilions, seven vertical bronze/glass channels and deep rectangular gated portico with four 20-flute physical shafts. Plinth/pavilion hidden materials and geometry are approximate; front face proportions need independent multi-position verification.
- Former HSBC/No.12: mapped main frontage 83.2m; current body height29.3m provisional. Inherited `hsbc-dome-native-622/scene-report-623-public.json`, `hsbc-drum-native-641/scene-report-643-public.json`, `finial-scene-report-637-public.json`: upper cap center EN(-54.843865,184.429844), trimbase38.35m, upper dome45.052786m, canopy ring radius3.252893m at46.719957, octagon center(-55.243535,184.24475), circumradius9.696m, measured wall segment height4.1603m, finial pedestal47.7237–50.5540m and star center55.3059m. The earlier calibrated central recess report `hsbc-native-day-838/recess-839-report.json` supports approximate 20.2m wide zone and recess2.4m. Four giant Corinthian-style physically fluted columns, triple arched doors, three main upper rows, distinctive projecting lintels and rusticated wings, octagonal two-level drum, modeled balustrade, dome lathe profile, canopy and real star plate. Body height, exact portico depth composition, unobserved rear and side façades, decorative carving are still approximate. Prior report values are not new field measurements.
- No.14: real 1940s Art Deco communications building now Federation of Trade Unions. Source-specific beige plaster/stone, eight vertical axes across four main upper rows, large black granite/gold grille entrance, narrow tower slots and stepped central volume. Existing older-source No.14 roof panel span20.203–29.760m (previous Bund late-stage reports); v3 body22m, crown29.76m approximate, actual volume hidden behind mapped geometry not surveyed. Side window typography is an inferred coherent return, not a measured elevation.
- No.15 former Russo-Chinese Bank: visible three central arched bays plus narrow side arched windows and pediments, monumental French classical pilasters/shafts, large projecting upper cornice and parapet. Current h17.8m approximate. No.15A Public Service Center modern stone-frame / dark glass mullions distinct from the period stone neighbours, simplified only; no building-accurate interior claim. OSM footprints respected; source-derived appearance only.

## Newly acquired CC0 photographs

Eight original resolution photographs by Suicasmo, CC0 1.0, downloaded from Wikimedia Commons with bytes and SHA-256 verified; native source images remain in private Drive, not Git.
- [File:Customs House, Shanghai 20250501-1.jpg](https://commons.wikimedia.org/wiki/File:Customs_House,_Shanghai_20250501-1.jpg) — 3456×5184, SHA-256 `44e55f52651bb497f06dd98ea70c065ea065ac340f21e9ff2232dafdecb584d4`.
- [File:Customs House, Shanghai 20250501-2.jpg](https://commons.wikimedia.org/wiki/File:Customs_House,_Shanghai_20250501-2.jpg) — 3456×5184, SHA-256 `e919fa6e8a35532e7f3d048ea21d27c263ada9963c48f4d06f7a5b0667a813a7`.
- [File:HSBC Building, Shanghai 20250501-1.jpg](https://commons.wikimedia.org/wiki/File:HSBC_Building,_Shanghai_20250501-1.jpg) — 5184×3456, SHA-256 `bbb15e71ba67f99daab1aa2827494db9c6af6f9b349a2f4ccea6f6609c9ec684`.
- [File:HSBC Building, Shanghai 20250501-2.jpg](https://commons.wikimedia.org/wiki/File:HSBC_Building,_Shanghai_20250501-2.jpg) — 5184×3456, SHA-256 `43929099bd8db19b26a876b8368e5346bae6dad3a0f1aaff01c5cb3bee612abf`.
- [File:HSBC Building, Shanghai 20250501-3.jpg](https://commons.wikimedia.org/wiki/File:HSBC_Building,_Shanghai_20250501-3.jpg) — 5184×3456, SHA-256 `a72679970cb6e5559b789d4712f4b36c14694d7702bb83a4cb18ce8d1d325ef8`.
- [File:Bank of Communications Building, Shanghai 20250501.jpg](https://commons.wikimedia.org/wiki/File:Bank_of_Communications_Building,_Shanghai_20250501.jpg) — 3456×5184, SHA-256 `b768d0cf0099d3443b8d52b40830f3c983c96be846eea6e4e58a13e0844fe5d9`.
- [File:Former Russo-Chinese Bank Building, Shanghai 20250501.jpg](https://commons.wikimedia.org/wiki/File:Former_Russo-Chinese_Bank_Building,_Shanghai_20250501.jpg) — 5184×3456, SHA-256 `4aaf6b17ea10d749d268dd6e48ca347daf3e3674a3432e4536103949c0f080d9`.
- [File:Bank of China Building & Peach Hotel 20250501.jpg](https://commons.wikimedia.org/wiki/File:Bank_of_China_Building_%26_Peach_Hotel_20250501.jpg) — 3456×5184, SHA-256 `ca1c7f2e32021c87a5d9db45116bde7f91f21c5ca30b8f02efb3fab67ccdfa70`.

CC0 source-derived small charts are **only material patches**. The first large direct stone crops visibly contained corner perspective seams and, on one sample, a light fixture. Those were rejected, not shipped. The selected clean Customs and HSBC ashlar tile uses screened native source stone median colour samples, CC0 Poly Haven interior granite grain, physically staggered mortar courses and registered generated normal + roughness maps (same UV channel). This explicitly preserves source hue without double baked seams. Actual bronze relief and frieze ornament charts are very small localized rectified material crops, never spanning a whole facade. No14 beige paint patch and Russo cream brick field are also separate local surface crops. (CC0 source chart metadata in private reference archive; `scripts/heritage-materials-v3.py` reproduces it.)

## Photo-camera calibration attempt (not a surveyed camera solution)

`reference/heritage-calibration-labels.json` records manually marked estimated mapped ground corners and their vertical edge directions on EXIF-oriented 800×1200 image references. All source Canon EOS M2 photo focal lengths derive from EXIF: 18mm for Bank/Peace/combined and 27mm Palace, focal-plane pixel density ~228 px/mm, giving thumbnail f≈951/1427px. Optimize EN, yaw, pitch, roll, camera elevation constrained1.3–2.0m around1.65, focal multiplier0.92–1.08. Model eave heights **not fit**; top point elevation estimated only after the fit as a diagnostic. At least some ground corners are occluded; footprint position, grade and photographer camera height are uncertain.

| Photo | Ground max residual (800px width) | Vertical line max | Result |
|---|---:|---:|---|
| Peace |21.63px|7.41px|Rejected |
| Bank |3.45px|0.71px|Conditional local fit, two uncertain corners |
| Palace |3.54px|0.70px|Conditional local fit, two uncertain corners |
| Combined Bank+Peace |19.21px|1.84px|Rejected |

Combined Bank+Peace source inference for two Bank shoulder labels ~51.1–51.6m, versus model49m, but overall rejected. Inconsistent individual top-eave inferred heights (Bank39.6/60.0m, Palace20.6/22.4m, Peace22.9–30.3m) expose ambiguous/incomplete corner/vertical correspondence and exact shape/height mismatches in source outlines. **No v2 geometry was changed based on these unreliable pose fits.** Retain diagnostic overlays and actual conditional-photo camera tests only; never describe them as exact independently calibrated pose renderings. Need additional source views with surveyed or consistently matched control points and robust bundle adjustment / city coordinate anchor. Full records: `reference/heritage-camera-calibration.json`, script `scripts/heritage-camera-calibration.py`.

## Rebuild and compare

Private archive `act3-heritage-v3-materials.zip` in Shanghai Experience/02 is cumulative v1–v3 materials; extract into `private/`. Source register + originals + source-derived material proofs and calibration overlays are in `act3-heritage-v3-cc0-reference.zip` under 01. Private manifest under 05 contains byte sizes, SHA-256 and relative locations. No raw image, Drive IDs, credentials or binaries in this commit.

```bash
npm ci
npx esbuild heritage-preview.js --bundle --outfile=dist/heritage.js
python -m http.server 8789
# /heritage-preview.html?site=block&eye=0&variant=3
# v2 same-pose baseline: variant=2; sites=customs,block,hsbc; eye=0 or1
# conditional diagnostic: 800×1200 viewport ?site=peace&variant=3&pose=bank
node --test *.test.mjs
python scripts/heritage-render.py --url http://127.0.0.1:8789 --out private/v3-proofs --block-comparison
# optional source refresh: python scripts/heritage-download-v3.py
# python scripts/heritage-materials-v3.py private/v3-sources private/v3-charts --grain private/texture/granite_tile_04_color.webp
# python scripts/heritage-camera-calibration.py --repo . --source private/v2-sources --out private/v3-calibration
```

Root integration can use `createHeritage(scene,{texturePath,block3:true})`; its road, lamps and reflection are standalone diagnostic and must not duplicate root's mapped shoreline surfaces. V3 road coverage extends old OSM-derived strip rows to south270m; exact surface grade, crossings and bollards are not surveyed.

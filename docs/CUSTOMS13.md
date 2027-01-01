# The Bund at blue hour · Nos. 13 and 14

Optional architectural study on the No.12 checkpoint 4d89bb9. The existing HSBC geometry, stone maps and wash remain in both versions. With customsStudy absent the heritage generator follows the earlier path. No change to navigation or the shipped entry.

## Evidence and fit

* [Shanghai Daily / City News Service](https://www.citynewsservice.cn/articles/shanghaidaily/news/iconic-customs-house-opens-to-public-for-urban-art-season-7kr59own) reports a 79.2 m tower and 5.4 m clock diameter. The retained heritage reconstruction reaches 79.148 m at the mast. The clock centre is 55.9075 m up at local east −58.859214, south 114.737131. The clock case spans 7.259 by 8.186 m, above an 8.934 by 6.312 m shaft. These case dimensions inherit the existing reconstruction, with its uncertainties. See ACT3-HERITAGE-V3.md.
* Suicasmo, 1 May 2025, CC0, [front](https://commons.wikimedia.org/wiki/File:Customs_House,_Shanghai_20250501-1.jpg) and [oblique](https://commons.wikimedia.org/wiki/File:Customs_House,_Shanghai_20250501-2.jpg). Seven grouped vertical channels read approximately at horizontal positions 45,148,215,283,358,437,537 in a roughly 615 px view. Symmetric fit uses fractions .081, .263, .3815, .5 and mirrors. Four columns divide five openings. Bronze spandrels separate four rows. Triplet louvres, corner pavilions, stepped ledges and hip cap follow the oblique. The street edge of OpenStreetMap way 178407318 measures 36.4 m in the shared frame. It wins over the older 41.12 m fit to avoid moving the frontage.
* [No.14, Suicasmo, CC0](https://commons.wikimedia.org/wiki/File:Bank_of_Communications_Building,_Shanghai_20250501.jpg). The union building on way 178405872 has eight opening axes fitted at .073, .19, .27, .443 and mirrors. The stepped crest has paired slots. Seven brass blades and a freshly typeset 上海市总工会 mark the entrance. Body about 22 m and top about 29.76 m are estimates.
* [Maple Doctor, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:The_Bund_at_Night.png) informs warm accents and the light dial. New lighting is a mode-dependent analytic wash with material normals. It cannot reproduce cast shadows or measured lamp power. Clean 2048 stone maps reuse the No.12 treatment of [Poly Haven granite](https://polyhaven.com/a/granite_tile_04), CC0. Grain is a proxy. The 1536 dial is drawn procedurally with separate hands held at 18:30. No source photo is projected onto these buildings.
* Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. In the joined view the mapped corner parts 178407330 and 178407333 overlap the rebuilt facade, covering the outer windows with flat context boxes. The V19 adapter skips only these two additional context meshes for the enabled V10 candidate. Navigation footprints stay unchanged.

The reference views establish visual proportions. No camera resection, full roof survey, concealed elevation measurements or exact stone identification was available. Recess depths, slats, lettering, interiors and lantern details are approximations. Side elevations and surrounding context remain simplified.

## Reproduce and compare

Restore the same private V10 street controls, texture folder, signage and bank12-stone maps used by No.12. With Node 24, Three, esbuild, Python Playwright and CHROME set to a Chromium executable, run

    node --test heritage.test.mjs bank12.test.mjs customs13.test.mjs > private/customs-tests-final.log
    python customs13-proof.py

Serve the review ZIP extracted into an empty directory over localhost. Open customs13.html and use 1–6. Append ?customs13=0 to compare. Frames 0–5 are front, two translations, union frontage, upper tower and gate. The first comparison costs 150 calls / 2,288,926 triangles against 120 / 2,171,374 for the earlier scene. These are scene counts, not frame rates.

For integration start from a separate V19 source restore (093b31c) prepared with bank12-adapter.py **at the original No.12 commit**. The input hash protects that snapshot. From this branch run

    python customs13-adapter.py private/release
    python customs13-native.py private/release
    python customs13-pack.py private/release

The last step needs ImageMagick montage. The V19 overlay ZIP is for a fresh copy of the compiled Act34RoamV19 root. Follow the URL in Bund13-V19-overlay.txt. The three joined browser comparisons use bootonly=1, probe=0 and fixed dusk poses with traffic, at 640×410. The isolated 1280×840 review has different lighting. Compare suffix -0 to -1 within each pair. The foreground portico and the illuminated clock read more clearly, but some glazing still looks uniformly dark and the gold cap is prominent. Retain the previous setting for comparisons.

For later integrations import customs13 and customsLight, pass customsStudy:customs13 alongside bankRelief and bankStonePath on the block3 V10 path, apply the two conditional context exclusions, then bind customsLight(wgroup) and invoke its returned setter with the draw mode alongside bankWash. The adapter is specific to V19. V22, full moving playback and hardware performance remain unverified.

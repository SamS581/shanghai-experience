# F04 — contemporary electric Shanghai Ferry 11 candidate

**Scope:** new Shanghai: Dusk to Neon only, Act 4. F04 is an independent optional source-conditioned physical vessel. It does not replace the earlier F01 historical proxy or imply that the F02 upper end-gate connector can board this vessel.

## Evidence and boundaries

The official [Shanghai SASAC operator announcement](https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20250421/36fe74d810904cfdbb6a7eacd4405954.html) places Ferry 11 and 12 on Dongjin (East Jinling–Dongchang) service beginning trial operations on 15 April 2025. The [China Water Transport News technical report](https://www.zgsyb.com/news.html?aid=688752) provides 27 m length, 10.6 m beam, 2.4 m moulded depth, 1.6 m draught. The [Shanghai Shipping Exchange launch report](https://www.sse.net.cn/cninfo/HotInfo/202407/t20240717_1392275.jsp) confirms steel hull, rounded bilge, aluminum upper structure. Source images in the [Shanghai municipal government launch report](https://www.shanghai.gov.cn/nw4411/20240718/13501d14b6064922bc1f0b88b204f694.html) and [Shanghai Observer 360-degree deck report](https://sghexport.shobserver.com/html/baijiahao/2024/07/20/1381996.html) show the distinctive orange/white two-tier ferry, large rounded dark glass apertures, taller wheelhouse, open bow/aft portions and perimeter promenade. [Shanghai Observer boarding image](https://www.shobserver.cn/sgh/detail?id=1379926) shows lower central **side** boarding, not upper end gates; it and Xinmin reporting support the cabin layout language including contemporary orange seats, actual windows/skylight, exhibit panels and walkway.

Only nominal hull dimensions are published. No survey, vessel plan or exact interior measurements are available. F04 interprets the placement and geometry of stairs, furniture, deck heights, rail/post spacing, hull sections and lower opposing side opening from visual evidence, not actual certified accessibility. Existing berth coordinates preserve world scale for marine passage, but maneuvers and side docking positions await actual alignment. Do not claim exact passenger counts, actual crew areas, boarding compliance, or certified dimensions for interpreted detail.

The project brief's 19:15 lighting beat is authored and not a verified sailing time. The [Huangpu Government summer report](https://m.thepaper.cn/newsDetail_forward_33333157) and [Shanghai Observer published summer schedule](https://www.jfdaily.com/wx/detail.do?id=1129495) place the electric pair on Dongjin weekdays 12:00–18:30, and the latter lists daily route service 07:00–18:30. Keep the 19:15 narrative progression explicitly authored; offer a literal pre-18:30 service interpretation only after current timetable verification. No source photo is embedded in runtime or Git. Research register: `reference/ferry-f04-sources.json`.

## Physical and navigation model

- Local -Z forward, top passenger floor Y=0, lower floor -2.72 m, waterline -3.52 m, upper eye height 1.65 m. Lower freeboard is therefore 0.8 m. Exact internal deck spacing remains inferred.
- Hand-built physical steel/aluminum hull with curved continuous ORANGE rub band, raised separate wheelhouse and trimmed rounded window cutouts, tinted translucent glass and actual hollow glazed skylight. Source-informed orange upholstered benches, original labels/history boards, lighting, stainless posts/lifebuoys, wood-plank upper ring and vinyl flooring, actual treads and visualized Kelvin-like wake. Original textures, not projected images. Avoid raw copyrighted reference images in Git/archive.
- Side-door lower seam exported by `sideBoardingSeam(side)`, central aperture inferred at x=±4.74 and deck edge x=±5.22, z=0, y=-2.72. Caller must align terminal feet with actual lower deck seam. F04 closes gates on crossing, opens only an explicit dock side, does not teleport or treat the former 12.499 m upper end seam as valid.
- `ferry-f04-domain.js` exposes bounded upper/lower/stair domain, substep movement, actual stepped elevations and named dock-side opening. Cabin seat and wheelhouse zones excluded; broad whole-body collision and verified access compliance are still future work. Can walk central lower cabin to interpreted stair and along upper ring; screen heading independent of local motion.
- `ferry-f04-wake.js` is a translucent water-surface visual model driven by crossing progress; not hydrodynamic simulation.

## Reproducing F04

On this branch and after restoring only owner-private previously verified city asset `private-assets/pudong-architectural-heroes-meshopt.glb` (SHA256 `71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef`), use:
```sh
npm ci
node --test ferry-f04.test.mjs
npx esbuild ferry-f04-review.js --bundle --format=esm --minify --outfile=dist/ferry-f04-review.js
python -m http.server 8789
```
Open localhost:8789/ferry-f04-review.html. W/A/S/D, drag to look. Space starts compressed crossing. 1/2/3 are diagnostics only, not in final tour. `?capture=1` exposes a deterministic proof API, `?city=0` excludes context geometry for isolated model review, `?lite=1` disables realistic water reflection/shadows for support probing. `?baseline=1` loads historical F01 for an exterior-only comparison without altering F01 files. The full form uses the actual standalone reviewed skyline native GLB; integration will use root shared stage lighting and city scene.

Python Playwright verification (Chromium at /tmp/chromium or adjust explicitly):
```sh
python ferry-f04-proof.py --out private-review/f04-final --final
```
Do not promote F04 on numeric tests alone; inspect actual translated eye-height renders. The native floor gates demonstrate support not photorealism. Dusk/lighting/source accuracy still visibly short of target, and water/city context inherited here remains a proxy. All heavy builds/private proofs and a checksummed manifest are stored under the requested Drive hierarchy.

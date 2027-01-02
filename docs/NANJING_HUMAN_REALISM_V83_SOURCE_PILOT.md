# V83 native human quality pilot — rights and source qualification

Scope: independent candidate; V82 stays unchanged. Native source Rocketbox people look synthetic in the actual translated street render. This research targets full physical human geometry, real garment topology and source-trained civilian motion, not crowd count or photo identity imitation. No browser/visual approval yet.

## Source decisions

- MakeHuman official core graphical data: CC0, software license distinct. See https://static.makehumancommunity.org/about/license.html and https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md. Core base mesh, morphs, skin, skeleton and clothing may be commercially redistributed. Third-party asset packs are not automatically CC0. Source mesh remains synthetic, not a human scan.
- Ara 3D Gen generator (MIT code) at exact commit `69d3229cba7641ff6217652ea7afafa82d6ed548`, tree `214fc66618f15619030d5e6a0d5e5bc13f5d34bf`: https://github.com/olatunde85/3d-gen ; source archive SHA256 `b0d3b12ae6a50c0393ad7c5d850b386136bcdf00661e5f294951f5ee92038ee8`. Its source asset license separates MakeHuman CC0, CMU mocap and 100STYLE. This pilot uses only four explicitly designated 100STYLE civilian clips (relaxed/brisk walk, stand at ease/tall); original dataset by Ian Mason, Sebastian Starke and Taku Komura, https://zenodo.org/records/8127870, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Attribution and retargeting disclosure must accompany delivery. No CMU, Mixamo or unidentified motions integrated.
- Official MakeHuman sparse source revision `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`; official core CC0 system pack `https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip` SHA256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107` (verified after download).
- Renderpeople commercial render license is not an extractable-source distribution license: https://renderpeople.com/general-terms-and-conditions/ and https://renderpeople.com/faq/. Reject raw GLB deployment and contradictory third-party reposts.
- Public self-scan CC BY from Mike Alger is authorized by its subject, yet a recognizable identity; benchmark only, not anonymous crowd. https://sketchfab.com/3d-models/rigged-t-pose-human-male-w-50-face-blendshapes-cc7e4596bcd145208a6992c757854c07. Other high-resolution scans with unclear subject permissions not selected.
- VitruvianGodot https://github.com/ibrews/VitruvianGodot is an interesting body/source-skin candidate but includes explicitly Mixamo-derived motions; no packaged clips accepted.

## Reproducible candidate

See scripts/v83-makehuman-bootstrap.sh and scripts/v83-makehuman-civilian-export.ts. Two separately parameterized synthetic adult casual pedestrians, using core native clothing, hair, textures and no props, no real visitor identity. Export clips are allowlisted before and after planning, preserving source-native rig and root motion for later physical retarget proof. Native asset build started on cloud CPU; base pack 19,158 vertices / 13,378 body quads / 163 source bones and target pack 1,037 targets / 4,897,462 morph deltas generated. Complete GLB still pending. No scene integration and no photorealism claim.

## Gates for next slot

1. Export two pilots; inspect GLB structure, textures/normal maps, source materials/alpha and animation channels; validate skinned bounds, units, foot contact and source travel. Archive generated models privately with checksum and CC BY attribution.
2. Native model shader parity; physically based color response to bounded local scene irradiance plus native shadow/contact, preserve skin/hair alpha and source geometry, no emissive skin or indiscriminate lighting boost.
3. Actual matched eye-height V82 vs candidate close and 8–25 m views, dusk + alternate mode, animated poses and silhouette/contact. No motion drift, collision path change, or duplicate faces. Reject if artificial appearance remains as bad or worse; a realistic source is not equivalent to a lifelike render.

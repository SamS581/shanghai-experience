# Ferry 11 upper glazed saloon structural review (FRo1)

**Strictly optional native geometry/material candidate; actual visual gate pending.** ST2 established that upper stair landings remain unobserved, but the upper saloon is independently photographed clearly. This change only addresses its above-head architectural glazing and physical beam structure. It does not cut or close a deck aperture, move a stair or invent its landing.

## Reference-to-native diagnosis

[2024 Wenhui upper saloon #05](https://image.whb.cn/image/5821b155b3004966b58f845a9179b31a.jpg) expressly shows the Shanghai Ferry 11 name on its upper saloon presentation display. The nearest and next transverse beam in the near-frontal photo each have a substantial white vertical face (approximately 49 px over 630 px projected span and 23 px over 335 px, on an 840×630 scaled analysis view). Conditional face-height/span ratios are .078/.069. The [first-person No.11 upward photo](https://above.guide/china-f1/things-to-do/water-coast/dongjin-ferry) and [2026 Shobserver onboard route photos](https://www.jfdaily.com/wx/detail.do?id=1129495) corroborate broad white crossbeams that align with contiguous roof glazing bays and a slim dark perimeter seal, rather than a dark opaque roof or narrow unsupported bars. Wenhui's launch photo shows a warm narrow underside strip; the later photos establish skylight transparency, not necessarily every identical lighting fixture or source bay count. See ST2 for exact image hashes, rights limitations, and source audit.

Actual restored F04 source used narrow 0.10m white crossbars (3.72m span, ratio .027), with inboard centers -2.92, -.84, 1.24, 3.32, 5.40m. Its glass pane centers -3.36, -1.28, .80, 2.88, 4.96 do not align with any of those beam seams. The authored rounded roof opening is 3.62×10.78m centered z=1.25m; pane coverage in an exact native CPU ray audit was incomplete near one end. The existing real roof shell, aperture, wheelhouse-outside beam and structural span positions are retained. The candidate corrects the internal mismatch using an illustrative 0.28m beam face (~.075 of authored beam span) and restrained 0.16m beam depth, consistent with the near-frontal source ratio but **not a survey of exact section dimensions**. The first existing beam at z=-5m outside the interpreted opening remains exactly untouched.

## Implementation

`prepareFerryUpperSkylight(ferry,{enabled:false})` requires exact F04/F06 source. It pins the native `white`, `light`, `skyGlass`, `roof` streams and uniquely matches only the five inner original crossbars and their existing thin underside strip. New crossbeams and relocated original-scale underside strip share the existing physical material, positions of beam centers, no added illumination and preserve all outside merged geometry attributes exactly. The dedicated transparent glass mesh retains its original F06 material, elevation and thickness but is rebuilt into six clipped, rounded-perimeter pane domains directly aligned with the five native crossbeam locations. A single merged thin dark gasket follows the exact interpreted opening and beam seams. All geometry is above standing head height (min y=2.456m on upper local datum); no floor, deck aperture, doors, collision shapes, stairs, seating, hull, wheelhouse, route, or exterior roof shell changes. A different exterior glazing appearance is possible and must be reviewed; the shell geometry is unchanged, not a rendered exterior parity claim.

The native candidate adds one thin-gasket draw and 932 triangles (248 candidate glass minus 60 original glass + 744 gasket triangles); crossbeam/strip triangle counts are unchanged. Original glass/white/light geometry objects retained for reversible A/B; actual source materials not altered. Gasket dark green-charcoal physically shaded, no emissive sky art or original photo pixels. Existing white beam color stays F06 verified neutral white. Source supports structural form and separate material classes, not an exact real boat roof survey. Existing number of native beams is preserved rather than guessing an exact vessel bay count from one cropped photo.

```js
// after applyF06Appearance and root name restoration; optional only
const fro1 = prepareFerryUpperSkylight(ferry);
fro1.setEnabled(true); // actual review gate, never default yet
```

## Native proof

V86 recovered exact F04 and F06 source (SHA-256 d293029107d27740a6f0b5e9dc70a53594d7aeb3e96fb248d40d846915ec1955 and 435b57b9c45902c89a083faadd58c8e94cb4f5b22e82dcec675997fb0c882fff). Real Three CPU geometry, stub canvas for original texture-generation interface; **no browser render**:

```sh
FRO1_REPORT=fro1-report.json node --test ferry-upper-skylight-v1.test.mjs
```

- 5/5 native tests passed. Exact source five beam/strip ranges (white starts vertex 47,280, light starts 36; both 180 vertices). All 180,624 existing outside vertices and every original position/normal/UV/color component preserved exactly. Native aperture/roof shell object and all existing materials remain exact identity. Five beam, six glass domains, one added gasket draw; original glass 60 triangles, candidate 248, gasket 744. New localized vertices y=2.456–2.822m.
- 7,276 actual Three Raycaster grid comparisons inside the interpreted rounded opening: original glass hits 6,749, candidate 7,242; all 7,225 expected interior non-seam samples hit. All five seam centers are deliberately pane gaps under actual beams, adjacent side rays hit actual glass and upward ray from the cabin hits its physical beam. All 744 new glass vertices lie within original interpreted rounded opening at original pane elevation. This is coverage/geometry evidence, not photorealism.
- All 7,954 native route/collision samples, both boarding-to-upper paths, original floor and stair geometry objects exactly unchanged. Toggle off and disposal restore original objects; no selected default.

## Visual review gate

Review upper saloon eye height (1.65m), upward gaze across all beams and window/sky edge in day/dusk/night; compare Wenhui source ratios and later sky-visible photographs; include exterior roof view, upper and lower cabin controls, FM1/FR1/FC1 optional coexistence. Confirm no dark seam artifacts, physical white beam depth, unclipped light strips, no unintended camera/head collision and no loss of real sky transparency. Keep native default until actual render passes. The upper stair topology remains unknown; none of this is authorization to fabricate it.

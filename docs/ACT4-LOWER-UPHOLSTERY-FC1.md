# Ferry cabin lower upholstery review (FC1)

**Optional native material candidate, not an actual rendered improvement claim.** Built on ST2's verified independent photo evidence and exact recovery of F04/F06 source. The earlier F06 interpretation uses the same orange material on both decks. Wenhui #06/#07 and Yangpu #859 independently show the lower museum benches' muted pale grey-green marine vinyl; Wenhui #05 shows the upper lounge's unmistakable warm orange upholstery. The source-pinned correction preserves the deck distinction, not a global recolor. See `docs/ACT4-CABIN-EVIDENCE-V2.md` for evidence/limits; source photos or licensed historic exhibit artwork are not embedded.

## Implementation

`prepareFerryLowerUpholstery(base,{enabled:false})` requires actual F04 with F06 applied; exact native streams identified by FNV1a32 plus counts and material identity checks. Three merged original meshes (native cushions, seams and F06 curved cushion fillets) are classified by existing authored lower/upper envelope. Every triangle must wholly belong to one level and exact native position stream; no new geometry, object placement, navigation, deck floors, rail, exhibit, glazing, light, route, collision, visible draws or source texture changes. All upper effective vertex colors are byte-exact and upper materials share the same source maps and parameters. Lower-only float vertex colors apply a linear multiplier from the existing F06 authored orange map baseline [193,105,65] towards an independently authored muted green-grey vinyl [136,147,137], with corresponding seam tint. The ratio channels >1 are intentional; pinned Three r188 `color_vertex` and `color_fragment` multiply linear color without saturating. This preserves existing original upholstery procedural grain, roughness, maps and baked vertex shading. The values are authored targets, **not absolute PBR albedo estimates from photo patches**, and need actual eye-height comparison before selection.

The review creates independent cloned geometry/color buffers and cloned materials; no shared native state mutates. F06's original native seat stream contains prior color attributes while the edge and fillet have none; default effective white is correctly matched on the upper edge/fillet. Contact shading is retained. The candidate is disabled by default, can be switched on/off, and disposal restores exact original objects and deletes only candidate clones. Runtime integration is explicitly left to root's selected version after actual visual gate. Use:

```js
// after applyF06Appearance and root's material-name restoration
const fc1 = prepareFerryLowerUpholstery(ferry);
fc1.setEnabled(true); // optional review only
```

## Native verification

Using exact F04/F06 recovery bytes from V86 (`ferry-contemporary-f04.js` SHA-256 d293029107d27740a6f0b5e9dc70a53594d7aeb3e96fb248d40d846915ec1955; `ferry-appearance-f06.js` SHA-256 435b57b9c45902c89a083faadd58c8e94cb4f5b22e82dcec675997fb0c882fff) with **real Three r188 CPU geometry** and tests' stub canvas (only texture construction, not a visual render):

```sh
FC1_REPORT=fc1-report.json node --test ferry-lower-upholstery-v1.test.mjs
```

* Three original source objects, 22,128 total triangles, 11,040 lower modified and 11,088 upper unchanged; three independent source position fingerprints.
* Every source position, normal, UV, transform and nonselected material/geometry object exactly unchanged; 796,608 B of candidate color attributes (not measured VRAM, includes the replacement seat color attribute). Draw calls unchanged.
* Native default, switch on/off and disposal preserve original source geometry/material identity. A one-component position displacement fails closed before applying review.
* No browser render or actual GPU frame timing. The current material's full physical response must be judged by actual lower-cabin views, a corresponding upper-lounge control, and day/dusk/night; preserve default until the lower museum palette and upper exterior/cabin controls pass. Pending visual verification is not a quality improvement claim.

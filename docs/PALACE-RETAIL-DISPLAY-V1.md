# PRD1: source-backed Palace lower shop aperture correction

This is a distinct optional native V42/V41 candidate correcting a **major
hidden geometry obstruction**, rather than simply brightening black
windows. No photos, brand logos, advertisements, site-specific copied
artwork, or new tenant names are included. PRT1 upper transoms remain
independent.

## Source and diagnosis

[Snøhetta Nanjing Road East Extension](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension)
architect photo [N14](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N14_webimageland.jpg)
shows visible warm lower interior surrounds, thin white-gold shelf lights
and luminous near-white rectangular display panels alternating with amber
display cases beneath darker sign bands; existing native V41 already
has shallow cases, shelves, strip lights, glazing and original abstract
watch display geometry. [N11 daytime source](https://snohetta.b-cdn.net/uploads/oa/shanghai-nanjing-road-east-extension/2019236_HK_N11_webimageport.jpg)
shows actual case relief and preserved metalwork. Existing rendered
corridor lower openings remain dark.

A native Three geometry audit of 280 lower shop sample rays finds all
252 across the nine non-corner bays meet transparent glass first, but
then the generic shadow backing at local z≈−0.85458m masks most existing
display geometry, including original paper faces at z≈−0.862/−0.881m.
The first corner bay has 12/28 rays with additional generic opaque
corner backing in front of glazing. Its shared shadow plane is exactly
two non-indexed triangles (vertex positions 432–437) in the native
merged 'shadow' mesh. This is the original global inward-shrunk
building envelope, not a physical storefront wall observed in photos.
A material adjustment alone cannot reveal an opaque depth occlusion.

## Candidate

- Pin the source target face, ten V41 retail bay records, original
  shadow topology, exactly two native triangle positions and three
  existing lower display materials/geometry bounds.
- Subtract ten rectangular **lower** aperture interiors from just those
  two source shadow-plane triangles. Polygon clipping, vertex attributes
  interpolated, original normal, UV and position preserved everywhere
  outside the bounded lower interior. Exactly 646 original unrelated
  triangles copied byte-for-byte, source plane area removed 65.65 m²
  (includes part of the eastern bay). No modification to upper shadow,
  other building faces, corner protruding geometry, facade wall,
  glazing, grille, stone, structural piers, and existing logo geometry.
- Existing native V41 lower geometry remains in place and is now
  physically visible through the original glass. Thin, independently
  authored case liner and warm returns lie **behind** existing case
  detail. No duplication of the facade plane; no external light or
  new sign. Existing paper mesh partitioned by exact native bay
  registration (three bright neutral campaign-space center cases,
  seven warmer neutral generic product cases); cloned strip and watch
  face materials get restrained source-informed light levels.
- The first obstructing corner shadow remains intact rather than
  cutting an unverified second boundary; upper dark sign band remains.
- Entire candidate is reversible, mode-gated to dusk/night; day/off/
  zero gain restore original native shadow geometry and material
  references exactly. No materials shared with other buildings touched.
  No photo-derived texture, calibrated luminance, exact merchandise or
  verified shop interior claim. The existing glass shader remains.

## API

```js
import {preparePalaceRetailDisplayV1} from './palace-retail-display-v1.js';
const p=preparePalaceRetailDisplayV1({heritageGroup:wgroup,parent:scene,
  enabled:false,mode:'dusk',gain:1});
p.setEnabled(true);
p.setMode('dusk');
p.setGain(1); // [0,1.5], zero restores exact baseline
p.audit();
p.dispose();
```

This candidate must be installed before any unrelated native shadow
geometry converter/replacer involving these same exact two triangles.
It preserves the original mesh identities and does not change the
native heritage group child list/range-culling state. If native source
topology differs it deliberately fails closed.

## Verification

Run `node --test palace-retail-display-v1.test.mjs`.
The native shape audit uses exact world-metric facade coordinates at
nonzero grade and original merged triangle data. Reference photo
sources/checksums are in `reference/palace-retail-display-v1.json`. The
original full N11/N14 source images are already privately retained in
PRT1 source pack; new annotated lower crop and native ray audit are
private evidence, not runtime assets.
Actual full-scene WebGL matched walking views, lighting and any shadow
or reflection side effects must be visually checked by the root
integrator before choosing this optional patch.

## Native verification results
Four baseline native tests passed: 65.653909 m² clipped source plane,
96 replacement triangles, 646 untouched original source triangles.
81/81 normal lower probes and 36/36 translated probes retain their exact
native first glass object/distance and expose interior geometry without
hitting native shadow. Of the 81 selected normal probes, 66 previously
hit the shadow as first opaque object and 15 already saw some display
geometry. 18 unaffected adjacent/upper probes remain unchanged.
The source shadow mesh length may vary in different enabled native
heritage options; the two exact local-coordinate triangle pins must be
uniquely matched. The actual combined Customs13 + applied PC1 geometry
variant also installs cleanly: 636 baseline triangles, two replaced,
634 untouched, 730 after retessellation. No root renderer claim.
Private approximate CPU proof shows the original black panels versus
the physically unobstructed native merchandise and lit back walls;
not actual WebGL/PBR, photometry, or a full-scene render.

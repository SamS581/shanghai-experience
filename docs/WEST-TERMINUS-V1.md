# Act 3 western distant context candidate: Henan intersection

**Status: CPU geometry verification only.** Optional isolated module; no runtime defaults changed, no browser/whole-scene validation or photorealism claim. The actual east-to-west view still needs matched photographic evaluation in the full city, including composited atmospheric perspective.

## Why these buildings

The existing western sightline toward Henan Road benefits from recognizable, source-specific masses rather than a blanket procedural context shader. The earlier geographic/context survey identifies several masks but attribution of a golden roof, enormous screen and distant M-shaped mark in N13 is uncertain. We do **not** copy the billboard or logos into our scene and do not claim that the N13 distant roof is Daimaru.

Map geometry is preserved from the project's OSM snapshot (© OpenStreetMap contributors; [ODbL attribution](https://www.openstreetmap.org/copyright)): source SHA-256 `34d72d87cbbcca91abb174d525bb8bd2bbb826e54dbe8130ddcf84f082787de4`; coordinates in the existing metric frame. See [retail way 378107236](https://www.openstreetmap.org/way/378107236), [heritage way 380339852](https://www.openstreetmap.org/way/380339852), [tower way 378107140](https://www.openstreetmap.org/way/378107140). Vertex positions are rounded to six decimal places in meters. Roof and façade shape: reference-conditioned inference, not survey-grade measurements; no source pixels baked or redistributed. Raw references retained privately.

| Asset | Verified source observations | Inferred quantities / uncertainty |
|---|---|---|
| No. 228 NEW ONE / former Daimaru | [Municipality](https://english.shanghai.gov.cn/en-ShoppingCenters/20231217/37b23a3309f645798341a0c11c8996a1.html), [operator](https://www.newworldnewone.com/5about/company.asp), [Mitsubishi contractor installation photo](https://www.mebs.com/resources/projects/009/index.html) (photo 05), [2015 J. Front annual report](https://www.j-front-retailing.com/ir/library/pdf/annual/2015/J_FRONT_2015_J.pdf#page=38). Large pale classical retail mass, cornice horizontal rhythm, tall dark paired windows, pilaster relief, broad arch and actual southwest chamfer's display. [Display vendor](https://www.mlzhongguo.com/outdoors/detail-4027.html) identifies the southwest exterior orientation. | OSM ten floors vs official [tourism page](https://www.meet-in-shanghai.net/en/shopping/new-world-daimaru-department-store-720706/) six, operator seven; 35.6m nominal height and per-floor split estimated, not measured. Screen geometry solely on mapped SW corner, blank blue-gray material, no invented advertisement or visible logo. |
| 181 former Shanghai Electric headquarters (EDITION) | [Owner/history](https://www.marriott.com/en-us/hotels/shaeb-the-shanghai-edition/overview/), [architect](https://neriandhu.com/zn/works/shanghai-edition-hotel), [restoration photography and history](https://www.shobserver.cn/wx/detail.do?id=572722). Six completed levels, prominent vertical pale ceramic Deco piers, dark inset upper glazing, pale ground masonry, narrow stepped corbelled top. | OSM seven levels vs historical six completed; modeled 30.3m nominal based on proportions; module deliberately does not claim exact mullion cross section, window count or corner ornament. |
| 201 former East China Electric dispatch tower | [ECADI/municipal press account](https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20240718/34bea90317da4b279dc39b51e8f13f0d.html): 126m height. [Operator](https://edition-hotels.cn/shanghai/) confirms two distinct attached hotel buildings; restoration photography above depicts tower's dark vertical glazing, bronze-toned narrow strips, distinctive open roof structure. | 33 OSM levels interpreted as 30 repeated upper window strips plus base/crown. Official total height preserved; individual floor heights, top frame orientation and shape inferred from photographs. No speculative rooftop M logo. |

## Runtime integration

```js
import {addWestTerminusV1,WEST_TERMINUS_IDS} from './west-terminus-v1.js';
// Add only after source-ID exclusion if a future base actually includes them.
const terminus = addWestTerminusV1(scene,{terrainPlan,enabled:false,sourceIds:[]});
// Expose as optional review toggle; retain existing selected scene.
terminus.setEnabled(true); terminus.setMode('dusk');
console.log(terminus.audit());
```

The three IDs were absent from the source runtime west-context set at base review. Passing any duplicate existing ID throws before mutating the scene. Real geometry aperture walls, recessed glass, sill/head depth, silhouette cornices and material batches are native Three.js MeshStandardMaterial. Window bands were revised after isolated Cycles proof showed the original square openings too generic; upper glazing now uses five tall source-conditioned bands, paired continuous pilasters, divided light panes, selective retail-only warm glass, and pronounced cornice. No exterior photographic triangles, flattening, artificial generic textures or source image downloads at runtime. Optional shared stone tile input expects an object of Texture properties (clones only). Mode updates window/cornice illumination and neutral display; actual luminance remains uncalibrated. Source uses estimated 246,880 triangles / 20 materials+draws; native geometry finite and 126m tower bounds tested. No measured GPU FPS or VRAM claims. CPU geometry renders (when produced) are isolated, not full-route visual verification. Parent should compare east-facing and west-looking reveal, free-look/translation, and horizon against independent camera photos before selecting candidate; if geometry profile or whole scene is less convincing retain earlier build.

Native tests: `node --test west-terminus-v1.test.mjs` (2/2). No heavy assets are required. Candidate intentionally reversible with no changes to `main` or main scene; inspect actual browser comparison separately.

# Pudong physical waterfront and blue-hour/night candidate v3

**Status: stronger experimental geometry/look-development candidate, not final
photorealism or integrated five-act experience. Main unchanged.**

The previous night trial used a noisy generic world-space grid on almost every
building. That is particularly obvious from the river. The new trial replaces
several of those visible surfaces with source-specific bounded emission charts
and adds important absent foreground silhouettes. Actual fixed and translated
eye-height views show substantially greater differentiation and clearer
riverfront structure, but the rest of the city is still stark and synthetic.

## What changed

- Six individually rectified bounded facade regions from DvTor8303's actual
  April 17 2026 CC0 photograph (1): Aurora Plaza curved facing wall, Mirae Asset
  Tower curved facing wall, two Shangri-La hotel faces, Citi's blue north
  return and red broad south-facing face. Rectification uses a four-point
  homography for straight lines; the two curved charts are approximate
  unwrapping against the actual mapped footprints and not a solved photo pose.
  Gutter padding and fixed world-coordinate atlas gates restrict mapping to
  the correct building/material/height region. The Citi face allocation was
  corrected after examining both returns from the actual source and model
  coordinates. No full photo projection, no hidden facade inferred as measured.
  Source crops omit roof silhouettes and much of each base; not true albedo or
  calibrated HDR emission. Texture remains visibly soft and does not
  independently establish exact window positions.
- Less bright repeated generic windows outside observed charts; Pearl Tower
  shaft's recessed vertical illuminated apertures are suggested instead of
  alternating flat horizontal stripes; globe LED distribution and red shaft
  accents reflect source (2) qualitatively, not an actual light-program capture.
- Physical Shanghai International Convention Centre landmark. Least squares
  fits on OSM footprint arcs: centres E/S (613.5745,-247.3952), (540.0019,-147.2587)
  and radii 25.712 m and 21.1915 m, fit residual ~7 mm to rounded map vertices
  (not surveyed accuracy). Vertical globe placement, glass grid, main hall
  column/entablature rhythm and stone illumination inferred from 2026 night
  photo (2) and the official/secondary sources below. Main hall facade follows
  four segments of the mapped river-facing curve between lobes. Spheres are
  volumetric, ribs are 3D, no screen billboard. Real globe surface details,
  relative height and colonnade shape require further source calibration.
- Museum of Art Pudong mirror hall: owner-published 53 m width + 6 m and 11 m
  heights, physical glazed apertures and separate mullions on mapped west wall.
  Neutral/exhibition light inferred from 2026 photo (2) rather than copying art
  content. The actual LED artwork, structural glass subdivisions and exterior
  lighting state are variable. The rest of the museum volume remains simplified.
- Preserved original 92 inferred grove trunk locations and 644 crown-component
  extents from owner's old physical study instead of replacing their geography.
  30,912 instanced leaf clusters, depth/variation, and source-inspired uplight
  (not exact tree species or photogrammetric leaves).
- Real planar river reflection with a multi-frequency deterministic wave normal
  field and restrained blur plus postprocessing bloom, all from rendered
  geometry rather than a river photograph. Night frame no longer has the
  previous black water and bright flat pixel-grid everywhere. The water still
  appears computer-generated; physical wave/time exposure, fog, cloud layer
  and atmospheric light spread need further work. Wet street reflection is a
  separate west-bank workstream feature.
- Blue-hour lighting: compared the actual Lloyd Tudor 2024 dusk reference and
  corrected oversaturated initial sky to a gray-blue gradient, with partial city
  illumination (authored timing). Source has earlier illumination stage and
  distinct viewpoint; not claiming a quantitative matched reference render.

## Sources and rights

- DvTor8303, [Huangpu River photo (1)](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(1).jpg)
  and [photo (2)](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_night_from_Huangpu_River_20260417_(2).jpg),
  CC0; verified original hashes and acquisition in the previous source register.
  Source (4) and the day panorama remain reserved from night chart production.
- [Pudong government: Shanghai International Convention Centre](https://english.pudong.gov.cn/2017-07/19/c_84708.htm)
  confirms landmark identity/relationship to Pearl Tower. A [historical Chinese
  report](https://news.sina.com.cn/o/2017-10-13/doc-ifymvece1822783.shtml)
  describes unequal globes; geometry sizes come from the actual ODbL ring, not
  inconsistent secondary quoted diameters.
- [Museum of Art Pudong, owner description](https://museumofartpd.org.cn/en/mediadetail?id=86)
  gives the 53 m by 5.2 m glass hall footprints and 6/11 m clear heights.
  [Official Shanghai travel description](https://www.meet-in-shanghai.net/en/pudong-new-area/museum-of-art-pudong-339658/)
  gives white granite exterior. [Lighting designer](https://lobsintl.com/project/museum-of-art-pudong-map/)
  describes planting illumination and graphic lines of lighting.
- Lloyd Tudor, [Pudong skyline at dusk, 10 February 2024](https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg),
  CC BY-SA 4.0, original 5337x3558, 11,802,753 bytes SHA256
  93b18d4e311d56a751faa88a65dd770767fa6eca14f472516ea54eb5ca2db812.
  **Reference only**, not a texture; privately stored with attribution. Thumbnail
  comparison labels identify author and license.
- OpenStreetMap contributors ODbL, mapped geometry and original source SHA in
  geographic calibration docs. Prior owner-private model as verified previously.

## Reproduction and quality evidence

Restore the exact previous skyline and night source packs plus
`Checkpoint-Pudong-physical-waterfront-v3.json` in the private manifest folder.
Private `pudong-night-panels.jpg` and `bank-tree-components.json` belong in
`private-assets/`; both are reproducible from the verified original source
photo and owner's prior .blend:
```sh
python tools/rectify_pudong_night_panels.py 'path/to/original (1).jpg' private-assets/pudong-night-panels.jpg
blender -b path/to/Bund-Skyline-CP1424.blend -P tools/extract_prior_bank_tree_components.py -- private-assets/bank-tree-components.json
./node_modules/.bin/esbuild pudong-preview.js --bundle --format=esm --outfile=dist/pudong-preview.js
python tools/verify_pudong_preview.py --meshopt --context --nightpanels --riverheroes --atmosphere --planting --night
python tools/pack_private_pudong.py private-assets/pudong-CP1424-web-meshopt.glb path/to/diagnostic.html --context --night-panels private-assets/pudong-night-panels.jpg --planting private-assets/bank-tree-components.json --river-heroes --atmosphere
```

Five actual 1000x600 WebGL night test views passed with zero browser errors,
four offline day/dusk/night/translated ferry renders passed with zero network
requests and errors, and eight existing Node tests passed. Real browser
screenshots archived in the private proof ZIP. True water pass and bloom make
triangles/call counts higher than static model count; frame totals ~1.86–2.21 M
triangles, 109–250 calls, including reflection and postprocessing. These software
renders verify correctness, **not desktop GPU FPS**. Static ribs/colonnade
batched by material; foliage instanced. Future optimization requires LOD
selection per viewing distance and actual hardware measure.

Candidate appearance: visible stronger hotel/Aurora/Mirae/Citi differentiation,
integral globe and glass hall landmark structures, realistic relative color,
broader river reflections, deliberately subtle skyline illumination at dusk.
Nonetheless dark context blocks, overly simple architecture near the shore,
thin unconvincing west/east ground, incomplete light programs, simplistic
vegetation and fog remain. Do not select as final hero slice. Need joined west
frontage, ferry view, actual promenade/collision and stronger source-specific
context across the whole field; require representative 360-degree eye-height
walking renders, not only distant best angles. Current offline diagnostic is
private and only allows camera stations, not a fully playable tour.

## Private artifact checkpoint

`05_manifests_and_checkpoints/Checkpoint-Pudong-physical-waterfront-v3.json`
contains exact SHA-256, byte size, folder, and restore path for all artifacts,
including the 17.90 MB standalone file, six-panel atlas, tree component export,
source reference, both contact grids, and full browser proof archive. All files
verified private and exact byte/SHA in Drive. No raw photos, binaries or private
Drive IDs are in Git.

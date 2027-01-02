# V61 inland native-derived distant projection (optional candidate)

**Status: CPU source/geometry/material proof only. Unselected.** No V61 native module, root runtime, navigation or near material edits. Base root V64 commit `d63680fea27ca36f7be79e117918f17e26b74a13`. Existing V61 geometry/art remains the ground truth for this alternative, not a photorealism claim; actual matched WebGL day/dusk/night/reflection comparison and memory profiling are mandatory before selecting it.

## Why projection, not generic architecture

The twelve independently mapped inland structures are distant from most of the active 80 m walk. Each existing V61 building already has its own exact group and OSM identity. Instead of redrawing the buildings, bake the **actual source triangles** from the original mesh at 6 texels/m onto each of 86 corresponding exact mapped façade planes. A per-face software depth raster chooses the frontmost triangle at each pixel center, interpolates actual source UV and normals, and samples the original material scans using a distance-appropriate mip (linear-area downsampling, RepeatWrapping, bilinear filtering). Source color, physical roughness/metalness response, tangent-space normal and broad mode-dependent architectural wash/illumination are represented. No photo facade billboard, unverified tenant sign, generic replacement, fabricated building detail or copied source photograph.

The original upper roof, cornice and crown geometry (including actual V61 mansard/dormers) is retained as a bit-exact indexed triangle subset of the native final expanded geometry, with original position, UV and normal words and the original source material object. The V61 source itself is unchanged, and the complete native building becomes visible again for near/telephoto views. The original ground continuation and original reflector/navigation geometry remain at their existing identities and relative positions. Each building's two variants are mutually exclusive. Source group order `[native buildings, original ground, optional far alternatives]` preserves existing root floor references.

The bake uses original private stone/brick PBR derivatives already available in the prior scene, not new sources. Raw material scans remain private. Capture exact source/map byte hashes and every texture input hash in the metadata; store only reproducible lightweight scripts in Git. Projection palette references actual material properties, not visual guesses. Source identity additionally gates each building by exact X/Z and UV fingerprints, vertex counts, material intrinsics, local Y and normal moment checks tolerant of Float32 grade translation; a source identity change disables the alternative rather than silently misaligning an earlier bake. Offline source module SHA-256 `fbbf35786949c0e61e72aebf8728df25687fe11c8ba6a111a790d052c8e2b0e5`, map SHA-256 `a66ab14632239248a681ac7b26dda8415dc86948c0f62abd37b588a1058a336d`.

## Atlas channels, physical material and limitations

- 2048×1228 atlas, 86 faces, 8 px replicated gutter; total 1,800,595 valid-face texel requests; 1,799,909 observed direct (99.962%), 686 unobserved (0.038%) filled from nearest observed material on the **same** face within 12 texels. No synthetic added material. 4 lossless PNGs use actual source-mip samples and projection, not source photos.
- `color` (RGB sRGB) = native linear albedo × linear-area filtered existing stone/brick material scan. `normal` = actual world geometric normal and original tangent-space map perturbation (source normalScale, projected into local façade tangent frame). `orm` = R original vertical-normal-weighted authored facade wash coefficient, G roughness × source roughness map, B source metalness. `emissive` RGB sRGB = source day+night maximum native emission, alpha = day fraction; runtime shader mixes by exact V61 day 0 / dusk .61 / night 1, plus original broad stone wash term using live actual world height. Source roof triangles continue to use original materials/shader entirely.
- Source texture filtering is represented at intended distant scale, but planar far walls omit aperture parallax, true recess geometry, multi-view reflection, fine micro shadowing, and per-pixel source depth. No pixel-identical shaded WebGL parity claimed. CPU comparison uses albedo only; root must inspect real rendered lighting/reflections and reject this alternative if visible artifacts emerge. Source V61 itself is visually stylized and this optimization is not an art upgrade.
- Private payload transfer: color 449,582 B, normal 303,030 B, ORM 389,089 B, emission 24,752 B, metadata 119,355 B (1,285,808 B total). 4 RGBA8 textures estimate 40,239,104 bytes base or ~53,652,138 B including full mip chain; not measured VRAM. Native geometry remains CPU-resident for reversibility, and preserved native roof materials may keep source textures resident. This is a geometry/submission optimization, not a guarantee of lower memory or measured hardware FPS; use actual runtime memory/profile gates.

## Integration / bootstrap

```js
import {prepareNanjingInlandContextLOD,loadInlandLODAssets} from './nanjing-inland-context-lod-v1.js';
let atlas=null;
// Optional explicit review branch only. Preload once, preferably outside boot-critical path.
try { atlas=await loadInlandLODAssets('./private-assets/inland-lod-v1/'); }
catch(error) { console.warn('source LOD unavailable; retain native V61',error); }
const context=prepareNanjingInlandContextLOD(scene,nanjing,{atlas,
 enabled:false,autoLOD:false,grade,baseFloor,existingIds});
// Initial native state and fallback always use exact original group.
context.setEnabled(true); context.setMode('dusk'); context.setAutomatic(true);
context.update(camera,{height:renderer.domElement.height,fov:camera.fov});
console.log(context.audit().lod);
// In A/B diagnostics, force near or far explicitly and then reset.
context.setDiagnosticLOD('near'); context.setDiagnosticLOD('far');
context.setDiagnosticLOD(null); context.setAutomatic(false);
```

Call `update` from ordinary live camera path and use actual canvas viewport height/FOV, not headless station assumptions. Conservative minimum distance from source building AABB: hero 160 m, background 130 m, +20 m hysteresis for switching outward; distance increases automatically with high-resolution viewport and narrow FOV (atlas density screen criterion). No far selection if assets/identity mismatch, or automatic disabled. Missing or corrupt private assets fail closed. Loader verifies pinned metadata SHA-256 + byte length, each payload SHA-256/size, exact dimensions, no redirect, and only then creates texture objects with content color space, flip-Y and no premultiplied alpha; abort cleans created resources. `ImageBitmap` decode with sRGB hardware treatment is implemented but not actual browser-render tested. For native test use `atlas` supplied from exact private PNGs.

Restore the private checkpoint archive into repo root (`assets/inland-lod-*.png` and `assets/inland-lod-meta.json`; can copy to dedicated private runtime path). Or recreate from exact existing private V61 material scans:

```sh
python tools/decode-inland-lod-textures.py
node tools/bake-inland-lod-atlas.mjs
python tools/pack-inland-lod-png.py
node --test nanjing-inland-context-lod-v1.test.mjs nanjing-inland-context-v1.test.mjs
node tools/audit-inland-lod-silhouette.mjs
python tools/show-inland-lod-proof.py
```

The exact baked metadata pin is `965fee36d07ac9dff9e8260175bdff1d1e00ffe2c45f80239b8f83b0aff7bfd6` (119,355 bytes). No private Drive ids/raw material sources committed. Runtime checks source geometry and source map identities. Generated PNG/meta/proofs are private artifacts; use the corresponding private checksum manifest.

## Actual CPU verification

- All **7/7** native tests pass (3 original V61 + 4 new): exact source floor/nav references, bit-identical roof subset attributes/materials, all OSM building ids, max bounding deviation 0.256 m with identical max height for every building, no simultaneous near/far selection, actual grade translation, distance and viewport FOV selection including inland diagnostic near, corrupt PNG/abort fails closed, same-count wrong source identity fails closed. Native source stays at 149,549 triangles / 77 draws. All-far: **4,311 triangles / 39 draws** (97.1% fewer triangles), 4,139 exact original roof tris and 172 exact-mapped plane tris. Ground-inclusive native 150,025 triangles / 79 draws; east active entry all 12 far, 4,787 tri / 41 draws; inland walking end 2 closest heroes remain original, 63,471 tri / 55 draws. Source geometry/normal attributes remain available if user nears inspected building.
- 1,376 independent actual Three ray sample material identities matched 100% across all 86 façades; projected source UV max 9.96e-8, RMS 2.14e-8. Re-evaluating the source mip texture at independent ray UV gave exact quantized RGBA color/roughness bytes (all 1,376); 430 non-textured geometric-normal quantizations agree exactly. This is source-material agreement at projected sample centers, not runtime lighting comparison.
- Isolated native CPU perspective projection at 960×540 across actual active eye station map positions, nine heading views + three mirror-camera diagnostics. Selected native/far binary silhouette IoU **0.98872–0.99335**; perspective depth P95 0.1858–0.5113 m owing to omitted facade recess depth. Three matched direct near-all vs automatically selected albedo-only previews: shared silhouette RGB MAE **3.87, 4.06, 0.91 /255**. All 12 views exceed 0.97 mask threshold. Actual CPU material proof visibly retains structure, window and cornice arrangement with slight far-plane parallax/filter differences. Mirror-camera mask is only geometry projection, not actual river/wet-stone shader reflection. No WebGL pixel comparison, measured FPS or photorealism claim.

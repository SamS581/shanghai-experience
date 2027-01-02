# V86 source-native civilian quality pilot
Independent optional candidate. No production selection; no claim of photorealism. V83 research qualified two synthetic characters, not identifiable human scans. This checkpoint actually exports both full native meshes and preserves the original selected source texture bytes; it is not merely asset sourcing.

## Source and rights
See V83 qualification, source commit and SHA pins. Official MakeHuman CC0 mesh, morphs, skin and garments from the exact core system pack; MIT Ara code from pinned source; only four explicitly allowed 100STYLE clips (CC BY 4.0, attribution and retargeting disclosure in packaged ATTRIBUTION.txt). No Renderpeople extractable meshes, CMU, Mixamo, or identifiable real people. The exporter throws on unexpected motion. Selected native two skins, civilian suits, two hairstyles/shoes, teeth, tongue, brows/lashes and eyes. Source head/body/clothing geometry and native 2K diffuse, up to 4K normal and native source alpha are retained. The selection patch skips unrelated styles and expensive scalp/dye/LOD generation; source native images are copied byte-for-byte, not recompressed. Skin roughness and detail are generated physically plausible derivations, not measured skin scans.

## Actual independent numeric proof
- Civilian A: 23,749,408 bytes, SHA a252620f56c6d373fda7c814f65444d533d22cd723e9b4d48137c53d98c95024, 21,545 vertices / 36,672 triangles / 69 bones / 11 materials; generated anatomical height 1.72754 m.
- Civilian B: 23,082,128 bytes, SHA 39b82194a9dc3224ab16cbe552e38470f0aad71c9b77dbbfc225352942f75070, 21,731 vertices / 36,712 triangles / 69 bones / 11 materials; anatomical height 1.57915 m.
- Native audit reads actual GLB JSON/BIN, checks geometry, material, image and skinning invariants, compares each non-derived embedded image SHA against original core CC0 source bytes, and independently reconstructs all 650 animation keyframe poses (two people × four clips). Shoe support is within roughly -1.2 to +17 mm and no keyframe has >30 mm penetration. Rotation loop error <0.04°. These do not imply absence of visible heel/toe slip. Relaxed native root speed A/B 0.827/0.755 m/s; brisk 1.122/1.024 m/s; standing drift negligible. Runtime gait should time route travel to the actual source root translation, not a generic stride assumption.
- Raw native files remain unchanged. No optional lossy texture variant was selected; these are high-cost close-range candidates, not an entire crowd budget. Browser blending, silhouette fidelity, authored light and shadows, source animation appearance, performance, and integrated city verification remain pending.

## Private archive and recovery
03_compiled_builds_and_bundles/v86-human-native-assets.zip (46,869,135 B, SHA256 9cee58945e2b281abaa7838c0461db8984161bc86ce98fc8d3eb8f6b1df8cb07), owner-only and Drive checksum verified. Includes the original two GLBs, params, attribution, native audit and stage logs. Matching 05_manifests_and_checkpoints/v86-human-native-assets-manifest.json (1,907 B, SHA256 15e8833762c1c75347cc7b40c9fc7fa3c47852432e6d11693a54b54228f5435f) likewise owner-only and checksum verified. Extract archive into checkout, verify all manifest entries. No private IDs committed.

To regenerate in a fresh external workspace (Linux, Node 22+, git, curl, unzip, patch, sha256sum, Python with NumPy/SciPy/Pillow):
```sh
bash scripts/v86-makehuman-bootstrap.sh /tmp/shanghai-native-civilian-v86
```
Exact source pack and code are pinned by the bootstrap. The resulting GLBs and full audit are under ara/civilian-pilot. Export verification compares actual content to original source maps; the archived byte pins remain canonical for delivery.

## Isolated actual WebGL comparison (prepared, not executed)
After restoring original V74 pinned Rocketbox models+animation packs and the private V86 archive:
```sh
npm ci
python verify_human_v86_quality.py --root . --out /tmp/v86-quality --chrome /tmp/chromium --quick
# omit --quick for near-front walk, near-oblique stand, 8m walk and 25m walk, each day/dusk × A/B × baseline/candidate
```
The HTML harness uses verified native source GLBs, their own independent pinned clips, in-place source root travel removed for the isolated comparison, the same 1.65m eye/camera, the same physical rough ground, equal contact alignment, same directional+hemisphere lights and native material response, real shadow maps. Explicit audit reports raw floor and corrective grounding. No scene route or visual defaults changed. The driver records actual PNG framebuffer snapshots, side-by-side comparison JPEGs, frame SHA, all camera/pose settings and browser/network failures. Syntax checks pass but actual browser visual proof has not been run, as the root owns the visual slot. Do not select solely on vertex count. Hair alpha, eyes/skin realism, clothing form, face quality and foot contact are acceptance gates; review close-range and integrated street views before production.

# V87 actual clothed stationary people — source proof only
V86's synthetic MakeHuman pilots failed the actual visual gate and are not selected. A stronger physical source was identified: Digital Reality Lab's HSRD-100, an explicitly released, real studio-photogrammetry dataset. This independent pilot does not alter production or introduce crowd animation. Two stationary source poses only (coat with phone, casual sweater standing).

## Primary rights qualification
- https://huggingface.co/datasets/digitalrealitylab/HSRD-100#license: CC BY 4.0, expressly permits commercial products, adaptations, sharing/redistribution and no additional restrictions; attribution and license link required. Exact dataset revision 9cc5e9c138dd310dc88c95c80e5db0a3ecb7971a. The same dataset card states participants consented and personal identifiers were removed.
- https://www.digitalrealitylab.com/blog/hsrd-100/: creator directly confirms participants gave informed consent and signed a release; credit permitted for products, games and websites. This is the explicitly licensed free HSRD-100 subset only, NOT unrelated vendor samples or separately licensed full library. No biometric identification, tracking, surveillance or medical use.
- Adopt only two clothed adult stationary models as visually incidental people. Use no participant names, demographic metadata, source photography, face recognition, identity operations or tracking. The original LOD2 ZIPs contain metadata but only the OBJ and diffuse PNG entries were read, verified, exported and copied; no metadata/preview files in private recovery archive. Public source file paths and original official LFS archive pins are recorded only in the private manifest. Preserve attribution in delivery.
- Attribution: HSRD-100 by Digital Reality Lab (https://www.digitalrealitylab.com/3d-human-datasets/), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: Wavefront OBJ converted to ground-centered metre glTF; source pose, mesh and image retained, normals derived from original faces.

## Actual independent source geometry and texture evidence
The two official LOD2 archives downloaded from that pinned revision and matched each provider LFS SHA/byte size. Source OBJ vertices are metres, Z-up, positive physical vertical height; no personal metadata is used. OBJ references an absent MTL but has exactly one material and one matching native diffuse PNG by material stem. No explicit normals; derive normals from original faces. Native source face order and UVs preserved, transform right-handed +Z→+Y, ground-center, UV V convention converted. Every expanded output position/UV verified against original indexed face coordinates within 2e-7, original texture bytes embedded exactly, no resizing/recoloring. No motion, pose interpolation or retargeting assumed.

| neutral asset | source triangles | measured mesh height | native 4K PNG bytes | compiled GLB bytes / SHA |
|---|---:|---:|---:|---|
| stationary_a | 10,012 | 1.68564m | 21,119,664 | 21,583,652 / ad42ac5e0c13a85560e4d9cde3897ce53375f81c05f0c4b711671004ec9d6672 |
| stationary_b | 9,996 | 1.66971m | 26,140,148 | 26,589,320 / 69c81f38858cbd045057579a9114145879ca8dd5ed8a1d796b0051d17bacdcd6 |

The native textures contain original studio capture appearance and may double-shade in scene; roughness .78 is a conservative inferred material, not measured BRDF. These source people are not yet scene-verified. Two 4K textures have about 179MB nominal RGBA8 full chain payload, not measured VRAM. Keep source full-resolution and only evaluate alternate codec if visual gate warrants.

## Private recovery
02_source_scenes_and_assets/v87-hsrd-static-source.zip (47,820,766 B SHA 5c9301bd2997142e1dbb291ac18901d13ded6b44a19cb4924aa9b1e151f00e28) contains two sanitized source ZIPs, each only original OBJ+PNG, plus rights attribution. 03_compiled_builds_and_bundles/v87-hsrd-static-assets.zip (48,178,698 B SHA e198ef27b9835a3dae32d60a65919099ea0d2541d7494df465e3416c75564710) contains GLBs, native audits, attribution. 05_manifests_and_checkpoints/v87-hsrd-static-manifest.json (3,542 B SHA a5fde15ea3210f06b96dc8846a6e7ab52874146edc85ddf14ef338660031ba72). All three exact Drive SHA/size/owner-only metadata verified; no Drive IDs or native binaries in repository.

After extracting source archive:
```sh
python scripts/v87-hsrd-static-source.py v87-hsrd-static-source/stationary_a_source.zip /tmp/v87-generated stationary_a --up z --unit 1
python scripts/v87-hsrd-static-source.py v87-hsrd-static-source/stationary_b_source.zip /tmp/v87-generated stationary_b --up z --unit 1
```
Sanitized archive SHA differs from original provider ZIP by deliberate removal of metadata/preview; original OBJ/texture SHA and output GLB should remain exact. Private manifest preserves original provider ZIP checksum for verified retrieval.

## Isolated same-camera visual gate, prepared only
Extract compiled asset archive and restore existing original V74 pinned Rocketbox source models/animation packs:
```sh
npm ci
python verify_human_v87_static_quality.py --root . --out /tmp/v87-review --chrome /tmp/chromium --quick
```
16 actual eye-height views (3m and 8m, day/dusk, both source types and two neutral actors) expected. Full mode adds side/back and 15m. Same authored V86 light/ground/camera. Baseline uses its source passive standing 'listen' pose at phase .001, actual static captures don't move. No matched gesture metric, particularly source A with phone. Optional rigid yaw per scan can be configured after orbit view inspection; no face identification or biometric processing. Native source appearance, silhouette, double-shading/ground contact and translated multi-angle viewing must be assessed visually. No browser run here; root owns slot. Source proof does not constitute approval to populate the city.

Recovery replay actually run: both sanitized-source regenerations produced byte-identical canonical GLBs. Independent original OBJ topology check detects positive signed volumes (0.0995 and 0.1118 m³), no non-manifold edges. A has 36 boundary edges and four degenerate original faces; B has zero boundary/degenerate faces. Source topology is unchanged, so any visible A holes require visual review rather than false claims of watertightness. See reference/v87-static-source-recovery-and-topology.json.

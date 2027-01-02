# Optional model-derived inland material LOD V68

Independent source checkpoint 8b2debdc62958da54dfac4124e5d2a4bb8ddf320
([native and projection details](NANJING-INLAND-LOD-V1.md)). All twelve
source-mapped Nanjing continuation buildings retain exact native near
geometry and the original source ground/nav reference. Model-derived 86
projected source faces sample frontmost source color, normal, roughness
and emissive traits. 1,376 independently checked native material-ray
samples match; 686 holes among 1,800,595 source texels use nearest same-face
observed pixel. No photograph is projected or copied into new textures.
Near geometry and true aperture depth remain intact; 4,139 exact source
roof/crown triangles retained in far meshes. Total native buildings
149,549 triangles /77 draws; projected all-far 4,311 /39, and nearby
geometry retained per camera-specific distance and projected size.
Native seven tests pass in root, including source identity under nonzero
grade, exact roof attributes, PNG integrity, deterministic fallback
and original ground/navigation. CPU direct/mirror masks 98.87–99.34%
silhouette overlap, not lit browser parity.

Private generated PNG/meta verified and fetched only with
inland=review&inlandLOD=review, path private-assets/inland-lod-v1/.
No raw atlases in Git. Load or validation error leaves exact native
geometry; automatic selection default OFF. Diagnostic
act34Review.setInlandLOD(true) uses actual camera world position,
target renderer height and current vertical FOV, updates before the
native scene/reflectors. Explicit OFF restores all source native
objects, exact ground and original source materials. Prior V67 root
source/context unchanged. Proposed actual matched V68 compares only
automatic LOD with all other V67 source variants in identical states.
Atlas adds ~51 MiB decoded mipmapped PBR texture memory, not measured
VRAM; triangle reduction doesn't yet prove hardware performance or total
streaming budget. Do not select automatic mode before real browser
shading/reflection/translated checks.

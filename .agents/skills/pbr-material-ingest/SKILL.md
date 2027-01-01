---
name: pbr-material-ingest
description: Register rights-cleared metric PBR and HDRI inputs, validate color-space and slot-specific compression.
---
Query primary asset API, verify license, versions, physical width, size/hash and source URL. Store original privately and only cleared outputs in distribution. Pack ORM linear channels; keep baseColor/emissive sRGB. Use installed pinned gltf-transform help and Khronos encoder version; ETC1S for color/emissive, UASTC+Zstd for normals and ORM, normal-mode for tangent normals. Record exact encoder args and outputs. Texture memory must account for mip levels, chosen GPU format, fallback RGBA, cube faces and residency, not compressed file size. Compare close grazing/translated renders for compression artifacts. Register manifests and licensed source attribution.

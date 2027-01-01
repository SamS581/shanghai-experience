# Material provenance · 2027-01-01

[Poly Haven assets are CC0](https://polyhaven.com/license). Downloaded textures are original CC0 asset files. The product does not embed website thumbnails or example renders. They are surface references, not samples taken at the Shanghai site.

| Material | Author | Source width | Application |
|---|---|---:|---|
| [Red Brick](https://polyhaven.com/a/red_brick) | Rob Tuytel | 1.4 m | Mansion masonry |
| [Pavement 03](https://polyhaven.com/a/pavement_03) | Charlotte Baglioni and Dario Barresi | 2 m | Promenade at the Wukang corner |
| [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) | Dimitrios Savva | 2.1 m | Road |
| [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | 1 m | Shop walls |

Run python assets/build.py with curl and ImageMagick installed. The manifest records source URLs, sizes and provider checksums for diffuse, OpenGL normal and roughness maps. Original JPEGs persist in the untracked cache. A mismatch stops the build. WebP conversion preserves 1024 px color and normal dimensions and halves roughness resolution. All textures are inlined at build time. Offline viewers make no network requests for assets.

Memory estimate for these four sets after upload as RGBA8 with full mip chains is 48 MiB, independent of WebP transfer size. Revisit KTX2 before broadening coverage. Use sRGB decoding on color maps alone.

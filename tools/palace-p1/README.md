# Palace P1 | Blender to browser, one retail bay

Private runtime: extract into an empty directory, run `python -m http.server 8000 --bind 127.0.0.1`, then open http://127.0.0.1:8000/ . Keys 1–4 move the eye. Workstation proof only. The review ZIP has no master or raw photography. The Blender ZIP restores under private/ alongside the runtime when rebuilding the audit.

## Extent and reference

This is the eastern signed retail bay at index 1 of the historic Palace Hotel on Nanjing Road. Local +X points down the mapped edge, +Y up, +Z out from the glass. Ground is y=0. Width 3.35 m, clear sill .30 m, lintel 4.85 m, glazing around .31 m inside, back lining 1.35 m inside. The surrounding wall and apron are a bounded lighting sample. The sample frame is wider than some actual bays.

* V52 recovery source 8cbd437e0a03edcb47f763af3f6d57a98a014f50. See ../../reference/nanjing-hotel-approach-hn1.json, ../../docs/PALACE-RETAIL-V41.md and ../../docs/PALACE-V37.md. The rigid transform uses 240/1500 of edge 27 of way 177998982, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. It does not move any camera or existing mesh. Pass the actual grade to palaceAnchor. Cut back existing shop inserts, surrounding masonry and apron before trying an integrated replacement. Do not simply draw over V41.
* Reference only: [Snøhetta, Studio SZ / Justin Szeremeta](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension), N11, N12 and N14, and [operator](https://www.swatch-art-peace-hotel.com/en/building). The prior N11 crop read 38/183 height for the pierced transom and 39/183 for the smoked band. Six upper cells, three display panes, stepped frame and stacked red name follow this study. Here the grille spans 3.87–4.85 m and the smoked band 2.64–3.87 m. The latter is oversized relative to that readout. Product designs, lighting, relief depth, case interiors and stone cuts are approximate. This is not a survey or a representation of current inventory. No site pixels or campaign art used. Factual sign independently typeset with Liberation Sans, SIL OFL. Trademarks remain with the owner.
* [Poly Haven granite_tile_04](https://polyhaven.com/a/granite_tile_04) CC0, via pinned V7 derived maps. Relative dusk lighting from the V30 private restore, [Kloppenheim 01 pure sky](https://polyhaven.com/a/kloppenheim_01_puresky), CC0. No claim of measured radiance. See ../../docs/LIGHTING-V30.md. Three.js and meshoptimizer MIT, Basis Universal Apache 2.0, licenses accompany private runtime.

## Reproduction

Use Linux x86-64, Blender 4.3.2 with Cycles and glTF add-on, Node 24, ImageMagick montage, Python 3.12 with Pillow 13.0.0, numpy 2.3.5 and playwright 1.62.0. Provide CHROME and a restored V52_ROOT including source, dependencies and its private relative texture inputs. Use a new working copy. Scripts below run from this directory.

    mkdir -p private
    npm ci
    V52_ROOT="$V52_ROOT" node --test anchor.test.mjs > private/anchor.log
    blender -b -t 7 --python-exit-code 1 -P forge.py > private/bake2.log
    python textures.py "$V52_ROOT"
    node asset.mjs > private/compress2.log
    bash build.sh
    python capture.py
    python gate.py
    python pack.py
    python smoke.py

To rerun only proof from private archives, put the contents of source and runtime together inside private/ and run capture.py and gate.py. The normal entry needs runtime alone. Blender output can differ across CPU versions. The archive hashes identify one build.

## Pipeline contract

1. Blender constructs individual eased stone units, deep returns, pierced grille, separate glass, cases, extruded text and original physical watch studies. The masonry and apron share metric UV0 and a second, separately packed UV atlas. Cycles CPU 64 samples bakes AO and indirect diffuse only, with 4 px dilation. Other materials contribute to visibility and bounce but use normal runtime shading. AO is glTF occlusionTexture on TEXCOORD_1. The indirect file is a linear 8-bit companion referenced by Ashlar material extras (indirect, uv), decoded as Three lightMap with channel 1, no flip. It needs the supplied loader. Bright indirect energy can clip. Runtime lights are art-directed and separate from bake emitters.
2. Retain master.glb plus bounce.png. Emit EXT_meshopt_compression and KHR_texture_basisu via glTF Transform. Basis Universal CLI uses ETC1S only for diffuse and UASTC/Zstd for normal, packed roughness, AO and indirect. Verify triangle order modulo cyclic index rotation and bit-identical decoded vertex streams. Glass uses simple alpha and sky response, without traced street reflections.
3. Audit 1000×800 Chromium frames in control (same geometry and textures with both bakes disabled), master and packed variants. Side-by-sides put control left, packed right. This isolates the bake and storage choices and does not measure gains over V52. The gate checks 1.65 m floor rays, matching targets, UV texel-centre collisions, codec headers, size, PSNR ≥39 dB and mean 8×8 luma SSIM >.98 on all four pairs. UV sampling can miss subpixel overlaps. No hardware rate, VRAM or production selection is inferred. Inspect oblique and close views before scaling. Use local trusted inputs only for the isolated SwiftShader capture.

# Recover the new project

Do not modify the five paused projects. The IDE/Work session and independent calibration branch are separate. Check the current head of main and the handoff documents before touching any shared source file. Do not force-push main. An existing Work session may still be active.

```sh
git clone https://github.com/SamS581/shanghai-experience.git
cd shanghai-experience
git fetch origin dot/act3-4-calibration
# For independent geographic work, check out branch; leave main unchanged.
git switch -c dot-geo --track origin/dot/act3-4-calibration
npm ci --cache "/tmp/shanghai-neon-npm-cache" --no-audit --no-fund
npm test
npm run build
python pack.py
```

Use a temporary cache outside the checkout if required; never commit cache contents. The existing pinned materials builder fetches licensed CC0 source maps, checks provider hashes and derives WebP versions. A new GPU-dependent rendering feature must have a software-rendering correctness test plus independent hardware test before performance claims. See README for browser setup and `verify.py`/`smoke.py`. `docs/ACT3-4-CALIBRATION.md` provides exact public source-map regeneration and checksum comparison.

## Private Drive rehydration

In the connected owner's Google Drive, locate the exact `Shanghai Experience` folder by name and verify ownership/private sharing. The five subfolders are `01_research_and_references`, `02_source_scenes_and_assets`, `03_compiled_builds_and_bundles`, `04_visual_proofs_and_renders`, `05_manifests_and_checkpoints`. Read the latest manifest there (initial independent one is `Checkpoint-Dot-calibration-01.json`), use its private per-artifact ID in the authorized connector, preserve relative target path, and verify exact byte size and SHA-256 after downloading:

```sh
sha256sum path/to/downloaded-artifact
wc -c < path/to/downloaded-artifact
```

The manifest is intentionally not public Git content. Unverified or missing assets must stop dependent steps but not unrelated work. Existing CP01/CP02 artifacts remain at the Drive root to avoid disturbing the current Work session; their private manifest contains their original identifiers and proposed relative restore paths. Opening the existing HTML build on desktop should not need an internet connection to fetch assets. When the main source has advanced, make a fresh versioned build and archive with exact Git revision. Do not overwrite or delete prior user files. Record visual proof, comparison, and known limitations in PROGRESS before selecting any default changes.

### F02 terminal review (independent candidate)
Checkout `dot/ferry-terminal-f02`; after `npm ci`, run `node_modules/.bin/esbuild ferry-terminal-review.js --bundle --minify --outfile=dist/ferry-terminal-review.js`. This standalone review expects `private-assets/pudong-architectural-heroes-meshopt.glb` from the private compiled bundle; alternatively visit `ferry-terminal-review.html?city=0` to isolate the hall/bridge geometry. Serve from repository root with `python -m http.server 8000`; review WASD path walking, drag-look, Space to depart while aboard, and 1/2/3 diagnostic shortcuts. `npm test` verifies geographic/navigation data. `CHROME=/path/to/chromium python ferry-terminal-proof.py --quick --small --no-city` runs actual software WebGL comparison and support audit. Never treat no-city diagnostic as integrated visual proof. See private manifest for compiled review and proof archive checksums; do not put Drive IDs or non-redistributable source inputs in Git.
- F02B: `ferry-terminal-review.html?repair=1` hashes the actual source city GLB on localhost then applies the exact OSM ring/proxy removal; `?repair=0` preserves prior rejected overlapping scene for comparison. Add `&lite=1` for diagnostic shading. Run `CHROME=/path/to/chromium python ferry-terminal-proof.py --small --lite --single --repair --names eastFacade,eastFacadeShift --movement`. Private F02B review bundle and proof archive are separate from F02.

### F03 connector
Use branch dot/ferry-bund-connector-f03 and private artifact manifest for converted CC0 textures and exact shared city GLB. The review entry is connector-review.html; compile node_modules/.bin/esbuild connector-review.js --bundle --minify --outfile=dist/connector-review.js. Serve locally, ?lite=1 for diagnostic mode, ?city=0 for isolated context; W/S path, A/D sidestep, drag-look, G guided drift. CHROME=/path/to/chromium python connector-proof.py --lite --size 640,410 executes native support + movement and actual renders. Native candidate supplies the real metric outer path; maintain F02 and V11 exact root data and avoid duplicate context meshes.
- F03B optional architectural pair: connector-review.html?heritage=1, add &flat=1 for physical shadow/simple-water diagnostic. Proof command CHROME=/path/to/chromium python connector-proof.py --flat --heritage --size 640,410 --names asia,club,signalView. Root import may pass includeSouthernHeroes:true only after exact duplicate mapped Asia 178410323 and Shanghai Club 178410325 proxies are removed. Helper connectorToTerminalJoin(lateral,{rootY,deckY}) requires actual native floor gate, no lateral snap. See private milestone F03B artifact manifest.

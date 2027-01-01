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

### F04 contemporary electric ferry (independent candidate)
Checkout `dot/ferry-contemporary-f04` without altering F01/F02 or main. Restore the exact city asset from owner-private compiled build `Shanghai-F04-Contemporary-Ferry.zip` (see manifest under `05_manifests_and_checkpoints`). Run `npm ci`, `node --test ferry-f04.test.mjs`, `npx esbuild ferry-f04-review.js --bundle --format=esm --minify --outfile=dist/ferry-f04-review.js`; serve localhost via `python -m http.server 8789`; open `ferry-f04-review.html`. Run `python ferry-f04-proof.py --out private-review/f04-final --final` with headless Chromium at /tmp/chromium. `ferry-f04-pack.py` reproduces the deterministic owner-private package, `ferry-f04-baseline-proof.py` compares the original F01 in the same standalone renderer. F04 is an optional contemporary reconstruction, not F02 end-gate compatible; lower central side seam must be aligned with actual dock. See docs/FERRY-F04.md and source registry for exact provenance and schedule conflict.

### F05 lower-side terminal adapter (independent candidate)
Checkout `dot/ferry-side-berth-f05` without altering F02/F04 or root/main. Restore `private-assets/pudong-architectural-heroes-meshopt.glb` (same pinned source as F04) from owner-private `Shanghai-F05-Lower-Side-Berth.zip`; verified manifest and proof stored under requested Drive hierarchy. Run `npm ci`, `node --test ferry-side-berth-f05.test.mjs`, `npx esbuild ferry-f05-review.js --bundle --format=esm --minify --outfile=dist/ferry-f05-review.js`. Serve with `python -m http.server 8789`; open `ferry-f05-review.html`. Actual full proof: `python ferry-f05-proof.py --out private-review/f05-full --native-deep`; diagnostic extreme tide: append `--lite --city-off --audit-only --tide=-.925` or `--tide=.925`. `ferry-f05-pack.py` reproduces deterministic private ZIP, `ferry-f05-input-proof.py` exercises the extracted native runtime. F05 API retains true original map anchors, inferred +10m west side berth, new lower connecting grade, no old upper end-board claim. See `docs/FERRY-F05.md`.

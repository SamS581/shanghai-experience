# Restore after a workspace reset

1. Clone the public code without downloading private assets:
   ```bash
   git clone https://github.com/SamS581/shanghai-experience.git
   cd shanghai-experience
   git fetch origin
   git worktree add ../shanghai-review origin/dot/phase1-shared-light
   cd ../shanghai-review
   git rev-parse HEAD
   ```
   If that branch advances, use the exact checkpoint SHA recorded in
   `docs/PROGRESS.md` or its review and create a fresh detached worktree.
   Never force-reset a different worker's uncommitted changes.
2. Install Node 24, Python 3.12, ImageMagick with WebP, curl and fonts. From repo root:
   ```bash
   npm ci
   python -m pip install playwright==1.51.0 Pillow==11.2.1
   python -m playwright install --with-deps chromium
   export CHROME="$(python -c 'from playwright.sync_api import sync_playwright; p=sync_playwright().start(); print(p.chromium.executable_path); p.stop()')"
   npm test
   npm run build
   python pack.py
   python smoke.py
   python smoke.py --offline
   python verify.py --development
   ```
   The build downloads checksummed CC0 scans/HDRIs. The primary web entry is
   `dist/app/index.html` (serve with `python -m http.server 8000 --directory dist/app`).
   `dist/Shanghai-Dusk-to-Neon.html` is an optional low-detail offline fallback.
3. Native authoring requires exact Blender 4.3.2 and KTX Software 4.4.2:
   ```bash
   bash tools/install-ktx-linux.sh
   export PATH="$PWD/.tools/ktx/KTX-Software-4.4.2-Linux-x86_64/bin:$PATH"
   python tools/build_districts.py
   node tools/build-static.mjs --stream-arcade
   python -m tools.verify_streaming
   python -m tools.verify_native_material
   node tools/build-static.mjs
   python -m tools.verify_shadow_stability
   ```
   Use `--pack-only` only when the exact editable Blender master/export and
   AO/indirect source images have already been restored or generated.
4. From the owner-only `Shanghai Experience` Google Drive folder, identify the
   exact checkpoint manifest under `05_manifests_and_checkpoints/` by filename
   and source commit. Verify its SHA-256 and every artifact's size and sha256
   against Drive metadata and local bytes. Download only needed source/archive
   files from `02_source_scenes_and_assets`, `03_compiled_builds_and_bundles`,
   `04_visual_proofs_and_renders`, `01_research_and_references`; extract to the
   relative target specified by the manifest (check archive members stay inside
   the target root). Do not stage any private archives, photos or caches.
   For example, `Phase1A-331411b-manifest.json` is 35,788 bytes with SHA
   `cde52bcdb7b6fb19270e08c869c3d724c1f7ddfb9a8c41773b904f7f69b3ade5`.
   The public repo contains source/scripts only; binaries are not vendored.
5. Keep the strict shipping test separate: `python verify.py --release`.
   Inspect actual images against references; record remaining quality and
   budget defects. Never claim real-hardware FPS from cloud software GL.

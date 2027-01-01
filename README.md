# Shanghai · Dusk to Neon

Five connected Shanghai scenes for a first-person WebGL2 walk. Early playable prototype. Street and tower meshes are scale studies. Historical comparisons are pending source clearance.

## Run locally

Use Node 24, Python 3.12, curl and ImageMagick with the `convert` executable and WebP support. The first build downloads [CC0 surface maps](docs/MATERIALS.md) to a local cache. Run `npm ci`, `npm test`, `npm run build`, then `python pack.py`. Open dist/Shanghai-Dusk-to-Neon.html in a desktop browser. It contains the renderer and assets. Alternatively run `python -m http.server 8000` and visit http://localhost:8000. Speech support depends on browser voices.

Drag to look. WASD, a touch stick or tapping the ground moves within the path. G starts or stops guided drift. Manual keyboard movement stops drift. B shows the route. Open Postcard, frame and capture. Select a thumbnail to download. Each act keeps its most recent photo in local browser storage if available. Look back on arrival at the observation bay. Use the two menus after arrival to revisit scenes and change the lighting.

## Validation

Install Python Playwright, set CHROME to a Chromium executable, and run `python smoke.py` and `python verify.py`. The latter starts a temporary local server and captures eight reproducible viewpoints to review/. Add `--corner` or `--shops` for dedicated Act 1 checks. The special ?review mode renders on request for software testing. Use ordinary URLs for interactive walks.

[Architecture](docs/ARCHITECTURE.md) · [Decision record](docs/DECISIONS.md) · [Checkpoint 01](docs/REVIEW-01.md)

[Checkpoint 02 · Wukang corner](docs/REVIEW-02.md) · [Reference notes](docs/WUKANG.md)

[Checkpoint 03 · browser verification](docs/REVIEW-03.md) · Latest verified standalone build is checkpoint 03.


## Static HTTP development (Phase 0)
```sh
npm ci
npm test
npm run build
python -m http.server 8000 --directory dist/app
```
Open localhost:8000. `dist/app` is the primary web deliverable. The older compatibility preview can be regenerated with `python pack.py`; open `dist/Shanghai-Dusk-to-Neon.html` without a server. It is not the future high-resolution streamed edition.

Codec proof: install pinned Khronos encoder (`bash tools/install-ktx-linux.sh`; add the printed installation bin directory to PATH), then `node tools/build-static.mjs --codec-proof && python tools/compressed-fixture.py && python tools/codec-proof.py`. Use CHROME to point at an actual Chromium executable. See docs/PHOTOREALISM-MASTERPLAN.md for status and limitations.

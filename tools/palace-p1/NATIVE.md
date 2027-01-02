# Palace P2 | V52 opt-in retail insertion

Restore a **copy** of the complete V52 runtime and its preceding asset layers per docs/RESUME.md at 8cbd437e0a03edcb47f763af3f6d57a98a014f50. Check palace-p2/V52-pins.json against the corresponding source and staged bundle. Extract PalaceP2-overlay.zip at that root, serve locally over HTTP and follow palace-p2/review.txt. Use window.p2.set(false) in review mode and reselect a station to compare, or return to act34-roam-v52-peace-warm.html for the original standalone build. No default entry changes. Later roots require a fresh source audit.

## Physical boundary

See docs/PALACE-RETAIL-V41.md and docs/PALACE-V37.md. [Snøhetta street views](https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension) N11/N12 (Justin Szeremeta) and [operator context](https://www.swatch-art-peace-hotel.com/en/building) inform the existing frontage. Reference only. Preserve V41's identified Omega opening, dark glazing, framed lights and typeset sign. Display count, dial designs, case lighting and finishes are interpretations. No catalogue models, campaign imagery or surveyed interior claims.

HN1 way 177998982 edge 27 at 16%, local +Z toward pavement. Tag only index 1 of the signed display before native merging. Retain all other ranges and revert position bytes on disable. The original sill and continuous walking floor remain authoritative. P1's standalone wall and floor with baked maps are intentionally excluded. Use the native glass response on a single front pane and the existing reflection environment. No new probe.

The first deep cabinet disappeared behind PC1's backing. Rejected. Rebuild within the 3.35 m opening at 0.30–4.85 m, back at −0.839 m against the native −0.855 m backing, front behind the wall plane. Move the watches forward rigidly and vary the stepped groups around the central pendant. The audit checks rays at the glass and cabinet, outside triangle preservation and restored attributes on the west factory. The insertion adds no walking surface or route obstruction.

## Reproduce

Use the P1 environment and encoder lockfile in this directory, Blender, ImageMagick montage, Python with Playwright, Pillow and NumPy. ROOT must be a fresh scratch V52 source and asset restore with Three 0.188 and esbuild 0.28.2 installed. Set CHROME to the Chromium executable.

```sh
set -e
npm ci
mkdir -p private
blender -b -t 5 --python-exit-code 1 -P shop-depth.py
node insert.mjs
python integrate.py "$ROOT"
cp native-test.mjs route-gate.mjs "$ROOT"
DIR=$PWD
(
 cd "$ROOT"
 node native-test.mjs > "$DIR/private/P2test-final.log"
 python "$DIR/native-proof.py" "$DIR/private/P2original" --west
 python "$DIR/native-proof.py" "$DIR/private/P2fit" --west --insert
 node route-gate.mjs "$DIR/private/P2fit/audit.json" > "$DIR/private/P2route.log"
 python "$DIR/native-proof.py" "$DIR/private/P2whole" --insert --paired
)
python compare.py private/P2original private/P2fit private/P2whole
python native-pack.py "$ROOT"
```

The first two browser runs compare separately booted original and modified entries with distant context hidden after native audits. The third requests full geometry at 560×360 in one browser switching original ranges back on before each candidate view. Omit the final argument to compare.py for scoped evidence alone. Left is original, right is candidate. Front and translated oblique views use 1.65 m above local support. The west sheet adds a wider dusk pair. Review API and guided walk with software WebGL do not test interactive input, hardware frame rate or every optional actor and probe.

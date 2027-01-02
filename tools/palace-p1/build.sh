set -eu
mkdir -p private/basis
cp node_modules/three/examples/jsm/libs/basis/basis_transcoder.{wasm,js} private/basis/
cp index.html private/
node_modules/.bin/esbuild preview.mjs --bundle --minify --format=esm --outfile=private/preview.js

#!/usr/bin/env bash
set -euo pipefail
script_dir="$(cd "$(dirname "$0")" && pwd)"
dest="${1:?destination outside published checkout required}"
mkdir -p "$dest"; cd "$dest"; dest="$PWD"
curl -fL https://codeload.github.com/olatunde85/3d-gen/tar.gz/69d3229cba7641ff6217652ea7afafa82d6ed548 -o ara.tgz
echo 'b0d3b12ae6a50c0393ad7c5d850b386136bcdf00661e5f294951f5ee92038ee8  ara.tgz' | sha256sum -c
mkdir -p ara; tar -xzf ara.tgz --strip-components=1 -C ara; cd ara
mkdir -p vendor/dl vendor/sys
git clone --filter=blob:none --no-checkout https://github.com/makehumancommunity/makehuman.git vendor/mh
git -C vendor/mh sparse-checkout init --cone
git -C vendor/mh sparse-checkout set makehuman/data
git -C vendor/mh checkout a8bc2d54ff0ac92e78ff71431b1023eda42bf482
curl -fL https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip -o vendor/dl/sys.zip
echo 'b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107  vendor/dl/sys.zip' | sha256sum -c
unzip -q vendor/dl/sys.zip -d vendor/sys
npm ci --cache "$dest/npm-cache" --ignore-scripts --no-audit --no-fund
patch -p1 < "$script_dir/v86-makehuman-selected-assets.patch"
node --import tsx scripts/build-assets.ts
cp "$script_dir/v86-makehuman-civilian-export.ts" scripts/shanghai-civilian-export.ts
node --import tsx scripts/shanghai-civilian-export.ts "$PWD/civilian-pilot"
python "$script_dir/v86-audit-civilian-glb.py" "$PWD/civilian-pilot" "$PWD/vendor/sys" "$PWD/public/assets"

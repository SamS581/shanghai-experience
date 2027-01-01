#!/usr/bin/env bash
set -euo pipefail
dst="${1:-.tools/ktx}"
mkdir -p "$dst"
archive="$dst/KTX-Software-4.4.2-Linux-x86_64.tar.bz2"
curl -fLsS --retry 2 'https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Linux-x86_64.tar.bz2' -o "$archive"
echo "a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245  $archive" | sha256sum --check
tar -xjf "$archive" -C "$dst"
"$dst/KTX-Software-4.4.2-Linux-x86_64/bin/toktx" --version

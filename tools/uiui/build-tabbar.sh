#!/bin/bash
# Build the same web backend as KitGallery. The pinned SDK is installed by
# IPR's Scripts/fetch-emsdk.py. No gallery application or wallpaper is shipped.
set -euo pipefail
u=$(realpath "$1")
i=$(realpath "$2")
here=$(cd "$(dirname "$0")" && pwd)
out="$here/../../scripts/vendor/uiui"
test "$(git -C "$u" rev-parse HEAD)" = cc7b613f82dde62bb85c1a22a30fcf6f7c1825db
test "$(git -C "$i" rev-parse HEAD)" = 76ece46c9291313af4d88670a339e20ab226c6bd
# Refuse to package local changes under the pinned upstream revision.
git -C "$u" diff --quiet HEAD --
git -C "$i" diff --quiet HEAD --
export EMSDK="$i/External/emsdk"
export EM_CONFIG="$EMSDK/.emscripten"
export PATH="$EMSDK/upstream/emscripten:$PATH"
build="${3:-$u/.build/SiteTabBar}"
cmake -G Ninja -S "$here" -B "$build" \
  -DCMAKE_TOOLCHAIN_FILE="$EMSDK/upstream/emscripten/cmake/Modules/Platform/Emscripten.cmake" \
  -DCMAKE_BUILD_TYPE=Release "-DCMAKE_CXX_FLAGS_RELEASE=-Os -DNDEBUG" \
  -DUIUI_IPR_SOURCE_DIR="$i" -DUIUI_SOURCE_DIR="$u"
cmake --build "$build" --target tabbar --parallel "${JOBS:-3}"
install -m 644 "$build/tabbar.js" "$build/tabbar.wasm" "$out/"
cat "$u/THIRD_PARTY_NOTICES.md" "$i/THIRD_PARTY_NOTICES.md" "$EMSDK/upstream/emscripten/LICENSE" |
  sed 's/[[:space:]]*$//; ${/^[[:space:]]*$/d;}' > "$out/WEB-NOTICES.txt"

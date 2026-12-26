#!/bin/bash
# Usage: CXX=clang++-19 SYSROOT=/usr ./build.sh /path/to/UiUi /path/to/IPR
set -eu
u=$(realpath "$1")
i=$(realpath "$2")
here=$(cd "$(dirname "$0")" && pwd)
out="$here/../../scripts/vendor/uiui"
test "$(git -C "$u" rev-parse HEAD)" = cc7b613f82dde62bb85c1a22a30fcf6f7c1825db
test "$(git -C "$i" rev-parse HEAD)" = 76ece46c9291313af4d88670a339e20ab226c6bd
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
# Single-threaded WASI: omit scene graph and threading code, keep upstream
# filter configuration functions. The two spring arguments never alias.
mkdir -p UiUi/Animation
mkdir -p Scene
# No layer tree exists in this host. Omit the unused RTTI-based layer lookup.
sed 's/return index < layers.size() ? std::dynamic_pointer_cast<Model>(layers\[index\]) : nullptr;/return nullptr;/' "$i/Source/Core/Scene/Filter.h" >Scene/Filter.h
sed 's/throw std::invalid_argument(.*);/__builtin_trap();/' "$u/include/UiUi/Animation/Spring.h" >UiUi/Animation/Spring.h
{
  echo 'namespace uiui::detail::glass {'
  sed -n '/^void applyBackground/,/^void applyHighlight/{ /^void applyHighlight/!p; }' "$u/Source/Glass/GlassLayers/GlassLayers.cpp"
  echo '}'
} >apply.inc
"${CXX:-clang++-19}" --target=wasm32-wasi --sysroot="${SYSROOT:-/usr}" -std=c++20 -Oz -flto -fvisibility=hidden -fwhole-program-vtables -fno-exceptions \
  -I. -I"$u" -I"$u/include" -I"$i/Source/Core" -I"$i/Source/Clipper2/include" \
  "$here/bridge.cpp" "$u/Source/Animation/Spring.cpp" "$u/Source/Glass/GlassMaterialProvider/GlassMaterialProvider.cpp" \
  "$i/Source/Core/Scene/GlassBackgroundFilter.cpp" "$i/Source/Core/Rendering/"{GlassBackgroundRender,GlassForegroundRender,BlurKernel}.cpp \
  -nostartfiles -Wl,--no-entry,--export=spring,--export=material,--export=content,--strip-all -o "$out/glass.wasm"
cat "$i/Source/Platform/WebGL/Shaders/"{Common,Sampling,SDFElement,SDFEffect,Glass}.glsl >"$out/glass.glsl"
cat "$u/LICENSE" "$u/Documentation/Licenses/Respring.txt" "$i/LICENSE" >"$out/LICENSE.txt"

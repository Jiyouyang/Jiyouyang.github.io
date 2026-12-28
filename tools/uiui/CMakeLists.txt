cmake_minimum_required(VERSION 3.22)
project(SiteTabBar LANGUAGES C CXX)
set(UIUI_BUILD_TESTS OFF CACHE BOOL "")
set(UIUI_BUILD_WEB ON CACHE BOOL "")
set(UIUI_BUILD_SYSTEM_RESOURCES OFF CACHE BOOL "")
set(IPR_WEBGL ON CACHE BOOL "")
set(IPR_WEBGPU OFF CACHE BOOL "")
add_subdirectory("${UIUI_SOURCE_DIR}" UiUi EXCLUDE_FROM_ALL)
# The same browser host and back end as KitGalleryWeb, without gallery pages.
target_precompile_headers(UiUi PRIVATE <UiUi/Views/View/View.h> <memory> <vector> <unordered_map> <algorithm> <cmath>)
# ImageDecoder has an upstream per-file -O2 override incompatible with the -Os PCH.
set_source_files_properties("${UIUI_SOURCE_DIR}/Platform/Web/Images/ImageDecoder.cpp" TARGET_DIRECTORY UiUi PROPERTIES SKIP_PRECOMPILE_HEADERS ON)
target_precompile_headers(IPRCore PRIVATE <memory> <vector> <unordered_map> <algorithm> <cmath>)
target_precompile_headers(IPRWebGL PRIVATE <memory> <vector> <unordered_map> <algorithm> <cmath>)
add_executable(tabbar tabbar.cpp controls.cpp "${UIUI_SOURCE_DIR}/KitGallery/Web/Drawing/GalleryCanvas.cpp")
target_include_directories(tabbar PRIVATE "${UIUI_SOURCE_DIR}")
target_link_libraries(tabbar PRIVATE UiUi::Web)
set_target_properties(tabbar PROPERTIES SUFFIX ".js" CXX_EXTENSIONS OFF)
target_link_options(tabbar PRIVATE
    -sENVIRONMENT=web -sALLOW_MEMORY_GROWTH=1 -sFILESYSTEM=0 -sSTACK_SIZE=4MB
    -sMODULARIZE=1 -sEXPORT_ES6=1 -sEXPORTED_RUNTIME_METHODS=UTF8ToString,stringToUTF8,HEAPU8
    -Wl,--strip-all)

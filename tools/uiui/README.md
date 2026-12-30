# UiUi 与 IPR 网页适配

对照 [UIKit Gallery](https://uikit.even.how/) 的 Tab Bar、Segmented Control 和 Liquid Lens。网页仍使用自己的链接、布局、字体、主题色及无障碍按钮，手机底栏与按压反馈直接编译上游控件及其 WebGL 2 运行时。未打包示例站页面或壁纸。

## 从源码重建

底栏和按钮共用的运行时需要 Python 3、CMake、Ninja 和 IPR 指定的 Emscripten SDK。轻量回退路径另用包含 wasm32-wasi 目标、libc++、wasi-libc、compiler-rt 和 wasm-ld 的 Clang 19 工具链。在项目根目录执行下列命令。两个上游目录请使用干净的检出。

```sh
git clone https://github.com/ktiays/UiUi.git ../UiUi
git -C ../UiUi checkout --detach cc7b613f82dde62bb85c1a22a30fcf6f7c1825db
git clone https://github.com/ktiays/IPR.git ../IPR
git -C ../IPR checkout --detach 76ece46c9291313af4d88670a339e20ab226c6bd
python3 ../IPR/Scripts/fetch-emsdk.py
tools/uiui/build-tabbar.sh ../UiUi ../IPR
# 仅在需要重建轻量引擎时执行下一行
CXX=clang++-19 SYSROOT=/usr tools/uiui/build.sh ../UiUi ../IPR
```

脚本核对版本，把结果写至 [scripts/vendor/uiui](../../scripts/vendor/uiui/)。更新上游时一并核对 UiUi 引用的 IPR 版本、MIT 许可（含 Respring）、着色器顺序、GlassVariant 枚举和 std140 字段偏移。在本机静态服务器上运行 `node tests/ipr-render.cjs http://127.0.0.1:8235`。变更资源时同步更新动态导入、资源请求和 sw.js 的版本，再生成独立版。

## 手机底栏

- [build-tabbar.sh](build-tabbar.sh) 和 [CMakeLists.txt](CMakeLists.txt) 使用 UiUi 自己的构建目标 `UiUi::Web` 和 KitGallery 的 `GalleryCanvas.cpp`。第三个参数可指定构建缓存目录，`JOBS` 设置并行数。安装 `tabbar.js`、`tabbar.wasm` 和 `WEB-NOTICES.txt`，保留同目录的 MIT 许可。更新版本需同步核查第三方许可。生成文件不手改。
- [tabbar.cpp](tabbar.cpp) 创建上游 `uiui::TabBar` 并接到 `CanvasHost`。源代码可追溯到 [TabBar](https://github.com/ktiays/UiUi/blob/cc7b613f82dde62bb85c1a22a30fcf6f7c1825db/Source/Views/TabBar/TabBar.cpp) 和 [TabBarDemo](https://github.com/ktiays/UiUi/blob/cc7b613f82dde62bb85c1a22a30fcf6f7c1825db/KitGallery/Darwin/KitGallery/Components/TabBar/TabBarDemo.cpp)。保留上游材质、透镜、选中图层、手势动画和 IPR 合成流程。站点提供四个模板、主题色和背景。
- [uiui-tabbar.js](../../scripts/uiui-tabbar.js) 用同源 iframe 隔离 CanvasHost 的整页事件监听。它转发手势，按上游返回的底板与透镜范围裁切画布，成功显示时标记 `.jy-dock[data-uiui-bar]`。真实按钮始终控制点击、键盘和页面切换。宿主必须绝对定位、不能拦截指针或进入键盘焦点。WebKit 可能把触摸交给嵌入的画布，按钮必须位于画布上层，同时禁用帧内指针命中。按真实按钮与上游四个 itemViews 的中心映射位置，不要把底栏总宽简单等分。禁止仅凭根节点的引擎标记隐藏网页按钮内容。
- 浏览器不能把任意网页直接作为 GPU 纹理。按底栏覆盖区域重绘可见底色、边框、文字和同源图片，跳过输入框、跨域图片、视频和其他画布。渐变、伪元素及多行文字不会逐像素还原。滚动期间保留最近的原生画面，停下 150 毫秒后更新局部纹理。页面恢复和底栏重新出现时主动同步选中项、背景和裁切范围。不要在等背景时移除 `data-uiui-bar`，空闲的画布可能直到下次点按才绘制。示例站的海浪壁纸与本站的资源列表透光颜色不同。

## 其他按钮与选择控件

- [controls.cpp](controls.cpp) 和底栏一起编入 tabbar.wasm。由 tabbar.cpp 根据宿主选择入口。等宽单行选项用上游 SegmentedControl，模考复选框用 Switch。图标按钮以系统 Button 为内容，和普通操作、分类及不等宽选项共用 TabBar 的 LiquidLensStyle::Large，按 TabBar::updateMaterial 将宽高各增加 16 点。分段选择和开关转发指针给 UiUi，网页负责最终状态和操作。
- [uiui-controls.js](../../scripts/uiui-controls.js) 复用一个独立的 CanvasHost，手机先让底栏就绪。按压时复用底栏的 paintPage，在局部低分辨率画布中柔化背景。分开绘制清晰的文字、图标和相邻选项。相同行的按钮共用一块画布，jy_move_lens 按触点更新中心，按相邻两项实际宽度插值。跨行时重新建立那一排的模板，超过画布宽度限制时只绘制当前按钮。避免读取输入内容、外部图片或整页截图。渐变、伪元素及多行文本与原网页可能有差异。WebKit 需要保留画面缓冲，并在 IPR 最终翻转拷贝前重新绑定读取缓冲，否则连续按不同按钮可能显示黑块。
- 有首帧后才隐藏对应的网页透镜。弹窗内使用手动弹出层将画布提升到弹窗上方，不能移动 iframe 到另一父节点，否则会重启运行时。画布与背景均不拦截点击。滚动、失焦、取消和偏好切换应清除临时反馈。静止状态保留网页控件，图标按键也只在按住时抬起，不为每个按钮常驻一份渲染器。
- 用 `node tests/native-controls.cjs http://127.0.0.1:8235` 检查拖动对齐、按压像素、弹窗开关和清理，末尾加 `webkit` 复查 WebKit。追加 `chromium mobile` 或 `webkit mobile` 检查手机设置与底栏连续操作。需同时检查底栏与下面的轻量回退。

## 卡片、开关与渲染恢复

- 卡片和列表项的链接负责操作，图标负责呈现。给 `uiui-controls.js` 的 `rows` 与 `emblem` 补充对应选择器即可复用 `LiquidLensStyle::Large`。图标没有可见尺寸时跳过。不要把整张多行卡片、搜索输入框或表单值交给画布。精选图标的投影空间取卡片上缘至标题上缘，窄屏要检查四种语言。网页图标仅在透镜实际显示时隐藏，拖走链接、页面失焦或中断要清除标记。WebKit 拖动链接时可能省略 pointerup，下一次鼠标按下还可能只触发 mousedown。先在 dragstart 清理，再只为漏掉 pointerdown 的链接补画按压反馈，不能补发点击。
- 模考开关保留真实复选框。按住时由 UiUi Switch 处理指针轨迹，横拖放开时由网页按落点选定开关状态。状态改变才触发一次 click，拦截随后重复的指针点击，保留轻点、标签和空格键。没有图形加速时仍然可以拖动网页滑块。
- 底栏和按钮的画布分别监听 `webglcontextlost`，立即恢复网页图文和命中区域。每个宿主在前台只自动重试一次，切回前台时再检查，避免图形资源不足时反复重建。不要在正常滚动时重建底栏。
- 用 `node tests/glass-surfaces.cjs http://127.0.0.1:8235` 验证窄屏卡片、搜索与收藏、模拟底栏渲染中断、开关落点和单次提交。末尾加 `webkit` 检查 WebKit，原生触摸事件的取消用 Chromium 复测。

## 玻璃面板和回退

- [bridge.cpp](bridge.cpp) 输出 spring、material、content。使用 UiUi 的 Spring、GlassMaterialProvider 和 GlassLayers 的滤镜配置函数，调用 IPR 构造背景和前景参数块。返回值指向可复用的静态缓冲区，下一次调用前读取或上传。构建脚本仅在临时目录裁掉无场景树时用不到的 RTTI 查询，并将弹簧入参别名异常改为陷阱。调用端传入独立变量，无文件系统访问。
- [ipr-webgl.js](../../scripts/ipr-webgl.js) 负责面板位移图与小控件边缘。Chromium 的主面板单独测量，重复卡片、长条、按钮和图标共用四张归一化 SVG 位移图。减少动态效果或关闭时卸下滤镜并清空根节点引用。WebKit 的网页回退使用系统模糊。底栏原版组件与这条轻量路径分开维护。
- [uiui-glass.js](../../scripts/uiui-glass.js) 在开启材质且允许动效时初始化引擎。`data-uiui-engine` 的 `ipr-webgl2`、`wasm`、`css` 分别表示轻量 WebGL、仅弹簧和材质、网页回退。底栏运行时加载失败仍可导航。主站及玻璃版的离线清单包含两套资源，无玻璃版不加载这些资源。
- 用 `node tests/dock-startup.cjs http://127.0.0.1:8235` 检查慢加载、无触摸启动、刷新、滚动、页面恢复和加载期切换。末尾加 `webkit` 可复测 WebKit。
- 用 `tests/ipr-render.cjs` 检查真实像素、拖动和回退，传第二个参数 `webkit` 复查 WebKit。在新浏览器上还应运行 `dock-swipe.cjs` 和 `dock-tap.cjs`，覆盖手势取消、连续点按及样式缺失。

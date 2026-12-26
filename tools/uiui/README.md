# UiUi 与 IPR 网页适配

对照 [UIKit Gallery](https://uikit.even.how/) 的 Tab Bar、Segmented Control 和 Liquid Lens。网页仍使用自己的链接、布局、字体、主题色及无障碍按钮，未打包示例站、壁纸或整套应用运行时。

## 从源码重建

使用包含 wasm32-wasi 目标、libc++、wasi-libc、compiler-rt 和 wasm-ld 的 Clang 19 工具链。在项目根目录执行下列命令。两个上游目录请使用干净的检出。

```sh
git clone https://github.com/ktiays/UiUi.git ../UiUi
git -C ../UiUi checkout --detach cc7b613f82dde62bb85c1a22a30fcf6f7c1825db
git clone https://github.com/ktiays/IPR.git ../IPR
git -C ../IPR checkout --detach 76ece46c9291313af4d88670a339e20ab226c6bd
CXX=clang++-19 SYSROOT=/usr tools/uiui/build.sh ../UiUi ../IPR
```

脚本核对版本，把结果写至 [scripts/vendor/uiui](../../scripts/vendor/uiui/)。更新上游时一并核对 UiUi 引用的 IPR 版本、MIT 许可（含 Respring）、着色器顺序、GlassVariant 枚举和 std140 字段偏移。在本机静态服务器上运行 `node tests/ipr-render.cjs http://127.0.0.1:8235`。变更资源时同步更新动态导入、资源请求和 sw.js 的版本，再生成独立版。

## 执行范围

- [bridge.cpp](bridge.cpp) 输出 spring、material、content。使用 UiUi 的 Spring、GlassMaterialProvider 和 GlassLayers 的滤镜配置函数，调用 IPR 构造背景和前景参数块。返回值指向可复用的静态缓冲区，下一次调用前读取或上传。构建脚本仅在临时目录裁掉无场景树时用不到的 RTTI 查询，并将弹簧入参别名异常改为陷阱。调用端传入独立变量，无文件系统访问。
- [ipr-webgl.js](../../scripts/ipr-webgl.js) 使用一个 WebGL 2 上下文。IPR 的 SDF（有符号距离场）给出圆角边缘的距离和朝向，背景通道负责边缘光影，前景通道折射底栏图标与文字。底栏按钮一直留在页面，画布无点击区域。仅在绘制成功后隐藏原字形，松手、取消和丢失上下文时恢复。
- 普通网页无法把任意实时 DOM 背景直接当作着色器纹理。浏览器负责背后页面的合成与模糊，着色器背景通道扣除中性底色。Chromium 还在尺寸变化时用 IPR 生成静态面板的 SVG 位移图，交互期间使用等价的 CPU 位移公式，避免读回移动画布。WebKit 使用系统背景模糊。两者与示例站的全画布渲染存在差异。
- [uiui-glass.js](../../scripts/uiui-glass.js) 在开启材质且允许动效时初始化引擎。根元素 data-uiui-engine 显示初始化结果。ipr-webgl2 表示 WebGL 就绪，wasm 表示仍在用原生弹簧和材质参数，css 表示使用网页回退。没有初始化时该属性可缺省。无玻璃版不加载这组脚本和离线资源。

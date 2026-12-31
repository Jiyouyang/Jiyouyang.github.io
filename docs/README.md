# 仓库维护导航

[项目首页](../README.md) · [现行交接规则](../CODEX_HANDOFF.md) · [回滚说明](ROLLBACK.md) · [交接文档整理说明](HANDOFF_SIMPLIFICATION.md)

[2026-12-31 全站设计检查、23 个技能的适用范围与回归方法](site-audit-2026-12-31.md)

## 按任务找文件

| 要做的事 | 先看这里 | 需要一并检查 |
| --- | --- | --- |
| 增改资源与搜索别名 | [资源目录](../scripts/resource-catalog.js) | 17 项首页资源、200 项专区入口。四语言同步，旧静态卡片同步原页面文案，新分组由[专区脚本](../scripts/catalog-sections.js)生成 |
| 调整首页与公告 | [首页](../index.html) · [首页脚本](../scripts/app.js) | 首屏保留 Oyama HRT Tracker 和「浏览资源」两个按钮，外链与资源目录一致。下方列表按 `home` 筛选。公告在 `announcements`，最新在前 |
| 搜索、收藏、复制、返回位置 | [资源交互](../scripts/library-experience.js) · [卡片样式](../styles/library-experience.css) | 搜索别名、排序、禁用存储、窄屏长标题与操作按钮 |
| 手机、折叠屏与平板 | [窗口与输入方式](../CODEX_HANDOFF.md#窗口与输入方式) · [共享样式](../styles/themes/shared.css) · [面板交互](../scripts/theme-effects.js) | 检查底栏、触控范围、转屏返回与分屏布局。 |
| 平台切换与导航 | [卡片控件](../styles/card-controls.css) · [层级导航](../scripts/breadcrumbs.js) | 触屏、键盘、复制目标和版本内跳转 |
| 外观与设置 | [主题偏好](../scripts/site-style.js) · [设置样式](../styles/site-style.css) · [主题目录](../styles/themes/) | [JY//OS 普通样式](../styles/themes/jyos/normal.css)、[玻璃材质](../styles/themes/liquid-glass.css)、[玻璃手势](../scripts/uiui-glass.js)、[UiUi 底栏](../scripts/uiui-tabbar.js)、[面板与小控件绘制](../scripts/ipr-webgl.js)、[引擎构建](../tools/uiui/README.md)和[共享交互](../scripts/theme-effects.js)分开维护 |
| 日语工具 | [成绩与错题](../scripts/japanese-exams.js) · [估分](../scripts/jlpt-score.js) | 实际分、估算分、缺失值和本地导入导出 |
| 离线与安装 | [离线缓存](../sw.js) · [应用清单](../site.webmanifest) | 新增或移除页面时同步离线清单。三个版本各有独立缓存范围 |

根目录 HTML 文件名是公开网址的一部分。各页对应脚本见[交接文档第 2 节](../CODEX_HANDOFF.md#28-个正式页面)。[旧版源码](../archive/legacy/)仅作存档。[维护历史](history/)按日期查阅，现行要求以交接文档为准。

## 主题素材与来源

- [哥伦比娅](../assets/themes/columbina/README.md)使用本地图片。[芙宁娜](../assets/themes/furina/README.md)优先加载远端图，并保留本地备用图。两者都在选中后加载。
- [MTF 跨性别](../assets/themes/mtf/README.md)使用本地旗帜素材，加载失败时以样式绘制横纹。这三套主题均支持分档调整背景浓度。
- [网站图标](../assets/site-cover.jpg)用于浏览器和主屏幕。[后备字体与许可](../assets/fonts/)用于缺少 Apple 字符的设备。

## 生成与验证

编辑前按交接文档核验远端备份。只改根目录源码，保留 `.nojekyll`。不要直接编辑 [液态玻璃版](../liquid-glass/) 和 [无玻璃版](../no-glass/) 的生成文件。

在仓库根目录使用 Python 3。第一条只读检查，发现差异会列出路径并返回失败。第二条在临时目录验证生成工具，第三条启动本地预览。

```sh
python tools/build-editions.py --check
python tests/build-editions.py
python -m http.server 8000 --bind 127.0.0.1
```

修改源码后，运行 `python tools/build-editions.py` 生成两版，再执行 `--check` 和 `git diff --check`。检查结果只说明生成文件与源码一致，页面功能另测。

| 验证范围 | 测试文件 |
| --- | --- |
| 触控与窗口 | [iPad Pro](../tests/ipad-layout.cjs) · [折叠屏](../tests/foldable-layout.cjs) · [手机无障碍](../tests/mobile-accessibility.cjs) |
| 共享交互与资源 | [搜索和平台动效](../tests/search-platform-motion.cjs) · [搜索去向](../tests/search-destinations.cjs) · [跨主题交互](../tests/shared-interactions.cjs) · [资源库](../tests/library-experience.cjs) |
| 主题与控件 | [手机底栏动效](../tests/dock-motion.cjs) · [材质开关](../tests/theme-material.cjs) · [引擎渲染与回退](../tests/ipr-render.cjs) · [滑块位置](../tests/slider-geometry.cjs) |
| 主题素材 | [哥伦比娅](../tests/columbina-art.cjs) · [芙宁娜](../tests/furina-art.cjs) · [MTF](../tests/mtf-theme.cjs) |
| 缓存异常 | [离线回退](../tests/offline-fallback.cjs) |

浏览器测试需要 Node.js、Playwright 和 Chromium。保持预览服务运行，在另一终端执行例如 `node tests/theme-material.cjs http://127.0.0.1:8000`。完整命令、参数和历史依赖见[交接文档第 7 节](../CODEX_HANDOFF.md#按改动选择测试)。

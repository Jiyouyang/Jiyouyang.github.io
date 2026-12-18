# Jiyouyang · 资源导航

[打开网站](https://jiyouyang.github.io/) · [液态玻璃版](https://jiyouyang.github.io/liquid-glass/) · [无玻璃版](https://jiyouyang.github.io/no-glass/) · [维护指南](docs/README.md)

从 16 个首页入口进入学习、工具、游戏和开发资源。想直接找某个工具，可以点「搜索」或按 `Ctrl / ⌘ + K`，试试输入「投屏」找 scrcpy，或输入「音调」找 OJAD。

## 按用途浏览

| 专区 | 常用入口 |
| --- | --- |
| [日语学习](https://jiyouyang.github.io/japanese.html) | [N5–N1 模考估分](https://jiyouyang.github.io/jlpt-score.html) · [成绩与错题追踪](https://jiyouyang.github.io/japanese-mock-exams.html) · 词典、听力与日本留学 |
| [电脑工具](https://jiyouyang.github.io/computer-tools.html) | [Windows](https://jiyouyang.github.io/computer-tools-windows.html) · [Mac](https://jiyouyang.github.io/computer-tools-mac.html) · [通用工具](https://jiyouyang.github.io/computer-tools-common.html) |
| [手机工具](https://jiyouyang.github.io/phone-tools.html) | [iOS](https://jiyouyang.github.io/phone-tools-ios.html) · [Android](https://jiyouyang.github.io/phone-tools-android.html) |
| [游戏资料与工具](https://jiyouyang.github.io/game-resources.html) | [Minecraft](https://jiyouyang.github.io/minecraft.html) · [原神](https://jiyouyang.github.io/genshin.html) · [星穹铁道](https://jiyouyang.github.io/hsr.html) · [绝区零](https://jiyouyang.github.io/zzz.html) · [终末地](https://jiyouyang.github.io/endfield.html) |
| [开发资源](https://jiyouyang.github.io/dev-resources.html) | 网页开发、设计素材、无障碍测试与 [AI 资源](https://jiyouyang.github.io/dev-resources.html#ai) |

## 使用提示

- **查找与收藏**　搜索结果会标明「站内工具」「资源专区」「外部官网」等去向。首页可筛选分类、切换大卡片或紧凑列表。点星标收藏，在「常用」里排序。下载页可横滑或用方向键切换平台，复制链接会跟随当前选择。
- **外观与语言**　手机从底栏右侧进入设置，桌面从顶栏进入。默认风格是 JY//OS，另有经典、科技、黑金典藏、哥伦比娅、芙宁娜、MTF 跨性别和纸间 Folio。支持五种配色，浅色、深色或跟随系统，以及简中、繁中、英语、日语。
- **纸间 Folio**　在设置的风格列表末尾选择。首页有封面、常用、精选和全部资源四章。封面插画支持左右滑动、鼠标拖动或点击箭头，键盘聚焦箭头后可用左右键翻阅。章节可用浏览器前进、后退，收藏跨主题共用。
- **玻璃材质**　主站和液态玻璃版都默认关闭。可在设置中开启「玻璃材质（Beta）」，浏览器会按版本和主题分别记住选择。开启后可以在手机底栏左右拖动滑块，松手切换页面，也可以直接点按。支持 WebGL 2 时，手机底栏、下载平台和桌面设置的滑块使用 [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) 的透镜效果。首页分类、资源布局、手机搜索分类和设置选项也有玻璃反馈。按住首页分类左右拖动，松手切换。无玻璃版省去开关和对应特效。
- **学习记录**　追踪页公开展示两轮 N2 模考。实际分和估算分分开记录。自己添加的记录、收藏与偏好保存在当前浏览器，换设备前可将模考记录导出为 JSON 文件。
- **离线浏览**　每个版本首次联网并完成缓存后，可离线打开该版本的 28 个站内页面。外部网站和游戏下载仍需联网。

## 参与维护

网站使用 HTML、CSS 和原生 JavaScript，由 GitHub Pages 从 `main` 根目录发布。先读 [AGENTS.md](AGENTS.md) 和[交接文档](CODEX_HANDOFF.md)，再按[文件分工和验证步骤](docs/README.md)操作。

根目录页面是源文件，两个独立版由同一份源码生成。只想检查它们是否同步时，在仓库根目录运行以下命令，不会改写文件。

```sh
python tools/build-editions.py --check
```

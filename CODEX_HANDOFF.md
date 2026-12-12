# CODEX 项目交接文档

> 更新：2026-12-12 · 仓库：`Jiyouyang/Jiyouyang.github.io` · 分支：`main`
> 网站：https://jiyouyang.github.io/ · 最近网站更新：移除 JY//OS 手机底栏按钮白光

本文集中保存现行规则、网站现状和维护入口。2026-11-11 精简前的全文[原样归档](docs/history/CODEX_HANDOFF-2026-11-11-original.md)；[该次整理说明](docs/HANDOFF_SIMPLIFICATION.md)。历史方案若已被后续要求取代，只作追溯，不按旧记录恢复网站。

## 1. 强制维护流程

### 用户上传的部署原包

1. “原包”指用户当次发来、要求部署的代码压缩包。以该包为对照，尽量原样保留全部内容，包括新设计理念、布局、视觉、文案、动效、交互细节、资源和代码实现。
2. 为完整接入原包，仅调整原有仓库的入口、数据、主题接线或其他兼容代码时，可直接执行。已确认的错误可直接修复；交付时说明错误、修复及验证。
3. 拟改变原包的内容、设计理念、主题外观、交互方式或动效（包括时长、缓动与触发条件）时，无论改动大小，先逐项说明原内容、拟改内容、原因和影响，经用户确认再改；实施中新增的此类差异也须另行确认。
4. 判断依据是部署后对原包内容和体验的实际影响。即使只改仓库里的 CSS 或脚本，只要会改变原包的设计选择（例如把入场动画变短），也须执行第 3 条。对于已复现的故障，若修复同时需要重新选择视觉或交互方案，先请用户确认该设计差异。
5. 四语言、移动端和多主题适配优先复用现有仓库代码。本次 JY//OS 是新访客默认主题，尊重已有访客保存的选择；各主题共享适用于当前页面的交互。优先保留各主题原有入口与按钮，新增控件沿用当前主题的配色、字体和圆角；JY//OS 原有实现作为对照。其他六套主题共享按压、悬停、滑动、页面进退和下载反馈，各自使用当前主题的颜色与造型。JY//OS 保留原有切角卡片、网格、首页 HUD 与宽屏拼接布局。其他六套主题共用适用的卡片排列及状态信息，并用自己的控件造型、字体与配色显示。「玻璃材质（Beta）」用于公告、状态面板和设置。
6. 交付时说明发现的问题、具体改动、涉及文件、验证结果与线上版本。核验结论写明对照范围，例如卡片动画 CSS 的逐字节比对、浏览器模拟视口或真机测试。
7. 主站与液态玻璃版的七套主题均沿用原有玻璃材质开关，默认关闭，并在各版本、各主题分别记住手动选择；无玻璃版省去开关。适配新包时沿用这一开关规则。玻璃包的材质、透明度、模糊、折射、边缘高光及其鼠标或滚动动效，依照原包的主题和玻璃状态限定接入。凡是与玻璃材质无关且适合共用的功能或体验改动，包括点击、滑动、反馈、界面动效、手势、页面过渡、导航、可读性与其他体验细节，都接入共享源并适配到七套主题及玻璃开启、关闭和无玻璃版。各主题沿用自己的配色和专属设计。混合包逐项核验作用范围。

### 修改前完整备份

1. 先读本文，核对当前分支、工作区和 GitHub `main`；不依据聊天记忆覆盖较新内容。任何代码、页面、文案、翻译、设计、链接、配置、部署或文档改动，均须先备份再编辑。同一轮追加新的独立改动也要另备份。
2. 备份完整仓库，而非只备份本次文件。干净工作区以核对后的基线提交建立 GitHub 分支 `backup/pre-change-YYYY-MM-DD_HH-mm-ss_UTC` 和带注释标签 `backup-YYYY-MM-DD_HH-mm-ss_UTC`；两者时间相同、精确到秒，不覆盖或复用旧备份。
3. 有未提交或未跟踪项目文件时，先用不覆盖工作区的独立快照把它们纳入 GitHub；不能把 HEAD 当作全部内容。范围不明或无法安全上传就暂停并说明，不丢弃、重置或擅自混入用户修改。
4. 编辑前核验远端分支和标签均存在、均指向同一完整基线。带注释标签须检查剥离后的提交 SHA（`^{}`），不是标签对象 SHA。任一项未核验成功，不编辑、不声称备份完成。
5. 标签须出现在 **Releases → Tags**，提供 GitHub 自动生成的 ZIP / tar.gz，参照 `pre-visual-upgrade-20261011`；无另行要求不必额外创建 Release 或重复上传压缩包。
6. 本次更新记录写明备份 UTC 时间、分支、标签和基线 SHA；保留全部旧备份。

### “滚回上一个版本”的边界

- 默认只恢复实际网站文件：正式 HTML、运行中的 CSS/JS、网站图片/图标、PWA 和确有必要的发布配置。先核对目标版本和文件清单，再逐项恢复；禁止对根目录无差别恢复或硬重置。
- `CODEX_HANDOFF.md`、`README.md`、`docs/ROLLBACK.md`、测试/维护脚本及其他文档保留最新版，备份分支/标签也保留；用途不明先查证。只有用户明确点名要求时才回退相应文档。
- 从备份恢复为新提交，不强制推送覆盖历史。向当前交接文档追加原因、目标、范围、备份和验证，不以旧文档覆盖现行规则。历史操作参考 [ROLLBACK.md](docs/ROLLBACK.md)，不可照搬旧路径清单。

### 完成、公告与发布

- 每次完成用户要求的功能、文案、翻译、视觉、交互、链接或部署调整，在同一提交更新本文，记录需求、实现、文件、验证、遗留问题和新决策；涉及入口变化时同步 README、首页简介及资源目录。
- 网站更新同时向 `scripts/app.js` 的 `announcements` 加一条四语言简要记录，最新在前，除非用户明确不记录。仅改文档、不改变网站内容/外观/交互的文件整理，或删除、修改公告本身，不再额外生成公告；删除公告按 `id` 移除。
- 验证与风险相称后提交并发布到 `main`，除非用户明确只在本地保存。修改运行资源时递增相应 HTML 的 `?v=`；推送后核验 Pages 实际页面，不只看本地或构建成功。

### 每次网站改动的三点交付说明

此要求适用于本仓库在任何对话中的工作。每次交付 Bug 修复、功能、样式、内容、部署或维护改动时，包括只交付本地预览的情况，最终答复须逐项交代以下三点，并保留现有的文件、验证结果与上线状态说明。

1. **为什么会出现这个 Bug？** 说明触发条件、受影响的范围以及查到的根因。根因未定位时，写明已确认的现象、证据和待验证的判断。普通改动写清楚需求和改动前的具体情况。
2. **这次修改的原理是什么？** 说明从哪里入手、关键逻辑或布局如何变化，以及这些改动为何能解决问题或满足需求。涉及多个独立问题时，分别对应各自的原因和修改。
3. **如何防止类似问题再次出现？** 写明已落实的防回归措施及验证范围，比如回归用例、共享逻辑或发布校验。把已落实的措施与尚待执行的事项分别写清楚，并注明仍未覆盖的场景。

三点说明同时遵循以下写法。修复、调整和新增功能均适用。

- **用通俗中文解释。** 假设用户没有编程基础。先讲用户能观察到的行为，再讲背后的原因和处理方式。需要使用专业术语时，随文解释它在这次改动中的具体含义。必要时，用贴近实际问题的生活例子帮助理解。
- **说明每个改动文件的作用。** 给出文件名或链接，说明它负责什么、这次改了什么，以及为什么需要改它。多个由同一份源文件自动生成、改动相同的文件可以按版本或用途合并说明，写清它们对应的源文件和作用。
- **交代测试和亲自验收的办法。** 列出实际执行的检查及各项结果，注明尚未验证的设备、浏览器或使用场景，以及相关的剩余风险。给出正确的线上或预览入口、用户可以照做的操作步骤和每一步的预期结果。文档类改动可指向对应文件和章节供核对。
- **新增功能补充三个方面。** 说明用户进行操作后功能如何运行、为什么选择这套实现方式，以及后续维护时应改哪些源文件、要保留哪些重要行为。根据功能如实交代涉及的依赖、限制或需要复查的场景。

新对话从仓库根目录的 [AGENTS.md](AGENTS.md) 进入本文，沿用同一交付要求。

## 2. 项目定位与文件入口

纯静态 HTML/CSS/原生 JavaScript，无框架、后端或账户同步；GitHub Pages 从 `main` 根目录发布，`.nojekyll` 保留。网站只做资源分享，不恢复已移除的博客。正式 HTML 保留根目录 URL；新 JS 放 `scripts/`、共享 CSS 放 `styles/`、维护文档优先放 `docs/`、图片/字体放 `assets/`。

### 28 个正式页面

下表脚本路径均位于 `scripts/`；各页仍维护自身基础样式、翻译、设置和弹窗，不能漏改同类页面。

| HTML | 页面职责 | 对应脚本 |
| --- | --- | --- |
| `index.html` | 首页、筛选、精选、公告与设置 | `app.js` |
| `jlpt-score.html` | N5–N1 模考估分 | `jlpt-score.js` |
| `japanese.html` / `japanese-mock-exams.html` | 日语学习专区 / 模考对比、错题与复习计划 | `japanese-copy.js` / `japanese-study.js` / `japanese-exams.js` |
| `game-resources.html` / `dev-resources.html` | 游戏资料与工具 / 网页开发、图片与 SVG、AI | `catalog-sections.js` / `japanese-study.js`（复用页面设置） |
| `computer-tools.html` / `computer-tools-{windows,mac,common}.html` | 分类入口 / 三个独立电脑工具页面，共 29 张工具卡片 | `catalog-sections.js` / `computer-tools.js` |
| `phone-tools.html` / `phone-tools-{ios,android}.html` | 分类入口 / 两个独立手机工具页面，共 43 张工具卡片 | `catalog-sections.js` / `japanese-study.js`（复用页面设置） |
| `minecraft.html` | 六张 Minecraft 站内入口与五张资料、创作或服务端外链 | `minecraft-hub.js` |
| `minecraft-download.html` | 基岩版 Windows / Android | `minecraft-download.js` |
| `minecraft-china.html` | 国服 Android / iOS / Windows | `minecraft-china.js` |
| `minecraft-mods.html` | CurseForge / Modrinth 渠道 | `minecraft-mods.js` |
| `minecraft-launchers.html` | 官方 / PCL / HMCL | `minecraft-launchers.js` |
| `minecraft-mobile.html` | Java 移动端 Android / iOS | `minecraft-mobile.js` |
| `minecraft-seed.html` | 种子查询双网站，无选项卡 | `minecraft-seed.js` |
| `genshin.html` / `genshin-download.html` | 原神三卡专区 / 国际版三平台 | `genshin.js` / `genshin-download.js` |
| `zzz.html` / `zzz-download.html` | 绝区零三卡专区 / 国际版三平台 | `zzz.js` / `zzz-download.js` |
| `hsr.html` / `hsr-download.html` | 崩铁三卡专区 / 国际版三平台 | `hsr.js` / `hsr-download.js` |
| `endfield.html` / `endfield-download.html` | 终末地三卡专区 / 国际版三平台 | `endfield.js` / `endfield-download.js` |

### 共享文件与缓存

| 文件 | 职责 |
| --- | --- |
| `scripts/resource-catalog.js` | `window.JYCatalog`：16 项首页资源（`home: true`）及 200 项专区入口（含五个工具分类）；四语言、来源、平台、别名 |
| `scripts/catalog-sections.js` | 按目录的 `parent`、`group` 渲染分组外链并同步语言，共用专区卡片和收藏/复制控件 |
| `scripts/library-experience.js` / `styles/library-experience.css` | 收藏/排序、复制及降级、快捷搜索/历史、紧凑列表、返回状态、标签与按压反馈 |
| `scripts/app.js` | 首页字典、公告时间线、目录筛选、原主题/设置逻辑 |
| `styles/card-controls.css` | 共用卡片图区、下载平台/渠道滑块及几何修复 |
| `scripts/site-style.js` / `styles/site-style.css` | 风格设置、有效偏好清理/后退恢复、主题预览 |
| `styles/themes/mecha.css` / `styles/themes/blackgold.css` | 科技 / 黑金典藏独立视觉与设置缩略图 |
| `styles/themes/columbina.css` / `styles/themes/furina.css` | 两角色独立视觉与设置缩略图 |
| `styles/themes/mtf.css` | MTF 旗帜背景、响应式、设置缩略图 |
| `styles/themes/jyos/normal.css` / `styles/themes/classic.css` | JY//OS 普通外观 / 经典缩略图（经典以页面基础样式为底） |
| `styles/themes/shared.css` / `styles/themes/liquid-glass.css` | 共用控件和动效 / 可选玻璃材质 |
| `scripts/theme-effects.js` | 七套主题共用交互，由独立版构建脚本改写内部路由 |
| `assets/themes/{columbina,furina,mtf}/` | 角色图/同字节备用及 MTF 公有领域旗帜；来源、许可、哈希见各目录 README |
| `assets/fonts/` | Apple 字符后备字体、原许可及来源 |
| `assets/site-cover.jpg` / `site.webmanifest` | 网站/桌面图标与 standalone PWA 信息 |
| `archive/legacy/minecraft.js` / `archive/legacy/preview.html` | 已标记遗留、正式页面不引用；只归档，不擅自删除 |
| `README.md` / `docs/ROLLBACK.md` | 项目入口概览 / 历史备份与网站文件回滚说明 |

23 页均加载共享样式和风格脚本。`site-style.js` 在 `<head>`、正文绘制前恢复风格；底部先加载资源目录，再加载增强脚本，最后原页面脚本。运行资源版本以实际引用为准；改哪个运行文件就同步更新所有引用页的版本，新页面也须接入。根目录的页面与共享源码是维护入口。执行 `python tools/build-editions.py` 生成并提交 `liquid-glass/` 与 `no-glass/` 两版；内部链接、清单、离线缓存及其作用域由脚本分别生成。独立版的风格设置脚本版本由 `SHARED_ASSET_VERSION` 控制，列表样式单独使用 `EDITION_LIST_VERSION`。独立版主题交互脚本沿用主站引用版本。无玻璃版离线缓存使用 `NO_GLASS_CACHE_VERSION`，主站和玻璃版使用根 `sw.js` 版本。更新受影响版本即可。删除页面时同步调整目录与根服务工作线程的页面清单，重新生成两版。

旧全面升级的 `site.css`、`site.js`、`scripts/verify-ui.cjs` 已回滚移除；现行共享文件不是把那套升级恢复。未经用户再次要求，不自行引回旧共用体系。

## 3. 页面内容与跳转约定

### 首页与资源库

- 品牌 Jiyouyang，首页固定液态玻璃导航中央留白，进入站内页后在顶部显示层级路径，上级可点击。首页保留品牌、搜索和齿轮“网站设置”（不再叫“外观”）；搜索与设置留距离，手机两按钮点按区域均为 44px，窄屏设置可只显示齿轮但保留可访问名称。
- 首页 16 项资源：Minecraft、原神、绝区零、崩坏：星穹铁道、明日方舟：终末地、电脑工具、MDN、GitHub、Apple Developer、freeCodeCamp、日语学习、Can I use、SteamDB、游戏资料与工具、开发资源、手机工具。原有五个游戏入口均进入站内专区；简介反映实际内容，并保留“崩铁”“终末地”等检索词。
- 分类为“全部、开发、学习、工具、游戏”，实际四类。首页分类叫“工具”，`tools` 下有电脑工具、手机工具与 Can I use。
- 首页搜索栏即时筛选名称、用途/简介、域名、分类；导航搜索打开全站面板，支持 MC 等别名、分类结果、收藏/推荐、最近六条已执行搜索。Ctrl/⌘+K 或 / 打开，上下键选择、Enter 打开、Esc 关闭并恢复滚动/焦点；不叠在设置弹窗上。
- 卡片收藏/复制控件放在链接外，避免嵌套交互；“我的常用”支持取消与排序，不足两项退出排序。来源/平台标签区分站内专区、站内选择、官方、第三方和社区项目；不将非官方项目标成官方。
- 首页大卡片/紧凑列表可切换；收藏、顺序与布局刷新后保留，跨页/标签页同步。复制下载链接随当前可见平台按钮的地址、文字与数量更新，点击时读实际链接；复制失败提供可选中的手动复制链接。返回资源库恢复筛选、词和位置，反馈与按压尊重减少动态效果。

### 新增资源归类

33 个外部资源归入日语学习（5，JASSO 位于日本留学）、电脑工具（6）、Minecraft（5）、游戏资料与工具（5）、开发资源（12，其中 AI 为 `#ai` 分组）。区分发布方官方入口、社区项目与第三方。保持原游戏本体下载与基岩版专用服务端独立，标注 OpenCore 进阶和《旷野之息》地图探索剧透。四语言标题、简介和跨语言搜索别名统一维护于资源目录；主站、液态玻璃版和无玻璃版的七套主题共用。

### Minecraft：六项入口及名称

| 卡片 / 详情页 | 必须保持的文案或行为 |
| --- | --- |
| Minecraft 基岩版下载 | 标题不加“国际”“双端”“启动器双端”；简介“支持 Windows 与 Android 双端，选择对应平台前往下载。”；页内 Windows / Android |
| Minecraft Java 版模组下载 | CurseForge / Modrinth；中文保留“如无法访问请使用科学上网”，英文/日文中性表达合适网络访问方式 |
| Minecraft Java 版启动器下载 | 标题不写“桌面端”；简介“适用于桌面端，可选择官方启动器、PCL 或 HMCL。”；标签简写“官方 / PCL / HMCL”，不改主标题 |
| Minecraft Java 版移动端下载 | Android 为 Fold Craft Launcher，iOS 为 Amethyst iOS |
| Minecraft 种子查询 | 先进入站内详情；简介“可输入自己想查的种子号，选择查询网站查看种子地图。”；页面不输入/保存种子，仅两个查询按钮、无选项卡 |
| Minecraft 国服下载 | 先进入站内三平台页；顺序 Android / iOS / Windows，默认 Android，iOS 居中留白与旧下载页一致 |

Minecraft 是持续扩充的内容容器；后续按用户指定类型加卡片，需要选择或详情才建站内页。当前无需做 Java 游戏本体下载页，启动器不等于游戏安装包。基岩版底部多余“页面说明”卡片已删除，不恢复。

### 日语学习

首页只放日语学习专区入口，专区内提供模考成绩与错题追踪、N5–N1 估分。两轮公开 N2 成绩面向所有访客；后续个人录入保存在本浏览器，可用 JSON 导入导出。实际分与估算分分列，未知值留空，只有题型互不重叠、覆盖整卷且数据齐全时才汇总。复习计划依据已记录的错题和薄弱点。两份已取消的旧对话资料无需补录。

### 工具专区：十张整卡外链

| 名称 | 原有目标地址 |
| --- | --- |
| Google Chrome | <https://www.google.com/chrome/> |
| Python | <https://www.python.org/downloads/> |
| Steam | <https://store.steampowered.com/> |
| 图吧工具箱 | <https://www.tbtool.cn/download/index.html> |
| IDM | <https://www.internetdownloadmanager.com/> |
| IDM_Cracker | <https://github.com/YuHuanTin/IDM_Cracker> |
| Watt 工具箱 | <https://steampp.net/> |
| v2rayN | <https://v2rayn.2dust.link/> |
| 海盗船 BT 下载 | <https://thepiratebay.org/> |
| Nyaa BT 下载 | <https://nyaa.si/> |

这些工具集中在专区而非散回首页，不设切换页签。Python/IDM/Watt/v2rayN 等使用官方通用入口，不固定安装包；Watt 与 v2rayN 以维护者仓库所列主页为准，图吧以原版官网为准，不采用相似域名/镜像。“海盗船”暂按 The Pirate Bay（海盗湾）理解，若用户指别站须确认；其在旧环境被代理拒绝不代表用户网络不可用，不擅换镜像。IDM_Cracker 是用户指定的 GitHub 项目，不是 IDM 官方下载。首页简介和搜索需涵盖这些工具名。

### 四个游戏专区与国际版下载

每个专区三卡：国际版先进入本站下载页，国服和兑换码整卡直达外链。原神操作文案为“查询可用兑换码”；查询列表由外站维护，不承诺始终有可用码，终末地还须以游戏内兑换结果为准。允许继续扩充资源，移动导航用“崩铁”“终末地”等短名称。

| 游戏 | 国服直达 | 兑换码查询 |
| --- | --- | --- |
| 原神 | <https://ys.mihoyo.com/main/m/?from_fab=1> | <https://www.crimsonwitch.com/codes/Genshin_Impact> |
| 绝区零 | <https://zzz.mihoyo.com/main/> | <https://www.crimsonwitch.com/codes/Zenless_Zone_Zero> |
| 崩铁 | <https://sr.mihoyo.com/> | <https://www.crimsonwitch.com/codes/Honkai_Star_Rail> |
| 终末地 | <https://endfield.hypergryph.com/> | <https://www.redeem-code-tracker.com/games/arknights-endfield> |

四个国际版页均为 Android / iOS / Windows。Android 双入口同等醒目、同视觉权重并排，不与基岩版/种子查询的主次按钮混淆；iOS 提示非中国大陆地区 Apple 账号。原神 Android 保留无法打开时的网络访问提示；Google Play 按钮简中“Google Play 下载”、繁中“Google Play 下載”，英文/日文短标签“Google Play”。原神 Windows 为“官方启动器下载”，使用中空 Windows 标识。

### 下载/查询原地址（不要在文档整理时改链接）

| 页面 / 平台或渠道 | 目标地址 |
| --- | --- |
| 基岩版 Windows | <https://mc.minebbs.com/?platform=3&environment=1> |
| 基岩版 Android 1 / 2 | <https://mc.minebbs.com/?platform=1&environment=1> / <https://mcapks.net> |
| 国服 Windows / Android | <https://adl.netease.com/d/g/mc/c/gw?type=pc> / <https://adl.netease.com/d/g/mc/c/gwnew?type=android> |
| 国服 iOS（中国区） | <https://apps.apple.com/cn/app/%E6%88%91%E7%9A%84%E4%B8%96%E7%95%8C-%E7%A7%BB%E5%8A%A8%E7%89%88/id1243986797> |
| CurseForge / Modrinth | <https://www.curseforge.com/minecraft/search?page=1&pageSize=20&sortBy=relevancy> / <https://modrinth.com/discover/mods> |
| Java 官方 / PCL / HMCL | <https://www.minecraft.net/zh-hans/download> / <https://github.com/Meloong-Git/PCL> / <https://github.com/HMCL-dev/HMCL/releases/tag/v3.16.4> |
| Fold Craft Launcher / Amethyst iOS | <https://foldcraftlaunch.com/download/> / <https://github.com/herbrine8403/Amethyst-iOS-MyRemastered/releases> |
| 种子查询网站 1 | <https://minecraftsearch.com/zh-CN/工具/种子地图#seed=123&platform=bedrock_26.50&dimension=overworld&x=0&z=0&zoom=16.000> |
| 种子查询网站 2 | <https://www.chunkbase.com/apps/> |
| 原神 Google Play / APK | <https://play.google.com/store/apps/details/Genshin_Impact?id=com.miHoYo.GenshinImpact&hl=en_NZ&pli=1> / <https://genshin-impact.cn.uptodown.com/android/dw/1218436799-x> |
| 原神 iOS | <https://apps.apple.com/us/app/genshin-impact-6th-anniversary/id1517783697> |
| 绝区零 Google Play / XAPK | <https://play.google.com/store/apps/details?id=com.HoYoverse.Nap> / <https://apkpure.net/zenless-zone-zero/com.HoYoverse.Nap/download> |
| 绝区零 iOS | <https://apps.apple.com/us/app/zenless-zone-zero/id1606356401> |
| 崩铁 Google Play / XAPK | <https://play.google.com/store/apps/details?id=com.HoYoverse.hkrpgoversea> / <https://apkpure.net/honkai-star-rail/com.HoYoverse.hkrpgoversea/download> |
| 崩铁 iOS | <https://apps.apple.com/us/app/honkai-star-rail/id1599719154> |
| 原神 / 绝区零 / 崩铁 Windows | <https://hoyoplay.hoyoverse.com/> |
| 终末地 Google Play / APK | <https://play.google.com/store/apps/details?id=com.gryphline.endfield.gp> / <https://apkpure.net/arknights-endfield/com.gryphline.endfield.gp/download> |
| 终末地 iOS | <https://apps.apple.com/us/app/arknights-endfield/id6752642477> |
| 终末地 Windows 官方入口 | <https://endfield.gryphline.com/en-us> |

基岩版 Android 说明“页面 1 没有所需版本请尝试链接 2”；种子双按钮优先同行、1 主 2 次，空间不足可换行，网站 1 保留用户给定初始参数。网易地址是下载引导，不保证直接返回安装包，iOS 可能需要中国区账号。原神 APK 固定版本需核验，其他三款 APKPure 为无版本入口但包格式/版本仍要核验，均不能冒充官方。

## 4. 视觉、交互与无障碍红线

- 经典风格为 Apple 黑白/石墨、浅底近 `#f5f5f7`、黑色深底、中性色表面与描边；大圆角、留白、粗标题、短说明、轻阴影，不恢复高饱和渐变。各页保留内嵌基础样式和手机单列结构。
- 导航、设置与分段控件用半透明、模糊/饱和、细亮边和内高光；参考而非照搬截图，阅读清晰优先。居中导航标签不额外叠纯白内块；不恢复 Hero 下方三个装饰图标。
- 普通卡片头图为柔和灰白/随主题变化底板、居中字形（MC/MOD 等），不是写实封面。下载标识底板保持干净，隐藏旧 `.download-card::before` 圆斑，不在右上角再叠灰圆阴影。
- “每周精选”MDN / 日语学习使用独立 `.featured-*` 浅色连续单面板：右上大图形、下方文字、底部域名/箭头，颜色比参考图浅且与全站统一；改精选不得连带改 `.resource-*`、专区或其他卡片，除非用户明确扩大范围。
- 参考图新版滑块只用于下载平台/渠道 `.platform-tabs`；首页分类、设置模式/语言及其他分段控件沿用旧设计，不扩大覆盖。所有主题的指示块两端等距；`.segmented::before` / `.platform-tabs::before` 的 `border-box`、步进位移和轨道计算须保留，不靠裁切或位移补偿掩盖越界。窄屏长标签可收缩/换行；减少动态效果要覆盖伪元素。
- 进入站内选项/详情卡用小箭头 →，整卡直达外网用 ↗，统一以首页小箭头 18px 为基准，不恢复 28px。页签必须是只切内容的 button，只有明确下载/前往按钮才打开外链；整卡直达外链是上述既定例外。保留安全新标签页属性。
- 下载按钮沿用基岩版紧凑规格、垂直 padding/字号/图标/圆角；原神不另加 48px 最小高度，文字不换行、宽度按文字延伸，极窄屏只缩横向间距。四款国际版 Android 双按钮等权重并排；基岩版/种子页保留主次区别。
- 九个下载页平台/渠道栏已支持左右循环、Home/End 和单一 Tab 焦点，复用原点击更新，鼠标和 `aria-selected` 同步；不更改默认平台、目的链接或样式。不把旧回滚记录中“键盘操作已移除”当现状；URL hash 分享恢复不因键盘功能而自动恢复。
- 采用系统字体栈（SF Pro/PingFang 等）、适当字号、44px 触控区、`focus-visible`、ARIA、`tablist`/`tab`、`aria-selected`/`aria-pressed`、搜索结果 `aria-live="polite"`；固定导航和滚动偏移不遮搜索。浅/深/跟随系统、无存储与减少动态效果都要可用，主要文字/按钮保持可读对比度。

### iOS 图标与网站图标（用户指定）

- 所有 iOS 页签小图标和卡片大图标直接复用旧原神页 `genshin-download.html` / `scripts/genshin-download.js` 的 ``（`U+F8FF`）、`.tab-apple` / `.apple-symbol` 及透明内部/描边 CSS；不换手机轮廓、近似 Apple SVG 或另行手绘。两种尺寸均检查四语言、五色、三档外观；图标一致不意味着所有页面平台顺序都要改。
- Apple 系统字体优先，后接 `assets/fonts/jy-apple-fallback.woff2`（644 字节），避免非 Apple 缺字。后备为按 OFL 重命名的 Font Awesome Free Brands 6.7.2 Apple 子集，`U+F179` 映射 `U+F8FF`，名为 JY Apple Fallback；不分发 Apple 系统字体，保留 `assets/fonts/LICENSE-font-awesome.txt` 与来源记录。
- favicon、Apple 主屏幕和桌面/PWA 图标统一使用用户蓝发动漫人物抱黄色小鸡的 `assets/site-cover.jpg`，不是 Hero 大封面；保留抽象卡片。未来若按用户意愿生成 PNG/ICO，仍保留原图构图，不擅自替换指定图片。

## 5. 七套风格、翻译与偏好

设置顺序：风格调整 → 五种主题颜色 → 跟随系统/浅色/深色 → 简中/繁中/English/日本語。七风格预览顺序如下，芙宁娜紧随哥伦比娅，MTF 追加在最后；科技只改显示名，内部 `mecha`/文件/键不改，历史名称“机甲”不重写。

| 风格 / 标识 | 首次默认 | 设计与隔离要求 |
| --- | --- | --- |
| JY//OS `tech` | 石墨（青蓝），手机浅色、宽屏桌面深色 | 新访客默认，设置首项及折叠按钮采用浅色预览。样式在 `styles/themes/jyos/normal.css`，首页状态面板在 `scripts/theme-effects.js` |
| 经典 `classic` | 石墨、跟随系统 | 原液态玻璃与圆角留白，可手动选用，已保存选择优先 |
| 科技 `mecha` | 橙色、浅色 | 陶瓷白/钛灰、深导航、斜切/机械环/面板接缝；深色蓝灰机舱；第三预览独占行 |
| 黑金典藏 `blackgold` | 橙色档暖金、深色 | 墨黑/象牙白、金线/徽章/内边框、衬线标题与无衬线正文；第四预览独占行，不加图片/字体依赖 |
| 哥伦比娅 `columbina` | 蓝色、浅色 | 月光蓝/珍珠白/蓝紫羽翼/莓红，深色午夜蓝；星月轨道、手机上下/桌面分栏、角色脸部不压字、背景低透明而卡片可读 |
| 芙宁娜 `furina` | 蓝色、深色 | 枫丹蓝金/珍珠白、水纹/珍珠环/礼帽/水滴/舞台框与票券边饰 |
| MTF 跨性别 `mtf` | 蓝色、浅色 | 蓝粉白全屏固定旗帜背景、折光玻璃与独立卡片边饰；深色为柔和夜蓝，不复用已删除角色主题 |

全套覆盖首页、公告、精选/资源/专区、下载插图/按钮、搜索、平台/渠道、设置及页脚，支持五色、三档模式、四语言。网站视觉规则限定各自 `data-style`，不改变旧风格、业务内容/链接或滑块尺寸算法；每个风格独立恢复配色/模式，语言通用，不自动切换已有用户设置。预览/新设置不等于恢复旧升级的“外观实时预览/恢复默认”等功能。

经典五色：石墨 `#1d1d1f`、蓝 `#0071e3`、紫 `#7656d6`、绿 `#248a3d`、橙 `#c45100`。主题色通过 CSS 变量/`color-mix()` 同时影响按钮、活动底板、插图、MC/MOD、强调线和背景，不只改按钮；独立风格可映射自身色板。`data-theme`/`data-accent` 驱动变量，跟随系统须实时响应，Safari `theme-color` 跟实际背景更新。

### 图片素材与最新范围

- 哥伦比娅原画 `assets/themes/columbina/character.png`（1024×1024、约 1.7 MB），SHA-256 `94b632023e5daa0e9c5bb535ce0a7b49b48accd54618988248c5dda2548b4ec2`；原图不变。页脚来源为米游社 <https://www.miyoushe.com/ys/article/71350081>，资料参考 <https://baike.mihoyo.com/ys/obc/content/507505/detail>；实际图片仍为本站同源文件，不等于已取得米游社同图 CDN 直链。
- 芙宁娜实际主请求为 B站 BWIKI `patchwiki.biligame.com`，官方 2024 生日图的本地同字节备用 `assets/themes/furina/artwork.png`（1000×1000、1,746,100 字节），SHA-256 `b5345a4e8f9d73b32dff5bd12477521a578ceb0f758029224ba20a1b2a4dae10`。
- 图片只在选中对应风格时按需创建/请求，离开隐藏，不让无关风格加载。芙宁娜通过 `createThemeArt` 在错误或 8 秒超时后用本地同图备用，再失败保留 CSS 装饰；哥伦比娅本地原图失败也保留 CSS 月亮和业务功能。来源、版权、非官方说明四语言同步，不去水印、不冒充原创/开源/官方授权，不复制参考截图的系统文字、设备信息或字幕。
- MTF 以共同的跨性别骄傲旗配色为灵感，不称其为 MTF 专属旗、不提供医疗建议。旗帜源码来自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Transgender_Pride_flag.svg)，该图标为公有领域；同源 `assets/themes/mtf/pride-flag.svg`（273 字节，SHA-256 `a46c2d7f8524ce172136c8810256b9b0b0fb3301c8b98e680394554d865f5fc8`），蓝 `#5BCEFA` / 粉 `#F5A9B8` / 白，源文件保持五条等高与 5:3 比例；背景适应视口铺满五条等高横纹。选中后才创建单一全屏固定背景，不再创建小旗帜框；错误或 8 秒超时留同样五条横纹的 CSS 背景，迟到加载可恢复；四语言来源/说明，运行时不请求境外图片。
- **此前用户“图片源不用再管了”指旧图片源跟进，仍不继续、也不冒称米游社同图直链已完成；本次用户明确授权搜索全新 MTF 资料和背景，按新需求另行实施。** 其他角色图与来源不改，当前环境下载成功不代表中国大陆各运营商均可直连。

### 四语言与存储

所有新增/修改文案同步 `zh-CN`、`zh-TW`、`en`、`ja`，覆盖标题、meta description、简介、按钮、设置、动态卡片、公告及可访问性名称；页面字典配合 `data-i18n` / `data-i18n-html` / `data-i18n-label`，不依赖外部翻译。专区文案更新还要同步共享目录镜像。名称：科技/科技/Technology/テクノロジー；黑金典藏/黑金典藏/Black & Gold/ブラック＆ゴールド；哥伦比娅/哥倫比婭/Columbina/コロンビーナ，不按“哥伦比亚”误拼改角色名。

| 存储键 | 内容与边界 |
| --- | --- |
| `localStorage`：`jy-accent`、`jy-theme`、`jy-language` | 当前色调、外观、全站语言；无偏好默认 JY//OS 石墨，手机浅色、宽屏桌面深色 |
| `jy-style`、`jy-style-{tech,classic,mecha,blackgold,columbina,furina,mtf}` | 当前风格及各自 `{accent, theme}`；当前 `jy-accent`/`jy-theme` 始终与之对应 |
| `jy-favorites`、`jy-library-view`、`jy-search-history` | ID/顺序、`cards`/`list`、最多六条已执行搜索；目录校验、去重，仅当前浏览器，不跨设备 |
| `sessionStorage.jy-library-return` | 筛选、搜索词、滚动/锚点；仅后退或专区返回资源库时恢复，最多一天 |

每页 HTML 在绘制前读主题/色调，风格脚本监听语言/模式/颜色并同步内存、存储、按钮、ARIA、标题/描述和 Safari 顶栏；后退缓存恢复读取最新偏好。设置内部程序点击避免冒泡误关；无存储仍可本页使用，正确提示临时模式，不承诺跨页持久化。

已移除的主题不留选项、样式、图片或隐藏实现，也不另建主题归档。无效的独立风格偏好会清理；当前选择失效则恢复经典自己的已存配色/模式，若无则石墨/跟随系统，不继承被移除主题的配色。收藏、语言、列表、搜索与其余风格偏好不清除；现有 Git 历史、完整备份及交接原文历史记录不重写。

## 6. 公告的固定规则

公告在导航下方，左右宽度及收起高度与导航协调（经典手机总高 56px、桌面 62px）；保留原窄摘要，点击展开标题/日期/详情，空列表隐藏。置顶优先并在摘要每 3000ms 垂直轮播，展开同时保留；减少动态效果仍切文字但不播滚动动画。普通更新按日期折叠，标记新增/优化/修复及最新。

目前只有制作人公告置顶。简中摘要为“本站由Jiyouyang & Codex制作”，展开后显示 Jiyouyang 与 ChatGPT Codex 的署名及对应模型说明。2026-10-17 和 2026-10-13 的旧置顶公告按用户要求删除，旧记录仅供追溯。

新增/修改公告必须逐一检查四语言、五色、浅/深/跟随系统的文字、图标、活动态及玻璃对比度，不仅补翻译；同步首页静态回退摘要/日期和脚本缓存。删除/修改公告不再生成“删改公告”的新公告，文档仍随实际网站变更更新。

## 7. 验证入口与已知边界

当前跨主题回归入口为 `tests/shared-interactions.cjs`（共享交互）与 `tests/theme-material.cjs`（玻璃开关及材质范围）。以下专项脚本部分针对历史版本，历史覆盖数字以对应提交为准。

| 检查 | 用途 |
| --- | --- |
| `node --check scripts/<文件>.js`、`git diff --check` | 语法/差异；另核对所有站内路径、外部目标与资源版本 |
| `node tests/library-experience.cjs <URL>` | 原资源保留、28 项专区四语言镜像、收藏/排序/持久化、别名/历史/返回、动态复制/降级、存储拒绝和七主题布局 |
| `node tests/site-style.cjs <URL> mtf` | 17 页、经典对照、五色/三模式/四语言、七主题偏好、搜索/公告/平台与系统主题（可改参数检查其他独立风格） |
| `node tests/slider-geometry.cjs <URL> [逗号分隔页面]` | 七风格各指示块边界/两端留白、320/390/768/1440、四语言、动画终点/减少动态效果 |
| `node tests/style-isolation.cjs <URL> <Git基线>` | 修改前后旧风格计算样式对照；基线须按此次改动核对，历史 SHA 不盲用 |
| `node tests/columbina-art.cjs <URL>` / `node tests/furina-art.cjs <URL>` | 分别检查角色构图/按需加载/切换隐藏/来源/失败降级；芙宁娜支持 `--live` 实连核验 |
| `node tests/small-bugfixes.cjs <URL>` | 工具分类合并、九页平台键盘/点击、实际 Apple 后备字形、七风格窄屏 |
| `node tests/removed-style.cjs <URL>` | 删除前后风格清单差异、五个专属文件确实删除、17 页四语言无残留/请求、经典偏好恢复、其余数据保留和存储拒绝 |
| `node tests/mtf-theme.cjs <URL>` | MTF 旗帜安全源码/哈希、同源按需加载、正式页面全屏/滚动构图与滑块、四语言、切换隐藏及失败/超时/迟到恢复 |

MTF 专项通过浏览器截图逐行核对手机、桌面和超宽屏的五条等高横纹，并核对图片失败、超时与迟到恢复时的画面。

浏览器脚本需运行中的本地静态服务器、Playwright 与 Chromium，默认 `/usr/bin/chromium`，可用 `CHROMIUM_PATH` 指定。涉及滑块须测实际指示块几何（已有标准误差 <0.12px），不只测页面无横向溢出；真实图片请求与确定性回退分开验证。历史线上浏览器测试只限定信任当前环境代理 CA 的 SPKI，没有关闭全局 TLS 验证。

每次改动至少核对：

- [ ] 编辑前完整备份分支/Tags 已核验；回滚不覆盖维护文档。
- [ ] 四语言、五色对控件及图形的联动、浅/深/跟随系统正确。
- [ ] 平台只切内容、明确外链按钮/直达卡片才导航；链接与站内路径正确。
- [ ] 手机导航、搜索、设置不重叠且易点按；相关主题、滑块、键盘/焦点检查通过。
- [ ] JS 语法、差异、运行资源缓存版本、README/目录/交接记录同步。
- [ ] 推送 `main` 后核验 Pages 实际页面；仅文档任务则核对远端文档及网站未变。

较早资源库验收：14 项首页逐字段、28 项专区 × 四语言 = 112 项、29 个平台下载复制、当时七主题共 336 组布局，以及 17 页/300 组主题回归通过；`bef84b0` 的线上验收成功。更早测试数字、截图、SHA 和局限全部见原文归档，不当作每次都已重跑；移除旧主题与新增 MTF 的分别检查见历史维护记录。

当前无已确认阻断使用错误、无待续的资源库增强。以下为保留风险或未来选择，不是擅自开工清单：

- 真实 iPhone Safari / Android Chrome 的视觉、键盘唤起、滚动、深色和各运营商网络仍需实机；自动浏览器检查不能代替。
- 外链受第三方及地区网络限制；HMCL 固定 `v3.16.4` 不自动更新，原神 APK 固定版本、APKPure 包格式/可用性、图吧官网迁移都需维护时核验。
- JPEG favicon 对旧平台可能不如 PNG/ICO 稳定；是否生成标准多尺寸版本由用户决定，不能换掉原图。
- 页面内字典/设置/弹窗仍分散；增删文案/入口逐页同步四语言、README、首页简介与目录镜像，不误认为旧 `site.js` 已在运行。
- Minecraft 后续入口按用户实际需求加；遗留文件仅归档，删除另评估；旧图片源任务不继续，新 MTF 素材按明确新需求维护。

今后精简交接文档时，可以合并重复叙述、归档历史记录。每项仍有效的用户要求及其适用范围、例外和确认条件都须在主文可找到，整理后逐项对照原文。

## 8. 维护记录

- [2026-11-11 至 2026-12-05 的详细记录](docs/history/maintenance-2026-11-11--12-05.md)保留历次需求、实现、回滚点、备份、测试范围和已撤回决定。现行规则见上文。
- 2026-12-05 仓库整理。删除正式页面和构建均未引用的旧 `tech-hud.js`、`tech-interactions.js` 归档副本，保留可回查的完整 Git 备份。修复独立版构建遗留旧页面的问题，核对主题路径，整理现行规则与历史记录。备份分支 `backup/pre-change-2026-12-05_07-31-29_UTC`、带注释标签 `backup-2026-12-05_07-31-29_UTC` 均已核验指向 `22dee4f09fc89ec4a74525e6c9d476d2549339ee`。
- 日语学习、模考追踪和 JLPT 估分原先没有素材署名容器。三页补上后，沿用哥伦比娅、芙宁娜和 MTF 主题的既有署名与翻译，其他主题隐藏空页脚。三版同步构建，更新四语公告及离线缓存。
- 验证：复测构建残页清理、保留手工文件和重复生成一致性。Chromium 核验三入口、三页、七主题、四语言共 252 组署名显示；MTF 专项通过 200 组全屏滚动布局、192 个滑块位置及图片失败、超时、迟到恢复。测试脚本已适配现行主题路径、设置预览和手机面板。Safari 与实体手机本轮未测。
- 2026-12-05 文档复核：补回“新页面也须接入”，记录无损精简要求。备份分支 `backup/pre-change-2026-12-05_07-41-39_UTC` 与注释标签 `backup-2026-12-05_07-41-39_UTC` 均指向 `a4b82c1b02b091f3c7c611fb54e058b322d98063`。
- 2026-12-05 新增 33 个外链资源与两个专区。源数据、来源类型及别名见 `scripts/resource-catalog.js`，分组渲染见 `scripts/catalog-sections.js`。首页按别名匹配所属专区，快捷搜索可打开具体资源。PCGamingWiki、Zelda Dungeon、Capcom 与 IsThereAnyDeal 在当前环境直接访问返回 403，以站方索引或官方公告核对入口。Capcom 使用日语门户首页，Blockbench 使用其跳转后的主域。
- 本次完整备份使用 `backup/pre-change-2026-12-05_07-48-14_UTC` 和带注释的 `backup-2026-12-05_07-48-14_UTC`，远端均核验指向 `13ca6f755008cf2df7ccb4ef9f7e0286b68fa5be`。
- Chromium 核验三入口、五个资源专区及七套主题，包含支持材质的两个入口各自的开/关状态。通过 350 组响应式布局、700 组语言与分组卡片检查、140 项快捷搜索别名匹配，以及三入口的首页别名查找、分组跳转、复制、收藏和 66 页离线访问。通过独立版重复构建和七主题深浅色材质回归，Safari 和实体手机未测。
- 2026-12-05 扩充现有专区的 25 个入口。首页维持 15 张卡片，复用目录和分组渲染。新资源归入日语学习、电脑工具、Minecraft、原神、崩铁、绝区零、游戏资料与工具及开发资源，新增显示器、社区攻略、复古游戏和设计与可访问性分组。Apple 保修只链接站方查询页。已验证 `Siri／地区／语言`、`基岩版／附加包／Add-On` 等搜索，三个入口均通过 22 页离线访问。25 个来源中 24 个直接响应成功，微软下载页对当前环境返回 403，已用微软官方资料交叉核对。
- 本次完整备份使用 `backup/pre-change-2026-12-05_08-16-17_UTC` 和带注释的 `backup-2026-12-05_08-16-17_UTC`，远端均核验指向 `d64aec6be9f4450bea1ebf9cc23e4470144da5fa`。
- 2026-12-05 在电脑工具专区添加 11 个 iOS 资源，分为侧载与应用市场、备份与排查、iPhone 应用、模拟器。首页维持 15 张卡片。`resource-catalog.js` 维护四语言、别名和安装类型，`library-experience.js` 生成安装方式、电脑要求与 iOS 27 验证状态标签。SideStore 的 iOS 27.0 标签仅记录用户提供的一次续签成功。官方说明核对 AltStore PAL 日本区资格和 UTM SE 无 JIT。11 个直达链接均返回成功。
- 备份分支 `backup/pre-change-2026-12-05_08-31-04_UTC` 与带注释标签 `backup-2026-12-05_08-31-04_UTC` 远端均核验指向 `38942172489118655d0cf1e4dfaa918f37861bd3`。Chromium 通过三入口、七主题、玻璃开关、四语言、320／1366px 布局及标签、别名搜索、66 页离线检查。本轮未在 iPhone 上安装应用。
- 2026-12-05 在电脑工具专区增设「Android Root 工具」。七个入口按需要 Root、Root 可选或依赖特定方案标记，Neo Backup 首位，文件管理器选开源 Amaze。AFWall+ 注明 iptables 及 ROM 依赖，AdAway 区分 hosts 与本地 VPN，De-Bloater 说明高级模块环境要求。资源目录、分组与标签提供四语言及别名，首页仍为 15 张卡片。
- 备份分支 `backup/pre-change-2026-12-05_08-43-33_UTC` 与带注释标签 `backup-2026-12-05_08-43-33_UTC` 远端均核验指向 `25ec453145417905e82ad0f4c0a32625b6372eae`。七个外链均直接核对成功。Chromium 验证三入口、七主题、玻璃开关、四语言、320／1366px、首图顺序、Root 分类和搜索；66 页离线回归通过。未实测 Android 安装或 ROM 兼容性。
- 2026-12-05 Android Root 工具补充九项，分为备份与权限、装包与应用管理、系统设置与进阶工具。保留原七项及 Neo Backup 首位，首页保持 15 张。新资源均有四语言、别名与原有 Root 分类标签。DataBackup 标需要 Root，其余八项标 Root 可选并逐项写明授权需求。Droid-ify 的暂停时间来自 [Codeberg 主仓库](https://codeberg.org/droidify/client)。九个直达链接均返回成功，未实测 Android 安装。
- 本轮备份分支 `backup/pre-change-2026-12-05_10-40-37_UTC` 与带注释标签 `backup-2026-12-05_10-40-37_UTC` 均核验指向 `f02738febfcdd3a0db3f72765aa60986c2cf6dd4`。Chromium 核验三入口、七主题、四语言、玻璃开关、320／1366px、16 张 Android 卡片、别名搜索及 66 页离线访问。
- 2026-12-05 收紧资源相邻分组间距。在 `styles/library-experience.css` 限定于带目录分组的专区，移除上一组叠加的底部内边距，下一组顶部留 24–32px。Chromium 在 390px 的 JY//OS 电脑工具页测得 110px 降至 24px。三版通过七主题、八个分组专区、手机与桌面宽度及 66 页离线检查。
- 本轮备份分支 `backup/pre-change-2026-12-05_23-42-49_UTC` 与带注释标签 `backup-2026-12-05_23-42-49_UTC` 均核验指向 `56f298ca73d527dcc672129e622a6be967f2d630`。
- 2026-12-05 增设 `phone-tools.html`。迁移 iOS 玩机 11 项、iPhone 专用服务 4 项及 Android Root 16 项，共 31 项。原资源 ID、外链、说明、标签和别名随卡片保留。首页工具分类新增手机工具，总计 16 张。Mac、Windows、显示器和跨平台 Apple 通用服务留在电脑工具。
- 手机工具页可直接跳到 iOS 或 Android。旧电脑工具分组锚点按同一版本跳转，并保留查询参数。资源目录、四语公告、README、分版构建与服务工作线程已同步。Chromium 验证三入口、七主题、两种宽度、四语言、玻璃开关、旧锚点迁移、搜索和 69 页离线访问。
- 本轮备份分支 `backup/pre-change-2026-12-05_23-47-38_UTC` 与带注释标签 `backup-2026-12-05_23-47-38_UTC` 均核验指向 `1b85dcfdf8c05a4b977db8b95e9b3d5f63f93261`。
- 2026-12-05 电脑工具按 Mac（4 项）、Windows（5 项）及通用工具（8 项）分组。页首三项跳转共用既有目录导航样式，保留紧凑分组间距。原卡片、ID 和外链均保留，旧 `#apple`、`#display`、`#hub-title` 锚点接入新分组。
- 本轮备份分支 `backup/pre-change-2026-12-05_23-51-35_UTC` 与带注释标签 `backup-2026-12-05_23-51-35_UTC` 均核验指向 `f636d1cbef524cf2cd07dafef24ea0d4ceabaed0`。Chromium 通过三入口、七主题、四语言、玻璃开关、手机和桌面布局、17 项分组、旧锚点及 69 页离线检查。
- 2026-12-05 手机工具按 iOS（15 张）和 Android（16 张）拆成顶层区块。平台标题、页首跳转和原小分组提供四语言；原分组锚点、卡片 ID、外链及标签随分组保留。Chromium 已验证三入口、七主题、两种宽度、四语言、玻璃开关、新旧跳转和 69 页离线访问。
- 本轮备份分支 `backup/pre-change-2026-12-05_23-56-44_UTC` 与带注释标签 `backup-2026-12-05_23-56-44_UTC` 均核验指向 `288d4422392131c5f668b8b455fc1a76ac7ac1d4`。
- 2026-12-06 在十个现有专区新增 78 项。日语与留考 10、电脑工具 12、手机工具 12、网页设计与测试 11、AI 9、Minecraft 9、原神等游戏与通用资料 15。每项附四语言用途简介、来源、平台和别名，首页仍为 16 张。Bunpro 区分免费查阅和付费练习，JASSO 考纲与样题独立。Android Root 方案、Java 模组加载器单设分组，AI 在同一大组内分开发入口、本地运行、研究评测。旧资源记录与外链保留。
- 备份分支 `backup/pre-change-2026-12-05_23-59-55_UTC` 和带注释标签 `backup-2026-12-05_23-59-55_UTC` 均核验指向 `19b271d51d266902b65c25bb7475d05520875538`。浏览器验证三入口、全部 78 条四语简介、别名与分组、重点页面的七主题和桌面及手机宽度、69 页离线访问。76 个外链直接返回成功，Deku Deals 与《王国之泪》地图当前环境返回 403，已通过站方页面交叉核对。未做实体设备、应用安装或游戏功能实测。
- 2026-12-06 修复资源搜索：首页检索所有已有专区子入口，将 PCL、CurseForge 等匹配映射到所属专区。子条目可匹配父专区名称，只有明确标记的五个游戏专区会下传游戏身份别名。快捷搜索和手机底栏优先名称、资源别名及直接匹配，仅在无直接结果时回退到模糊匹配。三版七主题验证 Chrome、拼写回退、MC 排序、平台隔离和 69 页离线访问，1933 个根相对引用检查通过。
- 本轮备份分支 `backup/pre-change-2026-12-06_00-15-55_UTC` 和带注释标签 `backup-2026-12-06_00-15-55_UTC` 均核验指向 `8ddc7a2603ea2fdc9588b6c5dbbec2d94de5757c`。
- 2026-12-06 修复服务工作线程的导航回退。服务器返回 5xx 时，优先使用已缓存的页面。无缓存时保留原状态，403／404 仍正常返回。缓存写入因空间不足等原因失败时，已取得的在线页面仍可显示。缓存版本、分版产物和四语公告同步。
- 修改前备份分支 `backup/pre-change-2026-12-06_00-28-30_UTC` 和带注释标签 `backup-2026-12-06_00-28-30_UTC` 均核验指向 `4557848cc98b4a17f2c2d0ce28bcacbe8e66a3e0`。Chromium 在三入口复现并复测 500／503、403／404、无缓存、断网恢复、旧手机分组跳转及 69 页离线。用模拟缓存写入失败核验在线页面正常返回。
- 2026-12-06 接入用户上传的 `Jiyouyang-site-glass-v4.zip`。原包与 `56f298c` 的实质差异为 `styles/themes/liquid-glass.css` 和 `scripts/glass-effects.js`，其余 44 处差异均为玻璃资源版本号。两个运行文件逐字节接入，兼容当前仓库的新版手机工具、资源目录、搜索及缓存。新效果依原包限定 JY//OS 且玻璃开启时生效，Chromium 使用 SVG 边缘折射，未检测到 Chromium 能力时用原包 CSS 玻璃。无玻璃版省去玻璃资源及开关。三版同步四语公告与相关缓存。
- 修改前备份分支 `backup/pre-change-2026-12-06_04-50-51_UTC` 和带注释标签 `backup-2026-12-06_04-50-51_UTC` 核验指向 `27f7f94bb63cff7ffc7e2fdfdebc26dc4283b4ac`。Chromium 通过开关默认与记忆、七主题隔离、折射截图像素对照、提示浮层、快捷搜索、无折射回退模拟、降低透明度／增强对比度及 69 页离线检查。Safari 与实体 iPhone 未实测。
- 2026-12-06 接入用户上传的 `Jiyouyang-site-glass-v5.zip`。与 v4 原包相比，实质改动为 `styles/themes/liquid-glass.css` 和 `scripts/glass-effects.js`，其余 44 处为玻璃资源版本号。两个运行文件逐字节接入，仅在 JY//OS 开启玻璃时应用新版材质、RGB 边缘折射与筛选／搜索的玻璃按压反馈。保留其他主题、无玻璃版及现有资源、搜索和缓存回退。三版同步四语公告与缓存版本。
- 修改前备份分支 `backup/pre-change-2026-12-06_10-33-44_UTC` 和带注释标签 `backup-2026-12-06_10-33-44_UTC` 均核验指向 `0c4f6bfab14fa6410dc4221b034151366e7d61f3`。
- Chromium 核验桌面与 390px 手机视口、七主题深浅模式、分版本开关记忆、按压动效的减少动态效果设置、折射像素对照、非 Chromium 能力回退模拟、搜索、四语言公告和 69 页离线访问。Safari 与实体 iPhone 未实测。
- 2026-12-06 接入用户上传的 `Jiyouyang-site-glass-v6.zip`。与 v5 原包相比，实质差异仅为 `styles/themes/liquid-glass.css`，其余 44 处为玻璃资源版本号。JY//OS 开启玻璃时采用新面板透明度、移动底栏材质和搜索／常用按钮底板，手机版设置打开时隐藏背景文字。保留原包常规视觉和动画。修复已复现的无障碍覆盖问题：在降低透明度或增强对比度时，底栏使用实色，底栏及新按钮底板禁用模糊。三版同步四语公告和缓存更新。
- 修改前备份分支 `backup/pre-change-2026-12-06_11-01-18_UTC` 和带注释标签 `backup-2026-12-06_11-01-18_UTC` 均核验指向 `fae475c58040b12ef6722466c13bb8ceaa18af62`。
- Chromium 验证三入口、390px 手机与桌面视口、七主题深浅模式、玻璃默认与记忆、搜索与常用、设置关闭后恢复页面、降低透明度与增强对比度，以及 69 页离线访问。Safari 与实体 iPhone 未实测。
- 2026-12-06 接入用户上传的 `Jiyouyang-site-glass-v7.zip`。与 v6 原包相比，实质差异仅为 `styles/themes/liquid-glass.css`，其余 44 处为玻璃资源版本号。JY//OS 开启玻璃时，手机搜索、常用和设置共用新版全屏材质与小标题底色。按原包移除搜索和常用按钮的独立玻璃底板，以及设置打开时隐藏背景内容的规则。保留 v6 已修复的底栏无障碍回退，遵循降低透明度和增强对比度；常规玻璃视觉与动效沿用原包。三版同步四语公告与缓存版本。
- 修改前备份分支 `backup/pre-change-2026-12-06_11-17-43_UTC` 和带注释标签 `backup-2026-12-06_11-17-43_UTC` 均核验指向 `7dc78b331e86b56795f5088d006ba398c7863d62`。
- Chromium 验证三入口、390px 手机与桌面视口、手机三个全屏面板、搜索与常用、七主题深浅模式、玻璃开关记忆及 69 页离线访问。复现 v7 原包的底栏降低透明度回退问题，并验证接入后底栏与全屏面板在降低透明度、增强对比度时停止模糊。Safari 与实体 iPhone 未实测。
- 2026-12-08 将电脑工具与手机工具改为两层导航。电脑工具首页展示 Windows、Mac、通用入口，手机工具首页展示 iOS、Android 入口。五个独立页面保留 72 张原工具卡片的链接、ID、四语说明、标签和别名，手机分类保留原有细分组。资源目录接入父子关系，首页搜索沿分类映射到对应专区，旧分组锚点在原访问版本内保留查询参数并跳至新页面。三入口同步构建，更新四语公告、README 和缓存。
- 修改前备份分支 `backup/pre-change-2026-12-08_12-33-37_UTC` 与带注释标签 `backup-2026-12-08_12-33-37_UTC` 均核验指向 `60b83878918ccb2278377681d9f1bd41b971f87b`。
- Chromium 验证三个版本、七主题、桌面和 390px 手机宽度、五个分类的资源数量、返回路径、常用收藏、查询与旧锚点重定向，以及 84 页离线访问。资源库回归通过 800 项四语卡片对照和 336 种主题、深浅模式、语言与布局组合。Safari 与实体手机未实测。
- 2026-12-08 调整首页「全部资源」顺序。现有游戏资源排列在前，下一行紧接电脑工具、手机工具。沿用各主题的卡片样式和响应式布局，筛选和搜索不强制换行。三入口同步更新四语公告与缓存。
- 修改前备份分支 `backup/pre-change-2026-12-08_12-43-54_UTC` 与带注释标签 `backup-2026-12-08_12-43-54_UTC` 均核验指向 `abb0a6caaa99af9ad7ae3f67f580212048571fcc`。
- Chrome 核验三入口、七主题和 390／768／1366px 下的卡片顺序与行位置，验证紧凑列表、工具筛选、搜索跳转和 84 页离线访问。Safari 与实体设备未实测。
- 2026-12-08 将已获确认的 JY//OS 清透玻璃预览上线。预览的 `styles/themes/liquid-glass.css` 与 `scripts/glass-effects.js` 运行文件逐字节保留，发布只补上资源版本、受影响入口的缓存与四语公告。其他主题的材质、分主题记忆和玻璃默认关闭沿用原规则，无玻璃版不加载可选材质或显示本次公告。
- 公告与状态面板使用 1px 方向性细边及 2px 模糊。可用时仅由 Chromium 对两块面板做 9px 边缘内的轻量折射，最大位移 3px，移除色散。顶栏使用 5px 模糊，手机底栏为中性 5%／6% 染色、4px 模糊。设置、搜索、常用分别为 9%、12%、7% 染色和 8、9、6px 模糊，文字和结果使用局部衬底。保留降低透明度、增强对比度、减少动态效果和无背景模糊回退。
- 原线上基线为 `6563b4b5d18d7d489265e192d60a3bc0b295be9e`，试改前已验证完整本地 Git bundle。经确认上线后，于 2026-12-08_13-02-02_UTC 将发布前完整审批快照存入远端分支 `backup/pre-change-2026-12-08_13-02-02_UTC` 和带注释标签 `backup-2026-12-08_13-02-02_UTC`，两者核验指向 `4d7ade5974a5c9bf3ddc105aaf917054796e91b6`。该快照的直接父提交是原线上基线，回退时用该父提交作为目标。
- Chromium 核验桌面与手机深浅模式、开关记忆、其他六主题及无玻璃版材质、缩短视口模拟键盘、关闭面板后滚动位置恢复、折射和无障碍回退。42 张三态对照与本地报告随预览交付。Safari、iOS 模拟器、真机系统键盘和滚动性能未实测。
- 2026-12-08 修复收藏和复制按钮遮挡介绍。专区卡片及首页精选在共享样式中预留底部操作区，手机宽度的紧凑列表也在底部预留空间，移除标题与标签的旧侧向留空。桌面紧凑列表保留右侧操作位，按钮继续作为链接的同级独立控件。三入口同步更新样式地址、离线缓存和四语公告。
- 修改前备份分支 `backup/pre-change-2026-12-08_13-08-01_UTC` 与带注释标签 `backup-2026-12-08_13-08-01_UTC` 均核验指向 `5914763b23162e5866c1e50b456c70c643b2808a`。
- Chromium 在三个版本对全部 84 页检查 JY//OS，另在代表性专区和首页横跨七主题、四语言、320／390／699／768／1366px 与大卡／紧凑列表。共检查 12,234 次卡片及文字几何，均无按钮遮挡。收藏、复制、整卡跳转、平台键盘操作与 84 页离线访问均通过。Safari 和实体 iPhone 未实测。
- 2026-12-08 在交接文档固化每次网站改动的三点交付说明，并在根目录增加 `AGENTS.md` 作为新对话入口。此提交仅更新仓库维护文档。
- 修改前备份分支 `backup/pre-change-2026-12-08_13-15-56_UTC` 与带注释标签 `backup-2026-12-08_13-15-56_UTC` 均核验指向 `d227143aad5eb66d54ec69a31e1c33dd176b25f6`。
- 2026-12-08 补充长期交付规范，要求用通俗中文讲解、交代文件职责与修改理由、列出测试和验收步骤，并说明新增功能的方案选择及维护注意点。
- 修改前备份分支 `backup/pre-change-2026-12-08_13-20-36_UTC` 与带注释标签 `backup-2026-12-08_13-20-36_UTC` 均核验指向 `c152e15b224d8f4c19bd5d5db705d61ba15fbb8f`。
- 2026-12-09 继续降低 JY//OS 开启玻璃时的背板颜色比例。公告和状态面板为浅色／深色 2%／4%，顶栏 3%，手机底栏 2%／3%，设置、搜索、常用分别为 4%、5%、3%。桌面设置和搜索遮罩降至 1%／2%。手机底栏、顶栏、设置、搜索、常用的背景模糊小幅降低。小标题使用 68% 中性衬底，列表与输入框保持浅色 90%、深色 80% 的局部衬底，保留完整的文字与图标。降低透明度等系统偏好仍使用实色，默认关闭玻璃与折射逻辑沿用原规则。
- 修改前备份分支 `backup/pre-change-2026-12-09_12-37-19_UTC` 和带注释标签 `backup-2026-12-09_12-37-19_UTC` 均核验指向 `3214c4065fa7e2f83fd56c615138abe4c6a1fe66`。
- Chromium 核验设置、搜索、常用、底栏的底色和模糊，检查黑、白、青色背景下抽测文字对比度，最低 4.71∶1。深浅模式、开关记忆、键盘焦点、滚动恢复、降低透明度等回退均通过。六套其他主题、玻璃关闭和无玻璃版的抽样材质与基线一致，三入口 84 页离线检查通过。Safari 和手机真机未实测。
- 2026-12-09 收尾优化。七主题共用的首页时钟直接更新文字；卡片入场只在首次扫描整页，之后仅登记加入的卡片、解除已移除卡片的观察。JY//OS 开启玻璃时若浏览器拒绝生成折射图，则沿用 CSS 细边和清透面板。配色、玻璃材质参数和动画参数沿用上一版。三个入口的服务工作线程将网络结果与缓存读写分开，浏览器存储发生错误时仍返回成功取得的在线内容。源文件为 `scripts/theme-effects.js`、`scripts/glass-effects.js` 和 `sw.js`。更新首页四语公告、资源引用和离线缓存，经分版脚本生成两个独立版本。
- 修改前备份分支 `backup/pre-change-2026-12-09_12-45-11_UTC` 与带注释标签 `backup-2026-12-09_12-45-11_UTC` 已核对均指向 `9cce588d25e57f516bb75be17a147999a6d75daf`。
- 三入口 Chromium 对照中，时钟一次更新引起的整页卡片查找从 1 次降至 0 次；筛选后的卡片正常入场，OJAD 搜索及关闭通过。手机／桌面视口的七主题深浅模式、玻璃开关记忆、绘图不可用时的 CSS 回退、卡片简介防遮挡、四语公告及 84 页断网访问已验证。仓库测试覆盖时钟文本复用、筛选卡片、玻璃回退及缓存打开／读取／写入失败。未实测实体 iPhone Safari、低端设备帧率或物理存储耗尽。
- 2026-12-10 收尾优化搜索和临时收藏。共享 `scripts/library-experience.js` 按当前语言复用资源的已整理检索文字，切换语言时重建。首页 `scripts/app.js` 和 `scripts/theme-effects.js` 的快捷搜索、手机搜索为每次查询共用匹配规则，沿用短别名前缀、父专区与模糊排序。浏览器读得到旧数据但拒绝写入时，收藏、搜索历史和资源布局在当前页优先读取临时值。快捷搜索与收藏反馈共用页面当前收藏状态。更新四语公告、三版的 HTML 资源版本与离线缓存。
- 修改前备份分支 `backup/pre-change-2026-12-10_10-34-47_UTC` 与带注释标签 `backup-2026-12-10_10-34-47_UTC` 核验均指向 `29e0c9a5821141cc404507a2c89715d58ed2579e`。
- Chromium 在首页对照输入 O、OJ、OJA、OJAD，长检索文字整理次数由每步 216 次改为 216／0／0／0。四种语言、三入口、20 个检索词逐条对照 51,840 个匹配判断。模拟浏览器仅拒绝写入时，首页和手机搜索可连续加减收藏，快捷搜索和「我的常用」结果一致。通过缓存故障测试及三入口 84 页断网检查。浏览器仍拒绝写入时，临时数据仅在该页保留。未实测实体 iPhone Safari。
- 2026-12-11 经用户确认上线 JY//OS 玻璃预览。正式 `styles/themes/liquid-glass.css`、`scripts/glass-effects.js` 与获确认的预览逐字节一致。公告和 HUD 的亮边集中于受光侧，折射范围 9→7px、最大位移 3→2px。手机底栏保留浅色 2%、深色 3% 底色和 3px 模糊，调整选中块、图标与文字下方的局部衬底。设置 7→4px 模糊，搜索与常用缩小阅读衬底的覆盖范围。保留默认关闭、分主题记忆及回退。版本发布同步四语公告、HTML 引用和主站／玻璃版离线缓存，无玻璃版沿用独立缓存。
- 试改前已验证完整本地 Git bundle，线上基线为 `7b68d16c0547edef2bf70572f0436ec957a94132`。发布前备份分支 `backup/pre-change-2026-12-11_10-48-58_UTC` 和带注释标签 `backup-2026-12-11_10-48-58_UTC` 均核验指向该版本。
- Chromium 预览覆盖 60 张三态原图及两种单项试验。抽查的深浅色文字衬底最低 4.76∶1，另验证键盘焦点、主题隔离、系统偏好回退、关闭搜索后恢复滚动。将手机视口缩至 500px 模拟键盘占位，搜索「投屏」后 scrcpy 可见可点。构建测试随设置模糊参数同步，实体 iPhone Safari 与系统键盘未实测。
- 2026-12-12 按截图移除 JY//OS 开启玻璃时手机底栏四个按钮背后的径向浅色衬底。只改 `styles/themes/liquid-glass.css` 的按钮背景，沿用底栏底色和模糊、滑动选中块、选中短线、文字边缘和键盘焦点。主站、玻璃版同步更新资源与离线缓存，四语公告在无玻璃版隐藏。
- 修改前备份分支 `backup/pre-change-2026-12-12_01-08-06_UTC` 与带注释标签 `backup-2026-12-12_01-08-06_UTC` 核验均指向 `af0edf0d5056538386cb43a961eb890e89c07c6e`。
- Chromium 手机宽度对比主站和玻璃版的深浅色，确认四个按钮背景渐变均已移除，底栏参数、选中块、短线与基线一致，键盘焦点和触摸切换正常。`tests/theme-material.cjs` 增加按钮背景检查。未实测实体 iPhone Safari。

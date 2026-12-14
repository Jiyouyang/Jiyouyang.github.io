# CODEX 项目交接文档

> 更新：2026-12-14 · 仓库：`Jiyouyang/Jiyouyang.github.io` · 分支：`main`
> 网站：https://jiyouyang.github.io/ · 最近网站更新：七套主题的滑块接入 Liquid Glass UI 原版绘制引擎

[维护流程](#1-强制维护流程) · [文件入口](#2-项目定位与文件入口) · [内容与链接](#3-页面内容与跳转约定) · [视觉与交互](#4-视觉交互与无障碍红线) · [风格与偏好](#5-七套风格翻译与偏好) · [公告](#6-公告的固定规则) · [验证](#7-验证入口与已知边界) · [维护记录](#8-维护记录)

先看用户本次要求和后续纠正，再对照 GitHub `main`、下文现行规则及[维护导航](docs/README.md)。同一事项以最近明确决定为准。旧截图、旧包和历史记录用于追溯，已撤回的设计、删掉的内容和已完成的工作不自动恢复或重做。

**动手前**　[确认范围](#先确定这次要做什么) → [核对并备份](#修改前完整备份) → [选择测试](#按改动选择测试) → [发布与交付](#完成公告与发布)

**按任务查阅**　[接收代码包](#用户上传的部署原包) · [资源与搜索](#首页与资源库) · [新增资源](#新增资源归类) · [日语数据](#日语学习) · [玻璃预览](#jyos-玻璃材质与预览验收) · [版本与缓存](#三版生成与缓存) · [故障排查](#按现象排查) · [交付说明](#每次网站改动的三点交付说明)

| 容易混淆的旧要求 | 现在执行的决定 |
| --- | --- |
| 曾试过首屏三个固定入口 | 已撤回「搜索资源／日语学习／头像工坊」及配套排版，保留「浏览资源」、原首屏和 HUD 状态面板。头像工坊的页面、代码、目录和缓存入口已删除。 |
| 旧版曾有八套主题、默认开启玻璃或只给 JY//OS 显示开关 | 现有七套主题，不恢复终端。主站和玻璃版均默认关闭，七套均可手动开启。无玻璃版没有该开关和可选特效。 |
| 曾要求先看预览，之后同意上线 | 确认仅覆盖当次方案。再次指定“先预览”时，交付预览后等待确认，不能沿用上次上线许可。 |

## 1. 强制维护流程

### 先确定这次要做什么

- **总结、建议、检查**。按指定日期、版本或功能节点查提交和实际差异。只问方案或明确“别修改”时只给结论。要求“有 Bug 就修”时，先复现，在原设计和功能范围内修复并复测。若指定“没有”作为无问题时的答复，按原话回复。
- **继续、查漏**。先核对本地改动、远端提交、最近交接和实际发布情况。要求列出未完成项时说明证据与状态，要求继续时接着做已授权的剩余工作。没有可续项目就明确告知。第 7 节的风险和建议不自动转为任务。
- **按图修改**。先圈定要改的组件。“所有同类”要逐页查同类控件，“只改这里”就限制在指定区域。比如统一箭头查全站，改精选只碰精选，下载页签换样式与全站滑块修越界分别验收，详见第 4 节。
- **整理文件或交接**。按功能归类时保留网址、链接、功能和外观，路径变化同步[维护导航](docs/README.md)。精简交接可合并重复叙述、归档历史。对照原文逐项核查，确保有效要求及其范围、例外和确认条件都能在主文找到。交付时逐项说明改动并核实远端版本。

确定需要编辑后先做[完整备份](#修改前完整备份)。只检查时可以直接跳至[验证入口](#7-验证入口与已知边界)。

### 用户上传的部署原包

“原包”指用户当次发来、要求部署的代码压缩包。以该包为对照，尽量原样保留全部内容，包括新设计理念、布局、视觉、文案、动效、交互细节、资源和代码实现。

先比较压缩包、它所基于的版本和最新仓库。区分新增改动与包里缺少的后续更新，避免整包覆盖导致资源、修复或偏好丢失。要求先回退再重接时，按指定部署前的基线和范围操作。

| 对原包的实际影响 | 处理方式 |
| --- | --- |
| 仅为完整接入而调整仓库入口、数据、主题接线或其他兼容代码 | 可直接适配。 |
| 已确认的错误，修复后保留原有设计和操作 | 可直接修复，交付时说明故障、修复及验证。 |
| 改变内容、设计理念、主题外观、交互或动效（含时长、缓动、触发条件） | 无论大小，先逐项说明原内容、拟改内容、原因和影响，经用户确认再改。实施中新发现的差异也要另行确认。 |

即使只改仓库 CSS 或脚本，只要实际改变了原包设计（例如缩短入场动画），或修复故障需要重新选择视觉或交互方案，仍须先确认设计差异。

四语言、移动端和多主题适配优先复用现有代码。JY//OS 是新访客默认主题，已有访客沿用自己的选择。以原包为对照保留 JY//OS 的切角卡片、网格、首页状态面板和宽屏拼接布局。其余六套主题共用适用的卡片排列和状态信息。优先沿用各主题的入口、按钮和造型，新增控件匹配其配色、字体和圆角。

混合包逐项判断适用范围。主站和液态玻璃版的七套主题均保留「玻璃材质（Beta）」开关，默认关闭，按版本和主题分别记忆。无玻璃版省去开关。

- 玻璃材质按原包指定的主题和开关状态接入。核对公告、状态面板、设置等区域的透明度、模糊、折射、边缘高光及鼠标和滚动动效。
- 与玻璃无关且适合共用的改动写入共享源码，覆盖七套主题的适用页面，分别核验玻璃开、关及无玻璃版。包括点击、按压、悬停、滑动、手势、页面进退、界面动效、导航、下载反馈、可读性及其他体验细节。

交付时说明发现的问题、具体改动、涉及文件、验证结果与线上版本。核验结论写明对照范围，例如卡片动画 CSS 的逐字节比对、浏览器模拟视口或真机测试。

### 修改前完整备份

以下是常规发布流程。明确限制远端写入的本地预览见本节末段。

1. 先读本文，核对当前分支、工作区和 GitHub `main`；不依据聊天记忆覆盖较新内容。任何代码、页面、文案、翻译、设计、链接、配置、部署或文档改动，均须先备份再编辑。同一轮追加新的独立改动也要另备份。
2. 备份完整仓库，而非只备份本次文件。干净工作区以核对后的基线提交建立 GitHub 分支 `backup/pre-change-YYYY-MM-DD_HH-mm-ss_UTC` 和带注释标签 `backup-YYYY-MM-DD_HH-mm-ss_UTC`；两者时间相同、精确到秒，不覆盖或复用旧备份。
3. 有未提交或未跟踪项目文件时，先用不覆盖工作区的独立快照把它们纳入 GitHub；不能把 HEAD 当作全部内容。范围不明或无法安全上传就暂停并说明，不丢弃、重置或擅自混入用户修改。
4. 编辑前核验远端分支和标签均存在、均指向同一完整基线。带注释标签须检查剥离后的提交 SHA（`^{}`），不是标签对象 SHA。任一项未核验成功，不编辑、不声称备份完成。
5. 标签须出现在 **Releases → Tags**，提供 GitHub 自动生成的 ZIP / tar.gz，参照 `pre-visual-upgrade-20261011`；无另行要求不必额外创建 Release 或重复上传压缩包。
6. 本次更新记录写明备份 UTC 时间、分支、标签和基线 SHA；保留全部旧备份。

若用户明确要求仅本地预览、禁止提交和推送，沿用 12 月 11 日的预览流程。先核对线上基线，在仓库外保存并验证完整本地备份（含未提交的项目文件，如有），不得在远端写入。确认允许发布后，重新核对远端并完成上述双备份，核对待发布内容与获确认的预览。

### “滚回上一个版本”的边界

- 默认只恢复实际网站文件：正式 HTML、运行中的 CSS/JS、网站图片/图标、PWA 和确有必要的发布配置。先核对目标版本和文件清单，再逐项恢复；禁止对根目录无差别恢复或硬重置。
- `CODEX_HANDOFF.md`、`README.md`、`docs/ROLLBACK.md`、测试/维护脚本及其他文档保留最新版，备份分支/标签也保留；用途不明先查证。只有用户明确点名要求时才回退相应文档。
- 从备份恢复为新提交，不强制推送覆盖历史。向当前交接文档追加原因、目标、范围、备份和验证，不以旧文档覆盖现行规则。历史操作参考 [ROLLBACK.md](docs/ROLLBACK.md)，不可照搬旧路径清单。

### 完成、公告与发布

- 每次完成用户要求的功能、文案、翻译、视觉、交互、链接或部署调整，在同一提交更新本文，记录需求、实现、文件、验证、遗留问题和新决策；涉及入口变化时同步 README、首页简介及资源目录。
- 网站更新同时向 `scripts/app.js` 的 `announcements` 加一条四语言简要记录，最新在前，除非用户明确不记录。仅改文档、不改变网站内容/外观/交互的文件整理，或删除、修改公告本身，不再额外生成公告；删除公告按 `id` 移除。
- 验证与风险相称后提交并发布到 `main`，除非用户明确只在本地保存、先看预览或另有限制。修改运行资源时递增相应 HTML 的 `?v=`；推送后核验 Pages 实际页面，不只看本地或构建成功。收到失败通知先对应分支、提交、运行时间和失败步骤，再查最新发布及实际访问，区分历史失败与当前故障。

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

沿用现有架构。按主题分开专属样式，JY//OS 普通外观与可选玻璃分开维护，共用行为只在共享源码改。清理前查引用、构建、离线清单和历史用途，合并重复代码，保留对外网址、素材许可与仍在用的文件。网站改动在主站源码中完成，再生成两版，避免手改产物被覆盖。

按任务查找源码、素材来源与测试见[仓库维护导航](docs/README.md)。工具入口的顺序和分层见[新增资源归类](#新增资源归类)。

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
| `minecraft.html` | 六张 Minecraft 站内入口与十八张资料、创作或服务端外链 | `minecraft-hub.js` |
| `minecraft-download.html` | 基岩版 Windows / Android | `minecraft-download.js` |
| `minecraft-china.html` | 国服 Android / iOS / Windows | `minecraft-china.js` |
| `minecraft-mods.html` | CurseForge / Modrinth 渠道 | `minecraft-mods.js` |
| `minecraft-launchers.html` | 官方 / PCL / HMCL | `minecraft-launchers.js` |
| `minecraft-mobile.html` | Java 移动端 Android / iOS | `minecraft-mobile.js` |
| `minecraft-seed.html` | 种子查询双网站，无选项卡 | `minecraft-seed.js` |
| `genshin.html` / `genshin-download.html` | 原神专区（含三张基础卡） / 国际版三平台 | `genshin.js` / `genshin-download.js` |
| `zzz.html` / `zzz-download.html` | 绝区零专区（含三张基础卡） / 国际版三平台 | `zzz.js` / `zzz-download.js` |
| `hsr.html` / `hsr-download.html` | 崩铁专区（含三张基础卡） / 国际版三平台 | `hsr.js` / `hsr-download.js` |
| `endfield.html` / `endfield-download.html` | 终末地专区（含三张基础卡） / 国际版三平台 | `endfield.js` / `endfield-download.js` |

### 共享文件与缓存

| 文件 | 职责 |
| --- | --- |
| `scripts/resource-catalog.js` | `window.JYCatalog`：16 项首页资源（`home: true`）及 200 项专区入口（含五个工具分类）；四语言、来源、平台、别名 |
| `scripts/catalog-sections.js` | 按目录的 `parent`、`group` 渲染分组外链并同步语言，共用专区卡片和收藏/复制控件 |
| `scripts/library-experience.js` / `styles/library-experience.css` | 收藏/排序、复制及降级、快捷搜索/历史、紧凑列表、返回状态、标签与按压反馈 |
| `scripts/app.js` | 首页字典、公告时间线、目录筛选、原主题/设置逻辑 |
| `styles/card-controls.css` | 共用卡片图区、下载平台/渠道滑块及几何修复 |
| `scripts/site-style.js` / `styles/site-style.css` | 风格选择、手机折叠预览、背景浓度、玻璃开关、失效偏好清理与后退恢复 |
| `scripts/breadcrumbs.js` | 站内页顶部的层级路径，切换语言时更新上级名称，窄屏优先露出当前页 |
| `scripts/glass-effects.js` | 可选玻璃的手势、静态折射和按需加载，配合 `styles/themes/liquid-glass.css` 使用 |
| `scripts/dock-lens.js`、`scripts/vendor/liquid-glass.js` | 滑块接入与上游 WebGL 2 引擎。调本站控件先看前者，升级引擎时核对上游版本和 MIT 声明 |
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

### 三版生成与缓存

正式页面共用样式和风格脚本。`site-style.js` 在页面绘制前恢复风格。底部依次加载资源目录、增强脚本和当前页脚本。新增页面沿用相同顺序。

| 改动位置 | 需要同步的地方 |
| --- | --- |
| 主站 HTML 及运行文件 | 更新所有引用页中对应的 `?v=`。增删页面同时核对资源目录和根 `sw.js` 的离线页面清单。 |
| `scripts/resource-catalog.js`、`scripts/theme-effects.js` | 两版各有一份自动生成的副本，版本号沿用主站引用。检查搜索、返回和页面跳转仍在当前版本内。 |
| 独立版风格脚本和列表样式 | 构建脚本中 `SHARED_ASSET_VERSION` 控制 `site-style.js`，`EDITION_LIST_VERSION` 控制 `jyos/edition-list.css`。 |
| 离线缓存 | 主站与玻璃版沿用根 `sw.js` 的版本号，无玻璃版用构建脚本的 `NO_GLASS_CACHE_VERSION`。三处缓存各有独立范围，只更新受影响的版本。 |

在主站源码完成修改后，用 [构建脚本](tools/build-editions.py) 生成 `liquid-glass/` 和 `no-glass/`。脚本处理内部路径、应用清单和离线缓存。发布时一并提交生成结果。只想检查现状可单独执行第二行，检查通过仅表示文件同步。

```sh
python tools/build-editions.py
python tools/build-editions.py --check
```

旧全面升级的 `site.css`、`site.js`、`scripts/verify-ui.cjs` 已回滚移除；现行共享文件不是把那套升级恢复。未经用户再次要求，不自行引回旧共用体系。

## 3. 页面内容与跳转约定

### 首页与资源库

- 品牌 Jiyouyang，首页固定导航中央留白，进入站内页后在顶部显示层级路径，上级可点击。桌面顶栏保留搜索和齿轮“网站设置”（不再叫“外观”），两者留出间距。手机底栏为「首页／搜索／常用／设置」，全部设置集中到右下角，顶部不重复。保留 44px 触控区和可访问名称，窄屏仅显示图标时也能读出功能。
- 首页 16 项资源按 `scripts/app.js` 的 `homeResourceOrder` 排列。前五项 Minecraft、原神、绝区零、崩坏：星穹铁道、明日方舟：终末地均进入站内专区。随后为 SteamDB、游戏资料与工具、电脑工具、手机工具、MDN、GitHub、Apple Developer、freeCodeCamp、日语学习、Can I use、开发资源。简介反映实际内容，保留“崩铁”“终末地”等检索词。
- 分类为“全部、开发、学习、工具、游戏”，实际四类。首页分类叫“工具”，`tools` 下有电脑工具、手机工具与 Can I use。
- 首页搜索栏即时筛选名称、用途/简介、域名、分类；导航搜索打开全站面板，支持 MC 等别名、分类结果、收藏/推荐、最近六条已执行搜索。Ctrl/⌘+K 或 / 打开，上下键选择、Enter 打开、Esc 关闭并恢复滚动/焦点；不叠在设置弹窗上。
- 首页筛选命中子资源时显示所属专区，快捷搜索可直达具体条目。保留最近访问、命中高亮与分享筛选，分享只更新分类和搜索词，保留网址其他参数。非输入状态下 T 键循环跟随系统、浅色、深色，B 返回上级，数字键切换下载平台。
- 搜索结果按点击后的实际去向标注。直接可用的站内工具在目录加 `searchDestination: "onSiteTool"`，仍需选资源或平台的站内页面标「资源专区」。官方入口标「外部官网」，其余保留外部项目与第三方网站之分。有官方来源声明的项目可单独设置 `searchDestination: "officialSite"`，不改变原卡片来源。手机简中提示为「搜名称或用途，例如：投屏」。
- 卡片收藏/复制控件放在链接外，避免嵌套交互；“我的常用”支持取消与排序，不足两项退出排序。来源/平台标签区分站内专区、站内选择、官方、第三方和社区项目；不将非官方项目标成官方。
- 首页大卡片/紧凑列表可切换；收藏、顺序与布局刷新后保留，跨页/标签页同步。复制下载链接随当前可见平台按钮的地址、文字与数量更新，点击时读实际链接；复制失败提供可选中的手动复制链接。返回资源库恢复筛选、词和位置，反馈与按压尊重减少动态效果。

### 新增资源归类

首批 33 个外部资源最初归入日语学习（5，JASSO 位于日本留学）、电脑工具（6）、Minecraft（5）、游戏资料与工具（5）、开发资源（12，其中 AI 为 `#ai` 分组）。区分发布方官方入口、社区项目与第三方。保持原游戏本体下载与基岩版专用服务端独立，标注 OpenCore 进阶和《旷野之息》地图探索剧透。四语言标题、简介和跨语言搜索别名统一维护于资源目录；主站、液态玻璃版和无玻璃版的七套主题共用。

后续 25 个外链、11 个 iOS 玩机入口、两批 Android Root 工具（7 + 9）和 78 项综合补充见[扩充记录](docs/history/maintenance-2026-12-05--12-08.md)。现行位置按下面的分组及目录为准。

新增时优先放进现有专区，确需归拢同类才新增大卡。先核对官网或作者给出的地址，按用途、平台和目标去重。无法直连时核对官方资料，说明未验证之处。同一品牌的文档、示例、下载、题库等用途不同可并存。沿用现有卡片格式，写明用途、来源、平台、付费或兼容限制，并补能搜到的别名，如「OJAD／音调／アクセント」「JASSO／EJU／留考／化学」「Siri／地区／语言」「基岩版／附加包／Add-On」。逐项文案与链接见[资源目录](scripts/resource-catalog.js)。

| 专区 | 归类与说明要求 |
| --- | --- |
| 电脑与手机 | 首页游戏组下方依次放电脑、手机。先选独立分类卡再看工具。电脑分 Windows、Mac、通用（含 Linux、跨平台影音等），手机分 iOS、Android。按已有内容扩充分组，旧链接在当前版本内跳转，保留参数、收藏标识和别名。 |
| iOS 玩机 | 按侧载、备份排查、手机应用、模拟器分组，注明安装方式、是否需电脑、iOS 27 验证状态。SideStore 仅有一次 27.0 刷新成功记录。区分 Classic 与 PAL 的电脑、地区及安装限制，保留恢复覆盖风险、UTM SE 不支持 JIT 等提示。保修只跳 Apple 官方页，本站不收序列号。 |
| Android | 排错、装包、Root 方案和已有 Root 的工具分开。工具以 Neo Backup 为首，按「需要 Root／Root 可选／依赖特定方案」标注，说明 ADB、Shizuku、系统版本或模块等条件。Magisk、KernelSU 单列为方案。 |
| 开发与 AI | 网页、设计素材、可访问性和测试按用途分组。AI 放开发专区，区分开发入口、本地运行、模型库、研究与评测。说明许可、设备能力与榜单适用范围，模型可下载不代表可商用。 |
| 游戏 | 专属攻略、地图、配装、记录和工具归对应游戏，通用资料、折扣、兼容性、复古游戏等归游戏资料与工具。标明社区来源和剧透。Minecraft 区分 Java 与基岩、加载器与下载目录、客户端与服务端，存档转换提示备份并核对版本。 |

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

- 首页只放日语学习专区入口。读物、音调、词典、听力、语法、JLPT、日本留学与留考资料集中在内。留学指南、EJU 考纲和样题各自独立，区分非官方资料、免费查阅和付费练习。
- 「模考成绩与错题追踪」自动展示获准公开的两轮 N2 记录，访客无需导入。后续个人录入留在当前浏览器，支持 JSON 备份和导入。需要从其他对话导入时，按当前格式给出导出提示词和导入步骤。只按有来源的记录填表，不再补录「日语作业解析（词汇语法）」和「试卷答案整理」。
- 按题型记录得分、题数、错题数、正确率和知识点，比较历次表现并据薄弱点生成复习计划。实际分与估算分分列，缺失留空。正确率优先按（题数 − 错题数）÷ 题数计算，题型互不重叠、覆盖整卷且数据齐全才汇总。
- 「JLPT 模考估分」独立成卡，选择 N5 至 N1 后按部分或大题填写题数和错题数。结果标明估算，不当作官方成绩。

### 工具专区：保留最初十张整卡外链

<details>
<summary>查看十张工具卡的原始链接</summary>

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

</details>

这些工具集中在专区而非散回首页，不设切换页签。Python/IDM/Watt/v2rayN 等使用官方通用入口，不固定安装包；Watt 与 v2rayN 以维护者仓库所列主页为准，图吧以原版官网为准，不采用相似域名/镜像。“海盗船”暂按 The Pirate Bay（海盗湾）理解，若用户指别站须确认；其在旧环境被代理拒绝不代表用户网络不可用，不擅换镜像。IDM_Cracker 是用户指定的 GitHub 项目，不是 IDM 官方下载。首页简介和搜索需涵盖这些工具名。

### 四个游戏专区与国际版下载

每个专区保留三张基础卡及后来新增的攻略和工具。国际版先进入本站下载页，国服和兑换码整卡直达外链。原神操作文案为“查询可用兑换码”；查询列表由外站维护，不承诺始终有可用码，终末地还须以游戏内兑换结果为准。允许继续扩充资源，移动导航用“崩铁”“终末地”等短名称。

<details>
<summary>查看四款游戏的国服与兑换码链接</summary>

| 游戏 | 国服直达 | 兑换码查询 |
| --- | --- | --- |
| 原神 | <https://ys.mihoyo.com/main/m/?from_fab=1> | <https://www.crimsonwitch.com/codes/Genshin_Impact> |
| 绝区零 | <https://zzz.mihoyo.com/main/> | <https://www.crimsonwitch.com/codes/Zenless_Zone_Zero> |
| 崩铁 | <https://sr.mihoyo.com/> | <https://www.crimsonwitch.com/codes/Honkai_Star_Rail> |
| 终末地 | <https://endfield.hypergryph.com/> | <https://www.redeem-code-tracker.com/games/arknights-endfield> |

</details>

四个国际版页均为 Android / iOS / Windows。Android 双入口同等醒目、同视觉权重，排列见第 4 节，不与基岩版/种子查询的主次按钮混淆；iOS 提示非中国大陆地区 Apple 账号。原神 Android 保留无法打开时的网络访问提示；Google Play 按钮简中“Google Play 下载”、繁中“Google Play 下載”，英文/日文短标签“Google Play”。原神 Windows 为“官方启动器下载”，使用中空 Windows 标识。

### 下载/查询原地址（不要在文档整理时改链接）

<details>
<summary>查看 Minecraft 与四款游戏的下载、查询原地址</summary>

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

</details>

基岩版 Android 说明“页面 1 没有所需版本请尝试链接 2”；种子双按钮优先同行、1 主 2 次，空间不足可换行，网站 1 保留用户给定初始参数。网易地址是下载引导，不保证直接返回安装包，iOS 可能需要中国区账号。原神 APK 固定版本需核验，其他三款 APKPure 为无版本入口但包格式/版本仍要核验，均不能冒充官方。

## 4. 视觉、交互与无障碍红线

- 所有小卡、精选和紧凑列表都给收藏与复制留足位置。手机在正文下方预留操作区，桌面紧凑列表保留右侧操作位。用窄屏、多语言长标题核对简介、标签与按钮互不遮挡。专区相邻分组保持紧凑，不叠加上下两层大留白。
- 深色重点查简介、分类和平台标签、搜索提示、状态小字、选中与键盘焦点。靠文字和底色的对比度保证清晰。系统要求减少动态效果时，减少跑马灯、闪烁光标及装饰动效，操作仍可用。

- 经典风格为 Apple 黑白/石墨、浅底近 `#f5f5f7`、黑色深底、中性色表面与描边；大圆角、留白、粗标题、短说明、轻阴影，不恢复高饱和渐变。各页保留内嵌基础样式和手机单列结构。
- 导航、设置与分段控件用半透明、模糊/饱和、细亮边和内高光；参考而非照搬截图，阅读清晰优先。居中导航标签不额外叠纯白内块；不恢复 Hero 下方三个装饰图标。
- 普通卡片头图为柔和灰白/随主题变化底板、居中字形（MC/MOD 等），不是写实封面。下载标识底板保持干净，隐藏旧 `.download-card::before` 圆斑，不在右上角再叠灰圆阴影。
- “每周精选”MDN / 日语学习使用独立 `.featured-*` 浅色连续单面板：右上大图形、下方文字、底部域名/箭头，颜色比参考图浅且与全站统一；改精选不得连带改 `.resource-*`、专区或其他卡片，除非用户明确扩大范围。
- 参考图新版滑块只用于下载平台/渠道 `.platform-tabs`；首页分类、设置模式/语言及其他分段控件沿用旧设计，不扩大覆盖。所有主题的指示块两端等距；`.segmented::before` / `.platform-tabs::before` 的 `border-box`、步进位移和轨道计算须保留，不靠裁切或位移补偿掩盖越界。窄屏长标签可收缩/换行；减少动态效果要覆盖伪元素。
- 进入站内选项/详情卡用小箭头 →，整卡直达外网用 ↗，统一以首页小箭头 18px 为基准，不恢复 28px。页签必须是只切内容的 button，只有明确下载/前往按钮才打开外链；整卡直达外链是上述既定例外。保留安全新标签页属性。
- 下载按钮沿用基岩版紧凑规格、垂直 padding/字号/图标/圆角；原神不另加 48px 最小高度，文字不换行、宽度按文字延伸，极窄屏只缩横向间距。四款国际版 Android 双按钮保留等权重并排的设计要求。现行七主题在宽度大于 650px 时并排，650px 及以下上下排列，按钮下方可显示目标域名。核对两种布局的尺寸、颜色、对齐和间距。基岩版/种子页保留主次区别。
- 九个下载页平台/渠道栏已支持左右循环、Home/End 和单一 Tab 焦点，复用原点击更新，鼠标和 `aria-selected` 同步；不更改默认平台、目的链接或样式。键盘切换和链接分享是两项独立功能。正式站切换页签时只更新网址末尾的标记（例如 `#android`），不跳转外站。进入页面时按有效网址标记、已存平台、设备识别依次匹配，都不适用则沿用页面默认项。
- 采用系统字体栈（SF Pro/PingFang 等）、适当字号、44px 触控区、`focus-visible`、ARIA、`tablist`/`tab`、`aria-selected`/`aria-pressed`、搜索结果 `aria-live="polite"`；固定导航和滚动偏移不遮搜索。浅/深/跟随系统、无存储与减少动态效果都要可用，主要文字/按钮保持可读对比度。

### JY//OS 玻璃材质与预览验收

- 开关保留「玻璃材质（Beta）」「只改变部分面板的材质，不改变主题布局」及开关前后小样。经典主题副标题描述自身外观。单独打磨 JY//OS 玻璃时仅影响该主题开启状态，保留其他主题既有玻璃、关闭状态、无玻璃版和各自偏好。
- 参考 Apple Clear Liquid Glass 的清透感，保留切角主按钮、网格、标题、状态面板和资源卡布局。公告与 SYS//STATUS 中心清透，受光侧稍亮、转角渐隐、背光侧细暗。避免整圈白边、强霓虹、彩虹色散或全站磨砂。仅在稳定支持时加轻微边缘折射，不加全屏实时滤镜。
- 七套主题开启玻璃时，顶栏、收起的公告条、首页状态面板、资源搜索框和各页手机底栏共用玻璃边缘。支持的 Chromium 用一次生成、随尺寸和圆角更新的背景位移图模拟折射。展开公告、开启减少动态效果或无法读取画布时停用相应折射。保留每个主题的颜色和圆角，不把滤镜加在文字、图标、资源卡或整屏上。
- 顶栏和底栏保留少量中性底色。手机底栏当前浅色 2%、深色 3%、模糊 3px。选中块保留上缘微光、短线、滑动与按压，不恢复按钮后的白光、滑块下缘暗影或右下黑斑。
- 玻璃开启时，底栏、下载平台和桌面设置分段控件允许横拖。滑过中间项不跳转，松手只触发目标原有操作一次，取消回到原项。保留点按、键盘、竖向滚动与原有历史返回。支持减少动态效果时保留拖动，省略光学动画。改动时检查从图标起拖、两端限位、快速连点、取消和转屏。不要让图标到按钮的触摸交接误触发取消。
- 液态滑块以 [Liquid Glass UI 的 Tabs 演示](https://liquidglass.onemorethink.dev/docs/tabs)为准。使用原项目 GlassLens 的透镜、按压和弹簧算法，只在移动、按住和回弹期间局部绘制，允许透镜内的标签随边缘弯曲和短暂投影。静止恢复主题选中态，保留前述底栏限制。WebGL 2 不可用时保留样式回退。新增控件共享引擎，不重复绑定导航。
- 分开调设置、搜索、常用及其遮罩。减少设置背后的色带，保留搜索输入框、选中项和结果文字下的小块衬底，让常用卡片间隙透出背景。先试单独减模糊、单独缩衬底，再决定浓度。避免整个组件连字一起变淡。保留降低透明度、增强对比度、减少动态效果及不支持模糊时的清晰回退。
- 要求玻璃预览时先截线上深浅色。固定背景、滚动位置、窗口尺寸，对照「关闭／线上开启／新版开启」，覆盖桌面和手机、明暗及复杂背景。给预览链接、截图、参数差异和实测边界。检查滚动顺畅度、焦点、图标及刷新记忆。在手机宽度下滚至资源区，打开搜索输入「投屏」，缩小可视区域模拟键盘占位，检查 scrcpy 可见可点，关闭后恢复原位置。无明显改善保留原样。

### iOS 图标与网站图标（用户指定）

- 所有 iOS 页签小图标和卡片大图标直接复用旧原神页 `genshin-download.html` / `scripts/genshin-download.js` 的 ``（`U+F8FF`）、`.tab-apple` / `.apple-symbol` 及透明内部/描边 CSS；不换手机轮廓、近似 Apple SVG 或另行手绘。两种尺寸均检查四语言、五色、三档外观；图标一致不意味着所有页面平台顺序都要改。
- Apple 系统字体优先，后接 `assets/fonts/jy-apple-fallback.woff2`（644 字节），避免非 Apple 缺字。后备为按 OFL 重命名的 Font Awesome Free Brands 6.7.2 Apple 子集，`U+F179` 映射 `U+F8FF`，名为 JY Apple Fallback；不分发 Apple 系统字体，保留 `assets/fonts/LICENSE-font-awesome.txt` 与来源记录。
- favicon、Apple 主屏幕和桌面/PWA 图标统一使用用户蓝发动漫人物抱黄色小鸡的 `assets/site-cover.jpg`，不是 Hero 大封面；保留抽象卡片。未来若按用户意愿生成 PNG/ICO，仍保留原图构图，不擅自替换指定图片。

## 5. 七套风格、翻译与偏好

桌面设置先选风格，再按适用范围显示背景浓度和玻璃开关，接着是五种主题颜色、跟随系统/浅色/深色、简中/繁中/English/日本語。手机底栏的设置复用同一组风格、浓度和玻璃控件，再显示外观、配色、语言及适用的首页布局选项。

- 手机底栏按 700px 断点切换，风格选择器在宽度 ≤650px 时折叠。显示当前预览和「更换风格」，选中后收起并将焦点送回按钮。宽屏直接展示七个选项。检查 650px 和 700px 两侧，避免切换宽度后控件丢失或重复。
- 预览顺序见下表。科技只改显示名，历史记录保留“机甲”，沿用 `mecha` 文件和偏好键。JY//OS 使用 `tech`。芙宁娜紧随哥伦比娅，MTF 在末尾。绪山真寻和终端均已移除，历史截图中的选项及排序只供追溯。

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
- 新选图优先考虑国内可访问的来源，核对实际图片请求、出处和备用方式。用户已结束旧图源跟进，哥伦比娅继续使用原图，米游社同图直链未确认。MTF 的资料和背景按后来单独提出的需求处理。保留其他角色图与来源，当前环境下载成功不能证明中国大陆各运营商均可直连。

### 四语言与存储

所有新增/修改文案同步 `zh-CN`、`zh-TW`、`en`、`ja`，覆盖标题、meta description、简介、按钮、设置、动态卡片、公告及可访问性名称；页面字典配合 `data-i18n` / `data-i18n-html` / `data-i18n-label`，不依赖外部翻译。专区文案更新还要同步共享目录镜像。名称：科技/科技/Technology/テクノロジー；黑金典藏/黑金典藏/Black & Gold/ブラック＆ゴールド；哥伦比娅/哥倫比婭/Columbina/コロンビーナ，不按“哥伦比亚”误拼改角色名。

| 存储键 | 内容与边界 |
| --- | --- |
| `localStorage`：`jy-accent`、`jy-theme`、`jy-language` | 当前色调、外观、全站语言；无偏好默认 JY//OS 石墨，手机浅色、宽屏桌面深色 |
| `jy-style`、`jy-style-{tech,classic,mecha,blackgold,columbina,furina,mtf}` | 当前风格及各自 `{accent, theme}`；当前 `jy-accent`/`jy-theme` 始终与之对应 |
| `jy-backdrop-{columbina,furina,mtf}` | 仅这三套显示背景浓度。淡雅 / 标准 / 鲜明分别为 `soft` / `standard` / `vivid`，默认标准，各自跨页记忆 |
| `jy-glass` / `jy-glass-edition` | 主站 / 液态玻璃版。JY//OS 用原键，其他主题追加 `-风格标识`。无玻璃版省去开关 |
| `jy-favorites`、`jy-library-view`、`jy-search-history` | ID/顺序、`cards`/`list`、最多六条已执行搜索；目录校验、去重，仅当前浏览器，不跨设备 |
| `jy-platform` | 最近选择的下载平台或渠道，仅在目标页有对应选项时使用 |
| `jy-recent` | 最近访问的资源 ID，去重后最多保留六项。与搜索词历史分开维护 |
| `jy-japanese-exams-v1` | 当前浏览器保存的模考记录。公开初始数据在 `japanese-mock-exams.html` 的 `#published-exams` 中，由 `scripts/japanese-exams.js` 按发布版本合并、去重。个人录入不会自动发布 |
| `sessionStorage.jy-library-return` | 筛选、搜索词、滚动/锚点；仅后退或专区返回资源库时恢复，最多一天 |

每页 HTML 在绘制前读主题/色调，风格脚本监听语言/模式/颜色并同步内存、存储、按钮、ARIA、标题/描述和 Safari 顶栏；后退缓存恢复读取最新偏好。设置内部程序点击避免冒泡误关；无存储仍可本页使用，正确提示临时模式，不承诺跨页持久化。

已移除的主题不留选项、样式、图片或隐藏实现，也不另建主题归档。无效的独立风格偏好会清理；当前选择失效则恢复经典自己的已存配色/模式，若无则石墨/跟随系统，不继承被移除主题的配色。收藏、语言、列表、搜索与其余风格偏好不清除；现有 Git 历史、完整备份及交接原文历史记录不重写。

## 6. 公告的固定规则

制作人署名的删除要求仅限署名，不影响开发专区中的 Claude 文档、Anthropic 等资源。

公告在导航下方，左右宽度及收起高度与导航协调（经典手机总高 56px、桌面 62px）；保留原窄摘要，点击展开标题/日期/详情，空列表隐藏。置顶优先并在摘要每 3000ms 垂直轮播，展开同时保留；减少动态效果仍切文字但不播滚动动画。普通更新按日期折叠，标记新增/优化/修复及最新。

唯一置顶为 `2026-10-14-jiyouyang-codex`。简中收起显示“本站由Jiyouyang & Codex制作”，展开标题为“本站由 Jiyouyang 与 ChatGPT Codex（基于 ChatGPT 6.2 Astra 和 6.2 Sol）共同制作”。以 `scripts/app.js` 和 `index.html` 静态回退为准。按 12 月 5 日的后续决定，Claude Code 及其模型署名、10 月 17 日和 10 月 13 日的两条旧置顶均已移除。

新增/修改公告必须逐一检查四语言、五色、浅/深/跟随系统的文字、图标、活动态及玻璃对比度，不仅补翻译；同步首页静态回退摘要/日期和脚本缓存。删除/修改公告不再生成“删改公告”的新公告，文档仍随实际网站变更更新。

## 7. 验证入口与已知边界

**长期验证规则**　无需在实体设备的 Safari 浏览器上验证。保留 Safari 兼容性要求，按改动使用可用的浏览器和模拟视口检查。如实注明实际环境，不能把 Chromium 手机视口或 WebKit 自动化测试称为 Safari 真机实测。无需把缺少 Safari 真机列为待办、发布阻碍或每次交付的固定提醒。

### 按现象排查

| 现象 | 先查哪里 | 用什么操作确认 |
| --- | --- | --- |
| 转屏后点首页又回到旧面板 | `scripts/theme-effects.js` 的 `request`、`restoreScreen` 和宽度变化处理。手机三个面板共用一条浏览历史，退出时画面和记录要同步。 | 手机打开搜索，宽度从 700px 变为 701px 再缩回。打开常用，点首页，应回到原页面，原链接参数和平台仍在。 |
| 搜索框重叠或无法输入斜杠 | 检查手机面板与共享搜索的快捷键处理顺序。面板打开时不能触发第二个搜索弹窗。 | 搜索、常用、设置内按 Ctrl/⌘+K 或 /，不应叠窗。输入框内能输入 /，退出面板后快捷搜索可用。 |
| 首页只找到专区，搜索结果却能直达子项 | 先核对[两种搜索的职责](#首页与资源库)，再查 `resource-catalog.js` 的父级、别名和去向标签。 | 用「投屏」验证。首页筛选显示手机工具，快捷搜索直达 scrcpy 官方项目页。 |
| 同一处修改只有一个版本可见 | 先查[三版生成与缓存](#三版生成与缓存)，再核对实际加载的资源地址及玻璃偏好。 | 检查主站和两个独立版的同一路径，比较首次访问、刷新和已有偏好。 |

### 按改动选择测试

从仓库根目录运行。生成文件的只读检查见[三版生成与缓存](#三版生成与缓存)。`python tests/build-editions.py` 在临时副本测试构建，`node tests/offline-fallback.cjs` 模拟三版缓存故障、断网命中、503 与 404。这两项都不需要启动网站。

浏览器测试需要 Node.js、Playwright 和 Chromium。先运行 `python -m http.server 8000 --bind 127.0.0.1`，另开终端把表中 `<URL>` 换成 `http://127.0.0.1:8000`。显式传主站地址，不带末尾斜杠，避免各脚本默认端口不同或重复拼接独立版路径。默认浏览器路径为 `/usr/bin/chromium`，只有读取 `CHROMIUM_PATH` 的脚本支持替换路径。

| 检查 | 用途 |
| --- | --- |
| `node --check scripts/<文件>.js`、`git diff --check` | 语法/差异；另核对所有站内路径、外部目标与资源版本 |
| `node tests/shared-interactions.cjs <URL>` | 七套主题的首页、手机导航、下载页与平台切换 |
| `node tests/theme-material.cjs <URL>` | 玻璃版七主题深浅模式、桌面及手机宽度、开关记忆、底栏和折射回退，另查主站七主题实际折射、WebGL 滑块的有效像素、禁用 WebGL 的备用滑块、触摸拖动与取消、公告展开、内页底栏、偏好隔离和无玻璃版省略开关 |
| `node tests/search-destinations.cjs <URL>` | 三个版本桌面和 320px 手机搜索去向、提示、收藏、快捷键防叠窗及 700/701px 转屏返回 |
| `node tests/library-experience.cjs <URL>` | 原资源保留、专区条目四语言镜像、收藏/排序/持久化、别名/历史/返回、动态复制/降级、存储拒绝和七主题布局 |
| `node tests/site-style.cjs <URL> mtf` | 根目录正式页面、经典对照、五色/三模式/四语言、七主题偏好、搜索/公告/平台与系统主题（可改参数检查其他独立风格） |
| `node tests/theme-picker.cjs <URL>` | 手机风格折叠、键盘、桌面列表、四语言与三套背景浓度跨页记忆 |
| `node tests/slider-geometry.cjs <URL> [逗号分隔页面]` | 七风格各指示块边界/两端留白、320/390/768/1440、四语言、动画终点/减少动态效果 |
| `node tests/style-isolation.cjs <URL> <Git基线>` | 修改前后旧风格计算样式对照；基线须按此次改动核对，历史 SHA 不盲用 |
| `node tests/columbina-art.cjs <URL>` / `node tests/furina-art.cjs <URL>` | 分别检查角色构图/按需加载/切换隐藏/来源/失败降级；芙宁娜支持 `--live` 实连核验 |
| `node tests/small-bugfixes.cjs <URL>` | 工具分类合并、九页平台键盘/点击、实际 Apple 后备字形、七风格窄屏 |
| `node tests/removed-style.cjs <URL>` | 删除前后风格清单差异、五个专属文件确实删除、根目录正式页面四语言无残留/请求、经典偏好恢复、其余数据保留和存储拒绝 |
| `node tests/mtf-theme.cjs <URL>` | MTF 旗帜安全源码/哈希、同源按需加载、正式页面全屏/滚动构图与滑块、四语言、切换隐藏及失败/超时/迟到恢复 |

MTF 专项通过浏览器截图逐行核对手机、桌面和超宽屏的五条等高横纹，并核对图片失败、超时与迟到恢复时的画面。

`site-style.cjs` 和 `removed-style.cjs` 动态读取根目录 HTML。主题配色组合另在五个代表页面上检查。部分专项脚本依赖历史版本，`library-experience.cjs`、`removed-style.cjs` 分别读取 `dbe9c44`、`a90bef1`。若仓库只下载了近期历史，先核实远端并按需取回对应提交，例如 `git fetch --no-tags --depth=1 origin a90bef16de8945194a1cb4c27a33ae94276ed60a`。报告覆盖范围时按本轮实际执行结果填写。

涉及滑块须测实际指示块几何（已有标准误差 <0.12px），不只测页面无横向溢出；真实图片请求与确定性回退分开验证。历史线上浏览器测试只限定信任当前环境代理 CA 的 SPKI，没有关闭全局 TLS 验证。

### 交付前核对

遇到 Pages 404，分别检查实际网址、发布分支与目录、部署记录和未登录访问。对照本人其他公开仓库、其他开发者的公开仓库及另一 Pages 站点。记录各自的返回状态，区分单页路径问题、发布异常和公开可见性问题。构建成功或本人登录后可见，都不足以确认访客能打开网站。

只改文档时，核对原意和链接，确认差异清单只含预期文档。推送后比对远端正文与本地提交，确认网站文件与备份一致。网站改动至少核对以下项目。

- [ ] 编辑前完整备份分支/Tags 已核验；回滚不覆盖维护文档。
- [ ] 四语言、五色对控件及图形的联动、浅/深/跟随系统正确。
- [ ] 平台只切内容、明确外链按钮/直达卡片才导航；链接与站内路径正确。
- [ ] 手机导航、搜索、设置不重叠且易点按；相关主题、滑块、键盘/焦点检查通过。
- [ ] JS 语法、差异、运行资源缓存版本、README/目录/交接记录同步。
- [ ] 推送 `main` 后核验 Pages 实际页面；仅文档任务则核对远端文档及网站未变。

### 已知边界

以下是需要留意的限制与未来选项。是否有未完成任务，按最新提交、实际发布与用户要求核对。

- 真实 Android Chrome 的视觉、键盘唤起、滚动、深色和各运营商网络仍需实机；自动浏览器检查不能代替。
- 外链受第三方及地区网络限制；HMCL 固定 `v3.16.4` 不自动更新，原神 APK 固定版本、APKPure 包格式/可用性、图吧官网迁移都需维护时核验。
- JPEG favicon 对旧平台可能不如 PNG/ICO 稳定；是否生成标准多尺寸版本由用户决定，不能换掉原图。
- 页面内字典/设置/弹窗仍分散；增删文案/入口逐页同步四语言、README、首页简介与目录镜像，不误认为旧 `site.js` 已在运行。
- Minecraft 后续入口按用户实际需求加；遗留文件仅归档，删除另评估；旧图片源任务不继续，新 MTF 素材按明确新需求维护。

## 8. 维护记录

### 2026-12-14 · 滑块直接使用上游 GlassLens

- 上次仅复用了部分算法，整枚图标一起缩放，无法表现演示中边缘经过文字时的折射。按用户要求直接使用 [bilalgursen/liquid-glass 的 ce60ac1](https://github.com/bilalgursen/liquid-glass/tree/ce60ac1563d41a28db965233eeb793e6608b7774/src/components/liquid-glass)。保留 MIT 声明。`scripts/vendor/liquid-glass.js` 用 esbuild 0.25.12 将 `engine.ts` 与 `dom-snapshot.ts` 打包为浏览器模块，保留原绘制程序。`scripts/dock-lens.js` 将 `glass-lens.tsx` 的组件挂载改为本站按钮、图标和选中状态，沿用原按住、拖动、折射和回弹参数。
- `scripts/glass-effects.js` 与 `styles/themes/liquid-glass.css` 负责开关、可见控件加载和兼容处理。手机底栏、下载平台、桌面设置分段选择共用引擎，动作仍由现有导航执行。顶栏、公告和 HUD 保留原效果。默认关闭、按主题分版记忆和辅助显示偏好不变。
- `scripts/app.js` 增加四语公告。更新根页面版本，`sw.js` 预存两个模块，`tools/build-editions.py` 在无玻璃版剔除这两项。生成两套独立版，无玻璃版仅首页共享公告脚本版本变化。同步 README 与维护导航。
- `tests/theme-material.cjs` 检查画布实际输出、七主题滑动和禁用 WebGL 回退。Chromium 软件绘图下通过桌面及手机视口、深浅色、取消和快速点击、平台和设置切换、拖动时丢失图形上下文、减少动态效果、模拟键盘占位搜索「投屏」与恢复滚动、四语公告和三版 84 页离线访问。对照原站 Tabs 与本站同宽截图，保留本站图标、文字、尺寸和配色。未测实体设备帧率和 Safari。
- 备份时间 2026-12-14 10:43:57 UTC，已核对分支 `backup/pre-change-2026-12-14_10-43-57_UTC` 和带注释标签 `backup-2026-12-14_10-43-57_UTC` 均指向 `a1f04b6cf2dfcf0650f8a98941aed5d725414469`。

### 2026-12-14 · Liquid Glass UI 与手机滑块

- [演示站](https://liquidglass.onemorethink.dev/) 和 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass/tree/ce60ac1563d41a28db965233eeb793e6608b7774) 属于同一项目。移植 GlassLens 的移动与按压交互、physics.ts 的弹簧响应和 refractionMap.ts 的边缘位移算法，保留 `scripts/glass-effects.js` 末尾的完整 MIT 许可。站内继续用原生网页控件，未引入 React、页面截图或持续渲染循环。
- `scripts/glass-effects.js` 将径向折射和原有边缘方向结合，强度按八次方衰减，最大位移 12px。底栏移动时把底板与滑块分层，各自读取背景。触摸操作独立于折射，画布不可用时也能拖动。`styles/themes/liquid-glass.css` 负责对角光、滑块伸展与回弹、图标放大、按钮和弹层反馈。普通模式、各主题配色与无玻璃版开关规则不变。
- `scripts/app.js` 增加四语言公告，`README.md` 补充操作说明。更新根页面资源版本及 `sw.js`，重新生成两个独立版。无玻璃版只更新首页共享公告脚本的版本号，继续过滤玻璃公告。
- `tests/theme-material.cjs` 加入从图标起拖、经过中间项不跳转、取消和拖回首页的触摸回归检查。Chromium 桌面和手机视口通过七主题深浅色与偏好、底栏及内页、分段控件、快速点按、减少动态效果与降低透明度、禁用折射、模拟键盘占位搜索、三版搜索、四语言公告和 84 页离线访问检查。核对条纹背景移动透镜有独立折射，其他浏览器实际光学表现与真机帧率未测。
- 备份时间 2026-12-14 10:29:57 UTC，已核对分支 `backup/pre-change-2026-12-14_10-29-57_UTC` 和带注释标签 `backup-2026-12-14_10-29-57_UTC` 均指向 `540e7ecdd53b1c9ba5275c0c1b19b1fa6cbcec7c`。

### 2026-12-13 · 七套主题适配液态玻璃边缘

- 参考 [Amir Mushich 的 Liquid Glass](https://amirmushich.com/lab/liquid-glass/) 及[导出组件](https://amirmushich.com/lab/liquid-glass/tool/liquid-glass.js)的透镜原理。本站需要透出滚动的网页，沿用本地背景滤镜，未引入参考站的照片、编辑器、脚本或持续绘制循环。
- `scripts/glass-effects.js` 按面板短边的 30%（上限 24px）计算边缘范围，向内按四次方减弱，位移上限 8px，四角分别取样。`styles/themes/liquid-glass.css` 负责一像素的对角反光和兼容样式。其他六套主题的收起公告和状态面板保留自身底色，混入比例 56%，模糊 4px。JY//OS 底栏仍用浅色 2%、深色 3% 和 3px 模糊，选中块不变。
- 根目录各页接入共享脚本，`scripts/app.js` 新增四语言玻璃更新，`sw.js` 更新主站与玻璃版缓存。通过 `tools/build-editions.py` 生成独立版。无玻璃版只同步首页公告脚本版本号，过滤此次公告，不载入玻璃资源。
- 扩展 `tests/theme-material.cjs`，检查浏览器实际应用的滤镜、主题切换、内页、公告展开及辅助显示回退。Chromium 桌面和手机视口通过七主题明暗与偏好、三版搜索、84 个离线页面和生成一致性检查。并行测试时页面加载曾超过 5 秒，延长测试导航等待后重跑通过。手机宽度下深浅两种模式均验证条纹背景只在边缘弯折，模拟键盘占位后「投屏」可点，收起后恢复滚动位置。其他引擎依赖样式回退，未验证其实际观感。
- 备份时间 2026-12-13 23:05:04 UTC，已核对分支 `backup/pre-change-2026-12-13_23-05-04_UTC` 和带注释标签 `backup-2026-12-13_23-05-04_UTC` 均指向 `c8a38973f2d90fc16a67df9cfb479ae1771a4042`。

### 2026-12-13 · 取消 Safari 真机验证要求

- 仅修改 `CODEX_HANDOFF.md` 第 4、7 节及本记录。玻璃预览改用手机宽度模拟键盘占位，保留兼容性、搜索可用性和滚动恢复检查。旧测试记录原样保留。
- 完整备份分支 `backup/pre-change-2026-12-13_11-40-31_UTC` 和带注释标签 `backup-2026-12-13_11-40-31_UTC` 已核验指向 `9db997b085e259d226138070098db6db6099b7ef`。已核对现行规则与历史记录，网站文件未改动。

### 2026-12-12 · 手机底栏返回和搜索快捷键

- 复现横竖屏切换后点首页重新打开旧面板、快捷键在手机面板上另开搜索框。`scripts/theme-effects.js` 退出手机布局时同步退出面板历史，切换面板复用当前记录，并阻止搜索快捷键重复触发。保留输入框输入、原主题、玻璃与动效。
- `tests/search-destinations.cjs` 加入三版面板回归。同步 `scripts/app.js` 四语公告、HTML 引用、`sw.js` 与 `tools/build-editions.py` 缓存版本，重新生成两版。交接文档补充故障排查，旧记录原文归档。
- 备份分支 `backup/pre-change-2026-12-12_09-40-09_UTC` 和带注释标签 `backup-2026-12-12_09-40-09_UTC` 已核验指向 `81b5c07932bbcf8db672a3c0bc2f82f7d8ee23c8`。
- Chromium 通过三版七主题的转屏返回、原网址参数与平台保持检查。另验证搜索、收藏、快捷键、800 项四语卡片对照、29 个下载链接复制、336 组资源布局、300 组公告显示及 84 页离线访问。手机宽度由浏览器模拟，未实测实体 iPhone Safari、系统键盘或 Android 真机。

### 历史记录

较早资源库验收：14 项首页逐字段、28 项专区 × 四语言 = 112 项、29 个平台下载复制、当时七主题共 336 组布局，以及 17 页/300 组主题回归通过；`bef84b0` 的线上验收成功。更早测试数字、截图、SHA 和局限全部见原文归档，不当作每次都已重跑；移除旧主题与新增 MTF 的分别检查见历史维护记录。

- 2026-11-11 精简前的[交接原文](docs/history/CODEX_HANDOFF-2026-11-11-original.md)与[该次整理说明](docs/HANDOFF_SIMPLIFICATION.md)。
- [2026-11-11 至 2026-12-05 的详细记录](docs/history/maintenance-2026-11-11--12-05.md)保留历次需求、实现、回滚点、备份、测试范围和已撤回决定。现行规则见上文。
- [2026-12-05（续）至 2026-12-08 的详细记录](docs/history/maintenance-2026-12-05--12-08.md)保留资源扩充、工具分组、玻璃版本及交付规范变更。
- [2026-12-09 至 2026-12-12 手机导航修复前的详细记录](docs/history/maintenance-2026-12-09--12-12.md)保留历次玻璃调整、搜索标签、性能优化、交接整理和测试修正。

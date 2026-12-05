/* Shared resource index. home entries feed the home library; child entries mirror
   existing hub cards for favorites and quick search. Update all four languages
   here when changing a matching hub card; tests/library-experience.cjs checks parity.
   source describes the destination, never an endorsement of an internal hub. */
window.JYCatalog = [
  {
    "id": "mdn",
    "category": "development",
    "url": "https://developer.mozilla.org/zh-CN/",
    "domain": "developer.mozilla.org",
    "glyph": "</>",
    "x": "78%",
    "y": "20%",
    "content": {
      "zh-CN": [
        "MDN Web Docs",
        "完整可靠的 Web 技术文档，适合查询 HTML、CSS 与 JavaScript。"
      ],
      "zh-TW": [
        "MDN Web Docs",
        "完整可靠的 Web 技術文件，適合查詢 HTML、CSS 與 JavaScript。"
      ],
      "en": [
        "MDN Web Docs",
        "Reliable web documentation for HTML, CSS, JavaScript, and browser APIs."
      ],
      "ja": [
        "MDN Web Docs",
        "HTML、CSS、JavaScript、ブラウザー API の信頼できる技術資料。"
      ]
    },
    "home": true,
    "source": "official",
    "platforms": [
      "web"
    ],
    "aliases": [
      "MDN",
      "Mozilla",
      "HTML",
      "CSS",
      "JavaScript"
    ]
  },
  {
    "id": "github",
    "category": "development",
    "url": "https://github.com/",
    "domain": "github.com",
    "glyph": "{ }",
    "x": "24%",
    "y": "18%",
    "content": {
      "zh-CN": [
        "GitHub",
        "托管代码、管理项目并探索全球开发者的开源作品。"
      ],
      "zh-TW": [
        "GitHub",
        "託管程式碼、管理專案並探索全球開發者的開源作品。"
      ],
      "en": [
        "GitHub",
        "Host code, manage projects, and explore open-source work from developers worldwide."
      ],
      "ja": [
        "GitHub",
        "コードのホスティング、プロジェクト管理、オープンソース探索の定番。"
      ]
    },
    "home": true,
    "source": "official",
    "platforms": [
      "web"
    ],
    "aliases": [
      "GitHub",
      "git",
      "开源",
      "開源"
    ]
  },
  {
    "id": "apple-dev",
    "category": "development",
    "url": "https://developer.apple.com/",
    "domain": "developer.apple.com",
    "glyph": "⌘",
    "x": "72%",
    "y": "78%",
    "content": {
      "zh-CN": [
        "Apple Developer",
        "Apple 平台的设计规范、开发文档、示例代码与工具入口。"
      ],
      "zh-TW": [
        "Apple Developer",
        "Apple 平台的設計規範、開發文件、範例程式碼與工具入口。"
      ],
      "en": [
        "Apple Developer",
        "Design guidance, documentation, sample code, and tools for Apple platforms."
      ],
      "ja": [
        "Apple Developer",
        "Apple プラットフォーム向けの設計指針、資料、サンプル、ツール。"
      ]
    },
    "home": true,
    "source": "official",
    "platforms": [
      "web"
    ],
    "aliases": [
      "Apple",
      "iOS",
      "macOS",
      "苹果开发",
      "蘋果開發"
    ]
  },
  {
    "id": "freecodecamp",
    "category": "learning",
    "url": "https://www.freecodecamp.org/chinese/",
    "domain": "freecodecamp.org",
    "glyph": "01",
    "x": "18%",
    "y": "72%",
    "content": {
      "zh-CN": [
        "freeCodeCamp",
        "通过课程和实践项目免费学习编程与 Web 开发。"
      ],
      "zh-TW": [
        "freeCodeCamp",
        "透過課程和實作專案免費學習程式設計與 Web 開發。"
      ],
      "en": [
        "freeCodeCamp",
        "Learn programming and web development through free lessons and practical projects."
      ],
      "ja": [
        "freeCodeCamp",
        "無料のレッスンと実践プロジェクトでプログラミングを学べます。"
      ]
    },
    "home": true,
    "source": "official",
    "platforms": [
      "web"
    ],
    "aliases": [
      "freeCodeCamp",
      "编程",
      "程式設計"
    ]
  },
  {
    "id": "japanese-study",
    "category": "learning",
    "url": "/liquid-glass/japanese.html",
    "domain": "jiyouyang.github.io",
    "glyph": "あ",
    "content": {
      "zh-CN": [
        "日语学习",
        "整理日语模考、错题与复习资料。"
      ],
      "zh-TW": [
        "日語學習",
        "整理日語模考、錯題與複習資料。"
      ],
      "en": [
        "Japanese Study",
        "Organize Japanese mock exams, mistakes, and review materials."
      ],
      "ja": [
        "日本語学習",
        "日本語の模試結果、間違えた問題、復習資料を整理できます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "web"
    ],
    "aliases": [
      "日语",
      "日語",
      "Japanese",
      "JLPT study",
      "日本語",
      "復習"
    ],
    "internal": true,
    "x": "28%",
    "y": "35%"
  },
  {
    "id": "jlpt",
    "category": "learning",
    "url": "https://www.jlpt.jp/cn/",
    "domain": "jlpt.jp",
    "glyph": "あ",
    "x": "82%",
    "y": "24%",
    "content": {
      "zh-CN": [
        "JLPT",
        "日语能力考试官方信息、考试安排和练习样题。"
      ],
      "zh-TW": [
        "JLPT",
        "日語能力考試官方資訊、考試安排和練習題。"
      ],
      "en": [
        "JLPT",
        "Official test information, schedules, and sample questions for Japanese learners."
      ],
      "ja": [
        "JLPT",
        "日本語能力試験の公式情報、日程、問題例を確認できます。"
      ]
    },
    "home": false,
    "source": "official",
    "platforms": [
      "web"
    ],
    "aliases": [
      "JLPT",
      "日语考试",
      "日語考試",
      "日本語能力試験"
    ],
    "parent": "japanese-study"
  },
  {
    "id": "jisho",
    "category": "tools",
    "url": "https://jisho.org/",
    "domain": "jisho.org",
    "glyph": "辞",
    "x": "20%",
    "y": "22%",
    "content": {
      "zh-CN": [
        "Jisho",
        "简洁好用的日英词典，支持汉字、例句与多种检索方式。"
      ],
      "zh-TW": [
        "Jisho",
        "簡潔好用的日英辭典，支援漢字、例句與多種檢索方式。"
      ],
      "en": [
        "Jisho",
        "A fast Japanese–English dictionary with kanji, examples, and flexible search."
      ],
      "ja": [
        "Jisho",
        "漢字、例文、多彩な検索に対応した使いやすい日英辞書。"
      ]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "Jisho",
      "辞书",
      "辭典",
      "词典",
      "辞書"
    ],
    "parent": "japanese-study"
  },
  {
    "id": "caniuse",
    "category": "tools",
    "url": "https://caniuse.com/",
    "domain": "caniuse.com",
    "glyph": "✓",
    "x": "76%",
    "y": "76%",
    "content": {
      "zh-CN": [
        "Can I use",
        "快速查看 Web 功能在不同浏览器和版本中的兼容情况。"
      ],
      "zh-TW": [
        "Can I use",
        "快速查看 Web 功能在不同瀏覽器和版本中的相容情況。"
      ],
      "en": [
        "Can I use",
        "Check browser support for web features across versions and platforms."
      ],
      "ja": [
        "Can I use",
        "Web 機能のブラウザー・バージョン別対応状況をすぐ確認できます。"
      ]
    },
    "home": true,
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "Can I use",
      "caniuse",
      "浏览器兼容",
      "瀏覽器相容"
    ]
  },
  {
    "id": "computer",
    "category": "tools",
    "url": "/liquid-glass/computer-tools.html",
    "domain": "jiyouyang.github.io/computer-tools",
    "glyph": "PC",
    "x": "78%",
    "y": "22%",
    "internal": true,
    "content": {
      "zh-CN": [
        "电脑工具",
        "进入电脑工具专区，查看 Chrome、Python、Steam、图吧工具箱、IDM、IDM_Cracker、Watt 工具箱、v2rayN、海盗船 BT 下载和 Nyaa BT 下载。"
      ],
      "zh-TW": [
        "電腦工具",
        "進入電腦工具專區，查看 Chrome、Python、Steam、圖吧工具箱、IDM、IDM_Cracker、Watt 工具箱、v2rayN、海盜船 BT 下載和 Nyaa BT 下載。"
      ],
      "en": [
        "PC Tools",
        "Open the PC Tools hub for Chrome, Python, Steam, Tuba Toolbox, IDM, IDM_Cracker, Watt Toolkit, v2rayN, The Pirate Bay, and Nyaa."
      ],
      "ja": [
        "PC ツール",
        "PC ツールのページで Chrome、Python、Steam、図吧ツールボックス、IDM、IDM_Cracker、Watt Toolkit、v2rayN、The Pirate Bay、Nyaa を確認できます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "desktop"
    ],
    "aliases": [
      "电脑工具",
      "電腦工具",
      "PC tools",
      "Chrome",
      "Python",
      "Steam",
      "图吧",
      "IDM",
      "Watt",
      "v2rayN"
    ]
  },
  {
    "id": "phone-tools",
    "category": "tools",
    "url": "/liquid-glass/phone-tools.html",
    "domain": "jiyouyang.github.io",
    "glyph": "i/O",
    "x": "58%",
    "y": "27%",
    "content": {
      "zh-CN": [
        "手机工具",
        "集中查找 iPhone 与 Android 的设备服务、备份、应用和系统工具。"
      ],
      "zh-TW": [
        "手機工具",
        "集中查找 iPhone 與 Android 的裝置服務、備份、應用程式和系統工具。"
      ],
      "en": [
        "Phone Tools",
        "Find device services, backup tools, apps and system utilities for iPhone and Android."
      ],
      "ja": [
        "スマートフォンツール",
        "iPhoneとAndroidの端末サービス、バックアップ、アプリ、システムツールを探せます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "ios",
      "android"
    ],
    "aliases": [
      "手机工具",
      "手機工具",
      "iOS",
      "iPhone",
      "Android",
      "安卓",
      "スマートフォン",
      "phone tools"
    ],
    "internal": true
  },
  {
    "id": "steamdb",
    "category": "games",
    "url": "https://steamdb.info/",
    "domain": "steamdb.info",
    "glyph": "DB",
    "x": "22%",
    "y": "80%",
    "content": {
      "zh-CN": [
        "SteamDB",
        "查询 Steam 游戏价格、更新记录、在线人数与历史数据。"
      ],
      "zh-TW": [
        "SteamDB",
        "查詢 Steam 遊戲價格、更新記錄、線上人數與歷史資料。"
      ],
      "en": [
        "SteamDB",
        "Explore Steam pricing, update history, player counts, and historical data."
      ],
      "ja": [
        "SteamDB",
        "Steam の価格、更新履歴、プレイヤー数、過去データを確認できます。"
      ]
    },
    "home": true,
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "SteamDB",
      "Steam",
      "游戏价格",
      "遊戲價格"
    ]
  },
  {
    "id": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft.html",
    "domain": "jiyouyang.github.io/minecraft",
    "glyph": "MC",
    "x": "78%",
    "y": "22%",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft",
        "进入 Minecraft 专区，浏览国服与基岩版下载、Java 版模组、启动器等内容。"
      ],
      "zh-TW": [
        "Minecraft",
        "進入 Minecraft 專區，瀏覽中國版與基岩版下載、Java 版模組、啟動器等內容。"
      ],
      "en": [
        "Minecraft",
        "Explore Minecraft China and Bedrock downloads, Java mods, launchers, and more."
      ],
      "ja": [
        "Minecraft",
        "Minecraft 専用ページで、中国版・統合版のダウンロードや Java 版の MOD・ランチャーを探せます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "desktop",
      "android",
      "ios"
    ],
    "aliases": [
      "MC",
      "Minecraft",
      "我的世界",
      "マイクラ"
    ]
  },
  {
    "id": "genshin",
    "category": "games",
    "url": "/liquid-glass/genshin.html",
    "domain": "jiyouyang.github.io/genshin",
    "glyph": "GI",
    "x": "24%",
    "y": "24%",
    "internal": true,
    "content": {
      "zh-CN": [
        "原神",
        "进入原神专区，查看多平台下载、国服官网与可用兑换码。"
      ],
      "zh-TW": [
        "原神",
        "進入原神專區，查看多平台下載、國服官網與可用兌換碼。"
      ],
      "en": [
        "Genshin Impact",
        "Find downloads, the mainland China official site, and available redemption codes in the Genshin Impact hub."
      ],
      "ja": [
        "原神",
        "原神専用ページで、ダウンロード、中国版公式サイト、利用可能な交換コードを確認できます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "原神",
      "Genshin",
      "GI"
    ]
  },
  {
    "id": "hsr",
    "category": "games",
    "url": "/liquid-glass/hsr.html",
    "domain": "jiyouyang.github.io/hsr",
    "glyph": "HSR",
    "x": "24%",
    "y": "76%",
    "internal": true,
    "content": {
      "zh-CN": [
        "崩坏：星穹铁道",
        "进入崩铁专区，查看国际版多平台下载、国服官网与可用兑换码。"
      ],
      "zh-TW": [
        "崩壞：星穹鐵道",
        "進入星穹鐵道專區，查看國際版多平台下載、國服官網與可用兌換碼。"
      ],
      "en": [
        "Honkai: Star Rail",
        "Find global downloads, the mainland China official site, and available redemption codes in the Honkai: Star Rail hub."
      ],
      "ja": [
        "崩壊：スターレイル",
        "専用ページでグローバル版のダウンロード、中国版公式サイト、利用可能な交換コードを確認できます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "崩铁",
      "崩鐵",
      "星铁",
      "星穹鐵道",
      "Honkai",
      "HSR",
      "スターレイル"
    ]
  },
  {
    "id": "zzz",
    "category": "games",
    "url": "/liquid-glass/zzz.html",
    "domain": "jiyouyang.github.io/zzz",
    "glyph": "ZZZ",
    "x": "78%",
    "y": "24%",
    "internal": true,
    "content": {
      "zh-CN": [
        "绝区零",
        "进入绝区零专区，查看国际版多平台下载、国服官网与可用兑换码。"
      ],
      "zh-TW": [
        "絕區零",
        "進入絕區零專區，查看國際版多平台下載、國服官網與可用兌換碼。"
      ],
      "en": [
        "Zenless Zone Zero",
        "Find global downloads, the mainland China official site, and available redemption codes in the Zenless Zone Zero hub."
      ],
      "ja": [
        "ゼンレスゾーンゼロ",
        "専用ページでグローバル版のダウンロード、中国版公式サイト、利用可能な交換コードを確認できます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "绝区零",
      "絕區零",
      "ZZZ",
      "Zenless",
      "ゼンゼロ"
    ]
  },
  {
    "id": "endfield",
    "category": "games",
    "url": "/liquid-glass/endfield.html",
    "domain": "jiyouyang.github.io/endfield",
    "glyph": "AE",
    "x": "76%",
    "y": "72%",
    "internal": true,
    "content": {
      "zh-CN": [
        "明日方舟：终末地",
        "进入终末地专区，查看国际版多平台下载、国服官网与兑换码查询。"
      ],
      "zh-TW": [
        "明日方舟：終末地",
        "進入終末地專區，查看國際版多平台下載、國服官網與兌換碼查詢。"
      ],
      "en": [
        "Arknights: Endfield",
        "Find global downloads, the mainland China official site, and redemption codes in the Endfield hub."
      ],
      "ja": [
        "アークナイツ：エンドフィールド",
        "専用ページでグローバル版のダウンロード、中国版公式サイト、交換コードの確認先を探せます。"
      ]
    },
    "home": true,
    "source": "hub",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "终末地",
      "終末地",
      "Endfield",
      "エンドフィールド"
    ]
  },
  {
    "id": "minecraft-card",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-download.html",
    "domain": "jiyouyang.github.io/minecraft-download",
    "glyph": "MC",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft 基岩版下载",
        "支持 Windows 与 Android 双端，选择对应平台前往下载。"
      ],
      "zh-TW": [
        "Minecraft 基岩版下載",
        "支援 Windows 與 Android 雙端，選擇對應平台前往下載。"
      ],
      "en": [
        "Minecraft Bedrock Edition Download",
        "Supports both Windows and Android; choose a platform to continue."
      ],
      "ja": [
        "Minecraft 統合版ダウンロード",
        "Windows と Android の両方に対応しています。プラットフォームを選んで進んでください。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android"
    ],
    "aliases": [
      "基岩版",
      "統合版",
      "Bedrock"
    ]
  },
  {
    "id": "minecraft-mods",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-mods.html",
    "domain": "jiyouyang.github.io/minecraft-mods",
    "glyph": "MOD",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft Java 版模组下载",
        "在 CurseForge 与 Modrinth 中选择模组来源并前往对应网站。"
      ],
      "zh-TW": [
        "Minecraft Java 版模組下載",
        "在 CurseForge 與 Modrinth 中選擇模組來源並前往對應網站。"
      ],
      "en": [
        "Minecraft Java Mods",
        "Choose CurseForge or Modrinth as your mod source and open the matching website."
      ],
      "ja": [
        "Minecraft Java 版 MOD ダウンロード",
        "CurseForge または Modrinth を選び、対応する MOD サイトへ進みます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "java"
    ],
    "aliases": [
      "模组",
      "模組",
      "MOD",
      "CurseForge",
      "Modrinth"
    ]
  },
  {
    "id": "minecraft-launcher",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-launchers.html",
    "domain": "jiyouyang.github.io/minecraft-launchers",
    "glyph": "JAVA",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft Java 版启动器下载",
        "适用于桌面端，可选择官方启动器、PCL 或 HMCL。"
      ],
      "zh-TW": [
        "Minecraft Java 版啟動器下載",
        "適用於桌面端，可選擇官方啟動器、PCL 或 HMCL。"
      ],
      "en": [
        "Minecraft Java Launchers",
        "For desktop use; choose the official launcher, PCL, or HMCL."
      ],
      "ja": [
        "Minecraft Java 版ランチャー",
        "デスクトップ向けです。公式ランチャー、PCL、HMCL から選べます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "desktop"
    ],
    "aliases": [
      "启动器",
      "啟動器",
      "launcher",
      "PCL",
      "HMCL"
    ]
  },
  {
    "id": "minecraft-mobile",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-mobile.html",
    "domain": "jiyouyang.github.io/minecraft-mobile",
    "glyph": "MOB",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft Java 版移动端下载",
        "支持 Android 与 iOS，可选择对应的移动端启动器下载入口。"
      ],
      "zh-TW": [
        "Minecraft Java 版行動端下載",
        "支援 Android 與 iOS，可選擇對應的行動端啟動器下載入口。"
      ],
      "en": [
        "Minecraft Java Mobile Downloads",
        "Supports Android and iOS, with a mobile launcher download option for each platform."
      ],
      "ja": [
        "Minecraft Java 版モバイルダウンロード",
        "Android と iOS に対応し、それぞれのモバイルランチャーを選べます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "android",
      "ios"
    ],
    "aliases": [
      "移动端",
      "行動端",
      "mobile",
      "FCL",
      "Amethyst"
    ]
  },
  {
    "id": "minecraft-seed",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-seed.html",
    "domain": "jiyouyang.github.io/minecraft-seed",
    "glyph": "SEED",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft 种子查询",
        "可输入自己想查的种子号，选择查询网站查看种子地图。"
      ],
      "zh-TW": [
        "Minecraft 種子查詢",
        "可輸入想查詢的種子編號，選擇網站查看種子地圖。"
      ],
      "en": [
        "Minecraft Seed Lookup",
        "Enter the seed number you want to check and choose a site to view its map."
      ],
      "ja": [
        "Minecraft シード検索",
        "調べたいシード値を入力し、サイトを選んでマップを確認できます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "web"
    ],
    "aliases": [
      "种子",
      "種子",
      "seed",
      "Chunkbase"
    ]
  },
  {
    "id": "minecraft-china",
    "parent": "minecraft",
    "category": "games",
    "url": "/liquid-glass/minecraft-china.html",
    "domain": "jiyouyang.github.io/minecraft-china",
    "glyph": "CN",
    "internal": true,
    "content": {
      "zh-CN": [
        "Minecraft 国服下载",
        "提供安卓端、电脑端与 iOS 端，选择平台后前往官方页面下载。"
      ],
      "zh-TW": [
        "Minecraft 中國版下載",
        "提供 Android、電腦與 iOS 版本，選擇平台後前往官方頁面下載。"
      ],
      "en": [
        "Minecraft China Downloads",
        "Choose Android, PC, or iOS, then continue to its official download page."
      ],
      "ja": [
        "Minecraft 中国版ダウンロード",
        "Android・PC・iOS から選び、公式ダウンロードページへ進めます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国服",
      "國服",
      "中國版",
      "中国版",
      "China",
      "网易",
      "網易"
    ]
  },
  {
    "id": "genshin-download",
    "parent": "genshin",
    "category": "games",
    "url": "/liquid-glass/genshin-download.html",
    "domain": "jiyouyang.github.io/genshin-download",
    "glyph": "GI",
    "internal": true,
    "content": {
      "zh-CN": [
        "原神国际版下载",
        "选择 Android、iOS 或 Windows，再前往对应的下载页面。"
      ],
      "zh-TW": [
        "原神國際版下載",
        "選擇 Android、iOS 或 Windows，再前往對應的下載頁面。"
      ],
      "en": [
        "Genshin Impact Global Download",
        "Choose Android, iOS, or Windows, then open the matching download page."
      ],
      "ja": [
        "原神グローバル版ダウンロード",
        "Android・iOS・Windows から選び、対応するダウンロードページへ進みます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国际版",
      "國際版",
      "global",
      "グローバル",
      "download"
    ]
  },
  {
    "id": "genshin-cn-download",
    "parent": "genshin",
    "category": "games",
    "url": "https://ys.mihoyo.com/main/m/?from_fab=1",
    "domain": "ys.mihoyo.com",
    "glyph": "CN",
    "internal": false,
    "content": {
      "zh-CN": [
        "原神国服下载",
        "直接前往原神国服官网，选择适合设备的版本下载。"
      ],
      "zh-TW": [
        "原神國服下載",
        "直接前往原神國服官網，選擇適合裝置的版本下載。"
      ],
      "en": [
        "Genshin Impact China Download",
        "Go directly to the official mainland China site to choose a download for your device."
      ],
      "ja": [
        "原神中国版ダウンロード",
        "中国本土向けの公式サイトへ直接移動し、端末に合うダウンロードを選べます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国服",
      "國服",
      "China",
      "中国版"
    ]
  },
  {
    "id": "genshin-codes",
    "parent": "genshin",
    "category": "games",
    "url": "https://www.crimsonwitch.com/codes/Genshin_Impact",
    "domain": "www.crimsonwitch.com",
    "glyph": "CDK",
    "internal": false,
    "content": {
      "zh-CN": [
        "原神兑换码",
        "前往兑换码页面，查询当前可用的原神兑换码。"
      ],
      "zh-TW": [
        "原神兌換碼",
        "前往兌換碼頁面，查詢目前可用的原神兌換碼。"
      ],
      "en": [
        "Genshin Impact Codes",
        "Open the codes page to check currently available Genshin Impact redemption codes."
      ],
      "ja": [
        "原神 交換コード",
        "交換コードのページを開き、現在利用できる原神のコードを確認できます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "兑换码",
      "兌換碼",
      "code",
      "CDK",
      "交換コード"
    ]
  },
  {
    "id": "zzz-download",
    "parent": "zzz",
    "category": "games",
    "url": "/liquid-glass/zzz-download.html",
    "domain": "jiyouyang.github.io/zzz-download",
    "glyph": "ZZZ",
    "internal": true,
    "content": {
      "zh-CN": [
        "绝区零国际版下载",
        "选择 Android、iOS 或 Windows，再前往对应的下载页面。"
      ],
      "zh-TW": [
        "絕區零國際版下載",
        "選擇 Android、iOS 或 Windows，再前往對應的下載頁面。"
      ],
      "en": [
        "Zenless Zone Zero Global Download",
        "Choose Android, iOS, or Windows, then open the matching download page."
      ],
      "ja": [
        "ゼンレスゾーンゼログローバル版ダウンロード",
        "Android・iOS・Windows から選び、対応するダウンロードページへ進みます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国际版",
      "國際版",
      "global",
      "グローバル",
      "download"
    ]
  },
  {
    "id": "zzz-cn-download",
    "parent": "zzz",
    "category": "games",
    "url": "https://zzz.mihoyo.com/main/",
    "domain": "zzz.mihoyo.com",
    "glyph": "CN",
    "internal": false,
    "content": {
      "zh-CN": [
        "绝区零国服下载",
        "直接前往绝区零国服官网，选择适合设备的版本下载。"
      ],
      "zh-TW": [
        "絕區零國服下載",
        "直接前往絕區零國服官網，選擇適合裝置的版本下載。"
      ],
      "en": [
        "Zenless Zone Zero China Download",
        "Go directly to the official mainland China site to choose a download for your device."
      ],
      "ja": [
        "ゼンレスゾーンゼロ中国版ダウンロード",
        "中国本土向けの公式サイトへ直接移動し、端末に合うダウンロードを選べます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国服",
      "國服",
      "China",
      "中国版"
    ]
  },
  {
    "id": "zzz-codes",
    "parent": "zzz",
    "category": "games",
    "url": "https://www.crimsonwitch.com/codes/Zenless_Zone_Zero",
    "domain": "www.crimsonwitch.com",
    "glyph": "CDK",
    "internal": false,
    "content": {
      "zh-CN": [
        "绝区零兑换码",
        "前往兑换码页面，查询当前可用的绝区零兑换码。"
      ],
      "zh-TW": [
        "絕區零兌換碼",
        "前往兌換碼頁面，查詢目前可用的絕區零兌換碼。"
      ],
      "en": [
        "Zenless Zone Zero Codes",
        "Open the codes page to check currently available Zenless Zone Zero redemption codes."
      ],
      "ja": [
        "ゼンレスゾーンゼロ 交換コード",
        "交換コードのページを開き、現在利用できるゼンレスゾーンゼロのコードを確認できます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "兑换码",
      "兌換碼",
      "code",
      "CDK",
      "交換コード"
    ]
  },
  {
    "id": "hsr-download",
    "parent": "hsr",
    "category": "games",
    "url": "/liquid-glass/hsr-download.html",
    "domain": "jiyouyang.github.io/hsr-download",
    "glyph": "HSR",
    "internal": true,
    "content": {
      "zh-CN": [
        "崩坏：星穹铁道国际版下载",
        "选择 Android、iOS 或 Windows，再前往对应的下载页面。"
      ],
      "zh-TW": [
        "崩壞：星穹鐵道國際版下載",
        "選擇 Android、iOS 或 Windows，再前往對應的下載頁面。"
      ],
      "en": [
        "Honkai: Star Rail Global Download",
        "Choose Android, iOS, or Windows, then open the matching download page."
      ],
      "ja": [
        "崩壊：スターレイルグローバル版ダウンロード",
        "Android・iOS・Windows から選び、対応するダウンロードページへ進みます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国际版",
      "國際版",
      "global",
      "グローバル",
      "download"
    ]
  },
  {
    "id": "hsr-cn-download",
    "parent": "hsr",
    "category": "games",
    "url": "https://sr.mihoyo.com/",
    "domain": "sr.mihoyo.com",
    "glyph": "CN",
    "internal": false,
    "content": {
      "zh-CN": [
        "崩坏：星穹铁道国服下载",
        "直接前往崩坏：星穹铁道国服官网，选择适合设备的版本下载。"
      ],
      "zh-TW": [
        "崩壞：星穹鐵道國服下載",
        "直接前往崩壞：星穹鐵道國服官網，選擇適合裝置的版本下載。"
      ],
      "en": [
        "Honkai: Star Rail China Download",
        "Go directly to the official mainland China site to choose a download for your device."
      ],
      "ja": [
        "崩壊：スターレイル中国版ダウンロード",
        "中国本土向けの公式サイトへ直接移動し、端末に合うダウンロードを選べます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国服",
      "國服",
      "China",
      "中国版"
    ]
  },
  {
    "id": "hsr-codes",
    "parent": "hsr",
    "category": "games",
    "url": "https://www.crimsonwitch.com/codes/Honkai_Star_Rail",
    "domain": "www.crimsonwitch.com",
    "glyph": "CDK",
    "internal": false,
    "content": {
      "zh-CN": [
        "崩坏：星穹铁道兑换码",
        "前往兑换码页面，查询当前可用的崩坏：星穹铁道兑换码。"
      ],
      "zh-TW": [
        "崩壞：星穹鐵道兌換碼",
        "前往兌換碼頁面，查詢目前可用的崩壞：星穹鐵道兌換碼。"
      ],
      "en": [
        "Honkai: Star Rail Codes",
        "Open the codes page to check currently available Honkai: Star Rail redemption codes."
      ],
      "ja": [
        "崩壊：スターレイル 交換コード",
        "交換コードのページを開き、現在利用できる崩壊：スターレイルのコードを確認できます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "兑换码",
      "兌換碼",
      "code",
      "CDK",
      "交換コード"
    ]
  },
  {
    "id": "endfield-download",
    "parent": "endfield",
    "category": "games",
    "url": "/liquid-glass/endfield-download.html",
    "domain": "jiyouyang.github.io/endfield-download",
    "glyph": "AE",
    "internal": true,
    "content": {
      "zh-CN": [
        "明日方舟：终末地国际版下载",
        "选择 Android、iOS 或 Windows，再前往对应的下载页面。"
      ],
      "zh-TW": [
        "明日方舟：終末地國際版下載",
        "選擇 Android、iOS 或 Windows，再前往對應的下載頁面。"
      ],
      "en": [
        "Arknights: Endfield Global Download",
        "Choose Android, iOS, or Windows, then open the matching download page."
      ],
      "ja": [
        "アークナイツ：エンドフィールドグローバル版ダウンロード",
        "Android・iOS・Windows から選び、対応するダウンロードページへ進みます。"
      ]
    },
    "source": "selection",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国际版",
      "國際版",
      "global",
      "グローバル",
      "download"
    ]
  },
  {
    "id": "endfield-cn-download",
    "parent": "endfield",
    "category": "games",
    "url": "https://endfield.hypergryph.com/",
    "domain": "endfield.hypergryph.com",
    "glyph": "CN",
    "internal": false,
    "content": {
      "zh-CN": [
        "明日方舟：终末地国服下载",
        "直接前往明日方舟：终末地国服官网，选择适合设备的版本下载。"
      ],
      "zh-TW": [
        "明日方舟：終末地國服下載",
        "直接前往明日方舟：終末地國服官網，選擇適合裝置的版本下載。"
      ],
      "en": [
        "Arknights: Endfield China Download",
        "Go directly to the official mainland China site to choose a download for your device."
      ],
      "ja": [
        "アークナイツ：エンドフィールド中国版ダウンロード",
        "中国本土向けの公式サイトへ直接移動し、端末に合うダウンロードを選べます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "android",
      "ios"
    ],
    "aliases": [
      "国服",
      "國服",
      "China",
      "中国版"
    ]
  },
  {
    "id": "endfield-codes",
    "parent": "endfield",
    "category": "games",
    "url": "https://www.redeem-code-tracker.com/games/arknights-endfield",
    "domain": "www.redeem-code-tracker.com",
    "glyph": "CDK",
    "internal": false,
    "content": {
      "zh-CN": [
        "明日方舟：终末地兑换码",
        "前往兑换码页面，查询当前可用的明日方舟：终末地兑换码。"
      ],
      "zh-TW": [
        "明日方舟：終末地兌換碼",
        "前往兌換碼頁面，查詢目前可用的明日方舟：終末地兌換碼。"
      ],
      "en": [
        "Arknights: Endfield Codes",
        "Open the codes page to check currently available Arknights: Endfield redemption codes."
      ],
      "ja": [
        "アークナイツ：エンドフィールド 交換コード",
        "交換コードのページを開き、現在利用できるアークナイツ：エンドフィールドのコードを確認できます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "兑换码",
      "兌換碼",
      "code",
      "CDK",
      "交換コード"
    ]
  },
  {
    "id": "computer-tools-chrome",
    "parent": "computer",
    "category": "tools",
    "url": "https://www.google.com/chrome/",
    "domain": "www.google.com",
    "glyph": "C",
    "internal": false,
    "content": {
      "zh-CN": [
        "Google Chrome",
        "前往 Google 官方页面，下载适合电脑的 Chrome 浏览器。"
      ],
      "zh-TW": [
        "Google Chrome",
        "前往 Google 官方頁面，下載適合電腦的 Chrome 瀏覽器。"
      ],
      "en": [
        "Google Chrome",
        "Get the Chrome browser for your computer from Google’s official page."
      ],
      "ja": [
        "Google Chrome",
        "Google 公式ページからパソコン用 Chrome ブラウザーをダウンロード。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "macos",
      "linux",
      "android",
      "ios"
    ],
    "aliases": [
      "Chrome",
      "谷歌浏览器",
      "Google"
    ]
  },
  {
    "id": "computer-tools-python",
    "parent": "computer",
    "category": "tools",
    "url": "https://www.python.org/downloads/",
    "domain": "www.python.org",
    "glyph": "PY",
    "internal": false,
    "content": {
      "zh-CN": [
        "Python",
        "前往 Python 官方下载页，选择适合电脑系统的版本。"
      ],
      "zh-TW": [
        "Python",
        "前往 Python 官方下載頁，選擇適合電腦系統的版本。"
      ],
      "en": [
        "Python",
        "Visit Python’s official download page to choose a version for your computer."
      ],
      "ja": [
        "Python",
        "Python の公式ダウンロードページで、パソコンに合うバージョンを選べます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "macos",
      "linux"
    ],
    "aliases": [
      "Python"
    ]
  },
  {
    "id": "computer-tools-steam",
    "parent": "computer",
    "category": "tools",
    "url": "https://store.steampowered.com/",
    "domain": "store.steampowered.com",
    "glyph": "ST",
    "internal": false,
    "content": {
      "zh-CN": [
        "Steam",
        "前往 Steam 官方网站，浏览游戏或获取客户端。"
      ],
      "zh-TW": [
        "Steam",
        "前往 Steam 官方網站，瀏覽遊戲或取得用戶端。"
      ],
      "en": [
        "Steam",
        "Visit the official Steam site to browse games or get the desktop client."
      ],
      "ja": [
        "Steam",
        "Steam の公式サイトでゲームを探し、PC クライアントを入手できます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "macos",
      "linux"
    ],
    "aliases": [
      "Steam"
    ]
  },
  {
    "id": "computer-tools-tbtool",
    "parent": "computer",
    "category": "tools",
    "url": "https://www.tbtool.cn/download/index.html",
    "domain": "www.tbtool.cn",
    "glyph": "TB",
    "internal": false,
    "content": {
      "zh-CN": [
        "图吧工具箱",
        "前往图吧工具箱官方下载页，获取硬件检测与测试工具合集。"
      ],
      "zh-TW": [
        "圖吧工具箱",
        "前往圖吧工具箱官方下載頁，取得硬體檢測與測試工具合集。"
      ],
      "en": [
        "Tuba Toolbox",
        "Get this hardware diagnostics toolkit from its official download page."
      ],
      "ja": [
        "図吧ツールボックス",
        "公式ダウンロードページからハードウェア診断ツール集を入手できます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows"
    ],
    "aliases": [
      "图吧工具箱",
      "圖吧工具箱",
      "Tuba"
    ]
  },
  {
    "id": "computer-tools-idm",
    "parent": "computer",
    "category": "tools",
    "url": "https://www.internetdownloadmanager.com/",
    "domain": "www.internetdownloadmanager.com",
    "glyph": "IDM",
    "internal": false,
    "content": {
      "zh-CN": [
        "IDM 下载器",
        "前往 Internet Download Manager 官网，了解功能并获取 Windows 试用版。"
      ],
      "zh-TW": [
        "IDM 下載器",
        "前往 Internet Download Manager 官網，了解功能並取得 Windows 試用版。"
      ],
      "en": [
        "Internet Download Manager (IDM)",
        "Visit the official site to explore IDM and download the Windows trial."
      ],
      "ja": [
        "Internet Download Manager (IDM)",
        "公式サイトで機能を確認し、Windows 向け試用版をダウンロードできます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows"
    ],
    "aliases": [
      "IDM",
      "Internet Download Manager"
    ]
  },
  {
    "id": "computer-tools-idm-cracker",
    "parent": "computer",
    "category": "tools",
    "url": "https://github.com/YuHuanTin/IDM_Cracker",
    "domain": "github.com",
    "glyph": "IC",
    "internal": false,
    "content": {
      "zh-CN": [
        "IDM_Cracker",
        "前往 YuHuanTin 的 IDM_Cracker GitHub 仓库。"
      ],
      "zh-TW": [
        "IDM_Cracker",
        "前往 YuHuanTin 的 IDM_Cracker GitHub 儲存庫。"
      ],
      "en": [
        "IDM_Cracker",
        "Open YuHuanTin’s IDM_Cracker repository on GitHub."
      ],
      "ja": [
        "IDM_Cracker",
        "YuHuanTin の IDM_Cracker GitHub リポジトリを開きます。"
      ]
    },
    "source": "project",
    "platforms": [
      "windows"
    ],
    "aliases": [
      "IDM_Cracker"
    ]
  },
  {
    "id": "computer-tools-watt",
    "parent": "computer",
    "category": "tools",
    "url": "https://steampp.net/",
    "domain": "steampp.net",
    "glyph": "WT",
    "internal": false,
    "content": {
      "zh-CN": [
        "Watt 工具箱",
        "前往 Watt Toolkit（原 Steam++）官网，了解并获取跨平台 Steam 工具箱。"
      ],
      "zh-TW": [
        "Watt 工具箱",
        "前往 Watt Toolkit（原 Steam++）官網，了解並取得跨平台 Steam 工具箱。"
      ],
      "en": [
        "Watt Toolkit",
        "Visit the official site for Watt Toolkit, formerly Steam++, a cross-platform Steam toolkit."
      ],
      "ja": [
        "Watt Toolkit",
        "Steam++ から改名した Watt Toolkit の公式サイトを開きます。"
      ]
    },
    "source": "official",
    "platforms": [
      "desktop"
    ],
    "aliases": [
      "Watt",
      "Steam++",
      "SteamTools"
    ]
  },
  {
    "id": "computer-tools-v2rayn",
    "parent": "computer",
    "category": "tools",
    "url": "https://v2rayn.2dust.link/",
    "domain": "v2rayn.2dust.link",
    "glyph": "V2",
    "internal": false,
    "content": {
      "zh-CN": [
        "v2rayN",
        "前往项目维护者列出的 v2rayN 官方主页，查看适合电脑的版本。"
      ],
      "zh-TW": [
        "v2rayN",
        "前往專案維護者列出的 v2rayN 官方主頁，查看適合電腦的版本。"
      ],
      "en": [
        "v2rayN",
        "Open the v2rayN homepage listed by its maintainers to find a desktop version."
      ],
      "ja": [
        "v2rayN",
        "開発者が案内する v2rayN の公式ページで、PC 向けの配布ファイルを確認できます。"
      ]
    },
    "source": "official",
    "platforms": [
      "windows",
      "macos",
      "linux"
    ],
    "aliases": [
      "v2rayN"
    ]
  },
  {
    "id": "computer-tools-pirate",
    "parent": "computer",
    "category": "tools",
    "url": "https://thepiratebay.org/",
    "domain": "thepiratebay.org",
    "glyph": "PB",
    "internal": false,
    "content": {
      "zh-CN": [
        "海盗船 BT 下载",
        "前往 The Pirate Bay 原站，浏览 BT 种子与磁力链接。"
      ],
      "zh-TW": [
        "海盜船 BT 下載",
        "前往 The Pirate Bay 原站，瀏覽 BT 種子與磁力連結。"
      ],
      "en": [
        "The Pirate Bay",
        "Open The Pirate Bay's original domain to browse torrents and magnet links."
      ],
      "ja": [
        "The Pirate Bay",
        "The Pirate Bay の元のドメインで Torrent やマグネットリンクを探せます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "The Pirate Bay",
      "海盗船",
      "海盜船",
      "海盗湾",
      "BT"
    ]
  },
  {
    "id": "computer-tools-nyaa",
    "parent": "computer",
    "category": "tools",
    "url": "https://nyaa.si/",
    "domain": "nyaa.si",
    "glyph": "NY",
    "internal": false,
    "content": {
      "zh-CN": [
        "Nyaa BT 下载",
        "前往 Nyaa 原站，浏览动漫等资源的 BT 种子。"
      ],
      "zh-TW": [
        "Nyaa BT 下載",
        "前往 Nyaa 原站，瀏覽動漫等資源的 BT 種子。"
      ],
      "en": [
        "Nyaa",
        "Open Nyaa's original domain to browse anime and other torrents."
      ],
      "ja": [
        "Nyaa",
        "Nyaa の元のドメインでアニメなどの Torrent を探せます。"
      ]
    },
    "source": "thirdparty",
    "platforms": [
      "web"
    ],
    "aliases": [
      "Nyaa",
      "BT"
    ]
  },
  {
    "id": "japanese-mock-exams",
    "category": "learning",
    "url": "/liquid-glass/japanese-mock-exams.html",
    "domain": "jiyouyang.github.io",
    "glyph": "点",
    "content": {
      "zh-CN": [
        "模考成绩与错题追踪",
        "录入模考成绩、错题和知识点，比较历次表现并生成复习计划。"
      ],
      "zh-TW": [
        "模考成績與錯題追蹤",
        "輸入模考成績、錯題與知識點，比較歷次表現並產生複習計畫。"
      ],
      "en": [
        "Mock Exams & Mistake Tracker",
        "Log scores and mistakes, compare attempts, and build a review plan."
      ],
      "ja": [
        "模試成績・間違いノート",
        "模試の成績や間違いを記録し、結果を比較して復習計画を立てます。"
      ]
    },
    "home": false,
    "source": "hub",
    "platforms": [
      "web"
    ],
    "aliases": [
      "模考",
      "错题",
      "錯題",
      "JLPT mock",
      "score tracker",
      "模試",
      "間違い"
    ],
    "internal": true,
    "parent": "japanese-study"
  },
  {
    "id": "jlpt-score",
    "category": "learning",
    "url": "/liquid-glass/jlpt-score.html",
    "domain": "jiyouyang.github.io",
    "glyph": "計",
    "content": {
      "zh-CN": [
        "JLPT 模考估分",
        "选择 N5 到 N1，按部分或大题填入题数和错题数，即时估算分数。"
      ],
      "zh-TW": [
        "JLPT 模考估分",
        "選擇 N5 到 N1，依部分或大題填入題數和錯題數，即時估算分數。"
      ],
      "en": [
        "JLPT Mock Score Calculator",
        "Choose N5 to N1 and enter question and mistake counts by section or question group."
      ],
      "ja": [
        "JLPT模試の得点推定",
        "N5〜N1を選び、区分または大問ごとの問題数と誤答数から得点を推定します。"
      ]
    },
    "home": false,
    "source": "hub",
    "platforms": [
      "web"
    ],
    "aliases": [
      "JLPT",
      "N1",
      "N2",
      "N3",
      "N4",
      "N5",
      "算分",
      "估分",
      "得点推定",
      "score calculator"
    ],
    "internal": true,
    "parent": "japanese-study"
  },
  {
    "id": "game-resources",
    "category": "games",
    "url": "/liquid-glass/game-resources.html",
    "domain": "jiyouyang.github.io",
    "glyph": "G",
    "x": "78%",
    "y": "20%",
    "content": {
      "zh-CN": ["游戏资料与工具", "查游戏攻略、系列官方资料、PC 折扣和 Steam Deck 兼容性。"],
      "zh-TW": ["遊戲資料與工具", "查遊戲攻略、系列官方資料、PC 折扣和 Steam Deck 相容性。"],
      "en": ["Game Resources", "Find guides, official series information, PC deals and Steam Deck compatibility reports."],
      "ja": ["ゲーム資料・ツール", "攻略、シリーズ公式情報、PCゲームの割引、Steam Deckの動作情報を探せます。"]
    },
    "home": true,
    "source": "hub",
    "platforms": ["web"],
    "aliases": ["游戏", "攻略", "比价", "Steam Deck", "ゲーム", "gaming guides"],
    "internal": true
  },
  {
    "id": "dev-resources",
    "category": "development",
    "url": "/liquid-glass/dev-resources.html",
    "domain": "jiyouyang.github.io",
    "glyph": "DEV",
    "x": "78%",
    "y": "20%",
    "content": {
      "zh-CN": ["开发资源", "查网页开发、性能检测、素材处理与 AI 研究、发布及评测。"],
      "zh-TW": ["開發資源", "查網頁開發、效能檢測、素材處理與 AI 研究、發布及評測。"],
      "en": ["Development Resources", "Find web development, performance and asset tools, plus AI research, releases and evaluations."],
      "ja": ["開発リソース", "Web開発、性能診断、素材処理のほか、AIの研究・リリース・評価を探せます。"]
    },
    "home": true,
    "source": "hub",
    "platforms": ["web"],
    "aliases": ["开发", "開發", "Web", "AI", "素材", "网页", "開発"],
    "internal": true
  },
  {
    "id": "tadoku",
    "category": "learning",
    "url": "https://tadoku.org/japanese/free-books/",
    "domain": "tadoku.org",
    "glyph": "読",
    "content": {
      "zh-CN": ["Tadoku 免费日语读物", "按难度挑选免费短篇，练习阅读日语原文。"],
      "zh-TW": ["Tadoku 免費日語讀物", "依難度挑選免費短篇，練習閱讀日語原文。"],
      "en": ["Tadoku Free Japanese Readers", "Choose free short reads by level and practise reading in Japanese."],
      "ja": ["たどく 無料の読みもの", "レベル別に無料の短い読みものを選び、日本語の多読を練習できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Tadoku", "たどく", "多读", "多讀", "graded readers"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "ojad",
    "category": "learning",
    "url": "https://www.gavo.t.u-tokyo.ac.jp/ojad/",
    "domain": "gavo.t.u-tokyo.ac.jp",
    "glyph": "音",
    "content": {
      "zh-CN": ["OJAD 日语音调词典", "东京大学项目，可查单词与活用形式的音调。"],
      "zh-TW": ["OJAD 日語音調詞典", "東京大學計畫，可查單字與活用形式的音調。"],
      "en": ["OJAD Japanese Accent Dictionary", "A University of Tokyo project for looking up pitch accent in words and inflected forms."],
      "ja": ["OJAD オンライン日本語アクセント辞書", "東京大学のプロジェクト。単語や活用形のアクセントを調べられます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["OJAD", "音调", "音調", "アクセント", "pitch accent", "东京大学"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "jasso-eju",
    "category": "learning",
    "url": "https://www.jasso.go.jp/ryugaku/eju/examinee/pastpaper_sample/",
    "domain": "jasso.go.jp",
    "glyph": "試",
    "content": {
      "zh-CN": ["JASSO 留考官方样题", "查日本留学试验（EJU）样题，理科包含化学。"],
      "zh-TW": ["JASSO 留考官方樣題", "查日本留學試驗（EJU）樣題，理科包含化學。"],
      "en": ["JASSO EJU Sample Questions", "Get official EJU sample questions, including chemistry in the science section."],
      "ja": ["JASSO 日本留学試験の過去問題サンプル", "日本留学試験（EJU）の公式サンプル。理科には化学も含まれます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["JASSO", "EJU", "留考", "化学", "化學", "日本留学試験", "chemistry"],
    "parent": "japanese-study",
    "group": "study-abroad"
  },
  {
    "id": "irodori",
    "category": "learning",
    "url": "https://www.irodori.jpf.go.jp/",
    "domain": "irodori.jpf.go.jp",
    "glyph": "彩",
    "content": {
      "zh-CN": ["Irodori 生活日语", "日本国际交流基金的生活日语教材，用于练习日常表达和听力。"],
      "zh-TW": ["Irodori 生活日語", "日本國際交流基金會的生活日語教材，用於練習日常表達與聽力。"],
      "en": ["Irodori Japanese for Life in Japan", "Japan Foundation materials for everyday expression and listening practice."],
      "ja": ["いろどり 生活の日本語", "国際交流基金の教材で、日常表現と聞き取りを練習できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Irodori", "いろどり", "生活日语", "生活日語", "听力", "聽力", "リスニング"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "kanshudo",
    "category": "learning",
    "url": "https://www.kanshudo.com/",
    "domain": "kanshudo.com",
    "glyph": "漢",
    "content": {
      "zh-CN": ["Kanshudo", "查汉字、词汇及语法。界面为英语，部分功能付费。"],
      "zh-TW": ["Kanshudo", "查漢字、詞彙及文法。介面為英語，部分功能付費。"],
      "en": ["Kanshudo", "Look up kanji, vocabulary and grammar. English interface with some paid features."],
      "ja": ["Kanshudo", "漢字・語彙・文法を確認できます。英語の画面で、一部機能は有料です。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["Kanshudo", "汉字", "漢字", "kanji", "grammar"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "iphone-compare",
    "category": "tools",
    "url": "https://www.apple.com.cn/iphone/compare/",
    "domain": "apple.com.cn",
    "glyph": "比",
    "content": {
      "zh-CN": ["Apple iPhone 机型对比", "并排比较 iPhone 配置、屏幕和相机。"],
      "zh-TW": ["Apple iPhone 機型比較", "並排比較 iPhone 規格、螢幕和相機。"],
      "en": ["Apple iPhone Compare", "Compare iPhone specifications, displays and cameras side by side."],
      "ja": ["Apple iPhoneモデルの比較", "iPhoneの仕様、ディスプレイ、カメラを並べて比較できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["iPhone", "苹果", "蘋果", "机型对比", "機型比較", "specs"],
    "parent": "phone-tools",
    "group": "ios-device"
  },
  {
    "id": "apple-system-status",
    "category": "tools",
    "url": "https://www.apple.com.cn/support/systemstatus/",
    "domain": "apple.com.cn",
    "glyph": "●",
    "content": {
      "zh-CN": ["Apple 系统状态", "查看 iCloud、App Store 等服务的运行状态。"],
      "zh-TW": ["Apple 系統狀態", "查看 iCloud、App Store 等服務的運作狀態。"],
      "en": ["Apple System Status", "Check availability of Apple services such as iCloud and the App Store."],
      "ja": ["Apple システム状況", "iCloudやApp Storeなどの稼働状況を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Apple", "iCloud", "App Store", "宕机", "服務狀態", "outage"],
    "parent": "computer",
    "group": "apple"
  },
  {
    "id": "apple-security",
    "category": "tools",
    "url": "https://support.apple.com/en-us/100100",
    "domain": "support.apple.com",
    "glyph": "盾",
    "content": {
      "zh-CN": ["Apple 安全更新记录", "查 iOS、macOS 等系统安全更新及发布日期。"],
      "zh-TW": ["Apple 安全性更新記錄", "查 iOS、macOS 等系統安全性更新及發布日期。"],
      "en": ["Apple Security Releases", "Find security updates and release dates for iOS, macOS and other Apple software."],
      "ja": ["Apple セキュリティリリース", "iOSやmacOSなどのセキュリティ更新と公開日を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Apple", "iOS", "macOS", "安全更新", "セキュリティ", "CVE"],
    "parent": "computer",
    "group": "apple"
  },
  {
    "id": "homebrew",
    "category": "tools",
    "url": "https://brew.sh/",
    "domain": "brew.sh",
    "glyph": ">_",
    "content": {
      "zh-CN": ["Homebrew", "在 macOS 和 Linux 上通过命令行安装和管理软件。"],
      "zh-TW": ["Homebrew", "在 macOS 和 Linux 上透過命令列安裝與管理軟體。"],
      "en": ["Homebrew", "Install and manage software from the command line on macOS and Linux."],
      "ja": ["Homebrew", "macOSとLinuxでコマンドラインからソフトウェアを導入・管理できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["macos", "linux"],
    "aliases": ["brew", "Homebrew", "包管理", "套件管理", "package manager"],
    "parent": "computer",
    "group": "mac"
  },
  {
    "id": "opencore-guide",
    "category": "tools",
    "url": "https://dortania.github.io/OpenCore-Install-Guide/",
    "domain": "dortania.github.io",
    "glyph": "OC",
    "content": {
      "zh-CN": ["Dortania OpenCore 指南", "进阶 · 社区维护的 OpenCore 安装与配置指南。"],
      "zh-TW": ["Dortania OpenCore 指南", "進階 · 社群維護的 OpenCore 安裝與設定指南。"],
      "en": ["Dortania OpenCore Install Guide", "Advanced · Community-maintained instructions for installing and configuring OpenCore."],
      "ja": ["Dortania OpenCore インストールガイド", "上級者向け · コミュニティによるOpenCoreの導入・設定ガイド。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["desktop"],
    "aliases": ["Dortania", "OpenCore", "Hackintosh", "黑苹果", "黑蘋果", "进阶"],
    "parent": "computer",
    "group": "mac"
  },
  {
    "id": "powertoys",
    "category": "tools",
    "url": "https://learn.microsoft.com/en-us/windows/powertoys/",
    "domain": "learn.microsoft.com",
    "glyph": "PT",
    "content": {
      "zh-CN": ["Microsoft PowerToys", "微软的 Windows 工具集，包含窗口布局、批量重命名等。"],
      "zh-TW": ["Microsoft PowerToys", "微軟的 Windows 工具集，包含視窗配置與批次重新命名等。"],
      "en": ["Microsoft PowerToys", "Microsoft utilities for Windows, including window layouts and batch renaming."],
      "ja": ["Microsoft PowerToys", "ウィンドウ配置や一括リネームなどを備えたMicrosoftのWindowsツール集。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["windows"],
    "aliases": ["Microsoft", "PowerToys", "FancyZones", "PowerRename", "批量重命名"],
    "parent": "computer",
    "group": "windows"
  },
  {
    "id": "minecraft-wiki",
    "category": "games",
    "url": "https://minecraft.wiki/",
    "domain": "minecraft.wiki",
    "glyph": "MC",
    "content": {
      "zh-CN": ["Minecraft Wiki", "查机制、红石和版本差异，留意条目适用 Java 版还是基岩版。"],
      "zh-TW": ["Minecraft Wiki", "查機制、紅石及版本差異，留意條目適用 Java 版還是基岩版。"],
      "en": ["Minecraft Wiki", "Look up mechanics, redstone and version differences. Check each entry’s edition."],
      "ja": ["Minecraft Wiki", "仕様やレッドストーン、バージョン差を確認できます。Java版と統合版の区別に注意してください。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Minecraft Wiki", "MC", "红石", "紅石", "レッドストーン", "Java", "Bedrock"],
    "parent": "minecraft",
    "group": "mc-reference"
  },
  {
    "id": "bedrock-creator",
    "category": "games",
    "url": "https://learn.microsoft.com/en-us/minecraft/creator/",
    "domain": "learn.microsoft.com",
    "glyph": "API",
    "content": {
      "zh-CN": ["微软基岩版创作者文档", "查询基岩版命令、附加包及脚本 API。"],
      "zh-TW": ["微軟基岩版創作者文件", "查詢基岩版指令、附加套件及指令碼 API。"],
      "en": ["Microsoft Bedrock Creator Docs", "Reference for Bedrock commands, add-ons and the Script API."],
      "ja": ["Microsoft 統合版クリエイター向けドキュメント", "統合版のコマンド、アドオン、スクリプトAPIを調べられます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["基岩版", "Bedrock", "命令", "脚本", "指令", "腳本", "統合版", "Script API"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "bedrock-wiki",
    "category": "games",
    "url": "https://wiki.bedrock.dev/",
    "domain": "wiki.bedrock.dev",
    "glyph": "BW",
    "content": {
      "zh-CN": ["Bedrock Wiki", "用社区教程和案例学习基岩版附加包与脚本。"],
      "zh-TW": ["Bedrock Wiki", "用社群教學與範例學習基岩版附加套件及指令碼。"],
      "en": ["Bedrock Wiki", "Learn about Bedrock add-ons and scripting through community guides and examples."],
      "ja": ["Bedrock Wiki", "コミュニティの解説と実例で統合版のアドオンやスクリプトを学べます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Bedrock Wiki", "基岩版", "附加包", "アドオン", "add-ons", "脚本"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "blockbench",
    "category": "games",
    "url": "https://blockbench.net/",
    "domain": "blockbench.net",
    "glyph": "BB",
    "content": {
      "zh-CN": ["Blockbench", "制作 Minecraft 风格的模型、材质和动画。"],
      "zh-TW": ["Blockbench", "製作 Minecraft 風格的模型、材質和動畫。"],
      "en": ["Blockbench", "Create Minecraft-style models, textures and animations."],
      "ja": ["Blockbench", "Minecraft風のモデル、テクスチャ、アニメーションを制作できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Blockbench", "建模", "材质", "材質", "动画", "モデリング", "3D"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "bedrock-server",
    "category": "games",
    "url": "https://www.minecraft.net/en-us/download/server/bedrock",
    "domain": "minecraft.net",
    "glyph": "BDS",
    "content": {
      "zh-CN": ["基岩版专用服务端", "从 Minecraft 官网获取 Windows 或 Ubuntu 的专用服务端。"],
      "zh-TW": ["基岩版專用伺服器", "從 Minecraft 官網取得 Windows 或 Ubuntu 的專用伺服器。"],
      "en": ["Bedrock Dedicated Server", "Download the official dedicated server for Windows or Ubuntu."],
      "ja": ["統合版専用サーバー", "Minecraft公式サイトからWindowsまたはUbuntu向け専用サーバーを取得できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["windows", "linux"],
    "aliases": ["Bedrock Dedicated Server", "BDS", "基岩版", "服务端", "伺服器", "サーバー"],
    "parent": "minecraft",
    "group": "mc-server"
  },
  {
    "id": "pcgamingwiki",
    "category": "games",
    "url": "https://www.pcgamingwiki.com/wiki/Main_Page",
    "domain": "pcgamingwiki.com",
    "glyph": "PC",
    "content": {
      "zh-CN": ["PCGamingWiki", "查 PC 游戏的配置文件、宽屏支持和常见故障。"],
      "zh-TW": ["PCGamingWiki", "查 PC 遊戲的設定檔、寬螢幕支援與常見問題。"],
      "en": ["PCGamingWiki", "Look up PC game config files, widescreen support and common fixes."],
      "ja": ["PCGamingWiki", "PCゲームの設定ファイル、ワイド画面対応、不具合の対処法を調べられます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["PCGW", "PCGamingWiki", "宽屏", "寬螢幕", "显卡", "配置文件", "fixes"],
    "parent": "game-resources",
    "group": "gaming-reference"
  },
  {
    "id": "zelda-botw-map",
    "category": "games",
    "url": "https://www.zeldadungeon.net/breath-of-the-wild-interactive-map/",
    "domain": "zeldadungeon.net",
    "glyph": "Z",
    "content": {
      "zh-CN": ["Zelda Dungeon：旷野之息地图", "含探索剧透 · 查看神庙、呀哈哈等位置。"],
      "zh-TW": ["Zelda Dungeon：曠野之息地圖", "含探索劇透 · 查看神廟、克洛格等位置。"],
      "en": ["Zelda Dungeon: Breath of the Wild Map", "Exploration spoilers · Locate shrines, Koroks and more."],
      "ja": ["Zelda Dungeon：ブレス オブ ザ ワイルド地図", "探索ネタバレあり · 祠やコログなどの場所を確認できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Zelda", "BOTW", "塞尔达", "薩爾達", "塞爾達", "呀哈哈", "コログ"],
    "parent": "game-resources",
    "group": "gaming-reference"
  },
  {
    "id": "capcom-biohazard",
    "category": "games",
    "url": "https://game.capcom.com/residentevil/ja/",
    "domain": "game.capcom.com",
    "glyph": "RE",
    "content": {
      "zh-CN": ["Capcom 生化危机门户", "卡普空日语官方门户，汇总 BIOHAZARD 系列资料和消息。"],
      "zh-TW": ["Capcom 惡靈古堡入口", "卡普空日語官方入口，彙整 BIOHAZARD 系列資料與消息。"],
      "en": ["Capcom BIOHAZARD Portal", "Capcom’s Japanese portal for series information and announcements."],
      "ja": ["CAPCOM バイオハザード ポータル", "カプコン公式のシリーズ情報・ニュースをまとめたポータルです。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Capcom", "BIOHAZARD", "Resident Evil", "生化危机", "惡靈古堡", "バイオハザード"],
    "parent": "game-resources",
    "group": "gaming-reference"
  },
  {
    "id": "isthereanydeal",
    "category": "games",
    "url": "https://isthereanydeal.com/",
    "domain": "isthereanydeal.com",
    "glyph": "％",
    "content": {
      "zh-CN": ["IsThereAnyDeal", "比较 PC 商店折扣，追踪价格历史和降价提醒。"],
      "zh-TW": ["IsThereAnyDeal", "比較 PC 商店折扣，追蹤價格歷史並設定降價提醒。"],
      "en": ["IsThereAnyDeal", "Compare PC store discounts, track price history and set alerts."],
      "ja": ["IsThereAnyDeal", "PCゲームストアの割引を比較し、価格履歴の確認や値下げ通知の設定ができます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["ITAD", "比价", "比價", "折扣", "史低", "price history"],
    "parent": "game-resources",
    "group": "gaming-utilities"
  },
  {
    "id": "protondb",
    "category": "games",
    "url": "https://www.protondb.com/",
    "domain": "protondb.com",
    "glyph": "PDB",
    "content": {
      "zh-CN": ["ProtonDB", "查看 Steam Deck 和 Linux 上的游戏兼容性社区报告。"],
      "zh-TW": ["ProtonDB", "查看 Steam Deck 和 Linux 上的遊戲相容性社群回報。"],
      "en": ["ProtonDB", "Read community game compatibility reports for Steam Deck and Linux."],
      "ja": ["ProtonDB", "Steam DeckやLinuxでのゲーム動作をコミュニティの報告から確認できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["linux"],
    "aliases": ["ProtonDB", "Steam Deck", "Linux", "Proton", "兼容性", "相容性"],
    "parent": "game-resources",
    "group": "gaming-utilities"
  },
  {
    "id": "pagespeed-insights",
    "category": "development",
    "url": "https://pagespeed.web.dev/",
    "domain": "pagespeed.web.dev",
    "glyph": "PSI",
    "content": {
      "zh-CN": ["PageSpeed Insights", "输入网址，查看移动端和桌面的性能诊断。设备兼容性仍需真机验证。"],
      "zh-TW": ["PageSpeed Insights", "輸入網址，查看行動裝置和桌面效能診斷。裝置相容性仍需實機驗證。"],
      "en": ["PageSpeed Insights", "Diagnose mobile and desktop page performance. Use real devices to verify compatibility."],
      "ja": ["PageSpeed Insights", "URLからモバイルとデスクトップの性能を診断できます。端末との互換性は実機で確認してください。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["PSI", "Lighthouse", "性能", "效能", "Core Web Vitals"],
    "parent": "dev-resources",
    "group": "webdev"
  },
  {
    "id": "nu-html-checker",
    "category": "development",
    "url": "https://validator.w3.org/nu/",
    "domain": "validator.w3.org",
    "glyph": "NU",
    "content": {
      "zh-CN": ["Nu HTML Checker", "检查 HTML 结构、元素和属性错误。"],
      "zh-TW": ["Nu HTML Checker", "檢查 HTML 結構、元素與屬性錯誤。"],
      "en": ["Nu HTML Checker", "Check HTML structure, elements and attributes for errors."],
      "ja": ["Nu HTML Checker", "HTMLの構造、要素、属性のエラーを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Nu", "VNU", "W3C", "HTML Validator", "标签", "標籤", "検証"],
    "parent": "dev-resources",
    "group": "webdev"
  },
  {
    "id": "webkit-blog",
    "category": "development",
    "url": "https://webkit.org/blog/",
    "domain": "webkit.org",
    "glyph": "WK",
    "content": {
      "zh-CN": ["WebKit Blog", "跟进 Safari 和 WebKit 的网页能力、兼容性与版本变化。"],
      "zh-TW": ["WebKit Blog", "追蹤 Safari 和 WebKit 的網頁功能、相容性及版本變化。"],
      "en": ["WebKit Blog", "Follow Safari and WebKit web features, compatibility and releases."],
      "ja": ["WebKit Blog", "SafariとWebKitのWeb機能、互換性、リリース情報を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["WebKit", "Safari", "浏览器", "瀏覽器", "液态玻璃", "液態玻璃"],
    "parent": "dev-resources",
    "group": "webdev"
  },
  {
    "id": "squoosh",
    "category": "development",
    "url": "https://squoosh.app/",
    "domain": "squoosh.app",
    "glyph": "SQ",
    "content": {
      "zh-CN": ["Squoosh", "在浏览器中压缩图片，预览画质和体积的变化。"],
      "zh-TW": ["Squoosh", "在瀏覽器中壓縮圖片，預覽畫質與檔案大小變化。"],
      "en": ["Squoosh", "Compress images in the browser and compare quality and file size."],
      "ja": ["Squoosh", "ブラウザーで画像を圧縮し、画質とファイルサイズを比較できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Squoosh", "图片压缩", "圖片壓縮", "WebP", "AVIF", "画像圧縮"],
    "parent": "dev-resources",
    "group": "media"
  },
  {
    "id": "svgomg",
    "category": "development",
    "url": "https://jakearchibald.github.io/svgomg/",
    "domain": "jakearchibald.github.io",
    "glyph": "SVG",
    "content": {
      "zh-CN": ["SVGOMG", "用网页界面压缩 SVG 图标和插画，可预览结果。"],
      "zh-TW": ["SVGOMG", "透過網頁介面壓縮 SVG 圖示與插圖，並預覽結果。"],
      "en": ["SVGOMG", "Optimize SVG icons and illustrations in a browser and preview the output."],
      "ja": ["SVGOMG", "ブラウザーでSVGアイコンやイラストを最適化し、結果をプレビューできます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["SVGOMG", "SVGO", "SVG", "矢量", "向量", "图标", "アイコン"],
    "parent": "dev-resources",
    "group": "media"
  },
  {
    "id": "github-pages-docs",
    "category": "development",
    "url": "https://docs.github.com/en/pages",
    "domain": "docs.github.com",
    "glyph": "GH",
    "content": {
      "zh-CN": ["GitHub Pages 文档", "查静态站点发布、自定义域名和 404 配置。"],
      "zh-TW": ["GitHub Pages 文件", "查靜態網站發布、自訂網域與 404 設定。"],
      "en": ["GitHub Pages Docs", "Read about static site publishing, custom domains and 404 pages."],
      "ja": ["GitHub Pages ドキュメント", "静的サイトの公開、カスタムドメイン、404ページの設定を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["GitHub Pages", "自定义域名", "自訂網域", "部署", "404"],
    "parent": "dev-resources",
    "group": "webdev"
  },
  {
    "id": "openai-research",
    "category": "development",
    "url": "https://openai.com/research/",
    "domain": "openai.com",
    "glyph": "AI",
    "content": {
      "zh-CN": ["OpenAI 研究", "浏览 OpenAI 发布的研究及项目。"],
      "zh-TW": ["OpenAI 研究", "瀏覽 OpenAI 發布的研究及專案。"],
      "en": ["OpenAI Research", "Browse research and projects published by OpenAI."],
      "ja": ["OpenAI Research", "OpenAIが公開する研究やプロジェクトを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["OpenAI", "ChatGPT", "研究", "research", "论文"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "openai-release-notes",
    "category": "development",
    "url": "https://help.openai.com/en/articles/9624314-model-release-notes",
    "domain": "help.openai.com",
    "glyph": "RL",
    "content": {
      "zh-CN": ["OpenAI 模型更新记录", "查 OpenAI 已公开的模型更新和发布说明。"],
      "zh-TW": ["OpenAI 模型更新記錄", "查 OpenAI 已公開的模型更新與發行說明。"],
      "en": ["OpenAI Model Release Notes", "Check publicly announced OpenAI model updates and release notes."],
      "ja": ["OpenAI モデルのリリースノート", "OpenAIが公開したモデルの更新やリリース情報を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["OpenAI", "ChatGPT", "更新日志", "發行說明", "モデル", "Model Release Notes"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "anthropic-news",
    "category": "development",
    "url": "https://www.anthropic.com/news",
    "domain": "anthropic.com",
    "glyph": "AN",
    "content": {
      "zh-CN": ["Anthropic Newsroom", "查看 Anthropic 官方发布的 Claude 产品公告和公司消息。"],
      "zh-TW": ["Anthropic Newsroom", "查看 Anthropic 官方發布的 Claude 產品公告與公司消息。"],
      "en": ["Anthropic Newsroom", "Read official Claude product announcements and company news from Anthropic."],
      "ja": ["Anthropic Newsroom", "Claudeの製品発表やAnthropicの公式ニュースを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Anthropic", "Claude", "官方公告", "ニュース", "Newsroom"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "hugging-face-models",
    "category": "development",
    "url": "https://huggingface.co/models",
    "domain": "huggingface.co",
    "glyph": "HF",
    "content": {
      "zh-CN": ["Hugging Face 模型库", "按任务或许可查找公开模型，使用前核对各模型的许可条款。"],
      "zh-TW": ["Hugging Face 模型庫", "依任務或授權查找公開模型，使用前確認各模型的授權條款。"],
      "en": ["Hugging Face Models", "Browse public models by task or license and check each model’s license before use."],
      "ja": ["Hugging Face モデル一覧", "タスクやライセンスで公開モデルを探し、利用前に各モデルの条件を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Hugging Face", "HF", "模型库", "模型庫", "权重", "權重", "ライセンス"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "artificial-analysis",
    "category": "development",
    "url": "https://artificialanalysis.ai/",
    "domain": "artificialanalysis.ai",
    "glyph": "AA",
    "content": {
      "zh-CN": ["Artificial Analysis", "查看第三方模型评测、速度和 API 价格对比。"],
      "zh-TW": ["Artificial Analysis", "查看第三方模型評測、速度與 API 價格比較。"],
      "en": ["Artificial Analysis", "Compare third-party model evaluations, speed and API pricing."],
      "ja": ["Artificial Analysis", "第三者によるモデル評価、速度、API料金を比較できます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["Artificial Analysis", "模型评测", "模型評測", "速度", "价格", "benchmark"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "arena-leaderboard",
    "category": "development",
    "url": "https://arena.ai/leaderboard",
    "domain": "arena.ai",
    "glyph": "榜",
    "content": {
      "zh-CN": ["Arena 榜单", "按任务查看人类偏好排名，结合具体用途解读榜单。"],
      "zh-TW": ["Arena 排行榜", "依任務查看人類偏好排名，並依具體用途解讀榜單。"],
      "en": ["Arena Leaderboard", "See human-preference rankings by task and interpret them for your use case."],
      "ja": ["Arena リーダーボード", "タスク別に人間の好みに基づく順位を確認し、用途に合わせて参照できます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["Arena", "LMArena", "Chatbot Arena", "人类偏好", "人類偏好", "排行榜"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "study-in-japan",
    "category": "learning",
    "url": "https://www.studyinjapan.go.jp/sc/",
    "domain": "studyinjapan.go.jp",
    "glyph": "留",
    "content": {
      "zh-CN": ["日本留学官网（简中）", "查留学流程、学校和奖学金。"],
      "zh-TW": ["日本留學官網（簡中）", "查留學流程、學校和獎學金。"],
      "en": ["Study in Japan (Simplified Chinese)", "Official guidance on study pathways, schools and scholarships."],
      "ja": ["Study in Japan（簡体字中国語）", "日本留学の流れ、学校、奨学金を調べられます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["JASSO", "日本留学", "留學", "奖学金", "獎學金", "奨学金", "scholarships"],
    "parent": "japanese-study",
    "group": "study-abroad"
  },
  {
    "id": "shonagon",
    "category": "learning",
    "url": "https://shonagon.ninjal.ac.jp/",
    "domain": "shonagon.ninjal.ac.jp",
    "glyph": "例",
    "content": {
      "zh-CN": ["少納言", "用日语书面语料库查真实用例，比较近义表达的用法。"],
      "zh-TW": ["少納言", "用日語書面語料庫查真實用例，比較近義表達的用法。"],
      "en": ["Shonagon", "Search real examples in a written Japanese corpus and compare similar expressions."],
      "ja": ["少納言", "日本語の書き言葉コーパスで実例を探し、近い表現の使い分けを調べられます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["少納言", "少纳言", "语料库", "語料庫", "BCCWJ", "corpus"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "youglish-jp",
    "category": "learning",
    "url": "https://youglish.com/japanese",
    "domain": "youglish.com",
    "glyph": "声",
    "content": {
      "zh-CN": ["YouGlish 日语", "在真实视频里听发音，结合前后句看表达怎么用。"],
      "zh-TW": ["YouGlish 日語", "在真實影片裡聽發音，搭配前後句理解表達方式。"],
      "en": ["YouGlish Japanese", "Hear pronunciation in real videos and see how expressions are used in context."],
      "ja": ["YouGlish 日本語", "実際の動画で発音を聞き、前後の文脈から表現の使い方を確認できます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["YouGlish", "真实视频", "発音", "发音", "發音", "pronunciation"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "erin-japanese",
    "category": "learning",
    "url": "https://www.erin.jpf.go.jp/",
    "domain": "erin.jpf.go.jp",
    "glyph": "聴",
    "content": {
      "zh-CN": ["Erin 的日语挑战", "日本国际交流基金的场景短片，可练跟读和情景听力。"],
      "zh-TW": ["Erin 的日語挑戰", "日本國際交流基金會的情境短片，可練跟讀和情境聽力。"],
      "en": ["Erin’s Challenge", "Japan Foundation videos for shadowing and listening in everyday situations."],
      "ja": ["エリンが挑戦！にほんごできます。", "国際交流基金の場面別動画で、シャドーイングや聞き取りを練習できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Erin", "エリン", "跟读", "跟讀", "情景听力", "shadowing"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "jlpt-sensei-n2",
    "category": "learning",
    "url": "https://jlptsensei.com/jlpt-n2-grammar-list/",
    "domain": "jlptsensei.com",
    "glyph": "N2",
    "content": {
      "zh-CN": ["JLPT Sensei：N2 语法索引", "按语法查例句和接续。英语界面，非 JLPT 官方。"],
      "zh-TW": ["JLPT Sensei：N2 文法索引", "依文法查例句和接續。英語介面，非 JLPT 官方。"],
      "en": ["JLPT Sensei: N2 Grammar Index", "Find examples and grammar patterns. Unofficial, with an English interface."],
      "ja": ["JLPT Sensei：N2文法一覧", "例文や接続を確認できます。英語の非公式サイトです。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["JLPT Sensei", "N2", "语法", "文法", "接续", "接續", "grammar"],
    "parent": "japanese-study",
    "group": "reading"
  },
  {
    "id": "ios-feature-availability",
    "category": "tools",
    "url": "https://www.apple.com/ios/feature-availability/",
    "domain": "apple.com",
    "glyph": "iOS",
    "content": {
      "zh-CN": ["Apple iOS 功能可用性", "按国家、地区和语言查 Siri、Apple Intelligence 等功能的支持情况。"],
      "zh-TW": ["Apple iOS 功能適用範圍", "依國家、地區和語言查 Siri、Apple Intelligence 等功能的支援情況。"],
      "en": ["Apple iOS Feature Availability", "Check support for Siri, Apple Intelligence and other features by region and language."],
      "ja": ["Apple iOSの機能提供状況", "SiriやApple Intelligenceなどの対応地域と言語を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Siri", "地区", "地區", "语言", "語言", "地域", "Apple Intelligence", "feature availability"],
    "parent": "phone-tools",
    "group": "ios-device"
  },
  {
    "id": "apple-coverage",
    "category": "tools",
    "url": "https://checkcoverage.apple.com/",
    "domain": "checkcoverage.apple.com",
    "glyph": "保",
    "content": {
      "zh-CN": ["Apple 保修状态查询", "前往 Apple 官方页面，输入设备序列号查看保障状态。"],
      "zh-TW": ["Apple 保固狀態查詢", "前往 Apple 官方頁面，輸入裝置序號查看保固狀態。"],
      "en": ["Apple Check Coverage", "Enter your device serial number on Apple’s site to check coverage."],
      "ja": ["Apple 保証状況の確認", "Apple公式ページで製品のシリアル番号を入力し、保証状況を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["AppleCare", "保修", "保固", "保証", "序列号", "序號", "serial number"],
    "parent": "phone-tools",
    "group": "ios-device"
  },
  {
    "id": "ifixit-iphone",
    "category": "tools",
    "url": "https://www.ifixit.com/Device/iPhone",
    "domain": "ifixit.com",
    "glyph": "修",
    "content": {
      "zh-CN": ["iFixit iPhone 维修指南", "第三方维修指南。按机型查拆解、更换电池和更换屏幕。"],
      "zh-TW": ["iFixit iPhone 維修指南", "第三方維修指南。依機型查拆解、更換電池和更換螢幕。"],
      "en": ["iFixit iPhone Repair Guides", "Third-party repair guides for teardown, battery and screen replacement by model."],
      "ja": ["iFixit iPhone修理ガイド", "第三者の修理ガイド。機種別に分解、バッテリーや画面の交換を調べられます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["iFixit", "iPhone", "拆解", "换电池", "換電池", "换屏", "repair"],
    "parent": "phone-tools",
    "group": "ios-device"
  },
  {
    "id": "windows11-download",
    "category": "tools",
    "url": "https://www.microsoft.com/en-us/software-download/windows11",
    "domain": "microsoft.com",
    "glyph": "W11",
    "content": {
      "zh-CN": ["微软 Windows 11 官方下载", "从微软获取 Windows 11 ISO 和安装介质创建工具。"],
      "zh-TW": ["微軟 Windows 11 官方下載", "從微軟取得 Windows 11 ISO 和安裝媒體建立工具。"],
      "en": ["Microsoft Windows 11 Download", "Get Windows 11 ISO images and installation media tools from Microsoft."],
      "ja": ["Microsoft Windows 11のダウンロード", "MicrosoftからWindows 11のISOやインストールメディア作成ツールを入手できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["windows"],
    "aliases": ["Windows 11", "Win11", "ISO", "安装介质", "安裝媒體", "installation media"],
    "parent": "computer",
    "group": "windows"
  },
  {
    "id": "testufo",
    "category": "tools",
    "url": "https://testufo.com/",
    "domain": "testufo.com",
    "glyph": "Hz",
    "content": {
      "zh-CN": ["TestUFO", "在浏览器里比较刷新率与运动画面差异，适用于显示器观察。"],
      "zh-TW": ["TestUFO", "在瀏覽器裡比較更新率與動態畫面差異，適合觀察顯示器。"],
      "en": ["TestUFO", "Compare refresh rates and motion on your display in a browser."],
      "ja": ["TestUFO", "ブラウザーでディスプレイのリフレッシュレートや動きの違いを比較できます。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["TestUFO", "UFO", "刷新率", "更新率", "顯示器", "显示器", "refresh rate"],
    "parent": "computer",
    "group": "display"
  },
  {
    "id": "mojang-bedrock-samples",
    "category": "games",
    "url": "https://github.com/Mojang/bedrock-samples",
    "domain": "github.com",
    "glyph": "BE",
    "content": {
      "zh-CN": ["Mojang 基岩版示例库", "查看官方附加包示例、行为包和资源包文件。"],
      "zh-TW": ["Mojang 基岩版範例庫", "查看官方附加套件範例、行為包和資源包檔案。"],
      "en": ["Mojang Bedrock Samples", "Browse official add-on sample files, behavior packs and resource packs."],
      "ja": ["Mojang 統合版サンプル集", "公式アドオンのサンプルやビヘイビアーパック、リソースパックの実ファイルを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["基岩版", "附加包", "Add-On", "Bedrock", "統合版", "アドオン", "behavior pack"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "misode",
    "category": "games",
    "url": "https://misode.github.io/",
    "domain": "misode.github.io",
    "glyph": "JSON",
    "content": {
      "zh-CN": ["Misode 生成器（Java 版）", "生成 Java 版数据包配置与 JSON，适用于 Java 版数据包格式。"],
      "zh-TW": ["Misode 產生器（Java 版）", "產生 Java 版資料包設定與 JSON，適用 Java 版資料包格式。"],
      "en": ["Misode Generators (Java Edition)", "Generate data pack configuration and JSON for Minecraft Java Edition."],
      "ja": ["Misode ジェネレーター（Java版）", "Java版のデータパック設定とJSONを生成できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["java"],
    "aliases": ["Misode", "Java 版", "数据包", "資料包", "データパック", "datapack", "JSON"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "amulet",
    "category": "games",
    "url": "https://www.amuletmc.com/",
    "domain": "amuletmc.com",
    "glyph": "世界",
    "content": {
      "zh-CN": ["Amulet 世界编辑器", "编辑或转换部分 Java 和基岩版世界。先备份、核对版本。"],
      "zh-TW": ["Amulet 世界編輯器", "編輯或轉換部分 Java 與基岩版世界。請先備份、核對版本。"],
      "en": ["Amulet World Editor", "Edit or convert some Java and Bedrock worlds. Back up first and check version support."],
      "ja": ["Amulet ワールドエディター", "一部のJava版と統合版のワールドを編集・変換できます。先にバックアップを取り、対応バージョンを確認してください。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Amulet", "世界编辑器", "世界編輯器", "存档", "備份", "Java", "Bedrock"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "mapartcraft",
    "category": "games",
    "url": "https://rebane2001.com/mapartcraft/",
    "domain": "rebane2001.com",
    "glyph": "図",
    "content": {
      "zh-CN": ["MapartCraft", "把图片转成 Minecraft 地图画方案。"],
      "zh-TW": ["MapartCraft", "將圖片轉成 Minecraft 地圖畫方案。"],
      "en": ["MapartCraft", "Turn an image into a Minecraft map-art plan."],
      "ja": ["MapartCraft", "画像をMinecraftのマップアートの設計図に変換できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["MapartCraft", "地图画", "地圖畫", "マップアート", "map art", "schematic"],
    "parent": "minecraft",
    "group": "mc-creation"
  },
  {
    "id": "kqm-genshin",
    "category": "games",
    "url": "https://keqingmains.com/",
    "domain": "keqingmains.com",
    "glyph": "KQM",
    "content": {
      "zh-CN": ["KQM 原神攻略", "社区角色培养、武器与配队指南。"],
      "zh-TW": ["KQM 原神攻略", "社群角色培養、武器與配隊指南。"],
      "en": ["KQM Genshin Guides", "Community guides for characters, weapons and teams."],
      "ja": ["KQM 原神攻略", "キャラクターの育成、武器、編成のコミュニティガイドです。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["KQM", "KeqingMains", "原神", "配队", "配隊", "Genshin"],
    "parent": "genshin",
    "group": "game-guides"
  },
  {
    "id": "kqm-hsr",
    "category": "games",
    "url": "https://hsr.keqingmains.com/",
    "domain": "hsr.keqingmains.com",
    "glyph": "KQM",
    "content": {
      "zh-CN": ["KQM 崩铁攻略", "查《崩坏：星穹铁道》角色机制和配队。"],
      "zh-TW": ["KQM 崩鐵攻略", "查《崩壞：星穹鐵道》角色機制和配隊。"],
      "en": ["KQM Star Rail Guides", "Look up character mechanics and teams for Honkai: Star Rail."],
      "ja": ["KQM スターレイル攻略", "『崩壊：スターレイル』のキャラクターの仕組みや編成を調べられます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["KQM", "HSR", "崩铁", "崩鐵", "星穹铁道", "Star Rail", "配队"],
    "parent": "hsr",
    "group": "game-guides"
  },
  {
    "id": "prydwen-zzz",
    "category": "games",
    "url": "https://www.prydwen.gg/zenless",
    "domain": "prydwen.gg",
    "glyph": "ZZZ",
    "content": {
      "zh-CN": ["Prydwen 绝区零", "非官方资料，提供角色、音擎、配装和社区排行。"],
      "zh-TW": ["Prydwen 絕區零", "非官方資料，提供角色、音擎、配裝和社群排行。"],
      "en": ["Prydwen Zenless Zone Zero", "Unofficial character, W-Engine and build guides with community rankings."],
      "ja": ["Prydwen ゼンレスゾーンゼロ", "エージェント、音動機、装備構成とコミュニティランキングを掲載する非公式サイトです。"]
    },
    "home": false,
    "source": "thirdparty",
    "platforms": ["web"],
    "aliases": ["Prydwen", "绝区零", "絕區零", "ゼンゼロ", "音擎", "音擎排行", "tier list"],
    "parent": "zzz",
    "group": "game-guides"
  },
  {
    "id": "retroachievements",
    "category": "games",
    "url": "https://retroachievements.org/",
    "domain": "retroachievements.org",
    "glyph": "RA",
    "content": {
      "zh-CN": ["RetroAchievements", "查询老游戏的社区成就和受支持的游戏版本。"],
      "zh-TW": ["RetroAchievements", "查詢老遊戲的社群成就和支援的遊戲版本。"],
      "en": ["RetroAchievements", "Find community achievements and supported versions for retro games."],
      "ja": ["RetroAchievements", "レトロゲームのコミュニティ実績と対応バージョンを確認できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["RetroAchievements", "复古游戏", "復古遊戲", "成就", "レトロゲーム", "achievements"],
    "parent": "game-resources",
    "group": "retro"
  },
  {
    "id": "webaim-contrast",
    "category": "development",
    "url": "https://webaim.org/resources/contrastchecker/",
    "domain": "webaim.org",
    "glyph": "Aa",
    "content": {
      "zh-CN": ["WebAIM 对比度检查", "比较文字与底色，检查灰字、深色卡片或玻璃面板的可读性。"],
      "zh-TW": ["WebAIM 對比度檢查", "比較文字與底色，檢查灰字、深色卡片或玻璃面板的可讀性。"],
      "en": ["WebAIM Contrast Checker", "Compare text and background colors for readable text, dark cards and glass panels."],
      "ja": ["WebAIM コントラストチェッカー", "文字色と背景色を比較し、グレーの文字や暗色・ガラス風パネルの読みやすさを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["WebAIM", "对比度", "對比度", "コントラスト", "WCAG", "contrast"],
    "parent": "dev-resources",
    "group": "accessibility"
  },
  {
    "id": "wave-accessibility",
    "category": "development",
    "url": "https://wave.webaim.org/",
    "domain": "wave.webaim.org",
    "glyph": "A11Y",
    "content": {
      "zh-CN": ["WAVE 网页检查", "输入网址，检查缺少替代文本、标签等网页无障碍问题。"],
      "zh-TW": ["WAVE 網頁檢查", "輸入網址，檢查缺少替代文字、標籤等網頁無障礙問題。"],
      "en": ["WAVE Web Accessibility Evaluation", "Enter a URL to check for issues such as missing alt text and labels."],
      "ja": ["WAVE ウェブアクセシビリティ評価", "URLを入力して、代替テキストやラベルの不足などを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["WAVE", "WebAIM", "替代文本", "替代文字", "可访问性", "無障礙", "accessibility"],
    "parent": "dev-resources",
    "group": "accessibility"
  },
  {
    "id": "apple-materials",
    "category": "development",
    "url": "https://developer.apple.com/design/human-interface-guidelines/materials",
    "domain": "developer.apple.com",
    "glyph": "HIG",
    "content": {
      "zh-CN": ["Apple 材质设计指南", "Apple 官方设计参考，说明何时使用透明材质及如何确保文字易读。"],
      "zh-TW": ["Apple 材質設計指南", "Apple 官方設計參考，說明何時使用透明材質及如何確保文字易讀。"],
      "en": ["Apple Materials Design Guidelines", "Apple design guidance on transparent materials and keeping text legible."],
      "ja": ["Apple マテリアルデザインガイド", "透明なマテリアルを使う場面や文字の読みやすさに関するApple公式の設計資料です。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Apple HIG", "材质", "材質", "液态玻璃", "液態玻璃", "Liquid Glass", "マテリアル"],
    "parent": "dev-resources",
    "group": "accessibility"
  },
  {
    "id": "simple-icons",
    "category": "development",
    "url": "https://simpleicons.org/",
    "domain": "simpleicons.org",
    "glyph": "SVG",
    "content": {
      "zh-CN": ["Simple Icons", "查找品牌 SVG 图标，公开使用前请核对对应品牌的商标规则。"],
      "zh-TW": ["Simple Icons", "查找品牌 SVG 圖示，公開使用前請核對各品牌的商標規則。"],
      "en": ["Simple Icons", "Find brand SVG icons and check the relevant trademark guidelines before public use."],
      "ja": ["Simple Icons", "ブランドのSVGアイコンを探せます。公開利用の前に各ブランドの商標ガイドラインを確認してください。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["web"],
    "aliases": ["Simple Icons", "品牌图标", "品牌圖示", "商标", "商標", "brand SVG"],
    "parent": "dev-resources",
    "group": "media"
  },
  {
    "id": "modelscope",
    "category": "development",
    "url": "https://modelscope.cn/models",
    "domain": "modelscope.cn",
    "glyph": "模",
    "content": {
      "zh-CN": ["ModelScope 魔搭模型库", "查中文模型卡、权重与许可。"],
      "zh-TW": ["ModelScope 魔搭模型庫", "查中文模型卡、權重與授權。"],
      "en": ["ModelScope Models", "Browse Chinese-language model cards, weights and licenses."],
      "ja": ["ModelScope モデルライブラリ", "中国語モデルのカード、重み、ライセンスを確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["ModelScope", "魔搭", "中文模型", "权重", "權重", "许可", "license"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "ollama-library",
    "category": "development",
    "url": "https://ollama.com/search",
    "domain": "ollama.com",
    "glyph": "LLM",
    "content": {
      "zh-CN": ["Ollama 模型库", "查本地模型及其不同大小，运行前核对设备内存和模型要求。"],
      "zh-TW": ["Ollama 模型庫", "查本機模型及不同大小，執行前先核對裝置記憶體和模型需求。"],
      "en": ["Ollama Model Library", "Find local models and sizes. Check device memory and model requirements before running."],
      "ja": ["Ollama モデルライブラリ", "ローカルモデルとサイズを探し、実行前にメモリ容量や動作要件を確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["Ollama", "本地模型", "本機模型", "Mac", "模型大小", "local LLM"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "opencompass",
    "category": "development",
    "url": "https://opencompass.org.cn/",
    "domain": "opencompass.org.cn",
    "glyph": "評",
    "content": {
      "zh-CN": ["OpenCompass 司南", "查看中文与多任务模型评测，按具体任务解读结果。"],
      "zh-TW": ["OpenCompass 司南", "查看中文與多任務模型評測，依個別任務解讀結果。"],
      "en": ["OpenCompass", "Explore Chinese-language and multi-task model evaluations by task."],
      "ja": ["OpenCompass", "中国語や複数のタスクに関するモデル評価を、タスクごとに確認できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["web"],
    "aliases": ["OpenCompass", "司南", "中文评测", "中文評測", "多任务", "benchmark"],
    "parent": "dev-resources",
    "group": "ai"
  },
  {
    "id": "sidestore",
    "category": "tools",
    "url": "https://sidestore.io/",
    "domain": "sidestore.io",
    "glyph": "SS",
    "content": {
      "zh-CN": ["SideStore", "首次配置需要电脑，之后可在手机上续签。记录仅覆盖一次 iOS 27.0 刷新成功。"],
      "zh-TW": ["SideStore", "首次設定需要電腦，之後可在手機上續簽。紀錄僅涵蓋一次 iOS 27.0 刷新成功。"],
      "en": ["SideStore", "Use a computer for initial setup, then refresh on the phone. The iOS 27.0 record covers one successful refresh."],
      "ja": ["SideStore", "初回設定にはPCが必要で、以降は端末で更新できます。iOS 27.0の記録は、更新に成功した1件です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["SideStore", "IPA", "侧载", "側載", "续签", "續簽", "sideload", "refresh"],
    "parent": "phone-tools",
    "group": "ios-sideload",
    "installMethod": "initial"
  },
  {
    "id": "altstore-classic",
    "category": "tools",
    "url": "https://faq.altstore.io/",
    "domain": "faq.altstore.io",
    "glyph": "AC",
    "content": {
      "zh-CN": ["AltStore Classic", "通过 Mac 或 Windows 上的 AltServer 管理个人侧载。"],
      "zh-TW": ["AltStore Classic", "透過 Mac 或 Windows 上的 AltServer 管理個人側載。"],
      "en": ["AltStore Classic", "Manage personal sideloading with AltServer on a Mac or Windows PC."],
      "ja": ["AltStore Classic", "MacまたはWindowsでAltServerを使い、個人向けサイドロードを管理できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["AltStore Classic", "AltServer", "IPA", "侧载", "側載", "签名", "sideload"],
    "parent": "phone-tools",
    "group": "ios-sideload",
    "installMethod": "altserver"
  },
  {
    "id": "altstore-pal",
    "category": "tools",
    "url": "https://altstore.io/download",
    "domain": "altstore.io",
    "glyph": "PAL",
    "content": {
      "zh-CN": ["AltStore PAL", "第三方应用市场，仅安装市场上架应用，不能导入任意 IPA。日本区要求实际位于日本，且用于 App Store 的 Apple 账号地区设为日本。"],
      "zh-TW": ["AltStore PAL", "第三方應用程式市集，僅安裝市集上架的 App，無法匯入任意 IPA。日本區要求本人位於日本，且 App Store 使用的 Apple 帳號地區設為日本。"],
      "en": ["AltStore PAL", "A third-party marketplace for its listed apps. It does not import arbitrary IPA files. In Japan, you must be physically in Japan and have a Japan-region Apple Account for the App Store."],
      "ja": ["AltStore PAL", "掲載アプリを入手する第三者のアプリマーケットプレイスです。任意のIPAは取り込めません。日本では実際に日本に滞在し、App Storeで使うApple Accountの地域も日本に設定する必要があります。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["AltStore PAL", "日本", "日区", "日區", "应用市场", "應用市集", "marketplace"],
    "parent": "phone-tools",
    "group": "ios-sideload",
    "installMethod": "marketplace"
  },
  {
    "id": "imazing",
    "category": "tools",
    "url": "https://imazing.com/",
    "domain": "imazing.com",
    "glyph": "iM",
    "content": {
      "zh-CN": ["iMazing", "在 Mac 或 Windows 上管理备份、导出数据和查看设备日志，部分功能收费。"],
      "zh-TW": ["iMazing", "在 Mac 或 Windows 上管理備份、匯出資料和查看裝置記錄，部分功能付費。"],
      "en": ["iMazing", "Manage backups, export data and view device logs on Mac or Windows. Some features are paid."],
      "ja": ["iMazing", "MacやWindowsでバックアップ管理、データの書き出し、端末ログの確認ができます。一部機能は有料です。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["macos", "windows"],
    "aliases": ["iMazing", "备份", "備份", "日志", "記錄", "バックアップ", "device logs"],
    "parent": "phone-tools",
    "group": "ios-backup",
    "installMethod": "desktopApp"
  },
  {
    "id": "apple-configurator",
    "category": "tools",
    "url": "https://support.apple.com/guide/apple-configurator-mac/restore-from-backup-cad4bd2f08/mac",
    "domain": "support.apple.com",
    "glyph": "AC",
    "content": {
      "zh-CN": ["Apple Configurator", "Apple 官方 Mac 设备管理工具，支持备份恢复。恢复可能覆盖设备数据。"],
      "zh-TW": ["Apple Configurator", "Apple 官方 Mac 裝置管理工具，支援備份回復。回復可能覆寫裝置資料。"],
      "en": ["Apple Configurator", "Apple’s Mac device management tool supports restoring backups. Restoring may overwrite device data."],
      "ja": ["Apple Configurator", "Apple公式のMac用デバイス管理ツールです。バックアップの復元では端末のデータが上書きされる場合があります。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["macos"],
    "aliases": ["Apple Configurator", "苹果配置器", "裝置管理", "备份恢复", "備份回復", "restore"],
    "parent": "phone-tools",
    "group": "ios-backup",
    "installMethod": "macApp"
  },
  {
    "id": "localsend",
    "category": "tools",
    "url": "https://localsend.org/",
    "domain": "localsend.org",
    "glyph": "LAN",
    "content": {
      "zh-CN": ["LocalSend", "在同一局域网内用 iPhone、Mac、Windows 或安卓设备互传文件，无需数据线。"],
      "zh-TW": ["LocalSend", "在同一區域網路內用 iPhone、Mac、Windows 或 Android 裝置互傳檔案，免接傳輸線。"],
      "en": ["LocalSend", "Transfer files over a local network between iPhone, Mac, Windows and Android without a cable."],
      "ja": ["LocalSend", "同じローカルネットワークでiPhone、Mac、Windows、Android間のファイルをケーブルなしで転送できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["LocalSend", "局域网", "區域網路", "文件传输", "檔案傳輸", "ファイル転送"],
    "parent": "phone-tools",
    "group": "ios-direct",
    "installMethod": "appStore"
  },
  {
    "id": "a-shell",
    "category": "tools",
    "url": "https://holzschu.github.io/a-Shell_iOS/",
    "domain": "holzschu.github.io",
    "glyph": ">_",
    "content": {
      "zh-CN": ["a-Shell", "在 iPhone 的 iOS 沙盒内用命令行处理文件，运行部分 Python 和 Shell 脚本。"],
      "zh-TW": ["a-Shell", "在 iPhone 的 iOS 沙盒內用命令列處理檔案，執行部分 Python 和 Shell 指令碼。"],
      "en": ["a-Shell", "Use a command line to work with files and run some Python or shell scripts within the iOS sandbox."],
      "ja": ["a-Shell", "iOSのサンドボックス内で、コマンドラインによるファイル処理や一部のPython・シェルスクリプトの実行ができます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["a-Shell", "ashell", "终端", "終端", "沙盒", "Python", "Shell", "ターミナル"],
    "parent": "phone-tools",
    "group": "ios-direct",
    "installMethod": "appStore"
  },
  {
    "id": "scriptable",
    "category": "tools",
    "url": "https://apps.apple.com/us/app/scriptable/id1405459188",
    "domain": "apps.apple.com",
    "glyph": "JS",
    "content": {
      "zh-CN": ["Scriptable", "用 JavaScript 创建小组件、调用接口，也可配合快捷指令。"],
      "zh-TW": ["Scriptable", "用 JavaScript 建立小工具、呼叫 API，也可搭配捷徑。"],
      "en": ["Scriptable", "Build widgets, call APIs and work with Shortcuts using JavaScript."],
      "ja": ["Scriptable", "JavaScriptでウィジェットを作成したり、APIを呼び出したり、ショートカットと連携できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["ios"],
    "aliases": ["Scriptable", "JavaScript", "小组件", "小工具", "快捷指令", "Shortcuts", "widgets"],
    "parent": "phone-tools",
    "group": "ios-direct",
    "installMethod": "appStore"
  },
  {
    "id": "utm-se",
    "category": "tools",
    "url": "https://apps.apple.com/us/app/utm-se-retro-pc-emulator/id1564628856",
    "domain": "apps.apple.com",
    "glyph": "UTM",
    "content": {
      "zh-CN": ["UTM SE", "适合体验轻量老系统的电脑模拟器。App Store 版无 JIT，使用速度较慢的解释器。"],
      "zh-TW": ["UTM SE", "適合體驗輕量舊系統的電腦模擬器。App Store 版無 JIT，使用較慢的直譯器。"],
      "en": ["UTM SE", "An emulator for experimenting with lightweight older systems. The App Store edition uses a slower interpreter without JIT."],
      "ja": ["UTM SE", "軽量な旧OS向けのPCエミュレーター。App Store版はJIT非対応で、低速なインタープリターを使います。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["ios"],
    "aliases": ["UTM SE", "老电脑", "老電腦", "仿真", "模拟器", "QEMU", "no JIT"],
    "parent": "phone-tools",
    "group": "ios-emulators",
    "installMethod": "appStore"
  },
  {
    "id": "ppsspp",
    "category": "tools",
    "url": "https://www.ppsspp.org/",
    "domain": "ppsspp.org",
    "glyph": "PSP",
    "content": {
      "zh-CN": ["PPSSPP", "专用于 PSP 的模拟器，iPhone 版可通过 App Store 安装。"],
      "zh-TW": ["PPSSPP", "專用於 PSP 的模擬器，iPhone 版可透過 App Store 安裝。"],
      "en": ["PPSSPP", "A PSP emulator available for iPhone through the App Store."],
      "ja": ["PPSSPP", "PSP専用のエミュレーターです。iPhone版はApp Storeで入手できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["ios"],
    "aliases": ["PPSSPP", "PSP", "模拟器", "模擬器", "エミュレーター", "PlayStation Portable"],
    "parent": "phone-tools",
    "group": "ios-emulators",
    "installMethod": "appStore"
  },
  {
    "id": "delta-emulator",
    "category": "tools",
    "url": "https://faq.deltaemulator.com/",
    "domain": "faq.deltaemulator.com",
    "glyph": "Δ",
    "content": {
      "zh-CN": ["Delta", "以任天堂经典主机和掌机为主，支持存档和手柄。按所在地区选择 App Store 或 AltStore PAL。"],
      "zh-TW": ["Delta", "以任天堂經典主機與掌機為主，支援存檔和控制器。依所在地區選擇 App Store 或 AltStore PAL。"],
      "en": ["Delta", "Emulates classic Nintendo consoles and handhelds with saves and controller support. Use the App Store or AltStore PAL depending on region."],
      "ja": ["Delta", "任天堂の旧世代の据置機と携帯機に対応し、セーブやコントローラーを使えます。地域に応じてApp StoreまたはAltStore PALで入手できます。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["ios"],
    "aliases": ["Delta", "Nintendo", "任天堂", "模拟器", "模擬器", "手柄", "コントローラー"],
    "parent": "phone-tools",
    "group": "ios-emulators",
    "installMethod": "delta"
  },
  {
    "id": "neo-backup",
    "category": "tools",
    "url": "https://github.com/NeoApplications/Neo-Backup",
    "domain": "github.com",
    "glyph": "NB",
    "content": {
      "zh-CN": ["Neo Backup", "备份单个 Android 应用及其私有数据，需要 Root。"],
      "zh-TW": ["Neo Backup", "備份個別 Android 應用程式及其私有資料，需要 Root。"],
      "en": ["Neo Backup", "Back up individual Android apps and their private data. Requires root."],
      "ja": ["Neo Backup", "Androidアプリとそのプライベートデータを個別にバックアップします。Rootが必要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Neo Backup", "OAndBackupX", "备份", "備份", "私有数据", "バックアップ"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "required"
  },
  {
    "id": "amaze-file-manager",
    "category": "tools",
    "url": "https://github.com/TeamAmaze/AmazeFileManager",
    "domain": "github.com",
    "glyph": "FM",
    "content": {
      "zh-CN": ["Amaze File Manager", "开源文件管理器。普通文件浏览可免 Root，查看 Root 目录和受保护文件的权限需提权。"],
      "zh-TW": ["Amaze File Manager", "開源檔案管理器。一般瀏覽可免 Root，查看 Root 目錄與受保護檔案的權限須提權。"],
      "en": ["Amaze File Manager", "Open-source file manager. Basic browsing works without root. Root access is needed for protected paths and permissions."],
      "ja": ["Amaze File Manager", "オープンソースのファイル管理アプリ。通常の閲覧はRoot不要で、保護されたパスや権限の確認にはRootが必要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Amaze", "文件管理", "檔案管理", "文件权限", "permissions", "ファイルマネージャー"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "optional"
  },
  {
    "id": "logfox",
    "category": "tools",
    "url": "https://github.com/F0x1d/LogFox",
    "domain": "github.com",
    "glyph": "LOG",
    "content": {
      "zh-CN": ["LogFox", "在手机上查看 Logcat，排查闪退。支持 Root、Shizuku 或 ADB 日志访问。"],
      "zh-TW": ["LogFox", "在手機上查看 Logcat，排查閃退。支援 Root、Shizuku 或 ADB 日誌存取。"],
      "en": ["LogFox", "Read Logcat on your phone to investigate crashes. Supports root, Shizuku or ADB log access."],
      "ja": ["LogFox", "端末でLogcatを確認し、クラッシュを調べられます。Root、Shizuku、ADBに対応しています。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["LogFox", "Logcat", "ADB", "Shizuku", "闪退", "閃退", "クラッシュ"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "optional"
  },
  {
    "id": "android-app-manager",
    "category": "tools",
    "url": "https://github.com/MuntashirAkon/AppManager",
    "domain": "github.com",
    "glyph": "APK",
    "content": {
      "zh-CN": ["App Manager", "查看 APK 签名、权限和组件。部分高级管理操作需要 Root 或 ADB 提权。"],
      "zh-TW": ["App Manager", "查看 APK 簽章、權限和元件。部分進階管理操作需要 Root 或 ADB 提權。"],
      "en": ["App Manager", "Inspect APK signatures, permissions and components. Some advanced operations require elevated access via root or ADB."],
      "ja": ["App Manager", "APKの署名、権限、コンポーネントを確認できます。一部の高度な操作にはRootまたはADBの権限が必要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["App Manager", "APK", "签名", "簽章", "权限", "權限", "组件", "署名"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "optional"
  },
  {
    "id": "afwall-plus",
    "category": "tools",
    "url": "https://github.com/ukanth/afwall",
    "domain": "github.com",
    "glyph": "FW",
    "content": {
      "zh-CN": ["AFWall+", "按应用限制联网的 Root 防火墙。依赖设备的 iptables 支持，能否生效取决于内核和 ROM。"],
      "zh-TW": ["AFWall+", "依應用程式限制連線的 Root 防火牆。須有 iptables 支援，能否生效取決於核心和 ROM。"],
      "en": ["AFWall+", "A root firewall for per-app network access. Requires iptables support and depends on your kernel and ROM."],
      "ja": ["AFWall+", "アプリごとに通信を制限するRoot用ファイアウォール。iptablesが必要で、動作はカーネルとROMに依存します。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["AFWall+", "iptables", "防火墙", "防火牆", "应用联网", "firewall"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "required"
  },
  {
    "id": "adaway",
    "category": "tools",
    "url": "https://adaway.org/",
    "domain": "adaway.org",
    "glyph": "AD",
    "content": {
      "zh-CN": ["AdAway", "支持免 Root 的本地 VPN 过滤。hosts 模式依赖 Root 环境，项目提供 Magisk Systemless Hosts 说明。"],
      "zh-TW": ["AdAway", "支援免 Root 的本機 VPN 過濾。hosts 模式依賴 Root 環境，專案提供 Magisk Systemless Hosts 說明。"],
      "en": ["AdAway", "The local VPN mode works without root. Hosts mode depends on the root environment, and the project documents Magisk Systemless Hosts."],
      "ja": ["AdAway", "ローカルVPNモードはRoot不要です。hostsモードはRoot環境に依存し、公式サイトにMagisk Systemless Hostsの説明があります。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["AdAway", "hosts", "Systemless Hosts", "Magisk", "本地 VPN", "廣告過濾"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "optional"
  },
  {
    "id": "de-bloater",
    "category": "tools",
    "url": "https://github.com/sunilpaulmathew/De-Bloater",
    "domain": "github.com",
    "glyph": "DB",
    "content": {
      "zh-CN": ["De-Bloater", "进阶。通过模块处理预装应用，需要 Magisk、KernelSU 或 APatch 的模块环境。使用前核对所用版本和应用依赖。"],
      "zh-TW": ["De-Bloater", "進階。透過模組處理預載應用程式，需要 Magisk、KernelSU 或 APatch 的模組環境。使用前確認版本與應用依賴。"],
      "en": ["De-Bloater", "Advanced. Manage preinstalled apps through modules. Requires a working Magisk, KernelSU or APatch module environment. Check version support and app dependencies first."],
      "ja": ["De-Bloater", "上級者向け。モジュールでプリインストールアプリを管理します。Magisk、KernelSU、APatchのいずれかのモジュール環境が必要です。対応バージョンとアプリの依存関係を確認してください。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["De-Bloater", "Magisk", "KernelSU", "APatch", "预装应用", "預載應用", "进阶", "bloatware"],
    "parent": "phone-tools",
    "group": "android-root",
    "rootAccess": "specific"
  },
  {
    "id": "android-databackup",
    "category": "tools",
    "url": "https://github.com/XayahSuSuSu/Android-DataBackup",
    "domain": "github.com",
    "glyph": "DB",
    "content": {
      "zh-CN": ["DataBackup", "备份与恢复应用数据，支持多用户。项目标注 Android 7.0+，需要 Root，列出 Magisk、KernelSU 和 APatch。"],
      "zh-TW": ["DataBackup", "備份與還原應用程式資料，支援多使用者。專案標示 Android 7.0+，需 Root，列出 Magisk、KernelSU 和 APatch。"],
      "en": ["DataBackup", "Back up and restore app data for multiple users. The project lists Android 7.0+, root, and support for Magisk, KernelSU and APatch."],
      "ja": ["DataBackup", "アプリデータのバックアップと復元に対応し、複数ユーザーを扱えます。公式の要件はAndroid 7.0以上とRootで、Magisk、KernelSU、APatchに対応しています。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["DataBackup", "应用备份", "應用備份", "多用户", "多使用者", "Magisk", "KernelSU", "APatch"],
    "parent": "phone-tools",
    "group": "android-backup-permissions",
    "rootAccess": "required"
  },
  {
    "id": "permission-manager-x",
    "category": "tools",
    "url": "https://github.com/mirfatif/PermissionManagerX",
    "domain": "github.com",
    "glyph": "PMX",
    "content": {
      "zh-CN": ["Permission Manager X", "集中查看和调整应用权限及 AppOps，完整功能需要 Root 或 ADB。"],
      "zh-TW": ["Permission Manager X", "集中查看和調整應用程式權限及 AppOps，完整功能需要 Root 或 ADB。"],
      "en": ["Permission Manager X", "View and adjust app permissions and AppOps in one place. Full functionality requires root or ADB."],
      "ja": ["Permission Manager X", "アプリ権限とAppOpsをまとめて確認・調整できます。全機能にはRootまたはADBが必要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Permission Manager X", "PMX", "AppOps", "权限管理", "權限管理", "ADB", "権限"],
    "parent": "phone-tools",
    "group": "android-backup-permissions",
    "rootAccess": "optional"
  },
  {
    "id": "rikka-app-ops",
    "category": "tools",
    "url": "https://play.google.com/store/apps/details?id=rikka.appops",
    "domain": "play.google.com",
    "glyph": "OPS",
    "content": {
      "zh-CN": ["App Ops（Rikka）", "细调应用权限和 AppOps，支持 Root 或 Shizuku，可与 Permission Manager X 对照选择。"],
      "zh-TW": ["App Ops（Rikka）", "細調應用程式權限和 AppOps，支援 Root 或 Shizuku，可與 Permission Manager X 比較選用。"],
      "en": ["App Ops (Rikka)", "Fine-tune app permissions and AppOps with root or Shizuku. An alternative to Permission Manager X."],
      "ja": ["App Ops（Rikka）", "RootまたはShizukuでアプリ権限やAppOpsを細かく調整できます。Permission Manager Xの代替候補です。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["android"],
    "aliases": ["Rikka", "App Ops", "AppOps", "Shizuku", "权限", "權限", "権限"],
    "parent": "phone-tools",
    "group": "android-backup-permissions",
    "rootAccess": "optional"
  },
  {
    "id": "droidify",
    "category": "tools",
    "url": "https://github.com/Droid-ify/client",
    "domain": "github.com",
    "glyph": "FD",
    "content": {
      "zh-CN": ["Droid-ify", "F-Droid 客户端，支持后台更新。可选普通安装、Root 或 Shizuku。维护者公告开发暂停至 2026 年底，可能延至 2027 年第一季度。"],
      "zh-TW": ["Droid-ify", "F-Droid 用戶端，支援背景更新。可選一般安裝、Root 或 Shizuku。維護者公告開發暫停至 2026 年底，可能延至 2027 年第一季。"],
      "en": ["Droid-ify", "F-Droid client with background updates and standard, root or Shizuku installation. The maintainer announced a development pause through 2026, possibly extending into early 2027."],
      "ja": ["Droid-ify", "バックグラウンド更新に対応するF-Droidクライアント。通常、Root、Shizukuの導入方式が選べます。開発は2026年いっぱい休止予定で、2027年第1四半期まで延びる可能性があります。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Droid-ify", "Droidify", "F-Droid", "Shizuku", "后台更新", "背景更新", "バックグラウンド更新"],
    "parent": "phone-tools",
    "group": "android-app-tools",
    "rootAccess": "optional"
  },
  {
    "id": "vinstall",
    "category": "tools",
    "url": "https://github.com/vinstall/VInstall",
    "domain": "github.com",
    "glyph": "APK",
    "content": {
      "zh-CN": ["VInstall", "安装 APK、APKS、APKM、XAPK。普通安装可免 Root，静默安装需要 Root 或 Shizuku。"],
      "zh-TW": ["VInstall", "安裝 APK、APKS、APKM、XAPK。一般安裝可免 Root，靜默安裝需要 Root 或 Shizuku。"],
      "en": ["VInstall", "Install APK, APKS, APKM and XAPK packages. Standard installation works without root, while silent installation requires root or Shizuku."],
      "ja": ["VInstall", "APK、APKS、APKM、XAPKをインストールできます。通常はRoot不要で、サイレントインストールにはRootまたはShizukuが必要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["VInstall", "APK", "APKS", "APKM", "XAPK", "静默安装", "靜默安裝", "Shizuku"],
    "parent": "phone-tools",
    "group": "android-app-tools",
    "rootAccess": "optional"
  },
  {
    "id": "inure",
    "category": "tools",
    "url": "https://github.com/Hamza417/Inure",
    "domain": "github.com",
    "glyph": "IN",
    "content": {
      "zh-CN": ["Inure", "图形化应用管理器，查看组件和使用统计，内置终端。可选 Root 或 Shizuku，与 App Manager 同类。"],
      "zh-TW": ["Inure", "圖形化應用程式管理器，可查看元件和使用統計，內建終端機。可選 Root 或 Shizuku，與 App Manager 同類。"],
      "en": ["Inure", "A graphical app manager with component inspection, usage statistics and a built-in terminal. Supports optional root or Shizuku, like App Manager."],
      "ja": ["Inure", "コンポーネント、使用状況、内蔵ターミナルを備えたGUIアプリ管理ツールです。App Managerと同系統で、RootやShizukuを任意で利用できます。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Inure", "App Manager", "应用组件", "應用程式元件", "使用统计", "使用統計", "terminal", "Shizuku"],
    "parent": "phone-tools",
    "group": "android-app-tools",
    "rootAccess": "optional"
  },
  {
    "id": "systemui-tuner",
    "category": "tools",
    "url": "https://play.google.com/store/apps/details?id=com.zacharee1.systemuituner",
    "domain": "play.google.com",
    "glyph": "UI",
    "content": {
      "zh-CN": ["SystemUI Tuner", "用 Root 或 ADB 调整系统界面选项。厂商移除的选项无法靠提权恢复。"],
      "zh-TW": ["SystemUI Tuner", "用 Root 或 ADB 調整系統介面選項。廠商移除的選項無法靠提權恢復。"],
      "en": ["SystemUI Tuner", "Adjust system interface settings using root or ADB. Elevated access cannot restore options removed by the device maker."],
      "ja": ["SystemUI Tuner", "RootまたはADBでシステム画面の設定を調整できます。メーカーが削除した項目は、権限を付与しても復元できません。"]
    },
    "home": false,
    "source": "official",
    "platforms": ["android"],
    "aliases": ["SystemUI Tuner", "System UI Tuner", "系统界面", "系統介面", "ADB", "ステータスバー"],
    "parent": "phone-tools",
    "group": "android-system-tools",
    "rootAccess": "optional"
  },
  {
    "id": "root-activity-launcher",
    "category": "tools",
    "url": "https://github.com/zacharee/RootActivityLauncher",
    "domain": "github.com",
    "glyph": "ACT",
    "content": {
      "zh-CN": ["Root Activity Launcher", "查看并尝试打开应用组件，用于排查设置页或应用入口。部分功能需提权，能否打开取决于系统和应用限制。"],
      "zh-TW": ["Root Activity Launcher", "查看並嘗試開啟應用程式元件，用於排查設定頁或應用程式入口。部分功能須提權，能否開啟取決於系統和應用程式限制。"],
      "en": ["Root Activity Launcher", "Inspect app components and try opening them to diagnose a settings page or entry point. Some features require elevated access, and launchability depends on system and app restrictions."],
      "ja": ["Root Activity Launcher", "設定画面やアプリの入口を調べるため、コンポーネントを確認して起動を試せます。一部の機能には権限昇格が必要で、起動可否はシステムとアプリの制約に依存します。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["Root Activity Launcher", "Activity", "应用组件", "元件", "设置页", "Shizuku"],
    "parent": "phone-tools",
    "group": "android-system-tools",
    "rootAccess": "optional"
  },
  {
    "id": "sysadmindoc-fileexplorer",
    "category": "tools",
    "url": "https://github.com/SysAdminDoc/FileExplorer",
    "domain": "github.com",
    "glyph": "FE",
    "content": {
      "zh-CN": ["FileExplorer", "支持 Root 文件浏览、压缩包管理、局域网文件访问和空间分析。普通文件管理无需 Root。"],
      "zh-TW": ["FileExplorer", "支援 Root 檔案瀏覽、壓縮檔管理、區域網路檔案存取和空間分析。一般檔案管理不需 Root。"],
      "en": ["FileExplorer", "Browse root files, manage archives, access network shares and analyze storage. Ordinary file management works without root."],
      "ja": ["FileExplorer", "Root領域の閲覧、アーカイブ管理、ネットワーク共有へのアクセス、ストレージ分析に対応します。通常のファイル管理はRoot不要です。"]
    },
    "home": false,
    "source": "project",
    "platforms": ["android"],
    "aliases": ["FileExplorer", "SysAdminDoc", "Root 文件", "Root 檔案", "压缩包", "壓縮檔", "SMB", "空间分析"],
    "parent": "phone-tools",
    "group": "android-system-tools",
    "rootAccess": "optional"
  }
];

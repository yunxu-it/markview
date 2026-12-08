# 墨览 · MarkView 1.4.1 商店更新清单

更新日期：2026-12-08 · 条目 ID：`ehpgkiagfgnbbmcfeemceglgfbojmcbk`

## 本次需要修改的项目

| 位置 | 操作 | 说明 |
| --- | --- | --- |
| Package（安装包） | 上传 `store/markview/markview-1.4.1.zip` | SHA-256：`993FF7663B68D606C9CB3C24ED2392BB177D2D13E310F73BEEFA64CF230208A0` |
| Store listing（简体中文） | 替换「详细说明」 | 在顶部增加「1.4.1 新增」，将原 1.4.0 内容并入「Markdown 格式检查」，并微调「使用说明」中原始 HTML 表述 |
| Store listing（English） | 替换「Description」 | 在顶部增加「New in 1.4.1」，将原 1.4.0 内容并入「Markdown format checks」，并微调「Usage notes」中原始 HTML 表述 |
| GitHub Release（可选） | 粘贴下方发布公告摘要 | 商店后台无独立更新日志字段，不另填 |

名称、简短说明、图标与截图、单一用途、权限说明、隐私政策、分类与联系方式均沿用 1.4.0，本次无需修改。

## 简体中文详细说明（整段替换）

```text
使用墨览 · MarkView，在 Chrome 中阅读本地 Markdown。

直接打开本地 Markdown 文件、选择文件、拖入文档或浏览文件夹，在阅读正文时便捷切换章节与文件。点击扩展图标即可调整界面语言、主题、正文宽度，或使用 PDF 导出入口。

1.4.1 新增
• 空锚点页内跳转：安全支持 <a id="..."></a> 与 <a name="..."></a> 空锚点跳转，独立于标题自动编号，兼容大小写、URL 编码与 GitHub user-content- 前缀，同时防止缺失锚点误滚到扩展侧栏。
• 修复文档开头空锚点导致书卷报告主题一级主标题失去居中或首块出现多余上边距的问题。
• 表格列宽与窄版心排版优化：保留短编号、日期和状态的单行显示，优先让长说明与长 URL 在空间不足时换行，打印与 PDF 导出自动重置。

Markdown 格式检查
• 提示疑似缺少表格分隔行、表格列数不一致、链接或图片目标地址未闭合，以及代码块围栏未闭合。
• 在可折叠面板中显示原文行号和修改建议。提示默认收起，不修改源文件，也不进入 PDF。
• 表格数据行少列时仅作提醒，有意留空可以忽略。格式提示目前仅提供简体中文。

阅读设置、主题与 PDF
• 简体中文与 English 界面：跟随浏览器语言，或手动选择。
• 五套阅读主题：经典明亮、暖纸阅读、柔和深色、书卷报告和绯红简约。
• 正文最大宽度支持 480–1600 px，也可铺满。偏好保存在本机，并同步应用到已打开的预览页。
• 当前文档的 PDF 打印快捷入口：选择“导出 PDF”，再在浏览器打印预览中选择“另存为 PDF”。
• 常见开发语言的丰富代码配色，复制按钮不会遮挡代码。

阅读与导航
• H1–H6 章节目录，支持搜索、章节跳转、分支折叠和当前章节高亮。
• 以只读方式浏览您明确授权的文件夹及子目录，点击 Markdown 文件即可切换文档。
• 记住最近一次成功打开的文件夹；权限有效时恢复访问，权限失效时可点击继续读取。
• 调整侧栏宽度，并记住展开或收起状态。
• 在本机恢复最近最多 200 份文档的阅读位置。
• 支持常用表格、任务列表、引用、图片、链接和围栏代码块。

开始使用
1. 打开 chrome://extensions，找到墨览 · MarkView，在详情中开启“允许访问文件网址”。
2. 使用 Chrome 直接打开本地 .md 文件。
3. 也可点击扩展图标，选择“打开预览页”，再选择或拖入文档。
4. 通过图标弹窗修改语言、主题或宽度。阅读文档时，可使用“导出 PDF”打开打印预览。

使用说明
• 切换界面语言不会翻译文档正文、文件名或代码。
• 只有直接打开原始 Markdown 文件时才支持相对路径图片和跨文档相对链接。选择文件、选择文件夹及拖拽不会提供完整磁盘路径。
• 不会持续监控文件变更。直接打开的文档修改后需刷新；只读目录模式点击文件时会读取最新内容，目录增删后需重新打开或刷新文件夹。
• PDF 保存、纸张、缩放、背景和页眉页脚由浏览器打印设置控制，请在保存前检查预览。
• 轻量解析器和代码着色覆盖常用语法，不承诺完整 Markdown 或语言语法兼容；除安全的空锚点页内跳转外，不支持数学公式、Mermaid、其他原始 HTML 渲染和引用式链接。
• 格式检查结果仅供参考，可能无法发现所有问题，也不检查链接或图片目标是否存在。

本地处理与隐私
没有账号、广告、分析统计或遥测。文档在本机处理，不上传到开发者服务器。扩展在本机保存主题、宽度、语言、侧栏偏好、阅读标识的哈希值及阅读位置，以及最近一次授权文件夹的句柄；不持久保存文档正文、文件列表或完整磁盘路径。通过“打开 → 忘记文件夹”可清除目录记忆。远程图片会请求图片网站，外部链接由浏览器打开。

支持与隐私问题：moreve.lee@gmail.com
隐私政策：https://winxo.cn/protocol/markview_protocol.html
```

## 英文详细说明（整段替换）

```text
Read local Markdown in Chrome with MarkView.

Open a local Markdown file directly, choose a file, drop a document, or browse a folder. Navigate headings and files while keeping the reading view focused. Language, theme, width, and PDF controls are available from the extension icon.

New in 1.4.1
• In-page custom anchor links: safely support empty <a id="..."></a> and <a name="..."></a> anchors independent of auto-generated heading IDs, with case-folding, URL-decoding, and GitHub user-content- prefix compatibility while preventing missing anchors from scrolling to extension controls.
• Preserve first-element spacing and centered main title styling in the Serif Report theme when a document begins with empty anchors.
• Better table layout for narrow reading widths: keep short ID, date, and status columns on a single line while letting long descriptions and URLs wrap cleanly when space is tight; print and PDF styles reset cleanly.

Markdown format checks
• Warn about suspected missing table separators, mismatched table column counts, unclosed link or image destinations, and unclosed fenced code blocks.
• Show source line numbers and suggestions in a collapsible panel. Warnings are collapsed by default, do not modify the source file, and are excluded from PDF output.
• Warnings about rows with missing cells can be ignored when the cells were intentionally left blank. Format warnings are currently displayed in Simplified Chinese.

Reading settings, themes, and PDF
• English and Simplified Chinese interfaces: follow the browser or choose a language manually.
• Five reading themes: Classic Light, Warm Paper, Soft Dark, Serif Report, and Crimson Minimal.
• Adjustable maximum content width from 480 to 1600 px, plus full width. Preferences are saved locally and applied to open previews.
• A PDF print shortcut for the current document: choose Export PDF, then Save as PDF in browser print preview.
• Richer syntax colors for common development languages, with copy controls that do not cover the code.

Reading and navigation
• H1–H6 document outline with search, section links, collapsible branches, and current-section highlighting.
• Read-only browsing of folders and subfolders you explicitly authorize; click a Markdown file to switch documents.
• Remember the last successfully opened folder. Restore it while permission is valid or resume access when permission expires.
• Resize the sidebar and remember whether it is expanded or collapsed.
• Restore reading positions for up to 200 recent documents on your device.
• Common tables, task lists, blockquotes, images, links, and fenced code blocks.

Getting started
1. Open chrome://extensions, find MarkView, and enable Allow access to file URLs in its details.
2. Open a local .md file directly in Chrome.
3. Alternatively, click the extension icon, choose Open viewer, and select or drop a document.
4. Use the icon popup to change language, theme, or width. While viewing a document, use Export PDF to open print preview.

Usage notes
• Changing interface language does not translate your documents, file names, or code.
• Relative images and cross-document relative links work only when the original Markdown file is opened directly. File selection, folder selection, and drag-and-drop do not expose the full disk path.
• Files are not monitored continuously. Refresh directly opened documents after edits. Read-only folder mode reads the latest content when you click a file; reopen or refresh the folder after adding or removing files.
• PDF saving, paper size, scaling, backgrounds, and headers or footers are controlled by browser print settings. Review the preview before saving.
• A lightweight parser and lexer cover common syntax without promising full Markdown or language grammar compatibility. Aside from safe empty anchors for in-page navigation, math, Mermaid, raw HTML rendering, and reference-style links are not supported.
• Format checks provide suggestions only and may not identify every problem. They do not check whether link and image targets exist.

Local processing and privacy
No account, advertising, analytics, or telemetry. Documents are processed locally and are not uploaded to a developer server. The extension stores theme, width, language, sidebar preferences, hashed reading identifiers and positions, and a handle for the last authorized folder. Document contents, file lists, and full disk paths are not persisted. Use Open → Forget folder to remove folder memory. Remote images contact their image websites, and external links open in the browser.

Support and privacy questions: moreve.lee@gmail.com
Privacy policy: https://winxo.cn/protocol/markview_protocol.html
```

## GitHub Release 公告摘要（可选）

中文：

```text
1.4.1 更新：
支持安全的 Markdown 空锚点页内跳转（不占用标题自动编号，兼容大小写与 GitHub user-content- 前缀），修复前置空锚点影响首元素与书卷报告主标题居中的问题，并优化窄版心下表格短列单行与长说明/长 URL 的换行排版。
本次未新增权限或改变数据处理方式。
```

英文：

```text
What's new in 1.4.1:
Added safe in-page navigation for empty Markdown anchors (independent of heading IDs, with case-insensitive and GitHub user-content- compatibility), fixed leading anchors affecting first-element and Serif Report title styling, and improved narrow-width table wrapping for long descriptions and URLs while keeping short columns on a single line.
This update adds no permissions and does not change how data is handled.
```

## 打包与待办

- [x] 已运行 `./store/markview/package.ps1` 生成 `store/markview/markview-1.4.1.zip` 并完成逐文件 SHA-256 校验。
- [ ] 解压 ZIP 在 Chrome 中手动验收（步骤见 [regression.md](store/markview/source/regression.md#空锚点页内跳转与表格列宽141)）。
- [ ] 上传安装包、替换中英文详细说明并提交审核。
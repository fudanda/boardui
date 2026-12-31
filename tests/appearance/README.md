# FanoQuench UI 多设计风格验收

当前安装和检查步骤见[仓库说明](../../README.md)。当前预设为 `fanoquench-ui`、`ant` 和 `semi`，站点键为 `fanoquench-ui:appearance:v1`。运行时使用 `data-fanoquench-ui-preset` 和 `--fanoquench-ui-*`。以下记录保留各阶段的名称、旧环境和实测结果。

## 历史记录 · BoardUI 多设计风格验收记录

M1、M1b 见[方案第 7 节](../../BoardUI多设计风格改造方案.md#pilot)，M2 见[基础组件验收](#m2)，M3 见[应用与真实表格](#m3)，M4 见[Semi 全站预设](#m4)。基线为 `33a5796` 的组件源码，先搭建同一份表单，再改共享样式。记录环境为 Windows、Node 24.13、Next 16.4.6、React Aria Components 1.23.0、ego-lite 0.6.5.39。仓库未锁定依赖版本，复测时先记录实际安装版本。

## 运行

从仓库根目录执行，使用隔离的本机端口。表单草稿只保存在页面内。M2 开始使用 `boardui:appearance:v1` 记录外观偏好，兼容读取 M1 的 `boardui:style-pilot:v1` 和早期主题键。方向随试点开关变化，刷新恢复 LTR。

```sh
npm run dev -- --hostname 127.0.0.1 --port 3187
```

打开 [项目设置试点](http://127.0.0.1:3187/style-pilot)。可直接选 BoardUI 或 Ant。输入或弹层打开时按 **Alt + Shift + S**，避免通过点击另一个按钮改变焦点。点击“查看状态样例”可以比较规格、禁用、错误、带前缀输入、共享菜单和抽屉。

```sh
npm run typecheck
node --test tests/appearance/preferences.test.mjs
node tests/appearance/standalone.mjs
node tests/appearance/standalone.mjs --ant
```

[独立样例生成器](standalone.mjs)列出了首批 11 个本地依赖和宿主额外的 DirectionProvider。每次生成一个新临时项目，Windows 在仓库同级创建，避免 Webpack 跨盘路径错误。生成器只链接已安装的 node_modules，不引入应用样式、外观 Provider、设置页和主仓库示例。脚本保留打印出的目录供检查，node_modules 是指向本项目的目录联接。可用 `node node_modules/next/dist/bin/next start <样例目录> -H 127.0.0.1 -p 3191` 启动。

生产验证分两次构建。先在专用测试环境设置 `BOARDUI_STYLE_PILOT=1` 后执行 `npm run build`，再执行 `npm run start -- --hostname 127.0.0.1 --port 3190`。停止测试服务，取消变量并重新构建，验证默认构建访问试点返回 404。**开关在构建时生效**，不要将测试产物用作正式构建。

## 浏览器复测

按项目规则使用 ego-browser。下面的代码在同一个任务空间的 Node.js 回合执行，`p` 为该空间的测试页。按实际工作目录替换绝对路径。先打开新页面，确保默认角色是设计师、未展开状态样例，窗口足够高让菜单向下打开。脚本只使用测试页面，运行后保留页面交互状态供查看。

```js
const { verifyPilot } = await import("file:///D:/boardui/tests/appearance/pilot.mjs");
await p.goto("http://127.0.0.1:3187/style-pilot");
console.log(await p.snapshot());
await verifyPilot(p);
```

## 实测结果

原生基线按 1860 × 928 CSS 像素、设备像素比 1 记录。中号主按钮和重置按钮均高 36px、圆角 10px，主按钮为渐变。原生 Select 含 1px 边框，高 38px。文本输入区域的字号和行高分别为 14px、20px。改造前已观察浅色、深色、清空必填字段、Tab 离开及 RTL 布局。试点显式选择原生预设时，为保证可读性调整了品牌渐变、辅助文字及输入边界，未设置预设的宿主继续使用原始语义色。

| 验证 | 结果 |
|---|---|
| 类型与生产构建 | 类型检查、开启试点与关闭试点的生产构建均通过。默认构建试点返回 404，首页、登录页、组件页和仪表盘返回 200，根节点未带预设 |
| 独立首次构建 | 原生、静态 Ant 各自构建并在浏览器打开。按钮和独立复用的 buttonStyles 分别为 36px / 10px、32px / 6px，显式 h-12 与圆角覆盖保留。Ant 菜单有 8px 圆角，错误提示可见 |
| 首屏恢复 | 在首个 main 插入时记录根属性，水合后再次读取。禁用存储、旧深色与显式蓝色、损坏记录、Ant 深色和近白品牌色样例的预设、实际明暗及品牌主色一致。存储被拒后仍可在内存切换。首帧抽样不等于逐帧录像 |
| 输入与选择 | 受控和非受控输入保持节点、焦点及选区。方向键高亮开发者，选中值仍为设计师。修复仅改变内边距导致的定位偏差后，表单下拉双向切换间距均为 4px。长菜单在 RTL 下保持滚动位置 196px 和末项焦点 |
| 组合交互 | Modal 与内层 Select 同步改变圆角，两次 Escape 依次返回内层触发器和保存按钮。Tabs 指示器与当前标签左右误差在 1px 内。修复了生产水合期间监听虚拟文档根节点的问题 |
| 控件几何 | 两风格 × 3 尺寸 × 2 形状 × 2 方向 × 2 开关状态共 48 组。等待动画结束后验证滑块内缩和方向。纯图标按钮为正方形，普通与带前缀输入高度一致。减少动效模式下滑块和指示器过渡时长均为 0 |
| 颜色与扩展 | 默认、黄色、近白、近黑品牌在明暗模式下抽测语义色。实色与白字、焦点色和标签强调色相对表面的最低对比度约 6.30∶1，提示文字约 7.81∶1。范围不含所有渐变像素、透明叠层和交互态。Minimal 仅覆盖变量，按钮与输入高 40px、输入圆角 2px、开关装饰隐藏，测试后撤销 |
| 共享调用方 | 抽查 DropdownTrigger 复用按钮样式、Drawer 内 ComboBox 展开及切换、TimeField 和三个选择卡片的渲染，关闭后焦点回到抽屉按钮。390px 模拟视口无页面横向溢出，输入字号 16px |

## 后续和回退

- 按[第 9.1 节](../../BoardUI多设计风格改造方案.md#grid)推演，44px 行高、4400px 滚动位置时首行 100。改为 36px 后保持首行需要 3600px。若仍使用原位置，编辑行 104 会脱离渲染范围。M3 再按行 ID 和列键保留草稿，同步更新锚点，实测编辑、失焦和撤销。M1 未修改 DataGrid。
- M1b 继续运行这套测试。共享变量已覆盖八个组件，Select 的内容区测量和 Tabs 的虚拟文档是实际发现的两处布局风险。后续重点补足 Safari、Firefox、实体移动设备、中文输入法组合输入和完整无障碍回归。未在外部安装器中验证。
- 本次没有按组件记录人工工时，不据此换算人日或缩短方案中的 10～17 人日估算。后续按组件记录迁移、共享冲突与回归时间。
- 回退试点入口时，移除构建开关并重新构建。固定风格宿主可移除 Ant 样式入口及根属性，保留核心样式。组件源码与核心 CSS 需一起交付，不能只回退其中一侧。

## M1b 成员管理

按[第 7.8 节](../../BoardUI多设计风格改造方案.md#78-m1b-后台组合验收)增加[成员管理试点](http://127.0.0.1:3187/style-pilot/members)。基于 `feat/multi-design-styles` 的 `33a5796` 和本地 M1 改动。沿用上面的运行命令、预设存储键与快捷键。两个页面由 [style-pilot/layout.tsx](../../app/style-pilot/layout.tsx) 统一控制访问与首屏设置。测试数据共 31 条，每页 6 条，刷新后还原。风格切换和行距切换互相独立。

用 ego-lite 打开新页面，在桌面窗口运行[成员回归](members.mjs)。布局脚本使用模拟视口，在浅色和深色各跑一次。若验证生产试点，把端口改为 3190。

```js
const { verifyMembers, verifyMemberLayout } = await import("file:///D:/boardui/tests/appearance/members.mjs");
const members = "http://127.0.0.1:3187/style-pilot/members";
await p.goto(members);
console.log(await p.snapshot());
await verifyMembers(p);
await p.goto(members);
console.log(await p.snapshot());
await verifyMemberLayout(p);
```

### 实测与修正

- **筛选与分页**　从第 2 页切换风格后仍在原页。选管理员得到 11 条，再选已启用得到 9 条，搜索 member01 得到 1 条。无匹配时隐藏分页，清除筛选后恢复 31 条并聚焦标题。修复了分页消失再出现时宽度监听未恢复的问题。宽度依据分页容器计算，小于 260px 时只显示当前页和前后箭头。
- **编辑与焦点**　清空姓名、输入大小写不同的重复邮箱，两个错误均关联到输入框，保存禁用。切换风格后保留草稿和焦点。弹窗内展开角色选择并移动高亮，连续按 Escape 依次回到选择按钮、原行编辑按钮。取消后重新打开显示原值，改名保存后焦点返回同一行。筛选已启用后停用末页唯一成员，25 条 5 页变成 24 条 4 页，回到最后一个有效页。原按钮消失时将焦点放回标题。
- **共享规格**　角色菜单独立复用 `buttonStyles`。触发器高度与上下内边距同步变化曾导致内容区尺寸不变，浮层未重新定位。固定内边距后双向实测间距 4px。BoardUI 和 Ant 的触发器分别高 36px、32px，普通行分别高 57px、49px。两种风格都支持紧凑行距。Table 样式由 `styles/core.css` 引入，独立复制时要带上 `styles/components/table.css`。
- **明暗与方向**　修正试点搜索框提示文字过暗和深色分隔线与卡片同色的问题。两种风格下搜索提示与背景的对比度最低为浅色 6.55∶1、深色 10.21∶1。模拟宽度 320、390、480、768、1024px，页面与分页无横向溢出。窄屏表格内部可横向滚动，390px 下 LTR 和 RTL 起始边缘渐隐方向正确。截图使用 1280 × 880、设备像素比 1、预设默认品牌色。
- **回归范围**　类型检查、5 项偏好单测、两种生产构建、M1 表单回归及 48 组开关规格通过。默认生产构建实测两个试点入口均返回 404，首页、登录页、组件页和仪表盘返回 200，根节点无预设属性。开启试点后成员页加载的 3 份 CSS 解码合计 267276 字节，包含站点共用样式，未测独立增量。未重跑独立安装构建，未测试实体移动设备、其他浏览器或读屏软件。没有接入后端，也未改动 DataGrid。未记录人工工时，保留方案中的累计预算。

## 简体中文字体回归

[官网中文按钮](https://www.boardui.com/zh-hans/components/button)的“开始使用”实际采用 Noto Sans SC Medium，14px、500、行高 20px。此前本机 Windows 的 400 和 500 都回退到了 Microsoft YaHei UI 常规体，600 回退到粗体。保留原有字号、行高和字重值，按语言选择字体。

- **加载方式**　应用在 `app/layout.tsx` 引入 `@fontsource-variable/noto-sans-sc`，由构建产物同源提供 WOFF2 分片。简体中文优先使用 Noto Sans SC，英文优先使用 Inter。独立宿主如需相同效果，需自行加载字体，在根节点设置 `--font-noto-sans-sc: "Noto Sans SC Variable"`，并为文档和 DirectionProvider 指定一致的语言。只复制 core.css 不含字体文件。
- **语言边界**　简体中文入口支持 zh、zh-CN、zh-SG 与 zh-Hans。试点首屏脚本提前设置文档语言，确保挂在 body 下的弹层也跟随中文排版。离开试点时沿用原有恢复逻辑。独立调整设计风格时，可在根节点覆盖 `--bui-font-zh-hans`、`--bui-font-default`。
- **实测**　运行上面的 `verifyPilot`。脚本用同一行汉字检查 400、500、600、700 的实际字体实例，再检查标题、按钮、确认弹窗和内层下拉项。ego-lite 上四档均可区分。项目设置标题与官网同规格标题均为 20px、500、行高 26px，按钮均为 14px、500、行高 20px。成员表头、姓名和编辑按钮使用 Medium。英文登录页标题及按钮仍用 Inter。
- **加载开销**　在 1220 × 840 的生产试点页面，项目设置和成员管理分别使用 9 和 12 个中文字体分片，资源解码后分别为 514648 和 698816 字节。英文登录页未请求中文字体分片。分片数量随文案变化，数据不代表每次导航的网络流量。字体加载期间可能短暂显示系统字体。本次只在 Windows 的 ego-lite 验证。

<a id="m2"></a>
## M2 基础组件验收

在 [基础组件页](http://127.0.0.1:3187/style-pilot/base) 按 A～G 分组比较两套风格。参考[预设接入说明](../../styles/presets/README.md)和[改造方案第 8 节](../../BoardUI多设计风格改造方案.md)。本阶段以前一阶段提交 `7e54cd9` 为起点。

### 复测步骤

先执行前面的类型检查和偏好测试。以下命令包含两个独立构建，生成器保留临时项目。分别在隔离端口启动后，可调用 [checkGallery](gallery.mjs) 检查独立页面，使用与页面对应的 preset、comfortable、LTR 以及实际明暗。

```sh
node tests/appearance/audit.mjs
node tests/appearance/audit.mjs --json
node tests/appearance/standalone.mjs --base
node tests/appearance/standalone.mjs --base --ant
```

动态验收使用开启试点的构建与独立测试端口，避免重置个人偏好。使用 ego-browser 时，先创建任务空间，取其页面为 p。目录按本机路径调整。使用桌面视口，保持系统正常动画和 100% 缩放。先运行矩阵以恢复默认偏好，再分别打开新文档运行交互用例。

```js
const { verifyGallery, verifyFieldStates, verifyControlFeedback } = await import("file:///D:/boardui/tests/appearance/gallery.mjs");
const { verifyPortals, verifyInputs, verifyPanels } = await import("file:///D:/boardui/tests/appearance/interactions.mjs");
for (const run of [verifyGallery, verifyFieldStates, verifyControlFeedback, verifyPanels, verifyPortals, verifyInputs]) {
  await p.goto("http://127.0.0.1:3190/style-pilot/base");
  console.log((await p.snapshot()).slice(0, 120));
  await run(p);
}
```

### 已验证范围

- **静态检查**　7 项偏好测试通过。目录清单覆盖 45 个目录，包含传递依赖共 80 个源码文件，识别 126 个静态部件名和 69 个以 `--bui-` 开头的变量名，其中 Ant 样式声明 49 个。计数包括局部变量和就绪标志。脚本会检查遗漏样例、未匹配部件、循环引用、部分无单位值及缺少定义和回退的变量。
- **核心矩阵**　BoardUI 与 Ant、浅色与深色、舒适与紧凑、LTR 与 RTL 共 16 组。每组检查 45 张样例卡的组件挂载、横向溢出、输入草稿、验证码方向、三个指示器和代表控件尺寸。按钮三档字号为 13、14、16px。720 次样例检查不代表逐个执行所有属性和交互组合。
- **门户**　右键菜单、组合框、命令面板、抽屉、Popover、日期范围和颜色选择器在显示后切换风格，按 Esc 关闭并检查焦点返回。另测命令面板立即关闭和 Tooltip 键盘显示与关闭。长页切换时修正滚动锚定触发自动关闭的问题。日期范围按钮与弹层间距恢复为 4px。React Aria 在等待虚拟键盘时可能先挂载不可见节点，因此等待检查同时考虑初始裁剪状态。
- **输入与反馈**　实测数字步进、搜索清除、四位验证码、提及候选选中、切换后撤销与重做，模拟拖放错误扩展名和合法文件，确认上传中切换后依次完成和复位。另测 Toast 双条堆叠、树节点收起、折叠面板展开与标签删除。没有上传真实文件。
- **偏好和兼容**　两个标签页分别打开成员页与基础组件页，切换 Ant、跟随系统、模拟深色和减少动效，刷新确认生效，重置后另一页同步。受控优先级由单元测试验证。M1 表单与 M1b 成员交互和浅色响应式布局回归通过。无外观 Provider 的独立 BoardUI 和 Ant 样例均完成构建及浅深色检查，后续调整按钮组、浮层和样例后复测了主项目矩阵。
- **生产开关**　开启和关闭试点的生产构建均通过。关闭后项目设置、基础组件与成员管理三个试点入口均返回 404，首页、登录页、组件页、仪表盘均返回 200，根节点未携带试点预设。
- **边界**　本轮浏览器为 Windows ego-lite。未覆盖全部变体的逐像素对照、真实中文输入法、读屏软件、实体触屏设备、Safari、Firefox、独立受控宿主的完整 SSR 流程或外部安装器。真实应用设置、业务模板和 DataGrid 属于 M3。预算仍按原方案累计计算。

<a id="m3"></a>
## M3 应用与真实表格

从 `23dd4d1` 开始。见[预设与接入](../../styles/presets/README.md)和[原方案第 9 节](../../BoardUI多设计风格改造方案.md#apps)。M3 将外观管理移至应用根布局，原有验收记录中“普通页面无预设”的判断只适用于 M1 和 M2。默认生产构建的普通页面也应有预设。

### 使用与复测

- 现在从 [Dashboard](http://127.0.0.1:3194/dashboard) 顶栏的 Preferences 打开偏好抽屉，手机同样可直接进入。旧版 Settings → Appearance 仍可在独立的 Settings Modal 示例查看。
- [表格与应用卡片](http://127.0.0.1:3187/style-pilot/grid) 上方是 10,000 行、396px 视口的可编辑表格，中间为真实客户表格和加载开关，下方为病人资料、提醒和通知样例。Alt + Shift + D 切换全局密度，Alt + Shift + S 切换预设。快捷键限试点，输入法合成中忽略。
- 在项目根目录执行 `npm run typecheck`、`node --test tests/appearance/preferences.test.mjs tests/appearance/grid.test.mjs` 和 `node tests/appearance/audit.mjs`。下一步使用开启试点的生产构建，关闭试点后重新构建以检查访问边界。
- 以下脚本会通过 UI 重置外观，使用隔离端口和测试样例。应用回归在桌面视口执行。使用 ego-browser 时，在已有测试空间中使用同一页 p。

```js
const { verifyGrid, verifyTable } = await import("file:///D:/boardui/tests/appearance/grid.mjs");
const { verifyApplication, verifyThemeInterruptions } = await import("file:///D:/boardui/tests/appearance/application.mjs");
const origin = "http://127.0.0.1:3190";
await verifyApplication(p, origin);
// 桌面端启用正常动效，在每段圆形动画播放时点击下一项，最后检查 System 和动画清理。
await verifyThemeInterruptions(p, origin);
for (const run of [verifyGrid, verifyTable]) {
  await p.goto(origin + "/style-pilot/grid");
  await run(p);
}
```

### 数据与交互

| 场景 | Windows ego-lite 实测 |
| --- | --- |
| 虚拟窗口 | 首行索引 100，编辑索引 104。44px → 36px → 44px 的滚动位置为 4400 → 3600 → 4400px。跨风格保留原输入节点、文本、焦点和选区，数据变更为 0，撤销按钮禁用。滚出预渲染范围再返回也保留编辑行 |
| 提交与历史 | 修复 Enter 移动焦点时同步触发 blur 导致的重复提交。保存一次后只新增一次变更，撤销一次恢复原文且历史清空。空文本校验错误在切换后保留，Escape 取消不写数据。点击密度菜单产生真实失焦并仅提交一次 |
| 键盘与输入法 | PageDown、PageUp、Ctrl+End、Ctrl+Home 和局部覆盖恢复通过。通过 Chromium 模拟中文组合输入，另一标签页切换密度后仍为同一节点，未提前结束组合，提交候选词后按 Enter 才写入一次 |
| 客户表格 | 舒适、紧凑行高分别为 BoardUI 59px、45px，Ant 45px、41px。各自的加载骨架与真实行一致，切换局部密度不影响另一张表 |
| 应用与路由 | 从 Dashboard 选择 Ant、深色、紧凑、大字号和减少动效。刷新后设置保持，关闭后焦点恢复。1280px 下 Dashboard、组件目录、登录、注册与聊天均恢复偏好。组件目录从固定宽度改为等分列，消除 19px 内容区溢出。演示聊天切换预设保留未发送草稿 |
| 其他模板 | 医疗和通知三张卡片在表格试点挂载并检查宽度。图表系列、状态颜色、产品插画与标志保留原有语义。聊天发送按钮继承主题，输入区和加载描边保留同一胶囊轮廓 |
| 排序与选区 | 排序回到顶部时曾错误地使用旧列表第一行的 ID，下一次更改密度会滚至索引 5625。现按新列表更新锚点。按 Account 升序后选择两行，反复切换密度和预设，保持排序、两行选区及 0px 滚动位置，没有额外变更 |

### 构建与交付

- M1 表单、M1b 成员管理、M2 基础组件 16 组核心矩阵和 M3 数据表格均已复测。M3 默认生产构建下，四个试点路由均为 404，五个普通页面均为 200。应用加载统一根属性，恢复默认后取 BoardUI。
- 390 × 844 模拟视口从移动导航进入 Settings → Appearance，弹窗、正文和四组控件无横向溢出。Dashboard 滚动 0 → 48 → 0px，渐隐层透明度为 0 → 1 → 0，标题位置不变。控制台仅对一次 Dashboard 加载及切换抽样，未捕获错误或水合失败。
- 用 `node tests/appearance/standalone.mjs --tables` 和 `node tests/appearance/standalone.mjs --tables --ant` 生成独立样例。两者通过 Webpack 构建，未挂载外观 Provider，实测编辑、切换两种表格的局部密度。表格独立复制时带上 `styles/components/application.css`、`table-density.ts` 和清单生成器解析出的依赖。
- 对比同一工作区的默认生产构建，`.next/static/chunks` 下四个 CSS 文件的原始字节总数从 413419 提高到 416087，增加 2668 字节。此数包含字体声明，按整个输出目录相加，不代表单页网络增量。Ant 入口现在由应用根布局加载，普通页面也会使用。
- 本轮工作未接入外部账号、后端或聊天模型。组合输入使用 Chromium 协议模拟，未验证实体输入法、其他浏览器、读屏软件或外部安装器。表格节点保留以 DOM 引用核对，未采集 React Profiler、逐帧布局及全量像素差异数据。医疗卡片仅用项目演示数据检查渲染。未统计真实人工工时。
- 复测时如果旧开发进程仍返回早期主题脚本，重启对应开发服务，检查 Dashboard 中存在 Design style。排序修复后重跑了默认构建和本地表格脚本。独立样例及开启试点的生产构建在最后一次锚点修复之前完成。

<a id="m4"></a>

## M4 Semi 全站预设

2026-12-28，基于 `feat/multi-design-styles` 的 `b645cdd` 在 Windows 上实测。沿用本页开头的工具环境，ego-lite 0.6.5.39，缩放 100%。[改造方案](../../BoardUI多设计风格改造方案.md#semi) · [样式和参考版本](../../styles/presets/README.md#semi)

### 复测顺序

1. 运行 `node --test tests/appearance/*.test.mjs`、`node tests/appearance/audit.mjs`、`npm run typecheck`。审计分别检查 core、core + Ant、core + Semi，防止其他预设掩盖缺失变量。
2. 用本页开头的方式开启试点构建并启动隔离端口。本轮使用 3194。分别在新文档运行本页的 `verifyGallery`、`verifyApplication`、`verifyGrid`、`verifyTable`、`verifyPilot`、`verifyMembers`、`verifyMemberLayout`、`verifyPortals` 和 `verifyInputs`。先恢复默认外观，RTL、字号和方向切换后等待布局稳定。试点 Alt + Shift + S 现在按三套预设循环。
3. 运行 `node tests/appearance/standalone.mjs --base --semi`。用 Next 启动输出的独立目录，打开首页后调用 `checkGallery(p, { preset: "semi", density: "comfortable", rtl: false, dark: false })`。此样例只包含 core 和 Semi，不挂载外观 Provider。
4. 停止试点服务后取消试点环境变量，用默认生产构建复查普通路由与试点隔离。

### 结果和边界

| 项目 | 实测结果 |
|---|---|
| 自动检查 | 11 项单元测试通过。静态检查覆盖 45 个基础目录、80 个源码文件、126 个部件、73 个变量。两个可选入口各有 49 个不同的 `--bui-*` 声明名，含就绪标记 |
| 基础组件 | 1440 × 1050 下，BoardUI、Ant、Semi × 浅深 × 舒适紧凑 × LTR/RTL 共 24 组通过。每组检查 45 个目录渲染和溢出，抽查尺寸、圆角、渐变、表格行高、指示器和已输入文本。独立 Semi 另在 1440 × 1000 验证 45 个目录及相同的尺寸断言 |
| 正式页面 | 三套风格分别从 Dashboard 设置选择，切到深色、紧凑、大字号及减少动效。重新打开 Dashboard、组件目录、登录、注册和聊天页，共 15 次检查，偏好和页面宽度断言通过。关闭设置焦点回到入口，重置后为 BoardUI |
| 窄屏和输入 | 390 × 844 从移动导航进入设置，Ant 切回 Semi，风格组、设置内容和根元素无横向溢出。另开标签页切换 Ant 和 Semi，原表单草稿保留。深色输入框检查默认、悬停、聚焦和非法状态 |
| 可读性 | 试点用默认、极浅、极深、高亮色抽查主按钮白字、焦点、提示及标签页。成员页搜索提示按实际祖先背景逐层合成，390px 视口下 Semi 浅色约 6.98:1，深色约 7.10:1。两个方向均无横向页面溢出，表格横向遮罩方向正确 |
| 复杂交互 | 成员页筛选、编辑、分页、嵌套菜单，三套风格各 24 个开关位置，以及七类浮层、提及输入历史、模拟上传、通知和树控件通过。浮层按用例逐次切换，未穷举每种起始风格 |
| 表格 | 1 万行 DataGrid 编辑期间跨三套风格和两档密度保持草稿、焦点、选区和滚动锚点，切换未提交。另验证确认、撤销、失焦、排序和局部覆盖。Semi 客户表格舒适 49px、紧凑 45px，骨架一致。初始断言按 24px 选择框推算了 37px，实测操作列为 32px，加上下各 6px 和分隔线后为 45px，已修正测试 |
| 生产构建 | 试点开启、默认构建和独立样例均通过。默认构建五个正式页面返回 200，四个试点入口返回 404。正式 Dashboard 读取已有深色 Semi 偏好，重置后回到 BoardUI。本地 3187 的设置也可见 Semi |
| 样式体积 | 按 M3 同样口径统计 `.next/static/chunks` 下的 CSS 文件，原始总量从 416087 字节增加到 424477 字节，增加 8390 字节。包含字体，不代表单页网络开销 |

本轮未进行 Safari、Firefox、读屏软件、实体输入法、全量截图逐像素对比和真实后端验证。独立构建验证基础库，表格交互使用全站试点。Node 运行直接导入 TS 的脚本时提示项目未声明模块类型，脚本均可执行。

<a id="style-review"></a>

## 三套风格的预览与应用一致性

2026-12-28，基于 `c7c8bfc`，Windows、Node 24.13、ego-lite 0.6.5.39，100% 缩放。规格见[预设说明](../../styles/presets/README.md)。本轮只调整 BoardUI、Ant、Semi。

- `verifyApplication(p, origin)` 使用单选角色和名称定位风格。三套预览分别保留各自圆角。字号选择框按真实 Select 规格检查，其中 BoardUI 为 38px。三套风格分别设置深色、紧凑、大字号及减少动效，五个正式页面共 15 次偏好检查通过。Dashboard 统计图标保留四种色调，卡片和侧栏搜索随预设变化。
- `verifyStylePicker(p, origin)` 从 Dashboard 的移动导航打开设置，在 390 × 844 和 320 × 844 下用方向键和空格切换。三项单行排列，选中唯一，焦点和根属性一致，页面与选项均无水平溢出。脚本会重置外观，请在独立测试端口执行。
- 在新打开的 `/style-pilot` 运行 `verifyMenuDensity(p)`。默认和紧凑密度分别测得 6px、4px 纵向内边距。保持「设计师」选中，焦点移到「开发者」，切换三套风格后键盘焦点轮廓、不同底色和选中值都保留。
- `verifyTable(p)` 追加检查每行三个操作按钮与加载骨架的宽高、圆角。三套风格下操作区最小高度均为 32px，按钮分别为 32px、28px、24px，行高和 M4 一致。成员筛选与编辑、万行虚拟表格草稿、选区、锚点和撤销回归通过。
- 11 项单测、静态审计、类型检查、试点和默认生产构建通过。默认构建五个正式页面返回 200，四个试点页面返回 404。24 组基础矩阵和试点表单在首次构建通过。随后调整了统计图标、缩略图和操作菜单选中底色，重建后复测了应用、菜单、成员及表格。三个独立样例使用 `standalone.mjs --base`，分别不加参数、加 `--ant` 或 `--semi`。均通过构建及 1440 × 1050 浅色、舒适、LTR 下的 45 个目录检查。
- 手机宽度通过浏览器模拟，未验证实体设备、其他浏览器、读屏软件和逐像素差异。预览仅展示代表性控件，不挂载独立外观 Provider。

<a id="m42"></a>

## M4.2 第一批精细化验收

2026-12-29，以 `0ed60e3` 为基线，在 Windows 和 ego-lite 0.6.6.28 上验证。参见[实施范围](../../BoardUI多设计风格改造方案.md#m42)和[当前规格](../../styles/presets/README.md#m42)。前面各节记录对应阶段的实测值。

- **试点开发服务**　1440 × 1050 下，`verifyGallery` 通过 3 套预设 × 2 种明暗 × 2 种密度 × 2 种方向共 24 组检查，每组覆盖 45 个基础组件目录。增加按钮、选择器、表格与页码字重，表格行高、开关、页码、翻页按钮和线形标签页尺寸断言。
- **表单和浮层**　`verifyFieldStates` 在浅色和深色下检查 BoardUI 输入框悬停与聚焦、Semi 输入框填充、选择器及两种日期入口的悬停、展开和关闭，以及三套风格的错误色和弹窗标题。菜单密度、选中与焦点、开关两端定位、字体、嵌套浮层和输入交互回归通过。
- **应用与表格**　成员页、客户表格和虚拟表格试点通过，覆盖局部密度、骨架、编辑、撤销与滚动锚点。DataGrid 开发页出现 React Aria 的 `<Focusable> child must be focusable` 警告，键盘用例通过。警告成因尚未确认，本批未调整虚拟表格逻辑。
- **正式构建**　`verifyApplication` 通过三套风格各五个页面的偏好和溢出检查。`verifyThemeInterruptions` 快速切换与 `verifyStylePicker` 的 320px、390px 模拟窄屏检查通过。
- **独立接入**　分别用 `standalone.mjs --base --ant`、`standalone.mjs --base --semi` 构建。两者均在 1440 × 1050、浅色、舒适、LTR 下通过 `checkGallery` 的 45 个目录检查。本次未重建独立 BoardUI 样例。
- **工程检查**　11 项单测、类型检查、默认生产构建和静态审计通过。审计覆盖 80 个源码文件、128 个静态部件名和 75 个变量名。未做其他浏览器、实体移动设备、读屏软件或官网截图逐像素比较。

<a id="m42b"></a>

## M4.2 第二批精细化验收

2026-12-29，基线 `f0985b0`，Windows、ego-lite 0.6.6.28。参见[实施范围](../../BoardUI多设计风格改造方案.md#m42b)和[控件规格](../../styles/presets/README.md#m42b)。试点开发服务与生产构建使用不同本机端口，重置操作仅在测试来源执行。

- **B1**　`verifyPanels` 在 1440 × 1050 的 LTR、RTL 和 320 × 640 的 LTR 下分别打开四向抽屉与居中弹窗。每个浮层保持打开并循环三套风格，45 组位置、外观、焦点和溢出检查通过。Escape 关闭后归还触发器焦点。以实际遮罩为参照，排除 React Aria 锁定滚动时保留的滚动条宽度。
- **B2**　`verifyGallery` 通过 24 组矩阵，每组 45 个目录。新增滑块内外尺寸、进度条、树行、手风琴、实底分段、验证码和标签断言。切换风格曾导致分段指示器偏移 2px，改用边框盒监听后横纵位置均通过。单值及范围两端键盘调节、验证码输入、树节点折叠、标签移除及门户交互通过。
- **B3**　`verifyPilot` 在浅深模式下检查默认、黄、近白、近黑、绿和品红色。Ant、Semi 主按钮默认、悬停、按压对应颜色变量与白字最低对比度为 4.64∶1，强调色与选中底色最低为 4.88∶1。`verifyControlFeedback` 另测真实悬停、减少动效和滑块键盘操作，`verifyFieldStates` 表单及弹窗标题通过。
- **B4**　生产构建 `verifyApplication` 通过 15 组页面偏好与溢出检查。对比每次切换后所有缩略图内三类元素的高度、圆角、背景、描边与阴影，浅深模式分别一致。仪表盘四种图标底色、搜索展开高度与焦点、320px 和 390px 的风格选择、快速中断主题切换均通过。
- **工程与独立接入**　类型检查、11 项单测、生产构建与静态审计通过，审计覆盖 80 个文件、129 个静态部件名、89 个变量名。使用 `standalone.mjs --base` 分别不加参数、加 `--ant` 或 `--semi`，三份独立样例均通过构建及浅色、舒适、LTR 下的 45 个目录检查。
- **窄屏补测**　在 390 × 844 下通过 CDP 模拟上、右、下、左分别为 32、6、20、5px 的安全区。三套侧向抽屉均高 792px，BoardUI 两侧至少留 8px，Ant、Semi 贴齐安全区。验证码输入字号均为 16px。
- **表格回归**　`verifyTable` 和 `verifyGrid` 通过，覆盖骨架、局部密度、编辑草稿、校验、撤销、键盘导航和滚动锚点。DataGrid 开发页仍可观察到第一批记录的 React Aria 焦点警告，未调整虚拟表格实现。
- **边界**　窄屏为浏览器模拟，未做实体设备、其他浏览器、读屏软件或官网逐像素差异验证。对比度抽样仅覆盖列出的颜色和角色。

<a id="m43"></a>

## M4.3 响应式和视觉修复验收

基线 `a3c9559`，2026-12-29。见[改造范围](../../BoardUI多设计风格改造方案.md#m43)、[尺寸和色彩约定](../../styles/presets/README.md#m43)。Windows、ego-lite 0.6.6.28、Node 24.13.0、Next.js 16.4.6。试点验收用独立本机开发端口，正式页面回归使用默认生产构建。

### 复测步骤

在已打开的 ego-browser 任务页运行。以下示例使用 3234，按实际本地端口调整。每个函数前重新加载试点路由，以还原样例内的选择和编辑状态。

```js
const base = "http://127.0.0.1:3234";
const tests = "file:///D:/boardui/tests/appearance/";
const { verifyResponsivePickers, verifyPanels, verifyPortals, verifyInputs } = await import(tests + "interactions.mjs");
const { verifyGallery, verifyControlFeedback, verifyFieldStates } = await import(tests + "gallery.mjs");
const { verifyPilot, verifyMenuDensity } = await import(tests + "pilot.mjs");
await p.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
for (const run of [verifyResponsivePickers, verifyGallery, verifyControlFeedback, verifyFieldStates, verifyPanels, verifyPortals, verifyInputs]) {
  await p.goto(base + "/style-pilot/base");
  await p.snapshot({ scope: "full_page" });
  await run(p);
}
for (const run of [verifyPilot, verifyMenuDensity]) {
  await p.goto(base + "/style-pilot");
  await p.snapshot({ scope: "full_page" });
  await run(p);
}
```

### 覆盖与结果

- **V-01**　新增 `verifyResponsivePickers`。320×844 下，3 套风格 × 默认和大字号 × LTR 与 RTL × 单日和范围，共 24 次打开。网格、前后翻月、输入、取消和确认均在面板内，Esc 后焦点归还。320×640 选择 3 月 30 日，翻月选 4 月 3 日，确认后再点 Today 和取消，仍为原区间。恢复 1440×1050 后显示双月。
- **V-01 补测**　大字号使用 CDP 触摸模拟分别在 320 和 390 宽度打开三套范围日历，面板宽度为 281 和 342，翻月键可用。另查 Semi 的 768 宽度，以及 BoardUI 的 320×480 短屏。展开快捷日期后可以纵向滚动到确认操作，横向溢出为 0，滚回顶部渐隐透明度恢复为 0。880 宽度恢复桌面布局。
- **V-02、V-03**　3 套风格 × 320、360、390 × 两档字号 × 两种方向的 36 组样本通过。检查日期入口与多选框相对父容器的左右边界及页面滚动宽度。320 下另测新增周舟，再按 Backspace，保留林知夏。
- **V-04**　暗色默认品牌下，实际已选轨道和开关背景从 RGB(4,84,198) 调整至 RGB(72,132,229)，相邻轨道和卡片为 RGB(38,38,38)，对比度从 2.23∶1 提升至 4.11∶1。明暗模式抽测默认、黄、近白、近黑、绿和品红，Ant、Semi 轨道色与两种背景的最小值约 3.83∶1，主按钮与白字最低 4.64∶1。
- **V-05、V-06**　24 组桌面组合均覆盖 45 个目录。另测两档密度 Select 选中行圆角与焦点。四向抽屉和居中弹窗 45 组检查通过，含左右方向、窄屏、默认侧抽屉宽度、显式小号弹窗和水平内距。
- **交互与边界**　门户、键盘输入、表格和 DataGrid 回归通过。开发模式 DataGrid 仍出现已有的 React Aria Focusable 警告。未做实体设备、其他浏览器引擎或读屏软件验证，未重新构建三套独立样例。
- **工程验证**　11 项单测和 TypeScript 检查通过。静态审计覆盖 45 个目录、80 个文件、130 个部件名、91 个变量。默认配置的 Next.js webpack 生产构建通过。
- **正式页面**　本地生产服务的 `verifyApplication` 通过三套预设各五个路由的偏好和宽度检查。仪表盘、组件目录、登录、注册和聊天页面的页面及主内容水平溢出均为 0。`verifyThemeInterruptions` 主题连点和 `verifyStylePicker` 320、390 宽度风格选择均通过。

<a id="m52"></a>

## M5.2 成员管理

前端示例入口 [Team members](http://127.0.0.1:3187/settings/people)。以 Node 24.13、Next.js 16.4.6 和 ego-lite 在本地开发服务验证。页面使用内存样例，每项复测可通过刷新重新开始，无需登录或发信。

1. 执行 `node --test tests/appearance/*.test.mjs`、`npm run typecheck` 和 `npm run build`。本次 16 项测试、类型检查和默认 Turbopack 构建均通过。新增 [5 项业务规则测试](team-members.test.mjs)，含重复地址、邀请不占位、所有者保护、恢复时席位不足及末页收缩。
2. 按本文开头启动本地服务。在隔离的 ego-browser 任务页执行下方代码。脚本依次切换该测试源的外观键，结束后恢复原值。结果为 48 组布局和 6 次窄屏邀请弹窗检查通过。

```js
const { verifyTeamLayouts } = await import("file:///D:/boardui/tests/appearance/team-members.mjs");
await p.goto("http://127.0.0.1:3187/settings/people", { timeout: 60000 });
console.log(await verifyTeamLayouts(p));
```

| 项目 | 覆盖范围和结果 |
|---|---|
| 布局 | BoardUI、Ant、Semi 分别测浅色常规密度默认字号、深色紧凑密度大字号。宽度 320、390、480、768、900、1024、1180、1366。页头、内容区、指标卡、列表和分段控件无横向溢出。每种组合在 320 下打开邀请弹窗，检查焦点及边界并按 Escape 关闭 |
| 成员 | 在 Ant 筛选 Admin，将 John 的角色改成 Viewer，结果从 4 变为 3，提示移出当前筛选且焦点回到 People 区域。无筛选时改角色保留焦点。已停用状态可恢复，取消移除返回操作按钮，确认移除后记录消失 |
| 邀请 | 已邀请邮箱触发错误并禁止提交。一次加入两个示例地址，待邀请从 3 变 5。重发后仍为 5，撤回一项后为 4，焦点回到 People 区域 |
| 导航与搜索 | 侧栏 Team members 与团队菜单 People 指向成员页且有当前项标记。BoardUI 下搜索无匹配记录并清除筛选，第 3 页显示 4 行 |

交互为分场景抽查。未覆盖真实邮件、后端鉴权、跨工作区数据、读屏软件或实体移动设备。生产构建已验证，浏览器交互在开发服务上执行。

<a id="m53"></a>

## M5.3 支持工单

使用 Node 24.13、Next.js 16.4.6 和 ego-lite 运行本地开发服务。打开 [Support](http://127.0.0.1:3187/settings/support)，默认展示 8 条样例，每页 7 条。业务数据只保留到刷新前。独立生产构建包含 `/settings/support` 静态页面。

```sh
node --test tests/appearance/*.test.mjs
npm run typecheck
npm run build
```

本次 21 项测试通过，包括 [5 项新增单测](support.test.mjs)，覆盖必填、编号、组合搜索、分页、回复、解决、重开、评分与统计。TypeScript 检查和默认 Turbopack 构建通过。运行本地服务后，在独立的 ego-browser 测试页执行以下代码。脚本临时切换测试源的外观偏好，退出时还原原值。

```js
const { verifySupportLayouts } = await import("file:///D:/boardui/tests/appearance/support.mjs");
await p.goto("http://127.0.0.1:3187/settings/support", { timeout: 60000 });
console.log(await verifySupportLayouts(p));
```

| 检查 | 结果 |
|---|---|
| 布局 | BoardUI、Ant、Semi 分别覆盖浅色常规密度默认字号和深色紧凑密度大字号。320、390、480、768、900、1024、1180、1366 像素共 48 组，内容区、表格、筛选栏和卡片横向边界检查通过。桌面断言 Support 导航选中 |
| 弹窗与键盘 | 每组外观在 320 像素打开新建弹窗和详情抽屉，共 12 次。检查内容边界和初始焦点。发送后焦点在回复框，解决后在重开按钮，重开后返回回复框。Escape 关闭并归还焦点 |
| 创建与查询 | 实测仪表盘 Create ticket 直达新建弹窗，紧急请求、120 字符连续标题、长对话滚动、状态与 ID 过滤、末页及空态。筛选后原行消失，关闭抽屉回到列表 |
| 回复与失败 | SUP-2318 和 SUP-2311 的两份草稿来回切换互不覆盖。仅在本地测试页模拟离线，确认保留草稿，重连重试只新增一条消息。解决后评价改变满意度，重开后恢复可回复状态 |
| 联系支持 | 抽查模拟咨询回复、关闭后回到 Start chat、诊断开关与新建表单联动、通知开关。不外发消息，不收集真实诊断信息 |

浏览器交互验证使用开发服务。未连接真实工单、咨询、通知或监控系统，未做实体设备、其他浏览器引擎或读屏软件验收。

<a id="m54"></a>

## M5.4 后台首页和收益图表

入口为 `/dashboard`。在仓库根目录执行 `node --test tests/appearance/*.test.mjs`、`node tests/appearance/audit.mjs`、`npm run typecheck` 和 `npm run build`。[数据测试](dashboard.test.mjs)覆盖各周期的金额与客户数核对、UTC 周边界、筛选价格边界、购买状态修改、空结果及零基期。

在独立本地开发服务中，用 ego-browser 打开新的首页标签页。将下列代码中的路径改为当前仓库路径，传入已打开首页的 Page 对象 `p`。脚本会临时切换外观、刷新页面，并在结束时恢复原来的外观偏好和视口。运行前请结束当前页面内尚未完成的演示操作。

```js
const { verifyHomeDashboard } = await import("file:///D:/boardui/tests/appearance/dashboard.mjs");
console.log((await verifyHomeDashboard(p)).length);
```

| 检查 | 本地结果 |
| --- | --- |
| 自动化 | 27 项测试通过，其中 6 项为首页新增。样式审计、类型检查及生产构建通过 |
| 布局 | [浏览器脚本](dashboard.mjs)在 ego-lite 上运行。BoardUI、Ant、Semi 各测浅色常规密度默认字号和深色紧凑密度大字号，使用减少动效设置。1366、1180、1024、900、768、480、390、320 共 48 组通过。检查内容区、卡片、表格和筛选区横向溢出，以及每根柱子是否在绘图区内 |
| 320 像素交互 | 六种外观组合下依次切周、年、月，确认三处周期控件同步，柱数为 7、5、12，客户数为 28、718、270。确认筛选弹窗可关闭。打开手机导航进入 Settings → Appearance，按两次 Esc 分别回到 Settings 链接和导航按钮，再跳到客户表并检查焦点 |
| 图表抽查 | 正常动效下，周视图悬停周三显示 $7,470 并描边，移出恢复汇总。月视图 End、左箭头、Home 分别定位 12 月、11 月和 1 月，Esc 返回 $182,617。连续切换周期后回到月视图显示 12 根柱 |
| 客户表抽查 | 从第 2 页搜索 John Clarkson 得到一条记录。将购买状态改为 Completed，收入从零变为 $3,412，收益变为 $2,900，详情可查看。双向价格排序首行分别为 $3,976、$34。搜索无匹配内容后点击 Clear filters 恢复 270 条 |
| 团队抽查 | 翻至最近入职的第 2 页，选择 Engineering 后回到第 1 页显示 4 人 |

演示数据、时间范围和 15% 费用假设见[改造方案第 19 节](../../BoardUI多设计风格改造方案.md)。浏览器验收使用开发服务及模拟视口，未测试实体手机、其他浏览器引擎、读屏软件或真实订单与结算服务。

<a id="m55"></a>

## M5.5 团队设置

[实施范围和数据边界](../../BoardUI多设计风格改造方案.md)见第 20 节。[规则测试](team-settings.test.mjs)新增 7 项，覆盖成员席位和重新激活、按周期续费、分组总额一致性、通道依赖、跨午夜免打扰、资料校验和 Webhook 地址。开发环境和生产构建共用同一份套餐及发票样例。

### 复测步骤

1. 在根目录运行 `node --test tests/appearance/*.test.mjs` 和 `node tests/appearance/audit.mjs`。新增路由后先执行 `npm run build` 生成路由类型，再执行 `npm run typecheck`。
2. 用 ego-browser 打开本地服务的独立 `/settings` 标签页，将下列代码中的路径替换为实际仓库路径。脚本依赖当前 Page 对象 `p`。运行前结束本地演示编辑，脚本会导航和刷新页面。
3. 对成员管理的回归检查，在 `/settings/people` 调用 [verifyTeamLayouts](team-members.mjs)。检查个人设置时，仍使用侧栏底部的 Settings。

```js
const { verifySettings, verifySettingsFlows } = await import("file:///D:/boardui/tests/appearance/team-settings.mjs");
console.log((await verifySettings(p)).length);
await verifySettingsFlows(p);
```

### 本地验收记录

| 项目 | 结果 |
| --- | --- |
| 自动化与构建 | 34 项测试通过，样式审计、类型检查和生产构建通过，生成 19 个页面 |
| [布局脚本](team-settings.mjs) | 生产预览使用 ego-lite。5 个新页面 × BoardUI、Ant、Semi × 浅色常规密度默认字号与深色紧凑大字号 × 1366、1180、1024、900、768、480、390、320，共 240 组通过。校验六个链接、当前页标识、内容区、卡片和操作控件的横向边界。脚本完成后恢复原外观偏好和视口 |
| 共用导航回归 | 开发服务上成员管理 48 组回归检查通过，包含邀请弹窗。生产预览上 [首页](dashboard.mjs) 48 组回归检查通过，包含移动导航、外观设置和键盘焦点恢复 |
| 移动端跨页 | 开发服务上 320 像素宽度下 `verifySettingsFlows` 通过。企业城市改为 Rotterdam 后账单同步。取消换卡保留原卡，将 30 席调为 24 席后 Pro 年续费 €14,112，People 显示 0 空位。断开 Slack 后提及开关保持选中并禁用。安全邮件不可关闭。账户验证弹窗取消后状态保持 |
| 手动抽查 | 首页手机侧栏的团队菜单显示六个本地链接，Company Details 跳到企业资料页。修改姓名同步到成员表，头像文件可预览。无效工作区地址有提示。转移和删除在条件未满足时无法确认。演示验证码可切换双因素状态。失败发票模拟重试后从筛选结果中消失。免打扰期间模拟提及通知显示推送排队 |
| 验收边界 | 基于本地模拟数据与 Chromium 视口。未接入真实支付、身份、授权、通知或 Webhook 服务，未做真实设备、读屏软件、跨浏览器或多工作区验收 |

<a id="m56"></a>

## M5.6 四页工作区验收

在 ego-lite 打开本地 `/charts`，对本任务专用的页面 `p` 执行下列检查。布局脚本临时切换外观，结束后恢复原设置。交互脚本会离开页面并刷新，使用独立演示页以免丢失未保存的草稿。

```js
const { verifyWorkspace, verifyWorkspaceFlows } = await import("file:///D:/boardui/tests/appearance/workspace.mjs");
console.log((await verifyWorkspace(p)).length);
await verifyWorkspaceFlows(p);
```

| 项目 | 本地验收记录 |
| --- | --- |
| 自动化 | [8 项新增测试](workspace.test.mjs)覆盖分母为零、缺测、加权回报、周期聚合、看板排序与移动、问卷快照及配额。全套共 42 项通过，样式审计、类型检查和生产构建通过 |
| [布局矩阵](workspace.mjs) | 本地生产预览通过 192 组。图表、营销、看板、AI 工作台 × BoardUI、Ant、Semi × 浅色常规默认字号、深色紧凑大字号 × 1366、1180、1024、900、768、480、390、320。检查桌面选中导航、内容区、面板、卡片、操作控件边界和三个时间序列的 SVG 宽度 |
| 图表与营销 | 切换到 7 天和百分比，方向键读到 Dec 25，End 读到 Dec 31，Esc 返回汇总。排行展开收起，热力图从周一 00 时缺测格移动到周二 03 时。预算 0 禁用提交，创建草稿并搜索后支出为 $0，ROAS 显示破折号，无匹配时可重置 |
| 看板 | 将 UI-100 拖到 To do 的 UI-103 之前。新建 UI-115 时加入评论，保存后重新打开仍可见 |
| AI 工作台 | 验证暂停、继续、停止和新一轮回放。问卷多选回退后保留两项，其他文本输入 Team 3 不触发快捷键。折叠进度与日志后运行至第 6 步并展示对应简报 |
| 边界 | 使用本地模拟数据和 Chromium 视口。交互流程在默认外观下单独验证，192 组只统计布局。未覆盖真机触控、读屏、跨浏览器、真实广告账户、多人同步或外部模型 |

<a id="m561"></a>

## M5.6.1 看板拖动验收

在 ego-lite 使用独立的本地看板标签页。脚本重新加载演示数据、临时切换外观，结束后恢复视口和原偏好。可为 `verifyBoardDrag` 的第二个参数传入截图目录的绝对路径。

```js
const { verifyBoardDrag } = await import("file:///D:/boardui/tests/appearance/project-board.mjs");
const { verifyWorkspace, verifyWorkspaceFlows } = await import("file:///D:/boardui/tests/appearance/workspace.mjs");
console.log(await verifyBoardDrag(p));
console.log((await verifyWorkspace(p, ["/project-board"])).length);
await verifyWorkspaceFlows(p);
```

| 检查 | 本地结果 |
| --- | --- |
| [数据模型](project-board.test.mjs) | 新增 5 项，覆盖中点、相邻间隙、空列、换行、RTL、筛选保序、排序预览、原位不写入。全套 47 项通过 |
| [拖动专项](project-board.mjs) | 生产预览上 BoardUI、Ant、Semi 各跑浅色常规动效与深色减少动效，共 6 组通过。检查悬浮预览、落点、提示区高度、键盘确认、取消与焦点恢复。另在 1440 × 570 视口验证下边缘自动滚动后 Esc 取消 |
| 两个原始错位 | UI-100 放到 UI-101 下半部，Backlog 前两项变为 UI-101、UI-100。跨列松在 UI-103 与 UI-104 之间，To do 顺序变为 UI-103、UI-100、UI-104、UI-105。松手前后列顶部保持一致 |
| 布局与兼容 | 看板 3 套外观 × 2 组模式与字号 × 8 档宽度，共 48 组通过。M5.6 的四页交互流程通过，包括快速拖放、工单创建和评论复查 |
| 交互抽查 | 390 × 910 Chromium 触屏模拟通过手柄完成换位。仅筛选 UI-100 后可用键盘移到空列。Priority 下列内位置保持不变，跨列后按优先级排列。阶段菜单可正常更改阶段。指针移出看板后松手，观察到 190ms 回弹，顺序不变 |
| 范围 | 使用 ego-lite 和本地模拟数据，未做真机、多浏览器、读屏软件或多人并发验收。RTL 仅覆盖落点算法 |

<a id="m57"></a>

## M5.7 高级图表验收

在 ego-lite 的独立本地页面 `p` 打开 `/charts`。脚本会重新加载页面，结束时恢复原外观偏好和视口。若需留图，可给 `verifyAdvancedCharts` 传入第二个参数，使用已存在的截图目录绝对路径。

```js
const { verifyAdvancedCharts } = await import("file:///D:/boardui/tests/appearance/advanced-charts.mjs");
const { verifyWorkspace, verifyWorkspaceFlows } = await import("file:///D:/boardui/tests/appearance/workspace.mjs");
console.log(await verifyAdvancedCharts(p));
console.log((await verifyWorkspace(p, ["/charts"])).length);
await verifyWorkspaceFlows(p);
```

| 检查 | 本地结果 |
| --- | --- |
| [模型测试](advanced-charts.test.mjs) | 新增 7 项，覆盖归一化、流量守恒与非法图、气泡面积、闰日、跨年周和缺测。全套 54 项通过 |
| [图表交互](advanced-charts.mjs) | 生产预览下 BoardUI、Ant、Semi 各跑浅色舒适默认字号与深色紧凑大字号，均为减少动效。6 组通过，覆盖 15 张卡片及顺序、分组定位、雷达轴聚焦、仪表盘选项、选日联动、跨周同步、月份追加和顶部渐隐复位 |
| 390 × 910 专项 | Semi 深色下切换四种雷达样式、六种径向布局、桑基流向、重叠散点和贡献图配置。验证菜单关闭后选中值保持、移动预览和移出恢复。验证从 2024 年 2 月 29 日移到 3 月 1 日，全年共 366 个日期格 |
| [布局和原页面回归](workspace.mjs) | 6 组外观各测 1366、1180、1024、900、768、480、390、320 共 48 组，未检出页面或卡片横向越界。原图表、营销、看板、AI 工作台四页交互通过 |
| 工程检查 | 类型检查、外观审计、生产构建通过，生成 23 个静态页面 |
| 验证范围 | 使用 ego-lite 的 Chromium 内核与前端样例。未覆盖真机触控、其他浏览器内核、读屏软件或真实数据接口 |

<a id="m514"></a>

## M5.14 视觉与交互回归

使用 Windows、ego-lite 0.6.6.28（Chromium 160）与本地 Next.js 生产预览。普通构建下检查 24 个业务和示例路由，另在开发环境检查 4 个试点路由。接口路由、框架错误页不计入页面数。

### 如何复测

在本机隔离预览中打开 `/hr`。下例的 `p` 为 ego-browser 任务页面，`directory` 为已有截图目录的绝对路径，可省略截图参数。会话测试要求该预览没有已保存的身份和多智能体记录，测试结束删除本次创建的两项演示数据。附件使用仓库两份 Markdown，仅在模拟输入器中选择文件。

```js
const { routes, existing, survey, verifyExpansion, verifyAttachments } =
  await import("file:///D:/boardui/tests/appearance/expansion.mjs");
const { verifyWorkspace, verifyWorkspaceFlows } =
  await import("file:///D:/boardui/tests/appearance/workspace.mjs");
for (const path of routes) console.log((await verifyWorkspace(p, [path])).length);
console.log(await survey(p, existing, "ant", "light", 1440, directory));
for (const [preset, mode, width] of [["boardui","light",1440], ["ant","light",1440], ["semi","dark",390]]) {
  console.log(await survey(p, routes, preset, mode, width, directory));
}
console.log(await verifyExpansion(p));
await verifyAttachments(p, "D:/boardui");
await verifyWorkspaceFlows(p);
```

开发端口使用 `survey(p, pilots, "ant", "light", 1366, directory)`，其中 `pilots` 由相同模块导出。默认生产构建不开放这四个路由。单独运行 `grid.mjs` 的 `verifyGrid` 时先记录再恢复开发预览的外观设置。

### 验收记录

| 范围 | 实测结果 |
| --- | --- |
| 工程 | `npm run typecheck`、`node tests/appearance/audit.mjs`、`npm run build` 通过。生成 31 个静态页面。运行 `node --test tests/appearance/*.test.mjs` 共 64 项通过，含 [10 项新增测试](expansion.test.mjs) |
| 视口 | 8 个新增页面 × BoardUI、Ant、Semi × 浅色舒适默认字号、深色紧凑大字号 × 1366、1180、1024、900、768、480、390、320 宽度，共 384 组。检查侧栏选中、内容容器、卡片及操作控件越界。此项测布局，不做像素相似度评分 |
| 截图 | 8 个新增页面分别查看 BoardUI、Ant 浅色 1440 和 Semi 深色 390 的首屏。16 个既有页面及 4 个开发试点页用 Ant 浅色巡检。组件库抽屉示例原封面缺失，改用已有 sunrise.webp 后复测无图片加载错误 |
| 窄屏流程 | 在 Semi 深色紧凑、大字号、390 × 940 视口重跑全部 8 个新增页面的关键交互。模拟鼠标键盘输入，不等同于真机触控 |
| HR / 财务 | 验证空团队、周期、办公室排行、筛选清空、阶段选择。财务原本使用重复 React 键导致换周期出现多张相同图表。修正后依次切换 7、14、31、7 天，每次只保留一张桑基图。核对交易行数和收入筛选、流向、日支出及散点 |
| Calendar | 桌面事件名在按钮内超宽，调整文字收缩和省略，窄屏显示可换行议程。验证拥挤日期、会议入口、跨年事件、新增及删除 |
| Composer / AI | 验证文件排队、单项取消、发送、切模型、切会话保留草稿、命令、搜索来源、停止与分支。验证插件选择、多方回复隔离、移除成员后查看历史、保存及恢复、身份取消与保存、2 月和闲置日 |
| 图片 / 医疗 | 验证跨会话完成、取消、复用提示词与下载地址。验证标记提醒、选日、切周、切患者后重置和患者表入口 |
| 既有交互 | 图表、营销、项目看板、AI 工作台和团队设置交互回归通过。原首页、团队成员、支持工单各通过 48 组检查，高级图表专项通过 6 组。开发表格试点可完成编辑、校验、单次提交、撤销、失焦、密度切换和滚动定位。开发控制台仍有 React Aria Focusable 子元素的焦点警告，未做读屏软件验收 |

以上结果基于本地模拟数据和单一浏览器内核。未验证真实上传、联网检索、模型推理、图片生成、在线会议、医疗系统或真机触屏。

## M5.27 本地示例与深度交互

使用独立的本地生产预览端口。在 ego-lite 任务页打开该地址的 `/hr`。预览地址下不应存在用户的会话或身份。用例只操作演示数据。

```js
const root = "file:///D:/boardui/tests/appearance/";
const { verifyDepth, matrix } = await import(root + "depth.mjs");
const { existing, routes, verifyExpansion, verifyAttachments } = await import(root + "expansion.mjs");
await verifyDepth(p);
await verifyExpansion(p);
await verifyAttachments(p, "D:/boardui");
for (const style of ["boardui", "ant", "semi"]) {
  for (const mode of ["light", "dark"]) {
    const result = await matrix(p, [...routes, ...existing], style, mode, [1366,768,390,320]);
    if (result.issues.length) throw Error(JSON.stringify(result.issues));
    console.log(result.checked);
  }
}
```

长任务可以按风格、模式或路由分批。布局检查覆盖 24 条路由、3 套风格、明暗 2 种模式及 4 种视口，共 576 组。深色使用大字号和紧凑密度。脚本检查页面错误、容器、卡片和控件是否超出边界。免费组件缩略图按设计裁切，检查卡片外框，跳过缩略图里的放大内容。此项不计算与官网截图之间的相似度。

新增交互用例覆盖员工增改删、交易与统计同步、患者报告、工作区撤销恢复、智能体创建、图片放大、样式切换、45 个目录入口计数和 HR 实时预览。新增单测覆盖跨部门统计、空交易日和储备金、附件队列、参与者校验、协作人过滤、相对时间排序和路径存在性。

本轮已通过类型检查、样式审计、71 项单测与生产构建（31 个静态页面）。在本机 ego-lite 生产预览上执行上述流程，并通过 `verifySettingsFlows`、`verifyWorkspaceFlows`、`verifyAdvancedCharts`（6 组）和 `verifyBoardDrag`（6 组）。首轮构建发现表内复选框上下文冲突，已显式设置独立插槽并复测。

576 组布局巡检通过。最后调整宽屏聊天布局、窄屏表格字段名和设置页面后，重新构建并对 12 条相关路由复测 288 组，通过。另在桌面检查了表头勾选整页、隐藏已完成列和目录预览内外的三套风格及明暗同步。浏览器使用桌面内核模拟宽度，未覆盖真机触控或读屏软件。

## 组件目录和本地文档

在仓库根目录执行以下命令。生产构建的 prebuild 会同步生成本地文档。

```powershell
npm run typecheck
node tests/appearance/audit.mjs
node --test tests/appearance/*.test.mjs
npm run build
node tests/appearance/catalog-docs.mjs
```

[catalog.test.mjs](catalog.test.mjs) 检查路由、四个保留的生成式条目和示例覆盖。[catalog-docs.mjs](catalog-docs.mjs) 将生成文档和磁盘源码逐项对照，并在内存中将每个示例作为独立 TSX 模块编译，防止复制后缺少导入。

在 ego-lite 新建的测试页 `p` 打开本地生产预览，选择要验证的风格及明暗模式。在同一任务空间中执行下列代码。按本机工作区调整文件路径。全量耗时较长，可传入第二个参数 `{ start: 0, end: 30 }` 分批巡检。

```js
const { verifyCatalog } = await import("file:///D:/boardui/tests/appearance/catalog.mjs");
console.log(await verifyCatalog(p));
```

[浏览器巡检](catalog.mjs) 从实际链接收集路径，核对 106 个本地详情入口、45 个快速预览和四个保留外链，逐页检查预览、示例、外部文档入口及内容是否横向溢出。另需交互复核搜索与筛选、切换组件变体和源码、预览重置、模板宽度以及同源框架的外观同步。巡检不提交业务表单，也不调用聊天接口。

本轮在本地生产预览逐页检查了 Semi 深色 375px、Ant 浅色桌面和 BoardUI 浅色 390px，每组 106 页。前两组在补充搜索、枚举提示和设置子页导航前完成。最后一组使用更新后的构建，另实测筛选与搜索、HR 快速预览和宽度切换、输入重置及企业资料跳转。支持工单模板验证了三套风格与两种明暗模式的内外同步。以上均为桌面浏览器与模拟视口测试。

## Sidebar 五种布局验收

[菜单模型单测](navigation.test.mjs) 随全套测试运行，覆盖空分组、失效选中项、只有分区的选项卡、嵌套会话、组名和分区名搜索词继承、布局映射及窄屏回退。[交互巡检](navigation.mjs) 在 ego-lite 的本地 Sidebar 详情页运行，入口使用 Layouts 示例。使用独立任务空间并在同一轮内完成视口切换与交互。脚本结束时恢复原外观和视口。

```js
await p.goto("http://127.0.0.1:3194/components/sidebar");
await p.waitForFunction(() => document.querySelector('[aria-label="Design style"] [data-selected]'));
const { verifyNavigation } = await import("file:///D:/boardui/tests/appearance/navigation.mjs");
console.log(await verifyNavigation(p));
```

本地生产预览的验收范围如下。

- **1440px 桌面共 30 组**。五种布局 × BoardUI、Ant、Semi × 浅色、深色。核对原生侧栏、选项卡、一级菜单和分组结构，检查切换后仍选中 Archive、Active 筛选仍有效、分组内选中项滚动可见，预览无横向溢出。
- **375px 深色抽屉共 15 组**。五种布局 × 三套风格。检查原生侧栏和嵌套选中项、关闭按钮、Esc、选择 Inbox 后收起以及恢复桌面布局。
- **专项交互**。用 Ctrl + L 检查宿主搜索隔离，用 Quick Search 跨选项卡定位并打开嵌套会话。检查折叠到 60px 时外层侧栏仍为 260px，点击文件夹可展开，顶部菜单可通过 Enter 打开、Esc 关闭并恢复焦点，Mixed 和 Double 的一级菜单能切换内容。
- **补充检查**。手动核对 Default 和 Flat 仍为单独的原生示例。容器实测 599px 展示抽屉，600px 恢复双列。以上均为桌面浏览器与模拟视口，未覆盖真机触控和读屏软件。

## 全站导航与后台外壳验收（M6）

在独立的本地生产预览中使用 ego-lite，选择桌面 Left 展开、默认顶栏、BoardUI 浅色。下列脚本在同一测试空间运行，页面用 `p` 表示。后台专项会通过界面重置外观，并确认退出到演示登录页。只在测试预览执行，勿在真实用户配置下运行。

```js
const origin = "http://127.0.0.1:3194";
const { selectLanguage } = await import("file:///D:/boardui/tests/appearance/language.mjs");
await p.goto(origin + "/dashboard");
await selectLanguage(p, "en-US");
const { verifyGlobalNavigation, verifyStarterRoutes, verifyAdminShell } =
  await import("file:///D:/boardui/tests/appearance/global-navigation.mjs");
console.log(await verifyGlobalNavigation(p, origin));
console.log(await verifyStarterRoutes(p, origin));
console.log(await verifyAdminShell(p, origin));
await selectLanguage(p, "zh-CN");
```

- 1440px 桌面覆盖五种布局 × 三套风格 × 明暗两种模式，共 30 组。检查 Dashboard、Applications、AI Center、Team、Components、Pages 的顺序、当前模块、面包屑、顶栏操作和横向溢出。侧栏不再渲染原示例的账号、搜索、设置和团队卡片。打开 Preferences 即可切换布局，抽屉保持打开。
- 320px 深色模拟视口覆盖五种布局 × 三套风格，共 15 组。Grouped 保留分组，其余布局展示六个可展开模块。导航与偏好由顶栏分别打开。检查选择器、抽屉宽度、关闭后焦点和恢复桌面布局。全站断点为 64rem，Sidebar 示例仍使用 600px 容器断点。
- 从真实主菜单和头像菜单提取 26 个本地地址。核对 20 个业务页面、4 个个人页面的父模块、当前项和 2 个独立登录注册页面。个人中心不占据主菜单。目录中的嵌套聊天预览有独立导航，检查宿主时只选取最外层框架。
- 后台专项覆盖折叠、顶栏开关、刷新与重置、明暗快捷切换、通知已读联动和工单跳转、Ctrl + K 全局搜索、个人资料与安全、密码操作取消、组件详情面包屑返回、取消和确认退出。测试不提交聊天消息、不输入真实凭证。
- 其他入口见 [应用与主题](application.mjs)、[首页](dashboard.mjs)、[团队和个人设置](team-settings.mjs)、[原生侧栏示例](navigation.mjs)。本节替代前文旧版 Settings → Appearance 的操作步骤。

## 演示站语言验收

在独立的 ego-lite 预览里运行。无有效偏好时，服务端 HTML 与首次访问都应为简体中文。旧浏览器脚本按英文角色名称定位，请先用顶栏选择 English，示例见上面的全站导航验收。不要清空浏览器存储。

```js
const { verifyLanguage, verifyDemoLanguage, verifyChineseLayouts } =
  await import("file:///D:/boardui/tests/appearance/language.mjs");
console.log(await verifyLanguage(p, "http://127.0.0.1:3194"));
console.log(await verifyDemoLanguage(p, "http://127.0.0.1:3194"));
console.log(await verifyChineseLayouts(p, "http://127.0.0.1:3194"));
```

- `verifyLanguage` 覆盖筛选周期、刷新、个人资料、中文界面下的中英文导航搜索、320px 顶栏、登录注册和聊天页。结束时恢复进入测试时的界面语言。
- `verifyDemoLanguage` 在中文界面搜索成员、支持工单和看板任务，往返切换手风琴组件的属性说明，并检查设置弹窗的内置规则。使用桌面视口，结束后返回首页并恢复原语言。
- `node --test tests/appearance/demo-language.test.mjs` 检查内置姓名、工单对话、看板、双语搜索、日期和校验提示。用恰好与翻译词条相同的自定义文本检查误译。
- 先运行 `npm run docs:generate`，再运行 `node tests/appearance/catalog-docs.mjs`。检查所有主组件和备选实现的非空属性说明是否含中文，并逐个编译可复制示例。更新源注释时同步检查 `scripts/prop-descriptions.mjs`。
- `verifyChineseLayouts` 覆盖 BoardUI、Ant、Semi 的五种桌面导航，在 320px 模拟视口分别做一次语言往返切换并检查顶栏。开始时使用默认顶栏和面包屑，结束时恢复原布局、风格和语言。
- 补充检查可在中文组件目录分别搜索“按钮”和“Button”，打开同一详情页，核对标题与示例源码。注册页填入示例邮箱，往返切换语言后核对输入值，勿提交表单。
- `node --test tests/appearance/language.test.mjs` 检查语言白名单、无效偏好回退、日期、计数和未知文案。

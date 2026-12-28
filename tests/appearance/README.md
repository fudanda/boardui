# BoardUI 多设计风格验收记录

M1、M1b 见[方案第 7 节](../../BoardUI多设计风格改造方案.md#pilot)，M2 见[基础组件验收](#m2)。基线为 `33a5796` 的组件源码，先搭建同一份表单，再改共享样式。记录环境为 Windows、Node 24.13、Next 16.4.6、React Aria Components 1.23.0、ego-lite 0.6.5.39。仓库未锁定依赖版本，复测时先记录实际安装版本。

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
const { verifyGallery } = await import("file:///D:/boardui/tests/appearance/gallery.mjs");
const { verifyPortals, verifyInputs } = await import("file:///D:/boardui/tests/appearance/interactions.mjs");
for (const run of [verifyGallery, verifyPortals, verifyInputs]) {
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

# BoardUI 多设计风格改造方案

> **状态**　M1 至 M3 已在 `feat/multi-design-styles` 实施，M4 在 `b645cdd` 上增加 Semi。第 1～12 节保留原始双风格方案与估算，源码基线为 `main` 的 `8190cb4`。后续见 [M4](#semi)、[M4.2 第一批](#m42)、[M4.2 第二批](#m42b) 和 [验收记录](tests/appearance/README.md#m42b)。<br>
> **已确定**　保留 React Aria，借鉴 UI SDK 的部件、状态和偏好管理设计。<br>
> **首期建议**　保留 BoardUI 原生风格作为默认值，新增 Ant 风格。先用 8 个组件验证，再扩展至 45 个基础组件目录和应用模板。

同一份业务 JSX 应当能在多套设计风格之间切换。用户在表单中输入一半、展开下拉框或编辑表格时切换风格，原有数据和交互状态应继续有效。开发者增加下一套风格时，主要维护预设变量和少量部件样式。

## 开发导航

| 需要解决的问题 | 阅读位置 |
|---|---|
| 开发从哪一步开始 | [范围和里程碑](#scope) · [M1 七步排期](#pilot) · [文件清单](#pilot-files) |
| M1 如何落地、何时可以扩大范围 | [样例与基线](#pilot-baseline) · [样式与运行时](#pilot-foundation) · [八组件适配](#pilot-controls) · [联合验收](#pilot-acceptance) |
| 如何单独交付组件、增加风格包 | [源码入口](#baseline) · [模块边界](#architecture) · [分发与版本](#distribution) |
| 如何处理变量、对比度、密度和状态 | [级联](#tokens) · [变量检查与可读性](#contrast) · [部件和状态](#slots) |
| 偏好如何切换、同步及恢复 | [外观运行时](#runtime) · [首屏与动画](#hydration) |
| 哪些组件受影响，如何保留表格编辑 | [基础组件](#base) · [应用模板](#apps) · [虚拟表格](#grid) |
| 如何估算、验收及交接 | [工作量](#effort) · [测试矩阵](#qa) · [回退和维护](#handoff) |

<a id="scope"></a>
## 1. 范围和里程碑

| 交付点 | 可验收成果 | 累计估算 |
|---|---|---:|
| M1 技术试点 | 8 个实组件双风格切换、独立使用样例、首屏和回切验证 | 10～17 人日 |
| M1b 核心后台场景 | 在无缩放样例中串起常用表单、菜单、弹窗、普通表格及分页 | 20～35 人日 |
| M2 基础组件库 | 覆盖 45 个目录，完成两套预设、共享样式、方向、密度和基础回归 | 35～61 人日 |
| M3 完整双风格版本 | 接入设置页和应用模板，完成增强偏好、虚拟表格及整体验收 | 45～79 人日 |

四个数字均为从项目起点计算的累计投入。M1b 是 M2 途中的可验收节点，复用样例验证后台组合，不提前承诺业务模板和虚拟表格已适配。各阶段预算如何复用见[第 10 节](#effort)。

### 1.1 首期边界

- **保留** React 19、React Aria Components、Tailwind CSS v4、Motion、Remix Icon、TanStack Table、`@internationalized/date` 和 `cx()`。维持现有导入路径、Props、ref、事件语义、受控与非受控用法。
- **新增** 全应用风格预设、稳定的部件标记、组件级视觉变量和共享偏好管理。复用原有外观设置页，增加风格选择和重置，分阶段接通已有密度、字号及动效选项。
- **视觉目标** 覆盖配色、排版、尺寸、圆角、边框、材质、状态和主要动效。Ant 风格以视觉特征为验收依据，交互继续遵循 BoardUI 现有约定。特殊结构和逐像素复刻单独评估。
- **暂缓** 同页多风格容器、完整主题编辑器、Figma 同步、设计包发布、跨框架移植、json-render、Agent Bridge、ArcBase 业务接入和全面重写公开类型。运行时无需新增 UI SDK、Ant Design 或 Semi Design 依赖。
- **后续候选** Semi、Material、Fluent、Minimal 和企业品牌预设。试点可用少量 Minimal 变量检验扩展性，不把它列为第三套交付风格。

### 1.2 优先级与实施顺序

| 优先级 | 范围 | 进入条件与交付边界 |
|---|---|---|
| P0 核心切换 | 原生与 Ant 预设、现有明暗与品牌色兼容、语义尺寸、部件、复合状态、对比度、最小存储及首屏 | M1 先做根属性、静态 CSS、最小切换入口和旧配置读取。现有 React 组件可在无外观 Provider 时工作 |
| P1 增强能力 | 全局密度、独立字号、减少动画、跨标签页同步、宿主受控模式、完整回归 | 试点通过后分批引入。M2 验证基础组件和运行时，M3 完成应用联动。系统减少动画偏好从 M1 起保留 |
| P2 后续扩展 | 同页多风格、局部门户、第三方预设扩展和更多正式风格 | 另行立项。先通过静态声明和内部预设验证，避免提前开发插件平台 |

表格草稿保护、操作不误提交属于适配该模块时必须满足的条件。M1 只需通过小样例确认思路可行，完整实现及验收计入 M3。

### 1.3 开发前先做的三件事

1. 对照基线和当前分支，确认 [项目规则](AGENTS.md)、组件目录和样式入口是否变化。保留已有工作区改动。
2. 在未改动的原生风格上记录第 7 节的参考场景、计算样式和交互结果，固定浏览器、视口、字体、缩放、语言和测试数据。
3. 确定首套 Ant 风格的参考版本、尺寸表和差异清单。保存参考来源及日期，避免后续官网更新让验收目标漂移。

<a id="baseline"></a>
## 2. 源码基线与改造入口

当前仓库有 45 个基础组件目录、63 个基础 TSX 文件、85 个应用 TSX 文件。静态扫描发现 53 个文件直接导入 React Aria，其中基础层 39 个、应用层 13 个、基础设施层 1 个。保留这一交互层可以避免重新实现表单语义、集合、键盘导航和焦点管理。

| 现有入口 | 当前职责 | 改造要点 |
|---|---|---|
| [styles/theme.css](styles/theme.css#L13) | Tailwind 主题、11 级强调色、语义变量、明暗覆盖、按钮工具 | 保留原生默认值和工具类名称，抽取可切换的尺寸、材质和状态参数 |
| [styles/globals.css](styles/globals.css#L124) | 阴影工具、移动端字号、表格、动画和页面专用效果 | 区分通用规则和页面专用规则，核对构建后的覆盖顺序 |
| [styles/typography.css](styles/typography.css#L23) · [utils/cx.ts](utils/cx.ts#L14) | 52 组组合排版及类名冲突处理 | 保留组合类名。新增或改名时同步维护合并规则 |
| [app/layout.tsx](app/layout.tsx#L27) | 字体、方向、首屏读取明暗偏好 | 在首次绘制前恢复预设及实际明暗状态，保持服务端和客户端初值一致 |
| [accent.ts](components/application/theme/accent.ts#L176) · [theme-toggle.tsx](components/application/theme/theme-toggle.tsx#L98) | 写入根节点色阶、切换明暗、持久化和广播 | 复用色阶计算与动画，统一外观写入入口 |
| [settings-appearance.tsx](components/application/settings/settings-appearance.tsx#L184) · [settings-modal.tsx](components/application/settings/settings-modal.tsx#L186) | 系统主题监听、局部密度和字号、挂载时恢复品牌色 | 偏好生命周期移至应用根节点，设置页订阅并更新 |
| [DirectionProvider](components/foundations/direction/direction.tsx) · [ScrollFade](components/foundations/scroll-fade/scroll-fade.tsx) | 国际化方向、滚动区域渐隐 | 保留现有机制。浮层传递方向，渐隐使用所在表面的语义色 |
| [组件目录页](app/components/page.tsx) · [现有预览](components/application/docs/component-previews-free.tsx) | 展示组件和示例 | 复用可操作示例，补齐缩放预览、静态示意或外链无法覆盖的交互场景 |

源码导航中的行号指向本次基线。实施后行号可能变化，优先按文件与符号名定位。文件数量用于评估覆盖范围，实际修改量按共享入口和覆盖行为确定。

<a id="architecture"></a>
## 3. 目标架构

```text
业务 JSX ──→ BoardUI 公开组件 ──→ React Aria / 原生语义与事件
                       │                       │
                       └── 稳定部件标记 ←── 交互状态
                                  │
                          组件样式和组合排版
                                  ↑
                 组件变量 ← 语义变量 ← 基础变量
                                  ↑
            风格预设 + 明暗模式 + 品牌色 + 密度 + 字号 + 动效
                                  ↑
                   外观偏好管理、首屏恢复、设置页
```

只借鉴 UI SDK 的两个约定。第一，使用[明确的部件名和状态属性](https://ui-sdk.dev/docs/core/kernel/style-a-component)表达样式目标。第二，让[同一份偏好](https://ui-sdk.dev/docs/core/behaviors/create-preference)驱动根节点、首屏恢复和订阅者。组件行为仍由现有实现维护。

### 3.1 建议目录

以下均为拟议组织方式。先保留原有 CSS 入口和 TypeScript 导出，按实际规模拆分，避免在试点期一次性移动全部样式。

```text
styles/
  globals.css                 现有应用入口、基础重置、导入顺序
  core.css                    拟新增，独立组件与应用共用的核心样式入口
  theme.css                   兼容已有语义变量和 Tailwind 工具
  typography.css              现有组合排版名称
  tokens/                     通用尺寸、形状、层级与动效
  components/                 各组件共享的样式规则与状态选择器
  presets/
    boardui/                  原生默认值和明暗差异
    ant/                      Ant 的变量差异和少量部件规则
components/
  foundations/appearance/     类型、偏好存储、首屏恢复、订阅和度量
  base/                       React Aria、部件、状态、尺寸与变体
  application/theme/          保留旧调用入口，逐步委托给外观管理
  application/settings/       展示并修改偏好
```

### 3.2 模块边界

- 预设模块声明可用的预设 ID、显示名、样式入口和必要的尺寸参数。双风格应用首版静态引入两套样式，避免切换时闪烁。仅使用原生风格的项目可省去其他预设。
- 基础组件继续通过 `@/` 别名引用现有组件。组件内部按语义、规格和状态处理样式，避免把 `preset === "ant"` 分支散入每个组件。
- 纯视觉变化交给 CSS。设置页、动效控制和依赖真实几何尺寸的组件按需订阅。禁止用风格 ID 作为应用或组件的 React `key`。
- 基础组件不反向依赖设置页。没有风格属性时使用原生值；没有外观 Provider 时仍能通过静态根属性选用已加载的风格。

<a id="distribution"></a>
### 3.3 独立组件与样式交付

沿用源码归属项目的使用方式。核心样式、可选预设、可选运行时各有明确入口。下表描述拟议交付约定，不要求拆成三个 npm 包。

| 使用场景 | 最小引入范围 | 验证方法 |
|---|---|---|
| 单独复制组件 | 所选组件及其传递依赖、基础变量、组合排版、原生默认值、所需共享工具与组件规则 | 在干净 React + Tailwind v4 样例中只引入 Button、Input、Select 及所需依赖，不加载设置页、外观 Store 或其他预设 |
| 固定 Ant 风格 | 上述核心样式加 Ant 样式入口，根节点静态指定风格 | 不挂载外观 Provider，不读取存储，验证首屏、下拉层、明暗和表单错误状态 |
| 动态切换 | 核心样式、已注册预设和运行时 | 验证切换、回切、旧偏好恢复、缺失预设回退及状态保持 |

- 每个组件维护依赖清单，覆盖 TS/TSX、`@/` 路径、字体回退、图标、共享 CSS、主题工具、国际化和门户。外观 Provider 可选，现有 DirectionProvider 及 React Aria 所需上下文继续遵守[项目规则](AGENTS.md)。
- 核心样式入口不能通过全局导入隐式带入应用专属 CSS。保留现有全站入口，另列独立组件要复制的文件和入口顺序。新依赖需同步到组件交付清单；外部安装器的注册表若不在本仓库，先给出手动复制路径并标明未验证的安装方式。
- M1 记录最小样例的依赖树、生产构建结果和计算样式。不能依赖全站示例偶然出现的类名或应用字体变量；M2 按共享依赖组复查。

### 3.4 风格包规范和版本边界

建议每个风格目录由 `preset.ts` 声明元数据，`index.css` 汇总公共差异、明暗差异和部件规则，README 记录参考版本、许可来源、差异和例外。文件可按规模合并。静态消费者只需 CSS。

| 字段 | 约定 |
|---|---|
| `id`、`name`、`version` | 稳定唯一标识、可本地化名称、风格包版本。显示名变化不影响已存偏好 |
| `reference`、`compatibility` | 参考设计系统及版本、基准日期、可兼容的 BoardUI 变量与部件规范版本 |
| `defaultAccent`、`supportedModes`、`supportedDensity` | 各预设默认强调色、实际支持的明暗和密度组合，设置页只展示可用能力 |
| `metrics`、样式入口与覆盖清单 | 记录需要参与 JS 计算的度量来源、静态样式文件、明确继承项与例外 |

构建时检查重复 ID、缺失入口、不兼容的规范版本和不完整的预设。未知用户配置回退原生；未通过检查的预设不进入选择列表。更名时提供旧 ID 映射，删除公开变量或部件时记录迁移方式。

<a id="tokens"></a>
## 4. 设计变量与 CSS 级联

### 4.1 三层变量

| 层次 | 示例 | 应用规则 |
|---|---|---|
| 基础变量 | 已有 `--color-accent-50` 至 `--color-accent-950`、圆角阶梯、字体族、阴影、时长 | 维护原始设计数值。组件消费语义变量和组合工具类 |
| 语义变量 | 已有 `--color-background-primary-default`、`--color-border-focus-ring`，拟新增 `--bui-control-height-md`、`--bui-control-radius` | 统一同一用途的控件和表面，区分控件、卡片、菜单、对话框 |
| 组件变量 | 拟新增 `--bui-button-radius`、`--bui-input-focus-shadow`、`--bui-switch-thumb-size` | 存在独立需求时才覆盖，默认回退至通用语义值 |

例如，按钮的圆角先读 `--bui-button-radius`，缺省时使用 `--bui-control-radius`。输入框使用独立回退链。给按钮增加胶囊形特例时，不应改变输入框或卡片。

建议在消费部件的规则中解析回退值。避免在祖先上过早计算引用其他变量的别名，导致子元素改变密度或尺寸后仍使用祖先的值。每个预设记录覆盖范围、回退来源和对应样例。

### 4.2 覆盖规则

| 顺序 | 来源 | 实施约定 |
|---|---|---|
| 1 | BoardUI 原生默认值 | 根节点无外观属性时完整可用 |
| 2 | 当前预设和实际明暗模式 | 先提供公共值，再覆盖明暗差异。核对 `.dark` 和预设选择器之间的层级 |
| 3 | 用户偏好 | 自定义品牌色仅覆盖可着色的交互语义。密度调整控件和内容区域，字号调整排版体系 |
| 4 | 组件显式规格和变体 | 明确传入的 `size`、`variant`、`shape` 优先。保留原有 `medium`、`md` 等名称，在内部映射 |
| 5 | 业务指定的局部样式 | 保留 `className`、`fieldClassName`、`triggerClassName`、`popoverClassName` 等入口。保证必要的键盘焦点和错误提示可见 |

这张表定义视觉优先级。建议在 Tailwind 首次声明层顺序时确定 `theme → base → components → presets → utilities`，将预设层置于组件默认规则之后、业务工具类之前。按现有构建入口验证实际顺序。避免在 Tailwind 已经建立 utilities 层之后才追加更高优先级的 presets 层。

执行前先盘点未分层的 `:root`、`.dark`、`.bui-table` 和全局规则。未分层的普通声明会压过有层的普通声明，即使预设写得更晚。迁移同一变量的默认值与覆盖值时一起处理，并分别核对内联色阶、`cx()` 冲突处理和业务样式。优先让预设改变语义变量，减少对工具类直接声明的覆盖。

- **Tailwind v4**　复用现有 `@theme`、`@theme inline` 和 `@utility`。默认部件样式尽量放在低优先级组件层，预设优先写变量。避免用未分层的高权重样式压过调用方工具类，也不以大量 `!important` 修补冲突。
- **尺寸**　保持布局的间距体系，避免全局缩放 `--spacing`。控件高度、内边距、图标和文字行高一起调整。显式小号与紧凑密度只映射一次，避免叠加压缩。
- **排版**　沿用 `text-body-medium` 等组合工具。保留字体回退和[移动端表单字号保护](styles/globals.css#L210)，检查中文、长文本、图标按钮及大字号下的裁切。
- **阴影**　核对 Tailwind 构建后的 `--tw-shadow` 是否读取实时值。抽查基础阴影叠加 hover、禁用和暗色覆盖的情况。不要用单条 `box-shadow` 重置连带擦除焦点环。
- **渐变**　颜色与背景图片分别表达，纯色预设要处理默认、悬停伪元素、按下和禁用各态。当前 [主按钮工具](styles/theme.css#L992) 使用 `background-image`，直接给渐变变量写纯色会使该声明失效。
- **动效**　分开管理颜色反馈、按压缩放、浮层进入退出和指示器移动。系统要求减少动画时优先满足，缩短或关闭动画后仍需完成卸载、焦点恢复及清理。
- **滚动表面**　沿用 `ScrollFade` 和 `useScrollFade`，表面色跟随当前容器。标题留在滚动区外，逐层设置透明度，验证顶部复位和前 24px 渐变。

### 4.3 首套预设的视觉目标

| 项目 | BoardUI 原生基线 | Ant 风格建议 |
|---|---|---|
| 默认中号按钮 | 高 36px、圆角 10px，按下缩放至 0.98 | 高 32px、圆角 6px，取消按压缩放，保留状态色反馈 |
| 主按钮 | 渐变、伪元素过渡、轻阴影 | 纯色填充，分别设计悬停、按下、禁用及危险态 |
| 输入框 | 填充背景、内环，部分高度由内容撑开 | 独立边框、聚焦外环、错误描边，默认高度与按钮对齐 |
| 菜单项 | 部分聚焦与选中背景相同 | 常驻选中与临时高亮分开，可叠加，禁用项不可误显可操作 |
| Switch | 轨道、滑块和内部浮雕 | 简化轨道和阴影，隐藏装饰，重新计算滑块行程 |
| 浮层 | 大圆角、缩放及模糊 | 减小圆角和进入幅度，保留关闭和焦点行为 |

中号按钮尺寸取自[现有定义](components/base/buttons/button.tsx#L105)及 [Ant Design 官方主题变量](https://ant.design/docs/react/customize-theme/)。其余为适配方向，具体取值以试点记录为准。小号、超小号保留 BoardUI 的规格语义，逐项制定映射。未定义的差异继承原生值。

<a id="contrast"></a>
### 4.4 变量完整性与生产构建

只将多处共享或确有风格差异的视觉值提升为变量。结构布局继续使用现有工具类。新增专属变量前先确认通用语义与部件选择器无法清楚表达该差异。

1. 为每个公开变量登记语义、值类型或单位、默认来源、使用部件、支持状态和回退路径。每套预设按模式登记 **已覆盖、明确继承、未处理**。明确继承要说明接受的视觉结果，未处理项不能靠自动回退计入完成数。
2. 在生产构建前检查未知引用、循环、非法单位、重复定义、废弃变量、明暗缺项及选择器引用不存在的部件。允许带明确回退值的可选变量。按预设和模式输出已覆盖数、明确继承数、未处理数及例外清单。
3. [Tailwind v4 的变量生成规则](https://tailwindcss.com/docs/theme)允许按需输出。供外部预设或 JS 动态读取的必要变量可使用常规 CSS 自定义属性，或对限定集合使用 `@theme static`。避免强制保留整套调色板。
4. 生产构建后在全站和最小样例中分别核对根变量、组件计算值、伪元素、暗色覆盖及业务工具类。记录两套样式的体积和差异，检查新增风格不会被全站页面的偶然引用掩盖缺项。

### 4.5 品牌色与可读性

[现有色阶生成](components/application/theme/accent.ts#L106)保留用户输入作为 accent-500，[主按钮](components/base/buttons/button.tsx#L140)使用白字，[焦点环](styles/theme.css#L253)也引用 accent-500。直接复用这些值会使某些组合难以辨识。例如 [Ant 默认品牌蓝](https://ant.design/docs/react/customize-theme/) 与纯白字的纯色组合约为 4.10∶1。该数字来自颜色计算，实际渐变、透明度和背景还需渲染后验证。

| 语义角色 | 设计约定 |
|---|---|
| 原始品牌色 `accent-500` | 保留用户选择，用于识别品牌和生成色阶；恢复默认时重新解析当前预设 |
| `accent-solid`、`accent-on-solid` | 实际填充及其前景成对选择。先在语义前景中选择可读值，仍未达标时调整填充明度 |
| `accent-hover`、`accent-active` | 各自检查文字和符号，保留状态差异。危险操作及错误提示使用各自语义 |
| `accent-subtle`、`accent-on-subtle` | 用于弱强调背景、选中行和徽标；按明暗面板分别检查 |
| `accent-focus-ring` | 根据相邻表面选择焦点提示，必要时增加分隔环，保留项目已有焦点工具入口 |

以 WCAG 2.2 AA 为建议验收基线。[普通文字至少 4.5∶1，大号文字至少 3∶1](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)；[识别可操作控件和状态所需的非文字提示至少 3∶1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)。按规范适用范围处理禁用和装饰性元素。渐变取文字实际覆盖区域中对比度最低的位置，透明色先与底色合成。默认、极浅、极深和高亮黄色样本都需在明暗背景验证。

若参考风格或原生基线未达目标，保留品牌种子，优先修正前景或交互填充并记录视觉差异。修正基线需单独评审，不能直接覆盖旧截图掩盖变化。

### 4.6 规格与密度映射

| 对象 | 原有输入 | 初始映射及边界 |
|---|---|---|
| Button | `xs / small / medium` | 映射为内部 xs / sm / md。原生 24 / 32 / 36px。Ant 默认 md 为 32px，sm 可先验证 24px，xs 保留 24px 视觉高度并以间距、图标和排版区分。试点确认后冻结 |
| Input、Textarea | `small / medium` | 映射至 sm / md。单行用与按钮一致的外部尺寸目标，多行按行高和上下留白计算最小高度 |
| Select | `sm / md` 与菜单 `variant` | 触发器与单行输入对齐。菜单紧凑度独立处理，保留现有默认 compact 变体，避免重复压缩 |
| Switch | 已有各档规格、轨道形状 | 轨道、内缩、滑块、可点击区域分别核对，不套用按钮高度 |
| Table、DataGrid | `sm / md`、局部 `compact` | 局部明确指定时优先，否则继承全局。虚拟行高遵循[第 9.1 节](#grid) |

组件解析参数时先区分未传规格和显式指定，再应用默认值。用户选紧凑时只缩减允许的默认尺寸。显式规格选用对应预设的尺寸表，内容显示和可操作性优先于固定高度。大字号、移动端、中文和图标组合出现裁切时扩大可用空间或降低压缩幅度，保留触控热区。虚拟表格统一调整行高度量，避免单行独自撑高。

<a id="slots"></a>
## 5. 部件标记与状态约定

### 5.1 部件命名

采用 `data-slot="<组件名>-<部件名>"`，根部件可只使用组件名。同一部件跨预设保持同名，优先标记已有节点。保留 React Aria 的 `slot`、自动 ID、标签关系和集合结构。已有 `data-size`、`data-input-size`、`data-variant` 等标记应兼容。

| 组件 | 建议部件名 | 单独可控的视觉 |
|---|---|---|
| Button | `button`、`button-leading-icon`、`button-label`、`button-trailing-icon` | 按钮面、图标、文字间距 |
| Input | `input-field`、`input-label`、`input-control`、`input-element`、`input-description`、`input-error` | 外壳和真实输入区域，标签、提示与错误 |
| Select | `select-trigger`、`select-value`、`select-arrow`、`select-content`、`select-item`、`select-item-indicator` | 触发器、门户中的列表及选中图形 |
| Checkbox / Radio | `checkbox-control`、`checkbox-indicator`、`radio-control`、`radio-dot` | 选中材质、半选符号、内点 |
| Switch | `switch`、`switch-track`、`switch-thumb`、`switch-decoration`、`switch-label` | 轨道、滑块、装饰开关 |
| Tabs | `tabs-list`、`tabs-tab`、`tabs-indicator`、`tabs-panel` | 选项、下划线、计数和内容 |
| Modal | `modal-backdrop`、`modal-dialog`、`modal-header`、`modal-body`、`modal-footer`、`modal-close` | 遮罩、面板和内容间距 |
| Table | 根部件 `table`，现有 `.bui-table` 下的 `th`、`td`、行状态 | 保持集合子组件原有层级，避免包装导致集合失效 |

只为独立的视觉目标设置部件名。不要依赖生成 ID、子节点序号或拼接工具类选择器。对于通过 Portal 渲染的菜单，直接定位内容部件，避免假定它是触发器的 DOM 后代。

### 5.2 状态来源和组合

| 状态 | 首选来源 | 组合规则 |
|---|---|---|
| 悬停、按下 | React Aria 的 `data-hovered`、`data-pressed` 或原生伪类 | 禁用状态阻止悬停和按压反馈 |
| 聚焦、键盘焦点 | `data-focused`、`data-focus-visible`、`:focus-visible`、已有 focus-within 状态 | 键盘焦点单独绘制，与错误态、选中态并存 |
| 选中、临时高亮 | `data-selected`；按需由列表的焦点或悬停状态派生 `data-highlighted` | 选中表示已提交值，高亮表示正在导航的项。两者可以位于不同行 |
| 勾选、半选 | 现有选中状态、`aria-checked`、`data-indeterminate` | 半选图形有独立表达，禁用后仍可辨识 |
| 禁用、只读、错误 | `disabled`、`aria-disabled`、`data-disabled`、`data-readonly`、`data-invalid` 等实际输出 | 只读与禁用分别处理。错误信息和表单关联保持有效 |
| 展开、开关、进入退出 | 已有 `data-expanded`、`data-open`、`data-entering`、`data-exiting` 或 render props | 保留现有动画生命周期，避免重复管理打开状态 |

表中列出可用来源，并非所有组件都输出全部属性。按实际节点确认，缺少时从已有状态派生视觉标记，不额外维护第二份交互状态，不修改 ARIA 语义来满足样式选择器。

### 5.3 共享样式的兼容边界

| 导出或工具 | 已知复用路径 | 验收重点 |
|---|---|---|
| `buttonStyles` | [GridMenuTrigger](components/application/data-grid/data-grid.tsx#L60) 将按钮样式应用到 DropdownTrigger | 不带 button 部件标识仍获得正确高度、图标、边框、禁用和焦点 |
| `inputFieldClassName`、`inputElementClassName` | [ComboBox](components/base/combobox/combobox.tsx#L300)、[TimeField](components/base/time-field/time-field.tsx#L81) | 共享外壳不依赖 Input 专属父节点。分段输入和多选标签不会被固定高度裁切 |
| `MENU_POPOVER_SURFACE`、`MENU_ITEM_ACTIVE` | [菜单公共定义](components/base/dropdown/menu-styles.ts#L8)、Select、ContextMenu、TokenInput | 默认和紧凑布局都继承共享表面。旧 active 调用方保留回退，新场景分别表达高亮和选中 |
| `bg-button-primary` | [聊天发送按钮](components/application/agent-chat/agent-composer.tsx#L148)及其他自绘元素 | 纯色模式同时移除残留渐变和伪元素，圆形等显式业务外观继续有效 |

共享工具负责可独立使用的基础外观，部件选择器只处理特定结构。验证时对照完整组件、单独复用样式的其他节点和调用方显式覆盖。状态组合按属性分别决策。禁用抑制交互反馈，错误优先决定边框，选中保留标记，高亮可修改行底色，键盘焦点环始终单独绘制。

<a id="runtime"></a>
## 6. 外观运行时和偏好迁移

### 6.1 拟议接口

以下为接口草案，仓库尚未实现。首版只注册已提供完整样式的预设。复用现有 [AccentSelection](components/application/theme/accent.ts#L61) 中的预设色名和自定义 `hex` 字段。

```ts
type PresetId = "boardui" | "ant"

interface BoardUIAppearance {
  preset: PresetId
  mode: "light" | "dark" | "system"
  density: "comfortable" | "compact"
  fontSize: "small" | "default" | "large"
  motion: "normal" | "reduced"
  accent: { kind: "default" } | AccentSelection
}
```

M1 用最小切换函数一次更新根属性和有效偏好，无需完整 Provider。后续由可选的 `BoardUIProvider` 和 `useAppearance()` 提供宿主集成。受控字段以宿主明确传入的值为准，用户操作只通知宿主，未确认前不改写该字段或持久化。非受控字段依次取有效存储值、宿主初值（如 `defaultPreset`）、内置默认值。

| 偏好 | 根节点表现 | 默认及处理 |
|---|---|---|
| 风格 | `data-boardui-preset` | `boardui`。未知或未载入的预设回退原生 |
| 明暗 | 保留 `html.dark` 与 `color-scheme` | 区分用户的 `system` 选择和实际 `light/dark`，无历史偏好时沿用现有浅色默认值 |
| 强调色 | 保留 `data-accent` 和 11 级色阶 | 默认由当前预设决定。用户指定颜色后跨风格保留，恢复默认时清除内联覆盖 |
| 密度 | `data-density` | 默认 `comfortable`。优先控制表格、列表与声明支持密度的控件 |
| 字号 | `data-font-size` | 默认 `default`，沿用设置页现有三档 |
| 动效 | `data-motion` | 用户或系统要求减少动画时使用 `reduced` |
| 方向 | 现有 `lang`、`dir` 和 DirectionProvider | 跟随应用语言，切换风格不改变方向 |

### 6.2 单一状态来源和旧偏好迁移

启用动态模式后，Appearance Store 持有一次提交的有效快照。DOM、React 订阅和持久化均从该快照更新。静态模式不启动 Store。用户选择与计算结果分开保存，例如选择 `system` 后，系统变暗只更新解析后的模式。

1. **恢复**　用带版本的 `boardui:appearance:v1` 保存非受控偏好。逐项校验枚举、色名和自定义颜色格式。无效字段回退，其他有效字段保留。存储读写失败时保留本次会话的内存值。
2. **迁移**　仅当新版记录缺失时读取旧键。旧 `boardui:theme-preference` 为 `system` 时优先跟随系统，否则读取 `boardui:theme`。从 `boardui:accent` 读取有效的 `selection`，校验或重新生成色阶。记录损坏时走安全默认值，不反复导入旧数据。
3. **兼容**　新版记录建立后，旧版 `applyTheme`、`applyAccent`、读取函数与[模块缓存](components/application/theme/accent.ts#L264)统一委托给 Store。保留旧事件作为快照变更通知，停用并行写入逻辑。迁移期保留旧键作为回退参考，动态模式只监听新版记录，避免[旧监听器](components/application/theme/theme-toggle.tsx#L190)反向覆盖。旧版页面不承诺与新版实时互通。
4. **同步**　根节点统一注册系统和存储监听。当前标签页直接通知订阅者；其他标签页收到更新后读取最新有效记录，忽略相同快照，不重复写回。约定整份记录以最后一次成功写入为准。卸载时清理监听。设置页关闭后系统偏好仍应生效。
5. **提交**　同一操作修改多个字段时先合并、校验和推导，再一次提交。动画只负责表现。快速切换时合并到最后一次有效请求，废弃过期动画的完成回调，不允许[过渡进行时直接返回](components/application/theme/theme-toggle.tsx#L149)导致最后一次选择丢失。
6. **重置**　单独重置品牌色时清除根节点内联色阶和标记，让当前预设接管。全量重置写入有效的新版默认记录，保留宿主受控值。验证刷新后不会重新导入旧选择。

**迁移陷阱**　[当前 isDefault](components/application/theme/accent.ts#L182) 会把蓝色当成默认色并删除存储。旧数据无法识别曾经主动选择的蓝色，缺失记录按默认处理。新配置必须区分 `{ kind: "default" }` 和 `{ kind: "preset", hue: "blue" }`。验证时先选择蓝色，再切到默认主色不同的测试预设，最后单独恢复默认色。

<a id="hydration"></a>
### 6.3 服务端渲染、首屏恢复和水合

| 环节 | 数据来源及边界 | 验证要求 |
|---|---|---|
| 服务端输出 | 使用宿主提供的可序列化初值或固定默认快照。若已有 Cookie 或服务端配置，传递同一快照；无须为试点新增后端 | 不依赖 localStorage，不因预设分叉组件树、列表顺序或 ID |
| 浏览器首次绘制前 | 扩展[现有初始化入口](app/layout.tsx#L38)，按受控字段、有效存储和默认值决定根属性与色阶。与 Store 共用解析规则和测试输入 | 首屏样式匹配有效偏好。脚本只更新表现，不提前修改 React 负责的文本及结构 |
| React 水合 | 若沿用 [useSyncExternalStore](components/application/theme/theme-toggle.tsx#L204)，服务端和水合阶段使用相同的 `getServerSnapshot`，客户端快照在内容未变时保持引用稳定 | 不用服务端默认值覆盖已恢复的 DOM。水合完成后统一同步设置控件、订阅者及依赖实际布局的测量 |
| 启动期间发生变化 | 挂接订阅后复查系统模式和存储值，按同一规则合并，移除弹窗挂载时的重复恢复 | 验证系统在加载中变暗、旧预设失效、禁用存储及宿主覆盖本地偏好 |

参考 [React 对服务端快照的约定](https://react.dev/reference/react/useSyncExternalStore)。水合验收同时检查首帧、交互可用后的状态以及控制台；不能仅凭页面最终颜色正确或压制警告判断通过。

### 6.4 动效和卸载时序

- 为颜色反馈、按压、浮层、指示器建立少量共享时长与缓动语义。CSS、Motion、View Transition 和 JS 清理逻辑读取同一有效偏好。将直接读取系统媒体查询的组件纳入清单。
- [SettingsModal](components/application/settings/settings-modal.tsx#L240) 目前延迟 320ms 卸载。改变视觉时长后优先使用负责该过渡的完成或取消回调，过滤子元素事件。兜底计时由同一时长推导，重新打开即取消旧清理任务。
- 验证快速开关、连续切换、动画取消、零时长和系统临时开启减少动画。每次关闭只执行一次清理，遮罩、滚动锁、焦点恢复和临时样式均回到正确状态。

<a id="pilot"></a>
## 7. M1 试点实施清单

在同一个可操作的“项目设置”表单里验证 BoardUI 与 Ant 双向切换。切换前后复用同一份业务 JSX，保留 React Aria、原有组件 API、用户输入与弹层状态。用独立样例验证组件可以按需复制，再用少量 Minimal 覆盖检验新增风格的成本。

### 7.1 实施顺序与人日

| 编号 | 工作 | 交付物与检查点 | 人日 |
|---|---|---|---:|
| M1-01 | [原生基线与独立样例](#pilot-baseline) | 可操作页面、截图、计算样式、依赖清单和改造前问题记录 | 2～4 |
| M1-02 | [核心样式与静态预设](#pilot-foundation) | 核心入口、公共变量、Ant 覆盖，验证无根属性时的原生回退 | 1.5～2.5 |
| M1-03 | [最小外观运行时](#pilot-runtime) | 根属性切换、偏好恢复、首屏及退出试点时的还原 | 1.5～2.5 |
| M1-04 | [Button、Input、Select](#pilot-controls) | 首批静态和动态样例通过，检查独立交付与共享调用方 | 1.5～2.5 |
| M1-05 | [Checkbox、Radio、Switch](#pilot-selection) | 选中、半选、尺寸、形状和双向布局验证 | 1～1.5 |
| M1-06 | [Tabs、Modal](#pilot-overlay) | 重新测量、嵌套弹层、滚动和焦点恢复 | 1.5～2 |
| M1-07 | [联合验收与复估](#pilot-acceptance) | 生产构建记录、回归结果、第三种风格试验和遗留风险 | 1～2 |
| **合计** | **M1 技术试点** | **基线 2～4，基础设施 3～5，组件 4～6，联合回归及文档 1～2** | **10～17** |

各组件的状态自测计在所属步骤。M1-07 只计算跨组件验证和交接，以上人日已包含在[第 10 节累计预算](#effort)中。首次排期可按 14 人日安排，在 M1-04 复核抽象和耗时。完整受控 Provider、跨标签页同步、全局密度与字号、正式设置页入口及应用模板均放到后续阶段。

<a id="pilot-files"></a>
### 7.2 文件清单与修改边界

以下路径均相对仓库根目录。带链接的是基线已有文件，拟新增路径仅为开发建议。先按职责拆分，在同一文件内即可表达的少量规则可以合并。

**拟新增文件**

| 路径 | 步骤 | 用途 |
|---|---|---|
| `app/style-pilot/page.tsx` | 01 | 开发或专用测试构建的路由入口，控制可用范围 |
| `components/application/docs/style-pilot.tsx` | 01、03 | 真实尺寸的客户端表单、测试数据和最小切换控件 |
| `tests/appearance/README.md`、`tests/appearance/fixtures/` | 01、07 | 记录环境、依赖清单、独立样例生成步骤、截图与测量结果 |
| `styles/core.css`、`styles/tokens/controls.css` | 02 | 共享 CSS 入口和控件语义变量 |
| `styles/presets/ant/index.css` | 02、04～06 | 按根属性限定 Ant 覆盖，逐组补齐状态和深色差异 |
| `styles/presets/ant/preset.ts`（可选） | 02 | 需要程序读取时才单列 ID、名称、版本和覆盖范围 |
| `components/foundations/appearance/preferences.ts` | 03 | 最小偏好类型、校验、旧键读取及回退 |
| `components/foundations/appearance/bootstrap.ts`、`components/foundations/appearance/apply.ts` | 03 | 分别负责首帧恢复和运行时应用，共用解析规则 |
| `styles/components/button.css`、`styles/components/form-controls.css` | 04 | 按钮、输入框与选择器的部件及复合状态 |
| `styles/components/selection-controls.css` | 05 | 复选、单选和开关的图形、几何和动效 |
| `styles/components/navigation-overlay.css` | 06 | 标签指示器、弹窗表面及过渡 |
| `tests/appearance/appearance.spec.ts`（建议） | 04～07 | 在选定的测试工具中复用切换、焦点、嵌套弹层和回切脚本 |

**现有文件按影响分类**

| 处理方式 | 文件与职责 |
|---|---|
| 预计直接调整 3 个入口 | [globals.css](styles/globals.css)、[theme.css](styles/theme.css)、[layout.tsx](app/layout.tsx#L38) 分别负责共享导入、变量与首屏 |
| 预计直接调整 10 个组件相关文件 | [Button](components/base/buttons/button.tsx)、[Input](components/base/input/input.tsx)、[Select](components/base/select/select.tsx)、[菜单规则](components/base/dropdown/menu-styles.ts)、[Checkbox](components/base/checkbox/checkbox.tsx)、[CheckboxGlyph](components/base/checkbox/checkbox-glyph.tsx)、[Radio](components/base/radio/radio.tsx)、[Switch](components/base/switch/switch.tsx)、[Tabs](components/base/tabs/tabs.tsx)、[Modal](components/base/modal/modal.tsx) |
| 缺少独立部件时才调整 | [Label](components/base/input/label.tsx)、[HintText](components/base/input/hint-text.tsx)、[CloseButton](components/base/buttons/close-button.tsx) |
| 排版或类名冲突时才调整 | [typography.css](styles/typography.css)、[cx.ts](utils/cx.ts)。先复用现有组合排版和合并规则 |
| 优先复用，检查重复写入 | [accent.ts](components/application/theme/accent.ts)、[theme-toggle.tsx](components/application/theme/theme-toggle.tsx)、[use-accent-selection.ts](components/application/theme/use-accent-selection.ts)、[SettingsAppearance](components/application/settings/settings-appearance.tsx)、[SettingsModal](components/application/settings/settings-modal.tsx#L189) |
| 先做依赖验证 | [Spinner](components/base/spinner/spinner.tsx)、[Chevrons](components/foundations/icons/chevrons.tsx)、[ScrollFade](components/foundations/scroll-fade/scroll-fade.tsx)、[DirectionProvider](components/foundations/direction/direction.tsx)、[方向图标](utils/directional-icon.ts)、[外部按压关闭](utils/use-dismiss-on-outside-press.ts) |

<a id="pilot-baseline"></a>
### 7.3 M1-01 建立基线和可复制样例

1. **准备页面。** 在 `/style-pilot` 以 100% 缩放展示真实尺寸的表单，避免预览卡片的缩放和裁切。仅在开发或专用测试环境启用，不加入正式导航。记录提交号、浏览器、窗口尺寸、设备像素比、字体加载状态和语言方向。
2. **设置可复现的数据。** Tabs 分为基本信息和通知。项目名用 Input，包含标签、提示、必填错误和只读示例。角色 Select 放入长文本、禁用项和足够触发滚动的选项。用 Radio 选择访问范围，Checkbox 展示全选及半选，Switch 控制通知。保存按钮打开确认 Modal，弹窗内放第二个 Select 选择生效范围。
3. **分开验证状态。** 业务草稿放在 TabPanel 之上的页面状态中，另保留一个非受控输入框。记录节点引用、焦点、选区、已选值和事件次数，防止受控值回填掩盖节点重建。数据只在样例内保存，不提交到后端。
4. **先录原生结果。** 在任何样式改动前，分别记录浅色、深色、LTR、RTL、键盘焦点、悬停、按下、错误和禁用状态。截图同时记录高度、圆角、边框、阴影、字号、行高、间距及弹层位置。标记已有缺陷，回切时使用相同输入和视口比对。
5. **隔离复制验证。** 按下表准备干净的 React + Tailwind CSS v4 宿主。将样例生成到主仓库扫描范围之外，只让 Tailwind 扫描交付的文件。先记下改造前缺项，M1-02 补上核心样式，M1-04 再生产构建首批组件。

按基线静态导入去重，前三个入口连同传递依赖共 **11 个本地 TS/TSX 文件**，全部八个入口共 **20 个**。计数包含入口和类型导入，不包含验证页面、CSS、宿主配置、外部包或反向调用方。以后新增依赖要同步更新清单。

| 文件组 | 路径（同目录文件用花括号列出） | 个数 |
|---|---|---:|
| 首批入口 | `components/base/buttons/button.tsx`、`components/base/input/input.tsx`、`components/base/select/select.tsx` | 3 |
| 表单与菜单 | `components/base/input/{label,hint-text}.tsx`、`components/base/dropdown/menu-styles.ts` | 3 |
| 图标和滚动 | `components/foundations/icons/chevrons.tsx`、`components/foundations/scroll-fade/scroll-fade.tsx` | 2 |
| 通用工具 | `utils/{cx,directional-icon,use-dismiss-on-outside-press}.ts` | 3 |
| 其余五个入口及复选图形 | `components/base/checkbox/{checkbox,checkbox-glyph}.tsx`、`components/base/radio/radio.tsx`、`components/base/switch/switch.tsx`、`components/base/tabs/tabs.tsx`、`components/base/modal/modal.tsx` | 6 |
| 其余依赖 | `components/base/buttons/close-button.tsx`、`components/base/spinner/spinner.tsx`、`components/foundations/direction/direction.tsx` | 3 |

宿主还需提供 React、React DOM、React Aria Components、`@remixicon/react`、`tailwind-merge`、Tailwind v4 构建配置、`@/` 别名和挂载入口。前三个组件的独立宿主另加 DirectionProvider，显式传入 locale 并匹配 HTML 的 `lang` 和 `dir`。方向上下文与可选的外观 Provider 各自独立。

<a id="pilot-foundation"></a>
### 7.4 M1-02 提取核心样式，先验证静态预设

1. **拆入口。** 让 [globals.css](styles/globals.css#L1) 通过 `core.css` 复用 Tailwind、主题、组合排版、方向与明暗变体、必要的[阴影工具](styles/globals.css#L124)及控件规则。页面专属 CSS 留在应用入口。检查重复导入、[字体回退](styles/theme.css#L53)和[移动端输入字号](styles/globals.css#L210)。
2. **按使用点提取变量。** 先记录现有规格，按[第 4 节](#tokens)建立尺寸、圆角、内边距、图标间距、边框、阴影和动效。中号控件可读 `--bui-control-height-md`，按钮圆角先读 `--bui-button-radius`，再回退到 `--bui-control-radius`。保留不同组件的原生差异，不改全局 `--spacing`，不硬设多行输入的总高度。
3. **验证覆盖顺序。** 原生值无属性即生效，Ant 覆盖限定在 `html[data-boardui-preset="ant"]`，深色差异再匹配同一根元素的 `.dark`。检查已有未分层的 `:root` 和 `.dark` 是否压过预设层。对照生产 CSS 与计算值，确认显式规格、业务类名和 `cx()` 仍有效。
4. **建立静态探针。** 在独立样例中分别省略根属性、显式选择 BoardUI、静态指定 Ant。用样例测量元素先验证变量，组件接入后替换为真实控件。核对无存储、无外观 Provider、无站点字体时仍有有效值，其他页面尺寸不变。

<a id="pilot-runtime"></a>
### 7.5 M1-03 接通切换、冷启动与退出

1. **偏好解析。** 从[第 6 节接口](#runtime)只取 `preset`、`mode`、`accent`，沿用结构化品牌色选择。按第 6.2 节区分新版缺失、字段损坏、旧配置和存储不可用。用同一组输入验证首屏与运行时的解析结果，明确测试主动选择蓝色、恢复默认色和未知预设回退。
2. **隔离试点。** 优先使用单独测试来源或浏览器配置验证 `boardui:appearance:v1`。与正式页面同源时用试点专属键，旧键仅作读取样本。根布局的首屏逻辑只对已启用的试点路由生效，未完成的 Ant 样式不对全站开放。
3. **首帧与水合。** 从 [layout.tsx](app/layout.tsx#L38) 的现有初始化入口接入，绘制前同步预设、实际明暗、`color-scheme`、`data-accent` 和 11 级色阶。保持服务端与水合阶段的结构一致，再同步控件显示。分别记录冷启动、刷新、站内进入和返回时的根属性与控制台结果。
4. **运行中切换。** 由同一个应用入口合并并校验变更，复用现有色阶计算。基础模块只依赖纯函数，现有应用入口负责适配旧调用。检查主题按钮、设置弹窗挂载及缓存恢复是否二次覆盖。切换不设置新的 React `key`，不修改方向和表单状态。
5. **离开时还原。** 进入前记录宿主原有属性与内联色阶，离开时取消试点订阅、清除临时状态并恢复宿主的有效外观。验证从试点返回普通页面、刷新普通页面和再次进入试点三条路径。

<a id="pilot-controls"></a>
### 7.6 M1-04～06 八组件适配与逐项验收

按[第 5 节部件命名](#slots)标记现有节点，优先保留 DOM 层级与 React Aria 行为。下面每项都要完成原生 → Ant → 原生回切。

| 顺序 | 源码入口 | 试点工作 | 通过条件 |
|---|---|---|---|
| 1 | [Button](components/base/buttons/button.tsx#L95) · [IconButton](components/base/buttons/icon-button.tsx) | 抽取规格、图标、标签、填充及按压动效，保留 `buttonStyles` 导出 | 同一主按钮原生 36/10、Ant 32/6（高度/圆角，px），纯图标按钮保持正方形；禁用、链接、危险态正确 |
| 2 | [Input](components/base/input/input.tsx#L134) | 拆分 field 与 element，统一普通和带 addon 高度，检查共享 `inputFieldClassName` | 默认、聚焦、错误、只读、禁用有清晰差异；加边框不改变外部高度，切换时保留输入 |
| 3 | [Select](components/base/select/select.tsx#L131) · [菜单样式](components/base/dropdown/menu-styles.ts) | 同步适配触发器和列表，分开[高亮与选中](components/base/select/select.tsx#L247) | 方向键移动高亮不改变已选值；菜单打开时切换风格，位置及滚动正确 |
| 4 | [CheckboxGlyph](components/base/checkbox/checkbox-glyph.tsx#L39) | 独立定义框体、图形、填充和阴影 | 全选、半选、禁用和键盘焦点可辨识，卡片版本同步受益 |
| 5 | [Radio](components/base/radio/radio.tsx#L37) | 处理边框、渐变、内阴影和圆点 | 两档尺寸均居中，组内方向键和禁用行为不变 |
| 6 | [Switch](components/base/switch/switch.tsx#L39) | 将轨道、滑块和内部装饰分开；位移按轨道可用宽度、滑块宽度和两端内缩共同计算 | 全部尺寸、两种形状和 RTL 下均不越界；预设可隐藏浮雕 |
| 7 | [Tabs](components/base/tabs/tabs.tsx#L76) | 将指示器和计数徽标独立表达，复用测量逻辑 | 改变字体和间距后指示器对应当前项；仅位置改变时也能更新 |
| 8 | [Modal](components/base/modal/modal.tsx#L67) | 调整遮罩、面板、标题、关闭按钮、过渡和滚动表面 | 弹窗内再打开 Select，切换风格后两层都更新；Escape 逐层关闭并恢复焦点 |

#### M1-04 第一批组件与架构检查点

1. **Button。** 从尺寸映射切入，将高度、圆角、水平内边距和图标间距接到变量。依次核对[按压效果](styles/theme.css#L968)、[主按钮工具](styles/theme.css#L992)、[危险态](styles/theme.css#L1027)及悬停伪元素。Ant 纯色同时关闭渐变和多余装饰。测试主次按钮、加载、禁用、链接、[IconButton](components/base/buttons/icon-button.tsx)及自定义类名。单独调用 `buttonStyles`，回归 [GridMenuTrigger](components/application/data-grid/data-grid.tsx#L60) 和复用背景工具的[聊天发送按钮](components/application/agent-chat/agent-composer.tsx#L148)。
2. **Input。** 先处理[真实输入元素](components/base/input/input.tsx#L175)与[共享外壳](components/base/input/input.tsx#L189)，再处理标签、前后图标、addon、操作按钮和错误提示。比较普通与带 addon 的同规格外高，检查聚焦或报错时不跳动。分别用受控与非受控输入验证节点身份、ref、中文输入、光标、选区和值。抽查 [ComboBox](components/base/combobox/combobox.tsx#L300) 与 [TimeField](components/base/time-field/time-field.tsx#L81) 的共享外壳。
3. **Select。** 从触发器、值、占位符、箭头延伸到 Portal 中的表面、列表项和选中标记。分别检查悬停、键盘高亮、已选、高亮且已选、禁用五种状态。保持旧 `MENU_ITEM_ACTIVE` 调用方兼容，回归 [ContextMenu](components/base/context-menu/context-menu.tsx)、[TokenInput](components/base/token-input/token-input.tsx) 和 Dropdown。打开长列表滚动后切换，检查触发器宽度、弹层锚点、滚动位置、顶部渐隐和外部按压关闭。

**继续条件**　用前三个组件跑通[三种交付方式](#distribution)。在菜单打开时切换，确认无额外选择回调。若独立样例依赖设置页、生产样式缺失、原生回切发生漂移或多个组件都需要按风格 ID 分支，先修复共享入口和变量，再扩大范围。记录首批实际人日和新增部件数。

<a id="pilot-selection"></a>
#### M1-05 选择类控件

- **Checkbox。** 控件负责标签和焦点，Glyph 负责框体、边框、勾与半选图形。覆盖未选、选中、半选及各自禁用态，检查键盘空格切换、点击标签及 [CheckboxCard](components/base/checkbox/checkbox-card.tsx)。
- **Radio。** 分离外圈、内点、内阴影和渐变，复核 `sm`、`md` 两档在两套预设下的同心度。确认组内方向键跳过禁用项，抽查 [RadioCard](components/base/radio/radio-card.tsx) 和[设置页直接使用的 RadioDot](components/application/settings/settings-appearance.tsx#L166)。
- **Switch。** 轨道内宽扣除边框后，滑块行程取内宽减滑块宽度、起始内缩和结束内缩。按逻辑起点定位，RTL 镜像移动，避免重复扣除内边距。覆盖 3 档尺寸 × 2 种形状 × 2 个方向 × 开关 2 态 × 2 套预设，共 48 个基础组合。另抽查禁用、焦点、深色、系统减少动效和 [SwitchCard](components/base/switch/switch-card.tsx)。

<a id="pilot-overlay"></a>
#### M1-06 布局测量和嵌套弹层

- **Tabs。** 保留现有选中项位置与宽度测量，分别调整字体、间距、指示器和徽标。构造只改变前一项宽度或间距、当前项宽度不变的样例。确认布局生效后重新测量，必要时补充布局变化触发点，避免依赖必装的外观运行时。复核字体加载、RTL、键盘选中和面板内草稿。
- **Modal。** 依次适配遮罩、面板、标题、关闭按钮、正文滚动、页脚和过渡。测试保存按钮打开弹窗 → 展开内部 Select → 通过测试驱动切换 → 第一次 Escape 关闭列表并返回触发器 → 第二次 Escape 关闭弹窗并返回保存按钮。检查两层同时换肤、焦点限制、滚动锁与动画清理，抽查 AlertDialog 以及[复用 Modal 子部件的 Drawer](components/base/drawer/drawer.tsx#L137)。

<a id="pilot-acceptance"></a>
### 7.7 M1-07 联合验收与退出条件

先在固定环境用 `npm run typecheck` 和 `npm run build` 检查主项目，再单独构建独立样例。在专用测试构建中开启试点，同时核对正式构建没有公开试点入口。浏览器验证按 [AGENTS.md](AGENTS.md) 执行。以下均为待执行项，结果需记录构建版本、输入、期望值、实测值、证据和未解决问题。

- [ ] **记录原生基线**　固定同一表单的浅色、深色、键盘操作及错误状态，保存截图与主要控件计算值。
- [ ] **接通运行时**　先验证无配置、旧配置、无存储三种启动路径，确认现有业务调用无需改写。
- [ ] **独立交付**　按[第 3.3 节](#distribution)验证无外观 Provider 的原生和固定 Ant 样例，生产构建中无缺失变量，单独复用共享工具仍有效。
- [ ] **颜色与启动**　检查浅色品牌、焦点和文字对比度。对照冷启动与刷新时的首帧、水合快照及最终设置值。
- [ ] **数据风险预演**　按[第 9.1 节](#grid)推演行高 44px → 36px。记录为何滚动位置从 4400px 调整到 3600px 才能保持首行 100，以及如何保护第 104 行的草稿。M1 只记录方案，DataGrid 实际改造与实测排在 M3。
- [ ] **完成两套外观**　按表中顺序适配。每完成一组，回切原生并核对共享调用方。
- [ ] **验证运行中切换**　M1 通过测试驱动请求切换，不点击其他控件抢走焦点。确认输入值、光标、Tab、弹层及选中项保持。P1 增加跨标签页、快速切换和受控模式。
- [ ] **检验扩展性**　仅用少量 Minimal 变量调整按钮、输入框和开关。若必须增加每个组件的预设判断，先定位缺失的语义变量或部件入口。
- [ ] **更新剩余估算**　记录每个组件的实际耗时、共享收益和未解决问题。试点通过后再安排全量适配。

**建议提交顺序与回退**

| 批次 | 可独立审查的提交 | 检查或回退方式 |
|---|---|---|
| 01～03 | 原生基线与样例 → 核心入口与变量 → 静态 Ant 预设 | 未设置属性时与原生基线比对。停用预设导入后仍可独立使用 |
| 04 | 最小运行时和首屏初始化 | 失败时关闭试点入口、恢复原根属性，保留旧键及静态样例 |
| 05～07 | Button → Input → Select 与共享菜单，逐项提交 | 首批通过后再扩展。回退共享规则前先检查依赖该规则的后续提交 |
| 08～10 | 选择类控件 → Tabs → Modal 与嵌套 Select | 每组独立回切并抽查共享调用方，定位问题时按依赖反序撤回 |
| 11 | 联合验收、Minimal 试验记录、实际人日与后续复估 | 保留可重放脚本和基线，临时覆盖不进入正式预设清单 |

出现输入丢失、焦点错误、弹层无法关闭、独立样例依赖站点、首屏偏好被覆盖或原生严重回归时，先停止扩大范围，按[第 11 节](#qa)处理。通过后才能把同一组样例扩展到 M1b。

### 7.8 M1b 后台组合验收

在不裁切的真实尺寸样例中组合筛选表单、Dropdown、普通 Table、Pagination 和编辑 Modal。验证筛选结果、分页、错误提示、嵌套弹层和返回焦点。至少有一个触发器独立复用 `buttonStyles`。记录共享规则在多组件同时出现时的冲突，未解决的交互或无障碍问题应先修复。这里不替代 M3 的真实模板和虚拟表格验收。

<a id="base"></a>
## 8. M2 基础组件全量清单

分组按 [components/base](components/base/) 的目录统计。TSX 数不含共享的 `.ts` 文件，工作量含共享样式、原生兼容、Ant 风格和组内自测。试点已完成的工作计入所属分组。

| 组 | 目录 | 目录数 | TSX 数 | 人日 |
|---|---|---:|---:|---:|
| A 按钮和表单 | `buttons`、`input`、`textarea`、`number-field`、`search-field`、`time-field` | 6 | 12 | 5～8 |
| B 选择与切换 | `checkbox`、`radio`、`switch`、`slider`、`segmented-control`、`tabs` | 6 | 11 | 3～5 |
| C 菜单与选择器 | `dropdown`、`select`、`context-menu`、`combobox`、`command-palette` | 5 | 5 | 3～5 |
| D 浮层与反馈 | `modal`、`drawer`、`popover`、`tooltip`、`notification`、`toast` | 6 | 6 | 3～5 |
| E 复杂输入 | `date-picker`、`color-picker`、`input-otp`、`token-input`、`file-upload` | 5 | 9 | 4～8 |
| F 表格与导航 | `table`、`pagination`、`tree-view` | 3 | 3 | 2～4 |
| G 其他基础组件 | `accordion`、`announcement`、`avatar`、`badges`、`breadcrumb`、`carousel`、`divider`、`kbd`、`meter`、`progress`、`skeleton`、`social-button`、`spinner`、`tag-group` | 14 | 17 | 2～4 |
| **合计** | **七组** | **45** | **63** | **22～39** |

### 8.1 每组需要单独核对的行为

**A 组**　按钮目录和输入框目录分别被 46、24 个其他源码文件直接引用。保留 `ButtonLink`、图标按钮及 `buttonStyles`。检查[按钮组](components/base/buttons/button-group.tsx)接缝与分隔线。[Textarea](components/base/textarea/textarea.tsx#L76) 有独立外壳，需与 Input 共用填充、焦点和错误语义。数字步进、搜索清空和时间分段保留原有事件。

**B 组**　同步处理卡片式勾选控件和 pill tabs。检查 [Slider](components/base/slider/slider.tsx#L93) 的填充、轨道以及拖动提示，避免改变拖动坐标。[SegmentedControl](components/base/segmented-control/segmented-control.tsx#L58) 使用实测位置，复用 Tabs 的重算验证方法。

**C 组**　先改共享菜单表面、行和紧凑样式，再复核各调用处的局部间距。[ComboBox](components/base/combobox/combobox.tsx#L278) 保留输入、多选标签和集合上下文。覆盖搜索无结果、分组、子菜单、禁用和长列表。保持 Select 现有外部点击与触发器关闭逻辑。

**D 组**　保留 React Aria 的触发、焦点恢复、滚动锁定及退出生命周期。确认 [ContextMenu](components/base/context-menu/context-menu.tsx#L237) 和 [Notification](components/base/notification/notification.tsx#L370) 挂到 body 后仍继承全局风格；自定义门户继续传递方向。验证 Drawer 方向、Tooltip 箭头、Toast 堆叠和减少动画。

**E 组**　[日期共享部件](components/base/date-picker/shared.tsx#L80) 覆盖单日、范围头尾、跨周及双月。ColorPicker 保留颜色值本身，InputOTP 保持数字 LTR。[TokenInput](components/base/token-input/token-input.tsx#L714) 仅调整外壳、Token 和候选菜单，保留编辑模型、输入法、光标、粘贴、撤销重做。FileUpload 覆盖拖入、进度、错误与完成。

**F 组**　从 [globals.css](styles/globals.css#L729) 修改表头、行高、边线和紧凑态。[Table](components/base/table/table.tsx#L221) 继续导出 React Aria 集合子组件。Pagination 检查窄容器溢出和当前页。[TreeView](components/base/tree-view/tree-view.tsx#L217) 保留集合渲染和动画；缩进行距变化时检查连接线、展开按钮、RTL 和键盘导航。

**G 组**　按导航、内容、反馈分批验证。检查头像和徽标尺寸、标签删除、折叠动画、轮播定位、骨架屏明暗和加载动画。SocialButton 保留第三方品牌标识约束，图表、状态和实际内容颜色不随交互强调色一并替换。

<a id="apps"></a>
## 9. M3 应用页面与模板

应用层 85 个 TSX 文件中，Settings 29 个、Docs 24 个、Dashboard 7 个、Agent Chat 5 个、App Shell 4 个、Medical 3 个、Auth / Landing / Notification Center 各 2 个、其余 7 个。逐项检查样式覆盖，已正确继承基础组件的文件无需改动。

| 工作包 | 主要入口与任务 | 人日 |
|---|---|---:|
| 设置页 | [SettingsAppearance](components/application/settings/settings-appearance.tsx#L241) 增加风格选择、恢复默认；绑定已有密度、字号、动效、系统主题。核对预览图与实际设置一致 | 2～3 |
| Dashboard 与 App Shell | [侧边栏](components/application/dashboard/dashboard-sidebar.tsx#L451)、导航项、用户菜单、卡片和 Shell 共享表面、行距和状态色 | 1～3 |
| DataGrid 与 DataTable | 高风险工作包。密度继承、虚拟滚动与草稿保护、失焦提交、骨架屏和紧凑表格对齐 | 4～7 |
| Chat、Auth 和其他业务组合 | [发送按钮](components/application/agent-chat/agent-composer.tsx#L148)、消息、认证、通知中心和医疗等模板区分装饰与业务约束 | 2～3 |
| Docs、预览与展示页面 | 更新组件示例、缺失状态和截图基线，分清演示性材质与通用组件样式 | 1～2 |
| **合计** | **应用层** | **10～18** |

<a id="grid"></a>
### 9.1 密度和虚拟表格

[DataGrid](components/application/data-grid/data-grid.tsx#L186) 的 `compact` 与 [DataTable](components/application/data-table/data-table.tsx#L326) 的 `size` 各自维护。建议两者默认继承全局密度，用户主动指定表格规格后在当前表格生效，提供“跟随全局”以清除覆盖。避免将已显式的小号控件再次压缩。

DataGrid 当前普通行高 44px、紧凑行高 36px。行高参与[可见区间](components/application/data-grid/data-grid.tsx#L236)、滚动定位、[键盘翻页](components/application/data-grid/data-grid.tsx#L381)及[行位置和总高度](components/application/data-grid/data-grid.tsx#L540)。实施时需保持同一尺寸来源。

**现有冲突。** [密度菜单](components/application/data-grid/data-grid.tsx#L499)调用 [resetScroll](components/application/data-grid/data-grid.tsx#L267)，会回到顶部并清空编辑和错误状态。[GridEditor](components/application/data-grid/data-grid.tsx#L139)在组件内部保存草稿，文本框[失焦时提交](components/application/data-grid/data-grid.tsx#L163)。如果先改变行高、再恢复滚动位置，中间一次渲染就可能卸载编辑器。

**最小复现场景。** 用[可编辑示例](components/application/docs/examples/data-grid-example.tsx#L47)准备至少 200 行，视口高 396px，前后各预渲染 4 行。编辑零基索引 104 的文本单元格，保留未提交草稿。下表按源码公式推演，首尾索引均包含，尚未实机验证。

| 阶段 | 行高 | 滚动位置 | 渲染索引范围 | 编辑行 |
|---|---:|---:|---|---|
| 切换前 | 44px | 4400px | 96～112 | 在范围内 |
| 仅更新行高的危险中间态 | 36px | 4400px | 118～137 | 离开范围 |
| 保持首行索引 100 后 | 36px | 3600px | 96～114 | 在范围内 |

**实施顺序**

1. 将布局变化与业务重置分开。外观变化不调用清空编辑的重置路径。由预设和有效密度解析统一行高，供虚拟范围、行内联高度和 CSS 使用。测量时只读独立基准行，避免在滚动回调中反复读取布局。
2. 在旧布局记录首条可见行 ID、行内偏移和编辑位置。先用新行高推导目标滚动位置与渲染范围，再一起更新布局。偏移限制在新行内，滚动值限制在新内容范围。锚点行不存在时回退至最近可见行。防止旧滚动事件覆盖新锚点。
3. 草稿按稳定行 ID 与列键保存在虚拟行之外，或在编辑期间固定保留该行。输入法组合中不得随意重建输入节点，必要时推迟尺寸变更。区分布局导致的焦点变化与用户主动完成输入，不能一概禁用 blur 提交。程序触发切换时，数据回调、提交和新增撤销记录次数均应为零；用户明确提交一次只产生一次编辑。
4. 保留[单元格编辑器](components/application/data-grid/data-grid.tsx#L157)无边框、透明且填满单元格的布局要求。复查[搜索框](components/application/data-table/data-table.tsx#L538)胶囊圆角等装饰性覆盖，按产品意图决定是否改为跟随预设。
5. 双向切换普通与紧凑密度，覆盖滚动中间、首末行、分页键、错误态、中文组合输入、有效提交、Escape 取消及撤销。核对选区、排序、光标和草稿内容。单独验证用户点击密度菜单触发的真实失焦，不将正常业务提交误判为程序触发。

<a id="effort"></a>
## 10. 工作量与排期依据

按熟悉本项目、React 和 Tailwind 的工程师投入估算，单位为人日。当前为静态分析结果，尚无试点实测数据。团队人数、评审周期和并行依赖影响日历工期，不按人日直接推算交付日期。

| 工作项 | 估算 | 计入内容 |
|---|---:|---|
| 原生基线和覆盖清单 | 2～4 | 代表场景、参考值、共享调用方、干净样例和测试入口 |
| 公共基础设施 | 5～8 | 变量与风格包、可读性、独立样式入口、偏好同步、首屏和旧接口 |
| 基础组件 A～G | 22～39 | 第 8 节七组。含原生整理、Ant 适配、共享调用、动效、部件与组内自测 |
| 应用模板 | 10～18 | 第 9 节五个工作包，含 DataGrid 草稿保护及 DataTable 适配 4～7 |
| 联合回归与文档 | 6～10 | 基础自动化和视觉 2～3、交互与状态 1～2、RTL / 对比度 / 移动端 1～2、构建及独立分发 1～2、交接 1 |
| **合计** | **45～79** | **完整双风格版本** |

本次复核将共享样式和独立交付验证、极端品牌色、首屏与跨标签一致性、动效生命周期、虚拟表格草稿保护及基础自动化纳入估算。组件组内自测负责本组状态，联合回归负责跨组行为和发布构建。各阶段复用相同样例和记录。

**按交付点拆解累计人日**

M1 的逐步估算及交付条件见[第 7.1 节](#pilot)。M1-01 对应基线，M1-02～03 对应基础设施，M1-04～06 对应基础组件，M1-07 对应回归与文档。

| 交付点 | 基线 | 基础设施 | 基础组件 | 应用模板 | 回归与文档 | 累计人日 |
|---|---:|---:|---:|---:|---:|---:|
| M1 技术试点 | 2～4 | 3～5 | 4～6 | 0 | 1～2 | 10～17 |
| M1b 核心后台场景 | 2～4 | 4～7 | 11～19 | 0 | 3～5 | 20～35 |
| M2 基础组件库 | 2～4 | 5～8 | 22～39 | 0 | 6～10 | 35～61 |
| M3 完整双风格版本 | 2～4 | 5～8 | 22～39 | 10～18 | 6～10 | 45～79 |

- M1、M1b 使用示例和测试数据，已做完的组件工作计入 A～G。M2 具备基础库回归能力。M3 的页面级验证计入应用工作包，复用已有回归套件。若独立发版需要重复执行完整验收，另行评估增量。
- **校准节点**　M1 记录实际人日、每组复用比例和例外规则数量，复估剩余任务。M1b 复核跨组件冲突；进入 M3 前用真实可编辑表格复核高风险工作包。样例缺失、特殊结构、跨版本兼容和未记录的外部覆盖可能增加投入。
- **未计入**　完整测试平台、外部 CLI 或注册表发布、全面更换交互库、同屏多风格、专属交互复刻、额外正式预设和外部产品集成。

### 10.1 后续新增风格的增量参考

| 候选方向 | 预估人日 | 主要变量 |
|---|---:|---|
| 企业品牌色及基础尺寸 | 1～3 | 已有预设的参数调整 |
| Ant 企业定制 | 2～5 | 品牌与局部组件差异 |
| Minimal | 3～6 | 扁平填充、少装饰、排版和边线 |
| Semi | 5～10 | 密度、行状态、控件和表面 |
| Fluent | 8～15 | 阴影、层级、透明材质和降级方案 |
| Material | 12～25 | 形状、动态颜色、特殊结构和按压反馈 |

上述为独立候选项，假设两套风格的公共规则已经稳定，现有部件满足大部分需求。若要求新组件结构或交互机制，应先单独验证，再调整估算。

<a id="qa"></a>
## 11. 测试与验收

以下为未来开发时使用的清单，所有项目均待执行。基线 [package.json](package.json) 提供 `typecheck`、`build`、`dev`，尚无统一测试脚本。试点先建立小型可重复检查，命令、运行环境、固定数据和基线位置需随实施记录在仓库内。

### 11.1 分级回归与验证矩阵

| 层级 | 覆盖要求 | 自动检查与人工复核 |
|---|---|---|
| 1 配置与变量 | 每次改动预设、存储或共享变量 | 自动检查变量依赖、继承声明、状态覆盖、颜色对比度、非法值、重置和旧数据迁移 |
| 2 基础组件 | M2 前逐目录覆盖两套风格、两种实际明暗，按组件登记适用变体 | 用固定数据比对计算样式和关键截图，语义尺寸和活动状态按预设清单断言 |
| 3 试点与共享入口 | 8 个试点组件、菜单、独立样式复用节点 | 覆盖下述 16 组核心组合。自动验证事件次数、键盘和回切；人工复核图标、焦点和文本裁切 |
| 4 复杂交互 | 虚拟表格、嵌套浮层、日期范围、TokenInput | 自动验证滚动、草稿、选择和关闭链，人工补测中文输入法、实际键盘和辅助技术 |
| 5 应用与分发 | M3 真实页面、生产构建及独立组件样例 | 核对首帧、水合、刷新、全站与最小依赖差异，记录 CSS 体积与切换时重渲染 |

**核心矩阵为 2 套预设 × 2 种实际明暗 × 2 种密度 × 2 种方向 = 16 组。** M1 优先完成两套预设和明暗四组，保留现有 RTL 与键盘验证。M2 补齐密度和全部核心组合。其余组件按风险追加状态组合，记录未覆盖项及原因。M3 增加真实模板的代表业务流程。

现有 [DataGridPreview](components/application/docs/component-previews-free.tsx#L843) 有裁切和缩放。另用同一 [DataGridExample](components/application/docs/examples/data-grid-example.tsx#L47) 在不缩放、不裁切的测试入口验收滚动和编辑。固定浏览器、视口、缩放、字体加载、测试数据与动画时点。截图差异要定位到部件和状态，单独复核字体抗锯齿等环境噪声。

| 补充场景 | 核对内容 |
|---|---|
| 系统主题 | 关闭设置页，切换系统明暗，确认跟随模式更新；手动模式保持原选择 |
| 品牌色 | 按[第 4.5 节](#contrast)记录前景、最终底色、计算值和阈值。覆盖默认、明确蓝色、极浅、极深及高亮色，检查图表和状态色隔离 |
| 字号和视口 | 三档字号、中文、长文本、桌面和移动窄屏。100% 缩放为基线，补查高缩放 |
| 运动偏好 | 用户设置与系统偏好分别开启，覆盖连续切换、取消动画、零时长和重开，清理回调只生效一次 |
| 存储 | 旧键、新旧共存、损坏、未知预设、写入失败、跨标签更新、最后一次选择生效、重置后刷新 |
| SSR 与启动 | 冷启动、深色 Ant 刷新、加载期间系统改变、宿主与本地冲突。首屏无明显错色、无水合警告，不依赖设置弹窗挂载 |

### 11.2 关键验收脚本

- [ ] **原生兼容**　无外观配置加载旧页面，再显式选择 BoardUI。按基线核对尺寸、颜色、伪元素、阴影、组合排版和动画。所有可见差异均有记录与解释。
- [ ] **切换与回切**　在试点表单输入中文、选择角色、勾选通知，连续执行 BoardUI → Ant → BoardUI。对照前后值、光标与滚动位置，确认组件未因预设变化而重挂载。
- [ ] **表单错误**　清空必填项触发校验，键盘聚焦错误输入框，校验文本关联、焦点环和禁用保存状态均保留。
- [ ] **菜单与弹窗**　弹窗内展开 Select，方向键移动到未选中项，切换风格并核对高亮、选中、弹层位置和焦点。逐次按 Escape，焦点按触发链恢复。
- [ ] **测量与 RTL**　改变选项间距、字号和方向。检查 Tabs、SegmentedControl、Switch、抽屉、日期范围及图标方向。物理测量坐标与逻辑方向分别处理。
- [ ] **滚动区域**　在正常缩放下分别检查浅色和深色。内容不足时不显示渐隐，向下滚动前 24px 逐步出现，返回顶部完全消失。标题不受模糊影响，键盘滚动可用。
- [ ] **表格**　按[第 9.1 节](#grid)重现滚动与输入场景，禁止程序切换导致的额外提交、草稿丢失、重复撤销项或编辑行意外卸载。再验证用户主动保存、取消和显式密度覆盖。
- [ ] **复杂输入**　验证中文输入法组合、Token 插入与撤销、日期范围、文件上传状态、长选项滚动。确保视觉切换不触发额外提交或清空。
- [ ] **构建与样式**　执行项目类型检查和生产构建；检查产物中的阴影、渐变和变体。记录基线与改造后的 CSS 体积、切换时重渲染、布局重算和异常日志。
- [ ] **验收记录**　按[项目规则](AGENTS.md)优先使用 ego-browser 连接 ego-lite。记录提交、预设、明暗、密度、语言、浏览器、视口、截图、结果与未覆盖项。

### 11.3 缺陷判定

以下条件作为每批验收依据。任何已知例外都要记录依据、影响范围和复测安排，不能标记为已通过。

- [ ] **覆盖可核对**　当前批次的预设、模式、部件与状态清单齐全，未处理必需项为零。所有约定的构建和测试有实际结果。
- [ ] **功能无回归**　无意外提交或状态丢失，无严重焦点、键盘、滚动、裁切和水合问题。交互变化与业务主动操作分开记录。
- [ ] **原生基线可解释**　在固定环境下断言关键计算值，例如默认按钮高度和圆角。未解释的基线差异为零。经评审的可读性修正保留前后证据。
- [ ] **适配可读**　交互色按第 4.5 节验证。品牌、状态及焦点不能仅靠页面主观观感验收。
- [ ] **独立可用**　最小样例和全站构建均通过，无运行时缺失变量、必需依赖遗漏或无 Provider 崩溃。

<a id="handoff"></a>
## 12. 分批交付与回退

| 批次 | 交付物 | 回退路径 |
|---|---|---|
| 1 基线与最小切换 | 基线、变量清单、最小依赖样例、偏好解析和首屏 | 停用新预设，恢复原生入口；保留旧存储，不删除业务数据 |
| 2 M1 与 M1b | 八组件及后台组合、对比度、快照和实际人日 | 切回原生。若原生也受损，按批次恢复受影响的共享规则并复测调用方 |
| 3 M2 全量组件 | A～G 状态清单、增量自动化、共享工具和独立交付验证 | 保留公开导出和旧调用方式，按受影响组恢复之前的实现 |
| 4 M3 应用模板 | 设置入口、偏好同步、表格草稿保护及整体验收记录 | 局部恢复业务覆盖和旧密度逻辑，先保护未提交的编辑内容 |

风格回退和版本回退应分开验证。前者恢复原生预设并清除预设专属覆盖，保留有效用户偏好。后者验证旧程序能否读取保留的旧键。旧键只代表迁移前的状态，回退期间若用户更改偏好，重新升级前需明确新旧记录取舍，避免静默覆盖。回退演练不得依赖清空全部浏览器存储。

### 12.1 上游更新与项目规则

1. 记录 BoardUI 上游基线、每批改动的组件、共享工具、部件名、变量和有意保留的业务例外。优先将视觉差异放在预设和共享样式文件中，缩小上游组件合并范围。
2. 引入上游更新前核对 DOM、导出、依赖清单、CSS 入口和状态属性差异。对更名或删除的部件提供映射，重新运行变量检查、独立样例与受影响的交互回归，再判断是否更新截图。
3. [AGENTS.md](AGENTS.md#L32) 对卡片、菜单及输入框有固定形状要求。正式实施前明确原生规范与预设语义的对应关系，未调整规范前遵守现有约束。将项目自有说明置于自动同步区之外，运行 BoardUI 初始化或同步后检查差异。

### 12.2 新增组件和预设

- **新增组件**　先查已有组件和共享工具，定义公开规格、必要部件和真实状态来源。沿用 React Aria 和语义变量，补齐两套风格及最小依赖测试，登记复用者和例外。
- **新增风格**　登记元数据、参考版本、默认品牌色与支持矩阵，先映射通用变量，再补部件差异。若多个组件需要相同特殊处理，优先提取公共语义。显式标记继承项，通过生产构建、颜色、原生回切和共享入口验收后开放选择。

### 12.3 开发交接清单

- [ ] 每个组件登记公开尺寸、变体、可定制部件、状态来源、变量回退及调用方覆盖。
- [ ] 每个风格记录参考版本、偏差、明暗差异和少量必要的专属部件规则。
- [ ] 每批说明改动文件、测试场景、实际结果、已知限制、剩余工作与回退方式。
- [ ] 增加新风格时先复用现有变量和部件，列出无法表达的差异再决定是否扩充公共接口。
- [ ] 若将来支持局部预设，单独验证 Portal 挂载容器、祖先变量解析、局部明暗、语言方向以及同页多实例的状态隔离。

<a id="semi"></a>

## 13. M4 新增 Semi 风格

本阶段选定第 10.1 节的 Semi 候选，增量预估 5～10 人日。原双风格累计估算保持不变，含 M4 的累计预估为 50～89 人日。估算不代表实际工时。

1. **预设和首屏**　[清单](styles/presets/presets.ts)统一提供类型、允许值、设置选项和快捷键顺序。应用根布局静态加载 [Semi 独立入口](styles/presets/semi/index.css)。内联启动脚本显式接收清单中的 ID，避免引用未加载的模块。共用原偏好键，仍以 BoardUI 为默认。
2. **组件和应用**　基于现有语义色、部件、React Aria 状态和原字体体系适配。调整控件填充、选中与焦点、开关、菜单、弹窗、表格、侧栏及设置预览。DataGrid 的行高继续由密度控制。参考版本、取舍及引入方式见 [接入说明](styles/presets/README.md#semi)。
3. **验收**　将第 11 节的核心矩阵扩展至 3 套预设 × 2 种明暗 × 2 种密度 × 2 种方向，共 24 组。检查 45 个目录，另测设置切换、刷新、移动端、浮层、草稿、排序、选区、独立构建和回切。具体覆盖与限制以 [M4 结果](tests/appearance/README.md#m4) 为准。
4. **回退**　用户可以直接切回 BoardUI 或 Ant，保留明暗、密度和品牌偏好。撤下 Semi 时同时移除清单项和根布局的 CSS 导入，调整测试预期。旧版读取未知风格会回到 BoardUI，其他合法字段仍保留。无需清空存储或重置业务数据。

<a id="m42"></a>
## 14. M4.2 三套风格精细化第一批

以 `0ed60e3` 为基线，根据 M4.1 官网对照调整 A1～A5，原预估 4～7 人日。当前尺寸、字重和密度映射以[预设规格](styles/presets/README.md#m42)为准。

1. **A1 排版**　保留原字体、字号偏好和 React Aria 组件结构。按预设区分按钮、选择器、选中项和弹窗标题。
2. **A2 普通表格**　区分表头与正文，增加 Ant 和 Semi 舒适行距。保留紧凑、局部尺寸、操作列与加载骨架的对齐方式。DataGrid 虚拟行高不变。
3. **A3 表单**　恢复 BoardUI 输入悬停反馈。统一 Semi 输入、选择、单日与范围入口的填充和展开态，错误色优先。
4. **A4 开关和分页**　Semi 中号开关按 40 × 24 校准。分页单独控制舒适尺寸，不改变其他小号按钮。
5. **A5 标签页和菜单**　线形标签页和菜单区分预设与密度。选择、悬停、键盘焦点分开验证。

<a id="m42b"></a>

## 15. M4.2 三套风格精细化第二批

以 `f0985b0` 为基线，实施 M4.1 的 B1～B4，原预估 3～6 人日。继续使用 React Aria、现有外观偏好和可中断的主题动画。详见[控件规格与取舍](styles/presets/README.md#m42b)及[验证范围](tests/appearance/README.md#m42b)。

1. **B1 抽屉与弹窗**　`drawer.tsx` 标记侧向面板，预设决定留白与圆角。保留物理安全区、逻辑方向、焦点归还和顶部底部抽屉的浮动样式。`modal.tsx` 同步面板纵向留白与滚动区末尾补偿。Ant 侧向抽屉保留头尾分隔线，居中弹窗以间距分层。
2. **B2 控件尺寸**　调整滑轨与拖动区域、线性进度、树行、实底分段、手风琴、验证码和标签。分段组件监听外框变化，切换内边距后重新定位。交互标签保留移除和选择操作，静态 Chip 单独映射。
3. **B3 强调与动效**　按明暗分别计算 Ant、Semi 主按钮色，在保留所选色相的同时约束白字背景亮度。Semi 次操作和字段分开。BoardUI 保留按压和渐变，只在浅色统计卡调整次级文字。
4. **B4 应用映射**　对照 `application.css`、`appearance-preview.css` 和实际应用。预览共用候选风格的颜色变量，切换当前预设时检查全部缩略图。仪表盘保留四种指标色，侧栏检查搜索展开与收起。

回退时按模块同步恢复组件、预设和对应断言。无需更改持久化结构或迁移用户偏好。V1 的跨浏览器、真机和截图差异验收另行记录。

<a id="m43"></a>

## 16. M4.3 专项视觉验收修复

针对 `a3c9559` 上的 V1 问题清单，覆盖三套预设。原估 3.25～6 人日。沿用 React Aria、既有字号和主题切换逻辑。见[预设规格](styles/presets/README.md#m43)和[复验记录](tests/appearance/README.md#m43)。

| 编号 | 改造范围 | 验收重点 |
|---|---|---|
| V-01 | date-picker 共享月历和滚动区域，单日与范围弹层 | 320、390、768 下不横溢，日期和确认可达。短屏纵向滚动，跨月提交、取消及焦点归还，宽屏保留双月 |
| V-02 | 日期入口与格式化 | 大字号中文日期在卡片内收缩，完整名称可读 |
| V-03 | ComboBox 根容器约束 | 双向布局均不越界，增删多选项后下拉仍跟随字段 |
| V-04 | 控件颜色变量和 Ant、Semi 预设 | 深色轨道与选中段对比度至少 3∶1，按钮白字约束保持 |
| V-05 | Select 及 Tree 行圆角 | 保持原行高、焦点、选中和悬停反馈，避免影响其他菜单 |
| V-06 | 默认侧抽屉最大宽度和 Ant 居中弹窗留白 | 显式宽度优先，上下抽屉和手机安全区逻辑不变 |

各项均可独立回退。V-01 和 V-02 共用日期组件，回退时一并核对触发器和已打开面板的断言。V-04～06 同步回退样式变量与对应测量预期。没有新增持久化字段或依赖。

## 17. M5.2 Team Members 成员管理

M5.1 评估的首个业务模板。参考 [People 公开演示](https://www.boardui.com/templates/settings/people)，沿用当前项目英文文案、React Aria 和本地组件，独立实现。入口为侧栏 **Team members** 和团队菜单 **People**，均指向 [成员管理页面](app/settings/people/page.tsx) 的 `/settings/people` 路由。原有 `/style-pilot/members` 保留用于回归测试。

| 模块 | 实现和边界 |
|---|---|
| [页面与列表](components/application/team-members/team-members.tsx) | 使用 AppShell、StatCards、SegmentedControl、SearchField、Table 和 Pagination。成员、邀请、停用三个视图分别展示计数，切换时重置过滤条件。搜索姓名或邮箱，可与角色过滤叠加，每页 10 条。修改后离开筛选范围时提示并聚焦结果区域 |
| [成员操作](components/application/team-members/member-actions.tsx) | 所有者只读。可修改成员和邀请的角色，复制邮箱，批量邀请、重发、撤回、停用、恢复和移除。危险操作需二次确认。保存时禁止重复提交，失败保留原数据 |
| [业务规则](components/application/team-members/team.ts) | 成员数包含所有者，管理员数只含在用的 Admin。席位上限 30，邀请未接受不占席位。邮箱去空格、忽略大小写，整批通过校验才写入。统计不受当前筛选和分页影响 |
| [样例数据](components/application/team-members/sample-team.ts) | 初始 24 名成员、6 个剩余席位、3 个待处理邀请、4 名管理员、2 名停用成员。指标变化量与固定的上期样例比较。角色、团队、最近活动和双重验证为前端演示字段 |
| [响应式布局](components/application/team-members/team-members.module.css) | 结构、语义色和字号沿用 BoardUI、Ant、Semi 现有预设。由内容区宽度控制布局，53rem 及以下重排表格，27rem 及以下为手机排列。共用同一张表和同一份表单状态 |

当前范围为单页前端试点，刷新后恢复样例，无真实发信、加入链接、接受邀请端点或服务端权限变更。后续接入时以工作区和不可变用户 ID 划分数据，在服务端校验操作权限、邀请唯一性和席位并发，再替换页面内的样例加载与保存逻辑。未新增外部依赖或存储键。见 [M5.2 验收记录](tests/appearance/README.md#m52)。

## 18. M5.3 Support 支持工单管理

沿用 M5.1 的前端试点范围，参考 [Support 公开演示](https://www.boardui.com/templates/settings/support)。[页面入口](app/settings/support/page.tsx)为 `/settings/support`。应用外壳和聊天页复用侧栏已有的 Support，手机抽屉共用同一地址。仪表盘 Create ticket 通过 `#new` 打开新建表单，首次打开后移除该标记。工单独立于团队设置页签。

| 模块 | 设计与约束 |
|---|---|
| [页面和状态](components/application/support/support-page.tsx) | 列表与抽屉共用一个工单集合，选中项、回复草稿、错误及发送锁按工单 ID 隔离。咨询对话单独存储，不进入统计。切换工单或关闭抽屉保留未发送草稿 |
| [工单规则](components/application/support/tickets.ts) | 新建为 In progress。Waiting on you 回复后转为 In progress，未解决工单可标记 Solved，重开后回到 In progress 并清除原评价。已解决时只允许评价与重开 |
| [请求表](components/application/support/request-list.tsx) | 每页 7 条。状态可与编号、标题、负责人或分类搜索组合。包含空态、清除筛选、查看会话、复制编号、解决和重开。新建成功后回到未筛选的第一页 |
| [表单和会话](components/application/support/request-dialogs.tsx) | 标题和描述必填，支持分类、普通及紧急优先级。使用现有 Modal、Drawer 和 Textarea，消息区独立滚动，发送后聚焦输入区。离线失败可重试，关闭后回到原入口，若行已移出筛选则回到列表 |
| [联系与监控](components/application/support/support-panels.tsx) | 在线咨询使用本地固定回复。示例地址仅供复制。诊断开关默认关闭，开启仅附带示例工作区和预设名。服务可用性和邮件订阅为界面演示 |
| [多风格与布局](components/application/support/support.module.css) | 复用 StatCards、Table、Pagination、语义色、组合字体和预设变量。按列表可用宽度重排，51rem 以下改为分行布局，34rem 以下标题占整行，23rem 以下筛选控件纵向排列 |

**指标口径**　按未筛选的[示例数据](components/application/support/sample-tickets.ts)统计。未解决数包含等待本人回复的请求。已解决统计全部已解决工单，示例没有可靠的跨月时间戳。满意度为已解决且已评价工单中的好评占比，无评价显示横线。变化值与固定的演示基期比较，满意度变化单位为百分点。

**接入边界**　数据仅保存在页面内，刷新恢复初始样例。没有创建真实工单、外发消息、上传诊断或订阅监控。生产接入需按工作区鉴权，使用服务端工单 ID、时间戳、幂等发送和状态版本校验，再对接客服、监控、通知和评价接口。未引入新的依赖或存储键。见 [M5.3 验收记录](tests/appearance/README.md#m53)。

## 19. M5.4 Home Dashboard 后台首页与收益图表

沿用 `/dashboard`。对应 M5.1 清单第 108 项 [Home Dashboard](https://www.boardui.com/templates/dashboard) 和第 86 项 [Earnings Chart](https://www.boardui.com/components/earnings-chart-card)。参考公开演示的信息组织和交互，使用仓库已有的 React Aria、Recharts、TanStack Table 和 BoardUI 组件实现。保留原有的独立收入图、订单图和客户表示例。

| 模块 | 实施内容 |
| --- | --- |
| [路由](app/dashboard/page.tsx) 与 [首页](components/application/dashboard/home-dashboard.tsx) | 首页管理周期、已应用筛选、客户状态和详情。顶部 Filters 在弹窗内编辑草稿，Apply filters 提交，取消丢弃草稿。表格内筛选立即生效。两处共用筛选字段 |
| [AppShell](components/application/app-shell/app-shell.tsx) | 保留搜索、通知和新建工单入口。通过 `filterAction` 注入首页筛选及客户表定位按钮。移动导航保留设置弹窗的独立挂载方式，打开时禁用主内容区。Esc 逐层关闭并返回焦点，切回桌面时收起侧栏 |
| [收益与收入](components/application/dashboard/earnings-chart-card.tsx) | 收益柱图带底轨、描边和金额动画，收入采用渐变面积图。鼠标悬停或使用方向键、Home、End 查看分项，移出或 Esc 返回合计。无成交时显示空态。保留金额动画，关闭重绘时的几何动画，避免缩窄时裁掉末柱 |
| [团队与指标](components/application/dashboard/home-cards.tsx) | 最近入职成员按团队独立筛选，每页 4 人。客户活跃热图按 UTC 星期和小时分组。客户总数、已完成、处理中、等待中四项指标与客户表使用同一批数据 |
| [客户表](components/application/data-table/data-table.tsx) 与 [筛选逻辑](components/application/data-table/customer-data.ts) | 按姓名搜索，按价格、产品、地区组合筛选，支持排序、分页、详情和修改购买状态。筛选或切换周期后回到第一页，修改状态时保留当前页。空结果可清除筛选 |
| [响应式布局](components/application/dashboard/home.module.css) 与 [预设样式](styles/components/application.css) | BoardUI、Ant、Semi 共用语义色和组件变量。按内容区宽度切换图表单双列及指标列数。客户表在窄容器内分行，保留排序、购买状态、价格和详情操作 |

**[统计口径](components/application/dashboard/dashboard-data.ts)**　使用 1,100 条可复现的演示记录，每条代表一位客户的一笔购买，以更新时间归入周期。周期、搜索和筛选会同时影响图表、热图、指标和客户表。排序、勾选和翻页仅影响表格。最近入职成员独立于客户数据。

| 周期 | 当前范围 | 对比范围 | 默认客户数 |
| --- | --- | --- | ---: |
| Weekly | 2026 年 12 月 21～27 日，按天 | 前一周 | 28 |
| Monthly | 2026 年 1～12 月，按月 | 2025 年 | 270 |
| Yearly | 2022～2026 年，按年 | 2017～2021 年 | 718 |

Revenue 只累计已完成的购买。Earned so far 按每笔扣除 15% 演示费用后四舍五入至整美元再求和。对比期使用相同筛选，基期为零且当期有值显示 New，两期均为零显示 0%。默认月视图收入为 $214,838，收益为 $182,617。

**接入边界**　购买状态仅在当前页面内变更，刷新恢复样例。没有新增依赖、存储键或后端写入。接入业务时需明确订单与客户去重规则、入账时间与时区、币种精度、手续费和退款口径。使用服务端按相同条件返回全量聚合与分页明细，避免仅汇总当前页。见 [M5.4 验收记录](tests/appearance/README.md#m54)。

## 20. M5.5 Team Settings 团队设置合集

本期覆盖 M5.1 的 T19。对照 [BoardUI 团队设置公开演示](https://www.boardui.com/templates/settings)，新增账单、企业资料、集成、通知、账户五页，复用 M5.2 成员管理和 M5.3 支持工单。仍采用 React Aria 和现有 BoardUI 组件。个人外观设置仍从侧栏 Settings 弹窗进入。

### 20.1 页面与交互

| 路径 | 功能和边界 |
| --- | --- |
| [Billing](components/application/team-settings/billing.tsx) · `/settings` | 套餐、月付与年付、席位、取消与恢复续费、用量分组、模拟增购、切换样例卡片、发票筛选分页和 CSV 导出。模拟付款后同步更新失败提示和筛选结果 |
| [People](components/application/team-members/team-members.tsx) · `/settings/people` | 沿用成员和邀请流程。可用席位取已购数减在职人数，变更方案不能低于现有人数。邀请不占位，重新激活时检查可用席位 |
| [Company](components/application/team-settings/company.tsx) · `/settings/company` | 公司名称、工作区地址、行业、规模、注册地址、税号及默认语言、时区和周起始日。向在职管理员提出转移请求，允许撤回。输入名称核对后可模拟预约删除，允许撤销 |
| [Integrations](components/application/team-settings/integrations.tsx) · `/settings/integrations` | 12 项应用支持搜索、分类、连接、修改配置和断开。演示密钥支持创建、查看、隐藏、撤销。Webhook 可增改、移除及模拟测试，校验 HTTPS 地址、重复项和内嵌登录信息 |
| [Notifications](components/application/team-settings/notifications.tsx) · `/settings/notifications` | 10 种事件 × 邮箱、推送、Slack 三个通道，支持重置。新登录邮件不可关闭。关闭推送或断开 Slack 时保留偏好。摘要、音效、免打扰可配置，支持跨午夜，起止时间相同会提示错误。Send test 按账户时区模拟一次提及事件 |
| [Account](components/application/team-settings/account.tsx) · `/settings/account` | 头像、个人资料、语言、时区、重置请求、双因素验证演示、恢复码、通行密钥标签、会话、关联账号及导出与删除请求。使用页面提供的演示码，不收集真实密码 |
| [Support](app/settings/support/page.tsx) · `/settings/support` | 保留独立支持入口和新建工单深链，不列入六个设置页签 |

### 20.2 状态、样式和接入边界

- [设置布局](app/settings/layout.tsx)持有[工作区演示状态](components/application/team-settings/workspace.tsx)。使用 Next.js 链接在设置区内切换时保留已提交的修改。刷新或离开设置区后重新初始化。成员筛选、未提交表单草稿和工单会话仍属于各自页面。未增加浏览器存储键或依赖。
- [导航与表单](components/application/team-settings/shared.tsx)复用团队设置路由表、AppShell、SettingsCard、SettingsRow、Input、Select 和 Modal。文本失焦或按 Enter 校验，Esc 放弃草稿。只提交有变化的有效字段。读取头像或标志时检查文件类型、字节数和尺寸，只接受最新选择。仅本地预览 PNG、JPEG 和 WebP，标志上限 2 MB 且至少 256 像素，头像上限 5 MB，均需正方形。
- 企业地址和税号供账单读取，个人资料供成员和通知读取。账单复用[已有样例](components/application/settings/settings-billing-data.ts)的定价、模型用量和发票。按成员分组使用模拟分摊，合计仍为 61,240。Enterprise 仅展示询价提示。个人设置弹窗独立维护示例状态。
- [响应式样式](components/application/team-settings/settings.module.css)使用 BoardUI、Ant、Semi 现有预设。页签随可用宽度换行，窄屏设置行变为上下结构，每组事件重复显示通道名称。
- 本期只有一个演示工作区。没有接入实际登录、授权、资金交易、消息投递、云端文件或删除任务。生产接入需以工作区和用户标识隔离状态，服务端校验权限、并发版本、席位和幂等请求，接入身份、支付、通知及文件服务。演示密钥和验证码不能用于认证。见 [M5.5 验收记录](tests/appearance/README.md#m55)。

## 21. M5.6 通用图表、营销仪表盘、项目看板和 AI 工作台

本期将四组候选一起实施，范围对应 M5.1 第 63、64、75、79、82、83、84、88、89、98、110 和 115 项。营销页额外实现第 87 项的漏斗视图。参考 [Marketing](https://www.boardui.com/templates/marketing) 和 [Project Board](https://www.boardui.com/templates/project-board) 公开演示的功能与布局，沿用本仓库的 React Aria、Recharts、Motion 和 BoardUI 组件。四页共用 [AppShell](components/application/app-shell/app-shell.tsx) 的桌面及移动导航。

### 21.1 入口和操作

| 页面 | 功能 | 实现 |
| --- | --- | --- |
| `/charts` | 面积图支持堆叠、重叠、百分比。面积图与折线图可切换直线和平滑曲线。双轴图显示支出和广告回报倍数。排行按渠道、活动或落地页切换，支持展开。热力图按星期和 UTC 时间展示，阶段条展示转化 | [图表页](components/application/insights/charts.tsx)、[时间序列](components/application/insights/timeseries.tsx)、[面板和分组图表](components/application/insights/panels.tsx) |
| `/marketing` | 四项指标和上期对比、获客漏斗、渠道支出、双轴图、访问量、来源排行、支出变化和活动表。按名称、渠道、目标和支出筛选。80 条初始活动，每页 8 条，可排序、编辑、切换投放状态和新建草稿 | [营销页](components/application/insights/marketing.tsx)、[模拟数据与统计](components/application/insights/model.ts) |
| `/project-board` | 15 张初始卡片分布在五个阶段。按编号、标题、项目搜索，按阶段、优先级和负责人筛选。支持手动、优先级和最新排序。详情抽屉可改属性、追加评论、查看历次令牌用量。从任一列新建时预选该阶段 | [看板](components/application/project-board/project-board.tsx)、[排序与移动](components/application/project-board/tickets.ts) |
| `/ai-workbench` | 上下文分桶、团队额度和成员明细、分步问卷、任务进度及日志。支持直接回放样例或按答案生成本地步骤，暂停、继续、停止和重放。完成后展示简报 | [工作台](components/application/ai-workbench/ai-workbench.tsx)、[问卷](components/application/ai-workbench/questionnaire.tsx)、[回放数据](components/application/ai-workbench/run.ts) |

### 21.2 数据与交互约定

- 图表周期为 7 天、30 天或 12 个月，模拟统计截止日固定在 2026 年 12 月 31 日。年视图按月汇总。营销筛选先确定本期命中的活动，再对同一组活动计算上期值。分页和排序只作用于表格。样例预算和状态会重算历史，新增活动没有历史流量。注册和试用数按访问量模拟。
- 时间序列支持指针、方向键、Home、End 和 Esc。缺测保留空值，比例分母为零时显示破折号，全零百分比面积按零绘制。ROAS 只对有收入记录且支出为正的点计算总收入除以总支出。排行按完整分组计算占比，漏斗和阶段条都以访问量为分母。热力图的短横线代表缺测。
- 手动排序按稳定的工单编号定位，拖至卡片前插入，拖至列空白处追加。筛选不改隐藏项相对顺序。排序视图按排序键展示。键盘和触屏可通过卡片阶段菜单跨列。评论随抽屉保存一起提交，取消丢弃未保存内容。浏览器报告离线时阻止移动或保存。
- 问卷在焦点范围内支持数字键 1–4，填写其他文本时忽略数字快捷键。执行时保留本次答案快照，新一轮重新计时，折叠不影响推进，停止保留已显示事件。团队额度取现有账单样例，回放不扣费。资源名和简报为示例文本。
- [共用选择器](components/application/choice.tsx)由团队设置提取。[图表布局](components/application/insights/insights.module.css)与[看板布局](components/application/project-board/board.module.css)按容器宽度换列，窄屏营销表按行重排。面板通过 `data-slot="insight-card"` 接入 [Ant 和 Semi 卡片样式](styles/components/application.css)，颜色、排版和动效复用现有预设。

### 21.3 接入边界

四页均在浏览器内模拟，刷新或卸载页面后重置，页面之间不共享编辑结果。未新增存储键、依赖或外部请求接口。接入实际业务时需提供按工作区鉴权的查询和写入接口、广告归因与时区口径、看板并发版本与移动失败恢复、模型任务事件流、资源授权及用量结算。详见 [M5.6 验收记录](tests/appearance/README.md#m56)。

## 22. M5.6.1 项目看板拖拽交互

本节更新 21.2 中的拖动约定。看板仍在 `/project-board`，使用本地演示工单，刷新后重置。新增 `@dnd-kit/core` 6.3.1，复用现有 Motion、BoardUI 按钮和 React Aria 选择器。

| 场景 | 操作与结果 |
| --- | --- |
| 鼠标和触屏 | 鼠标从卡片拖动，移动超过 5 个 CSS 像素才启动。触屏和手写笔使用卡片顶部的手柄，其余区域可滚动。阶段选择器保留独立操作 |
| 手动排序 | 纵向排列按卡片中点判断前后，间隙指向下一个可见编号。换行网格先判断行，再按行内方向判断位置。空列可以直接接收卡片 |
| 优先级和最新排序 | 只修改阶段，落点按该列排序键预览。列内重排需切换到 Manual。同一位置不保存、不提示移动成功 |
| 键盘 | 聚焦手柄，Space 或 Enter 拿起和确认。上下键换位置，左右键换阶段，Home 和 End 移到首尾。Esc 取消，Tab 离开时放弃预览。跨列完成后焦点回到同一工单的手柄 |
| 视觉反馈 | 拖起时显示悬浮预览，虚线框、插入线和列边框标明落点。相邻卡片平滑让位，释放后吸附，取消后回弹。减少动效时关闭倾斜、让位和落下动画，保留落点提示 |
| 滚动与取消 | 接近内容区上下边缘时自动滚动。松手时按最新指针位置校准，避免快速拖动只收到一次移动事件。移出有效区域、按 Esc 或浏览器报告离线时不写入新顺序 |

[拖动组件](components/application/project-board/ticket-lanes.tsx)在拖动开始时记录各列内的相对几何位置，滚动时按当前列边界换算指针坐标，避免动画改变判定依据。预览只改变渲染顺序。[工单模型](components/application/project-board/tickets.ts)将可见位置映射到完整列表的稳定编号，保留隐藏项相对顺序。[看板页面](components/application/project-board/project-board.tsx)负责最终提交和提示。[看板样式](components/application/project-board/board.module.css)复用三套预设的表面、边框、阴影和圆角，并给反馈区预留空间。检测方法见 [M5.6.1 验收记录](tests/appearance/README.md#m561)。

## 23. M5.7 补齐九个高级图表

[Chart gallery](components/application/insights/charts.tsx) 仍使用 `/charts`，共 15 张卡片。页首可直接定位到 Overview、Analytics 和 Activity。Overview 保留原有六张图表，时间范围只影响这一组。首页收益、营销漏斗仍在原页面。

### 23.1 图表与交互

| 分组 | 图表 | 行为 |
| --- | --- | --- |
| Analytics | Radar Chart | 对比两组不同量纲的数据。各轴按上限归一化，聚焦标签可查看原值。支持填充、轮廓、点线、中心评分四种样式 |
| Analytics | Radial Chart | 按团队展示支出和预算，整体进度用总支出除以总预算。可切换 Rings、Labels、Grid、Single、Half rings、Gauge |
| Analytics | Sankey Chart | 查看来源、收入和支出去向。选中节点或连线后突出关联路径，展示金额及占比。中转收入只计算一次 |
| Analytics | Scatter Chart | 比较风险和收益。气泡面积编码金额，可改用等大圆点。下拉框可分别选中坐标相同的记录，金额缺失时单独提示 |
| Analytics | Contributions | 2024 至 2026 年的贡献强度，可选择周一或周日起始、Accent / Ocean / Iris 配色。支持方向键和 Home / End，窄屏可横向浏览全年 |
| Activity | Most Active Days | 从 12 月向前滚动，初始展示三个月，接近末尾时追加历史月份，标题随滚动更新。点击日期选择当天 |
| Activity | Activity Rings | 接收日历选中日期，联动消耗、锻炼时间和跑步距离。聚焦明细可突出对应进度环 |
| Activity | Sleep Score | 分段圆弧展示时长、质量和规律性。总分及各项允许单独缺测 |
| Activity | Steps Chart | 展示每日步数、周合计和已同步天数。与睡眠评分共用切周状态，区分零值、未同步和未来日期 |

### 23.2 实现与接入边界

- [极坐标图](components/application/insights/polar.tsx)、[分布与流向](components/application/insights/distributions.tsx)复用 [分析模型](components/application/insights/analytics-model.ts)。数据传入 Recharts 前检查节点索引、正流量、环路和中转收支平衡。
- [贡献日历](components/application/insights/contributions.tsx)和[活动图表](components/application/insights/activity.tsx)使用 [UTC 日期模型](components/application/insights/activity-model.ts)。日历选日与切周彼此独立。演示数据截至 2026 年 12 月 31 日，周统计排除未来日期和未同步值。
- [共用交互](components/application/insights/chart-parts.tsx)处理指针预览、键盘聚焦和选择。菜单收起时保持选择，移动指针可预览其他点，移出后恢复。三套风格共用现有组件和[语义样式](components/application/insights/advanced.module.css)，月份列表复用 ScrollFade。
- 本期使用本地示例数据，刷新后重置。无新增依赖、存储键或接口。接入真实数据时需明确时区、同步截止日、评分来源和金额单位。验证步骤见 [M5.7 验收记录](tests/appearance/README.md#m57)。

## 24. M5.8～M5.14 业务页面与回归

沿用 M5.1 的前端试点范围。新增 8 个页面和 [共用导航](components/application/app-shell/app-shell.tsx)，复用 React Aria、Recharts 和本地 BoardUI 组件。三套风格共用路由与状态模型。原来的首页聊天及 `/api/chat` 保持原有行为。新增页面不调用远端模型或业务服务。

### 24.1 仪表盘与日历

| 阶段 | 入口 | 操作和数据口径 |
| --- | --- | --- |
| M5.8 | [HR management](components/application/insights/people.tsx) · `/hr` | 部门和 3、6、12 个月范围。人数和敬业度为期末快照，新入职、离职及招聘为期间数据。雷达维度及招聘各阶段使用演示分布，双轴图展示每月入离职。支持按团队和办公地排行、在职状态筛选和搜索。Labs 用于验收空部门 |
| M5.8 | [Finance](components/application/insights/finance.tsx) · `/finance` | 2026 年 12 月，美元整数。7、14、31 天共用同一本[示例账本](components/application/insights/business.ts)，期初余额加收入减支出等于期末余额。资金流、分类环、每日支出和交易表共用本期明细。交易筛选仅影响列表。组合风险收益是独立的月末快照 |
| M5.9 | [Calendar](components/application/schedule/calendar.tsx) · `/calendar` | 选择日历源、切月、议程、事件增删改。日期按 UTC 计算，起止日都包含，周一为首列。桌面单日先显示两条，窄屏在月历下方列出议程。选择 12 月 15 日查看四条事件，12 月 31 日的跨年事件延续到次年 1 月 2 日。参会人、会议码和候会室使用本地数据 |

### 24.2 AI 工作区

| 阶段 | 页面或组件 | 交互范围 |
| --- | --- | --- |
| M5.10 | [Composer](components/application/studio/composer.tsx) | 双行面板、模型与供应商、权限和推理偏好、提及、命令、上下文计数、分支、停止、模拟语音转写。Enter 发送，Shift+Enter 换行，中文输入法合成时不发送 |
| M5.10 | [附件与搜索](components/application/studio/prompts.ts) | 附件最多六个，单个不超过 10 MiB。展示本地图片缩略图、逐项进度和取消，移除时释放对象 URL。发送仅保留文件名。Web search 展示模拟访问过程、站点分组和可打开的示例来源，按完整地址去重并忽略片段 |
| M5.11 | [AI chat](components/application/studio/chat.tsx) · `/ai-chat` | 仓库会话树、草稿、文件切换、静态差异和网页预览，支持评价、停止、分支。代码和预览均为固定示例，不读取真实仓库 |
| M5.11 | [Multi-agent chat](components/application/studio/chat.tsx) · `/multi-agent` | 选择单个或多个参与者，按会话启用演示插件。发送时记录当时的身份和参与者，按会话编号逐条回复。切换会话不改变回复归属。停止清空未交付回复。移除成员不改写历史 |
| M5.11 | [AI profile](components/application/studio/profile.tsx) · `/ai-profile` | 月贡献日历、智能体用量和活跃日排行、令牌趋势。与多智能体会话共用 [Agent creator](components/application/studio/identity.tsx)，支持九种造型、表情、颜色、名称、专长、语音、语言和通知偏好。取消丢弃本次编辑 |
| M5.12 | [Image studio](components/application/studio/images.tsx) · `/image-studio` | 两组会话独立草稿、画布比例、倒计时、取消、结果揭示与分栏历史。可以复用、复制提示词或下载原始 WebP。画布比例只影响展示。演示任务从仓库已有插画和照片中选样，不生成新图片 |

**浏览器存储**　保存智能体使用 `boardui:agent:v1`。多智能体页默认使用内存，开启 Save in browser 后使用 `boardui:group-chat:v1`，最多 30 个会话，每个保存最近 100 条消息、文件名、草稿、参与者和插件选择。Remove saved copy 删除该页本地历史副本并关闭后续保存。恢复时校验结构，未完成的任务不自动重放。请仅输入演示数据。

### 24.3 医疗档案与接入边界

M5.13 [Medical profile](components/application/medical/profile.tsx) 位于 `/medical-profile`。使用五位虚构患者。支持患者表搜索、按医生筛选、选择档案、查看和标记提醒。选日联动活动环，切周同步睡眠与步数。切换患者重建时间选择及图表，保留当前页面内每位患者的提醒标记。无真实病历、医疗建议或诊断计算。

实际接入需另行提供员工与账本查询、日历同步与会议服务、文件安全存储、模型与权限校验、语音服务、检索和引用事件、智能体编排、图片生成和医疗数据访问控制。新增页面展示的权限、插件、搜索和生成均为演示，不会在后台执行操作。

M5.14 为全量视觉和交互回归，详见 [验收步骤、发现和覆盖范围](tests/appearance/README.md#m514)。

## 25. M5.15～M5.22、M5.26～M5.27 深度完善

沿用 React Aria、BoardUI 自有组件与三套外观预设。明确排除 M5.23～M5.25 的 Places Map、Stocks、Weather 及相应聊天模板。以下覆盖范围是本地前端演示，不能据此推断与付费版本逐像素或 API 等价。

| 阶段 | 实施位置与行为 |
| --- | --- |
| M5.15 | [Records 与 Editor](components/application/insights/records.tsx) 统一搜索、组合筛选、排序、分页、跨页选择及删除确认。先筛选、再排序、最后分页。筛选变化清空选择，排序保留选择。手机使用带字段名的记录布局。页面主操作通过 AppShell.actions 注入。 |
| M5.16 | [员工](components/application/insights/people.tsx) 支持部门、薪资、状态和入职分页。[交易](components/application/insights/finance.tsx) 支持正整数美元和账户切换，类别决定收支方向。变更重算余额、支出和资金流，超支由储备金补足。12 周图中 12 月以前为独立样例。[医疗](components/application/medical/profile.tsx) 复用周提醒卡片，按患者隔离报告并支持修改预约、标签和状态。 |
| M5.17 | 首页增加年度贡献图，营销页支持半圆分布、表头排序和批量删除。看板可切换宽屏与完成列，支持多负责人、资源链接、评论元数据和收件箱。日历桌面点事件使用锚定浮层，窄屏和弹窗内的事件保留模态框。 |
| M5.18 | 成员选择、地址复制及成员/工单排序，企业开票资料预览、通知分组开关、发票下载及模拟邮件和退款、密钥排序、Webhook 暂停恢复、密码规则预览与通行密钥重命名。不可变更的安全通知及不可用渠道保持原状态。 |
| M5.19 | [图表库](components/application/insights/charts.tsx) 新增分卡区间、系列聚焦、组合指标、九种贡献配色、薄环/厚环/堆叠半圆、轴说明、悬停联动、计数和月份提示。收益图及各业务页面共用原有图表基础。 |
| M5.20 | [Composer](components/application/studio/composer.tsx) 可切换紧凑输入，四种演示权限、分支和上下文估算、顺序附件队列、分步搜索记录。问卷、进度、额度和日志可通过 Guided brief 放入会话。 |
| M5.21 | [聊天](components/application/studio/chat.tsx) 支持会话检索、复制、删除、按文件撤销与恢复、预览尺寸切换和只读模拟终端。多智能体支持额外 12 个本地身份及插件检索。开启保存后同一键兼容旧数组并存储新对象，保留每会话最近 100 条消息和草稿。移除智能体保留历史和已排队回复。用户主页与智能体资料分开编辑。 |
| M5.22 | [图片工作台](components/application/studio/images.tsx) 提供 Gallery、Styles、Thread、放大和单图下载。样式选择指定本地素材，生成动画与倒计时保留取消能力，原始下载不裁剪。 |
| M5.26 | [本地映射](components/application/app-shell/local-examples.ts) 对应 45 个条目。目录按需打开同源实时预览，提供完整页面和官网文档入口。外观按钮修改全站偏好，切换不会替换业务实现。 |
| M5.27 | [交互与布局验收](tests/appearance/depth.mjs) 和 [业务回归](tests/appearance/depth.test.mjs)。外观回归在隔离的本地预览端口执行。 |

除显式选择保存的聊天、个人智能体和外观偏好外，新增编辑数据为页面内存状态。演示中的权限选项、用量、消息、上传、检索、命令、图片和健康信息均为示例。没有真实终端、模型服务、支付、邮件、临床系统或远程写操作。接入后台时应替换样例数据来源并在服务端实施授权、校验和审计。

## 26. 组件目录本地化

在 [组件目录](app/components/page.tsx) 中按名称、路径、说明或分组搜索，支持 All、Free 和 Pro 筛选。点击卡片进入 `/components/[slug]`，可直接分享路径或刷新。45 个 Pro 条目保留快速预览和打开完整页面。详情页右上方的 Official docs 单独打开官网。Places Map、Weather 及各自的 Chat 模板保留原入口。

| 范围 | 数量 | 本地预览 |
| --- | ---: | --- |
| Foundations | 2 | 语义色及复合字体工具类 |
| Base | 48 | 项目内的 React Aria 控件及组合用法 |
| Blocks | 19 | 18 个独立组件预览，Calendar 嵌入完整页面 |
| Charts | 18 | 共享业务图表及本地样例数据 |
| Templates | 19 | 站内页面预览，可选自适应、平板、手机宽度。团队设置总览可进入七个子页 |
| 合计 | 106 | 61 个免费条目、45 个本地实现的 Pro 条目 |

[组件详情](components/application/docs/component-detail.tsx) 复用现有外观提供器。切换 BoardUI、Ant、Semi 和浅色、深色、跟随系统时，全站工作区偏好及同源模板同步更新。重置按钮重新挂载当前示例或重载预览页，保留外观和所选变体，不清理浏览器存储。嵌入页面沿用各业务页的权限、数据及原有保存行为。

### 文档和组件的维护

1. [目录清单](components/application/docs/components-index.ts) 定义入口和分组。[静态路由](app/components/%5Bslug%5D/page.tsx) 只读取清单允许的本地文档，未知路径返回 404。
2. 组件示例分别维护在 [基础控件](components/application/docs/catalog-base.tsx)、[组合组件](components/application/docs/catalog-blocks.tsx) 和 [图表](components/application/docs/catalog-charts.tsx)。每项指定主导出和变体函数。示例使用具名导入，状态及局部变量写在函数内部。整页示例使用 [路由映射](components/application/app-shell/local-examples.ts)，设置子页带 WorkspaceProvider。
3. [文档生成脚本](scripts/catalog-docs.mjs) 使用 TypeScript 读取实现模块、参数类型、注释和解构默认值，生成 200 份可复制的示例。Props 展示主导出的组件属性和常用继承属性。Source 展示对应的本地实现文件，组合文件会包含同文件的其他导出。示例依赖项目内的组件、别名及全局样式。
4. 使用 Node.js 22.18 以上支持原生 TypeScript 类型剥离的版本。本次使用 Node.js 24。执行 `npm run dev` 或 `npm run build` 时自动更新忽略目录 `.boardui-docs/`。开发服务运行中调整示例或类型后，执行 `npm run docs:generate` 并刷新页面。新增条目须通过[目录验收](tests/appearance/README.md)。

## 27. 基于原生 DashboardSidebar 的五种导航布局

在本地 `/components/sidebar` 的 Layouts 示例中选择布局。先打开 Chat → Recents → Team conversations → Archive，再切换五个缩略图，可以对比同一条会话在不同布局中的位置。缩略图只影响当前示例，刷新或重置示例会恢复 Left。BoardUI、Ant、Semi 和明暗模式沿用第 26 节的工作区偏好。全站导航切换见第 28 节。

| 选择器 | layout | 一级导航 | 原生组件的使用方式 |
| --- | --- | --- | --- |
| Left | vertical | Home、Chat、Team 选项卡 | 完整 DashboardSidebar，保留各选项卡的头部、切换动画和菜单 |
| Top | horizontal | 顶部下拉触发器 | 复用 DashboardSidebarMenu 菜单行、文件夹及用户和团队菜单，内容区用满宽度 |
| Mixed | mixed | 顶部一级菜单 | DashboardSidebar 只显示当前组的条目和分区 |
| Double | double | 起始侧图标栏 | 相邻的 DashboardSidebar 显示当前组，与图标栏联动 |
| Grouped | grouped | 共用一列 | DashboardSidebar 用带标题的分区展示全部组，保留嵌套文件夹 |

### 27.1 组件分工

- [DashboardSidebar](components/application/dashboard/dashboard-sidebar.tsx) 负责选项卡、搜索、菜单行、角标、文件夹、账号和团队菜单、设置弹窗与折叠动画。新增的 `sections`、`onItemSelect`、`collapsed` 和 `onCollapsedChange` 均可选。处理本地选择时拦截跳转，回调返回 `false` 时允许跟随已有链接。聊天页已有的 `onSubItemSelect` 优先处理子项。
- [NavigationLayout](components/application/dashboard/navigation-layout.tsx) 编排导航与内容区域。[导航模型](components/application/dashboard/navigation-model.ts) 接收与 `DashboardNavTab` 兼容的 `groups`，支持 `items`、`sections` 和一层文件夹子项。各页面使用全局唯一的 key。文件夹仅负责展开，空组跳过，失效选中项回退到第一个可用页面。通过 `selectedKey` 和 `onSelect` 同步宿主路由，也可用 `defaultSelectedKey` 管理本地选择。有 `href` 的条目会继续跳转。
- [NavigationLayoutPicker](components/application/dashboard/navigation-layout-picker.tsx) 只负责布局选择。内容插槽在切换布局时保留当前页面和筛选状态。容器宽度小于 600px 时，Grouped 使用分组抽屉，其余布局使用原生选项卡抽屉。选中后自动关闭，恢复宽屏时沿用原布局和折叠状态。

### 27.2 详情页边界

[本地示例](components/application/docs/examples/navigation-example.tsx) 复用原生三个选项卡的配置，提供本地页面、角标和最近会话。Layouts 将 Support 映射到 Inbox，团队菜单传入空链接表。Layouts、Default 和 Flat 均关闭示例内的全局搜索快捷键监听，保留点击搜索，避免与宿主争抢 Ctrl/⌘ + L。Default 和 Flat 仍可单独对比原生外观。[回归说明](tests/appearance/README.md) 记录交互与布局检查范围。

## 28. 全站导航

在后台或聊天页打开顶栏齿轮 **Preferences → Navigation layout**。默认为 Left，切换时保留当前页面、输入内容和偏好抽屉。组件详情页内的 Layouts 缩略图仍然只操作示例。M6 各阶段的改造和验证范围见第 29 节。

### 28.1 统一业务菜单树

[StarterFrame](components/application/app-shell/starter-frame.tsx) 供 [AppShell](components/application/app-shell/app-shell.tsx) 和 [AgentChat](components/application/agent-chat/agent-chat.tsx) 共用。两类页面各自保留业务标题、操作区、滚动区域和内容状态。外层框架使用第 27 节的布局模型、一级菜单和原生 DashboardSidebar。偏好抽屉由框架持有，切换为 Top 并移除侧栏时仍保持打开。

| 入口 | 页面 |
| --- | --- |
| Dashboard | Overview 后台首页、营销、人力、财务 |
| Applications | 项目看板、日程、支持工单 |
| AI Center | 首页聊天、AI 工作台、AI 聊天、多智能体会话、AI 档案、图片工作台 |
| Team | 团队成员、账单、企业资料、集成 |
| Components | 组件与模板目录、图表库 |
| Pages | 医疗档案、登录、注册 |
| Personal center（头像） | 个人资料、账号安全、修改密码、通知 |

[starterGroups](components/application/app-shell/starter-routes.ts) 统一声明六个业务模块和独立的个人中心，共 26 个本地页面。支持工单仍使用 `/settings/support`。个人入口参与全局搜索和路由匹配，主菜单仅展示业务模块。登录和注册保留独立全屏布局，样式试验页沿用专用界面。

[导航模型](components/application/dashboard/navigation-model.ts) 先按完整路径匹配页面，其次按路径段匹配最长父路径。选中项所属模块来自菜单树。例如 `/components/sidebar` 高亮 Components 下的组件目录，`/settings/account` 归入 Personal center 下的 Profile。增加页面时将唯一键、标签、图标和本地地址加入对应模块，并在巡检中补充预期的路由和父级。

### 28.2 五种布局共用同一份业务数据

| 布局 | 一级入口 | 二级入口 |
| --- | --- | --- |
| Left | 原生可展开菜单，自动展开当前页面的父级 | 在模块下方缩进显示，收起侧栏后点击模块图标重新展开 |
| Top | 顶栏显示六个模块，窄桌面优先保留文字 | 下拉菜单复用原生菜单行 |
| Mixed | 顶栏切换模块 | 侧栏显示当前模块标题和页面 |
| Double | 图标列切换模块 | 相邻侧栏显示当前模块标题和页面 |
| Grouped | 同一侧栏显示六个分组标题 | 展示所有页面，长菜单只滚动条目区 |

- Mixed 和 Double 进入新模块时打开该组首页。所有布局均可在顶栏打开 Quick Search，用 Ctrl/⌘ + K 或原有的 Ctrl/⌘ + L 搜索全部模块。Home、Chat、Team 三个原生选项卡继续用于第 27 节的组件示例。
- 全站沿用原有 `lg` 断点。视口小于 64rem 时从顶栏打开导航抽屉，Grouped 保留分组，其他布局使用 Left 的可展开菜单。抽屉始终展开，回到桌面恢复原布局和折叠状态。导航与偏好使用独立抽屉，Esc 关闭并恢复各自的触发按钮焦点。组件示例仍按自身 600px 容器断点处理。
- [外观偏好](components/foundations/appearance/preferences.ts) 沿用 `boardui:appearance:v1`。新增 `navigationLayout` 和 `navigationCollapsed`，分别保存五种布局值和桌面折叠状态。旧记录缺失或字段无效时逐项回退到 `vertical` 和 `false`，不影响其他外观选项。复用现有跨标签页同步和重置逻辑，无需迁移存储。偏好保存在当前浏览器。
- [全站回归](tests/appearance/global-navigation.mjs) 覆盖布局切换、偏好抽屉、移动导航、焦点恢复、刷新和路由高亮。运行方式见[验收说明](tests/appearance/README.md)。

## 29. M6 后台应用外壳与个人中心

本阶段沿用 React Aria、BoardUI 原生组件和三套设计风格。原估算为 9.5～16 人天，覆盖前端与验收。业务导航、个人账号和浏览器偏好各有独立入口。系统用户、角色、权限、部门、审计和组织切换留待业务模型确定后接入。

| 阶段 | 前端交付 | 计划人天 |
| --- | --- | --- |
| M6.1 | 后台与聊天共用品牌、顶栏、全局搜索、明暗切换按钮、通知和头像 | 2～3 |
| M6.2 | 第 28 节的五种布局共用业务菜单，移动端使用原生 Drawer | 2～3 |
| M6.3 | 头像菜单、个人中心四个入口、退出确认 | 1～2 |
| M6.4 | 右侧偏好抽屉、即时预览、持久化、重置 | 2～4 |
| M6.5 | 业务路由、当前模块、面包屑和组件详情联动 | 1～1.5 |
| M6.6 | BoardUI、Ant、Semi 的响应式和交互验收 | 1.5～2.5 |

### 29.1 外壳和导航

- [StarterFrame](components/application/app-shell/starter-frame.tsx) 集中组织全站顶栏与布局。Left 和 Grouped 的品牌位于侧栏顶部，折叠入口在顶栏。Double 把品牌放在第一列，第二列显示当前模块名称、折叠按钮和子菜单。Mixed 的二级侧栏相同，品牌和一级菜单放入顶部。Top 只保留顶栏和下拉子菜单。
- [DashboardSidebar](components/application/dashboard/dashboard-sidebar.tsx) 增加可选 `menuHeader`，让应用提供固定头部并接管全局操作。复用原生菜单行、折叠和滚动渐隐。默认用法保留原先的账号、搜索、团队卡片和设置示例，在 [Sidebar](http://127.0.0.1:3194/components/sidebar) 和 [Settings Modal](http://127.0.0.1:3194/components/settings-modal) 中单独体验。
- [全局搜索](components/application/app-shell/navigation-search.tsx) 覆盖业务与个人菜单，可搜索模块名或页面名。当前路由驱动面包屑，命中目录子页时再加上实际组件标题。父级指向组内首页，若与当前项或下一级链接相同则只显示文字。小于 40rem 时让出面包屑空间，保留操作按钮。
- [通知中心](components/application/app-shell/notification-bell.tsx) 复用原生 NotificationCenter，示例通知可进入看板、工单、日历和账号安全。点击操作和全部已读都会更新角标。[InboxProvider](components/application/app-shell/inbox.tsx) 在客户端跳转间保留已读状态，刷新后恢复示例数据。

### 29.2 个人中心

| 头像入口 | 路由 | 行为 |
| --- | --- | --- |
| Profile | `/settings/account` | 复用头像、名称、邮箱、语言、时区与演示账号管理，姓名和照片联动成员列表 |
| Account security | `/settings/account/security` | 两步验证、恢复码、通行密钥、会话、第三方账号 |
| Change password | `/settings/account/password` | 仅试用强度提示和验证码重置流程，使用虚构文本和页面提示的演示码 |
| Notifications | `/settings/notifications` | 通知渠道、静默时段和发送测试预览 |
| Sign out | 确认后返回 `/login` | 可取消。无真实服务端会话，不会撤销外部登录 |

[头像菜单](components/application/app-shell/account-menu.tsx)、[团队及个人页签](components/application/team-settings/shared.tsx) 和外壳读取同一套路由。Mixed、Double 已提供二级菜单，宽屏隐藏重复页签。团队数据仍由 `/settings` 下的 WorkspaceProvider 管理，离开该范围或刷新会丢弃演示修改。未连接真实身份、邮件或消息服务。

### 29.3 偏好抽屉

[PreferencesDrawer](components/application/app-shell/preferences-drawer.tsx) 在阅读方向末端打开，LTR 下从右侧滑入。通过 [SettingsAppearance](components/application/settings/settings-appearance.tsx) 切换风格、布局、明暗或跟随系统、强调色、密度、字号和减少动效。可以折叠桌面侧栏，独立开关面包屑、主题快捷按钮和通知铃铛。Top 无侧栏，会禁用折叠选项且保留原值。

新增 `showBreadcrumbs`、`showThemeToggle`、`showNotifications` 三个布尔字段，默认开启，沿用 `boardui:appearance:v1`、受控覆盖及跨标签同步。缺失或非法值逐项回退。变更立即生效，Done 和 Esc 关闭抽屉。Reset appearance 恢复默认外观及导航，不清理业务数据。

### 29.4 本地验收记录

生产构建生成 139 个静态页面。类型检查、82 项单元测试、样式审计、106 份本地组件文档和 200 个示例编译均通过。浏览器使用 Windows 上的 ego-lite，具体脚本见[验收说明](tests/appearance/README.md#全站导航与后台外壳验收m6)。

| 验收对象 | 覆盖范围 | 结果 |
| --- | --- | --- |
| 全站五种布局 | 1440px 三套风格 × 明暗 × 五种布局，320px 三套风格 × 深色 × 五种布局 | 30 组桌面和 15 组移动视口通过 |
| 原版 Sidebar 示例 | 1440px 和 375px，检查宿主搜索隔离、局部折叠、分组、嵌套选中和抽屉焦点 | 30 组桌面和 15 组移动视口通过 |
| 菜单路由 | 20 个业务页面、4 个个人页面和独立登录、注册页 | 26 个本地地址通过 |
| 首页 | 三套风格 × 明暗 × 八种宽度，检查图表、筛选、侧栏、偏好抽屉和客户表焦点 | 48 组通过 |
| 团队与个人设置 | 账单、公司、集成、个人资料、账号安全、密码、通知，三套风格 × 明暗 × 八种宽度 | 336 组通过 |
| 顶栏与页面操作 | 折叠、隐藏和恢复按钮、刷新、通知已读与跳转、搜索、密码取消、面包屑、退出确认 | 通过 |
| 外观 | 三套风格跨页面保留偏好、390px 和 320px 键盘选择、明暗动画中连续点击再切回跟随系统 | 通过 |

以上为桌面浏览器与模拟视口结果。未进行真机触控、读屏软件或线上身份服务验收。

## 30. 演示站多语言与默认中文

### 30.1 使用方式

- 首次访问默认简体中文（`zh-CN`），可在全站顶栏的翻译图标、登录或注册页右上角、个人中心的个人资料页切换 English（`en-US`）。语言名称以对应语言显示。
- 选择立即生效，沿用当前路由和组件状态。语言偏好单独存放在 `boardui:language:v1`，同源标签页通过存储事件同步。浏览器限制存储时在当前页面会话内生效。重置外观不清除语言选择。
- 中文界面的快捷搜索与组件目录保留英文关键字。企业资料、智能体的语言属性仍属于各自的演示数据。

### 30.2 实现与扩展

- `app/layout.tsx` 与 `components/foundations/language/language.tsx` 统一 HTML 语言、React Aria 和模板文案。静态 HTML 输出中文，客户端接管后读取保存的偏好。已选择英文的浏览器首次载入时可能短暂显示中文。
- `components/foundations/language/messages.ts` 维护支持的语言、默认值、中文词典与日期和数量表达式。英文原文是词条索引，未知文案沿用原文。新增界面文案应补充词条与测试。扩展新语言时加入语言列表、译文和提供器分支，并同步检查排版与方向。
- `components/application/app-shell/language-picker.tsx` 复用下拉菜单和选择器。应用外壳根据当前菜单及组件详情生成页面标题，登录注册页由语言提供器提供标题。嵌套预览不覆盖宿主页面标题。
- 业务页面在显示位置使用 `useTranslate()`，保留路由、选项 ID、排序值、图表原始数据和业务状态。已有模板沿用 `useTemplateCopy()`，对代码、输入内容和带 `translate="no"` 的节点保留原文。
- 范围包括后台、五种导航、个人与团队设置、认证、聊天和 AI 工作区、组件目录与详情界面。示例数据与组件预览的处理见第 31 节。金额沿用原始币种，国际化不做汇率或时区换算。

### 30.3 验收

本地生产构建生成 139 个静态页面。检查了无语言偏好的中文首页，以及中文导航的 15 组桌面布局和 3 套风格的 320px 模拟视口。英文回归覆盖 30 组桌面、15 组抽屉、26 个本地路由与后台外壳交互。语言切换专项还核对了刷新记忆、统计周期、个人资料、检索和注册页输入保留。脚本入口见 [验收说明](tests/appearance/README.md)。

## 31. 演示数据与组件中文补全

### 31.1 译文边界

- 中文模式显示内置客户、成员、员工和患者示例姓名，以及营销活动、日历、看板、工单消息、智能体、图表和图片提示词的中文文本。在成员、客户、看板和工单中保留按原文检索的能力。
- 区分内置样本与用户内容。看板和日程按记录标识、原始字段判断，工单按内置消息和新回复区分。新输入的工单主题、正文和回复保留原文。表格选项保留原始键值，显示和搜索可使用列的 `displayText`，复制和导出保留数据值。
- 保留邮箱、网址、文件路径、代码、属性标识、技术缩写、产品和模型名称。演示文件的描述性标题可翻译，实际附件名保持原样。外部官网和第三方内容不在本地翻译范围内。

### 31.2 组件演示与文档

- 目录卡片、独立示例、设置弹窗、辅助说明和读屏标签使用应用的翻译上下文。选项、标签页和路由仍用原始标识。业务字段需要单独判断来源，避免对用户输入做全文替换。
- 构建时 `scripts/catalog-docs.mjs` 用 `scripts/prop-descriptions.mjs` 匹配规范化后的源注释，为当前组件生成 `descriptionZh`。详情页按界面语言读取说明，保留属性类型、默认值和源码。当前词表覆盖 292 条不同的属性说明。
- 新增示例时检查正文、弹层、空状态、选项、校验以及无障碍名称。用 `useTranslate()` 翻译显示文案，避免把结果写回数据主键或选项值。没有语言上下文时沿用组件原始文案。

### 31.3 本地验收范围

在 ego-lite 中逐项载入 26 个演示入口和 106 个本地组件详情页的 200 个示例，检查可见文本和无障碍标签。另行展开设置弹窗的 12 个分区，并验证成员、工单、看板中文检索和组件属性说明切换。全量载入检查不代表已逐一触发所有错误、悬停和嵌套交互。回归命令见 [演示站语言验收](tests/appearance/README.md#演示站语言验收)。

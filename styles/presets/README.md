# BoardUI 外观预设

[改造方案](../../BoardUI多设计风格改造方案.md) · [验收说明](../../tests/appearance/README.md) · [预设清单](presets.ts)

## 使用方式

固定 BoardUI 的项目引入 `styles/core.css`，不要求设置根属性或挂载 Provider。沿用原有 Tailwind v4 扫描和路径别名配置。需要动态切换三套风格时，按顺序加载以下入口。固定 Ant 或 Semi 时，仅保留 core.css 和对应的预设入口。

```css
@import "./styles/core.css";
@import "./styles/presets/ant/index.css";
@import "./styles/presets/semi/index.css";
```

在 `html` 设置 `data-boardui-preset="ant"` 选用 Ant，设置 `semi` 选用 Semi，设置 `boardui` 选用包含对比度调整的 BoardUI。静态页面用 `class="dark"` 控制深色，用 `data-density="compact"`、`data-font-size="large"`、`data-motion="reduced"` 调整表现。方向仍由文档语言、dir 与 DirectionProvider 共同指定。字体文件由宿主负责加载。

动态页面参考[应用根布局](../../app/layout.tsx)和[外观设置](../../components/application/settings/settings-appearance.tsx)。每份文档只挂载一个 [BoardUIProvider](../../components/foundations/appearance/provider.tsx)，由它统一管理根属性与门户。由子组件调用 `useAppearance()` 取得 `value`、`change(patch)` 和 `reset()`。不支持同页局部嵌套预设。

- `value` 支持逐字段受控。用户操作通过 `onChange` 提交完整候选值，宿主更新属性后生效。未受控字段按已保存值、`defaultValue`、内置默认值的顺序解析。
- 最新键为 `boardui:appearance:v1`，缺失时先读取 M1 试点记录，再兼容旧主题与品牌键。旧记录不删除。显式蓝色与恢复预设默认分开处理。重置不会修改语言、方向和业务草稿。
- 系统明暗只影响跟随系统模式。系统或用户任一要求减少动画时，实际根属性为 reduced。缺少所选预设的就绪标记时，Provider 在挂载时退回 BoardUI。
- M3 在根布局执行 `appearanceBootstrap`，试点只额外设置简体中文。SSR 复用偏好解析时传入与 Provider 相同的初值和受控字段。普通路由和试点共用偏好，关闭试点开关不影响正式页面上的外观设置。

## 组件约定

| 组 | 样式与交互边界 |
| --- | --- |
| A | 按钮、按钮组、输入外壳、步进、搜索与时间字段共享高度与圆角。多行输入按行数和内容重新测量。显式尺寸优先 |
| B | 普通与卡片选择控件保留语义状态，滑杆不改拖动坐标。检查标签、胶囊和分段指示器在两个方向的实测位置 |
| C | 菜单表面、行与选中态分开。选择器保持受控值，组合框保留多选和分组。打开菜单时避免浏览器滚动锚定干扰，尺寸改变后通知 React Aria 更新定位 |
| D | 弹窗、抽屉、提示框及 body 下的通知沿用原有焦点和关闭机制。Toast 复用 Notification。快速关闭保护依赖 React Aria 1.23 的初始裁剪样式，升级时重跑门户用例 |
| E | 日期范围保留起止与中间状态，颜色值和验证码方向独立。提及输入沿用编辑模型，文件示例只模拟上传 |
| F | 普通表格仍导出原集合组件。密度支持默认行距和树行高，分页按容器计算。DataGrid 与 DataTable 可分别覆盖全局密度 |
| G | 内容组件按需使用面板、标签、进度条和菜单变量。语义状态、第三方标志、真实内容色不统一改成强调色 |

紧凑密度只缩减声明支持的默认规格。普通按钮的 BoardUI 舒适和紧凑高度分别为 36px、32px，Ant 分别为 32px、28px。无障碍移动端输入保留 16px 下限。字号步长作用于复合排版工具，不修改根 rem。

## 应用模板

在 Dashboard 或聊天页面的侧边栏打开 **Settings → Appearance**。Design style 切换 BoardUI、Ant 和 Semi，Theme 选择 Light、Dark 或 System。Accent color 的 Default 只撤销指定的品牌色。Reset appearance 同时恢复风格、主题、品牌色、密度、字号与动效，保留各表格的局部覆盖。

应用额外引入 [application.css](../components/application.css) 和 [appearance-preview.css](../components/appearance-preview.css)，分别用于应用布局与控件，以及外观页的缩略图。独立分发应用模板时同时带上所用的样式和 hooks。基础组件仍可仅引入 core.css 和可选的预设入口。

[表格密度](../../components/foundations/appearance/table-density.ts)默认跟随文档根属性。局部设置只在当前实例有效，选择 Follow global 可恢复继承。DataGrid 的普通行高为 44px，紧凑为 36px，三个预设共用此规格。调整时同步核对虚拟窗口、滚动锚点、分页键及汇总行。布局变化保留编辑行，点击菜单引起的真实失焦仍会尝试提交。表格测试入口与实测边界见 [M3 记录](../../tests/appearance/README.md#m3)。

<a id="semi"></a>

## Semi 预设

参考 [Semi 默认主题 2.105.2](https://github.com/DouyinFE/semi-design/blob/v2.105.2/packages/semi-theme-default/scss/global.scss)、[按钮主题](https://semi.design/zh-CN/basic/button)和[输入框](https://semi.design/zh-CN/input/input)，核对日期为 2026-12-28。项目采用 Semi 的圆角层级与交互填充，保留 BoardUI 的组件结构、语义品牌蓝、字号与字体、受控行为和键盘约定。没有引入 Semi 运行时。

- 普通控件高 32px，紧凑或显式 small 为 24px。控件、菜单和模态框圆角分别为 3、6 和 12px。主操作沿用实色强调，次操作及字段采用中性填充。明暗模式分别使用 5% / 9% / 13% 和 12% / 16% / 20% 的语义前景混色。文字、焦点、错误态和选中项继续使用 BoardUI 的对比度约束。
- 继承既有品牌色阶、图表、状态色、复合排版、移动输入下限、无障碍和方向行为。虚拟表格沿用 44px 与 36px，客户表格按真实内容计算。小号选择器低于操作按钮的高度时，骨架仍与操作列对齐。
- 试点用 Alt + Shift + S 按 BoardUI → Ant → Semi → BoardUI 循环。正常页面在外观设置里选择。切回其他风格时无需移除已加载的样式表。
- 风格识别由 [presets.ts](presets.ts) 驱动。新增预设同时在应用根布局引入 CSS，以 `--bui-<id>-ready: 1` 标识可用，并补齐指标和独立验收。启动脚本和客户端均向内部偏好解析器传入 `presetIds`。宿主使用 Provider 或启动脚本时调用方式不变。

## 三套风格的一致性

设置里的三个预览共用现有单选组件。缩略图展示输入框和按钮的圆角、描边、填充及渐变，跟随当前明暗和品牌色。预览不挂载交互控件，也不会改变文档级外观。修改设计规范时同步调整 [预览样式](../components/appearance-preview.css)，实际控件规格仍由预设入口决定。

| 项目 | BoardUI | Ant | Semi |
|---|---|---|---|
| Dashboard | 圆润面板、渐变图标和胶囊搜索 | 浅深模式各自的次级画布、带描边的主表面、实色图标 | 平面细边线、浅色图标底和填充式搜索 |
| 统计及图表卡片圆角 | 16px | 8px | 6px |
| 设置字号选择框默认高度 / 圆角 | 38px / 10px | 32px / 6px | 32px / 3px |
| 客户表格操作按钮边长 | 32px | 28px | 24px |

复用次操作样式时，包含 `buttonStyles.variant.secondary` 中的 `bui-button-secondary` 标记，这样下拉触发器和按钮共享悬停、展开与按压反馈。表格操作列最小高度维持 32px，骨架与对应小号按钮等大。下拉选项保留选中背景，键盘焦点独立绘制轮廓。

<a id="m42"></a>
## M4.2 控件与排版

三套预设共享语言字体和字号设置。Ant、Semi 入口通过 `@reference` 使用 [复合排版](../typography.css)，分发时保留该文件与入口的相对路径。下表为标准字号下的 CSS 像素值。表格和菜单行高取单行纯文本样例，额外内容可以撑高行。

| 项目 | BoardUI | Ant | Semi |
|---|---|---|---|
| 标准按钮字重 | 500 | 400 | 600 |
| 弹窗标题字号 / 行高 / 字重 | 14 / 20 / 500 | 16 / 24 / 600 | 18 / 24 / 600 |
| 表头 / 正文字重 | 500 / 500 | 600 / 400 | 600 / 400 |
| 基础表格舒适 / 紧凑行高 | 41 / 33 | 55 / 29 | 53 / 33 |
| 客户表格舒适 / 紧凑行高 | 59 / 45 | 65 / 41 | 65 / 45 |
| 中号开关宽 × 高，滑块直径 | 42 × 24，18 | 44 × 22，18 | 40 × 24，18 |
| 页码舒适 / 紧凑边长 | 32 / 32 | 32 / 28 | 32 / 24 |
| 线形标签页舒适 / 紧凑高度 | 36 / 36 | 46 / 36 | 52 / 36 |
| 默认 Select 普通 / 选中字重 | 500 / 500 | 400 / 600 | 400 / 600 |
| 默认 Select 舒适 / 紧凑行高 | 32 / 28 | 32 / 28 | 36 / 28 |

分页在自身范围内设置按钮尺寸。紧凑密度与窄屏分页布局分别处理。表格局部尺寸优先，虚拟表格仍由行高逻辑控制。线形标签页的间距不影响胶囊标签页。

BoardUI 输入框悬停时内圈从 1px 加粗到 2px，聚焦后使用强调色。Semi 单日与日期范围入口共享输入框填充，悬停由底色提示，聚焦或展开使用强调色内圈。错误态保留错误色，键盘焦点保持独立可见。

## 扩展与回退

在共享入口定义通用变量或就地提供缺省值。预设只覆盖有差异的部分，使用 `data-slot` 定位，不按业务页面结构选取后代。调整浮层和交互控件后，检查禁用、错误、选中、焦点、动效及门户。新增预设还要同步类型、白名单、样式入口、就绪检查、首屏和验收矩阵。

执行 `node tests/appearance/audit.mjs --json` 查看各目录的本地依赖、外部包、静态部件名、变体声明和变量继承关系。结果来自源码扫描，动态生成的类、状态组合与运行时值需要结合浏览器验证。

回退固定预设时，移除对应预设入口及文档属性。动态宿主同时移除首屏初始化和 Provider。组件源码与 core.css 的依赖应成套交付。正式构建不启用试点开关。

# BoardUI 外观预设

[改造方案](../../BoardUI多设计风格改造方案.md) · [验收说明](../../tests/appearance/README.md) · [预设清单](presets.ts)

## 使用方式

固定 BoardUI 的项目引入 `styles/core.css`，不要求设置根属性或挂载 Provider。沿用原有 Tailwind v4 扫描和路径别名配置。固定 Ant 或需要两套风格的项目按顺序加载以下入口。

```css
@import "./styles/core.css";
@import "./styles/presets/ant/index.css";
```

在 `html` 设置 `data-boardui-preset="ant"` 选用 Ant，设置 `boardui` 选用包含对比度调整的 BoardUI。静态页面用 `class="dark"` 控制深色，用 `data-density="compact"`、`data-font-size="large"`、`data-motion="reduced"` 调整表现。方向仍由文档语言、dir 与 DirectionProvider 共同指定。字体文件由宿主负责加载。

动态页面参考 [试点布局](../../app/style-pilot/layout.tsx) 和 [预览设置](../../components/application/docs/pilot-appearance.tsx)。每份文档只挂载一个 [BoardUIProvider](../../components/foundations/appearance/provider.tsx)，由它统一管理根属性与门户。由子组件调用 `useAppearance()` 取得 `value`、`change(patch)` 和 `reset()`。不支持同页局部嵌套预设。

- `value` 支持逐字段受控。用户操作通过 `onChange` 提交完整候选值，宿主更新属性后生效。未受控字段按已保存值、`defaultValue`、内置默认值的顺序解析。
- 最新键为 `boardui:appearance:v1`，缺失时先读取 M1 试点记录，再兼容旧主题与品牌键。旧记录不删除。显式蓝色与恢复预设默认分开处理。重置不会修改语言、方向和业务草稿。
- 系统明暗只影响跟随系统模式。系统或用户任一要求减少动画时，实际根属性为 reduced。缺少 Ant 样式时，Provider 在挂载时退回 BoardUI。
- 试点的首屏脚本预设简体中文，独立宿主需按自身语言决定启动逻辑。SSR 复用偏好解析时传入与 Provider 相同的初值和受控字段。此阶段普通应用路由沿用原有入口。

## 组件约定

| 组 | 样式与交互边界 |
| --- | --- |
| A | 按钮、按钮组、输入外壳、步进、搜索与时间字段共享高度与圆角。多行输入按行数和内容重新测量。显式尺寸优先 |
| B | 普通与卡片选择控件保留语义状态，滑杆不改拖动坐标。检查标签、胶囊和分段指示器在两个方向的实测位置 |
| C | 菜单表面、行与选中态分开。选择器保持受控值，组合框保留多选和分组。打开菜单时避免浏览器滚动锚定干扰，尺寸改变后通知 React Aria 更新定位 |
| D | 弹窗、抽屉、提示框及 body 下的通知沿用原有焦点和关闭机制。Toast 复用 Notification。快速关闭保护依赖 React Aria 1.23 的初始裁剪样式，升级时重跑门户用例 |
| E | 日期范围保留起止与中间状态，颜色值和验证码方向独立。提及输入沿用编辑模型，文件示例只模拟上传 |
| F | 普通表格仍导出原集合组件。密度支持默认行距和树行高，分页按容器计算。虚拟表格留在 M3 |
| G | 内容组件按需使用面板、标签、进度条和菜单变量。语义状态、第三方标志、真实内容色不统一改成强调色 |

紧凑密度只缩减声明支持的默认规格。普通按钮的 BoardUI 舒适和紧凑高度分别为 36px、32px，Ant 分别为 32px、28px。无障碍移动端输入保留 16px 下限。字号步长作用于复合排版工具，不修改根 rem。

## 扩展与回退

在共享入口定义通用变量或就地提供缺省值。预设只覆盖有差异的部分，使用 `data-slot` 定位，不按业务页面结构选取后代。调整浮层和交互控件后，检查禁用、错误、选中、焦点、动效及门户。新增预设还要同步类型、白名单、样式入口、就绪检查、首屏和验收矩阵。

执行 `node tests/appearance/audit.mjs --json` 查看各目录的本地依赖、外部包、静态部件名、变体声明和变量继承关系。结果来自源码扫描，动态生成的类、状态组合与运行时值需要结合浏览器验证。

回退固定预设时，移除 Ant 入口及对应文档属性。动态宿主同时移除首屏初始化和 Provider。组件源码与 core.css 的依赖应成套交付。正式构建不启用试点开关。

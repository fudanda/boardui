# M8.7-B/C · 展示站清理与独立 UI 归档复验

2027-01-01，Windows，Bun 1.5.0、Node.js 22.20.0、npm 10.9.3。只验证 UI 归档及展示站。未启动平台、验证托管入口、压测表格或发布 npm 包。

## 重现

在仓库根目录执行 `bun run build:ui`、`bun run test:ui`、`bun run test:ui:archive`。最后一条命令使用 npm 打包，在系统临时目录新建空的 React 工程，安装本次归档和 React 19.3.1，检查依赖、内容、模块解析、类型、SSR 及浏览器生产构建。npm 优先使用缓存，缺少依赖时需要访问注册表。完成后删除临时工程。展示站验证见[仓库命令](../../README.md#本地验证)。

- `@fanoquench/ui@0.1.0-beta.1` 本地归档 SHA-256 为 `c4706dea10c3171b9a14de20d35733f07db404d9824c934b6a39261efcaa526b`，与平台本轮使用的归档一致。366 个构建文件，含清单、说明和许可共 370 个文件。14 个入口含 1 个 CSS 入口。
- 仓外安装只有一份 React 和 React DOM。无 Next.js、平台 SDK、Ant Design 或业务插件依赖。NodeNext、Bundler 严格类型检查和 DashboardShell 等公开组件服务端渲染通过。
- 展示站生成 226 篇文档，编译 334 个示例，核对 870 项双语属性。类型检查、样式审计、200 项测试和生产构建通过，生成进度 273/273。Node 加载部分 TypeScript 文件提示未声明模块类型，未导致失败。

## 独立页面

运行 `bun run test:ui:archive --serve`，在浏览器打开打印的本地随机端口。仅用 [测试入口](consumer.jsx) 和已安装的公开包，按 Ctrl+C 结束。以下为 ego-lite 实测，交互步骤不计入自动测试。

1. 首次进入为中文。Tab 聚焦第一个按钮，Enter 循环切换三套预设，Tab 进入 Theme，Space 切换明暗，Shift+Tab 返回预设。FanoQuench UI、Ant、Semi 的按钮计算圆角分别为 10、6、3 px，三套预设明暗切换后正文颜色均变化。Ant 和 Semi 只是预设名称。
2. 保持 Ant 和暗色刷新，首屏恢复为 Ant 暗色，资源记录只有本地 consumer.js 与 consumer.css。单次刷新 FCP 为 72 ms，不作为性能基准。
3. 切换 en-US 与 zh-CN，密码显隐按钮的辅助名称分别为 Show password 和显示密码。中文下用 Tab 聚焦按钮后 Space 切换为隐藏密码，输入框类型同步变化。未做真实读屏测试。
4. 选择 ar，根元素方向变为 RTL。320、390、1366 像素三档的页面宽度与视口一致。此项验证布局方向，未对阿拉伯语做翻译验收。

## 旧名审计

修正展示站聊天提示与示例、组件目录、资料标题、推广卡片的默认辅助标签以及预设文档中的旧样式类名。检查了清单、锁文件、安装归档、展示站 137 个 JS 分块与 272 个 HTML 文件。公开包代码、声明和样式均未发现旧包导入或旧品牌。保留项如下。

- `LICENSE`、`packages/ui/{LICENSE,NOTICE}`、`components/base/token-input/` 保留上游版权及修改说明。
- `components/foundations/appearance/import-site-preferences.ts` 保留旧存储键和旧预设值的导入映射。此逻辑只供展示站使用。
- `components/application/{app-shell,docs,studio}/` 保留实际指向上游的来源、示例、预览及参考网址。资料按真实域名分组，未将上游网站标为本站。
- 展示站文档内嵌的组件源码注释保留设计稿、来源、兼容和许可说明。历史计划、上游工具、CLI、贡献文档及文件路径如实保留原名。

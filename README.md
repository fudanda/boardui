# FanoQuench UI

本仓库包含私有 Next.js 展示站 `@fanoquench/ui-site` 和独立 React 组件库 [`@fanoquench/ui`](packages/ui/README.md)。两者共用 `components/`、`styles/` 和 `utils/` 下的作者源。库的公开接口由 [packages/ui](packages/ui) 定义，展示站、AI 接口、示例数据及静态素材不随库分发。

[M8 现行清单与交接](BoardUI企业级React组件库完善计划.md#m8-tasks) · [包用法与导出](packages/ui/README.md) · [外观预设](styles/presets/README.md) · [贡献指南](CONTRIBUTING.md)

## 本地开发

使用 Node.js 24 和 Bun 1.4.4。在独立工作树根目录安装依赖并启动展示站。

```sh
bun install --frozen-lockfile --ignore-scripts
bun run dev
```

按终端显示的本机地址打开 [`/components`](app/components/page.tsx) 浏览组件，或查看 [`/enterprise/sessions`](app/enterprise/sessions/page.tsx) 和 [`/enterprise/dictionaries`](app/enterprise/dictionaries/page.tsx) 的示例数据。开发与生产构建会先生成目录文档。修改目录后可单独运行 `bun run docs:generate`。

[`/`](app/page.tsx) 是聊天示例，历史保存在当前浏览器。无密钥时可体验示例回复。需要真实请求时，参照 [环境变量示例](.env.example) 在本地 `.env.local` 设置 `AI_API_KEY`，按需设置 `AI_PROVIDER` 或 `CHAT_MODEL`。自定义 `AI_BASE_URL` 需同时指定模型。密钥仅供[服务端路由](app/api/chat/route.ts)读取，请勿提交。开放聊天入口前应限制访问与用量，避免他人消耗密钥额度。

## 组件目录

| 查找内容 | 源码入口 |
| --- | --- |
| 展示站目录与示例 | [组件索引](components/application/docs/components-index.ts) · [企业组件目录](components/application/docs/catalog-enterprise.tsx) · [示例](components/application/docs/examples/) |
| 基础控件 | [全部基础组件](components/base/) · [Button](components/base/buttons/button.tsx) · [输入框](components/base/input/input.tsx) · [抽屉](components/base/drawer/drawer.tsx) |
| 应用组件 | [应用目录](components/application/) · [AppShell](components/application/workspace/app-shell.tsx) · [ProTable](components/application/pro-table/pro-table.tsx) · [ProForm](components/application/pro-form/pro-form.tsx) |
| 基础能力与样式 | [基础目录](components/foundations/) · [外观](components/foundations/appearance/provider.tsx) · [方向](components/foundations/direction/direction.tsx) · [语义变量](styles/theme.css) · [排版](styles/typography.css) |

站内代码使用 `@/` 访问作者源。目录还包含展示用和规划中的条目，仓外项目仅使用[包清单](packages/ui/package.json)中公开的入口。

## 在 React 工程中使用

当前开发包未发布。在仓外工程按[交接记录](BoardUI企业级React组件库完善计划.md#m8-tasks)核对归档路径、SHA-256 和完整性后，使用 `npm install /path/to/fanoquench-ui-0.1.0-beta.1.tgz` 安装，将示例路径替换为本地路径。宿主提供版本匹配且满足 `^19.2.4` 的 React 和 React DOM，各保留一个实例。入口只加载一次编译后的 CSS，其中含 Tailwind 基础重置，字体由宿主提供。

```tsx
import { Button, FanoQuenchUIProvider } from "@fanoquench/ui";
import "@fanoquench/ui/styles.css";

export function App() {
  return (
    <FanoQuenchUIProvider locale="zh-CN" defaultValue={{ preset: "fanoquench-ui", mode: "system" }}>
      <Button>保存</Button>
    </FanoQuenchUIProvider>
  );
}
```

每个文档使用一个外观 Provider。业务宿主可用 `value` 和 `onChange` 控制 `fanoquench-ui`、`ant`、`semi` 三套预设，按用户和企业分别保存偏好。给 AppShell 的父容器设置明确高度。子路径与类型见[组件库说明](packages/ui/README.md)。

## RTL 与混合语言

整页阿拉伯语使用 `<html lang="ar" dir="rtl">`，同时传入 `<FanoQuenchUIProvider locale="ar">`。希伯来语用 `he`，简体中文用 `zh-CN` 和 `ltr`。服务端首屏也应保持一致。混合语言区域可从 `@fanoquench/ui/appearance` 导入 `DirectionProvider`，嵌套 `<DirectionProvider locale="he">` 同步 React Aria 的键盘方向与浮层定位。

自定义浮层根节点使用 `dir={useDirection()}`。布局用 `start`、`end` 等逻辑方向，导航图标和抽屉动效随方向镜像，代码、邮箱、网址和验证码保持 LTR。翻译与日期、数字格式由应用单独处理。参见[方向图标](utils/directional-icon.ts)和[逻辑滚动](utils/scroll-direction.ts)。

## 本地验证

在独立工作树根目录运行。先停止该工作树自己的开发预览，避免与生产构建共用输出目录。

```sh
bun run build:ui
bun run test:ui
bun run test:ui:archive
bun run docs:generate
bun run typecheck
bun run test
node tests/appearance/audit.mjs
node tests/appearance/catalog-docs.mjs
bun run build
```

执行 `bun run test:ui:archive --serve` 可在临时空工程打开已安装归档的[独立验证页](tests/archive/README.md)，无需启动 Next.js 或平台。

需要生成新候选时，在仓外准备新的空目录，执行 `npm pack ./packages/ui --ignore-scripts --json --pack-destination <目录>`。核对版本、归档名、完整性和文件清单，保留已有归档。更多验证入口见[外观测试说明](tests/appearance/README.md)。

`bun run test:ui` 默认验证当前构建的公开包。复核归档时，在独立 npm 工程中安装该归档、版本匹配的 React 和 React DOM 以及对应的 `@types/react`、`@types/react-dom`。在本仓根目录执行 `node scripts/test-ui-consumer.mjs <独立工程目录>`，检查 NodeNext 与 Bundler 两种解析方式、全部公开入口的声明、样式导入和自适应布局。脚本使用本仓 TypeScript，在目标工程内创建临时测试目录，完成后自动清理，不改动其依赖。

## 上游和历史

组件基于 Mertcan Dundar Esmergul 的 [BoardUI 免费源码](https://github.com/BoardUI/boardui)，保留 [MIT 许可](LICENSE)。上游 [Pro 条款](https://www.boardui.com/license) 与免费源码分开。真实的上游 CLI `npx boardui`、插件、技能和来源链接沿用原名。历史计划和验收记录描述原提交，按当时的版本阅读。

上游组件可通过 `npx boardui@latest list` 查询，`npx boardui@latest add direction` 会向目标工程写入上游源码。接入本仓开发版本时使用上面的本地归档。展示站在首次读取新键时导入原有 v1 外观偏好，只保存校验过的字段并保留原记录。

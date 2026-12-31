# 本地变体交互检查

清单来自本地目录和生成的文档。对每个变体依次应用 FanoQuench UI、Ant、Semi，明暗模式、中英文和 1440、1024、768、390、320 像素视口。高度 844，缩放系数 1，减少动效。视口模拟不覆盖真机触控。

在空闲的本地工作副本根目录运行。测试构建会暂时添加 `app/variant-matrix/page.jsx`，构建结束后删除源文件。**不要发布测试构建。**

```sh
node tests/appearance/matrix/build.mjs
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 32691
```

按 ego-browser 技能在同一个任务空间里执行以下脚本。下例从新任务开始。已有任务时复用任务空间和专用标签页。使用空闲的本地端口、绝对路径和新的输出文件名。

```js
const task = await createTaskSpace("FanoQuench UI variant matrix");
const { run, widths } = await import("file:///D:/boardui/tests/appearance/matrix/run.mjs");
for (let i = 0; i < widths.length; i++) {
  const page = i ? await task.newPage() : task.page("p1");
  await page.goto("http://127.0.0.1:32691/variant-matrix?size=" + (i + 1));
  await page.waitForFunction(() => !!window.matrix);
}
await run(task, { output: "D:/boardui/out/run1.jsonl" });
```

- 每个标签页使用独立的会话存储。普通示例按单个变体挂载到真实详情组件，页面示例直接挂载页面。检查环境、渲染、主操作前后状态和容器横向溢出。展示项验证切换到源码标签，禁用项先检查点击无效。夹具用最小文档占位，源码内容由独立的文档检查覆盖。
- 页面内使用 DOM 事件操作控件，悬停、多选树和取色器使用浏览器指针或键盘。文件使用测试数据。拦截复制、打印和链接，检查触发结果或参数。不会实际打印、跳到外部站点或写入系统剪贴板。
- 可向 `run` 传入 `tests` 索引数组、`configs` 环境数组、`sizes` 宽度数组，或用 `retry` 传入需复测的原始记录。只对相同清单复用索引。分批运行时沿用任务空间，每批输出到新文件。
- 按先后顺序传入 JSONL。报告按组件、变体、宽度、风格、模式和语言去重，保留尝试次数并使用最后一次结果。在 `out/variant-results.csv` 查看明细。缺项、报错或横向溢出超过 1 像素都会使检查失败。

```sh
node tests/appearance/matrix/report.mjs out/run1.jsonl
```

浏览器工作结束后，在新的 ego-browser 回合运行以下代码。

```js
const task = await useTaskSpace("FanoQuench UI variant matrix");
await task.finish({ keep: [] });
```

停止本地测试服务，再运行 `npm run build` 恢复常规构建，确认路由列表中没有 `/variant-matrix`。

// Import from an ego-browser round with five dedicated local fixture pages.
import { exercise } from "./exercise.mjs";
import { pointerActions } from "./hover.mjs";
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import assert from "node:assert/strict";

export const widths = [1440, 1024, 768, 390, 320];
export const themes = ["fanoquench-ui", "ant", "semi"].flatMap(preset =>
  ["light", "dark"].flatMap(mode => ["en-US", "zh-CN"].map(lang => ({ preset, mode, lang }))));

export async function run(task, { output, tests, configs = themes, sizes = widths, retry, shardWidth }) {
  const tabs = await task.tabs();
  const pages = widths.map((width, index) => {
    const tab = tabs.find(t => t.openedBy === "agent" && t.url.endsWith("/variant-matrix?size=" + (index + 1)));
    assert.ok(tab, "Missing local matrix page " + (index + 1));
    return { width: shardWidth || width, index, p: task.page(tab.label) };
  });
  await pages[0].p.waitForFunction(() => !!window.matrix);
  const manifest = await pages[0].p.evaluate(() => window.matrix.cases);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, "", { flag: "wx" });
  // CDP calls and pointer actions both invalidate refs in the shared task space.
  let queue = Promise.resolve();
  function serial(action) {
    const pending = queue.then(action);
    queue = pending.then(() => undefined, () => undefined);
    return pending;
  }
  const results = await Promise.allSettled(pages.filter(({ width }) => sizes.includes(width)).map(async ({ p, index, width }) => {
    assert.match(await p.url(), /^http:\/\/127\.0\.0\.1:\d+\/variant-matrix\?/);
    try {
      await serial(async () => {
        await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, mobile: false, deviceScaleFactor: 1 });
        await p.cdp("Page.addScriptToEvaluateOnNewDocument", { source:
          "if(location.origin===" + JSON.stringify(new URL(await p.url()).origin) +
          ")Object.defineProperty(window,'localStorage',{value:sessionStorage,configurable:true})" });
        await p.reload();
        await p.waitForFunction(() => !!window.matrix && document.fonts.status === "loaded");
        await p.snapshot({ scope: "full_page" });
      });
      await p.evaluate(() => {
        if (window.localStorage !== window.sessionStorage) throw Error("Use tab-local storage");
      });
      for (const theme of configs) {
        const selected = retry ? retry.filter(r => r.width === width && r.preset === theme.preset &&
          r.mode === theme.mode && r.lang === theme.lang).map(r => r.i) : (tests ?? manifest.map((_, i) => i));
        const ids = selected.filter((_, i) => !shardWidth || i % widths.length === index);
        const pointer = ids.filter(i => ["tooltip", "ellipsis-text", "revenue-chart-card", "multi-tree-select", "color-picker"].includes(manifest[i][0]) ||
          manifest[i].join("/") === "stat-cards/Footer");
        if (pointer.length) {
          const rows = await serial(() => pointerActions(p, { tests: pointer, ...theme, width }));
          await appendFile(output, rows.map(row => JSON.stringify(row) + "\n").join(""));
        }
        const rest = ids.filter(i => !pointer.includes(i));
        for (let start = 0; start < rest.length; start += 5) {
          const batch = rest.slice(start, start + 5);
          if (batch.some(i => manifest[i][0] === "chat-starter"))
            await p.evaluate(() => sessionStorage.removeItem("fanoquench-ui:agent-chat-demo"));
          const rows = await p.evaluate(exercise, { tests: batch, ...theme, width });
          assert.equal(rows.length, batch.length);
          rows.forEach((row, i) => {
            assert.deepEqual([row.slug, row.variant], manifest[batch[i]]);
            assert.notEqual(row.error, "wrong environment");
          });
          await appendFile(output, rows.map(row => JSON.stringify(row) + "\n").join(""));
        }
      }
    } finally {
      await serial(() => p.cdp("Emulation.clearDeviceMetricsOverride"));
    }
  }));
  for (const result of results) if (result.status === "rejected") throw result.reason;
}

// Run on a dedicated ego-lite page at /enterprise/analytics with the built-in demo records.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { appearance, frames, matrix } from "./enterprise.mjs";

const size = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });
const details = "[data-slot=entity-detail]";
const trend = "[data-kind=line] svg";
const charts = [
  ["环形图", "[data-slot=pie-chart]"], ["饼图", "[data-slot=pie-chart]"],
  ["分组柱图", "[data-kind=bar]"], ["堆叠柱图", "[data-kind=bar]"], ["横向柱图", "[data-kind=bar]"],
  ["面积图", "[data-kind=area]"], ["组合图", "[data-kind=mixed]"], ["活动热力图", "[data-slot=heatmap-chart]"],
  ["散点图", "[data-slot=scatter-chart]"], ["桑基图", "[data-slot=sankey-chart]"], ["矩形树图", "[data-slot=treemap-chart]"],
];

async function session(page, run) {
  const locale = "fanoquench-ui:language:v1";
  const original = await page.evaluate(k => localStorage.getItem(k), locale);
  const snap = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snap();
    await page.click(selector, { timeout: 6000 });
    await frames(page);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const choose = async (label, name) => {
    await click('button[aria-label="' + label + '"]');
    await click('role:option[name="' + name + '"]');
  };
  const detail = async () => {
    const ref = (await snap()).split("\n").map(l => l.match(/button (@\d+) .*"详情"/)?.[1]).find(Boolean);
    assert.ok(ref);
    await page.click(ref);
    await page.waitForSelector(details);
    await frames(page);
  };
  const escape = async () => {
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=dialog]", { state: "hidden", timeout: 5000 });
    await frames(page);
  };
  try {
    await size(page, 1440);
    await appearance(page, { [locale]: "zh-CN" });
    await button("重置示例");
    await page.waitForSelector(trend);
    return await run({ button, click, choose, detail, escape });
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: original });
  }
}

export function verifyAnalyticsLayout(page) {
  return session(page, async ({ choose, detail, escape }) => {
    const results = {};
    for (const [name, selector] of [...charts, ["日志详情", details]]) {
      if (selector === details) await detail();
      else if (name !== "环形图") await choose("图表类型", name);
      const widths = [1440, 1024, 768, 390, 320];
      results[name] = widths.length * await matrix(page, async lang => {
        for (const width of widths) {
          await size(page, width);
          await frames(page);
          const state = await page.evaluate(selector => {
            const area = document.querySelector(selector);
            const elements = [document.documentElement, area, ...document.querySelectorAll(
              "[data-slot=layout-scroll],[data-slot=analytics-demo],[data-slot=chart-panel],[data-slot=stat-grid],[data-slot=entity-detail],[data-slot=json-viewer]")];
            const overflow = elements.filter(el => el?.clientWidth && el.scrollWidth > el.clientWidth + 2)
              .map(el => [el.dataset.slot || el.tagName, el.scrollWidth, el.clientWidth]);
            return { overflow, visible: !!area?.offsetWidth && !!area.offsetHeight,
              title: document.querySelector("[data-slot=analytics-demo] h1")?.innerText,
              issues: !!document.querySelector("nextjs-portal")?.shadowRoot?.querySelector('[aria-label="Open issues overlay"]') };
          }, selector);
          assert.equal(state.title, lang === "zh-CN" ? "数据展示与分析" : "Data and analytics");
          assert.ok(!state.overflow.length && state.visible && !state.issues, JSON.stringify({ name, width, lang, state }));
        }
      }, selector);
      await size(page, 1440);
      await frames(page);
    }
    await escape();
    return results;
  });
}

export function verifyAnalyticsActions(page) {
  return session(page, async ({ button, choose, click, detail, escape }) => {
    const expectRows = async count => page.waitForFunction(count =>
      document.querySelector("[data-slot=pro-table]")?.innerText.split("\n").includes("事件日志 · " + count),
      count, { timeout: 4500 });
    await expectRows(56);
    await button("失败 · 10");
    await expectRows(10);
    await button("所有事件 · 56");
    await choose("时间范围", "近 14 天");
    await expectRows(112);
    await choose("日志类型", "登录日志");
    await expectRows(37);
    await click('text="耗时 ≥ 500 毫秒"');
    await expectRows(19);
    await choose("日志类型", "操作日志");
    await expectRows(35);
    await button("重置示例");
    await button("模拟加载失败");
    await page.waitForSelector(trend, { state: "hidden" });
    await button("重试");
    await page.waitForSelector(trend);
    await button("12-24");
    await expectRows(9);
    await detail();
    const state = await page.evaluate(() => {
      const panel = document.querySelector("[data-slot=entity-detail]");
      return [panel.querySelectorAll("[data-slot=json-viewer]").length,
        panel.querySelectorAll("[data-slot=timeline] li").length,
        panel.innerText.match(/••••/g)?.length, /demo-token|demo@example.com|demo-session/.test(panel.innerText)];
    });
    assert.deepEqual(state, [2, 2, 3, false]);
    await button("收起 context");
    // Capture the request copy in this page only, without reading or changing the system clipboard.
    await page.evaluate(() => {
      if (Object.hasOwn(navigator.clipboard, "writeText")) throw new Error("Clipboard already mocked");
      navigator.clipboard.writeText = async text => { window.__analyticsCopy = text; };
    });
    try {
      await click('role:button[name="复制"] >> nth=0');
      const copy = JSON.parse(await page.evaluate(() => window.__analyticsCopy));
      assert.equal(copy.context.token, "••••");
      assert.equal(copy.context.email, "••••");
      assert.match(copy.id, /^EV-/);
    } finally {
      await page.evaluate(() => {
        delete navigator.clipboard.writeText;
        delete window.__analyticsCopy;
      });
    }
    await button("展开 context");
    await escape();
    await button("导出");
    await button("生成文件");
    await page.waitForSelector('role:link[name="下载"]');
    const next = page.waitForEvent("download", { timeout: 10000 });
    await click('role:link[name="下载"]');
    const download = await next;
    assert.equal(download.suggestedFilename(), "events.json");
    const rows = JSON.parse(await readFile(await download.path(), "utf8"));
    assert.equal(rows.length, 9);
    for (const row of rows) {
      assert.equal(row.day, "2026-12-24");
      assert.deepEqual(Object.keys(row).sort(), ["action", "actor", "day", "duration", "failed", "id", "time"]);
    }
    await escape();
    await button("2026-12-24 · 清除筛选");
    await expectRows(56);
    return { filtered: true, retried: true, redacted: true, exported: rows.length };
  });
}

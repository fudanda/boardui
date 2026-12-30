// Run with an ego-browser Page against the local BoardUI demo.
import assert from "node:assert/strict";
import { frames, matrix } from "./enterprise.mjs";

export async function verifyHierarchy(page, origin, kind) {
  const department = kind === "departments";
  const path = department ? ["hq", "eng", "web"] : ["admin", "admin.organization", "admin.users", "admin.users.edit"];
  const widths = [1440, 1024, 768, 390, 320];
  const search = '[data-slot="tree-table"] input[type="search"]';
  const rows = () => page.evaluate(() => [...document.querySelectorAll('table[role="treegrid"] tr[data-key]')]
    .map(row => [row.dataset.key, row.ariaLevel, row.ariaExpanded]));
  async function action(selector, value) {
    await page.snapshot({ scope: "full_page" });
    if (value === undefined) await page.click(selector);
    else await page.fill(selector, value);
    await frames(page);
  }
  await page.goto(origin + "/enterprise/" + kind);
  await page.waitForSelector(search);
  try {
    const cases = await matrix(page, async lang => {
      const zh = lang === "zh-CN";
      await action(`[data-slot="tree-table"] [aria-label="${zh ? "全部收起" : "Collapse all"}"]`);
      const roots = await rows();
      assert.equal(roots.length, 2);
      assert.ok(roots.every(([, level, expanded]) => level === "1" && expanded === "false"));
      await action(search, path.at(-1));
      assert.deepEqual(await rows(), path.map((key, index) =>
        [key, String(index + 1), index === path.length - 1 ? null : "true"]));
      await action(search, "");
      assert.deepEqual(await rows(), roots);
      await action(`[data-slot="tree-table"] [aria-label="${zh ? "全部展开" : "Expand all"}"]`);
      assert.equal((await rows()).length, 12);
      for (const width of widths) {
        await page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, mobile: false, deviceScaleFactor: 1 });
        await frames(page);
        const result = await page.evaluate(() => {
          const table = document.querySelector("[data-slot=tree-table]");
          const scroll = table.querySelector(".bui-table-scroller");
          const bounds = table.getBoundingClientRect();
          return { overflow: document.documentElement.scrollWidth - innerWidth, width: innerWidth,
            left: bounds.left, right: bounds.right, horizontal: scroll.scrollWidth > scroll.clientWidth,
            labels: [...table.querySelectorAll("tr[data-key]")].map(row => row.innerText) };
        });
        assert.ok(result.width === width && result.overflow <= 1 && result.left >= -1 && result.right <= width + 1
          && (width > 768 || result.horizontal), JSON.stringify(result));
        assert.ok(result.labels.some(text => text.includes(zh ? "已启用" : "Enabled") || (zh && text.includes("启用"))));
      }
    }, search);
    // The visible row count changes when a branch closes. This is not a page change.
    await page.cdp("Emulation.setDeviceMetricsOverride", { width: 1024, height: 600, mobile: false, deviceScaleFactor: 1 });
    await frames(page);
    const branch = department ? "eng" : "admin.users";
    const toggle = `[data-expand="${branch}"]`;
    const measure = () => page.evaluate(() => document.querySelector(".bui-table-scroller").scrollTop);
    await page.evaluate(() => { document.querySelector(".bui-table-scroller").scrollTop = 110; });
    await frames(page);
    const before = await measure();
    assert.ok(before > 0);
    await action(toggle);
    assert.equal((await rows()).find(row => row[0] === branch)[2], "false");
    assert.equal(await measure(), before);
    await action(toggle);
    assert.equal(await measure(), before);
    await action(search, path.at(-1));
    assert.equal(await measure(), 0);
    return widths.length * cases;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

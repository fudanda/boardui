// Run with an ego-browser Page against the local FanoQuench UI demo.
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
          const scroll = table.querySelector(".fanoquench-ui-table-scroller");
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
    const measure = () => page.evaluate(() => document.querySelector(".fanoquench-ui-table-scroller").scrollTop);
    await page.evaluate(() => { document.querySelector(".fanoquench-ui-table-scroller").scrollTop = 110; });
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

// Edit only in-memory menu fixtures and reload the demo when done.
export async function verifyMenuActions(page, origin) {
  const ready = "[data-edit-node=workspace]";
  const dialog = "[role=dialog]";
  const snap = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snap();
    await page.click(selector, { timeout: 5000 });
    await frames(page);
  };
  const button = label => click('role:button[name="' + label + '"]');
  const fill = async (name, value) => {
    await snap();
    await page.fill(dialog + " input[name=" + name + "]", value, { timeout: 5000 });
    await frames(page);
  };
  const closed = () => page.waitForFunction(() => !document.querySelector("[role=dialog],[role=alertdialog]"),
    undefined, { timeout: 5000 });
  const count = () => page.evaluate(() => document.querySelectorAll("tbody tr[data-key]").length);
  const status = async name => {
    await click('button[aria-label="状态"]');
    await click('role:option[name="' + name + '"]');
  };
  await page.goto(origin + "/enterprise/menus");
  await page.waitForSelector(ready);
  try {
    assert.equal(await count(), 12);
    assert.equal(await page.evaluate(() => !!document.querySelector('[data-add-node="admin.audit"],[data-add-node="admin.users.edit"]')), false);
    await status("已停用");
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("tbody tr[data-key]")].map(tr => tr.dataset.key)),
      ["admin", "admin.audit"]);
    await status("所有状态");
    await button("新增菜单");
    await fill("label", "本地回归目录");
    await fill("code", "workspace");
    await button("保存");
    await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("该编码已存在。"));
    await fill("code", "demo.check");
    await button("保存");
    await closed();
    assert.equal(await count(), 13);

    await click('[data-add-node="workspace"]');
    await fill("label", "测试页面");
    await fill("code", "demo.child");
    await fill("path", "/dashboard");
    await button("保存");
    await page.waitForFunction(() => document.querySelector("[role=dialog]")?.innerText.includes("此路径已被使用。"));
    await fill("path", "/demo-check");
    await button("保存");
    await closed();
    assert.equal(await count(), 14);
    const child = 'tr:has-text("demo.child") [data-edit-node]';
    await click(child);
    await fill("label", "丢弃草稿");
    await page.keyboard.press("Escape");
    await button("放弃更改");
    await closed();
    assert.ok(await page.evaluate(() => document.querySelector("tbody").innerText.includes("测试页面")));
    await click(child);
    await fill("label", "已修改页面");
    await click('[role=dialog] [data-slot=radio-card]:has-text("已停用")');
    await button("保存");
    await closed();
    await status("已停用");
    const changed = await page.evaluate(() => [...document.querySelectorAll("tbody tr")].find(r => r.innerText.includes("demo.child"))?.innerText);
    assert.match(changed, /已修改页面[\s\S]*已停用/);
    return "filter, create, add child, duplicate code/route, discard, save and disable";
  } finally {
    await page.reload();
  }
}

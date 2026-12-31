// Use a dedicated ego-lite page on the local demo. Save and restore just the tested preferences.
import assert from "node:assert/strict";
import { appearance, frames, matrix } from "./enterprise.mjs";

const menuKey = "fanoquench-ui:table:v1:demo:admin:menus";
const sampleKey = "fanoquench-ui:table:v1:examples:requests";
const lang = "fanoquench-ui:language:v1";
const table = ".fanoquench-ui-pro-table";

async function colors(page) {
  return page.evaluate(() => {
    // Normalize lab(), rgb() and color-mix() to the same sRGB bytes.
    const ctx = document.createElement("canvas").getContext("2d");
    const pixel = cell => {
      ctx.fillStyle = getComputedStyle(cell).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data];
    };
    return [...document.querySelectorAll(".fanoquench-ui-pro-table > tbody > tr[data-key]")].map(row =>
      [...row.cells].map(pixel));
  });
}

function checkStripes(rows, enabled) {
  assert.ok(rows.length >= 2);
  const [odd, even] = rows.map(row => row[0]);
  const difference = Math.max(...odd.slice(0, 3).map((n, i) => Math.abs(n - even[i])));
  assert.ok(enabled ? difference >= 12 : difference === 0, JSON.stringify({ odd, even, enabled }));
  for (const [index, cells] of rows.entries()) {
    for (const color of cells) {
      assert.equal(color[3], 255);
      assert.deepEqual(color, index % 2 ? even : odd);
    }
  }
}

export async function verifyTableSettings(page, origin) {
  const original = await page.evaluate(keys => Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), [menuKey, sampleKey, lang]);
  const snap = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snap();
    await page.click(selector, { timeout: 5000 });
    await frames(page);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const settings = () => button("表格设置");
  const toggle = name => click('label:has-text("' + name + '")');
  const done = async () => {
    await button("完成");
    await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
    await page.hover('button[aria-label="表格设置"]');
  };
  const size = async width => {
    await page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await frames(page);
  };
  const headers = () => page.evaluate(() => [...document.querySelectorAll("thead th [data-resize]")].map(el => el.dataset.resize));
  const handle = '[data-resize="code"]';
  const width = () => page.evaluate(s => {
    const el = document.querySelector(s);
    return [el.closest("th").offsetWidth, Number(el.ariaValueNow)];
  }, handle);
  const rowHeight = () => page.evaluate(() => document.querySelector("tbody tr").offsetHeight);
  try {
    await appearance(page, { [lang]: "zh-CN", [menuKey]: null, [sampleKey]: null });
    await size(1800);
    await page.goto(origin + "/enterprise/menus");
    await page.waitForSelector(handle);
    await frames(page);
    await page.hover('button[aria-label="表格设置"]');
    checkStripes(await colors(page), false);
    const initial = await headers();
    const height = await rowHeight();
    await settings();
    await toggle("斑马纹");
    await toggle("单元格边框");
    await click('button[aria-label="表格密度"]');
    await click('role:option[name="紧凑"]');
    assert.ok(await page.evaluate(() => document.querySelector('button[aria-label="上移 菜单编码"]').disabled));
    await button("下移 菜单编码");
    await toggle("路由路径");
    await done();
    assert.deepEqual(await headers(), ["__tree", "type", "code", "enabled", "actions"]);
    await page.waitForFunction(h => document.querySelector("tbody tr").offsetHeight < h, height);
    await settings();
    await button("固定列 菜单编码");
    await done();
    assert.deepEqual(await headers(), ["__tree", "code", "type", "enabled", "actions"]);
    await size(1024);
    assert.equal(await page.evaluate(s => getComputedStyle(document.querySelector(s).closest("th")).position, handle), "sticky");
    await page.reload();
    await page.waitForSelector("table.fanoquench-ui-striped.fanoquench-ui-bordered.fanoquench-ui-table-sm");
    assert.deepEqual(await headers(), ["__tree", "code", "type", "enabled", "actions"]);
    await page.hover('button[aria-label="表格设置"]');
    const layouts = await matrix(page, async () => {
      checkStripes(await colors(page), true);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("tbody td")).borderInlineEndWidth), "1px");
    }, table);
    await button("全部收起");
    const collapsed = await colors(page);
    assert.equal(collapsed.length, 2);
    checkStripes(collapsed, true);
    await button("全部展开");
    await page.hover('button[aria-label="表格设置"]');
    assert.equal((await colors(page)).length, 12);
    checkStripes(await colors(page), true);
    await size(1800);
    await settings();
    await button("恢复默认");
    await done();
    assert.deepEqual(await headers(), initial);
    checkStripes(await colors(page), false);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("tbody td")).borderInlineEndWidth), "0px");
    const [start, announced] = await width();
    assert.equal(start, announced);
    assert.ok(start > 194, "Expected spare space in the menu table");
    await snap();
    await page.focus(handle);
    await page.keyboard.press("ArrowLeft");
    await frames(page);
    assert.deepEqual(await width(), [start - 8, start - 8]);
    await page.reload();
    await page.waitForFunction(([s, n]) => document.querySelector(s)?.closest("th").offsetWidth === n, [handle, start - 8]);
    await snap();
    const { x, y } = await page.evaluate(s => {
      const rect = document.querySelector(s).getBoundingClientRect();
      return { x: rect.right - 4, y: rect.top + rect.height / 2 };
    }, handle);
    await page.mouse.move(x, y, { label: "Locate column resize handle" });
    await page.mouse.down();
    await page.mouse.move(x - 32, y, { label: "Shrink menu code column" });
    await page.mouse.up();
    await frames(page);
    assert.deepEqual(await width(), [start - 40, start - 40]);
    await snap();
    await page.dblclick(handle);
    await frames(page);
    assert.deepEqual(await width(), [start, start]);

    await page.goto(origin + "/components/pro-table");
    await page.waitForSelector('input[aria-label="REQ-1021"]');
    await settings();
    await toggle("斑马纹");
    await done();
    checkStripes(await colors(page), true);
    await click('label:has(input[aria-label="REQ-1021"])');
    await page.hover('button[aria-label="表格设置"]');
    const selection = await matrix(page, async () => {
      const [plain, selected, , striped] = await colors(page);
      assert.notDeepEqual(selected[0], plain[0]);
      assert.notDeepEqual(selected[0], striped[0]);
      for (const cell of selected) assert.deepEqual(cell, selected[0]);
      await snap();
      await page.hover('tr[data-key="REQ-1023"] td:first-child');
      await frames(page);
      const hovered = (await colors(page))[3];
      assert.notDeepEqual(hovered[0], striped[0]);
      assert.notDeepEqual(hovered[0], selected[0]);
      await page.hover('[data-slot=pro-table] thead');
    }, table);
    return { layouts, selection, start };
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, original);
  }
}

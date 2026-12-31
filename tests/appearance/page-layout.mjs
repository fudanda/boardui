// Pass an ego-browser Page and the local demo origin. Both demos use only sample data.
import assert from "node:assert/strict";
import { appearance, frames, matrix } from "./enterprise.mjs";

async function viewport(page, width, height = 844) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width, height, mobile: false, deviceScaleFactor: 1 });
  await frames(page);
}

async function click(page, selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector, { timeout: 5000 });
  await frames(page);
}

const pane = "[data-slot=split-pane]";
const list = "[data-slot=nav-list-panel]";
const divider = pane + " > [role=separator]";
const scroll = "[data-slot=section-navigation] [data-slot=layout-scroll]";

// Start with the default dictionary layout. Restore only this example's preference when done.
export async function verifyPanelControls(page, origin) {
  const key = "fanoquench-ui:panes:v1:demo:admin:dictionaries";
  await open(page, origin, "dictionaries");
  const original = await page.evaluate(key => localStorage.getItem(key), key);
  const button = label => click(page, 'role:button[name="' + label + '"]');
  const width = () => page.evaluate(sel => document.querySelector(sel).ariaValueNow, divider);
  try {
    await button("重置布局");
    await page.snapshot();
    const [x, y] = await page.evaluate(sel => {
      const rect = document.querySelector(sel).getBoundingClientRect();
      return [rect.left + rect.width / 2, rect.top + rect.height / 2];
    }, divider);
    await page.mouse.move(x, y, { label: "Target panel divider" });
    await page.mouse.down();
    try {
      await page.mouse.move(x + 48, y, { label: "Widen dictionary list" });
    } finally {
      await page.mouse.up();
    }
    await frames(page);
    assert.equal(await width(), "352");
    await page.keyboard.press("ArrowRight");
    await frames(page);
    assert.equal(await width(), "360");
    await button("互换分栏");
    await page.snapshot();
    await page.focus(divider);
    await page.keyboard.press("ArrowRight");
    await frames(page);
    assert.equal(await width(), "352");
    await page.reload({ timeout: 30000 });
    await page.waitForSelector(pane + '[data-position="end"]');
    assert.equal(await width(), "352");
    await button("重置布局");
    assert.equal(await width(), "304");
    await click(page, list + ' [aria-label="转到第 2 页"]');
    await button("更多操作 · 通知渠道");
    await button("添加收藏");
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=detail-panel] h2").innerText), "订单状态");
    await button("通知渠道");
    await button("隐藏列表");
    assert.equal(await page.evaluate(s => document.querySelector(s).clientWidth, list), 0);
    await button("显示列表");
    await viewport(page, 390);
    await click(page, "[data-slot=section-navigation] > nav button[aria-haspopup=listbox]");
    await click(page, 'role:option[name="取值映射"]');
    assert.equal(await page.evaluate(() => document.querySelector('[aria-current="location"]').textContent), "取值映射");
    await button("返回列表");
    assert.deepEqual(await page.evaluate(s => [
      document.activeElement.ariaLabel, document.querySelector(s + " [aria-current=page]").innerText,
    ], list), ["通知渠道", "2"]);
    await page.snapshot();
    await page.fill(list + ' input[type=search]', "device");
    await button("终端类型");
    await button("返回列表");
    assert.deepEqual(await page.evaluate(s => [
      document.activeElement.ariaLabel, document.querySelector(s + " input").value,
    ], list), ["终端类型", "device"]);
  } finally {
    await appearance(page, { [key]: original });
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

async function open(page, origin, kind) {
  await viewport(page, 1440);
  await page.goto(origin + "/enterprise/" + kind, { timeout: 90000 });
  await page.waitForSelector(divider);
  await frames(page);
}

// Start with default preferences, Chinese and the list expanded.
export async function verifyDirectory(page, origin, kind) {
  const users = kind === "users";
  try {
    await open(page, origin, kind);
    await click(page, list + ' button[aria-label="' + (users ? "工程部" : "订单状态") + '"]');
    await click(page, '[data-slot=pro-table] [aria-label="转到第 2 页"]');
    const first = () => page.evaluate(() => document.querySelector("tbody tr")?.dataset.key);
    const key = await first();
    assert.equal(key, users ? "robin.jones@example.com" : "REFUNDED");
    const widths = [1440, 1024, 768, 390, 320];
    const count = await matrix(page, async lang => {
      for (const width of widths) {
        await viewport(page, width);
        const state = await page.evaluate(() => {
          const get = s => document.querySelector(s);
          const layout = get("[data-slot=split-pane]");
          const active = get("[data-slot=nav-list-panel] [aria-current=true]");
          const panel = get("[data-slot=detail-panel]");
          const sections = get("[data-slot=section-navigation]");
          return {
            compact: layout.dataset.compact, selection: active?.ariaLabel, title: panel.querySelector("h2").textContent,
            heading: get("main h1").textContent, first: get("tbody tr")?.dataset.key,
            page: get("[data-slot=pro-table] [aria-current=page]")?.innerText,
            detail: panel.clientWidth > 0, dropdown: !!sections.querySelector("nav [aria-haspopup=listbox]")?.clientWidth,
            sectionsWidth: sections.clientWidth, overflow: document.documentElement.scrollWidth - innerWidth,
            clipped: [...document.querySelectorAll("[data-slot=page-container], [data-slot=detail-panel], [data-slot=layout-scroll], [data-slot=nav-list-panel]")]
              .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => el.dataset.slot),
          };
        });
        const why = JSON.stringify({ width, lang, state });
        assert.equal(state.heading, users ? lang === "zh-CN" ? "用户管理" : "User management"
          : lang === "zh-CN" ? "字典管理" : "Dictionary management", why);
        assert.ok(state.detail && state.selection === state.title && state.overflow <= 1, why);
        assert.deepEqual(state.clipped, [], why);
        assert.equal(state.page, "2", why);
        assert.equal(state.first, key, why);
        assert.equal(state.compact, String(width < 616), why);
        assert.equal(state.dropdown, state.sectionsWidth < 448, why);
      }
      await page.evaluate(sel => document.querySelector(sel).scrollTo(0, 80), scroll);
      await frames(page);
      const opacity = () => page.evaluate(sel => document.querySelector(sel).nextElementSibling.firstElementChild.style.opacity, scroll);
      assert.equal(await opacity(), "1");
      await page.evaluate(sel => document.querySelector(sel).scrollTo(0, 0), scroll);
      await frames(page);
      assert.equal(await opacity(), "0");
    }, "[data-slot=detail-panel] tbody tr");
    return count * widths.length;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

export async function verifyNavigationModes(page, origin) {
  const storage = "fanoquench-ui:appearance:v1";
  const layouts = ["vertical", "horizontal", "mixed", "double", "grouped"];
  const original = await page.evaluate(key => localStorage.getItem(key), storage);
  try {
    await open(page, origin, "dictionaries");
    await click(page, list + ' button[aria-label="工单优先级"]');
    await page.snapshot();
    await page.fill(list + ' input[type=search]', "ticket");
    for (const navigationLayout of layouts) {
      await appearance(page, { [storage]: JSON.stringify({ ...JSON.parse(original || "{}"), navigationLayout }) });
      await page.waitForFunction(layout => document.querySelector("[data-navigation-layout]")?.dataset.navigationLayout === layout,
        navigationLayout, { timeout: 5000 });
      await frames(page);
      assert.deepEqual(await page.evaluate(() => [
        document.querySelector("[data-slot=nav-list-panel] input").value,
        document.querySelector("[data-slot=detail-panel] h2").innerText,
        document.querySelector("[data-slot=split-pane]").dataset.compact,
      ]), ["ticket", "工单优先级", "false"]);
    }
    return layouts.length;
  } finally {
    await appearance(page, { [storage]: original });
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

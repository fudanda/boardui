// Run with an ego-browser Page on the local /enterprise/workspace demo.
import assert from "node:assert/strict";
import { appearance, frames, matrix } from "./enterprise.mjs";

const key = "fanoquench-ui:workspace:v1:demo:studio";
const slot = "[data-slot=workspace-content]";
const layouts = ["vertical", "horizontal", "mixed", "double", "grouped"];
const width = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: false });

function controls(page) {
  const snapshot = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snapshot();
    await page.click(selector, { timeout: 4000 });
    await frames(page);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const fill = async (selector, value) => {
    await snapshot();
    await page.fill(selector, value, { timeout: 4000 });
    await frames(page);
  };
  const closed = () => page.waitForSelector("[role=dialog], [role=alertdialog]", { state: "hidden", timeout: 3500 });
  return { snapshot, click, button, fill, closed };
}

// Each run owns only the demo's layout key and restores the original after the last case.
export async function verifyEnterpriseWorkspace(page) {
  const original = await page.evaluate(k => localStorage.getItem(k), key);
  const { button, click, closed } = controls(page);
  const completed = [];
  try {
    for (const layout of layouts) {
      await width(page, 1440);
      await frames(page);
      const english = await page.evaluate(() => document.documentElement.lang === "en-US");
      await button(english ? "Workspace preferences" : "工作区偏好");
      const labels = english ? ["Left", "Top", "Mixed", "Double", "Grouped"] : ["左侧", "顶部", "混合", "双列", "分组"];
      await click('role:radio[name="' + labels[layouts.indexOf(layout)] + '"]');
      // Reflow the active segment from a wide row to the available width of
      // the platform's 320px settings card while the drawer is still open.
      await width(page, 320);
      await page.evaluate(() => {
        const picker = document.querySelector('[role=dialog] [data-slot=navigation-layout-picker]');
        picker.style.maxInlineSize = "238px";
      });
      await frames(page);
      const narrow = await page.evaluate(() => {
        const picker = document.querySelector('[role=dialog] [data-slot=navigation-layout-picker]');
        const box = picker.getBoundingClientRect();
        const track = picker.querySelector("[role=radiogroup]");
        const cells = [...track.querySelectorAll("[role=radio]")];
        const rows = cells.map(item => Math.round(item.getBoundingClientRect().top));
        return {
          fits: box.width > 0 && box.width <= 238 && track.scrollWidth <= track.clientWidth + 1 &&
            cells.every(item => {
              const rect = item.getBoundingClientRect();
              return rect.left >= box.left - 1 && rect.right <= box.right + 1 && rect.width > 0;
            }),
          rows: [...new Set(rows)].map(y => rows.filter(row => row === y).length),
          selected: cells.findIndex(item => item.getAttribute("aria-checked") === "true"),
        };
      });
      assert.deepEqual(narrow, { fits: true, rows: [3, 2], selected: layouts.indexOf(layout) }, layout);
      await width(page, 1440);
      await frames(page);
      await button(english ? "Save" : "保存");
      await closed();
      assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).layout, key), layout);
      const cases = await matrix(page, async lang => {
        for (const w of [1440, 1024, 768, 390, 320]) {
          await width(page, w);
          await frames(page);
          const actual = await page.evaluate(() => {
            const root = document.querySelector("[data-slot=navigation-layout]");
            const panel = document.querySelector("[data-slot=workspace-content]");
            const tabs = document.querySelector("[data-slot=workspace-tabs]");
            const active = tabs.querySelector("[aria-current=page]");
            return [root.dataset.layout, root.dataset.mode, panel.querySelector("h1")?.innerText,
              active?.dataset.workspaceKey, !!panel.querySelector("[data-slot=pro-table]"),
              [document.documentElement, root, panel, tabs].every(el => el.scrollWidth <= el.clientWidth + 1),
              panel.clientWidth > 200 && panel.parentElement.clientHeight > 160,
              !document.querySelector('[role=progressbar]')];
          });
          assert.deepEqual(actual, [layout, w < 600 ? "drawer" : layout, lang === "zh-CN" ? "用户管理" : "User management",
            "members", true, true, true, true], [layout, lang, w].join("/"));
        }
      }, slot);
      completed.push([layout, cases * 5]);
    }
    return completed;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [key]: original });
    await page.reload({ timeout: 45000 });
  }
}

export async function verifyWorkspaceActions(page) {
  const { snapshot, click, button, fill, closed } = controls(page);
  const locale = "fanoquench-ui:language:v1";
  const original = await page.evaluate(keys => Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), [key, locale]);
  const note = 'input[placeholder="为当前标签页添加备注"]';
  const order = () => page.evaluate(() => [...document.querySelectorAll("[data-workspace-key]")].map(el => el.dataset.workspaceKey));
  const current = () => page.evaluate(() => document.querySelector("[data-workspace-key][aria-current=page]")?.dataset.workspaceKey);
  const choose = async name => {
    await click("[data-slot=organization-switcher] button");
    await click('role:option[name="' + name + '"]');
  };
  const switched = () => page.waitForSelector("[data-slot=organization-switcher][aria-busy=false]", { timeout: 3500 });
  const cancel = async () => {
    await button("继续编辑");
    await closed();
    await frames(page);
    assert.equal(await page.evaluate(s => document.querySelector(s)?.value, note), "draft");
    assert.equal(await current(), "roles");
  };
  try {
    await appearance(page, { [locale]: "zh-CN", [key]: null });
    await width(page, 1440);
    await page.reload({ timeout: 45000 });
    await page.waitForSelector(slot);
    await frames(page);
    await snapshot();
    await page.focus("[data-workspace-key=members]");
    await page.keyboard.press("ArrowRight");
    await frames(page);
    assert.equal(await current(), "departments");
    await button("已打开的页面");
    await fill("[role=dialog] input", "角色");
    await page.keyboard.press("Enter");
    await closed();
    assert.equal(await current(), "roles");
    await snapshot();
    await page.dragAndDrop("[data-workspace-key=roles]", "[data-workspace-key=departments]", { timeout: 4000 });
    await frames(page);
    assert.deepEqual(await order(), ["members", "roles", "departments", "menus"]);

    await fill(note, "draft");
    await button("关闭标签 · 角色管理");
    await cancel();
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "关闭标签 · 角色管理");
    await button("标签操作");
    await button("刷新页面");
    await cancel();
    await button("账号菜单");
    await click('[role=dialog] a[href="/settings/account"]');
    await cancel();
    await click('a[href="/dashboard"]');
    await cancel();
    await choose("区域分部");
    await cancel();
    await button("保存备注");
    await button("标签操作");
    await button("固定标签");
    await button("标签操作");
    await button("关闭全部标签");
    assert.deepEqual(await order(), ["members", "roles"]);
    await button("全屏");
    assert.equal(await page.evaluate(() => !!document.querySelector("[data-slot=sidebar]")), false);
    await button("退出全屏");

    await choose("离线分部");
    await switched();
    assert.match(await snapshot(), /切换组织失败/);
    assert.equal(await current(), "roles");
    await choose("区域分部");
    await switched();
    assert.equal(await current(), "members");
    await button("收藏");
    assert.match(await snapshot(), /不可选.*disabled/);
    await button("收藏当前页");
    await button("取消收藏 · 用户管理");
    await button("取消收藏 · 不可选");
    await page.keyboard.press("Escape");
    await closed();
    await choose("设计工作室");
    await switched();
    await click("[data-workspace-key=roles]");
    assert.equal(await page.evaluate(s => document.querySelector(s)?.value, note), "draft");
    await fill(note, "discard this");
    await button("标签操作");
    await button("刷新页面");
    await button("放弃更改");
    await closed();
    assert.equal(await page.evaluate(s => document.querySelector(s)?.value, note), "draft");

    await button("工作区偏好");
    await click('role:radio[name="双列"]');
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=navigation-layout]").dataset.layout), "double");
    await button("重置");
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=navigation-layout]").dataset.layout), "vertical");
    await click('role:radio[name="分组"]');
    await page.keyboard.press("Escape");
    await closed();
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=navigation-layout]").dataset.layout), "vertical");
    await button("锁定工作区");
    await page.keyboard.press("Escape");
    await fill("input[type=password]", "wrong");
    await button("解锁");
    assert.match(await snapshot(), /解锁失败/);
    await fill("input[type=password]", "2468");
    await button("解锁");
    await closed();
    await width(page, 320);
    await frames(page);
    await button("打开导航");
    await click('[role=dialog] a[aria-label="部门管理"]');
    await closed();
    assert.equal(await current(), "departments");
    return "workspace actions passed";
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, original);
  }
}

// At narrow widths the table and note form overflow the content viewport.
export async function verifyWorkspaceScroll(page) {
  try {
    await width(page, 320);
    return await matrix(page, async () => {
      for (const top of [0, 12, 30, 0]) {
        await page.evaluate(y => {
          document.querySelector("[data-slot=workspace-content]").parentElement.scrollTop = y;
        }, top);
        await frames(page);
        const opacity = await page.evaluate(() => {
          const scroller = document.querySelector("[data-slot=workspace-content]").parentElement;
          return [...scroller.nextElementSibling.children].map(child => Number(child.style.opacity));
        });
        assert.deepEqual(opacity, Array(3).fill(Math.min(1, top / 24)));
      }
    }, slot);
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

import { presetIds } from "../../styles/presets/presets.ts";
import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

// Run on a fresh /style-pilot/members page at desktop width.
export async function verifyMembers(p) {
  await p.waitForFunction(() => document.documentElement.lang === "zh-CN");
  const button = name => 'loc=role:button[name="' + name + '"]';
  const click = async selector => {
    await p.snapshot({ scope: "full_page" });
    await p.click(selector);
    await settle(p);
  };
  const press = async key => {
    await p.keyboard.press(key);
    await settle(p);
  };
  const toggle = () => press("Alt+Shift+s");
  const status = async expected => {
    const actual = await p.evaluate(() => document.querySelector("section [role=status]").innerText);
    assert.ok(actual.includes(expected), actual);
  };
  const focused = selector => p.waitForFunction(s => document.activeElement.matches(s), selector, { timeout: 2000 });
  const height = () => p.evaluate(() => document.querySelector("tbody tr").offsetHeight);
  await status("31 位成员 · 第 1 / 6 页");
  await click(button("第 2 页"));
  await toggle();
  await status("第 2 / 6 页");
  const normal = await height();
  await click("text=紧凑行距");
  assert.ok(await height() < normal);
  await click("[data-slot=dropdown-trigger]");
  const layouts = [];
  for (let i = 0; i <= presetIds.length; i++) {
    if (i) await toggle();
    const layout = await p.evaluate(() => {
      const trigger = document.querySelector("[data-slot=dropdown-trigger]").getBoundingClientRect();
      const menu = document.querySelector("[data-slot=dropdown-content]");
      return [document.documentElement.dataset.fanoquenchUiPreset, trigger.height,
        menu.getBoundingClientRect().top - trigger.bottom,
        menu.querySelector('[aria-pressed=true]').innerText, menu.contains(document.activeElement)];
    });
    assert.ok(Math.abs(layout[2] - 4) <= 1, JSON.stringify(layout));
    assert.deepEqual(layout.slice(3), ["全部角色", true]);
    layouts.push(layout);
  }
  assert.equal(new Set(layouts.map(row => row[0])).size, presetIds.length);
  assert.deepEqual(layouts[0], layouts.at(-1));
  await click(button("管理员"));
  await status("11 位成员 · 第 1 / 2 页");
  await focused("[data-slot=dropdown-trigger]");
  await click("[role=search] [data-slot=select-trigger]");
  await click('loc=role:option[name="已启用"]');
  await status("9 位成员");
  await p.fill("input[type=search]", "member01");
  await status("1 位成员");
  await p.fill("input[type=search]", "missing");
  await status("0 位成员");
  assert.ok(await p.evaluate(() => !document.querySelector("nav") && document.body.innerText.includes("没有符合条件的成员")));
  await click(button("清除筛选"));
  await focused("h1");
  await status("31 位成员");
  await click(button("编辑林知夏"));
  const name = "form input[type=text]";
  await p.fill(name, "");
  await p.fill("form input[type=email]", "MEMBER02@example.com");
  await toggle();
  await focused("form input[type=email]");
  assert.ok(await p.evaluate(() => {
    const form = document.querySelector("[role=dialog] form");
    return form.querySelector("button[type=submit]").disabled &&
      ["请输入成员姓名", "该邮箱已由其他成员使用"].every((message, i) => {
        const input = form.querySelectorAll("input[aria-invalid=true]")[i];
        return input?.getAttribute("aria-describedby")?.split(" ").some(id =>
          document.getElementById(id)?.innerText.includes(message));
      });
  }));
  await click("[role=dialog] [data-slot=select-trigger]");
  await press("ArrowDown");
  await toggle();
  await focused("[data-slot=select-item]");
  await press("Escape");
  await focused("[data-slot=select-trigger]");
  await press("Escape");
  await focused('[aria-label="编辑林知夏"]');
  await click(button("编辑林知夏"));
  assert.equal(await p.evaluate(() => document.querySelector("form input[type=text]").value), "林知夏");
  await p.fill(name, "林知夏测试");
  await click(button("保存修改"));
  await focused('[aria-label="编辑林知夏测试"]');
  await status("已更新林知夏测试");

  await click("[role=search] [data-slot=select-trigger]");
  await click('loc=role:option[name="已启用"]');
  await status("25 位成员");
  await click(button("第 5 页"));
  await click(button("编辑陈知行"));
  await click("text=启用账号");
  await click(button("保存修改"));
  await status("24 位成员 · 第 4 / 4 页");
  await focused("h1");
  console.log("Members passed", layouts);
}

// Start with a fresh page. Keep the original preset, direction and viewport.
export async function verifyMemberLayout(p) {
  await p.waitForFunction(() => document.documentElement.lang === "zh-CN");
  const resize = async width => {
    await p.cdp("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: true });
    await settle(p);
  };
  const inspect = async () => {
    const values = await p.evaluate(() => {
      const table = document.querySelector(".fanoquench-ui-table-scroller");
      const nav = document.querySelector("nav");
      const search = document.querySelector("input[type=search]");
      const ctx = document.createElement("canvas").getContext("2d");
      function luminance(color) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, v => v / 255)
          .map(v => v < .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
        return .2126 * r + .7152 * g + .0722 * b;
      }
      // Semi uses a translucent fill. Composite the ancestor surfaces before sampling text.
      const surfaces = [];
      for (let node = search; node; node = node.parentElement) {
        surfaces.unshift(getComputedStyle(node).backgroundColor);
      }
      for (const color of surfaces) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
      }
      const bg = luminance("transparent");
      const text = luminance(getComputedStyle(search, "::placeholder").color);
      return {
        preset: document.documentElement.dataset.fanoquenchUiPreset,
        dark: document.documentElement.classList.contains("dark"),
        contrast: (Math.max(text, bg) + .05) / (Math.min(text, bg) + .05),
        overflow: document.documentElement.scrollWidth > innerWidth || nav.scrollWidth > nav.clientWidth,
        layout: nav.dataset.layout,
        edge: ["left", "right"].map(side => parseFloat(table.style.getPropertyValue("--fanoquench-ui-table-fade-" + side)) > 0),
      };
    });
    assert.ok(!values.overflow && values.contrast >= 4.5, JSON.stringify(values));
    return values;
  };
  try {
    await resize(390);
    await p.snapshot({ scope: "full_page" });
    await p.fill("input[type=search]", "missing");
    await p.waitForSelector("nav", { state: "hidden" });
    await resize(320);
    await p.snapshot({ scope: "full_page" });
    await p.click("text=清除筛选");
    await p.waitForSelector('nav[data-layout="minimal"]');
    for (const [width, layout] of [[320, "minimal"], [480, "compact"], [768, "full"], [1024, "full"], [390, "compact"]]) {
      await resize(width);
      assert.equal((await inspect()).layout, layout);
    }
    for (const rtl of [false, true]) {
      for (let i = 0; i < presetIds.length; i++) {
        const result = await inspect();
        console.log({ rtl, ...result });
        assert.deepEqual(result.edge, [rtl, !rtl]);
        await p.keyboard.press("Alt+Shift+s");
        await settle(p);
      }
      await p.snapshot({ scope: "full_page" });
      await p.click("text=从右向左布局");
      await settle(p);
    }
  } finally {
    await p.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

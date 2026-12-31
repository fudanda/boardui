import assert from "node:assert/strict";
import { settle } from "./pilot.mjs";

const button = name => 'role:button[name="' + name + '"]';

async function click(page, selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector, { timeout: 5000 });
  await settle(page);
}

export async function selectLanguage(page, locale) {
  if (await page.evaluate(() => document.documentElement.lang) === locale) return;
  const english = locale === "en-US";
  await click(page, button(english ? "切换语言" : "Switch language"));
  await click(page, button(english ? "English" : "简体中文"));
  await page.waitForFunction(expected => document.documentElement.lang === expected, locale, { timeout: 5000 });
}

// Use the real controls in an isolated preview. Do not clear other preferences or saved chats.
export async function verifyLanguage(page, origin) {
  const go = async path => {
    await page.goto(origin + path);
    await settle(page);
  };
  await go("/dashboard");
  const initial = await page.evaluate(() => document.documentElement.lang);
  const title = async expected => assert.equal(await page.title(), expected + " · FanoQuench UI");
  const period = () => page.evaluate(() => document.querySelector(
    '[data-slot=earnings-chart-card] [role=radio][aria-checked=true]')?.textContent.trim());
  try {
    await selectLanguage(page, "zh-CN");
    await title("概览");
    assert.equal(await page.evaluate(() => document.querySelector("h1")?.textContent), "欢迎回来，默特詹");
    await click(page, button("筛选"));
    await click(page, 'css:[role=dialog] [role=radio] >> nth=0');
    await click(page, button("应用筛选"));
    assert.equal(await period(), "每周");
    await selectLanguage(page, "en-US");
    assert.equal(await period(), "Weekly");
    await title("Overview");
    await page.reload();
    await page.waitForSelector('css:button[aria-label="Switch language"]');
    await settle(page);
    await title("Overview");
    await go("/settings/account");
    await title("Profile");
    await click(page, 'css:main [data-slot=select-trigger][aria-label="Switch language"]');
    await click(page, 'role:option[name="简体中文"]');
    await title("个人资料");
    await click(page, button("快捷搜索"));
    for (const term of ["Finance", "财务"]) {
      await page.snapshot({ scope: "full_page" });
      await page.fill('css:input[placeholder="搜索菜单"]', term);
      await page.waitForSelector('css:[role=dialog] a[aria-label="财务管理"]');
      assert.equal(await page.evaluate(() => document.querySelectorAll('[role=dialog] a[href="/finance"]').length), 1);
    }
    await click(page, 'css:[role=dialog] a[aria-label="财务管理"]');
    await page.waitForURL(origin + "/finance");
    await settle(page);
    await title("财务管理");
    await page.cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 900, deviceScaleFactor: 1, mobile: false });
    await page.waitForSelector('css:button[aria-label="打开导航"]');
    for (const locale of ["en-US", "zh-CN"]) {
      await selectLanguage(page, locale);
      assert.ok(await page.evaluate(() => {
        const header = document.querySelector("[data-slot=navigation-header]");
        return header.clientWidth >= header.scrollWidth && header.getBoundingClientRect().right <= innerWidth;
      }), "320px header overflow in " + locale);
    }
    await go("/login");
    await title("登录");
    await selectLanguage(page, "en-US");
    await go("/signup");
    await page.waitForSelector('css:button[aria-label="Switch language"]');
    await title("Sign up");
    await selectLanguage(page, "zh-CN");
    await title("注册");
    await go("/");
    await title("聊天");
    return "中英文切换、统计周期、刷新、个人资料、双语检索、320px 顶栏、登录注册与聊天";
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await go("/dashboard");
    await selectLanguage(page, initial);
  }
}

// Use the same rows and the same mounted example while switching languages.
export async function verifyDemoLanguage(page, origin) {
  const go = async path => {
    await page.goto(origin + path);
    await settle(page);
  };
  await go("/settings/people");
  const initial = await page.evaluate(() => document.documentElement.lang);
  try {
    await selectLanguage(page, "zh-CN");
    for (const [path, term, expected] of [
      ["/settings/people", "约翰", "约翰·克拉克森"],
      ["/settings/support", "税号", "更新发票上的税号"],
      ["/project-board", "快捷搜索", "UI-100"],
    ]) {
      await go(path);
      const field = "css:main input[placeholder] >> nth=0";
      await page.snapshot({ scope: "full_page" });
      await page.fill(field, term);
      await settle(page);
      assert.ok(await page.evaluate(label => document.querySelector("main").innerText.includes(label), expected), path);
      assert.equal(await page.evaluate(() => document.querySelector("main input[placeholder]").value), term);
    }

    await go("/components/accordion");
    await click(page, 'role:tab[name="属性"]');
    const descriptions = () => page.evaluate(() => Array.from(document.querySelectorAll("main dl dd p"), p => p.textContent));
    const zh = await descriptions();
    assert.ok(zh.length && zh.every(text => /[\u4e00-\u9fff]/.test(text)), "Chinese descriptions");
    await selectLanguage(page, "en-US");
    const en = await descriptions();
    assert.equal(en.length, zh.length);
    assert.ok(en.every(text => !/[\u4e00-\u9fff]/.test(text)), "English descriptions");
    await selectLanguage(page, "zh-CN");
    assert.deepEqual(await descriptions(), zh);

    await go("/components/settings-modal");
    await click(page, button("打开设置"));
    await page.waitForSelector('css:[role=dialog] nav[aria-label="设置分区"]');
    await click(page, 'css:[role=dialog] nav button[aria-label="规则与工作流"]');
    assert.ok(await page.evaluate(() => document.querySelector("[role=dialog]").innerText.includes("使用语义化设计变量")));
    await click(page, 'css:[role=dialog] button[aria-label="关闭设置"]');
    await page.waitForSelector('css:[role=dialog] nav[aria-label="设置分区"]', { state: "hidden" });
    return "中文成员、工单、看板检索，属性语言往返与设置弹窗";
  } finally {
    await go("/dashboard");
    await selectLanguage(page, initial);
  }
}

// Check both the localized navigation and the language control across all layout presets.
export async function verifyChineseLayouts(page, origin) {
  const width = width => page.cdp("Emulation.setDeviceMetricsOverride", {
    width, height: 900, deviceScaleFactor: 1, mobile: false,
  });
  const open = async () => {
    await click(page, button("偏好设置"));
    await page.waitForSelector("[data-slot=settings-appearance]");
  };
  const radio = name => click(page, 'role:radio[name="' + name + '"]');
  const close = async () => {
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("[data-slot=drawer-panel]"));
    await settle(page);
  };
  await width(1440);
  await page.goto(origin + "/dashboard");
  await settle(page);
  const initial = await page.evaluate(() => document.documentElement.lang);
  await selectLanguage(page, "zh-CN");
  await open();
  const [style, layout] = await page.evaluate(() => ["设计风格", "全站导航布局"].map(name =>
    document.querySelector('[data-slot=settings-appearance] [aria-label="' + name + '"] [data-selected]')?.closest("label,button")?.textContent.trim()));
  assert.ok(style && layout);
  let checked = 0;
  try {
    for (const preset of ["FanoQuench UI", "Ant", "Semi"]) {
      await radio(preset);
      for (const [label, expected] of Object.entries({ 左侧: "vertical", 顶部: "horizontal", 混合: "mixed", 双列: "double", 分组: "grouped" })) {
        await radio(label);
        const result = await page.evaluate(() => {
          const frame = document.querySelector("[data-navigation-mode]");
          const header = frame.querySelector("[data-slot=navigation-header]");
          const nav = frame.querySelector('nav[aria-label="主导航"]');
          return [
            document.documentElement.dataset.fanoquenchUiPreset, frame.dataset.navigationMode,
            [...header.querySelectorAll("[data-slot=breadcrumb] li")].map(item => item.textContent.trim()),
            !!header.querySelector('button[aria-label="切换语言"]'),
            header.scrollWidth <= header.clientWidth + 1 && (!nav || nav.scrollWidth <= nav.clientWidth + 1),
          ];
        });
        assert.deepEqual(result, [preset.toLowerCase().replace(" ", "-"), expected, ["仪表盘", "概览"], true, true]);
        checked++;
      }
      await close();
      await width(320);
      await page.waitForSelector('css:button[aria-label="打开导航"]');
      await selectLanguage(page, "en-US");
      await selectLanguage(page, "zh-CN");
      assert.ok(await page.evaluate(() => {
        const header = document.querySelector("[data-slot=navigation-header]");
        return header.clientWidth >= header.scrollWidth;
      }));
      await width(1440);
      await page.waitForSelector("css:[data-navigation-mode=grouped]");
      await open();
    }
    return { desktop: checked, mobile: 3 };
  } finally {
    await radio(style);
    await radio(layout);
    await close();
    await selectLanguage(page, initial);
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

// Run these checks with an ego-lite Page at /enterprise/security using the local, fictional demo.
import assert from "node:assert/strict";
import { appearance, frames, matrix } from "./enterprise.mjs";

const root = "[data-slot=security-demo]";
const locale = "fanoquench-ui:language:v1";
const size = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });

function controls(page) {
  const snapshot = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snapshot();
    await page.click(selector, { timeout: 4800 });
    await frames(page);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const section = name => click('role:radio[name="' + name + '"]');
  const fill = async (selector, value) => {
    await snapshot();
    await page.fill(selector, value, { timeout: 4800 });
    await frames(page);
  };
  const has = text => page.waitForFunction(value => document.body.innerText.includes(value), text, { timeout: 5500 });
  const value = selector => page.evaluate(s => document.querySelector(s)?.value, selector);
  const closed = () => page.waitForSelector("[role=dialog], [role=alertdialog]", { state: "hidden", timeout: 4500 });
  return { snapshot, click, button, section, fill, value, has, closed };
}

export async function verifySecurityLayout(page) {
  const { section, fill } = controls(page);
  const panels = [
    ["登录", "Sign in", "login-form", "密码登录", "Password sign-in"],
    ["密码", "Password", "change-password-form", "修改密码", "Change password"],
    ["设备", "Devices", "session-list", "会话列表", "Session list"],
    ["敏感信息", "Sensitive data", "secret-display", "敏感信息", "Sensitive data"],
  ];
  const results = [];
  try {
    for (const [cn, en, slot, title, english] of panels) {
      await size(page, 1440);
      await frames(page);
      await section(await page.evaluate(() => document.documentElement.lang === "zh-CN") ? cn : en);
      const selector = "[data-slot=" + slot + "]";
      await page.waitForSelector(selector);
      if (slot === "login-form") await fill("input[name=password]", "demo-draft");
      const combinations = await matrix(page, async lang => {
        for (const width of [1440, 1024, 768, 390, 320]) {
          await size(page, width);
          await frames(page);
          const state = await page.evaluate(([root, selector]) => {
            const panel = document.querySelector(root);
            const active = document.querySelector(selector);
            const elements = [document.documentElement, document.querySelector("[data-slot=shell-content]"), panel,
              active, ...panel.querySelectorAll("section,button")];
            return {
              overflow: elements.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.dataset.slot || el.tagName),
              title: panel.querySelector("h2")?.innerText,
              draft: active.querySelector("input[name=password]")?.value ?? "",
              visible: active.getBoundingClientRect().width > 150 && active.offsetHeight > 0,
            };
          }, [root, selector]);
          assert.deepEqual(state, { overflow: [], title: lang === "zh-CN" ? title : english,
            draft: slot === "login-form" ? "demo-draft" : "", visible: true }, [slot, lang, width].join("/"));
        }
      }, selector);
      results.push([slot, combinations * 5]);
    }
    return results;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

export async function verifySecurityActions(page) {
  const { click, button, section, fill, value, has, closed } = controls(page);
  const original = await page.evaluate(k => localStorage.getItem(k), locale);
  const password = "input[name=password]";
  const code = "[data-slot=captcha-input] input";
  const form = "[data-slot=login-form]";
  const login = () => click(form + " button[type=submit]");
  const toggle = label => click('xpath=//label[contains(., "' + label + '")]');
  const choose = id => click('xpath=//label[.//input[@value="' + id + '"]]');
  const signedIn = () => has("模拟登录成功");
  try {
    await size(page, 1440);
    await appearance(page, { [locale]: "zh-CN" });
    await section("登录");
    await button("重置");
    await fill(password, "Demo-1234");
    await button("显示密码");
    assert.deepEqual(await page.evaluate(s => {
      const field = document.querySelector(s);
      return [field.type, field.autocomplete];
    }, password), ["text", "current-password"]);
    await button("隐藏密码");
    await fill(code, "wrong");
    await login();
    await has("演示验证码不正确");
    assert.equal(await value(password), "Demo-1234");
    await button("让验证码过期");
    await has("验证码已过期");
    await button("刷新验证码");
    await has("6 3 1 9");
    assert.equal(await value(code), "");
    await fill(code, "6319");
    await login();
    await has("请选择如何继续");
    await page.keyboard.press("Escape");
    await closed();
    assert.equal(await value(password), "Demo-1234");
    await login();
    await has("请选择如何继续");
    await choose("replace");
    await button("继续");
    await signedIn();
    await closed();
    assert.equal(await value(password), "");
    assert.equal(await value(code), "");
    await section("设备");
    const count = () => page.evaluate(() => document.querySelectorAll("[data-slot=session-list] li").length);
    assert.equal(await count(), 3);
    await button("恢复设备列表");
    assert.equal(await count(), 4);
    await click("[data-slot=session-list] li:nth-child(2) button");
    await button("取消");
    await closed();
    assert.equal(await count(), 4);
    await toggle("模拟退出失败");
    await click("[data-slot=session-list] li:nth-child(2) button");
    await click('[role=alertdialog] button:has-text("退出登录")');
    await has("退出失败");
    await button("取消");
    await closed();
    assert.equal(await count(), 4);
    await toggle("模拟退出失败");
    await click("[data-slot=session-list] li:nth-child(2) button");
    await click('[role=alertdialog] button:has-text("退出登录")');
    await closed();
    assert.equal(await count(), 3);
    await button("恢复设备列表");
    await section("登录");
    await click("[data-slot=external-login] button");
    await button("取消登录");
    await has("已取消登录");
    await toggle("拒绝登录请求");
    await click("[data-slot=external-login] button");
    await has("外部登录失败");
    await toggle("拒绝登录请求");
    await click("[data-slot=external-login] button");
    await has("模拟外部登录成功");

    await section("密码");
    const change = () => click("[data-slot=change-password-form] button[type=submit]");
    const sample = "example-Ab12";
    await fill("input[name=current]", "wrong");
    await fill("input[name=next]", sample);
    await fill("input[name=repeat]", "different");
    await change();
    await has("两次输入的密码不一致");
    await fill("input[name=repeat]", sample);
    await change();
    await has("当前密码与演示密码不符");
    assert.equal(await value("input[name=next]"), sample);
    await fill("input[name=current]", "Demo-1234");
    await change();
    await has("密码字段已清空");
    for (const name of ["current", "next", "repeat"]) assert.equal(await value("input[name=" + name + "]"), "");
    await section("敏感信息");
    const secret = "[data-slot=secret-display]";
    const reveal = () => click(secret + " [data-slot=sensitive-text] button");
    const absent = () => page.evaluate(() => !document.body.textContent.includes("demo_example_only_8F"));
    assert.ok(await absent());
    await toggle("拒绝查看请求");
    await reveal();
    await has("无访问权限");
    assert.ok(await absent());
    await toggle("拒绝查看请求");
    await reveal();
    await has("demo_example_only_8F");
    // Exercise the copy UI through a page-local stub; leave the system clipboard untouched.
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
        async writeText(text) { if (text !== "demo_example_only_8F") throw new Error("Unexpected value"); },
      } });
    });
    try {
      await click(secret + ' button:has-text("复制")');
      await has("已复制");
    } finally {
      await page.evaluate(() => { delete navigator.clipboard; });
    }
    await button("关闭密钥");
    assert.ok(await absent());
    await button("打开示例密钥");
    assert.ok(await absent());
    await reveal();
    await toggle("限制查看");
    assert.ok(await absent());
    assert.equal(await page.evaluate(s => document.querySelectorAll(s + " [data-slot=sensitive-text] button").length, secret), 0);
    await button("替换内容");
    const replacement = "[data-slot=sensitive-input] input";
    assert.equal(await value(replacement), "");
    await fill(replacement, "demo_••••••••8F");
    await has("请输入新值");
    await button("保留原值");
    await button("替换内容");
    await fill(replacement, "sample-only");
    await button("保存");
    await has("已接受替换操作");
    await button("清空内容");
    await button("保存");
    await has("已清空");
    return "login, conflict, external sign-in, sessions, password and sensitive states passed";
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: original });
  }
}

export async function verifyConflictLayout(page) {
  const { button, click, section, fill, has, closed } = controls(page);
  const original = await page.evaluate(k => localStorage.getItem(k), locale);
  try {
    await size(page, 1440);
    await appearance(page, { [locale]: "zh-CN" });
    await section("登录");
    await button("重置");
    await fill("input[name=password]", "Demo-1234");
    await fill("[data-slot=captcha-input] input", "2468");
    await button("登录");
    await has("请选择如何继续");
    await click('xpath=//label[.//input[@value="stay"]]');
    const cases = await matrix(page, async language => {
      for (const w of [1440, 1024, 768, 390, 320]) {
        await size(page, w);
        await frames(page);
        const state = await page.evaluate(() => {
          const dialog = document.querySelector("[role=dialog]");
          const confirm = [...dialog.querySelectorAll("button")].at(-1);
          const box = confirm.getBoundingClientRect();
          return [dialog.querySelector("input:checked")?.value,
            dialog.innerText.includes("Keep both sessions"), dialog.innerText.includes("保留两个会话"),
            dialog.scrollWidth <= dialog.clientWidth + 1,
            !confirm.disabled && box.right <= innerWidth && box.bottom <= innerHeight && box.left >= 0,
            document.querySelector("[name=password]").value.length];
        });
        assert.deepEqual(state, ["stay", language === "en-US", language === "zh-CN", true, true, 9], language + "/" + w);
      }
    }, "[role=dialog]");
    await button("继续");
    await closed();
    await has("模拟登录成功");
    await section("设备");
    assert.equal(await page.evaluate(() => document.querySelectorAll("[data-slot=session-list] li").length), 4);
    return cases * 5;
  } finally {
    await appearance(page, { [locale]: original });
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

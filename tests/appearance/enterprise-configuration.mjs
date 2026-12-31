// Run on a dedicated ego-lite Page at /enterprise/configuration with the resettable sample data.
import assert from "node:assert/strict";
import { appearance, frames, matrix } from "./enterprise.mjs";

const root = "[data-slot=configuration-demo]";
const content = "[data-slot=settings-content]";
const size = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });
const locale = "fanoquench-ui:language:v1";

function controls(page) {
  const snapshot = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snapshot();
    await page.click(selector, { timeout: 4500 });
    await frames(page);
  };
  const fill = async (selector, value) => {
    await snapshot();
    await page.fill(selector, value, { timeout: 4500 });
    await frames(page);
  };
  const has = text => page.waitForFunction(value => document.body.innerText.includes(value), text, { timeout: 5000 });
  const button = name => click('role:button[name="' + name + '"]');
  const check = name => click('role:checkbox[name="' + name + '"]');
  const select = id => click("[data-module=" + id + "]");
  const value = selector => page.evaluate(s => document.querySelector(s)?.value, selector);
  return { click, fill, has, button, check, select, value };
}

export async function verifyConfigurationLayout(page) {
  const { select, button, fill, has } = controls(page);
  const results = [];
  const lang = await page.evaluate(k => localStorage.getItem(k), locale);
  try {
    await appearance(page, { [locale]: "zh-CN" });
    await size(page, 1440);
    await frames(page);
    await button("重置示例");
    for (const [id, en, zh] of [
      ["system", "Workspace defaults", "工作区默认设置"], ["mcp", "MCP connector", "MCP 连接器"],
      ["identity", "Sign-in restrictions", "登录限制"], ["about", "Version information", "版本信息"],
      ["drawer", "Module details", "模块详情"], ["modal", "Record details", "记录详情"],
    ]) {
      const overlay = id === "drawer" || id === "modal";
      if (id === "drawer") {
        await button("关联记录");
        await has("role-01");
        await fill("[data-slot=relation-panel] input", "管理员");
      } else if (id === "modal") await button("管理员");
      else await select(id);
      await has(zh);
      if (id === "system") await fill("input[name=name]", "M7.9 draft");
      const count = await matrix(page, async language => {
        for (const width of [1440, 1024, 768, 390, 320]) {
          await size(page, width);
          await frames(page);
          const state = await page.evaluate(({ overlay, root, content }) => {
            const panel = overlay ? [...document.querySelectorAll("[role=dialog]")].at(-1) : document.querySelector(content);
            const box = panel.getBoundingClientRect();
            const nodes = [document.documentElement, document.querySelector(root), panel,
              ...panel.querySelectorAll("[data-slot=layout-scroll],[data-slot=modal-body],section,button,[data-field]")];
            return {
              overflow: nodes.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => [el.dataset.slot || el.tagName, el.scrollWidth, el.clientWidth]),
              visible: box.width > 150 && box.left >= -1 && box.right < innerWidth + 2,
              title: panel.querySelector("h3")?.innerText,
              name: panel.querySelector("input[name=name]")?.value,
              filter: panel.querySelector("[data-slot=relation-panel] input")?.value,
              issues: !!document.querySelector("nextjs-portal")?.shadowRoot?.querySelector('[aria-label="Open issues overlay"]'),
            };
          }, { overlay, root, content });
          assert.deepEqual(state.overflow, [], id + " " + width + " " + JSON.stringify(state));
          assert.equal(state.visible, true, id + " " + width);
          assert.equal(state.title, language === "en-US" ? en : zh);
          assert.equal(state.issues, false);
          if (id === "system") assert.equal(state.name, "M7.9 draft");
          if (id === "drawer") assert.equal(state.filter, "管理员");
        }
      }, root);
      results.push([id, count * 5]);
      await size(page, 1440);
      await frames(page);
      if (id === "system") await button("重置");
    }
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.querySelectorAll("[role=dialog]").length === 1
      && document.activeElement.closest("[data-slot=relation-panel]") !== null, undefined, { timeout: 3000 });
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=dialog]", { state: "hidden", timeout: 3000 });
    return results;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: lang });
  }
}

export async function verifyConfigurationActions(page) {
  const { button, click, fill, has, value, select } = controls(page);
  const lang = await page.evaluate(k => localStorage.getItem(k), locale);
  const name = 'input[name="name"]';
  const url = 'input[name="server.address"]';
  const toggle = label => click('text="' + label + '"');
  const hidden = selector => page.waitForSelector(selector, { state: "hidden", timeout: 3600 });
  const save = () => button("保存");
  try {
    await size(page, 1440);
    await appearance(page, { [locale]: "zh-CN" });
    await button("重置示例");
    await select("system");
    await fill(name, "Testing");
    await select("mcp");
    await button("继续编辑");
    await hidden("[role=alertdialog]");
    assert.equal(await value(name), "Testing");
    await toggle("模拟下次保存失败");
    await save();
    await has("保存失败，请重试。");
    assert.equal(await value(name), "Testing");
    await save();
    await has("配置已保存");
    await fill(name, "Draft");
    await select("mcp");
    await button("放弃更改");
    await hidden("[role=alertdialog]");
    assert.equal(await page.evaluate(s => document.querySelector(s)?.readOnly, url), true);
    assert.equal(await page.evaluate(() => !!document.querySelector("form button[type=submit]")), false);
    await toggle("只读预览");
    await fill(url, "invalid");
    await save();
    await has("请输入有效的 HTTPS 地址");
    await page.waitForFunction(s => document.activeElement === document.querySelector(s), url);
    await fill(url, "https://demo.example.com");
    await button("替换内容");
    const secret = '[data-slot=sensitive-input] input';
    await fill(secret, "fictional-only");
    await save();
    await has("配置已保存");
    assert.equal(await page.evaluate(s => document.querySelectorAll(s).length, secret), 0);
    await select("system");
    assert.equal(await value(name), "Testing");
    await select("mcp");
    assert.equal(await value(url), "https://demo.example.com");
    await select("identity");
    const filter = '[data-field=policies] input';
    await fill(filter, "设备");
    await hidden("text=空闲超时时间");
    await fill(filter, "");
    await has("空闲超时时间");
    await click('[data-field=policies] button[aria-haspopup=listbox] >> nth=0');
    await click('role:option[name="已停用"]');
    await hidden("text=空闲超时时间");
    await button("重置全部策略");
    await has("空闲超时时间");
    await save();
    await has("配置已保存");
    await select("about");
    await button("检查更新");
    await has("当前已是最新演示版本");
    await button("关联记录");
    await button("团队");
    await has("team-01");
    await button("例外项");
    await has("暂无关联记录");
    await button("角色列表");
    await has("访问受限");
    await fill("[data-slot=relation-panel] input", "管理员");
    await toggle("模拟下次加载失败");
    await click('[data-slot=relation-panel] button[aria-label="刷新"]');
    await has("关联记录加载失败");
    await button("重试");
    await has("role-01");
    assert.equal(await value("[data-slot=relation-panel] input"), "管理员");
    await button("管理员");
    await has("记录详情");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !!document.activeElement.closest('[data-entity="role-01"]'));
    await page.keyboard.press("Escape");
    await hidden("[role=dialog]");
    await size(page, 320);
    await frames(page);
    await button("返回列表");
    await select("mcp");
    await has("MCP 连接器");
    await page.cdp("Emulation.setDeviceMetricsOverride", { width: 320, height: 580, deviceScaleFactor: 1, mobile: false });
    await page.waitForFunction(s => {
      const el = document.querySelector(s).parentElement;
      return el.clientHeight > 0 && el.scrollHeight - el.clientHeight >= 24;
    }, content);
    for (const bottom of [true, false]) {
      await page.evaluate(([s, bottom]) => {
        const el = document.querySelector(s).parentElement;
        el.scrollTop = bottom ? el.scrollHeight : 0;
      }, [content, bottom]);
      await page.waitForFunction(([s, bottom]) => {
        const el = document.querySelector(s).parentElement;
        return el.nextElementSibling.firstElementChild.style.opacity === (bottom ? "1" : "0");
      }, [content, bottom], { timeout: 3000 });
    }
    await button("返回列表");
    await select("system");
    await button("重置示例");
    assert.equal(await value(name), "FanoQuench UI");
    return "Configuration forms, guard, validation, save retry, policies, update, relations, focus, narrow back and scroll fade passed";
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: lang });
  }
}

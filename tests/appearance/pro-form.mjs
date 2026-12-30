// Run in an ego-browser task on the local demo with default Chinese preferences.
import assert from "node:assert/strict";
import { frames, matrix } from "./enterprise.mjs";

async function click(page, selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector, { timeout: 5000 });
  await frames(page);
}
async function fill(page, selector, value) {
  await page.snapshot({ scope: "full_page" });
  await page.fill(selector, value, { timeout: 5000 });
  await frames(page);
}

const widths = [1440, 1024, 768, 390, 320];
const submit = "[data-slot=form-actions] [type=submit]";
const input = "[role=dialog] input[name=name]";
const fieldError = "[data-slot=input-error]";

async function viewport(page, width) {
  await page.cdp("Emulation.setDeviceMetricsOverride", { width, height: 844, mobile: false, deviceScaleFactor: 1 });
  await frames(page);
}

export async function verifyOverlay(page, origin, drawer) {
  await viewport(page, 1440);
  await page.goto(origin + "/enterprise/users", { timeout: 60000 });
  await page.waitForSelector("[data-edit-user]");
  await click(page, drawer ? "tbody tr:nth-child(2) [data-edit-user]" : 'role:button[name="添加用户"]');
  await page.waitForSelector(input);
  const sample = "草稿 Sample 74";
  await fill(page, input, sample);
  await click(page, '[data-slot=radio-card]:has-text("查看者")');
  try {
    const count = await matrix(page, async lang => {
      for (const width of widths) {
        await viewport(page, width);
        const state = await page.evaluate(() => {
          const get = selector => document.querySelector(selector);
          const panel = get("[role=dialog]");
          const bounds = panel.getBoundingClientRect();
          const footer = get("[data-slot=modal-footer]").getBoundingClientRect();
          const body = get("[data-slot=modal-body]");
          return {
            name: panel.querySelector("input[name=name]")?.value, heading: get("[data-slot=modal-title]").innerText.trim(),
            zone: get("[data-slot=date-time-picker]")?.textContent.includes("Asia/Shanghai"),
            radio: panel.querySelector("input[type=radio]:checked")?.value,
            overflow: Math.max(document.documentElement.scrollWidth - innerWidth, body.scrollWidth - body.clientWidth,
              panel.scrollWidth - panel.clientWidth),
            inside: bounds.left >= -1 && bounds.right <= innerWidth + 1 && bounds.top >= -1 &&
              bounds.bottom <= innerHeight + 1 && footer.bottom <= innerHeight + 1 && footer.top >= 0,
          };
        });
        const why = JSON.stringify({ lang, width, state });
        assert.equal(state.name, sample, why);
        assert.equal(state.heading, lang === "zh-CN" ? drawer ? "编辑用户" : "添加用户" : drawer ? "Edit user" : "Add user", why);
        assert.equal(state.radio, "Viewer", why);
        assert.ok(state.zone && state.inside && state.overflow <= 1, why);
      }
      const measure = async top => {
        await page.evaluate(y => document.querySelector("[data-slot=modal-body]").scrollTo(0, y), top);
        await frames(page);
        return page.evaluate(() => {
          const get = slot => document.querySelector("[data-slot=" + slot + "]");
          const body = get("modal-body");
          return [get("modal-footer").getBoundingClientRect().top, get("modal-header").getBoundingClientRect().top,
            body.nextElementSibling.firstElementChild.style.opacity];
        });
      };
      const [footer, header, opacity] = await measure(0);
      assert.equal(opacity, "0");
      assert.deepEqual(await measure(80), [footer, header, "1"]);
      assert.deepEqual(await measure(0), [footer, header, "0"]);
    }, input);
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=alertdialog]");
    await click(page, 'role:button[name="继续编辑"]');
    await page.waitForFunction(() => !document.querySelector("[role=alertdialog]") &&
      document.querySelector("[role=dialog]")?.contains(document.activeElement));
    await frames(page);
    assert.equal(await page.evaluate(s => document.querySelector(s).value, input), sample);
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=alertdialog]");
    await click(page, 'role:button[name="放弃更改"]');
    await page.waitForFunction(() => !document.querySelector("[role=dialog],[role=alertdialog]"));
    await frames(page);
    assert.equal(await page.evaluate(() => document.activeElement.innerText), drawer ? "编辑" : "添加用户");
    if (drawer) {
      await click(page, "tbody tr:nth-child(2) [data-edit-user]");
      await page.waitForSelector(input);
      const original = await page.evaluate(s => document.querySelector(s).value, input);
      await fill(page, input, "Reset me");
      await click(page, "[data-slot=form-actions] button:first-child");
      await frames(page);
      assert.deepEqual(await page.evaluate(() => [document.activeElement.name, document.activeElement.value]), ["name", original]);
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
      await frames(page);
      assert.equal(await page.evaluate(() => document.activeElement.innerText), "编辑");
    }
    return count * widths.length;
  } finally {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
  }
}

export async function verifyRow(page, origin) {
  await viewport(page, 1440);
  await page.goto(origin + "/enterprise/dictionaries");
  const edit = "[data-edit-row=PENDING]";
  await page.waitForSelector(edit);
  await click(page, edit);
  await fill(page, "input[name=label]", "等待确认");
  await fill(page, "input[name=order]", "0");
  await click(page, submit);
  await page.waitForSelector(fieldError);
  assert.equal(await page.evaluate(() => document.activeElement.name), "order");
  await fill(page, "input[name=order]", "3");
  await fill(page, "input[name=code]", "SHIPPED");
  await click(page, submit);
  await page.waitForSelector(fieldError);
  await frames(page);
  assert.equal(await page.evaluate(() => document.activeElement.name), "code");
  await fill(page, "input[name=code]", "ON_HOLD");
  await click(page, submit);
  await page.waitForSelector(edit);
  await frames(page);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.editRow), "PENDING");
  const row = () => page.evaluate(() => document.querySelector("tbody tr").innerText);
  assert.match(await row(), /等待确认[\s\S]*ON_HOLD/);
  await click(page, edit);
  await fill(page, "input[name=label]", "未保存");
  await click(page, 'role:button[name="取消"]');
  await page.waitForSelector("[role=alertdialog]");
  await click(page, 'role:button[name="放弃更改"]');
  await page.waitForSelector(edit);
  assert.match(await row(), /等待确认/);
  await page.cdp("Emulation.clearDeviceMetricsOverride");
}

export async function verifySubmission(page, origin) {
  await page.goto(origin + "/components/pro-form");
  await page.waitForSelector("input[name=name]");
  await fill(page, "input[name=name]", "admin");
  await click(page, submit);
  await page.waitForSelector(fieldError);
  assert.equal(await page.evaluate(s => document.querySelector(s).innerText, fieldError), "名称已存在。");
  await fill(page, "input[name=name]", "QA74");
  await click(page, '[data-slot=radio-card]:has-text("查看者")');
  await click(page, submit);
  await page.waitForSelector(fieldError);
  await frames(page);
  assert.equal(await page.evaluate(() => document.activeElement.name), "note");
  await fill(page, "input[name=note]", "联动保留");
  // Keyboard events avoid automation retries on a temporarily disabled Save button.
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.waitForSelector("[data-slot=enterprise-form] [role=alert]");
  assert.deepEqual(await page.evaluate(() => [document.querySelector("output").innerText,
    document.querySelector("input[name=note]").value]), ["保存尝试次数 · 1", "联动保留"]);
  await click(page, submit);
  await page.waitForFunction(() => document.querySelector("output").innerText.includes("已保存 · QA74"));
  assert.equal(await page.evaluate(() => document.querySelector("output").innerText), "保存尝试次数 · 2 已保存 · QA74");
}

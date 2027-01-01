// Use a dedicated ego-lite Page at /enterprise/users. Only fictional fixtures are read and written.
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appearance, frames, matrix } from "./enterprise.mjs";

const size = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });
const locale = "fanoquench-ui:language:v1";
const report = "[data-slot=import-report]";
const dialog = "[role=dialog]";
const root = "[data-slot=detail-panel]";
const choices = "[data-slot=check-card]";
const valid = 'name,email\n测试姓名,alex.chen@example.com\n"转入, 用户",transfer@example.com';
const invalid = "name,email\nMissing,bad\nFirst,case@example.org\nAgain,CASE@example.org\nWrong,other@example.org,extra";

async function session(page) {
  const dir = await mkdtemp(join(tmpdir(), "fanoquench-ui-transfer-"));
  const original = await page.evaluate(k => localStorage.getItem(k), locale);
  await size(page, 1440);
  await appearance(page, { [locale]: "zh-CN" });
  const snapshot = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snapshot();
    await page.click(selector, { timeout: 8500 });
    await frames(page);
  };
  const button = async name => {
    if (name === "导入" || name === "导出") await click('role:button[name="更多操作"]');
    await click('role:button[name="' + name + '"]');
  };
  const toggle = text => click('text="' + text + '"');
  const attach = async (name, text) => {
    const path = join(dir, name);
    await writeFile(path, text, "utf8");
    await snapshot();
    await page.setInputFiles('input[type="file"]', [path]);
    await frames(page);
  };
  const has = text => page.waitForFunction(x => document.querySelector("[role=dialog]")?.innerText.includes(x), text, { timeout: 7000 });
  const close = async () => {
    await page.keyboard.press("Escape");
    await page.waitForSelector(dialog, { state: "hidden", timeout: 4000 });
    await frames(page);
  };
  const download = async (label, expected) => {
    await snapshot();
    const next = page.waitForEvent("download", { timeout: 12000 });
    await page.click('role:link[name="' + label + '"]');
    const file = await next;
    assert.equal(file.suggestedFilename(), expected);
    const path = join(dir, expected);
    await file.saveAs(path);
    return readFile(path, "utf8");
  };
  const restore = async () => {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: original });
  };
  return { snapshot, click, button, toggle, attach, has, close, download, restore };
}

export async function verifyTransferActions(page) {
  const { snapshot, button, toggle, attach, has, close, download, restore } = await session(page);
  const preview = () => button("开始预检");
  const rows = () => page.evaluate(s => document.querySelector(s)?.innerText, report);
  const confirmDisabled = () => page.evaluate(() => document.querySelector("[data-slot=modal-footer] button:last-child").disabled);
  const search = async value => {
    await snapshot();
    await page.fill(root + ' input[placeholder="搜索姓名或邮箱"]', value);
    await frames(page);
  };
  try {
    await button("导入");
    assert.match(await download("下载模板", "users-template.csv"), /name,email\r\nLin Chen,lin.chen@example.com/);
    await attach("invalid.csv", invalid);
    await preview();
    await has("文件中存在重复邮箱");
    assert.ok(await confirmDisabled());
    assert.equal(await page.evaluate(() => document.activeElement.tagName), "H3");
    await attach("valid.csv", valid);
    assert.ok(!await rows());
    await preview();
    await has("该邮箱已存在");
    await toggle("更新重复项");
    assert.ok(!await rows());
    await preview();
    await has("预检结果");
    assert.match(await rows(), /测试姓名/);
    await close();
    await search("transfer@example.com");
    assert.equal(await page.evaluate(() => document.querySelector("[data-slot=detail-panel]").innerText.includes("转入, 用户")), false);
    await button("更多操作");
    assert.equal(await page.evaluate(() => Array.from(document.querySelectorAll("[role=dialog] button"))
      .find(b => b.innerText.startsWith("导出"))?.disabled), true);
    await close();
    await search("");
    await button("导入");
    await attach("valid.csv", valid);
    await toggle("更新重复项");
    await toggle("模拟下次导入失败");
    await preview();
    await has("预检结果");
    await button("确认导入");
    await has("导入失败");
    await button("确认导入");
    await has("导入完成");
    await button("完成");
    await page.waitForSelector(dialog, { state: "hidden" });
    await search("alex.chen@");
    assert.ok(await page.evaluate(() => document.querySelector("[data-slot=detail-panel]").innerText.includes("测试姓名")));
    await search("transfer@");
    await button("导出");
    await toggle("JSON");
    await toggle("模拟下次导出失败");
    await button("生成文件");
    await has("导出失败");
    await button("重试");
    await page.waitForSelector('a[download="users.json"]');
    const json = JSON.parse(await download("下载", "users.json"));
    assert.deepEqual(json, [{ name: "转入, 用户", email: "***@example.com", role: "Member", status: "Members" }]);
    await toggle("CSV");
    assert.equal(await page.evaluate(() => !!document.querySelector("a[download]")), false);
    await close();
    await search("");
    await button("导出");
    await button("生成文件");
    await page.waitForSelector('a[download="users.csv"]');
    const csv = await download("下载", "users.csv");
    assert.equal(csv.trim().split("\r\n").length, 31);
    assert.equal(csv.match(/\*\*\*@example\.com/g).length, 30);
    assert.doesNotMatch(csv, /transfer@|alex.chen@|twoFactor|contacts/);
    await close();
    await button("导出");
    await button("生成文件");
    await close();
    assert.equal(await page.evaluate(() => !!document.querySelector("a[download]")), false);
    return { template: true, filtered: json.length, all: 30, retry: true, cancel: true };
  } finally { await restore(); }
}

export async function verifyTransferLayout(page) {
  const { button, attach, has, close, restore } = await session(page);
  const results = [];
  const check = async (kind, zh, en, expected) => {
    const count = await matrix(page, async language => {
      for (const width of [1440, 1024, 768, 390, 320]) {
        await size(page, width);
        await frames(page);
        const state = await page.evaluate(() => {
          const panel = document.querySelector("[role=dialog]");
          const area = document.querySelector("[data-slot=detail-panel]");
          const footer = panel.querySelector("[data-slot=modal-footer]").getBoundingClientRect();
          const nodes = [document.documentElement, area, panel, ...panel.querySelectorAll("button,a,h2,[data-slot=modal-body],[data-slot=check-card],label")];
          return {
            title: panel.querySelector("h2").innerText, text: panel.innerText,
            overflow: nodes.filter(el => el.scrollWidth > el.clientWidth + 2)
              .map(el => [el.dataset.slot || el.tagName, el.scrollWidth, el.clientWidth]),
            visible: footer.top > 0 && footer.bottom <= innerHeight + 1 && footer.left >= 0 && footer.right <= innerWidth + 1,
            issues: !!document.querySelector("nextjs-portal")?.shadowRoot?.querySelector('[aria-label="Open issues overlay"]'),
          };
        });
        assert.equal(state.title, language === "zh-CN" ? zh : en);
        assert.deepEqual(state.overflow, [], [kind, width, language, JSON.stringify(state)].join(" "));
        assert.ok(state.visible && !state.issues, JSON.stringify(state));
        if (expected) assert.ok(state.text.includes(expected[language === "zh-CN" ? 0 : 1]), JSON.stringify(state));
      }
    }, choices);
    results.push([kind, count * 5]);
    await size(page, 1440);
    await frames(page);
  };
  try {
    await button("导入");
    await check("choose", "导入用户", "Import users", ["下载模板", "Download template"]);
    await attach("invalid.csv", invalid);
    await button("开始预检");
    await has("文件中存在重复邮箱");
    await check("errors", "导入用户", "Import users", ["文件中存在重复邮箱", "Duplicate email within this file"]);
    await attach("valid.csv", valid);
    await button("开始预检");
    await has("预检结果");
    await check("preview", "导入用户", "Import users", ["预检结果", "Preflight results"]);
    await close();
    await button("导出");
    await check("format", "导出用户", "Export users", ["邮箱已脱敏", "Email addresses are masked"]);
    await button("生成文件");
    await page.waitForSelector('a[download="users.csv"]');
    await check("download", "导出用户", "Export users", ["文件已生成", "Ready to download"]);
    await close();
    return results;
  } finally { await restore(); }
}

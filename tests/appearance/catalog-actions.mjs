// Run in ego-lite on a dedicated Chinese local preview with the sample data.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { frames } from "./enterprise.mjs";

export async function verifyCatalogActions(page) {
  const origin = new URL(await page.url()).origin;
  assert.ok(["127.0.0.1", "localhost"].includes(new URL(origin).hostname));
  const stage = "[data-slot=catalog-stage] ";
  const open = async slug => {
    await page.goto(origin + "/components/" + slug, { timeout: 45000 });
    await page.waitForFunction(() => document.documentElement.lang === "zh-CN" &&
      document.querySelector("[role=tab][aria-selected=true]") && document.fonts.status === "loaded");
    await frames(page);
  };
  const act = async (selector, value) => {
    await page.snapshot({ scope: "full_page" });
    if (value === undefined) await page.click(selector, { timeout: 5000 });
    else await page.fill(selector, value, { timeout: 5000 });
    await frames(page);
  };
  const button = name => act('role:button[name="' + name + '"]');
  const variant = async name => {
    await act('button[aria-label="变体"]');
    await act('[role=option][data-key="' + name + '"]');
    await page.waitForSelector("[role=listbox]", { state: "hidden" });
  };
  const expect = (text, selector = stage.trim()) => page.waitForFunction(([s, t]) =>
    document.querySelector(s)?.innerText.includes(t), [selector, text], { timeout: 5000 });
  const close = async () => {
    await page.waitForFunction(() => !document.querySelector("[data-entering]"));
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=dialog]", { state: "hidden" });
  };
  const download = async label => {
    const event = page.waitForEvent("download", { timeout: 6000 });
    await button(label);
    return readFile(await (await event).path(), "utf8");
  };

  await open("button");
  await button("保存修改");
  await expect("已保存更改 · 1");
  await variant("Danger");
  await button("删除");
  await button("撤销");
  await expect("草稿");
  await open("button-group");
  await variant("Actions");
  await button("撤销");
  await expect("版本 1");
  await button("重做");
  await expect("版本 2");

  await open("data-table");
  const first = stage + "tbody tr:first-child ";
  const action = index => act(first + "td:last-child button >> nth=" + index);
  const menu = async label => {
    await action(2);
    await button(label);
  };
  await action(1);
  await act("[role=dialog] input", "Sample QA");
  await button("保存");
  await expect("Sample QA", first.trim());
  await act(first + "td:nth-child(2) button");
  await act("[role=option][data-key=completed]");
  await menu("查看资料");
  await expect("Sample QA", "[role=dialog] h2");
  await expect("已完成", "[role=dialog]");
  const price = await page.evaluate(s => document.querySelector(s).innerText, first + "td:nth-child(5)");
  await expect(price, "[role=dialog]");
  await close();
  await menu("归档客户");
  await expect("已归档", first + "td:nth-child(3)");
  await menu("还原");
  await expect("配送失败", first + "td:nth-child(3)");
  await action(2);
  const invoice = await download("下载发票");
  assert.ok(invoice.includes("Sample QA") && invoice.includes(price));
  await menu("复制行");
  await expect("49 位客户");
  await expect("Sample QA (复制)", stage + "tbody tr:nth-child(2)");
  for (const confirm of [false, true]) {
    await action(0);
    await act("[role=alertdialog] button >> nth=" + (confirm ? -1 : 0));
    await page.waitForSelector("[role=alertdialog]", { state: "hidden" });
    await expect(confirm ? "48 位客户" : "49 位客户");
  }
  await expect("Sample QA (复制)", first.trim());

  await open("notification-center");
  await button("回复");
  await act("[role=dialog] textarea", "QA reply");
  await button("发送回复");
  await expect("QA reply", "[role=dialog]");
  await close();
  for (const [label, value] of [["查看会话", "QA reply"], ["查看更改", "每周摘要"], ["查看日志", "ERROR"]]) {
    await button(label);
    await expect(value, "[role=dialog]");
    await close();
  }
  await button("重试");
  await expect("模拟重试成功");
  await button("查看日志");
  await expect("validate-routes · OK", "[role=dialog]");
  await close();
  const backup = JSON.parse(await download("下载"));
  assert.equal(backup.notifications.find(n => n.id === "deploy-failed").status, "success");
  assert.deepEqual(backup.notifications.find(n => n.id === "mention-notes").replies, ["QA reply"]);
  assert.deepEqual(backup.notifications.filter(n => n.unread).map(n => n.id), ["project-invite"]);
  await button("全部已读");
  await expect("没有未读通知");
  assert.ok(JSON.parse(await download("下载")).notifications.every(n => !n.unread));

  await open("auth-card");
  await act(stage + "input[name=email]", "qa@example.com");
  await act(stage + "input[name=password]", "Demo-1234");
  await act(stage + "button[type=submit]");
  await expect("模拟登录成功");
  await variant("Verify");
  await act(stage + "button[type=submit]");
  await expect("演示验证码不正确");
  await button("重新发送");
  await expect("135790");
  await act(stage + "input >> nth=0");
  await page.keyboard.insertText("135790");
  await act(stage + "button[type=submit]");
  await expect("模拟登录成功");

  await open("virtual-table");
  await button("筛选");
  await button("2");
  await expect("500 行", "[data-grid-row-count]");
  await close();
  assert.ok(await page.evaluate(() => {
    const cells = [...document.querySelectorAll('[data-grid-cell$=":1"]')];
    return cells.length > 1 && cells.every(cell => cell.innerText === "2");
  }));
  await act(stage + 'input[aria-label="搜索工单"]', "REQ-10003");
  await expect("1 行", "[data-grid-row-count]");
  await expect("REQ-10003");
  return ["button", "button-group", "data-table", "notification-center", "auth-card", "virtual-table"];
}

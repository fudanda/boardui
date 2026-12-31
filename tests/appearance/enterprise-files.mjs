// Run on a dedicated ego-lite page at /enterprise/files with the built-in fictional records.
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { appearance, frames, matrix } from "./enterprise.mjs";

const size = (page, width) => page.cdp("Emulation.setDeviceMetricsOverride",
  { width, height: 844, deviceScaleFactor: 1, mobile: false });
const root = "[data-slot=files-demo]";
const dialog = "[role=dialog]";
async function session(page) {
  const locale = "fanoquench-ui:language:v1";
  const original = await page.evaluate(k => localStorage.getItem(k), locale);
  await size(page, 1440);
  await appearance(page, { [locale]: "zh-CN" });
  const snap = () => page.snapshot({ scope: "full_page" });
  const click = async selector => {
    await snap();
    await page.click(selector, { timeout: 7500 });
    await frames(page);
  };
  const button = name => click('role:button[name="' + name + '"]');
  const text = name => click('text="' + name + '"');
  const escape = async () => {
    await page.keyboard.press("Escape");
    await page.waitForSelector(dialog, { state: "hidden", timeout: 5000 });
    await frames(page);
  };
  const restore = async () => {
    await page.cdp("Emulation.clearDeviceMetricsOverride");
    await appearance(page, { [locale]: original });
  };
  await button("重置示例");
  const count = selector => page.evaluate(s => document.querySelectorAll(s).length, selector);
  return { snap, click, button, text, escape, restore, count };
}

export async function verifyFileLayout(page) {
  const { button, text, escape, restore, count } = await session(page);
  const results = {};
  async function check(kind, selector) {
    results[kind] = 5 * await matrix(page, async lang => {
      for (const width of [1440, 1024, 768, 390, 320]) {
        await size(page, width);
        await frames(page);
        const result = await page.evaluate(selector => {
          const area = document.querySelector(selector);
          const panel = document.querySelector("[role=dialog]");
          const elements = [document.documentElement, document.querySelector("[data-slot=layout-scroll]"), area, panel,
            ...(panel || area).querySelectorAll("button,[data-slot=modal-body],[data-slot=file-card],label,canvas")];
          const overflow = elements.filter(el => el?.clientWidth && el.scrollWidth > el.clientWidth + 2)
            .map(el => [el.dataset.slot || el.tagName, el.innerText.slice(0, 34), el.scrollWidth, el.clientWidth]);
          const footer = panel?.querySelector("[data-slot=modal-footer]")?.getBoundingClientRect();
          return { overflow, visible: !!area?.getBoundingClientRect().width, title: document.querySelector("[data-slot=files-demo] h1")?.innerText,
            footer: !footer || (footer.top >= 0 && footer.bottom <= innerHeight + 1 && footer.right <= innerWidth + 1),
            issues: !!document.querySelector("nextjs-portal")?.shadowRoot?.querySelector('[aria-label="Open issues overlay"]') };
        }, selector);
        assert.equal(result.title, lang === "zh-CN" ? "文件管理" : "File management");
        assert.ok(!result.overflow.length && result.visible && result.footer && !result.issues, JSON.stringify({ kind, width, lang, result }));
      }
    }, selector);
    await size(page, 1440);
    await frames(page);
  }
  try {
    await text("水印");
    await check("grid", "[data-view=grid]");
    await button("列表视图");
    assert.equal(await count('[data-slot=file-browser] button[aria-pressed=true][data-variant=primary][aria-label="列表视图"]'), 1);
    await check("list", "[data-view=list]");
    await button("上传文件");
    await check("upload", "[data-slot=file-upload]");
    await button("附件 · 2");
    await check("attachment", "[data-slot=file-attachment]");
    await button("附件 · 2");
    await button("日出.webp");
    await page.waitForSelector("[data-slot=image-viewer] img");
    await check("preview", "[data-slot=image-viewer]");
    await escape();
    await button("裁剪头像");
    await page.waitForSelector("canvas");
    await check("crop", "[data-slot=avatar-cropper]");
    await escape();
    return results;
  } finally { await restore(); }
}

export async function verifyFileActions(page) {
  const { button, text, click, snap, escape, restore, count } = await session(page);
  const dir = await mkdtemp(join(tmpdir(), "fanoquench-ui-files-"));
  const wait = (selector, message = "") => page.waitForFunction(([selector, message]) =>
    document.querySelector(selector)?.innerText.includes(message), [selector, message], { timeout: 8500 });
  const search = async query => {
    await snap();
    await page.fill('[placeholder="搜索文件"]', query);
    await frames(page);
  };
  const download = async (name, file) => {
    const next = page.waitForEvent("download", { timeout: 10000 });
    await button(name);
    const item = await next;
    assert.equal(item.suggestedFilename(), file);
    const path = join(dir, file);
    await item.saveAs(path);
    return readFile(path);
  };
  try {
    await button("设计素材");
    await button("品牌素材");
    await wait("[data-slot=file-browser]", "FanoQuench UI.svg");
    await button("全部文件");
    await search("春花");
    await click('label:has(input[aria-label="选择 春花.webp"])');
    await button("列表视图");
    assert.equal(await count("[data-view=list] [data-slot=file-card][data-selected=true]"), 1);
    assert.equal(await count("[data-slot=file-card]"), 1);
    await search("");
    await button("下一页");
    await wait("[data-slot=file-browser]", "已选文件");
    await button("预算.csv");
    await wait(dialog, "该格式暂不支持预览");
    await escape();
    await button("归档报告.pdf");
    await wait(dialog, "文件访问授权已过期");
    await escape();
    await button("评审记录.txt");
    await wait(dialog, "预览加载失败");
    await button("重试");
    await wait(dialog, "草稿已就绪");
    await escape();
    await button("上一页");
    await button("网格视图");
    assert.equal(await count('[data-slot=file-browser] button[aria-pressed=true][data-variant=primary][aria-label="网格视图"]'), 1);
    assert.equal(await count("[data-view=grid] [data-slot=file-card][data-selected=true]"), 1);
    await button("添加为附件");
    await wait("[data-slot=file-attachment]", "春花.webp");
    await text("只读");
    assert.equal(await count('button[aria-label^="移除附件"]'), 0);
    assert.match(String(await download("下载 项目简介.txt", "项目简介.txt")), /草稿已就绪/);
    await text("只读");
    await button("移除附件 春花.webp");
    await button("取消");
    assert.equal(await count('button[aria-label^="移除附件"]'), 3);
    await button("移除附件 春花.webp");
    await button("移除");
    await page.waitForSelector('[aria-label="移除附件 春花.webp"]', { state: "hidden", timeout: 4500 });
    await button("附件 · 2");
    await text("水印");
    await button("文件操作 春花.webp");
    await text("文件详情");
    await wait("[data-slot=entity-detail]", "春花.webp");
    await button("预览");
    await page.waitForSelector("[data-slot=image-viewer] img");
    assert.equal(await count('[role=dialog] [data-slot=watermark] pattern'), 1);
    await button("放大");
    await wait(dialog, "125%");
    await button("顺时针旋转");
    assert.match(await page.evaluate(() => document.querySelector("[data-slot=image-viewer] img").style.transform), /rotate\(90deg\)/);
    await button("下一张图片");
    await wait(dialog, "厨房.webp");
    await page.waitForSelector("[data-slot=image-viewer] img");
    await button("上一张图片");
    await wait(dialog, "春花.webp");
    await escape();
    await button("裁剪头像");
    await page.waitForSelector("canvas");
    await button("取消");
    assert.equal(await count('button[aria-label="文件操作 头像.png"]'), 0);
    await button("裁剪头像");
    await page.waitForSelector("canvas");
    const pixels = () => page.evaluate(() => document.querySelector("canvas").toDataURL().slice(0, 240));
    const before = await pixels();
    await snap();
    await page.focus('[data-slot=avatar-cropper] input[type=range][max="300"]');
    await page.keyboard.press("End");
    await frames(page);
    assert.notEqual(await pixels(), before);
    await button("保存头像");
    await wait("[data-slot=file-browser]", "头像.png");
    await button("文件操作 头像.png");
    const png = await download("下载", "头像.png");
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [256, 256]);
    await button("上传文件");
    await text("模拟下次上传失败");
    const attach = async name => {
      const path = join(dir, name);
      await writeFile(path, "only a local sample");
      await snap();
      await page.setInputFiles("[data-slot=file-upload] input", [path]);
    };
    await attach("fail.txt");
    const queue = "[data-slot=upload-queue]";
    await wait(queue, "上传失败");
    await button("重试");
    await wait(queue + ' [data-status=complete]');
    await page.evaluate(() => {
      const dataTransfer = new DataTransfer();
      for (const name of ["stop.txt", "ok.txt", "bad.exe"]) dataTransfer.items.add(new File(["Sample"], name));
      const el = document.querySelector("[data-slot=file-upload]");
      for (const type of ["dragover", "drop"]) el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }));
    });
    await wait(queue, "文件格式不支持");
    await click('[data-slot=upload-queue] li:has-text("stop.txt") button');
    await wait(queue, "已取消");
    await wait("[data-slot=file-browser]", "ok.txt");
    assert.equal(await count('[data-status=complete]'), 2);
    assert.equal(await count('[data-status=cancelled]'), 1);
    assert.equal(await count('[data-status=rejected]'), 1);
    await button("重试");
    await wait("[data-slot=file-browser]", "stop.txt");
    assert.equal(await count('[data-status=complete]'), 3);
    await button("从队列移除 bad.exe");
    assert.equal(await count('[data-status=rejected]'), 0);
    await button("重置示例");
    assert.equal(await count("[data-slot=upload-queue]"), 0);
    return { attachments: true, preview: true, avatar: png.length, uploads: 3 };
  } finally {
    await restore();
    await rm(dir, { recursive: true, force: true });
  }
}

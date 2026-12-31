import assert from "node:assert/strict";
import test from "node:test";
import { defaultLocale, languages, localeKey, readLocale, translateChinese as t } from "../../components/foundations/language/messages.ts";

test("the demo defaults to Simplified Chinese and accepts only supported preferences", () => {
  assert.equal(defaultLocale, "zh-CN");
  for (const raw of [null, "", "zh", "auto", "toString", "en-GB"]) assert.equal(readLocale(raw), "zh-CN");
  for (const { id } of languages) assert.equal(readLocale(id), id);
  assert.equal(localeKey, "fanoquench-ui:language:v1");
});

test("navigation and chart copy use localized dates, units and captions", () => {
  assert.equal(t(" Dashboard "), " 仪表盘 ");
  assert.equal(t("Monday"), "星期一");
  assert.equal(t("May 03, 2026"), "2026年5月3日");
  assert.equal(t("Mon 5:00 UTC · 32 customers"), "周一 5:00 UTC · 32 位客户");
  assert.equal(t("3 days ago"), "3 天前");
  assert.equal(t("Previous year · $123,456"), "上年 · $123,456");
  assert.equal(t("More actions for Jane"), "Jane 的更多操作");
});

test("unrecognized input, identifiers, numbers and already translated copy are stable", () => {
  for (const text of ["__proto__", "constructor", "toString", "王小明", "USD 123.00", "a@b.com",
    "/settings/account", "Dashboard #5", "  ", "12:30", "Dashboard · Overview".split(" · ").map(t).join(" · ")]) {
    assert.equal(t(text), text);
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMPONENT_SECTIONS, isGenerative, localEntries, slugOf } from "../../components/application/docs/components-index.ts";
import { examples } from "../../components/application/app-shell/local-examples.ts";

test("every shipped entry except Generative UI has a unique local route", () => {
  const shipped = COMPONENT_SECTIONS.flatMap(section => section.entries).filter(entry => entry.status === "shipped");
  assert.deepEqual(shipped.filter(isGenerative).map(slugOf).sort(),
    ["places-map", "places-map-chat", "weather", "weather-chat"]);
  assert.equal(localEntries.length, shipped.length - 4);
  assert.equal(new Set(localEntries.map(slugOf)).size, localEntries.length);
  for (const entry of localEntries) assert.match(entry.href, /^\/components\/[a-z0-9-]+$/);
  assert.deepEqual(localEntries.filter(entry => entry.tier === "pro").map(slugOf).sort(), Object.keys(examples).sort());
});

test("each local card has one live sample or a local full-page preview", () => {
  const samples = ["base", "blocks", "charts", "enterprise", "forms", "data", "interactions", "tools"].flatMap(group => {
    const source = readFileSync(new URL("../../components/application/docs/catalog-" + group + ".tsx", import.meta.url), "utf8");
    return Array.from(source.matchAll(/^  "([\w-]+)": \[/gm), m => m[1]);
  });
  const pages = COMPONENT_SECTIONS.find(section => section.title === "Templates").entries.filter(entry => !isGenerative(entry)).map(slugOf);
  assert.deepEqual([...samples, ...pages, "calendar"].sort(), localEntries.map(slugOf).sort());
  for (const slug of [...pages, "calendar"]) {
    if (slug !== "chat-starter") assert.match(examples[slug][0], /^\/[a-z/-]+$/);
  }
});

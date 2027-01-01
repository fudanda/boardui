"use client";

import { useState } from "react";
import { CodeEditor, type CodeLanguage } from "@/components/application/editors/code-editor";
import { MarkdownEditor } from "@/components/application/editors/markdown-editor";
import { CronEditor } from "@/components/application/editors/cron-editor";
import { Tracker, type TrackerPoint } from "@/components/application/metrics/tracker";
import { Sparkline } from "@/components/application/metrics/sparkline";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export const toolsSamples = {
  "cron-editor": [CronEditor, {
    "Default": function Example() {
      const t = useTranslate();
      const [value, change] = useState("0 9 * * 1-5");
      return <CronEditor label={t("Backup schedule")} value={value} onChange={change} />;
    },
    "Leap year": function Example() {
      const t = useTranslate();
      const [value, change] = useState("0 0 29 2 *");
      return <CronEditor label={t("Leap year")} after={new Date("2026-01-01T00:00:00Z")} value={value} onChange={change} />;
    },
  }],
  "code-editor": [CodeEditor, {
    "Default": function Example() {
      const t = useTranslate();
      const [language, choose] = useState<CodeLanguage>("json");
      const [drafts, set] = useState({
        json: '{"name":"FanoQuench","display":{"theme":"system","compact":true},"pageSize":25}',
        sql: "SELECT name, status\nFROM services\nWHERE enabled = true\nORDER BY name;",
        javascript: "function formatDuration(ms) {\n  return (ms / 1000).toFixed(2) + 's';\n}",
      });
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <div className="flex flex-wrap gap-2">{(["json", "sql", "javascript"] as const).map(id =>
          <Button key={id} size="small" variant={language === id ? "primary" : "secondary"}
            aria-pressed={language === id} onClick={() => choose(id)}>{id.toUpperCase()}</Button>)}</div>
        <CodeEditor label={t("Source code")} language={language} value={drafts[language]}
          onChange={value => set(old => ({ ...old, [language]: value }))} />
      </div>;
    },
    "Read only": function Example() {
      const t = useTranslate();
      return <CodeEditor label={t("Source code")} language="sql" readOnly value="SELECT COUNT(*) FROM events;" onChange={() => {}} />;
    },
  }],
  "markdown-editor": [MarkdownEditor, {
    "Default": function Example() {
      const t = useTranslate();
      const [text, change] = useState("## " + t("Release notes") + "\n\n**FanoQuench UI**\n\n- " +
        t("Saved views") + "\n- " + t("Permission changes") + "\n- " + t("Service health"));
      return <MarkdownEditor value={text} onChange={change} label={t("Release notes")} />;
    },
  }],
  "tracker": [Tracker, {
    "Default": function Example() {
      const t = useTranslate();
      const points: TrackerPoint[] = Array.from({ length: 30 }, (_, i) => ({
        id: String(i), label: "06/" + String(i + 1).padStart(2, "0"),
        status: i === 4 ? "unknown" : i === 13 ? "down" : i === 12 || i === 20 ? "degraded" : "healthy",
        detail: i === 4 ? undefined : i === 13 ? t("Request timeout") : (i === 12 || i === 20 ? 580 : 30 + i) + " ms",
      }));
      const [selected, choose] = useState("13");
      return <div className="grid min-w-0 grid-cols-1 gap-6">
        <Tracker label={t("API availability")} points={points} value={selected} onChange={choose} />
        <Tracker label={t("File storage")} points={points.map(p => ({ ...p, status: "healthy", detail: "24 ms" }))} />
      </div>;
    },
    "No data": function Example() {
      const t = useTranslate();
      return <Tracker label={t("API availability")} points={[]} />;
    },
  }],
  "sparkline": [Sparkline, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-6">
        <Sparkline label={t("Response time")} values={[58, 61, 44, 68, 73, 62, 48, 75, 52, 43]} threshold={65} format={v => v + " ms"} />
        <Sparkline label={t("Request volume")} values={[8, 6, 9, 12, null, 14, 16, 13, 14, 18]} format={v => v + "k"} />
      </div>;
    },
  }],
} as const;

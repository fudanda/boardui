"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import { AuthCard } from "@/components/application/auth/auth-card";
import { AuthDemo } from "@/components/application/auth/auth-demo";
import { ComposerLoader } from "@/components/application/composer-loader/composer-loader";
import { NotificationCenter } from "@/components/application/notification-center/notification-center";
import { NotificationCenterDemo } from "@/components/application/notification-center/notification-center-demo";
import { SettingsModal } from "@/components/application/settings/settings-modal";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { NavigationLayout, type NavLayout } from "@/components/application/dashboard/navigation-layout";
import { NavigationLayoutPicker } from "@/components/application/dashboard/navigation-layout-picker";
import { workspaceGroups, WorkspacePage } from "@/components/application/docs/examples/navigation-example";
import { DashboardSidebar } from "@/components/application/dashboard/dashboard-sidebar";
import { StatCards } from "@/components/application/dashboard/stat-cards";
import { DataGrid } from "@/components/application/data-grid/data-grid";
import { DataGridExample } from "@/components/application/docs/examples/data-grid-example";
import { DataTableExample } from "@/components/application/data-table/data-table";
import { Composer, Attachment } from "@/components/application/studio/composer";
import { Sources } from "@/components/application/studio/sources";
import { Creator, Face, type Identity } from "@/components/application/studio/identity";
import { Questionnaire } from "@/components/application/ai-workbench/questionnaire";
import { AgentProgress, AgentLimits, TaskList } from "@/components/application/ai-workbench/ai-workbench";
import { plan } from "@/components/application/ai-workbench/run";

// Each tuple names the documented export and the live examples used to generate the snippets.
export const blockSamples = {
  "color": ["styles/theme.css", {
    "Surfaces": function Example() {
      const t = useTranslate();
      return (
      <div className="grid gap-2 text-body-medium text-text-primary">
        <div className="rounded-xl border border-separator-border bg-background-primary-default p-4">{t("Primary")}</div>
        <div className="rounded-xl bg-background-secondary-default p-4">{t("Secondary")}</div>
        <div className="rounded-xl bg-background-tertiary-default p-4">{t("Tertiary")}</div>
      </div>
    );
    },
    "Text": function Example() {
      const t = useTranslate();
      return (
      <div className="grid gap-2 text-headline-medium">
        <p className="text-text-primary">{t("Primary text")}</p>
        <p className="text-text-secondary">{t("Secondary text")}</p>
        <p className="text-text-tertiary">{t("Tertiary text")}</p>
        <p className="text-text-error-primary">{t("Error message")}</p>
      </div>
    );
    },
    "Charts": function Example() {
      const t = useTranslate();
      return (
      <div className="flex w-full gap-2" aria-label={t("Chart series")}>
        <div className="h-20 flex-1 rounded-lg bg-chart-1" />
        <div className="h-20 flex-1 rounded-lg bg-chart-2" />
        <div className="h-20 flex-1 rounded-lg bg-chart-3" />
        <div className="h-20 flex-1 rounded-lg bg-chart-4" />
        <div className="h-20 flex-1 rounded-lg bg-chart-5" />
      </div>
    );
    },
  }],
  "typography": ["styles/typography.css", {
    "Titles": function Example() {
      const t = useTranslate();
      return (
      <div className="grid gap-3 text-text-primary">
        <p className="text-title-1-medium">{t("Design systems")}</p>
        <p className="text-title-2-medium">{t("Component library")}</p>
        <p className="text-title-3-semibold">{t("Typography")}</p>
      </div>
    );
    },
    "Body": function Example() {
      const t = useTranslate();
      return (
      <div className="grid gap-3 text-text-primary">
        <p className="text-headline-medium">{t("设计系统 · Design systems")}</p>
        <p className="text-body-regular">{t("正文 · Body text")}</p>
        <p className="text-caption-1-semibold">{t("说明文字 · Caption")}</p>
      </div>
    );
    },
  }],
  "agent-thinking": [AgentThinking, {
    "Wave": () => <AgentThinking variant="wave" showTimer />,
    "Stars": () => <AgentThinking variant="stars" showTimer />,
    "Infinity": () => <AgentThinking variant="infinity" showTimer />,
    "Spin": () => <AgentThinking variant="spin" showTimer />,
  }],
  "composer-loader": [ComposerLoader, {
    "Active": function Example() {
      const t = useTranslate();
      return <ComposerLoader active={true}><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">{t("Review the campaign results")}</div></ComposerLoader>;
    },
    "Reverse": function Example() {
      const t = useTranslate();
      return <ComposerLoader active={true} reverse><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">{t("Review the campaign results")}</div></ComposerLoader>;
    },
    "Inactive": function Example() {
      const t = useTranslate();
      return <ComposerLoader active={false}><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">{t("Review the campaign results")}</div></ComposerLoader>;
    },
  }],
  "auth-card": [AuthCard, {
    "Signin": () => <AuthDemo mode="signin" />,
    "Signup": () => <AuthDemo mode="signup" />,
    "Verify": () => <AuthDemo mode="verify" />,
  }],
  "data-grid": [DataGrid, {
    "Compact": () => <DataGridExample rowCount={50} height={320} />,
    "Virtualized": () => <DataGridExample rowCount={10000} height={440} />,
  }],
  "data-table": [DataTableExample, {
    "Default": () => <DataTableExample />,
    "Loading": () => <DataTableExample isLoading />,
  }],
  "notification-center": [NotificationCenter, {
    "Inbox": () => <NotificationCenterDemo />,
  }],
  "settings-modal": [SettingsModal, {
    "General": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>{t("Open settings")}</Button>
          <SettingsModal defaultPage="general" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
    "Appearance": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>{t("Open settings")}</Button>
          <SettingsModal defaultPage="appearance" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
    "Profile": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>{t("Open settings")}</Button>
          <SettingsModal defaultPage="profile" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
  }],
  "sidebar": [NavigationLayout, {
    "Layouts": function Example() {
      const t = useTranslate();
      const localize = useTemplateCopy();
      const [layout, setLayout] = useState<NavLayout>("vertical");
      return (
        <div className="@container grid min-w-0 gap-4">
          <NavigationLayoutPicker value={layout} onChange={setLayout} />
          <p className="text-body-2-regular text-text-secondary @min-[600px]:hidden">
            {t("Open the menu to navigate. Below 600px the sidebar uses a drawer.")}
          </p>
          {localize(<NavigationLayout label={t("Workspace navigation")} groups={workspaceGroups} layout={layout}
            brand={<span className="text-headline-medium">{t("Studio")}</span>}
            teamMenuLinks={{}} supportItemKey="inbox"
            className="h-[32rem] overflow-hidden rounded-[var(--fanoquench-ui-panel-radius,var(--radius-2xl))] border border-border-button-default">
            {item => <WorkspacePage item={item} />}
          </NavigationLayout>)}
        </div>
      );
    },
    "Default": () => <div className="h-[32rem]"><DashboardSidebar searchShortcut={false} /></div>,
    "Flat": () => <div className="h-[32rem]"><DashboardSidebar flat searchShortcut={false} /></div>,
  }, { Default: DashboardSidebar, Flat: DashboardSidebar }],
  "stat-cards": [StatCards, {
    "Plain": () => <StatCards variant="plain" columns={2} count={2} />,
    "Footer": () => <StatCards variant="footer" columns={2} count={2} />,
    "Sparkline": () => <StatCards variant="sparkline" columns={2} count={2} />,
  }],
  "composer": [Composer, {
    "Compact": function Example() {
      const [text, change] = useState("");
      const t = useTranslate();
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={true}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || t("Local demo · Messages stay here")}</p>
        </div>
      );
    },
    "Panel": function Example() {
      const [text, change] = useState("");
      const t = useTranslate();
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || t("Local demo · Messages stay here")}</p>
        </div>
      );
    },
  }],
  "composer-panel": [Composer, {
    "Project": function Example() {
      const [text, change] = useState("Review the latest changes");
      const t = useTranslate();
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false} project="Design system" branchName="main" used={1200}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || t("Local demo · Messages stay here")}</p>
        </div>
      );
    },
    "Blank": function Example() {
      const [text, change] = useState("");
      const t = useTranslate();
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || t("Local demo · Messages stay here")}</p>
        </div>
      );
    },
  }],
  "composer-attachments": [Attachment, {
    "Completed": function Example() {
      const t = useTranslate();
      const [removed, remove] = useState(false);
      return (
        removed ? <Button onClick={() => remove(false)}>{t("Restore file")}</Button> :
        <Attachment item={{ id: 1, file: new File(["Meeting notes"], "Notes.txt"), progress: 100 }} remove={() => remove(true)} />
      );
    },
    "Attach": function Example() {
      const [text, change] = useState("");
      const t = useTranslate();
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || t("Local demo · Messages stay here")}</p>
        </div>
      );
    },
  }],
  "web-search": [Sources, {
    "Results": function Example() {
      const t = useTranslate();
      return <Sources query={t("Design systems")} />;
    },
    "Searching": function Example() {
      const t = useTranslate();
      return <Sources query={t("Design systems")} pending />;
    },
  }],
  "agent-creator": [Creator, {
    "Editor": function Example() {
      const t = useTranslate();
      const [open, show] = useState(false);
      const [agent, edit] = useState<Identity>({ name: "Milo", role: "Product strategist", shape: "Arch",
        tone: "Iris", face: "Smile", voice: "Soft", language: "English", notices: "Mentions" });
      return (
        <div className="grid justify-items-center gap-3">
          <Face agent={agent} />
          <Button onClick={() => show(true)}>{t("Edit")} {agent.name === "Milo" ? t(agent.name) : agent.name}</Button>
          {open && <Creator agent={agent} save={next => { edit(next); show(false); }} close={() => show(false)} />}
        </div>
      );
    },
  }],
  "questionnaire": [Questionnaire, {
    "Brief": function Example() {
      const t = useTranslate();
      const [result, setResult] = useState<string[]>([]);
      return (
        result.length ? <p role="status">{result.map(t).join(" · ")}</p> :
          <Questionnaire busy={false} onStart={answers => setResult(plan(answers).map(step => step.title))} />
      );
    },
  }],
  "agent-limits-card": [AgentLimits, {
    "Normal": () => <AgentLimits tokens={2500} />,
    "High": () => <AgentLimits tokens={15000} />,
  }],
  "task-list": [TaskList, {
    "Running": function Example() {
      const steps = plan(["Team capacity", "Next actions", "Leadership"].map(value => ({ selected: [value], custom: "" })));
      return (
        <TaskList steps={steps} revealed={2} />
      );
    },
    "Completed": function Example() {
      const steps = plan(["Team capacity", "Next actions", "Leadership"].map(value => ({ selected: [value], custom: "" })));
      return (
        <TaskList steps={steps} revealed={steps.length} />
      );
    },
  }],
  "agent-progress": [AgentProgress, {
    "Running": function Example() {
      const steps = plan(["Team capacity", "Next actions", "Leadership"].map(value => ({ selected: [value], custom: "" })));
      return (
        <AgentProgress steps={steps} revealed={2} seconds={12} status="Running" />
      );
    },
    "Completed": function Example() {
      const steps = plan(["Team capacity", "Next actions", "Leadership"].map(value => ({ selected: [value], custom: "" })));
      return (
        <AgentProgress steps={steps} revealed={steps.length} seconds={12} status="Completed" />
      );
    },
  }],
} as const;

"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import { AuthCard } from "@/components/application/auth/auth-card";
import { ComposerLoader } from "@/components/application/composer-loader/composer-loader";
import { NotificationCenter } from "@/components/application/notification-center/notification-center";
import { NotificationCenterDemo } from "@/components/application/notification-center/notification-center-demo";
import { SettingsModal } from "@/components/application/settings/settings-modal";
import { Avatar } from "@/components/base/avatar/avatar";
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
    "Surfaces": () => (
      <div className="grid gap-2 text-body-medium text-text-primary">
        <div className="rounded-xl border border-separator-border bg-background-primary-default p-4">Primary</div>
        <div className="rounded-xl bg-background-secondary-default p-4">Secondary</div>
        <div className="rounded-xl bg-background-tertiary-default p-4">Tertiary</div>
      </div>
    ),
    "Text": () => (
      <div className="grid gap-2 text-headline-medium">
        <p className="text-text-primary">Primary text</p>
        <p className="text-text-secondary">Secondary text</p>
        <p className="text-text-tertiary">Tertiary text</p>
        <p className="text-text-error-primary">Error message</p>
      </div>
    ),
    "Charts": () => (
      <div className="flex w-full gap-2" aria-label="Chart series">
        <div className="h-20 flex-1 rounded-lg bg-chart-1" />
        <div className="h-20 flex-1 rounded-lg bg-chart-2" />
        <div className="h-20 flex-1 rounded-lg bg-chart-3" />
        <div className="h-20 flex-1 rounded-lg bg-chart-4" />
        <div className="h-20 flex-1 rounded-lg bg-chart-5" />
      </div>
    ),
  }],
  "typography": ["styles/typography.css", {
    "Titles": () => (
      <div className="grid gap-3 text-text-primary">
        <p className="text-title-1-medium">Design systems</p>
        <p className="text-title-2-medium">Component library</p>
        <p className="text-title-3-semibold">Typography</p>
      </div>
    ),
    "Body": () => (
      <div className="grid gap-3 text-text-primary">
        <p className="text-headline-medium">设计系统 · Design systems</p>
        <p className="text-body-regular">正文 · Body text</p>
        <p className="text-caption-1-semibold">说明文字 · Caption</p>
      </div>
    ),
  }],
  "agent-thinking": [AgentThinking, {
    "Wave": () => <AgentThinking variant="wave" showTimer />,
    "Stars": () => <AgentThinking variant="stars" showTimer />,
    "Infinity": () => <AgentThinking variant="infinity" showTimer />,
    "Spin": () => <AgentThinking variant="spin" showTimer />,
  }],
  "composer-loader": [ComposerLoader, {
    "Active": () => <ComposerLoader active={true}><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">Review the campaign results</div></ComposerLoader>,
    "Reverse": () => <ComposerLoader active={true} reverse><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">Review the campaign results</div></ComposerLoader>,
    "Inactive": () => <ComposerLoader active={false}><div className="rounded-2xl bg-background-primary-default p-5 text-body-regular">Review the campaign results</div></ComposerLoader>,
  }],
  "auth-card": [AuthCard, {
    "Signin": () => <AuthCard mode="signin" />,
    "Signup": () => <AuthCard mode="signup" />,
    "Verify": () => <AuthCard mode="verify" email="alex@example.com" />,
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
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open settings</Button>
          <SettingsModal defaultPage="general" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
    "Appearance": function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open settings</Button>
          <SettingsModal defaultPage="appearance" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
    "Profile": function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open settings</Button>
          <SettingsModal defaultPage="profile" isOpen={open} onClose={() => setOpen(false)} />
        </>
      );
    },
  }],
  "sidebar": [NavigationLayout, {
    "Layouts": function Example() {
      const [layout, setLayout] = useState<NavLayout>("vertical");
      return (
        <div className="@container grid min-w-0 gap-4">
          <NavigationLayoutPicker value={layout} onChange={setLayout} />
          <p className="text-body-2-regular text-text-secondary @min-[600px]:hidden">
            Open the menu to navigate. Below 600px the sidebar uses a drawer.
          </p>
          <NavigationLayout groups={workspaceGroups} layout={layout}
            brand={<span className="text-headline-medium">Studio</span>}
            headerActions={<Avatar size="xs" initials="MC" color="blue" />}
            className="h-104 overflow-hidden rounded-[var(--bui-panel-radius,var(--radius-2xl))] border border-border-button-default">
            {item => <WorkspacePage item={item} />}
          </NavigationLayout>
        </div>
      );
    },
    "Default": () => <div className="h-[32rem]"><DashboardSidebar /></div>,
    "Flat": () => <div className="h-[32rem]"><DashboardSidebar flat /></div>,
  }, { Default: DashboardSidebar, Flat: DashboardSidebar }],
  "stat-cards": [StatCards, {
    "Plain": () => <StatCards variant="plain" columns={2} count={2} />,
    "Footer": () => <StatCards variant="footer" columns={2} count={2} />,
    "Sparkline": () => <StatCards variant="sparkline" columns={2} count={2} />,
  }],
  "composer": [Composer, {
    "Compact": function Example() {
      const [text, change] = useState("");
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={true}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || "Local demo · Messages stay here"}</p>
        </div>
      );
    },
    "Panel": function Example() {
      const [text, change] = useState("");
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || "Local demo · Messages stay here"}</p>
        </div>
      );
    },
  }],
  "composer-panel": [Composer, {
    "Project": function Example() {
      const [text, change] = useState("Review the latest changes");
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false} project="Design system" branchName="main" used={1200}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || "Local demo · Messages stay here"}</p>
        </div>
      );
    },
    "Blank": function Example() {
      const [text, change] = useState("");
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || "Local demo · Messages stay here"}</p>
        </div>
      );
    },
  }],
  "composer-attachments": [Attachment, {
    "Completed": function Example() {
      const [removed, remove] = useState(false);
      return (
        removed ? <Button onClick={() => remove(false)}>Restore file</Button> :
        <Attachment item={{ id: 1, file: new File(["Meeting notes"], "Notes.txt"), progress: 100 }} remove={() => remove(true)} />
      );
    },
    "Attach": function Example() {
      const [text, change] = useState("");
      const [sent, setSent] = useState("");
      return (
        <div className="grid gap-3">
          <Composer text={text} change={change} mentions={["Milo", "Alex"]} busy={false}
            stop={() => change("")} defaultCompact={false}
            submit={message => { setSent([message.text, ...message.files].join(" · ")); change(""); }} />
          <p role="status" className="break-words text-body-2-regular text-text-secondary">{sent || "Local demo · Messages stay here"}</p>
        </div>
      );
    },
  }],
  "web-search": [Sources, {
    "Results": () => <Sources query="Design systems" />,
    "Searching": () => <Sources query="Design systems" pending />,
  }],
  "agent-creator": [Creator, {
    "Editor": function Example() {
      const [open, show] = useState(false);
      const [agent, edit] = useState<Identity>({ name: "Milo", role: "Product strategist", shape: "Arch",
        tone: "Iris", face: "Smile", voice: "Soft", language: "English", notices: "Mentions" });
      return (
        <div className="grid justify-items-center gap-3">
          <Face agent={agent} />
          <Button onClick={() => show(true)}>Edit {agent.name}</Button>
          {open && <Creator agent={agent} save={next => { edit(next); show(false); }} close={() => show(false)} />}
        </div>
      );
    },
  }],
  "questionnaire": [Questionnaire, {
    "Brief": function Example() {
      const [result, setResult] = useState("");
      return (
        result ? <p role="status">{result}</p> : <Questionnaire busy={false} onStart={answers => setResult(plan(answers).map(step => step.title).join(" · "))} />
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

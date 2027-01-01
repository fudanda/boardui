"use client";

import { useState } from "react";
import { RiBuildingLine, RiTeamLine } from "@remixicon/react";
import { Cascader } from "@/components/base/advanced-forms/cascader";
import { HoverCard, InlineEdit, PopConfirm } from "@/components/base/advanced-forms/quick-actions";
import { DrawerStepsForm, ModalStepsForm, Steps, StepsForm } from "@/components/base/advanced-forms/steps";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { CheckCard } from "@/components/base/check-card/check-card";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export const formsSamples = {
  "cascader": [Cascader, {
    "Default": function Example() {
      const t = useTranslate();
      const [one, setOne] = useState("web");
      const [many, setMany] = useState(["brand", "mobile"]);
      const options = [
        { id: "product", label: t("Product team"), children: [
          { id: "design", label: t("Design"), children: [
            { id: "brand", label: t("Brand design") }, { id: "ui", label: t("Interface design") },
          ] },
          { id: "engineering", label: t("Engineering"), children: [
            { id: "web", label: t("Web applications") }, { id: "mobile", label: t("Mobile applications") },
            { id: "retired", label: t("Legacy services"), disabled: true },
          ] },
        ] },
        { id: "operations", label: t("Operations"), children: [
          { id: "sales", label: t("Sales") }, { id: "support", label: t("Customer support") },
        ] },
      ];
      return <div className="mx-auto grid w-full max-w-lg grid-cols-1 gap-5">
        <Cascader label={t("Primary team")} options={options} value={one} onChange={setOne} />
        <Cascader label={t("Collaborating teams")} options={options} multiple value={many} onChange={setMany} />
      </div>;
    },
    "Lazy loading": function Example() {
      const t = useTranslate();
      const [value, select] = useState("");
      return <div className="mx-auto w-full max-w-md">
        <Cascader label={t("Regional office")} options={[{ id: "cn", label: t("China"), hasChildren: true },
          { id: "fr", label: t("France"), hasChildren: true }]} value={value} onChange={select}
          loadChildren={async (node, signal) => {
            await new Promise<void>(resolve => setTimeout(resolve, 450));
            signal.throwIfAborted();
            return (node.id === "cn" ? ["Shanghai", "Shenzhen"] : ["Paris", "Lyon"]).map(id => ({ id, label: t(id) }));
          }} />
      </div>;
    },
  }],
  "inline-edit": [InlineEdit, {
    "Default": function Example() {
      const t = useTranslate();
      const [name, change] = useState(t("Product team"));
      return <div className="mx-auto grid w-full max-w-md grid-cols-1 gap-2">
        <span className="text-body-2-regular text-text-secondary">{t("Team name")}</span>
        <div className="min-w-0"><InlineEdit value={name} onSave={value => change(value.trim())} label={t("Team name")}
          validate={value => !value.trim() ? t("Enter a team name.") : undefined} /></div>
        <span className="text-caption-1-medium text-text-tertiary">{t("Press Enter to save or Escape to cancel.")}</span>
      </div>;
    },
  }],
  "pop-confirm": [PopConfirm, {
    "Default": function Example() {
      const t = useTranslate();
      const [archived, set] = useState(false);
      return <div className="flex flex-wrap items-center justify-center gap-3">
        <span role="status" className="text-body-medium text-text-secondary">{t(archived ? "Archived" : "Active")}</span>
        <PopConfirm title={t(archived ? "Restore this project?" : "Archive this project?")}
          description={t("Only this preview will change.")} danger={!archived}
          onConfirm={() => set(!archived)} confirmLabel={t(archived ? "Restore" : "Archive")}>
          <Button variant="secondary">{t(archived ? "Restore" : "Archive")}</Button>
        </PopConfirm>
      </div>;
    },
  }],
  "hover-card": [HoverCard, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid justify-items-center gap-3">
        <HoverCard label="Ann Press" trigger={<span className="flex items-center gap-2">
          <img alt="" className="size-6 rounded-full" src="/avatars/ann-press.webp" />Ann Press</span>}>
          <div className="flex items-center gap-3">
            <img alt="" className="size-12 rounded-full" src="/avatars/ann-press.webp" />
            <div><div className="text-body-medium">Ann Press</div>
              <div className="text-body-2-regular text-text-secondary">{t("Brand design")}</div></div>
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-separator-border pt-3 text-body-2-regular">
            <RiTeamLine aria-hidden className="size-4" />{t("Product team")}
          </div>
        </HoverCard>
        <p className="text-body-2-regular text-text-secondary">{t("Hover, focus or tap to preview this profile.")}</p>
      </div>;
    },
  }],
  "steps": [Steps, {
    "Default": function Example() {
      const t = useTranslate();
      const [current, select] = useState(1);
      const [vertical, set] = useState(false);
      return <div className="grid gap-5">
        <Steps label={t("Project setup")} current={current} onChange={select} vertical={vertical} items={[
          { id: "name", title: t("Basic information"), description: t("Choose a name") },
          { id: "team", title: t("Team members"), description: t("Assign reviewers") },
          { id: "review", title: t("Confirm settings"), description: t("Submit form") },
        ]} />
        <div><Button size="small" variant="secondary" onClick={() => set(!vertical)}>{t(vertical ? "Horizontal" : "Vertical")}</Button></div>
      </div>;
    },
  }],
  "steps-form": [StepsForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [saved, set] = useState("");
      return <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-4">
        <StepsForm label={t("Project setup")} initialValues={{ name: "", visibility: "private" }}
          onSubmit={values => set(values.name)} submitLabel={t("Create project")} steps={[
            { id: "name", title: t("Basic information"),
              validate: values => values.name.trim() ? undefined : t("Enter a project name."),
              render: (values, patch) => <Input label={t("Project name")} value={values.name} onChange={name => patch({ name })} /> },
            { id: "access", title: t("Visibility"), render: (values, patch) =>
              <CheckCard label={t("Who can view this project?")} value={values.visibility} onChange={visibility => patch({ visibility })}
                options={[{ id: "private", label: t("Members only") }, { id: "team", label: t("Everyone in the team") }]} /> },
            { id: "review", title: t("Confirm settings"), render: values =>
              <div className="grid gap-1 rounded-xl bg-background-secondary-default p-4 wrap-anywhere">
                <strong className="text-body-medium text-text-primary">{values.name}</strong>
                <span className="text-body-2-regular text-text-secondary">{t(values.visibility === "private" ? "Members only" : "Everyone in the team")}</span>
              </div> },
          ]} />
        {saved && <output className="text-body-regular wrap-anywhere">{t("Project created")} · {saved}</output>}
      </div>;
    },
  }],
  "modal-steps-form": [ModalStepsForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      const [saved, set] = useState("");
      return <div className="grid justify-items-center gap-3">
        <Button leadingIcon={RiTeamLine} onClick={() => setOpen(true)}>{t("Create team")}</Button>
        <ModalStepsForm label={t("Create team")} isOpen={open} onOpenChange={setOpen} initialValues={{ name: "" }}
          onSubmit={values => set(values.name)} steps={[
            { id: "team", title: t("Team name"),
              validate: values => values.name.trim() ? undefined : t("Enter a team name."),
              render: (values, patch) => <Input label={t("Team name")} value={values.name} onChange={name => patch({ name })} /> },
            { id: "review", title: t("Confirm settings"), render: values =>
              <p className="rounded-xl bg-background-secondary-default p-4 wrap-anywhere">{t("Team name")} · {values.name}</p> },
          ]} />
        {saved && <output className="text-body-regular wrap-anywhere">{t("Team created")} · {saved}</output>}
      </div>;
    },
  }],
  "drawer-steps-form": [DrawerStepsForm, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(false);
      const [saved, set] = useState("");
      return <div className="grid justify-items-center gap-3">
        <Button leadingIcon={RiBuildingLine} onClick={() => setOpen(true)}>{t("Create department")}</Button>
        <DrawerStepsForm label={t("Create department")} isOpen={open} onOpenChange={setOpen} initialValues={{ name: "", manager: "ann" }}
          onSubmit={values => set(values.name)} steps={[
            { id: "team", title: t("Department"),
              validate: values => values.name.trim() ? undefined : t("Enter a department name."),
              render: (values, patch) => <Input label={t("Department name")} value={values.name} onChange={name => patch({ name })} /> },
            { id: "manager", title: t("Manager"), render: (values, patch) =>
              <CheckCard label={t("Manager")} value={values.manager} onChange={manager => patch({ manager })}
                options={[{ id: "ann", label: "Ann Press" }, { id: "john", label: "John Clarkson" }]} /> },
            { id: "review", title: t("Confirm settings"), render: values =>
              <p className="rounded-xl bg-background-secondary-default p-4 wrap-anywhere">
                {values.name} · {values.manager === "ann" ? "Ann Press" : "John Clarkson"}
              </p> },
          ]} />
        {saved && <output className="text-body-regular wrap-anywhere">{t("Department created")} · {saved}</output>}
      </div>;
    },
  }],
} as const;

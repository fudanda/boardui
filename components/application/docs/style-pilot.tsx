"use client";

import { PilotAppearance } from "./pilot-appearance";
import { useState } from "react";
import { RiStackLine, RiSettings3Line, RiNotification3Line } from "@remixicon/react";
import { Button, ButtonLink, buttonStyles } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";
import { RadioCard } from "@/components/base/radio/radio-card";
import { SwitchCard } from "@/components/base/switch/switch-card";
import { ComboBox, ComboBoxItem } from "@/components/base/combobox/combobox";
import { TimeField } from "@/components/base/time-field/time-field";
import { Dropdown, DropdownTrigger, DropdownPopover, DropdownItem } from "@/components/base/dropdown/dropdown";
import { Drawer, DrawerBody, DrawerHeader, DrawerTrigger } from "@/components/base/drawer/drawer";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Switch } from "@/components/base/switch/switch";
import { Tabs, TabList, Tab, TabPanel } from "@/components/base/tabs/tabs";
import { Modal, ModalHeader, ModalBody, ModalFooter, ModalTrigger } from "@/components/base/modal/modal";
import { cx } from "@/utils/cx";
import { DirectionProvider } from "@/components/foundations/direction/direction";

const roles = ["管理员", "设计师", "开发者", "访客", "项目负责人", "内容编辑", "数据分析师", "产品经理",
  "运营负责人", "测试工程师", "只读成员", "外部协作成员（仅限当前项目，有效期为七天）"];
const initial = { name: "FanoQuench UI Design System", role: roles[1], access: "team", invite: true,
  email: true, mentions: false, summary: true };

function ProjectSettings() {
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [notice, setNotice] = useState("");
  const [scope, setScope] = useState("project");
  const change = (patch: Partial<typeof initial>) => {
    setDraft({ ...draft, ...patch });
    setNotice("");
  };
  const invalid = !draft.name.trim();

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-7">
      <h1 className="text-title-2-medium">项目设置</h1>
      <Tabs defaultSelectedKey="general">
        <TabList aria-label="项目设置">
          <Tab id="general" icon={RiSettings3Line}>基本信息</Tab>
          <Tab id="notifications" icon={RiNotification3Line} count={Number(draft.email) + Number(draft.mentions)}>通知设置</Tab>
        </TabList>
        <TabPanel id="general" className="flex flex-col gap-5">
          <Input label="项目名称" isRequired value={draft.name} onChange={name => change({ name })}
            isInvalid={invalid} errorMessage="请填写项目名称" hint="成员将在工作区中看到这个名称。" />
          <Select label="默认角色" selectedKey={draft.role} onSelectionChange={key => change({ role: String(key) })}>
            {roles.map(role => <SelectItem key={role} id={role} isDisabled={role === "访客"}>{role}</SelectItem>)}
          </Select>
          <div className="flex flex-col gap-2">
            <span className="text-body-medium">访问范围</span>
            <RadioGroup aria-label="访问范围" value={draft.access} onChange={access => change({ access })}
              className="flex-row flex-wrap gap-4">
              <Radio value="team">团队成员</Radio>
              <Radio value="private" size="sm">仅自己</Radio>
              <Radio value="public" isDisabled>公开</Radio>
            </RadioGroup>
          </div>
          <Checkbox isSelected={draft.invite} onChange={invite => change({ invite })}>允许成员邀请其他用户</Checkbox>
          <Switch isSelected={draft.summary} onChange={summary => change({ summary })}>每周发送项目摘要</Switch>
        </TabPanel>
        <TabPanel id="notifications" className="flex flex-col gap-5">
          <Checkbox isIndeterminate={draft.email !== draft.mentions} isSelected={draft.email && draft.mentions}
            onChange={selected => change({ email: selected, mentions: selected })}>全部通知</Checkbox>
          <Switch size="sm" isSelected={draft.email} onChange={email => change({ email })}>邮件提醒</Switch>
          <Switch shape="rectangle" size="lg" isSelected={draft.mentions} onChange={mentions => change({ mentions })}>有人提到我</Switch>
          <Input label="工作区" value="FanoQuench UI" isReadOnly />
        </TabPanel>
      </Tabs>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-separator-border pt-4">
        <span role="status" className="me-auto text-body-2-regular text-text-secondary">{notice}</span>
        <Button variant="secondary" onClick={() => { setDraft(saved); setNotice("已恢复"); }}>重置</Button>
        <ModalTrigger>
          <Button disabled={invalid}>保存修改</Button>
          <Modal size="sm">
            {({ close }) => (
              <>
                <ModalHeader title="确认保存" description="本次修改仅保留在当前预览中。" closeLabel="关闭" />
                <ModalBody>
                  <Select label="生效范围" selectedKey={scope} onSelectionChange={key => setScope(String(key))}>
                    <SelectItem id="project">当前项目</SelectItem>
                    <SelectItem id="all">所有子项目</SelectItem>
                  </Select>
                </ModalBody>
                <ModalFooter>
                  <Button variant="secondary" onClick={close}>取消</Button>
                  <Button onClick={() => {
                    setSaved(draft);
                    setNotice(scope === "project" ? "已保存到当前项目" : "已保存到所有子项目");
                    close();
                  }}>确认保存</Button>
                </ModalFooter>
              </>
            )}
          </Modal>
        </ModalTrigger>
      </div>
    </section>
  );
}

function StateSamples() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4">
      <Button variant="secondary" size="small" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "收起状态样例" : "查看状态样例"}
      </Button>
      {expanded && (
        <div data-samples="" className="flex w-full flex-col gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button iconOnly leadingIcon={RiSettings3Line} aria-label="设置" />
            <Button variant="danger">危险操作</Button>
            <Button disabled>不可用</Button>
            <ButtonLink href="#settings" variant="secondary">返回设置</ButtonLink>
            <Dropdown>
              <DropdownTrigger className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.primary)}>
                共享按钮样式
              </DropdownTrigger>
              <DropdownPopover aria-label="样例菜单" variant="compact">
                <DropdownItem>查看详情</DropdownItem>
                <DropdownItem>复制链接</DropdownItem>
              </DropdownPopover>
            </Dropdown>
            <DrawerTrigger>
              <Button variant="secondary">打开抽屉</Button>
              <Drawer>
                <DrawerHeader title="共享部件" closeLabel="关闭" />
                <DrawerBody>
                  <div className="flex flex-col gap-4">
                    <ComboBox label="负责人">
                      <ComboBoxItem id="a" textValue="王明">王明</ComboBoxItem>
                      <ComboBoxItem id="b" textValue="林悦">林悦</ComboBoxItem>
                    </ComboBox>
                    <TimeField label="提醒时间" />
                    <SwitchCard title="接收更新" defaultSelected />
                    <CheckboxCard title="允许订阅" defaultSelected />
                    <RadioGroup aria-label="频率" defaultValue="daily">
                      <RadioCard title="每天" value="daily" />
                      <RadioCard title="每周" value="weekly" />
                    </RadioGroup>
                  </div>
                </DrawerBody>
              </Drawer>
            </DrawerTrigger>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="带前缀" leadingAddon={<span className="text-body-regular">ID</span>} defaultValue="123" />
            <Input label="错误" isInvalid errorMessage="此名称已存在" defaultValue="FanoQuench UI" />
            <Input label="禁用" isDisabled defaultValue="FanoQuench UI" />
          </div>
          <div className="flex flex-wrap gap-4">
            <Checkbox isIndeterminate isDisabled>部分选中</Checkbox>
            <Checkbox isSelected isDisabled>已选中</Checkbox>
            <Switch isSelected isDisabled>已开启</Switch>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["en-US", "ar"] as const).map(locale => (
              <DirectionProvider key={locale} locale={locale} className="flex flex-col gap-3" data-matrix={locale}>
                <h3 className="text-body-medium">{locale === "ar" ? "RTL" : "LTR"}</h3>
                {(["sm", "md", "lg"] as const).map(size => (
                  <div className="flex flex-wrap items-center gap-4" key={size}>
                    {(["pill", "rectangle"] as const).flatMap(shape => [true, false].map(on => (
                      <Switch key={shape + on} aria-label={[size, shape, on ? "on" : "off"].join(" ")}
                        size={size} shape={shape} isSelected={on} isReadOnly />
                    )))}
                  </div>
                ))}
              </DirectionProvider>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function StylePilot({ children, gallery }: { children?: React.ReactNode; gallery?: boolean }) {
  const [rtl, setRtl] = useState(false);
  return (
    <DirectionProvider locale={rtl ? "ar" : "zh-CN"}>
      <main id="settings" className="min-h-screen bg-background-full px-4 py-8 text-text-primary sm:py-12">
        <div className={cx("mx-auto flex flex-col gap-6", children ? "max-w-6xl" : "max-w-4xl")}>
          <header className="flex flex-wrap items-center gap-2 text-headline-medium">
            <RiStackLine className="size-6 text-foreground-icon-primary" aria-hidden />
            FanoQuench UI <span className="text-body-regular text-text-secondary">/ 设计风格试点</span>
            <div className="ms-auto flex flex-wrap items-center gap-2">
              <ButtonLink variant="secondary" size="small" href="/style-pilot/grid">数据表格</ButtonLink>
              {children && <ButtonLink variant="secondary" size="small" href="/style-pilot">项目设置</ButtonLink>}
              {(!children || gallery) && <ButtonLink variant="secondary" size="small" href="/style-pilot/members">成员管理</ButtonLink>}
              {!gallery && <ButtonLink variant="secondary" size="small" href="/style-pilot/base">基础组件</ButtonLink>}
            </div>
          </header>
          <div className={cx("grid grid-cols-1 items-start gap-5", children
            ? "lg:grid-cols-[minmax(0,1fr)_17rem]" : "md:grid-cols-[minmax(0,1fr)_18rem]")}>
            {children ?? <ProjectSettings />}
            <aside id="appearance" className={cx("flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5",
              children ? "lg:col-start-2 lg:row-start-1 lg:sticky lg:top-4" : "row-start-1 md:col-start-2")}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-3-semibold">预览设置</h2>
                {gallery && <ButtonLink className="lg:hidden" href="#settings" size="small" variant="secondary">返回顶部</ButtonLink>}
              </div>
              <PilotAppearance rtl={rtl} setRtl={setRtl} />
              {!children && <Input label="临时备注" defaultValue="FanoQuench UI" hint="仅用于测试切换时的输入状态。" />}
            </aside>
          </div>
          {!children && <StateSamples />}
        </div>
      </main>
    </DirectionProvider>
  );
}

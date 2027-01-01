"use client";

import { useState, type ReactNode } from "react";
import { CalendarDate, Time } from "@internationalized/date";
import { Pressable } from "react-aria-components";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Announcement } from "@/components/base/announcement/announcement";
import { Avatar } from "@/components/base/avatar/avatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button, ButtonLink, buttonStyles } from "@/components/base/buttons/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/buttons/button-group";
import { Carousel, CarouselItem } from "@/components/base/carousel/carousel";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";
import { Chip } from "@/components/base/badges/chip";
import { ColorWell } from "@/components/base/color-picker/color-picker";
import { ComboBox, ComboBoxSection, ComboBoxItem } from "@/components/base/combobox/combobox";
import { CommandPalette, CommandPaletteItem } from "@/components/base/command-palette/command-palette";
import { ContextMenuTrigger, ContextMenu, ContextMenuItem, ContextMenuSubmenu } from "@/components/base/context-menu/context-menu";
import { Counter } from "@/components/base/badges/counter";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { DateTimePicker } from "@/components/base/date-picker/date-time-picker";
import { CheckCard } from "@/components/base/check-card/check-card";
import { TreeSelect } from "@/components/base/tree-select/tree-select";
import { IconPicker } from "@/components/base/icon-picker/icon-picker";
import { RiHomeLine, RiTeamLine } from "@remixicon/react";
import { TagInput } from "@/components/base/tag-input/tag-input";
import { DateRangePicker } from "@/components/base/date-picker/date-range-picker";
import { Divider } from "@/components/base/divider/divider";
import { DrawerTrigger, Drawer, DrawerHeader, DrawerBody, DrawerFooter } from "@/components/base/drawer/drawer";
import { Dropdown, DropdownTrigger, DropdownPopover, DropdownItem } from "@/components/base/dropdown/dropdown";
import { FileUpload } from "@/components/base/file-upload/file-upload";
import { Banner } from "@/components/base/feedback/feedback";
import { Input } from "@/components/base/input/input";
import { InputOtp } from "@/components/base/input-otp/input-otp";
import { Kbd } from "@/components/base/kbd/kbd";
import { Meter } from "@/components/base/meter/meter";
import { ModalTrigger, Modal, ModalHeader, ModalBody, ModalFooter } from "@/components/base/modal/modal";
import { Notification } from "@/components/base/notification/notification";
import { NumberField } from "@/components/base/number-field/number-field";
import { Pagination } from "@/components/base/pagination/pagination";
import { PillTabList, PillTab } from "@/components/base/tabs/pill-tab";
import { PopoverTrigger, Popover, PopoverHeader } from "@/components/base/popover/popover";
import { ProgressBar, ProgressCircle } from "@/components/base/progress/progress";
import { RadioGroup, Radio } from "@/components/base/radio/radio";
import { RadioCard } from "@/components/base/radio/radio-card";
import { SearchField } from "@/components/base/search-field/search-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { SelectionList } from "@/components/base/selection-list/selection-list";
import { Select, SelectItem } from "@/components/base/select/select";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { Slider, RangeSlider } from "@/components/base/slider/slider";
import { SocialButton } from "@/components/base/social-button/social-button";
import { Spinner } from "@/components/base/spinner/spinner";
import { Switch } from "@/components/base/switch/switch";
import { SwitchCard } from "@/components/base/switch/switch-card";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from "@/components/base/table/table";
import { Tabs, TabList, Tab, TabPanel } from "@/components/base/tabs/tabs";
import { TagGroup, Tag } from "@/components/base/tag-group/tag-group";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeField } from "@/components/base/time-field/time-field";
import { Toaster, toast } from "@/components/base/toast/toast";
import { TokenInput } from "@/components/base/token-input/token-input";
import { TooltipTrigger, Tooltip } from "@/components/base/tooltip/tooltip";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import { cx } from "@/utils/cx";

const start = new CalendarDate(2026, 3, 24);
const people = ["林知夏", "陈星河", "周舟", "张子墨", "吴雨桐", "王若宁"];

function Sample({ name, title, children }: { name: string; title: string; children: ReactNode }) {
  return (
    <article data-example={name} className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <h3 className="flex flex-wrap items-baseline justify-between gap-2 text-headline-medium">
        {title}<bdi className="text-caption-1-medium text-text-secondary">{name}</bdi>
      </h3>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-3">{children}</div>
    </article>
  );
}

export function BaseGallery() {
  const [editing, setEditing] = useState(true);
  const [pinned, setPinned] = useState(true);
  const [actions, setActions] = useState(false);
  const [commands, setCommands] = useState(false);
  const [tags, setTags] = useState(["设计", "工程", "产品"]);
  const [keywords, setKeywords] = useState(["测试", "预发布"]);
  const [channels, setChannels] = useState(["email"]);
  const [department, pick] = useState<string | null>("design");
  const [glyph, choose] = useState<string | null>("home");
  const [deadline, setDeadline] = useState<string | null>(null);
  const [failed, setFailed] = useState(true);
  const [page, setPage] = useState(1);
  const [pill, setPill] = useState("全部");
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-title-2-medium">基础组件</h1>
        <nav aria-label="组件分组" className="flex flex-wrap gap-2">
          <ButtonLink className="lg:hidden" href="#appearance" variant="secondary" size="small">预览设置</ButtonLink>
          <ButtonLink href="#group-A" variant="secondary" size="small">按钮与表单</ButtonLink>
          <ButtonLink href="#group-B" variant="secondary" size="small">选择与切换</ButtonLink>
          <ButtonLink href="#group-C" variant="secondary" size="small">菜单与选择器</ButtonLink>
          <ButtonLink href="#group-D" variant="secondary" size="small">浮层与反馈</ButtonLink>
          <ButtonLink href="#group-E" variant="secondary" size="small">复杂输入</ButtonLink>
          <ButtonLink href="#group-F" variant="secondary" size="small">表格与导航</ButtonLink>
          <ButtonLink href="#group-G" variant="secondary" size="small">内容与状态</ButtonLink>
        </nav>
      </div>
      <section id="group-A" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>A</bdi> · 按钮与表单</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="buttons" title="按钮">
            <div className="flex flex-wrap items-center gap-2">
              <Button>保存</Button>
              <Button size="medium" variant="secondary">标准</Button>
              <Button size="small" variant="danger">删除</Button>
              <Button disabled>禁用</Button>
              <ButtonGroup aria-label="页面操作">
                <ButtonGroupItem selected={editing} onClick={() => setEditing(true)}>编辑</ButtonGroupItem>
                <ButtonGroupItem selected={!editing} onClick={() => setEditing(false)}>预览</ButtonGroupItem>
              </ButtonGroup>
            </div>
          </Sample>
          <Sample name="input" title="输入框">
            <Input label="项目名称" defaultValue="研发空间" />
            <Input label="项目编号" size="small" isInvalid errorMessage="该编号已被使用" defaultValue="CN-02" />
          </Sample>
          <Sample name="textarea" title="多行文本">
            <Textarea label="说明" autoResize rows={2} maxRows={4} defaultValue="记录本周的设计变更" />
          </Sample>
          <Sample name="number-field" title="数字步进">
            <NumberField label="成员上限" minValue={1} maxValue={100} defaultValue={8} />
          </Sample>
          <Sample name="search-field" title="搜索">
            <SearchField aria-label="搜索项目" placeholder="搜索项目" defaultValue="文档" clearLabel="清除" />
          </Sample>
          <Sample name="time-field" title="时间">
            <TimeField label="提醒时间" hourCycle={24} defaultValue={new Time(9, 30)} />
          </Sample>
        </div>
      </section>
      <section id="group-B" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>B</bdi> · 选择与切换</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="checkbox" title="复选">
            <Checkbox defaultSelected>共享给团队</Checkbox>
            <CheckboxCard title="更新通知" description="通过邮件接收" defaultSelected />
          </Sample>
          <Sample name="selection-list" title="成员选择">
            <SelectionList label="项目成员" query="">
              {people.map(person => <Checkbox key={person}>{person}</Checkbox>)}
            </SelectionList>
          </Sample>
          <Sample name="radio" title="单选">
            <RadioGroup aria-label="可见范围" defaultValue="team">
              <RadioCard value="team" title="团队可见" />
              <Radio value="me">仅自己</Radio>
            </RadioGroup>
          </Sample>
          <Sample name="check-card" title="卡片选择">
            <CheckCard multiple label="通知渠道" options={[{ id: "email", label: "邮箱" }, { id: "sms", label: "短信" }]}
              value={channels} onChange={setChannels} />
          </Sample>
          <Sample name="switch" title="开关">
            <Switch defaultSelected>自动保存</Switch>
            <SwitchCard title="保存版本" description="保留修改记录" />
          </Sample>
          <Sample name="slider" title="滑块">
            <Slider label="完成比例" defaultValue={65} />
            <RangeSlider label="预算区间" defaultValue={[20, 80]} />
          </Sample>
          <Sample name="segmented-control" title="分段选择">
            <SegmentedControl aria-label="统计周期" defaultSelectedKeys={["week"]}>
              <SegmentedControlItem id="day">日</SegmentedControlItem>
              <SegmentedControlItem id="week">本周</SegmentedControlItem>
              <SegmentedControlItem id="month">本月</SegmentedControlItem>
            </SegmentedControl>
          </Sample>
          <Sample name="tabs" title="标签页">
            <Tabs defaultSelectedKey="open">
              <TabList aria-label="任务"><Tab id="open">进行中</Tab><Tab id="done">已完成</Tab></TabList>
              <TabPanel id="open">整理交付清单</TabPanel>
              <TabPanel id="done">复核排版</TabPanel>
            </Tabs>
            <PillTabList aria-label="负责人">
              {["全部", "我的"].map(name => <PillTab key={name} variant="gray" isSelected={pill === name} onSelect={() => setPill(name)}>{name}</PillTab>)}
            </PillTabList>
          </Sample>
        </div>
      </section>
      <section id="group-C" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>C</bdi> · 菜单与选择器</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="dropdown" title="下拉菜单">
            <Dropdown isOpen={actions} onOpenChange={setActions}>
              <DropdownTrigger className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.secondary)}>更多操作</DropdownTrigger>
              <DropdownPopover aria-label="更多操作">
                <DropdownItem selected={pinned} onSelect={() => { setPinned(true); setActions(false); }}>置顶</DropdownItem>
                <DropdownItem selected={!pinned} onSelect={() => { setPinned(false); setActions(false); }}>取消置顶</DropdownItem>
              </DropdownPopover>
            </Dropdown>
          </Sample>
          <Sample name="select" title="选择器">
            <Select label="工作进度" defaultSelectedKey="active">
              <SelectItem id="active">进行中</SelectItem>
              <SelectItem id="done">已完成</SelectItem>
              <SelectItem id="archive" isDisabled>已归档</SelectItem>
            </Select>
          </Sample>
          <Sample name="context-menu" title="上下文菜单">
            <ContextMenuTrigger>
              <Button variant="secondary">右键或 Shift + F10</Button>
              <ContextMenu aria-label="文件操作" onAction={key => toast(String(key))}>
                <ContextMenuItem id="复制">复制</ContextMenuItem>
                <ContextMenuSubmenu label="移动到"><ContextMenuItem id="归档">归档</ContextMenuItem></ContextMenuSubmenu>
              </ContextMenu>
            </ContextMenuTrigger>
          </Sample>
          <Sample name="tree-select" title="树形单选">
            <TreeSelect label="上级部门" value={department} onChange={pick} nodes={[
              { id: "company", label: "总部" }, { id: "design", label: "设计部", parentId: "company" },
            ]} />
          </Sample>
          <Sample name="icon-picker" title="图标选择">
            <IconPicker label="菜单图标" value={glyph} onChange={choose} options={[
              { id: "home", label: "首页", icon: RiHomeLine, category: "工作区" },
              { id: "team", label: "团队", icon: RiTeamLine, category: "组织" },
            ]} />
          </Sample>
          <Sample name="combobox" title="组合框">
            <ComboBox label="项目成员" placeholder="输入成员名" emptyMessage="未找到成员" selectionMode="multiple" defaultValue={["lin"]}>
              <ComboBoxSection title="设计组">
                <ComboBoxItem id="lin" textValue="林知夏">林知夏</ComboBoxItem>
                <ComboBoxItem id="zhou" textValue="周舟">周舟</ComboBoxItem>
                <ComboBoxItem id="chen" textValue="陈星河" isDisabled>陈星河</ComboBoxItem>
              </ComboBoxSection>
            </ComboBox>
          </Sample>
          <Sample name="command-palette" title="命令面板">
            <Button variant="secondary" onClick={() => setCommands(true)}>查找命令</Button>
            <CommandPalette isOpen={commands} onOpenChange={setCommands} placeholder="搜索命令" emptyState="没有匹配的命令" onAction={key => toast(String(key))}>
              <CommandPaletteItem id="添加成员">添加成员</CommandPaletteItem>
              <CommandPaletteItem id="导出">导出</CommandPaletteItem>
              <CommandPaletteItem id="归档" isDisabled>归档</CommandPaletteItem>
            </CommandPalette>
          </Sample>
        </div>
      </section>
      <section id="group-D" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>D</bdi> · 浮层与反馈</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="modal" title="对话框">
            <ModalTrigger>
              <Button>查看详情</Button>
              <Modal size="sm">
                {({ close }) => (
                  <>
                    <ModalHeader title="项目详情" closeLabel="关闭" />
                    <ModalBody>已完成初审。</ModalBody>
                    <ModalFooter>
                      <Button variant="secondary" onClick={close}>取消</Button>
                      <Button onClick={close}>确认</Button>
                    </ModalFooter>
                  </>
                )}
              </Modal>
            </ModalTrigger>
          </Sample>
          <Sample name="drawer" title="抽屉">
            <div className="flex flex-wrap gap-2">
              {([["end", "打开侧栏"], ["start", "起始侧"], ["top", "顶部"], ["bottom", "底部"]] as const).map(([edge, label]) => (
                <DrawerTrigger key={edge}>
                  <Button variant="secondary" data-open-edge={edge}>{label}</Button>
                  <Drawer placement={edge}>
                    {({ close }) => (
                      <>
                        <DrawerHeader title="成员列表" closeLabel="关闭" />
                        <DrawerBody>{people.map(name => <p key={name} className="py-2 text-body-medium">{name}</p>)}</DrawerBody>
                        <DrawerFooter><Button onClick={close}>完成</Button></DrawerFooter>
                      </>
                    )}
                  </Drawer>
                </DrawerTrigger>
              ))}
            </div>
          </Sample>
          <Sample name="popover" title="气泡卡片">
            <PopoverTrigger>
              <Button variant="secondary">版本说明</Button>
              <Popover aria-label="版本说明" showArrow><PopoverHeader title="第二版" description="调整了导航和表单。" /></Popover>
            </PopoverTrigger>
          </Sample>
          <Sample name="tooltip" title="提示">
            <TooltipTrigger><Pressable><Button variant="secondary">悬停或聚焦</Button></Pressable><Tooltip showArrow>按回车确认</Tooltip></TooltipTrigger>
          </Sample>
          <Sample name="feedback" title="表单反馈">
            <Banner tone={failed ? "error" : "success"} action={
              <Button variant="secondary" size="small" onClick={() => setFailed(!failed)}>{failed ? "重试" : "重置"}</Button>
            }>{failed ? "保存失败，已保留草稿。" : "保存成功"}</Banner>
          </Sample>
          <Sample name="notification" title="通知">
            <Notification title="审核通过" description="设计文稿已归档。" status="success" dismissible={false} />
          </Sample>
          <Sample name="toast" title="轻提示">
            <Button variant="secondary" onClick={() => toast.success("已保存", { description: "连续点击可查看堆叠" })}>显示消息</Button>
            <Toaster />
          </Sample>
        </div>
      </section>
      <section id="group-E" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>E</bdi> · 复杂输入</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="date-picker" title="日期与范围">
            <div className="flex flex-wrap gap-2">
              <DatePicker aria-label="选择日期" defaultValue={start} />
              <DateRangePicker aria-label="选择日期范围" defaultValue={{ start, end: start.add({ days: 8 }) }} />
            </div>
            <DateTimePicker label="截止时间" value={deadline} onChange={setDeadline} timeZone="Asia/Shanghai" />
          </Sample>
          <Sample name="tag-input" title="标签输入">
            <TagInput label="环境" value={keywords} onChange={setKeywords} />
          </Sample>
          <Sample name="color-picker" title="颜色">
            <ColorWell aria-label="选择品牌色" />
          </Sample>
          <Sample name="input-otp" title="验证码">
            <InputOtp aria-label="验证码" length={4} defaultValue="25" />
          </Sample>
          <Sample name="token-input" title="提及成员">
            <div className="w-full">
              <TokenInput aria-label="提及成员" placeholder="输入 @ 搜索" className="rounded-lg border border-border-button-default p-2 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                triggers={[{ type: "member", char: "@", title: "成员", items: people.map(label => ({ id: label, label })) }]} />
            </div>
          </Sample>
          <Sample name="file-upload" title="上传文件">
            <FileUpload allowedExtensions={["png", "pdf"]} maxBytes={1024 * 1024} />
          </Sample>
        </div>
      </section>
      <section id="group-F" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>F</bdi> · 表格与导航</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="table" title="普通表格">
            <Table aria-label="值班安排">
              <TableHeader><TableColumn isRowHeader>负责人</TableColumn><TableColumn>时段</TableColumn></TableHeader>
              <TableBody>{people.slice((page - 1) * 2, page * 2).map((name, i) =>
                <TableRow key={name} id={name} textValue={name}><TableCell>{name}</TableCell><TableCell>{i ? "下午" : "上午"}</TableCell></TableRow>)}</TableBody>
            </Table>
          </Sample>
          <Sample name="pagination" title="值班表分页">
            <Pagination page={page} onChange={setPage} totalPages={3} previousLabel="上一页" nextLabel="下一页" pageLabel={n => `第 ${n} 页`} />
          </Sample>
          <Sample name="tree-view" title="目录树">
            <TreeView aria-label="文件目录" defaultExpandedKeys={["root"]} defaultSelectedKeys={["docs"]}>
              <TreeViewItem id="root" label="工作区">
                <TreeViewItem id="docs" label="文档" />
                <TreeViewItem id="media" label="素材" />
              </TreeViewItem>
            </TreeView>
          </Sample>
        </div>
      </section>
      <section id="group-G" className="scroll-mt-5">
        <h2 className="mb-3 text-title-3-semibold"><bdi>G</bdi> · 内容与状态</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Sample name="accordion" title="折叠面板">
            <Accordion variant="separated">
              <AccordionItem id="review" title="审核流程">提交后由负责人确认。</AccordionItem>
              <AccordionItem id="history" title="版本记录">保留最近十次修改。</AccordionItem>
            </Accordion>
          </Sample>
          <Sample name="announcement" title="公告">
            <Announcement title="工作区更新" description="现在可以查看变更记录。" />
          </Sample>
          <Sample name="avatar" title="头像">
            <div className="flex items-center gap-2"><Avatar size="sm" initials="林" /><Avatar size="md" initials="陈" /></div>
          </Sample>
          <Sample name="badges" title="徽标">
            <div className="flex items-center gap-2"><Chip color="lime">已完成</Chip><Chip>草稿</Chip><Counter>12</Counter></div>
          </Sample>
          <Sample name="breadcrumb" title="面包屑">
            <Breadcrumb><BreadcrumbItem href="#group-F">工作区</BreadcrumbItem><BreadcrumbItem current>文档</BreadcrumbItem></Breadcrumb>
          </Sample>
          <Sample name="carousel" title="轮播">
            <Carousel aria-label="阶段">
              {["规划", "开发", "验收"].map(name => <CarouselItem key={name}><div className="rounded-xl bg-background-secondary-default p-6 text-center text-headline-medium">{name}</div></CarouselItem>)}
            </Carousel>
          </Sample>
          <Sample name="divider" title="分隔线">
            <Divider>今天</Divider>
          </Sample>
          <Sample name="kbd" title="快捷键">
            <div dir="ltr" className="flex gap-1"><Kbd>Alt</Kbd><Kbd>Shift</Kbd><Kbd>S</Kbd></div>
          </Sample>
          <Sample name="meter" title="仪表">
            <Meter label="已用空间" value={72} />
          </Sample>
          <Sample name="progress" title="进度">
            <ProgressBar label="同步进度" value={48} /><ProgressCircle aria-label="完成进度" value={72} />
          </Sample>
          <Sample name="skeleton" title="骨架屏">
            <Skeleton className="h-10 w-full" /><SkeletonText lines={2} />
          </Sample>
          <Sample name="social-button" title="第三方登录">
            <SocialButton brand="google" fullWidth />
          </Sample>
          <Sample name="spinner" title="加载">
            <Spinner aria-label="正在加载" />
          </Sample>
          <Sample name="tag-group" title="标签">
            <TagGroup label="领域" selectionMode="multiple" defaultSelectedKeys={["设计"]} onRemove={keys => setTags(tags.filter(tag => !keys.has(tag)))}>
              {tags.map(tag => <Tag key={tag} id={tag}>{tag}</Tag>)}
            </TagGroup>
          </Sample>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useState } from "react";
import { CalendarDate, Time } from "@internationalized/date";
import { Pressable } from "react-aria-components";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Announcement } from "@/components/base/announcement/announcement";
import { Avatar } from "@/components/base/avatar/avatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/buttons/button-group";
import { SplitButton } from "@/components/base/buttons/action-menu";
import { Carousel, CarouselItem } from "@/components/base/carousel/carousel";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { CheckboxCard } from "@/components/base/checkbox/checkbox-card";
import { Chip } from "@/components/base/badges/chip";
import { ColorWell } from "@/components/base/color-picker/color-picker";
import { ComboBox, ComboBoxSection, ComboBoxItem } from "@/components/base/combobox/combobox";
import { CommandPalette, CommandPaletteItem } from "@/components/base/command-palette/command-palette";
import { ContextMenuTrigger, ContextMenu, ContextMenuItem, ContextMenuSubmenu } from "@/components/base/context-menu/context-menu";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { DateRangePicker } from "@/components/base/date-picker/date-range-picker";
import { Divider } from "@/components/base/divider/divider";
import { DrawerTrigger, Drawer, DrawerHeader, DrawerBody, DrawerFooter } from "@/components/base/drawer/drawer";
import { Dropdown, DropdownTrigger, DropdownPopover, DropdownItem } from "@/components/base/dropdown/dropdown";
import { FileUpload } from "@/components/base/file-upload/file-upload";
import { Input } from "@/components/base/input/input";
import { InputOtp } from "@/components/base/input-otp/input-otp";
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
import { TreeData, TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import { cx } from "@/utils/cx";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { CloseButton } from "@/components/base/buttons/close-button";
import { LinkButton } from "@/components/base/buttons/link-button";
import { DateCalendar, DateRangeCalendar } from "@/components/base/date-picker/date-calendar";

// Each tuple names the documented export and the live examples used to generate the snippets.
export const baseSamples = {
  "button": [Button, {
    "Primary": function Example() {
      const t = useTranslate();
      const [count, save] = useState(0);
      return <>
        <Button onClick={() => save(n => n + 1)}>{t("Save changes")}</Button>
        <output>{count > 0 && t("Changes saved") + " · " + count}</output>
      </>;
    },
    "Secondary": function Example() {
      const t = useTranslate();
      const [cancelled, cancel] = useState(false);
      return <>
        <Button variant="secondary" onClick={() => cancel(!cancelled)}>{t(cancelled ? "Restore" : "Cancel")}</Button>
        <output>{t(cancelled ? "Cancelled" : "Draft")}</output>
      </>;
    },
    "Danger": function Example() {
      const t = useTranslate();
      const [removed, remove] = useState(false);
      return removed ? <Button variant="secondary" onClick={() => remove(false)}>{t("Undo")}</Button> :
        <><span className="text-body-medium text-text-primary">{t("Draft")}</span>
          <Button variant="danger" leadingIcon={RiDeleteBinLine} onClick={() => remove(true)}>{t("Delete")}</Button></>;
    },
    "Small": function Example() {
      const t = useTranslate();
      const [count, create] = useState(0);
      return <>
        <Button size="small" leadingIcon={RiAddLine} onClick={() => create(n => n + 1)}>{t("New project")}</Button>
        <output>{count > 0 && t("Project") + " " + count}</output>
      </>;
    },
    "Disabled": function Example() {
      const t = useTranslate();
      return <Button disabled>{t("Save changes")}</Button>;
    },
  }],
  "button-group": [ButtonGroup, {
    "Toggle": function Example() {
      const t = useTranslate();
      const [editing, setEditing] = useState(true);
      return (
        <ButtonGroup aria-label={t("Page actions")}>
          <ButtonGroupItem selected={editing} onClick={() => setEditing(true)}>{t("Edit")}</ButtonGroupItem>
          <ButtonGroupItem selected={!editing} onClick={() => setEditing(false)}>{t("Preview")}</ButtonGroupItem>
        </ButtonGroup>
      );
    },
    "Actions": function Example() {
      const t = useTranslate();
      const [revision, change] = useState(2);
      return <>
        <ButtonGroup aria-label={t("History")}>
          <ButtonGroupItem disabled={revision === 1} onClick={() => change(1)}>{t("Undo")}</ButtonGroupItem>
          <ButtonGroupItem disabled={revision === 2} onClick={() => change(2)}>{t("Redo")}</ButtonGroupItem>
        </ButtonGroup>
        <output>{t("Version")} {revision}</output>
      </>;
    },
    "Split button": function Example() {
      const t = useTranslate();
      const [label, show] = useState("");
      return <>
        <SplitButton primary={{ id: "save", label: t("Save"), run: () => show("Saved") }}
          actions={[{ id: "draft", label: t("Save draft"), run: () => show("Draft saved") }]} />
        <output>{t(label)}</output>
      </>;
    },
  }, { "Split button": SplitButton }],
  "input": [Input, {
    "Default": function Example() {
      const t = useTranslate();
      return <Input label={t("Project name")} defaultValue={t("Development workspace")} />;
    },
    "Invalid": function Example() {
      const t = useTranslate();
      return <Input label={t("Project ID")} size="small" isInvalid errorMessage={t("This ID is already in use")} defaultValue="CN-02" />;
    },
  }],
  "checkbox": [Checkbox, {
    "Default": function Example() {
      const t = useTranslate();
      return <Checkbox defaultSelected>{t("Share with the team")}</Checkbox>;
    },
    "Card": function Example() {
      const t = useTranslate();
      return <CheckboxCard title={t("Update notifications")} description={t("Receive by email")} defaultSelected />;
    },
  }],
  "switch": [Switch, {
    "Default": function Example() {
      const t = useTranslate();
      return <Switch defaultSelected>{t("Autosave")}</Switch>;
    },
    "Card": function Example() {
      const t = useTranslate();
      return <SwitchCard title={t("Save versions")} description={t("Keep a change history")} />;
    },
  }],
  "slider": [Slider, {
    "Default": function Example() {
      const t = useTranslate();
      return <Slider thumbLabel={t("Completion")} label={t("Completion")} defaultValue={65} />;
    },
    "Range": function Example() {
      const t = useTranslate();
      return <RangeSlider thumbLabels={[t("Minimum budget"), t("Maximum budget")]} label={t("Budget range")} defaultValue={[20, 80]} />;
    },
  }],
  "textarea": [Textarea, {
    "Default": function Example() {
      const t = useTranslate();
      return <Textarea label={t("Description")} autoResize rows={2} maxRows={4} defaultValue={t("Record this week's design changes")} />;
    },
    "Disabled": function Example() {
      const t = useTranslate();
      return <Textarea label={t("Description")} isDisabled defaultValue={t("Record this week's design changes")} />;
    },
  }],
  "number-field": [NumberField, {
    "Default": function Example() {
      const t = useTranslate();
      return <NumberField label={t("Member limit")} minValue={1} maxValue={100} defaultValue={8} />;
    },
    "At limit": function Example() {
      const t = useTranslate();
      return <NumberField label={t("Member limit")} minValue={1} maxValue={100} defaultValue={100} />;
    },
  }],
  "search-field": [SearchField, {
    "Default": function Example() {
      const t = useTranslate();
      return <SearchField aria-label={t("Search projects")} placeholder={t("Search projects")} defaultValue={t("Documents")} clearLabel={t("Clear")} />;
    },
    "Empty": function Example() {
      const t = useTranslate();
      return <SearchField aria-label={t("Search projects")} placeholder={t("Search projects")} clearLabel={t("Clear")} />;
    },
  }],
  "time-field": [TimeField, {
    "Default": function Example() {
      const t = useTranslate();
      return <TimeField label={t("Reminder time")} hourCycle={24} defaultValue={new Time(9, 30)} />;
    },
    "12 hour": function Example() {
      const t = useTranslate();
      return <TimeField label={t("Reminder time")} hourCycle={12} defaultValue={new Time(9, 30)} />;
    },
  }],
  "radio": [RadioGroup, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <RadioGroup aria-label={t("Visibility")} defaultValue="team">
          <RadioCard value="team" title={t("Team only")} />
          <Radio value="me">{t("Only me")}</Radio>
        </RadioGroup>
      );
    },
    "Simple": function Example() {
      const t = useTranslate();
      return (
        <RadioGroup aria-label={t("Visibility")} defaultValue="team">
          <Radio value="team">{t("Team only")}</Radio>
          <Radio value="me">{t("Only me")}</Radio>
        </RadioGroup>
      );
    },
  }],
  "segmented-control": [SegmentedControl, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <SegmentedControl aria-label={t("Reporting period")} defaultSelectedKeys={["week"]}>
          <SegmentedControlItem id="day">{t("Day")}</SegmentedControlItem>
          <SegmentedControlItem id="week">{t("This week")}</SegmentedControlItem>
          <SegmentedControlItem id="month">{t("This month")}</SegmentedControlItem>
        </SegmentedControl>
      );
    },
    "Monthly": function Example() {
      const t = useTranslate();
      return (
        <SegmentedControl aria-label={t("Reporting period")} defaultSelectedKeys={["month"]}>
          <SegmentedControlItem id="day">{t("Day")}</SegmentedControlItem>
          <SegmentedControlItem id="week">{t("This week")}</SegmentedControlItem>
          <SegmentedControlItem id="month">{t("This month")}</SegmentedControlItem>
        </SegmentedControl>
      );
    },
  }],
  "tabs": [Tabs, {
    "Standard": function Example() {
      const t = useTranslate();
      return (
        <Tabs defaultSelectedKey="open">
          <TabList aria-label={t("Tasks")}><Tab id="open">{t("In progress")}</Tab><Tab id="done">{t("Completed")}</Tab></TabList>
          <TabPanel id="open">{t("Prepare the delivery checklist")}</TabPanel>
          <TabPanel id="done">{t("Review the layout")}</TabPanel>
        </Tabs>
      );
    },
    "Pills": function Example() {
      const t = useTranslate();
      const [pill, setPill] = useState("All");
      return (
        <PillTabList aria-label={t("Owner")}>
          {["All", "Mine"].map(name => <PillTab key={name} variant="gray" isSelected={pill === name} onSelect={() => setPill(name)}>{t(name)}</PillTab>)}
        </PillTabList>
      );
    },
  }],
  "dropdown": [Dropdown, {
    "Actions": function Example() {
      const t = useTranslate();
      const [actions, setActions] = useState(false);
      const [pinned, setPinned] = useState(false);
      return (
        <Dropdown isOpen={actions} onOpenChange={setActions}>
          <DropdownTrigger className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.secondary)}>{t("More actions")}</DropdownTrigger>
          <DropdownPopover aria-label={t("More actions")}>
            <DropdownItem selected={pinned} onSelect={() => { setPinned(true); setActions(false); }}>{t("Pin")}</DropdownItem>
            <DropdownItem selected={!pinned} onSelect={() => { setPinned(false); setActions(false); }}>{t("Unpin")}</DropdownItem>
          </DropdownPopover>
        </Dropdown>
      );
    },
  }],
  "select": [Select, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <Select label={t("Work status")} defaultSelectedKey="active">
          <SelectItem id="active">{t("In progress")}</SelectItem>
          <SelectItem id="done">{t("Completed")}</SelectItem>
          <SelectItem id="archive" isDisabled>{t("Archived")}</SelectItem>
        </Select>
      );
    },
    "Disabled": function Example() {
      const t = useTranslate();
      return (
        <Select label={t("Work status")} isDisabled defaultSelectedKey="done">
          <SelectItem id="active">{t("In progress")}</SelectItem>
          <SelectItem id="done">{t("Completed")}</SelectItem>
          <SelectItem id="archive" isDisabled>{t("Archived")}</SelectItem>
        </Select>
      );
    },
  }],
  "context-menu": [ContextMenu, {
    "Submenu": function Example() {
      const t = useTranslate();
      return (
        <>
          <ContextMenuTrigger>
            <Button variant="secondary">{t("Right-click or press Shift + F10")}</Button>
            <ContextMenu aria-label={t("File actions")} onAction={key => toast(t(String(key)))}>
              <ContextMenuItem id="Copy">{t("Copy")}</ContextMenuItem>
              <ContextMenuSubmenu label={t("Move to")}><ContextMenuItem id="Archive">{t("Archive")}</ContextMenuItem></ContextMenuSubmenu>
            </ContextMenu>
          </ContextMenuTrigger>
          <Toaster />
        </>
      );
    },
  }],
  "combobox": [ComboBox, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <ComboBox label={t("Project members")} placeholder={t("Enter a member name")} emptyMessage={t("No members found")} selectionMode="multiple" removeTagLabel={name => t("Remove") + " " + name} defaultValue={["lin"]}>
          <ComboBoxSection title={t("Design team")}>
            <ComboBoxItem id="lin" textValue={t("Lin Zhixia")}>{t("Lin Zhixia")}</ComboBoxItem>
            <ComboBoxItem id="zhou" textValue={t("Zhou Zhou")}>{t("Zhou Zhou")}</ComboBoxItem>
            <ComboBoxItem id="chen" textValue={t("Chen Xinghe")} isDisabled>{t("Chen Xinghe")}</ComboBoxItem>
          </ComboBoxSection>
        </ComboBox>
      );
    },
    "Single": function Example() {
      const t = useTranslate();
      return (
        <ComboBox label={t("Project members")} placeholder={t("Enter a member name")} emptyMessage={t("No members found")}>
          <ComboBoxSection title={t("Design team")}>
            <ComboBoxItem id="lin" textValue={t("Lin Zhixia")}>{t("Lin Zhixia")}</ComboBoxItem>
            <ComboBoxItem id="zhou" textValue={t("Zhou Zhou")}>{t("Zhou Zhou")}</ComboBoxItem>
            <ComboBoxItem id="chen" textValue={t("Chen Xinghe")} isDisabled>{t("Chen Xinghe")}</ComboBoxItem>
          </ComboBoxSection>
        </ComboBox>
      );
    },
  }],
  "command-palette": [CommandPalette, {
    "Commands": function Example() {
      const t = useTranslate();
      const [commands, setCommands] = useState(false);
      return (
        <>
        <Button variant="secondary" onClick={() => setCommands(true)}>{t("Find a command")}</Button>
        <CommandPalette isOpen={commands} onOpenChange={setCommands} placeholder={t("Search commands")} emptyState={t("No matching commands")} onAction={key => toast(t(String(key)))}>
          <CommandPaletteItem id="Add member">{t("Add member")}</CommandPaletteItem>
          <CommandPaletteItem id="Export">{t("Export")}</CommandPaletteItem>
          <CommandPaletteItem id="Archive" isDisabled>{t("Archive")}</CommandPaletteItem>
        </CommandPalette>
        <Toaster />
        </>
      );
    },
  }],
  "modal": [Modal, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <ModalTrigger>
          <Button>{t("View details")}</Button>
          <Modal size="sm">
            {({ close }) => (
              <>
                <ModalHeader title={t("Project details")} closeLabel={t("Close")} />
                <ModalBody>{t("Initial review complete.")}</ModalBody>
                <ModalFooter>
                  <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
                  <Button onClick={close}>{t("Confirm")}</Button>
                </ModalFooter>
              </>
            )}
          </Modal>
        </ModalTrigger>
      );
    },
    "Large": function Example() {
      const t = useTranslate();
      return (
        <ModalTrigger>
          <Button>{t("View details")}</Button>
          <Modal size="lg">
            {({ close }) => (
              <>
                <ModalHeader title={t("Project details")} closeLabel={t("Close")} />
                <ModalBody>{t("Initial review complete.")}</ModalBody>
                <ModalFooter>
                  <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
                  <Button onClick={close}>{t("Confirm")}</Button>
                </ModalFooter>
              </>
            )}
          </Modal>
        </ModalTrigger>
      );
    },
  }],
  "drawer": [Drawer, {
    "end": function Example() {
      const t = useTranslate();
      return (
        <DrawerTrigger>
          <Button>{t("Open drawer")}</Button>
          <Drawer placement="end">
            {({ close }) => <>
              <DrawerHeader title={t("Project settings")} />
              <DrawerBody>{t("Review the access permissions for this project.")}</DrawerBody>
              <DrawerFooter><Button onClick={close}>{t("Done")}</Button></DrawerFooter>
            </>}
          </Drawer>
        </DrawerTrigger>
      );
    },
    "start": function Example() {
      const t = useTranslate();
      return (
        <DrawerTrigger>
          <Button>{t("Open drawer")}</Button>
          <Drawer placement="start">
            {({ close }) => <>
              <DrawerHeader title={t("Project settings")} />
              <DrawerBody>{t("Review the access permissions for this project.")}</DrawerBody>
              <DrawerFooter><Button onClick={close}>{t("Done")}</Button></DrawerFooter>
            </>}
          </Drawer>
        </DrawerTrigger>
      );
    },
    "top": function Example() {
      const t = useTranslate();
      return (
        <DrawerTrigger>
          <Button>{t("Open drawer")}</Button>
          <Drawer placement="top">
            {({ close }) => <>
              <DrawerHeader title={t("Project settings")} />
              <DrawerBody>{t("Review the access permissions for this project.")}</DrawerBody>
              <DrawerFooter><Button onClick={close}>{t("Done")}</Button></DrawerFooter>
            </>}
          </Drawer>
        </DrawerTrigger>
      );
    },
    "bottom": function Example() {
      const t = useTranslate();
      return (
        <DrawerTrigger>
          <Button>{t("Open drawer")}</Button>
          <Drawer placement="bottom">
            {({ close }) => <>
              <DrawerHeader title={t("Project settings")} />
              <DrawerBody>{t("Review the access permissions for this project.")}</DrawerBody>
              <DrawerFooter><Button onClick={close}>{t("Done")}</Button></DrawerFooter>
            </>}
          </Drawer>
        </DrawerTrigger>
      );
    },
  }],
  "popover": [Popover, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <PopoverTrigger>
          <Button variant="secondary">{t("Release notes")}</Button>
          <Popover aria-label={t("Release notes")} showArrow><PopoverHeader title={t("Version two")} description={t("Updated navigation and forms.")} /></Popover>
        </PopoverTrigger>
      );
    },
    "No arrow": function Example() {
      const t = useTranslate();
      return (
        <PopoverTrigger>
          <Button variant="secondary">{t("Release notes")}</Button>
          <Popover aria-label={t("Release notes")}><PopoverHeader title={t("Version two")} description={t("Updated navigation and forms.")} /></Popover>
        </PopoverTrigger>
      );
    },
  }],
  "tooltip": [Tooltip, {
    "Default": function Example() {
      const t = useTranslate();
      return <TooltipTrigger><Pressable><Button variant="secondary">{t("Hover or focus")}</Button></Pressable><Tooltip showArrow>{t("Press Enter to confirm")}</Tooltip></TooltipTrigger>;
    },
    "No arrow": function Example() {
      const t = useTranslate();
      return <TooltipTrigger><Pressable><Button variant="secondary">{t("Hover or focus")}</Button></Pressable><Tooltip>{t("Press Enter to confirm")}</Tooltip></TooltipTrigger>;
    },
  }],
  "notification": [Notification, {
    "Default": function Example() {
      const t = useTranslate();
      return <Notification title={t("Review approved")} description={t("The design has been archived.")} status="success" dismissible={false} />;
    },
    "Dismissible": function Example() {
      const t = useTranslate();
      return <Notification title={t("Review approved")} description={t("The design has been archived.")} status="success" closeLabel={t("Dismiss notification")} dismissible />;
    },
  }],
  "toast": [Toaster, {
    "Success": function Example() {
      const t = useTranslate();
      return <><Button onClick={() => toast.success(t("Changes saved"))}>{t("Show success")}</Button><Toaster /></>;
    },
    "Error": function Example() {
      const t = useTranslate();
      return <><Button onClick={() => toast.error(t("Unable to save"))}>{t("Show error")}</Button><Toaster /></>;
    },
  }],
  "date-calendar": [DateCalendar, {
    "Single": function Example() {
      const t = useTranslate();
      return <DateCalendar aria-label={t("Date")} defaultValue={new CalendarDate(2026, 3, 24)} />;
    },
    "Range": function Example() {
      const t = useTranslate();
      const start = new CalendarDate(2026, 3, 24);
      return (
        <DateRangeCalendar aria-label={t("Dates")} visibleMonths={1} defaultValue={{ start, end: start.add({ days: 8 }) }} />
      );
    },
  }],
  "date-picker": [DatePicker, {
    "Single": function Example() {
      const t = useTranslate();
      return <DatePicker aria-label={t("Date")} defaultValue={new CalendarDate(2026, 3, 24)} />;
    },
    "Range": function Example() {
      const t = useTranslate();
      const start = new CalendarDate(2026, 3, 24);
      return (
        <DateRangePicker aria-label={t("Dates")} defaultValue={{ start, end: start.add({ days: 8 }) }} />
      );
    },
  }],
  "color-picker": [ColorWell, {
    "Default": function Example() {
      const t = useTranslate();
      return <ColorWell aria-label={t("Select brand color")} />;
    },
    "Alpha": function Example() {
      const t = useTranslate();
      return <ColorWell aria-label={t("Select brand color")} showAlpha />;
    },
  }],
  "input-otp": [InputOtp, {
    "Default": function Example() {
      const t = useTranslate();
      return <InputOtp aria-label={t("Verification code")} length={4} defaultValue="25" />;
    },
    "Six digits": function Example() {
      const t = useTranslate();
      return <InputOtp aria-label={t("Verification code")} length={6} defaultValue="25" />;
    },
  }],
  "token-input": [TokenInput, {
    "Mention": function Example() {
      const t = useTranslate();
      return (
        <div className="w-full">
          <TokenInput aria-label={t("Mention a member")} placeholder={t("Type @ to search")} className="rounded-lg border border-border-button-default p-2 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            triggers={[{ type: "member", char: "@", title: t("Members"), items: ["Lin", "Zoe", "Chen"].map(label => ({ id: label, label })) }]} />
        </div>
      );
    },
    "Topic": function Example() {
      const t = useTranslate();
      return (
        <div className="w-full">
          <TokenInput aria-label={t("Mention a member")} placeholder={t("Type # to search")} className="rounded-lg border border-border-button-default p-2 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            triggers={[{ type: "member", char: "#", title: t("Members"), items: ["Lin", "Zoe", "Chen"].map(label => ({ id: label, label })) }]} />
        </div>
      );
    },
  }],
  "file-upload": [FileUpload, {
    "Multiple files": () => <FileUpload multiple allowedExtensions={["txt", "png", "pdf"]} />,
    "Default": () => <FileUpload allowedExtensions={["png", "pdf"]} maxBytes={1024 * 1024} />,
    "Images": () => <FileUpload compact allowedExtensions={["png", "jpg"]} maxBytes={1024 * 1024} />,
  }],
  "table": [Table, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <Table aria-label={t("Duty roster")}>
          <TableHeader><TableColumn isRowHeader>{t("Owner")}</TableColumn><TableColumn>{t("Time slot")}</TableColumn></TableHeader>
          <TableBody>{["Lin Zhixia", "Chen Xinghe"].map((name, i) =>
            <TableRow key={name} id={name} textValue={t(name)}><TableCell>{t(name)}</TableCell><TableCell>{t(i ? "Afternoon" : "Morning")}</TableCell></TableRow>)}</TableBody>
        </Table>
      );
    },
    "Selectable": function Example() {
      const t = useTranslate();
      return (
        <Table selectionMode="multiple" aria-label={t("Duty roster")}>
          <TableHeader><TableColumn isRowHeader>{t("Owner")}</TableColumn><TableColumn>{t("Time slot")}</TableColumn></TableHeader>
          <TableBody>{["Lin Zhixia", "Chen Xinghe"].map((name, i) =>
            <TableRow key={name} id={name} textValue={t(name)}><TableCell>{t(name)}</TableCell><TableCell>{t(i ? "Afternoon" : "Morning")}</TableCell></TableRow>)}</TableBody>
        </Table>
      );
    },
  }],
  "pagination": [Pagination, {
    "Short": function Example() {
      const t = useTranslate();
      const [page, setPage] = useState(1);
      return (
        <Pagination page={page} onChange={setPage} totalPages={3} previousLabel={t("Previous page")} nextLabel={t("Next page")} pageLabel={n => t("Page " + n)} />
      );
    },
    "Long": function Example() {
      const t = useTranslate();
      const [page, setPage] = useState(5);
      return (
        <Pagination page={page} onChange={setPage} totalPages={12} previousLabel={t("Previous page")} nextLabel={t("Next page")} pageLabel={n => t("Page " + n)} />
      );
    },
  }],
  "tree-view": [TreeView, {
    "Search and check": function Example() {
      const t = useTranslate();
      const [query, search] = useState("");
      const [readOnly, lock] = useState(false);
      const [checked, check] = useState(["web"]);
      return <div className="grid min-w-0 grid-cols-1 gap-3">
        <SearchField placeholder={t("Search departments")} value={query} onChange={search} clearLabel={t("Clear search")} />
        <Checkbox isSelected={readOnly} onChange={lock}>{t("Read only")}</Checkbox>
        <TreeView label={t("Departments")} query={query} isReadOnly={readOnly} cascade
          checkedKeys={checked} onCheckedChange={check} defaultExpandedKeys={["hq", "eng"]} nodes={[
            { id: "hq", label: t("Head office") }, { id: "eng", label: t("Engineering"), parentId: "hq" },
            { id: "web", label: t("Frontend team"), parentId: "eng" },
            { id: "qa", label: t("Quality assurance"), parentId: "eng" },
            { id: "ops", label: t("Operations team"), parentId: "hq", disabled: true },
          ]} />
      </div>;
    },
    "Default": function Example() {
      const t = useTranslate();
      return <TreeView aria-label={t("File tree")} defaultExpandedKeys={["root"]} defaultSelectedKeys={["docs"]}>
        <TreeViewItem id="root" label={t("Workspace")}>
          <TreeViewItem id="docs" label={t("Documents")} />
          <TreeViewItem id="media" label={t("Media assets")} />
        </TreeViewItem>
      </TreeView>;
    },
    "Collapsed": function Example() {
      const t = useTranslate();
      return <TreeView aria-label={t("File tree")}>
        <TreeViewItem id="root" label={t("Workspace")}>
          <TreeViewItem id="docs" label={t("Documents")} />
          <TreeViewItem id="media" label={t("Media assets")} />
        </TreeViewItem>
      </TreeView>;
    },
  }, { "Search and check": TreeData }],
  "accordion": [Accordion, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <Accordion variant="separated">
          <AccordionItem id="review" title={t("Review process")}>{t("The owner confirms after submission.")}</AccordionItem>
          <AccordionItem id="history" title={t("Version history")}>{t("The ten most recent changes are kept.")}</AccordionItem>
        </Accordion>
      );
    },
    "Joined": function Example() {
      const t = useTranslate();
      return (
        <Accordion>
          <AccordionItem id="review" title={t("Review process")}>{t("The owner confirms after submission.")}</AccordionItem>
          <AccordionItem id="history" title={t("Version history")}>{t("The ten most recent changes are kept.")}</AccordionItem>
        </Accordion>
      );
    },
  }],
  "announcement": [Announcement, {
    "Default": function Example() {
      const t = useTranslate();
      return <Announcement title={t("Workspace update")} description={t("You can now view the change history.")} />;
    },
    "Dismissible": function Example() {
      const t = useTranslate();
      return <Announcement title={t("Workspace update")} description={t("You can now view the change history.")} closeLabel={t("Dismiss announcement")} dismissible />;
    },
  }],
  "avatar": [Avatar, {
    "Small": () => <Avatar size="sm" initials="IZ" />,
    "Medium": () => <Avatar size="md" initials="IZ" />,
    "Large": () => <Avatar size="lg" initials="IZ" />,
  }],
  "chip": [Chip, {
    "Neutral": function Example() {
      const t = useTranslate();
      return <Chip>{t("Draft")}</Chip>;
    },
    "Success": function Example() {
      const t = useTranslate();
      return <Chip color="lime">{t("Complete")}</Chip>;
    },
  }],
  "breadcrumb": [Breadcrumb, {
    "Short": function Example() {
      const t = useTranslate();
      return <Breadcrumb aria-label={t("Breadcrumb")}><BreadcrumbItem href="/components">{t("Components")}</BreadcrumbItem><BreadcrumbItem current>{t("Breadcrumb")}</BreadcrumbItem></Breadcrumb>;
    },
    "Collapsed": function Example() {
      const t = useTranslate();
      return <Breadcrumb aria-label={t("Breadcrumb")} maxItems={3} renderLink={props => <a {...props} />} path={[
        { key: "home", label: t("Dashboard"), href: "/dashboard" },
        { key: "organization", label: t("Organization"), href: "/enterprise/departments" },
        { key: "users", label: t("User management"), href: "/enterprise/users" },
        { key: "roles", label: t("Role management") },
      ]} />;
    },
  }],
  "carousel": [Carousel, {
    "Default": function Example() {
      const t = useTranslate();
      return (
        <Carousel aria-label={t("Stage")}>
          {["Planning", "Development", "Acceptance"].map(name => <CarouselItem key={name}><div className="rounded-xl bg-background-secondary-default p-6 text-center text-headline-medium">{t(name)}</div></CarouselItem>)}
        </Carousel>
      );
    },
    "Five slides": function Example() {
      const t = useTranslate();
      return (
        <Carousel aria-label={t("Stage")}>
          {["One", "Two", "Three", "Four", "Five"].map(name => <CarouselItem key={name}><div className="rounded-xl bg-background-secondary-default p-6 text-center text-headline-medium">{t(name)}</div></CarouselItem>)}
        </Carousel>
      );
    },
  }],
  "divider": [Divider, {
    "Default": function Example() {
      const t = useTranslate();
      return <Divider>{t("Today")}</Divider>;
    },
    "Plain": () => <Divider />,
  }],
  "meter": [Meter, {
    "Default": function Example() {
      const t = useTranslate();
      return <Meter label={t("Storage used")} value={72} />;
    },
    "Full": function Example() {
      const t = useTranslate();
      return <Meter label={t("Storage used")} value={100} />;
    },
  }],
  "progress": [ProgressBar, {
    "Linear": function Example() {
      const t = useTranslate();
      return <ProgressBar label={t("Uploading")} value={48} />;
    },
    "Circular": function Example() {
      const t = useTranslate();
      return <ProgressCircle aria-label={t("Uploading")} value={72} />;
    },
  }],
  "skeleton": [Skeleton, {
    "Block": () => <Skeleton className="h-16 w-full" />,
    "Text": () => <SkeletonText lines={3} />,
  }],
  "social-button": [SocialButton, {
    "Default": function Example() {
      const t = useTranslate();
      return <><SocialButton brand="google" fullWidth onClick={() => toast(t("Demo sign-in completed"))}>{t("Continue with Google")}</SocialButton><Toaster /></>;
    },
    "GitHub": function Example() {
      const t = useTranslate();
      return <><SocialButton brand="github" fullWidth onClick={() => toast(t("Demo sign-in completed"))}>{t("Continue with GitHub")}</SocialButton><Toaster /></>;
    },
  }],
  "spinner": [Spinner, {
    "Default": function Example() {
      const t = useTranslate();
      return <Spinner aria-label={t("Loading")} />;
    },
    "Large": function Example() {
      const t = useTranslate();
      return <Spinner aria-label={t("Loading")} size="xl" />;
    },
  }],
  "tag-group": [TagGroup, {
    "Removable": function Example() {
      const t = useTranslate();
      const [tags, setTags] = useState(["Design", "Engineering", "Product"]);
      return (
        <TagGroup label={t("Discipline")} selectionMode="multiple" defaultSelectedKeys={["Design"]} onRemove={keys => setTags(tags.filter(tag => !keys.has(tag)))}>
          {tags.map(tag => <Tag key={tag} id={tag}>{t(tag)}</Tag>)}
        </TagGroup>
      );
    },
    "Single": function Example() {
      const t = useTranslate();
      return <TagGroup label={t("Status")} selectionMode="single"><Tag id="active">{t("Active")}</Tag><Tag id="away">{t("Away")}</Tag></TagGroup>;
    },
  }],
  "close-button": [CloseButton, {
    "Default": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(true);
      return (
        open ? <CloseButton aria-label={t("Dismiss")} onClick={() => setOpen(false)} /> : <Button onClick={() => setOpen(true)}>{t("Restore")}</Button>
      );
    },
    "Small": function Example() {
      const t = useTranslate();
      const [open, setOpen] = useState(true);
      return open ? <CloseButton size="xs" aria-label={t("Close")} onClick={() => setOpen(false)} /> :
        <Button size="small" onClick={() => setOpen(true)}>{t("Restore")}</Button>;
    },
  }],
  "link-button": [LinkButton, {
    "Link": function Example() {
      const t = useTranslate();
      return <LinkButton href="/components">{t("Browse components")}</LinkButton>;
    },
    "Action": function Example() {
      const t = useTranslate();
      return <LinkButton onClick={() => window.print()}>{t("Print this page")}</LinkButton>;
    },
  }],
} as const;

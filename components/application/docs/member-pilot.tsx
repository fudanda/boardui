"use client";

import { useRef, useState } from "react";
import { RiArrowDownSLine, RiCheckLine, RiFilter3Line, RiPencilLine } from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { Pagination } from "@/components/base/pagination/pagination";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { cx } from "@/utils/cx";

const roles = ["管理员", "编辑者", "观察者"];
const teams = ["产品设计", "平台研发", "客户体验", "增长运营"];
const pageSize = 6;
const initialMembers = [
  "林知夏", "陈星河", "周舟", "许文清", "方晓雨", "张子墨", "王若宁", "冯子言",
  "金晨", "余青", "李晓彤", "魏然", "陆思远", "赵逸", "许嘉", "苏小禾",
  "沈知遥", "唐沐", "郑秋", "陈悦", "庄乐", "江楠", "谢云", "王安琪",
  "贺晓羽", "吴雨桐", "黄林", "周琪", "林望", "付晓东", "陈知行",
].map((name, index) => ({
  id: index + 1,
  name,
  email: `member${String(index + 1).padStart(2, "0")}@example.com`,
  role: roles[index % roles.length],
  team: teams[index % teams.length],
  enabled: index % 5 !== 3,
}));

type Member = (typeof initialMembers)[number];

function MemberForm({ member, members, save, close }: {
  member: Member;
  members: Member[];
  save: (member: Member) => void;
  close: () => void;
}) {
  const [draft, setDraft] = useState(member);
  const name = draft.name.trim();
  const email = draft.email.trim().toLowerCase();
  const nameError = !name ? "请输入成员姓名" : name.length > 24 ? "姓名不得超过 24 个字符" : "";
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? "请输入有效的邮箱地址"
    : members.some(other => other.id !== member.id && other.email === email)
      ? "该邮箱已由其他成员使用" : "";
  const invalid = !!(nameError || emailError);

  return (
    <form className="flex min-h-0 flex-col gap-2" noValidate onSubmit={event => {
      event.preventDefault();
      if (invalid) return;
      close();
      save({ ...draft, name, email });
    }}>
      <ModalHeader title="编辑成员" description={member.team} closeLabel="关闭" />
      <ModalBody>
        <div className="flex flex-col gap-4">
          <Input label="成员姓名" isRequired value={draft.name} autoFocus
            onChange={name => setDraft({ ...draft, name })} isInvalid={!!nameError} errorMessage={nameError} />
          <Input label="邮箱" type="email" isRequired value={draft.email}
            onChange={email => setDraft({ ...draft, email })} isInvalid={!!emailError} errorMessage={emailError} />
          <Select label="成员角色" selectedKey={draft.role}
            onSelectionChange={key => setDraft({ ...draft, role: String(key) })}>
            {roles.map(role => <SelectItem key={role} id={role}>{role}</SelectItem>)}
          </Select>
          <Switch isSelected={draft.enabled} onChange={enabled => setDraft({ ...draft, enabled })}>启用账号</Switch>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>取消</Button>
        <Button type="submit" disabled={invalid}>保存修改</Button>
      </ModalFooter>
    </form>
  );
}

const allRoles = "全部角色";
const allStates = "全部状态";
const states = [allStates, "已启用", "已停用"];
const defaults = { query: "", role: allRoles, status: allStates };

export function MemberPilot() {
  const [members, setMembers] = useState(initialMembers);
  const [filters, setFilters] = useState(defaults);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const { value } = useAppearance();
  const [compactOverride, setCompact] = useState<boolean>();
  const compact = compactOverride ?? (value.density === "compact");
  const [notice, setNotice] = useState("");
  const results = useRef<HTMLHeadingElement>(null);

  const query = filters.query.trim().toLowerCase();
  const matches = (m: Member) =>
    (m.name.toLowerCase().includes(query) || m.email.includes(query)) &&
    (filters.role === allRoles || m.role === filters.role) &&
    (filters.status === allStates || m.enabled === (filters.status === "已启用"));
  const filtered = members.filter(matches);
  const totalPages = Math.ceil(filtered.length / pageSize);
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function filter(patch: Partial<typeof defaults>) {
    setFilters({ ...filters, ...patch });
    setPage(1);
    setNotice("");
  }

  function save(next: Member) {
    setMembers(members.map(m => m.id === next.id ? next : m));
    if (matches(next)) {
      setNotice(`已更新${next.name}`);
    } else {
      // The trigger leaves the collection. Return focus to a stable result
      // heading rather than the unrelated row now occupying the same position.
      setPage(Math.min(page, Math.max(1, Math.ceil((filtered.length - 1) / pageSize))));
      setNotice(`已更新${next.name}，该成员已移出当前筛选结果`);
      requestAnimationFrame(() => results.current?.focus());
    }
  }

  return (
    <section className="min-w-0 rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex flex-col gap-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 ref={results} tabIndex={-1} className="rounded-md text-title-2-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
            成员管理
          </h1>
          <Switch size="sm" isSelected={compact} onChange={setCompact}>紧凑行距</Switch>
        </div>
        <div role="search" aria-label="筛选成员" className="flex flex-wrap items-center gap-2">
          <SearchField aria-label="搜索成员" placeholder="搜索姓名或邮箱" clearLabel="清除搜索" shape="rounded"
            className="min-w-0 basis-full sm:flex-1" value={filters.query} onChange={query => filter({ query })} />
          <Select aria-label="账号状态" selectedKey={filters.status} onSelectionChange={key => filter({ status: String(key) })}>
            {states.map(status => <SelectItem key={status} id={status}>{status}</SelectItem>)}
          </Select>
          <Dropdown isOpen={open} onOpenChange={setOpen}>
            <DropdownTrigger className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.secondary, "gap-1.5")}>
              <RiFilter3Line className="size-4 text-foreground-icon-secondary" aria-hidden />
              {filters.role}
              <RiArrowDownSLine className="size-4 text-foreground-icon-secondary" aria-hidden />
            </DropdownTrigger>
            <DropdownPopover aria-label="按角色筛选" variant="compact" placement="bottom end" className="w-44">
              {[allRoles, ...roles].map(role => (
                <DropdownItem key={role} selected={filters.role === role} onSelect={() => {
                  filter({ role });
                  setOpen(false);
                }}>
                  {role}
                  {filters.role === role && <RiCheckLine className="ms-auto size-4" aria-hidden />}
                </DropdownItem>
              ))}
            </DropdownPopover>
          </Dropdown>
          <Button variant="ghost" onClick={() => filter(defaults)}>重置</Button>
        </div>
        <div role="status" className="flex flex-wrap justify-between gap-1 text-body-2-regular text-text-secondary">
          <span>共 {filtered.length} 位成员{totalPages > 0 && ` · 第 ${page} / ${totalPages} 页`}</span>
          <span>{notice}</span>
        </div>
      </div>

      <Table aria-label="项目成员" size={compactOverride === undefined ? undefined : compact ? "sm" : "md"}>
        <TableHeader>
          <TableColumn id="member" isRowHeader>成员</TableColumn>
          <TableColumn id="team">团队</TableColumn>
          <TableColumn id="role">角色</TableColumn>
          <TableColumn id="status">状态</TableColumn>
          <TableColumn id="action">操作</TableColumn>
        </TableHeader>
        <TableBody renderEmptyState={() => (
          <div className="flex flex-col items-center gap-3 py-8 text-body-regular text-text-secondary">
            没有符合条件的成员
            <Button variant="secondary" size="small" onClick={() => {
              filter(defaults);
              results.current?.focus();
            }}>清除筛选</Button>
          </div>
        )}>
          {visible.map(member => (
            <TableRow key={member.id} id={member.id} textValue={member.name}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <Avatar aria-hidden size={compact ? "sm" : "md"} initials={Array.from(member.name)[0]} />
                  <div className="flex min-w-0 flex-col">
                    <bdi className="max-w-48 truncate">{member.name}</bdi>
                    <bdi dir="ltr" className="max-w-48 truncate text-caption-1-medium text-text-secondary">{member.email}</bdi>
                  </div>
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap">{member.team}</TableCell>
              <TableCell className="whitespace-nowrap">{member.role}</TableCell>
              <TableCell><Chip color={member.enabled ? "lime" : "gray"} variant="caption">{member.enabled ? "已启用" : "已停用"}</Chip></TableCell>
              <TableCell>
                <ModalTrigger>
                  <Button size="small" variant="secondary" leadingIcon={RiPencilLine} aria-label={`编辑${member.name}`}>编辑</Button>
                  <Modal size="sm">
                    {({ close }) => <MemberForm member={member} members={members} close={close} save={save} />}
                  </Modal>
                </ModalTrigger>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="border-t border-border-table p-4 sm:px-6">
        <Pagination page={page} totalPages={totalPages} onChange={next => { setPage(next); setNotice(""); }}
          aria-label="成员分页" previousLabel="上一页" nextLabel="下一页" pageLabel={n => `第 ${n} 页`} />
        <p className={cx("text-caption-1-medium text-text-secondary", totalPages > 1 && "mt-3")}>
          示例数据仅保存在当前页面，刷新后恢复。
        </p>
      </div>
    </section>
  );
}

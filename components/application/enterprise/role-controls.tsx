"use client";

import { useState } from "react";
import { Transfer, TreeTransfer, type TransferItem, type TransferProps } from "@/components/application/organization/transfer";
import { UserDisplay, type UserIdentity } from "@/components/application/organization/user-display";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import type { TreeNode } from "@/components/base/tree-view/model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type RoleMemberTransferProps = Omit<TransferProps, "items" | "renderItem"> & {
  users: readonly (TransferItem & UserIdentity)[];
  groups?: readonly TreeNode[];
};

/** Both views share the caller's draft. Switching views never commits a change. */
export function RoleMemberTransfer({ users, groups, ...props }: RoleMemberTransferProps) {
  const t = useTranslate();
  const [tree, setTree] = useState(true);
  const people = new Map(users.map(user => [user.id, user]));
  const shared = {
    ...props, items: users,
    renderItem: ({ id }: TransferItem) => {
      const user = people.get(id);
      return user && <UserDisplay user={user} />;
    },
  };
  if (!groups?.length) return <Transfer {...shared} />;
  return <>
    <SegmentedControl aria-label={t("Member view")} selectedKeys={[tree ? "tree" : "list"]}
      onSelectionChange={keys => setTree(keys.has("tree"))}>
      <SegmentedControlItem id="tree">{t("By department")}</SegmentedControlItem>
      <SegmentedControlItem id="list">{t("List")}</SegmentedControlItem>
    </SegmentedControl>
    {tree ? <TreeTransfer {...shared} groups={groups} /> : <Transfer {...shared} />}
  </>;
}

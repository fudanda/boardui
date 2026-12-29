"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useWorkspace } from "./workspace";
import { Field } from "./shared";

export function AccountEmail() {
  const t = useTranslate();
  const { data, update } = useWorkspace();
  return <Field label={t("Email")} kind="email" value={data.account.email}
    validate={value => data.people.some(person => person.role !== "Owner" && person.email === value.toLowerCase())
      ? "This address belongs to another member." : ""}
    change={value => {
      const email = value.toLowerCase();
      update("account", account => ({ ...account, email }));
      update("people", people => people.map(person => person.role === "Owner" ? { ...person, email } : person));
    }} />;
}

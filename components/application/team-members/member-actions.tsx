"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { memberName } from "./sample-team";

import { useState } from "react";
import {
  RiDeleteBinLine, RiFileCopyLine, RiMailSendLine, RiMore2Fill, RiUserAddLine,
  RiUserForbidLine, RiUserFollowLine, RiMailCloseLine,
} from "@remixicon/react";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Input } from "@/components/base/input/input";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";
import { inviteError, roles, seats, type Person, type Role, type TeamAction } from "./team";

type Submit = (action: TeamAction) => Promise<void>;

export function RolePicker({ value, onChange, name, disabled }: {
  value: Role;
  onChange: (value: Role) => void;
  name?: string;
  disabled: boolean;
}) {
  const t = useTranslate();
  return (
    <Select label={name ? undefined : t("Role")} aria-label={name ? t("Role") + " · " + name : undefined}
      size={name ? "sm" : "md"} isDisabled={disabled} selectedKey={value}
      className={name ? "w-28" : "w-full"} triggerClassName="w-full justify-between"
      onSelectionChange={key => {
        const next = roles.find(role => role === key);
        if (next && next !== value) onChange(next);
      }}>
      {roles.map(role => <SelectItem key={role} id={role}>{t(role)}</SelectItem>)}
    </Select>
  );
}

export function InviteMembers({ people, available, capacity = seats, submit, busy }: {
  capacity?: number;
  people: Person[];
  available: number;
  submit: Submit;
  busy: boolean;
}) {
  const t = useTranslate();
  const [addresses, setAddresses] = useState("");
  const [role, setRole] = useState<Role>("Member");
  const [error, setError] = useState("");
  const invalid = addresses ? inviteError(addresses, people) : "";
  return (
    <ModalTrigger onOpenChange={open => {
      if (open) {
        setAddresses("");
        setRole("Member");
        setError("");
      }
    }}>
      <Button leadingIcon={RiUserAddLine} disabled={busy}>{t("Invite members")}</Button>
      <Modal isDismissable={!busy} isKeyboardDismissDisabled={busy}>
        {({ close }) => (
          <form className="flex min-h-0 flex-col gap-2" noValidate onSubmit={async event => {
            event.preventDefault();
            if (busy || !addresses.trim() || invalid) return;
            try {
              await submit({ type: "invite", addresses, role });
              close();
            } catch (e) {
              setError((e as Error).message);
            }
          }}>
            <ModalHeader title={t("Invite members")} description={t("Demo only. No emails will be sent.")}
              showCloseButton={!busy} />
            <ModalBody>
              <div className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]">
                <Input label={t("Email addresses")} inputMode="email" inputDir="ltr" autoFocus isRequired isDisabled={busy}
                  placeholder={t("name@company.com")} hint={t("Separate multiple addresses with commas.")}
                  value={addresses} isInvalid={!!invalid} errorMessage={t(invalid)}
                  onChange={value => { setAddresses(value); setError(""); }} />
                <RolePicker value={role} onChange={setRole} disabled={busy} />
                <p className="text-body-2-regular text-text-secondary">
                  {available} {t("of")} {capacity} {t("seats left. Each person takes a seat when they accept.")}
                </p>
                {error && <p role="alert" className="text-body-regular text-text-error-primary">{t(error)}</p>}
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" disabled={busy} onClick={close}>{t("Cancel")}</Button>
              <Button type="submit" disabled={busy || !addresses.trim() || !!invalid}>
                {busy ? t("Inviting…") : t("Send invite")}
              </Button>
            </ModalFooter>
          </form>
        )}
      </Modal>
    </ModalTrigger>
  );
}

const confirmations = {
  deactivate: { label: "Deactivate", hint: "Access will be suspended and one seat will be released.", icon: RiUserForbidLine },
  reactivate: { label: "Reactivate", hint: "This restores access and uses one seat.", icon: RiUserFollowLine },
  remove: { label: "Remove member", hint: "This removes the member from the team. This action cannot be undone.", icon: RiDeleteBinLine },
  revoke: { label: "Revoke invite", hint: "This invitation will no longer be valid.", icon: RiMailCloseLine },
};

export function MemberActions({ person, submit, busy, notify }: {
  person: Person;
  submit: Submit;
  busy: boolean;
  notify: (message: string) => void;
}) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState<keyof typeof confirmations>();
  const [error, setError] = useState("");
  const { email, status } = person;
  const name = memberName(person, t);
  const actions: (keyof typeof confirmations)[] = status === "Invited"
    ? ["revoke"] : [status === "Members" ? "deactivate" : "reactivate", "remove"];

  return (
    <>
      <Dropdown isOpen={open} onOpenChange={setOpen}>
        <DropdownTrigger aria-label={t("Actions") + " · " + (name || email)} isDisabled={busy}
          className={cx(buttonStyles.base, buttonStyles.size.small, buttonStyles.iconOnlySize.small, buttonStyles.variant.secondary)}>
          <RiMore2Fill className={buttonStyles.icon.small} aria-hidden />
        </DropdownTrigger>
        <DropdownPopover aria-label={t("Member actions")} variant="compact" placement="bottom end" className="w-48">
          {status === "Invited" && (
            <DropdownItem onSelect={() => {
              setOpen(false);
              submit({ type: "resend", email }).catch(e => notify(e.message));
            }}>
              <RiMailSendLine aria-hidden className="size-4" /> {t("Resend invite")}
            </DropdownItem>
          )}
          <DropdownItem onSelect={async () => {
            setOpen(false);
            try {
              await navigator.clipboard.writeText(email);
              notify("Email copied.");
            } catch {
              notify("Clipboard unavailable. Select the email address to copy it.");
            }
          }}>
            <RiFileCopyLine aria-hidden className="size-4" /> {t("Copy email")}
          </DropdownItem>
          {actions.map(type => {
            const { label, icon: Icon } = confirmations[type];
            return (
              <DropdownItem key={type} className={cx((type === "remove" || type === "revoke") && "text-text-error-primary")}
                onSelect={() => { setOpen(false); setError(""); setConfirm(type); }}>
                <Icon aria-hidden className="size-4" /> {t(label)}
              </DropdownItem>
            );
          })}
        </DropdownPopover>
      </Dropdown>
      {confirm && (
        <AlertDialog isOpen onOpenChange={value => { if (!value) setConfirm(undefined); }}
          title={t(confirmations[confirm].label + "?")} variant={confirm === "reactivate" ? "default" : "danger"}
          description={<span className="[overflow-wrap:anywhere]"><bdi>{name || email}</bdi> · {t(confirmations[confirm].hint)}</span>}
          confirmLabel={t(confirmations[confirm].label)} pendingLabel={t("Saving…")} cancelLabel={t("Cancel")}
          onConfirm={async () => {
            try {
              await submit({ type: confirm, email });
            } catch (e) {
              setError((e as Error).message);
              throw e;
            }
          }}>
          {error && <p role="alert" className="text-body-regular text-text-error-primary">{t(error)}</p>}
        </AlertDialog>
      )}
    </>
  );
}

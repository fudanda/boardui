"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import {
  RiSlackFill, RiMicrosoftFill, RiDiscordFill, RiGithubFill, RiGitlabFill, RiTaskLine,
  RiPenNibLine, RiBookOpenLine, RiDriveFill, RiDropboxFill, RiShieldCheckLine, RiLockLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Input } from "@/components/base/input/input";
import { useSection } from "./workspace";
import { Action, Choice, Page, Row, Section } from "./shared";
import { apps, events, validEndpoint } from "./model";
import styles from "./settings.module.css";

const icons = [RiSlackFill, RiMicrosoftFill, RiDiscordFill, RiGithubFill, RiGitlabFill, RiTaskLine,
  RiPenNibLine, RiBookOpenLine, RiDriveFill, RiDropboxFill, RiShieldCheckLine, RiLockLine];

function Apps() {
  const t = useTranslate();
  const [state, patch] = useSection("integrations");
  const { connections } = state;
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState("");
  const matches = apps.filter(([name, group]) => (category === "All" || category === group) &&
    name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Section title={t("Apps")} wide description={Object.keys(connections).length + " of " + apps.length + " apps connected"}>
      <div className="flex flex-wrap items-center gap-2 py-3 pe-3">
        <Input aria-label={t("Search apps")} placeholder={t("Search apps")} size="small" value={query} onChange={setQuery} />
        <Choice label={t("Category")} options={["All", ...new Set(apps.map(app => app[1]))]} value={category} change={setCategory} />
      </div>
      <div className={styles.apps}>
        {!matches.length && <Button variant="secondary" onClick={() => { setQuery(""); setCategory("All"); }}>{t("No apps found · Clear filters")}</Button>}
        {matches.map(app => {
          const [name, group, description] = app;
          const Icon = icons[apps.indexOf(app)];
          const connected = connections[name];
          return (
            <article key={name} aria-label={name} className="flex min-w-0 flex-col gap-3 rounded-(--fanoquench-ui-menu-item-radius) border border-separator-border bg-background-primary-default p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Icon className="size-6 text-foreground-icon-primary" aria-hidden />
                <h3 className="text-body-medium text-text-primary">{name}</h3>
                {connected && <Chip color="lime" variant="caption">{t("Connected")}</Chip>}
              </div>
              <p className="flex-1 text-body-2-regular text-text-secondary">{t(group)} · {t(description)}</p>
              {connected && <p className="truncate text-caption-1-medium text-text-secondary">{connected}</p>}
              <div className="flex flex-wrap gap-2">
                <Action label={connected ? t("Configure") : t("Connect")} title={(connected ? "Configure " : "Connect ") + name}
                  description={t("Enter a demo workspace label. No service will be contacted.")}
                  onOpen={() => setTarget(connected || "")} valid={!!target.trim() && target.length <= 60}
                  onConfirm={() => patch({ connections: { ...connections, [name]: target.trim() } })}>
                  <Input label={t("Workspace label")} value={target} onChange={setTarget} />
                </Action>
                {connected && <Action danger label={t("Disconnect")} title={"Disconnect " + name + "?"}
                  description={t("This removes the demo connection. Notification choices are retained.")}
                  onConfirm={() => {
                    const next = { ...connections };
                    delete next[name];
                    patch({ connections: next });
                  }} />}
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

function Keys() {
  const t = useTranslate();
  const [{ keys }, patch] = useSection("integrations");
  const [name, setName] = useState("");
  const [sort, order] = useState("Creation order");
  const [scope, setScope] = useState("Read");
  const [shown, setShown] = useState("");
  const duplicate = keys.some(key => key.name.toLowerCase() === name.trim().toLowerCase());
  return (
    <Section title={t("API keys")} description={t("These are fictional identifiers. They cannot authenticate requests.")}>
      <Row label={t("Workspace keys")}>
        <Choice label={t("Sort keys")} value={sort} options={["Creation order","Newest first","Name","Scope"]} change={order} />
        <Action label={t("Create key")} title={t("Create demo key")} description={t("Choose a name and a scope.")}
          onOpen={() => { setName(""); setScope("Read"); }} valid={!!name.trim() && name.length <= 60 && !duplicate}
          onConfirm={() => {
            const suffix = crypto.randomUUID().slice(0, 8);
            patch({ keys: [...keys, { name: name.trim(), scope, suffix }] });
            setShown(suffix);
          }}>
          <Input label={t("Key name")} value={name} onChange={setName} isInvalid={duplicate} errorMessage="Choose a unique name." />
          <Choice showLabel label={t("Scope")} value={scope} change={setScope} options={["Read", "Write", "Billing", "Members", "Webhooks"]} />
        </Action>
      </Row>
      {(sort === "Creation order" ? keys : sort === "Newest first" ? [...keys].reverse() : [...keys].sort((a,b) => sort === "Scope" ? a.scope.localeCompare(b.scope) : a.name.localeCompare(b.name))).map(key => (
        <Row key={key.suffix} label={key.name} description={t(key.scope)}>
          <code dir="ltr" className="text-caption-1-medium">{shown === key.suffix ? "demo_only_" + key.suffix : "••••" + key.suffix.slice(-4)}</code>
          <Button size="small" variant="secondary" onClick={() => setShown(shown === key.suffix ? "" : key.suffix)}>{shown === key.suffix ? t("Hide") : t("Show")}</Button>
          <Action label={t("Revoke")} danger title={"Revoke " + key.name + "?"} description={t("Remove this key from the demo.")}
            onConfirm={() => patch({ keys: keys.filter(item => item !== key) })} />
        </Row>
      ))}
    </Section>
  );
}

function Hooks() {
  const t = useTranslate();
  const [{ hooks }, patch] = useSection("integrations");
  const [url, setUrl] = useState("");
  const [event, setEvent] = useState("");
  function editor(hook?: typeof hooks[number]) {
    const valid = validEndpoint(url.trim()) && !hooks.some(item => item !== hook && item.url === url.trim());
    return (
      <Action label={hook ? t("Edit") : t("Add endpoint")} title={hook ? t("Edit endpoint") : t("Add endpoint")}
        description={t("Use an example HTTPS address without credentials.")} valid={valid}
        onOpen={() => { setUrl(hook?.url ?? ""); setEvent(hook?.event ?? "All events"); }}
        onConfirm={() => {
          const item = { url: url.trim(), event, status: "Untested" };
          patch({ hooks: hook ? hooks.map(h => h === hook ? item : h) : [...hooks, item] });
        }}>
        <Input label={t("Endpoint URL")} type="url" value={url} onChange={setUrl} isInvalid={!!url && !valid} errorMessage="Enter a unique HTTPS URL." />
        <Choice showLabel label={t("Event")} options={["All events", ...events.map(([, name]) => name)]} value={event} change={setEvent} />
      </Action>
    );
  }
  return (
    <Section title={t("Webhooks")} description={t("Test deliveries run locally. No network requests are made.")}>
      <Row label={t("Endpoints")}>{editor()}</Row>
      {hooks.map(hook => (
        <Row key={hook.url} label={hook.url} description={hook.event + " · " + hook.status}>
          {editor(hook)}
          <Button size="small" variant="secondary" onClick={() => patch({ hooks: hooks.map(h =>
            h === hook ? { ...h, status: h.status === "Paused" ? "Untested" : "Paused" } : h) })}>{hook.status === "Paused" ? t("Resume") : t("Pause")}</Button>
          <Button size="small" disabled={hook.status === "Paused"} variant="secondary" onClick={() => patch({ hooks: hooks.map(h =>
            h === hook ? { ...h, status: "Demo test passed" } : h) })}>{t("Test")}</Button>
          <Action label={t("Remove")} danger title={t("Remove endpoint?")} description={hook.url}
            onConfirm={() => patch({ hooks: hooks.filter(h => h !== hook) })} />
        </Row>
      ))}
    </Section>
  );
}

export function Integrations() {
  return <Page active="integrations"><Apps /><Keys /><Hooks /></Page>;
}

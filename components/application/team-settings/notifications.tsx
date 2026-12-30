"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { parseTime } from "@internationalized/date";
import { Switch } from "@/components/base/switch/switch";
import { TimeField } from "@/components/base/time-field/time-field";
import { Button } from "@/components/base/buttons/button";
import { useSection, useWorkspace } from "./workspace";
import { canToggle, channels, defaultMatrix, events, quietAt } from "./model";
import { Action, Choice, Page, Row, Section } from "./shared";
import { AccountEmail } from "./account-email";
import styles from "./settings.module.css";

export function Notifications() {
  const t = useTranslate();
  const [n, patch] = useSection("notifications");
  const { data: { integrations, account } } = useWorkspace();
  const slack = !!integrations.connections.Slack;
  const [result, setResult] = useState("");
  const active = events.filter(([, name]) => channels.some(ch => n.matrix[name][ch] &&
    (ch === "Email" || (ch === "Slack" ? slack : n.push)))).length;
  const invalid = n.quiet && n.start === n.end;
  function toggleGroup(group: string, enabled: boolean) {
    const matrix = { ...n.matrix };
    for (const [category,name] of events) {
      if (group !== category) continue;
      const row = { ...matrix[name] };
      for (const channel of channels) if (canToggle(name,channel,slack,n.push)) row[channel] = enabled;
      matrix[name] = row;
    }
    patch({ matrix });
    setResult(group + (enabled ? " notifications enabled" : " notifications muted") + " · Required and unavailable destinations kept.");
  }
  function test() {
    const time = new Intl.DateTimeFormat("en-GB", { timeZone: account.zone, hour: "2-digit", minute: "2-digit" }).format(new Date());
    const hold = n.quiet && quietAt(time, n.start, n.end);
    const destinations = channels.filter(ch => n.matrix.Mentions[ch] && canToggle("Mentions", ch, slack, n.push));
    setResult("Demo mention at " + time + " · " + (destinations.map(ch => ch + (hold && ch !== "Email" ? " queued" : " ready")).join(", ") || "All channels off") + ". Nothing sent.");
  }
  return (
    <Page active="notifications" actions={<Button disabled={invalid} onClick={test}>{t("Send test")}</Button>}>
      {result && <p role="status" className="mt-3 text-body-medium text-text-primary">{result}</p>}
      <Section wide title={t("Channels")} description={t("Choose where you receive each update. Disabled channels keep your choices.")}>
        <Row label={t("Turned on")} description={active + " of " + events.length + " notifications"}>
          <Action label={t("Reset to defaults")} title={t("Reset channels?")} description={t("Restore the default event switches. Delivery settings stay the same.")}
            onConfirm={() => patch({ matrix: defaultMatrix() })} />
        </Row>
        <div className={styles.matrix}>
          <div className={styles.line} aria-hidden>
            <span>{t("Notification")}</span>
            {channels.map(channel => <span key={channel}>{t(channel)}</span>)}
          </div>
          {["Workspace", "Billing", "Projects", "Security"].map(group => (
            <div role="group" aria-label={t(group)} key={group}>
              <div className="flex flex-wrap items-center gap-2 pt-4">
                <h3 className="me-auto text-caption-1-medium text-text-secondary">{t(group)}</h3>
                <Button size="xs" variant="ghost" aria-label={"Enable " + group} onClick={() => toggleGroup(group,true)}>{t("Enable all")}</Button>
                <Button size="xs" variant="ghost" aria-label={"Mute " + group} onClick={() => toggleGroup(group,false)}>{t("Mute")}</Button>
              </div>
              {events.filter(([category]) => group === category).map(([, name, description]) => (
                <div key={name} className={styles.line}>
                  <div>
                    <p className="text-body-medium text-text-primary">{t(name)}</p>
                    <p className="text-body-2-regular text-text-secondary">{t(description)}</p>
                  </div>
                  {channels.map(ch => (
                    <div key={ch} className="flex flex-col items-center gap-1">
                      <span aria-hidden>{t(ch)}</span>
                      <Switch aria-label={t(name) + " · " + t(ch)} isSelected={n.matrix[name][ch]}
                        isDisabled={!canToggle(name, ch, slack, n.push)}
                        onChange={checked => patch({ matrix: { ...n.matrix, [name]: { ...n.matrix[name], [ch]: checked } } })} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>
      <Section title={t("Destinations")} description={t("Update the account inbox or connect Slack under Integrations.")}>
        <AccountEmail />
        <Row label={t("Slack")} description={slack ? integrations.connections.Slack : t("Disconnected. Connect Slack in Integrations.")}>
          <Choice label={t("Slack destination")} disabled={!slack} options={["#board-alerts", "#general", "Direct message"]}
            value={n.channel} change={channel => patch({ channel })} />
        </Row>
        <Row label={t("Desktop notifications")} description={t("Enable push on this demo device.")}>
          <Switch aria-label={t("Desktop notifications")} isSelected={n.push} onChange={push => patch({ push })} />
        </Row>
        <Row label={t("Notification sound")}>
          <Choice label={t("Notification sound")} disabled={!n.push} options={["Chime", "Pop", "Glass", "Ping", "None"]}
            value={n.sound} change={sound => patch({ sound })} />
        </Row>
      </Section>
      <Section title={t("Delivery settings")} description={"Times use your account time zone · " + account.zone}>
        <Row label={t("Digest")}><Choice label={t("Digest")} options={["Off", "Daily", "Weekly"]} value={n.digest} change={digest => patch({ digest })} /></Row>
        {n.digest === "Weekly" && <Row label={t("Digest day")}>
          <Choice label={t("Digest day")} value={n.day} options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]} change={day => patch({ day })} />
        </Row>}
        <Row label={t("Quiet hours")} description={t("Hold push and Slack alerts. Email stays active.")}>
          <Switch aria-label={t("Quiet hours")} isSelected={n.quiet} onChange={quiet => patch({ quiet })} />
        </Row>
        {n.quiet && <Row label={t("Schedule")} description={n.start > n.end ? t("Ends the following day.") : t("Every day")}>
          {(["start", "end"] as const).map(key =>
            <TimeField key={key} aria-label={t("Quiet hours " + key)} hourCycle={24} value={parseTime(n[key])}
              onChange={time => { if (time) patch({ [key]: time.toString().slice(0, 5) }); }} />)}
          {invalid && <span role="alert" className="text-body-2-regular text-text-error-primary">{t("Choose different times.")}</span>}
        </Row>}
      </Section>
    </Page>
  );
}

"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { useSection, useWorkspace } from "./workspace";
import { Action, Choice, Field, Page, Row, Section } from "./shared";
import { DeleteRequest, Picture, languages, zones } from "./profile";
import { Button } from "@/components/base/buttons/button";

const industries = ["Software", "Agency", "Retail", "Finance", "Healthcare", "Education", "Media", "Other"];
const countries = ["Australia", "Belgium", "Brazil", "Canada", "China", "France", "Germany", "Ireland", "Italy", "Japan", "Netherlands", "Spain", "Sweden", "Türkiye", "United Kingdom", "United States"];

export function Company() {
  const t = useTranslate();
  const [c, patch] = useSection("company");
  const { data: { people } } = useWorkspace();
  const [target, setTarget] = useState("");
  const companyName = c.name === "FanoQuench team" ? t("FanoQuench workspace") : c.name;
  const street = c.street === "241 Keizersgracht" ? t(c.street) : c.street;
  const city = c.city === "Amsterdam" ? t(c.city) : c.city;
  const candidates = people.filter(person => person.status === "Members" && person.role === "Admin").map(person => person.email);
  return (
    <Page active="company" actions={
      <Action label={t("Preview details")} title={t("Invoice details")} description={t("Preview the current company information used in billing.")} confirm={t("Done")} onConfirm={() => {}}>
        <p className="text-headline-medium wrap-anywhere">{companyName}</p>
        <bdi dir="ltr" className="wrap-anywhere">{t("example.com/")}{c.slug}</bdi>
        <p className="wrap-anywhere">{[street, c.postal, city, t(c.country)].filter(Boolean).join(" · ")}</p>
        <p className="text-body-medium">{t("Tax ID ·")} <bdi dir="ltr">{c.tax || "—"}</bdi></p>
      </Action>}>
      <Section title={t("Profile")} description={t("Your workspace identity. Edit a field and press Enter or click away to save. Esc discards a draft.")}>
        <Picture logo name={c.name} src={c.logo} change={logo => patch({ logo })} />
        <Field label={t("Company name")} value={companyName} change={name => patch({ name })} />
        <Field label={t("Workspace address")} kind="slug" description={"example.com/" + c.slug} value={c.slug} change={slug => patch({ slug })} />
        <Row label={t("Industry")}><Choice label={t("Industry")} options={industries} value={c.industry} change={industry => patch({ industry })} /></Row>
        <Row label={t("Company size")}><Choice label={t("Company size")} options={["1–10", "11–50", "51–200", "201–1,000", "1,001+"]} value={c.size} change={size => patch({ size })} /></Row>
      </Section>
      <Section title={t("Business address")} description={t("These details also appear in Billing.")}>
        <Row label={t("Country or region")}><Choice label={t("Country or region")} options={countries} value={c.country} change={country => patch({ country })} /></Row>
        <Field label={t("Street address")} value={street} change={street => patch({ street })} />
        <Field label={t("City")} value={city} change={city => patch({ city })} />
        <Field label={t("Postal code")} value={c.postal} change={postal => patch({ postal })} />
      </Section>
      <Section title={t("Tax")} description={t("Optional invoice reference. This demo checks formatting only.")}>
        <Field label={t("VAT or tax ID")} kind="tax" value={c.tax} change={tax => patch({ tax })} />
      </Section>
      <Section title={t("Preferences")} description={t("Defaults for new teammates. Personal preferences are under Account.")}>
        <Row label={t("Default language")}><Choice label={t("Default language")} options={languages} value={c.language} change={language => patch({ language })} /></Row>
        <Row label={t("Time zone")}><Choice label={t("Time zone")} options={zones} value={c.zone} change={zone => patch({ zone })} /></Row>
        <Row label={t("Week starts on")}><Choice label={t("Week starts on")} options={["Monday", "Sunday", "Saturday"]} value={c.week} change={week => patch({ week })} /></Row>
      </Section>
      <Section title={t("Danger zone")} description={t("Owner actions for this demo workspace.")}>
        <Row label={t("Transfer ownership")} description={c.transfer ? "Pending acceptance by " + c.transfer : t("Choose an active admin to take over.")}>
          {c.transfer ? <Button size="small" variant="secondary" onClick={() => patch({ transfer: "" })}>{t("Withdraw")}</Button> :
            <Action label={t("Transfer")} title={t("Transfer ownership?")} description={t("The owner remains unchanged until the new owner accepts.")}
              disabled={!candidates.length || c.deletion} valid={candidates.includes(target)} onOpen={() => setTarget("")}
              onConfirm={() => patch({ transfer: target })} confirm={t("Request transfer")}>
              <Choice showLabel label={t("New owner")} options={candidates} value={target} change={setTarget} />
            </Action>}
        </Row>
        {!c.transfer && <DeleteRequest name={c.name} target="workspace" requested={c.deletion} change={deletion => patch({ deletion })} />}
      </Section>
    </Page>
  );
}

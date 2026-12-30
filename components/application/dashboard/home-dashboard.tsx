"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useCallback, useMemo, useRef, useState } from "react";
import { RiFilter3Fill, RiGroupLine, RiHomeLine } from "@remixicon/react";
import { ContributionsCard } from "@/components/application/insights/contributions";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { CustomerFilterFields, DataTableExample } from "@/components/application/data-table/data-table";
import {
  createCustomers, defaultFilters, filterCustomers, type Customer, type CustomerFilters,
} from "@/components/application/data-table/customer-data";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { dashboardCustomers, dashboardReport, ranges, type Period } from "./dashboard-data";
import { EarningsChartCard, PeriodPicker, type PeriodControl } from "./earnings-chart-card";
import { ActivityCard, CustomerMetrics, RecentHires } from "./home-cards";
import styles from "./home.module.css";

const customers = dashboardCustomers(createCustomers(1100));

function DashboardFilters({ filters, setFilters, period, onPeriod }: PeriodControl & {
  filters: CustomerFilters;
  setFilters: (filters: CustomerFilters) => void;
}) {
  const t = useTranslate();
  const [draft, setDraft] = useState(filters);
  const [range, setRange] = useState(period);
  const active = Object.entries(filters).filter(([key, value]) => value !== defaultFilters[key as keyof CustomerFilters]).length;
  return (
    <ModalTrigger onOpenChange={open => {
      if (open) {
        setDraft(filters);
        setRange(period);
      }
    }}>
      <Button variant="secondary" leadingIcon={RiFilter3Fill}>{t("Filters")}{active > 0 && " (" + active + ")"}</Button>
      <Modal size="sm">
        {({ close }) => (
          <form className="flex min-h-0 flex-col gap-2" onSubmit={event => {
            event.preventDefault();
            setFilters(draft);
            onPeriod(range);
            close();
          }}>
            <ModalHeader title={t("Dashboard filters")} description={t("Apply to sales, customer activity and the customer table.")} />
            <ModalBody>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <PeriodPicker label={t("Reporting period")} period={range} onPeriod={setRange} />
                  <span className="text-caption-1-medium text-text-secondary">{t(ranges[range].label)}</span>
                </div>
                <CustomerFilterFields stacked filters={draft} onChange={setDraft} />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" onClick={() => { setRange("Monthly"); setDraft(defaultFilters); }}>{t("Reset")}</Button>
              <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
              <Button type="submit">{t("Apply filters")}</Button>
            </ModalFooter>
          </form>
        )}
      </Modal>
    </ModalTrigger>
  );
}

function CustomerDetails({ customer, close }: { customer: Customer; close: () => void }) {
  const t = useTranslate();
  const details = [
    ["Product", customer.product], ["Region", customer.region], ["Purchase", customer.purchase],
    ["Delivery", customer.status.label], ["Last updated", customer.updated],
    ["Price", "$" + customer.price.toLocaleString("en-US")],
  ];
  return (
    <Modal size="sm" isOpen onOpenChange={open => { if (!open) close(); }}>
      <ModalHeader title={t(customer.name)} description={t("Customer #" + customer.id)} />
      <ModalBody>
        <dl className="flex flex-col gap-3">
          {details.map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2">
              <dt className="text-body-regular text-text-secondary">{t(label)}</dt>
              <dd className="text-body-medium text-text-primary">{t(value)}</dd>
            </div>
          ))}
        </dl>
      </ModalBody>
      <ModalFooter><Button onClick={close}>{t("Done")}</Button></ModalFooter>
    </Modal>
  );
}

export function HomeDashboard() {
  const t = useTranslate();
  const [rows, setRows] = useState(customers);
  const [period, setPeriod] = useState<Period>("Monthly");
  const [filters, setFilters] = useState(defaultFilters);
  const [detail, setDetail] = useState<Customer>();
  const [purchase, selectPurchase] = useState<Customer["purchase"]>();
  const results = useRef<HTMLDivElement>(null);
  const report = useMemo(() => dashboardReport(filterCustomers(rows, filters, t), period), [rows, filters, period, t]);
  const update = useCallback((id: string, purchase: Customer["purchase"]) => {
    setRows(previous => previous.map(row => row.id === id ? { ...row, purchase } : row));
  }, []);
  const periods = { period, onPeriod: setPeriod };

  return (
    <AppShell title={t("Home")} heading={t("Welcome Mertcan")} icon={RiHomeLine} showOffer={false} className={styles.shell}
      filterAction={
        <>
          <Button leadingIcon={RiGroupLine} iconOnly variant="secondary" aria-label={t("Jump to customers")}
            onClick={() => {
              results.current?.focus({ preventScroll: true });
              results.current?.scrollIntoView({ block: "start" });
            }} />
          <DashboardFilters {...periods} filters={filters} setFilters={setFilters} />
        </>
      }>
      <div className={styles.overview}>
        <RecentHires />
        <EarningsChartCard {...periods} data={report.earnings} />
      </div>
      <div className={styles.trends}>
        <EarningsChartCard {...periods} data={report.revenue} metric="revenue" />
        <ActivityCard {...periods} activity={report.activity} />
      </div>
      <ContributionsCard />
      <CustomerMetrics totals={report.totals} period={period} onSelect={key => {
        selectPurchase(key === "customers" ? undefined : key);
        results.current?.focus({ preventScroll: true });
        results.current?.scrollIntoView({ block: "start" });
      }} />
      <div ref={results} role="region" aria-label={t("Customer results")} tabIndex={-1}
        className="min-w-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring">
        {purchase && <Button size="small" variant="secondary" className="mb-2" onClick={() => selectPurchase(undefined)}>
          {t(purchase === "completed" ? "Completed" : purchase === "processing" ? "Processing" : "Waiting")} · {t("Clear filter")}
        </Button>}
        <DataTableExample key={period + purchase} model={{ rows: purchase ? report.rows.filter(row => row.purchase === purchase) : report.rows,
          filters, onFiltersChange: setFilters, onPurchase: update, onView: setDetail }} />
      </div>
      <p className="text-caption-1-medium text-text-secondary">
        {t("Demo data ·")} {t(ranges[period].label)} {t("· Purchases and filters reset on refresh.")}
      </p>
      {detail && <CustomerDetails customer={detail} close={() => setDetail(undefined)} />}
    </AppShell>
  );
}

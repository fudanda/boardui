import assert from "node:assert/strict";
import test from "node:test";
import { createCustomers, defaultFilters, filterCustomers } from "../../components/application/data-table/customer-data.ts";
import { change, dashboardCustomers, dashboardReport, periods } from "../../components/application/dashboard/dashboard-data.ts";

const customers = dashboardCustomers(createCustomers(1100));
const sum = (points, key = "current") => points.reduce((n, point) => n + point[key], 0);

test("every period reconciles the table, purchase counts, activity and completed sales", () => {
  for (const period of periods) {
    const { rows, totals, earnings, revenue, activity } = dashboardReport(customers, period);
    const { completed, waiting, processing } = totals.current;
    assert.equal(rows.length, { Weekly: 28, Monthly: 270, Yearly: 718 }[period]);
    assert.equal(rows.length, completed + waiting + processing);
    assert.equal(rows.length, activity.flatMap(d => d.hours).reduce((a, b) => a + b, 0));
    const paid = rows.filter(row => row.purchase === "completed");
    assert.equal(paid.length, completed);
    assert.equal(sum(revenue), paid.reduce((n, row) => n + row.price, 0));
    assert.equal(sum(earnings), paid.reduce((n, row) => n + Math.round(row.price * 85 / 100), 0));
    assert.equal(earnings.length, { Weekly: 7, Monthly: 12, Yearly: 5 }[period]);
  }
});

test("weekly UTC boundaries and previous-week comparison do not overlap", () => {
  const records = [13, 14, 20, 21, 27, 28].map(day => ({
    ...customers[0], purchase: "completed", updatedTs: Date.UTC(2026, 11, day, 23, 59, 59), price: day,
  }));
  const { rows, revenue } = dashboardReport(records, "Weekly");
  assert.deepEqual(rows.map(r => r.price), [21, 27]);
  assert.equal(sum(revenue, "previous"), 34);
  assert.deepEqual(revenue[0], { label: "Mon", current: 21, previous: 14 });
  assert.deepEqual(revenue.at(-1), { label: "Sun", current: 27, previous: 20 });
});

test("monthly and yearly buckets compare matching calendar periods", () => {
  const records = [2016, 2017, 2021, 2022, 2025, 2026, 2027].map(year => ({
    ...customers[0], purchase: "completed", updatedTs: Date.UTC(year, 0, 1), price: year,
  }));
  assert.deepEqual(dashboardReport(records, "Monthly").revenue[0], { label: "Jan", current: 2026, previous: 2025 });
  const { revenue } = dashboardReport(records, "Yearly");
  assert.deepEqual(revenue[0], { label: "2022", current: 2022, previous: 2017 });
  assert.deepEqual(revenue.at(-1), { label: "2026", current: 2026, previous: 2021 });
  assert.equal(sum(revenue), 2022 + 2025 + 2026);
});

test("filter combinations and status edits use the same customer records", () => {
  const rows = filterCustomers(customers, { price: "over-1000", product: "Headphones", region: "Europe", query: " john CLARKSON " });
  assert.equal(rows.length, 1);
  assert.equal(sum(dashboardReport(rows, "Monthly").revenue), 0);
  const updated = dashboardReport([{ ...rows[0], purchase: "completed" }], "Monthly");
  assert.equal(sum(updated.revenue), 3412);
  assert.equal(sum(updated.earnings), 2900);
  assert.equal(updated.totals.current.completed, 1);
  assert.equal(filterCustomers(rows, { ...defaultFilters, region: "Asia" }).length, 0);
});

test("price buckets cover boundaries exactly once", () => {
  const records = [99, 100, 500, 501, 1000, 1001].map(price => ({ ...customers[0], price }));
  const groups = ["under-100", "100-500", "500-1000", "over-1000"].map(price =>
    filterCustomers(records, { ...defaultFilters, price }).map(row => row.price));
  assert.deepEqual(groups, [[99], [100, 500], [501, 1000], [1001]]);
});

test("empty or zero baselines do not produce a stale total or a non-finite delta", () => {
  const report = dashboardReport([], "Monthly");
  assert.equal(sum(report.earnings), 0);
  assert.equal(report.rows.length, 0);
  assert.equal(change(0, 0).label, "0%");
  assert.equal(change(10, 0).label, "New");
  assert.equal(change(0, 10).label, "-100%");
});

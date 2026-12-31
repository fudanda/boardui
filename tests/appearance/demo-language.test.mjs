import assert from "node:assert/strict";
import test from "node:test";
import { translateChinese as t } from "../../components/foundations/language/messages.ts";
import { pickDemoAnswer } from "../../components/application/agent-chat/demo-answers.ts";
import { createCustomers, defaultFilters, filterCustomers } from "../../components/application/data-table/customer-data.ts";
import { displayTicket, initialTickets, visibleTickets } from "../../components/application/project-board/tickets.ts";
import { sampleBody, sampleSubject, sampleTickets } from "../../components/application/support/sample-tickets.ts";
import { changeTicket, createTicket, requestPage } from "../../components/application/support/tickets.ts";
import { memberName, sampleTeam } from "../../components/application/team-members/sample-team.ts";
import { results } from "../../components/application/team-members/team.ts";

const chinese = /[\u4e00-\u9fff]/;

test("catalog labels, keyboard hints and page numbers use the selected locale", () => {
  for (const [english, chinese] of [
    ["Page 2", "第 2 页"], ["Page 2 of 12", "第 2 页，共 12 页"],
    ["Review the layout", "复核排版"], ["Project members", "项目成员"],
    ["Right-click or press Shift + F10", "右键或 Shift + F10"],
    ["Saturation and brightness", "饱和度和亮度"], ["Type @ to search", "输入 @ 搜索"],
  ]) assert.equal(t(english), chinese);
});

test("starter suggestions keep the selected language and match the right demo response", () => {
  for (const [prompt, english, chinese] of [
    ["Explain what this starter does", "chat starter", "仪表盘"],
    ["Write a product update in three sentences", "product update", "本次更新"],
    ["Give me five names for a scheduling app", "Five names", "日程安排应用"],
  ]) {
    assert.ok(pickDemoAnswer(prompt).includes(english));
    assert.ok(pickDemoAnswer(t(prompt)).includes(chinese));
  }
  assert.equal(t("Export 1 chats"), "导出 1 个对话");
});

test("demo customers and team members are searchable in both languages without changing names", () => {
  const customers = createCustomers(100);
  for (const customer of customers) assert.match(t(customer.name), chinese, customer.name);
  const [first] = customers;
  for (const query of [first.name, t(first.name)]) {
    assert.ok(filterCustomers(customers, { ...defaultFilters, query }, t).includes(first));
  }
  const people = sampleTeam.filter(person => person.name);
  for (const person of people) assert.match(memberName(person, t), chinese, person.name);
  const edited = { ...people[0], name: "Dashboard" };
  assert.equal(memberName(edited, t), edited.name);
  for (const query of ["约翰", "John", "john.clarkson@example.com"]) {
    const list = results(people, "Members", "All roles", query, 1, person => memberName(person, t));
    assert.equal(list.rows[0].name, "John Clarkson");
  }
});

test("board templates translate, while custom card titles and descriptions stay literal", () => {
  for (const ticket of initialTickets) {
    const copy = displayTicket(ticket, t);
    assert.match(copy.title, chinese);
    assert.match(copy.description, chinese);
    const search = query => visibleTickets(initialTickets, query, "All priorities", "All owners", "Manual", t);
    assert.ok(search(copy.title).includes(ticket));
    assert.ok(search(ticket.title).includes(ticket));
  }
  const custom = { ...initialTickets[0], title: "Dashboard", description: "Select files" };
  assert.deepEqual(displayTicket(custom, t), { title: custom.title, description: custom.description });
});

test("support sample conversation translates independently of new replies and new tickets", () => {
  for (const ticket of sampleTickets) {
    const subject = sampleSubject(ticket, t);
    assert.match(subject, chinese);
    ticket.messages.forEach((_, index) => assert.match(sampleBody(ticket, index, t), chinese));
    assert.ok(requestPage(sampleTickets, "All statuses", subject, 1, t).rows.includes(ticket));
  }
  const answered = changeTicket(sampleTickets[0], { type: "reply", body: "Dashboard", time: "12:00" });
  assert.match(sampleBody(answered, 0, t), chinese);
  assert.equal(sampleBody(answered, answered.messages.length - 1, t), "Dashboard");
  const created = createTicket(sampleTickets, {
    subject: "Dashboard", category: "Billing", urgent: false, description: "Select files",
  }, "12:00");
  assert.equal(sampleSubject(created, t), "Dashboard");
  assert.equal(sampleBody(created, 0, t), "Select files");
});

test("demo chart ticks, component instructions and accessibility labels use Chinese", () => {
  assert.equal(t("Dec 31"), "12月31日");
  assert.equal(t("Select row 3"), "选择第 3 行");
  assert.equal(t("View John Clarkson"), "查看 约翰·克拉克森");
  assert.equal(t("Filter by departments"), "按部门筛选");
  assert.equal(t("Go to page 3"), "转到第 3 页");
  assert.equal(t("Digit 2 of 6"), "第 2 位，共 6 位");
  assert.equal(t("The minimum is 0."), "最小值为 0。");
  assert.equal(t("3 cells updated."), "已更新 3 个单元格。");
  assert.equal(t("An invitation is already pending for a@example.com."), "a@example.com 的邀请仍待处理。");
  assert.equal(t("Continue with GitHub"), "使用 GitHub 继续");
  for (const label of ["Local demo · Messages stay here", "New workflow", "Review my changes", "Manage limits",
    "See what's new", "Check the available fields", "Previous slide"]) assert.match(t(label), chinese);
  for (const literal of ["SUP-2318", "README.md", "alex@example.com", "https://example.com"]) {
    assert.equal(t(literal), literal);
  }
});

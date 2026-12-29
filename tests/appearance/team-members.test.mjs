import assert from "node:assert/strict";
import test from "node:test";
import { counts, inviteError, results, seats, updateTeam } from "../../components/application/team-members/team.ts";
import { sampleTeam } from "../../components/application/team-members/sample-team.ts";

test("metrics count active seats and admins only, and protect the owner", () => {
  assert.deepEqual(counts(sampleTeam), { Members: 24, Invited: 3, Deactivated: 2, admins: 4, available: 6 });
  const owner = sampleTeam.find(p => p.role === "Owner");
  for (const type of ["role", "deactivate", "remove"]) {
    assert.throws(() => updateTeam(sampleTeam, { type, email: owner.email, role: "Viewer" }));
  }
});

test("batch validation rejects duplicates across states without partial changes", () => {
  for (const invalid of ["abc", "x@x.org,", "A@x.org, a@X.org", "MERTCAN@example.com", "kai@example.com", "EVAN.COLE@example.com"]) {
    const addresses = "fresh@example.com, " + invalid;
    assert.ok(inviteError(addresses, sampleTeam));
    assert.throws(() => updateTeam(sampleTeam, { type: "invite", role: "Viewer", addresses }));
  }
  assert.equal(sampleTeam.length, 29);
});

test("pending invites do not use seats, resending updates one record, revocation permits a new invite", () => {
  const email = "new@example.com";
  const people = updateTeam(sampleTeam, { type: "invite", addresses: " NEW@example.com, next@example.com ", role: "Admin" });
  assert.deepEqual(counts(people), { ...counts(sampleTeam), Invited: 5 });
  assert.equal(people[0].email, email);
  const resent = updateTeam(people, { type: "resend", email });
  assert.equal(resent[0].resends, 1);
  assert.equal(resent.length, people.length);
  assert.throws(() => updateTeam(resent, { type: "remove", email }));
  const revoked = updateTeam(resent, { type: "revoke", email });
  assert.equal(inviteError(email, revoked), "");
  assert.equal(counts(revoked).Invited, 4);
});

test("role and search filters, last-page clamp and empty results", () => {
  const admin = results(sampleTeam, "Members", "Admin", " JOHN ", 1);
  assert.equal(admin.matches.length, 1);
  const email = admin.rows[0].email;
  const next = updateTeam(sampleTeam, { type: "role", email, role: "Viewer" });
  assert.equal(counts(next).admins, 3);
  assert.equal(results(next, "Members", "Admin", email, 1).pages, 0);
  let people = sampleTeam;
  for (const person of results(people, "Members", "All roles", "", 3).rows) {
    people = updateTeam(people, { type: "remove", email: person.email });
  }
  const page = results(people, "Members", "All roles", "", 3);
  assert.equal(page.current, 2);
  assert.equal(page.rows.length, 10);
});

test("deactivation releases a seat, restore needs a free seat", () => {
  const email = sampleTeam[1].email;
  const people = updateTeam(sampleTeam, { type: "deactivate", email });
  assert.equal(counts(people).available, 7);
  assert.equal(counts(people).admins, 3);
  assert.throws(() => updateTeam(people, { type: "role", email, role: "Member" }));
  assert.deepEqual(updateTeam(people, { type: "reactivate", email }), sampleTeam);
  const full = people.concat(Array.from({ length: seats - counts(people).Members }, (_, i) => ({
    ...sampleTeam[2], email: i + "@example.com",
  })));
  assert.throws(() => updateTeam(full, { type: "reactivate", email }), /No seats/);
});

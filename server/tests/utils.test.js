// Unit tests for the server helpers. No database needed:  npm test
import test from "node:test";
import assert from "node:assert/strict";
import { clean, profileFrom, coord } from "../utils.js";

test("clean trims text and turns null into an empty string", () => {
  assert.equal(clean("  Sohar "), "Sohar");
  assert.equal(clean(null), "");
  assert.equal(clean(undefined), "");
});

test("profileFrom keeps only the CV fields", () => {
  const out = profileFrom({ name: " Aisha ", phone: " 91234567 ", city: "Sohar" });
  assert.deepEqual(out, { name: "Aisha", phone: "91234567", city: "Sohar" });
});

test("profileFrom ignores fields a student must not set (role, password, _id, email)", () => {
  const out = profileFrom({ role: "organizer", password: "x", _id: "1", email: "a@b.c", city: "Sohar" });
  assert.deepEqual(out, { city: "Sohar" });
});

test("profileFrom does not touch fields that were not sent", () => {
  assert.deepEqual(profileFrom({ skills: ["Python"] }), { skills: ["Python"] });
});

test("profileFrom turns a comma separated text into a clean list", () => {
  assert.deepEqual(profileFrom({ languages: "Arabic, English ,, " }).languages, ["Arabic", "English"]);
  assert.deepEqual(profileFrom({ skills: [" SQL ", "", "Figma"] }).skills, ["SQL", "Figma"]);
});

test("profileFrom ignores a blank name", () => {
  assert.equal("name" in profileFrom({ name: "   " }), false);
});

test("coord accepts valid numbers and rejects invalid ones", () => {
  assert.equal(coord("24.35", 90), 24.35);
  assert.equal(coord(-56.7, 180), -56.7);
  assert.equal(coord(91, 90), undefined);
  assert.equal(coord("abc", 90), undefined);
  assert.equal(coord("", 90), undefined);
  assert.equal(coord(null, 90), undefined);
});

import { isDate, toList, eventErrors } from "../utils.js";

test("isDate accepts real dates only", () => {
  assert.equal(isDate("2027-02-15"), true);
  assert.equal(isDate("2027-02-30"), false);
  assert.equal(isDate("15/02/2027"), false);
  assert.equal(isDate(""), false);
});

test("toList accepts text or a list", () => {
  assert.deepEqual(toList("Python, SQL ,"), ["Python", "SQL"]);
  assert.deepEqual(toList([" Figma ", ""]), ["Figma"]);
  assert.deepEqual(toList(undefined), []);
});

test("eventErrors accepts a complete event", () => {
  const ok = { title: "Hackathon", type: "Competition", place: "Lab 2", date: "2027-03-01", capacity: "40", lat: "24.35", lng: "56.7" };
  assert.deepEqual(eventErrors(ok), []);
});

test("eventErrors reports every missing or wrong field", () => {
  const errs = eventErrors({ title: " ", type: "", place: "", date: "tomorrow", capacity: 0 });
  assert.equal(errs.length, 5);
});

test("eventErrors rejects a bad capacity and bad coordinates", () => {
  const base = { title: "x", type: "x", place: "x", date: "2027-03-01" };
  assert.equal(eventErrors({ ...base, capacity: 2.5 }).length, 1);
  assert.equal(eventErrors({ ...base, capacity: 10, lat: "95" }).length, 1);
  assert.equal(eventErrors({ ...base, capacity: 10, lng: "abc" }).length, 1);
});

test("eventErrors with partial=true only checks the fields that were sent", () => {
  assert.deepEqual(eventErrors({ title: "New title" }, true), []);
  assert.equal(eventErrors({ date: "bad" }, true).length, 1);
});

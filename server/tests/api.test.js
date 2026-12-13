// Integration tests against the RUNNING server and its database.
//   1) start the server (npm start)   2) in a second terminal:  npm run test:api
// Each run creates two throw-away students (test..._<time>@example.com) in the database.
import test from "node:test";
import assert from "node:assert/strict";

const API = process.env.API_URL || "http://localhost:3001";
const call = async (path, { method = "GET", body, token } = {}) => {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const stamp = Date.now();
const student = (n) => ({ name: `Test ${n}`, email: `test${n}_${stamp}@example.com`, password: "secret123", phone: "91234567", university: "UTAS", major: "IT", level: "Bachelor", graduationYear: "2027", city: "Sohar" });
const A = student("a"), B = student("b");
let a, b, event;
const seats = async () => (await call("/events")).data.events.find((e) => e.id === event.id).registered;

test("server is up and the database is connected", async () => {
  const r = await call("/health");
  assert.equal(r.status, 200);
  assert.equal(r.data.db, "connected");
});

test("register rejects missing fields", async () => {
  assert.equal((await call("/registerUser", { method: "POST", body: { email: "x@y.z" } })).status, 400);
});

test("register rejects a short password", async () => {
  assert.equal((await call("/registerUser", { method: "POST", body: { ...student("short"), password: "123" } })).status, 400);
});

test("register creates the account, returns a token and never the password", async () => {
  a = (await call("/registerUser", { method: "POST", body: A })).data;
  b = (await call("/registerUser", { method: "POST", body: B })).data;
  assert.ok(a.token && a.user._id);
  assert.equal(a.user.password, undefined);
  assert.equal(a.user.role, "student");
  assert.equal(a.user.university, "UTAS");
});

test("register rejects a duplicate email, even in capital letters", async () => {
  const r = await call("/registerUser", { method: "POST", body: { ...A, email: A.email.toUpperCase() } });
  assert.equal(r.status, 409);
});

test("login fails with a wrong password or an unknown email (401)", async () => {
  assert.equal((await call("/login", { method: "POST", body: { email: A.email, password: "wrong-pass" } })).status, 401);
  assert.equal((await call("/login", { method: "POST", body: { email: `nobody_${stamp}@example.com`, password: "secret123" } })).status, 401);
});

test("login works and ignores capital letters in the email", async () => {
  const r = await call("/login", { method: "POST", body: { email: A.email.toUpperCase(), password: A.password } });
  assert.equal(r.status, 200);
  assert.ok(r.data.token);
  assert.equal(r.data.user.password, undefined);
});

test("profile needs a token (401)", async () => {
  assert.equal((await call(`/users/${a.user._id}`)).status, 401);
});

test("a student cannot read or change another student's profile (403)", async () => {
  assert.equal((await call(`/users/${b.user._id}`, { token: a.token })).status, 403);
  assert.equal((await call(`/users/${b.user._id}`, { method: "PUT", token: a.token, body: { city: "Hacked" } })).status, 403);
});

test("a student can update their own CV details", async () => {
  const r = await call(`/users/${a.user._id}`, { method: "PUT", token: a.token, body: { summary: "IT student", languages: "Arabic, English", linkedin: "linkedin.com/in/test" } });
  assert.equal(r.status, 200);
  assert.deepEqual(r.data.user.languages, ["Arabic", "English"]);
  assert.equal(r.data.user.summary, "IT student");
  assert.equal(r.data.user.city, "Sohar"); // fields that were not sent stay as they were
});

test("a student cannot make themselves an organizer", async () => {
  const r = await call(`/users/${a.user._id}`, { method: "PUT", token: a.token, body: { role: "organizer" } });
  assert.equal(r.data.user.role, "student");
});

test("events are public and have a location", async () => {
  const r = await call("/events");
  assert.equal(r.status, 200);
  assert.ok(r.data.events.length > 0);
  event = r.data.events.find((e) => e.registered < e.capacity);
  assert.ok(event, "no event with a free seat to test with");
  assert.equal(typeof event.lat, "number");
  assert.equal(typeof event.lng, "number");
});

test("the location service answers with a position, or with a clear error when it is offline", async () => {
  const r = await call("/location");
  if (r.status === 200) {
    assert.equal(typeof r.data.lat, "number");
    assert.equal(typeof r.data.lng, "number");
    assert.equal(r.data.approximate, true);
  } else {
    assert.equal(r.status, 502);
    assert.ok(r.data.error);
  }
});

test("a student cannot create, edit or delete events (403)", async () => {
  assert.equal((await call("/events", { method: "POST", token: a.token, body: { title: "x" } })).status, 403);
  assert.equal((await call(`/events/${event.id}`, { method: "PUT", token: a.token, body: { title: "x" } })).status, 403);
  assert.equal((await call(`/events/${event.id}`, { method: "DELETE", token: a.token })).status, 403);
});

test("organizer numbers need a token and an organizer account", async () => {
  assert.equal((await call("/organizer/stats")).status, 401);
  assert.equal((await call("/organizer/stats", { token: a.token })).status, 403);
});

test("registering takes one seat, and doing it twice does not take two", async () => {
  const before = await seats();
  assert.equal((await call("/registrations", { method: "POST", token: a.token, body: { userId: a.user._id, eventId: event.id } })).status, 201);
  assert.equal(await seats(), before + 1);
  await call("/registrations", { method: "POST", token: a.token, body: { userId: a.user._id, eventId: event.id } });
  assert.equal(await seats(), before + 1);
});

test("a student cannot register someone else (403)", async () => {
  assert.equal((await call("/registrations", { method: "POST", token: a.token, body: { userId: b.user._id, eventId: event.id } })).status, 403);
});

test("feedback is only possible after attending", async () => {
  assert.equal((await call(`/registrations/${a.user._id}/${event.id}/rate`, { method: "PATCH", token: a.token, body: { stars: 5 } })).status, 404);
  assert.equal((await call(`/registrations/${a.user._id}/${event.id}/attend`, { method: "PATCH", token: a.token })).status, 200);
  assert.equal((await call(`/registrations/${a.user._id}/${event.id}/rate`, { method: "PATCH", token: a.token, body: { stars: 6 } })).status, 400);
  assert.equal((await call(`/registrations/${a.user._id}/${event.id}/rate`, { method: "PATCH", token: a.token, body: { stars: 5 } })).status, 200);
});

test("my registrations show attendance and rating", async () => {
  const r = await call(`/registrations/${a.user._id}`, { token: a.token });
  const mine = r.data.registrations.find((x) => x.eventId === event.id);
  assert.equal(mine.attended, true);
  assert.equal(mine.rating, 5);
});

test("cancelling gives the seat back", async () => {
  const before = await seats();
  assert.equal((await call(`/registrations/${a.user._id}/${event.id}`, { method: "DELETE", token: a.token })).status, 200);
  assert.equal(await seats(), before - 1);
});

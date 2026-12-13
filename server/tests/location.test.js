// Unit tests for the location service. No internet needed: the external API is replaced by a fake.  npm test
import test from "node:test";
import assert from "node:assert/strict";
import { cleanIp, isPrivateIp, fromIpinfo, fromIpwho, lookupLocation } from "../location.js";
import { makeLimiter } from "../utils.js";

const reply = (body, ok = true) => async () => ({ ok, status: ok ? 200 : 500, json: async () => body });

test("cleanIp removes the IPv6 prefix", () => {
  assert.equal(cleanIp("::ffff:5.36.88.5"), "5.36.88.5");
});

test("isPrivateIp recognises localhost and home networks", () => {
  for (const ip of ["::1", "127.0.0.1", "192.168.1.20", "10.78.7.180", "172.16.0.5", "", undefined]) assert.equal(isPrivateIp(ip), true, String(ip));
  for (const ip of ["5.36.88.5", "8.8.8.8", "172.32.0.1"]) assert.equal(isPrivateIp(ip), false, ip);
});

test("fromIpinfo reads the loc field (latitude,longitude)", () => {
  const r = fromIpinfo({ city: "Sohar", region: "Al Batinah North", country: "OM", loc: "24.3474,56.7090" });
  assert.equal(r.lat, 24.3474);
  assert.equal(r.lng, 56.709);
  assert.equal(r.city, "Sohar");
  assert.equal(r.country, "Oman");
  assert.equal(r.approximate, true);
});

test("fromIpinfo rejects answers without a usable loc", () => {
  assert.equal(fromIpinfo({ city: "x" }), null);
  assert.equal(fromIpinfo({ loc: "abc,def" }), null);
  assert.equal(fromIpinfo(null), null);
});

test("fromIpwho reads latitude and longitude and rejects failures", () => {
  assert.equal(fromIpwho({ success: true, latitude: 23.58, longitude: 58.38, city: "Muscat", country: "Oman" }).city, "Muscat");
  assert.equal(fromIpwho({ success: false, message: "Invalid IP address" }), null);
});

test("lookupLocation uses ipinfo.io when there is a token", async () => {
  let url;
  const fetchFn = async (u) => { url = u; return { ok: true, json: async () => ({ city: "Sohar", country: "OM", loc: "24.3,56.7" }) }; };
  const r = await lookupLocation("5.36.88.5", { token: "abc", fetchFn });
  assert.equal(r.source, "ipinfo.io");
  assert.ok(url.startsWith("https://ipinfo.io/5.36.88.5/json?token=abc"));
});

test("lookupLocation sends no address for a private IP, so the service uses the public one", async () => {
  let url;
  const fetchFn = async (u) => { url = u; return { ok: true, json: async () => ({ success: true, latitude: 1, longitude: 2 }) }; };
  await lookupLocation("::1", { fetchFn });
  assert.equal(url, "https://ipwho.is");
});

test("lookupLocation falls back to ipwho.is when ipinfo.io fails", async () => {
  const fetchFn = async (u) => u.includes("ipinfo.io")
    ? { ok: false, status: 429, json: async () => ({}) }
    : { ok: true, json: async () => ({ success: true, latitude: 23.58, longitude: 58.38, city: "Muscat", country: "Oman" }) };
  const r = await lookupLocation("5.36.88.5", { token: "abc", fetchFn });
  assert.equal(r.source, "ipwho.is");
});

test("lookupLocation throws a clear error when no service answers", async () => {
  await assert.rejects(() => lookupLocation("5.36.88.5", { fetchFn: reply({ success: false }) }), /did not return a position/);
});

test("the limiter allows max calls per window and then lets calls through again", () => {
  let t = 0;
  const allow = makeLimiter(2, 1000, () => t);
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), true);
  assert.equal(allow("a"), false);
  assert.equal(allow("b"), true); // another student is not affected
  t = 1500;
  assert.equal(allow("a"), true);
});

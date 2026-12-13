// Location by IP address through a RESTful geolocation API (Lesson 6).
// The browser never sees the API token: React calls OUR /location endpoint, and our server calls the external API.

const PRIVATE = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|fc|fd|fe80)/i;
export const cleanIp = (ip) => String(ip ?? "").replace(/^::ffff:/i, "").trim();
export const isPrivateIp = (ip) => {
  const v = cleanIp(ip);
  return !v || v === "localhost" || PRIVATE.test(v);
};

// "OM" -> "Oman"
const countryName = (code) => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(String(code).toUpperCase()) || code; } catch { return code; }
};

// ipinfo.io answers { city, region, country: "OM", loc: "24.34,56.72", ... }
export function fromIpinfo(j) {
  if (!j || typeof j.loc !== "string") return null;
  const [lat, lng] = j.loc.split(",").map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng, city: j.city || "", region: j.region || "", country: j.country ? countryName(j.country) : "", source: "ipinfo.io", approximate: true };
}

// ipwho.is (free, no key) answers { success, latitude, longitude, city, region, country, ... }
export function fromIpwho(j) {
  if (!j || j.success === false || !Number.isFinite(j.latitude) || !Number.isFinite(j.longitude)) return null;
  return { lat: j.latitude, lng: j.longitude, city: j.city || "", region: j.region || "", country: j.country || "", source: "ipwho.is", approximate: true };
}

// With a token we use ipinfo.io (the API from the lesson); without it, or if it fails, the free ipwho.is.
// A private address (localhost, home network) is sent as "no address", so the service uses the public one.
export async function lookupLocation(ip, { token, fetchFn = fetch } = {}) {
  const target = isPrivateIp(ip) ? "" : `/${encodeURIComponent(cleanIp(ip))}`;
  const get = async (url) => {
    const r = await fetchFn(url, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  };
  if (token) {
    try {
      const found = fromIpinfo(await get(`https://ipinfo.io${target}/json?token=${encodeURIComponent(token)}`));
      if (found) return found;
    } catch { /* fall back to the free service */ }
  }
  const found = fromIpwho(await get(`https://ipwho.is${target}`));
  if (!found) throw new Error("The location service did not return a position.");
  return found;
}

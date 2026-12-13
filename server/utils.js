// Small pure helpers, kept out of index.js so they can be unit tested without a database.
export const clean = (v) => String(v ?? "").trim();

// a latitude/longitude number inside its valid range, or undefined
export const coord = (v, max) => {
  const n = Number(v);
  return v !== "" && v != null && Number.isFinite(n) && Math.abs(n) <= max ? n : undefined;
};

// Only these keys can be written from the browser. Only keys that were sent are updated.
export function profileFrom(b) {
  const out = {};
  for (const k of ["phone", "city", "university", "major", "level", "graduationYear", "gpa", "summary", "linkedin", "portfolio"]) {
    if (k in b) out[k] = clean(b[k]);
  }
  for (const k of ["languages", "skills"]) {
    if (k in b) out[k] = (Array.isArray(b[k]) ? b[k] : String(b[k]).split(",")).map(clean).filter(Boolean);
  }
  if (clean(b.name)) out.name = clean(b.name);
  return out;
}

export const toList = (v) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map(clean).filter(Boolean);

// real calendar date written as YYYY-MM-DD
export const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;

// problems in an event sent by an organizer. With partial=true only the fields that were sent are checked.
export function eventErrors(b, partial = false) {
  const errs = [];
  const check = (k) => !partial || k in b;
  if (check("title") && !clean(b.title)) errs.push("Title is required.");
  if (check("type") && !clean(b.type)) errs.push("Type is required.");
  if (check("place") && !clean(b.place)) errs.push("Place is required.");
  if (check("date") && !isDate(clean(b.date))) errs.push("Date must look like 2027-02-15.");
  if (check("capacity") && !(Number.isInteger(Number(b.capacity)) && Number(b.capacity) >= 1)) errs.push("Capacity must be a whole number of at least 1.");
  if (clean(b.lat) !== "" && coord(b.lat, 90) === undefined) errs.push("Latitude must be a number between -90 and 90.");
  if (clean(b.lng) !== "" && coord(b.lng, 180) === undefined) errs.push("Longitude must be a number between -180 and 180.");
  return errs;
}

// allows `max` calls per `windowMs` for each key (protects the API quota of the location service)
export function makeLimiter(max, windowMs, now = () => Date.now()) {
  const hits = new Map();
  return (key) => {
    const t = now();
    const recent = (hits.get(key) || []).filter((x) => t - x < windowMs);
    const allowed = recent.length < max;
    if (allowed) recent.push(t);
    hits.set(key, recent);
    return allowed;
  };
}

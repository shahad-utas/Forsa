import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import UserModel, { toClient } from "./Models/UserModel.js";
import EventModel from "./Models/EventModel.js";
import RegistrationModel from "./Models/RegistrationModel.js";
import seedEvents from "./seedEvents.js";
import { clean, profileFrom, coord, toList, eventErrors, makeLimiter } from "./utils.js";
import { lookupLocation, cleanIp } from "./location.js";

import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add a long random text to .env (see .env.example).");
  process.exit(1);
}
if (!MONGO_URI) {
  console.error("MONGO_URI is missing. Copy .env.example to .env and paste your MongoDB connection string.");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(async () => {
    console.log("MongoDB connected:", mongoose.connection.name);
    if ((await EventModel.countDocuments()) === 0) {
      await EventModel.insertMany(seedEvents);
      console.log("Seeded the events collection.");
    }
    // events created before locations existed get their coordinates once
    for (const e of seedEvents) {
      if (e.lat != null) await EventModel.updateOne({ id: e.id, lat: { $exists: false } }, { $set: { lat: e.lat, lng: e.lng } });
    }
  })
  .catch((e) => console.error("MongoDB connection FAILED:", e.message));

// ---------- helpers ----------
// ---- login token (JWT): proves who is calling the API ----
const signToken = (u) => jwt.sign({ id: String(u._id), role: u.role }, JWT_SECRET, { expiresIn: "7d" });
const auth = (req, res, next) => {
  try {
    req.auth = jwt.verify((req.headers.authorization || "").replace(/^Bearer /, ""), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in again." });
  }
};
// a student can only touch their own data
const self = (req, res, next) =>
  req.auth.id === (req.params.userId || req.params.id || req.body.userId) ? next() : res.status(403).json({ error: "You can only change your own data." });
const organizer = (req, res, next) =>
  req.auth.role === "organizer" ? next() : res.status(403).json({ error: "Only organizers can manage events." });

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    console.error(e);
    if (e.name === "CastError") return res.status(400).json({ error: "Invalid id." });
    if (e.name === "ValidationError") return res.status(400).json({ error: e.message });
    res.status(500).json({ error: e.message });
  });


// ---------- health + database guard ----------
app.get("/health", (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
// ---------- location by IP (RESTful geolocation API, no database needed) ----------
const locationLimit = makeLimiter(20, 60 * 1000);
const locationCache = new Map(); // ip -> { at, data }, so the same student does not use up the API quota
app.get("/location", wrap(async (req, res) => {
  const ip = cleanIp(req.ip);
  if (!locationLimit(ip)) return res.status(429).json({ error: "Too many location requests. Try again in a minute." });
  const hit = locationCache.get(ip);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return res.json({ ...hit.data, cached: true });
  let data;
  try {
    data = await lookupLocation(req.ip, { token: process.env.IPINFO_TOKEN });
  } catch (e) {
    console.error("Location service failed:", e.message);
    return res.status(502).json({ error: "The location service could not be reached. Try again later." });
  }
  locationCache.set(ip, { at: Date.now(), data });
  res.json(data);
}));

app.use((req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : res.status(503).json({ error: "The database is not connected. Check MONGO_URI in .env and that your IP is allowed in MongoDB Atlas (Network Access)." })
);

// ---------- auth ----------
app.post("/registerUser", wrap(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const password = String(req.body.password ?? "");
  if (!clean(req.body.name) || !email || !password) return res.status(400).json({ error: "Name, email and password are required." });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });
  if (await UserModel.findOne({ email: new RegExp(`^${esc(email)}$`, "i") })) {
    return res.status(409).json({ error: "This email is already registered. Try logging in." });
  }
  const user = await UserModel.create({ ...profileFrom(req.body), email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ user: toClient(user), token: signToken(user), msg: "Added." });
}));

app.post("/login", wrap(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const password = String(req.body.password ?? "");
  // case-insensitive so accounts created before this version still match
  const user = email && (await UserModel.findOne({ email: new RegExp(`^${esc(email)}$`, "i") }));
  const fail = () => res.status(401).json({ error: "Wrong email or password." });
  if (!user) return fail();

  let ok = false;
  if (user.password.startsWith("$2")) ok = await bcrypt.compare(password, user.password);
  else if (user.password === password) {
    // account that was inserted by hand with a plain password: accept once, then store it hashed
    ok = true;
    user.password = await bcrypt.hash(password, 10);
    await user.save();
  }
  if (!ok) return fail();
  res.json({ user: toClient(user), token: signToken(user), message: "Success." });
}));

app.post("/logout", (req, res) => res.json({ message: "Logged out successfully" }));

// ---------- profile ----------
app.get("/users/:id", auth, self, wrap(async (req, res) => {
  const user = await UserModel.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: toClient(user) });
}));

app.put("/users/:id", auth, self, wrap(async (req, res) => {
  const user = await UserModel.findByIdAndUpdate(req.params.id, { $set: profileFrom(req.body) }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json({ user: toClient(user) });
}));

// ---------- events (Organizer module) ----------
app.get("/events", wrap(async (req, res) => res.json({ events: await EventModel.find().sort({ date: 1 }).select("-_id -__v -createdAt -updatedAt").lean() })));

app.post("/events", auth, organizer, wrap(async (req, res) => {
  const b = req.body;
  const problems = eventErrors(b);
  if (problems.length) return res.status(400).json({ error: problems.join(" ") });
  const last = await EventModel.findOne().sort({ id: -1 });
  const event = await EventModel.create({
    id: (last?.id || 0) + 1, type: clean(b.type), external: !!b.external, title: clean(b.title), place: clean(b.place), date: clean(b.date),
    capacity: Number(b.capacity), skills: toList(b.skills), about: clean(b.about),
    lat: coord(b.lat, 90), lng: coord(b.lng, 180),
  });
  res.status(201).json({ event });
}));

app.put("/events/:id", auth, organizer, wrap(async (req, res) => {
  const b = req.body, upd = {}, unset = {};
  const problems = eventErrors(b, true);
  if (problems.length) return res.status(400).json({ error: problems.join(" ") });
  const current = await EventModel.findOne({ id: Number(req.params.id) });
  if (!current) return res.status(404).json({ error: "Event not found." });
  for (const k of ["type", "title", "place", "date", "about"]) if (k in b) upd[k] = clean(b[k]);
  if ("external" in b) upd.external = !!b.external;
  if ("capacity" in b) {
    if (Number(b.capacity) < current.registered) return res.status(400).json({ error: `${current.registered} students are already registered, so the capacity cannot be lower than that.` });
    upd.capacity = Number(b.capacity);
  }
  if ("skills" in b) upd.skills = toList(b.skills);
  for (const [k, max] of [["lat", 90], ["lng", 180]]) {
    if (k in b) { const v = coord(b[k], max); if (v === undefined) unset[k] = 1; else upd[k] = v; } // a blank value removes the location
  }
  const event = await EventModel.findOneAndUpdate({ id: Number(req.params.id) }, { $set: upd, $unset: unset }, { new: true, runValidators: true });
  res.json({ event });
}));

app.delete("/events/:id", auth, organizer, wrap(async (req, res) => {
  const id = Number(req.params.id);
  await EventModel.deleteOne({ id });
  await RegistrationModel.deleteMany({ eventId: id });
  res.json({ message: "Deleted." });
}));

// numbers for the organizer page: signups, attendance and feedback per event
app.get("/organizer/stats", auth, organizer, wrap(async (req, res) => {
  const rows = await RegistrationModel.aggregate([{ $group: {
    _id: "$eventId",
    registered: { $sum: 1 },
    attended: { $sum: { $cond: ["$attended", 1, 0] } },
    ratings: { $sum: { $cond: [{ $gt: ["$rating", 0] }, 1, 0] } },
    ratingTotal: { $sum: { $ifNull: ["$rating", 0] } },
  } }]);
  res.json({ stats: rows.map((r) => ({ eventId: r._id, registered: r.registered, attended: r.attended, ratings: r.ratings, avgRating: r.ratings ? Math.round((r.ratingTotal / r.ratings) * 10) / 10 : null })) });
}));

// ---------- registrations, attendance, feedback ----------
app.get("/registrations/:userId", auth, self, wrap(async (req, res) => {
  const list = await RegistrationModel.find({ userId: req.params.userId }).select("eventId attended rating -_id").lean();
  res.json({ registrations: list });
}));

app.post("/registrations", auth, self, wrap(async (req, res) => {
  const { userId, eventId } = req.body;
  // take a seat only if there is one left (atomic, so two students cannot take the last seat)
  const event = await EventModel.findOneAndUpdate({ id: Number(eventId), $expr: { $lt: ["$registered", "$capacity"] } }, { $inc: { registered: 1 } }, { new: true });
  if (!event) return res.status(409).json({ error: "This event is full or does not exist." });
  try {
    await RegistrationModel.create({ userId, eventId: Number(eventId) });
  } catch (e) {
    await EventModel.updateOne({ id: Number(eventId) }, { $inc: { registered: -1 } }); // give the seat back
    if (e.code === 11000) return res.json({ message: "Already registered." });
    throw e;
  }
  res.status(201).json({ message: "Registered.", registered: event.registered });
}));

app.delete("/registrations/:userId/:eventId", auth, self, wrap(async (req, res) => {
  const r = await RegistrationModel.findOneAndDelete({ userId: req.params.userId, eventId: Number(req.params.eventId) });
  if (r) await EventModel.updateOne({ id: r.eventId, registered: { $gt: 0 } }, { $inc: { registered: -1 } });
  res.json({ message: "Cancelled." });
}));

app.patch("/registrations/:userId/:eventId/attend", auth, self, wrap(async (req, res) => {
  const r = await RegistrationModel.findOneAndUpdate({ userId: req.params.userId, eventId: Number(req.params.eventId) }, { attended: true, attendedAt: new Date() }, { new: true });
  if (!r) return res.status(404).json({ error: "You are not registered in this event." });
  res.json({ message: "Attendance recorded." });
}));

app.patch("/registrations/:userId/:eventId/rate", auth, self, wrap(async (req, res) => {
  const stars = Number(req.body.stars);
  if (!(stars >= 1 && stars <= 5)) return res.status(400).json({ error: "Rating must be 1 to 5." });
  const r = await RegistrationModel.findOneAndUpdate({ userId: req.params.userId, eventId: Number(req.params.eventId), attended: true }, { rating: stars }, { new: true });
  if (!r) return res.status(404).json({ error: "Attend the event before rating it." });
  res.json({ message: "Thanks for your feedback." });
}));

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

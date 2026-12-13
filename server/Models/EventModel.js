import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true }, // the number the React app uses in URLs
    type: { type: String, required: true },
    external: { type: Boolean, default: false },
    title: { type: String, required: true },
    place: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    lat: { type: Number, min: -90, max: 90 }, // location of the event (optional)
    lng: { type: Number, min: -180, max: 180 },
    capacity: { type: Number, required: true, min: 1 },
    registered: { type: Number, default: 0, min: 0 },
    skills: { type: [String], default: [] },
    about: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("events", EventSchema);

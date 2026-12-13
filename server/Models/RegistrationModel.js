import mongoose from "mongoose";

// One document = one student registered in one event (plus attendance and feedback).
const RegistrationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "userInfos", required: true },
    eventId: { type: Number, required: true },
    attended: { type: Boolean, default: false },
    attendedAt: { type: Date },
    rating: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);
RegistrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });

export default mongoose.model("registrations", RegistrationSchema);

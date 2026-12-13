import mongoose from "mongoose";

// Student account + the CV details used by the Achievement Record (PDF).
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "organizer"], default: "student" },
    profilePic: { type: String },
    // CV details
    phone: { type: String, default: "" },
    city: { type: String, default: "" },
    university: { type: String, default: "" },
    major: { type: String, default: "" },
    level: { type: String, default: "" }, // Diploma / Bachelor / Master
    graduationYear: { type: String, default: "" },
    gpa: { type: String, default: "" },
    summary: { type: String, default: "", maxlength: 600 },
    linkedin: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    languages: { type: [String], default: [] },
    skills: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Same collection name as before so existing accounts keep working.
const UserModel = mongoose.model("userInfos", UserSchema);

// Never send the password hash to the browser.
export const toClient = (u) => {
  const o = u.toObject ? u.toObject() : { ...u };
  delete o.password;
  delete o.__v;
  return o;
};

export default UserModel;

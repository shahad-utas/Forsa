import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { updateProfile } from "../redux/authSlice";
import { Field, LEVELS, GRAD_YEARS } from "./Auth";

// the details a CV normally needs; the meter shows how many are filled in
const CV_FIELDS = ["phone", "city", "university", "major", "level", "graduationYear", "summary", "linkedin", "languages"];

const Profile = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { status, error } = useSelector((s) => s.auth);
  const [saved, setSaved] = useState(false);
  const u = user || {};
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { ...u, languages: (u.languages || []).join(", ") },
  });

  if (!user) return <div className="wrap sec"><div className="empty"><Link to="/login">Log in</Link> to edit your profile.</div></div>;

  const filled = CV_FIELDS.filter((k) => (Array.isArray(u[k]) ? u[k].length : u[k])).length;
  const pct = Math.round((filled / CV_FIELDS.length) * 100);
  const onSubmit = (d) => { setSaved(false); dispatch(updateProfile({ id: user._id, ...d })).unwrap().then(() => setSaved(true)).catch(() => {}); };

  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>My profile</h1>
        <p className="muted">These details appear at the top of your Achievement Record, next to the events you attended.</p>
      </div></div>
      <section className="sec"><div className="wrap" style={{ maxWidth: 760 }}>
        <div className="box" style={{ marginBottom: "2rem" }}>
          <h3>{pct === 100 ? "Your record is CV-ready" : `Profile ${pct}% complete`}</h3>
          <div className="bar" aria-label="Profile completeness"><i style={{ width: `${pct}%` }} /></div>
          <p className="muted" style={{ margin: ".6rem 0 0" }}>Add a short summary, your LinkedIn and languages so employers see the full picture. <Link to="/record">Open my record</Link></p>
        </div>
        <form className="auth-form" style={{ padding: 0, margin: 0, maxWidth: "none" }} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-grid">
            <Field id="name" label="Full name" error={errors.name}><input id="name" {...register("name", { required: "Enter your full name" })} /></Field>
            <Field id="phone" label="Phone number" error={errors.phone}><input id="phone" type="tel" {...register("phone", { pattern: { value: /^\+?[0-9 ]{8,15}$/, message: "Use digits only, 8 to 15 numbers" } })} /></Field>
            <Field id="city" label="City"><input id="city" {...register("city")} /></Field>
            <Field id="university" label="University"><input id="university" {...register("university")} /></Field>
            <Field id="major" label="Major / program"><input id="major" {...register("major")} /></Field>
            <Field id="gpa" label="GPA (optional)"><input id="gpa" placeholder="e.g. 3.4 / 4" {...register("gpa")} /></Field>
            <Field id="level" label="Study level">
              <select id="level" {...register("level")}><option value="">Choose…</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            </Field>
            <Field id="graduationYear" label="Expected graduation">
              <select id="graduationYear" {...register("graduationYear")}><option value="">Choose…</option>{GRAD_YEARS.map((y) => <option key={y}>{y}</option>)}</select>
            </Field>
            <Field id="linkedin" label="LinkedIn"><input id="linkedin" placeholder="linkedin.com/in/your-name" {...register("linkedin")} /></Field>
            <Field id="portfolio" label="Portfolio / GitHub"><input id="portfolio" {...register("portfolio")} /></Field>
          </div>
          <Field id="languages" label="Languages (separate with commas)"><input id="languages" placeholder="Arabic, English" {...register("languages")} /></Field>
          <Field id="summary" label="Short summary (max 600 characters)" error={errors.summary}>
            <textarea id="summary" rows={4} {...register("summary", { maxLength: { value: 600, message: "Keep it under 600 characters" } })} />
          </Field>
          {status === "failed" && error && <span className="err" role="alert">{error}</span>}
          {saved && status === "succeeded" && <span className="ok" role="status">Saved to your account.</span>}
          <button className="btn flame" style={{ marginTop: "1.2rem", alignSelf: "flex-start" }} disabled={status === "loading"}>{status === "loading" ? "Saving…" : "Save profile"}</button>
        </form>
      </div></section>
    </>
  );
};
export default Profile;

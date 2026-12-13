import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser, clearError } from "../redux/authSlice";

export const LEVELS = ["Diploma", "Advanced Diploma", "Bachelor", "Master"];
export const GRAD_YEARS = Array.from({ length: 8 }, (_, i) => String(new Date().getFullYear() + i));

const Shell = ({ title, side, children }) => (
  <div className="auth">
    <div className="auth-side"><h1>{title}</h1><p style={{ fontSize: "1.1rem", maxWidth: "36ch" }}>{side}</p></div>
    {children}
  </div>
);

export const Field = ({ id, label, error, children }) => (
  <div className="fld">
    <label htmlFor={id}>{label}</label>
    {children}
    {error && <span className="err">{error.message}</span>}
  </div>
);

const useClearError = () => {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(clearError()); }, [dispatch]);
};

export const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch(), navigate = useNavigate();
  const { status, error } = useSelector((s) => s.auth);
  useClearError();
  const onSubmit = (d) => dispatch(loginUser(d)).unwrap().then(() => navigate("/dashboard")).catch(() => {});
  return (
    <Shell title="Welcome back." side="Log in to see your tickets, skills and progress.">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h2>Log in</h2>
        <Field id="email" label="University email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" {...register("email", { required: "Enter your email" })} />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <input id="password" type="password" autoComplete="current-password" {...register("password", { required: "Enter your password" })} />
        </Field>
        {status === "failed" && error && <span className="err" role="alert">{error}</span>}
        <button className="btn flame" style={{ marginTop: "1.4rem" }} disabled={status === "loading"}>{status === "loading" ? "Logging in…" : "Log in"}</button>
        <p className="muted" style={{ marginTop: "1rem" }}>New here? <Link to="/register">Create an account</Link></p>
      </form>
    </Shell>
  );
};

export const Register = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const dispatch = useDispatch(), navigate = useNavigate();
  const { status, error } = useSelector((s) => s.auth);
  useClearError();
  const onSubmit = (d) => dispatch(registerUser(d)).unwrap().then(() => navigate("/profile")).catch(() => {});
  const req = (m) => ({ required: m });
  return (
    <Shell title="Your next seat is waiting." side="Create your account. The details you add here appear on your Achievement Record, so it is ready to send with a job or scholarship application.">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h2>Join FORSA</h2>
        <Field id="name" label="Full name" error={errors.name}>
          <input id="name" autoComplete="name" {...register("name", req("Enter your full name"))} />
        </Field>
        <Field id="email" label="University email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" {...register("email", { ...req("Enter your email"), pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" } })} />
        </Field>
        <div className="form-grid">
          <Field id="password" label="Password" error={errors.password}>
            <input id="password" type="password" autoComplete="new-password" {...register("password", { ...req("Choose a password"), minLength: { value: 6, message: "Use at least 6 characters" } })} />
          </Field>
          <Field id="confirm" label="Confirm password" error={errors.confirm}>
            <input id="confirm" type="password" autoComplete="new-password" {...register("confirm", { ...req("Repeat the password"), validate: (v) => v === watch("password") || "Passwords do not match" })} />
          </Field>
          <Field id="phone" label="Phone number" error={errors.phone}>
            <input id="phone" type="tel" autoComplete="tel" {...register("phone", { ...req("Enter your phone"), pattern: { value: /^\+?[0-9 ]{8,15}$/, message: "Use digits only, 8 to 15 numbers" } })} />
          </Field>
          <Field id="city" label="City" error={errors.city}>
            <input id="city" placeholder="e.g. Sohar" {...register("city", req("Enter your city"))} />
          </Field>
          <Field id="university" label="University" error={errors.university}>
            <input id="university" {...register("university", req("Enter your university"))} />
          </Field>
          <Field id="major" label="Major / program" error={errors.major}>
            <input id="major" placeholder="e.g. Information Technology" {...register("major", req("Enter your major"))} />
          </Field>
          <Field id="level" label="Study level" error={errors.level}>
            <select id="level" defaultValue="" {...register("level", req("Choose your level"))}>
              <option value="" disabled>Choose…</option>
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </Field>
          <Field id="graduationYear" label="Expected graduation" error={errors.graduationYear}>
            <select id="graduationYear" defaultValue="" {...register("graduationYear", req("Choose a year"))}>
              <option value="" disabled>Choose…</option>
              {GRAD_YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </Field>
        </div>
        {status === "failed" && error && <span className="err" role="alert">{error}</span>}
        <button className="btn flame" style={{ marginTop: "1.4rem" }} disabled={status === "loading"}>{status === "loading" ? "Creating…" : "Create account"}</button>
        <p className="muted" style={{ marginTop: "1rem" }}>Already a member? <Link to="/login">Log in</Link></p>
      </form>
    </Shell>
  );
};

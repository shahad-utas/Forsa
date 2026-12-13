import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { fetchStats, saveEvent, deleteEvent, selectOrganizerRows, selectOrganizerSummary } from "../redux/organizerSlice";
import { Field } from "./Auth";
import { hasCoords, mapEmbedUrl } from "../utils/geo";

const TYPES = ["Workshop", "Training", "Competition", "Career Fair", "Internship", "Seminar"];
const EMPTY = { title: "", type: "Workshop", date: "", place: "", capacity: "", skills: "", about: "", lat: "", lng: "", external: false };
const inRange = (v, max) => v === "" || (Number.isFinite(Number(v)) && Math.abs(Number(v)) <= max) || "Enter a valid number";

const Organizer = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const rows = useSelector(selectOrganizerRows);
  const sum = useSelector(selectOrganizerSummary);
  const { status, error } = useSelector((s) => s.organizer);
  const [editing, setEditing] = useState(null);
  const [geoMsg, setGeoMsg] = useState("");
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({ defaultValues: EMPTY });
  const isOrganizer = user?.role === "organizer";

  useEffect(() => { if (isOrganizer) dispatch(fetchStats()); }, [isOrganizer, dispatch]);

  if (!user) return <div className="wrap sec"><div className="empty"><Link to="/login">Log in</Link> with an organizer account to manage events.</div></div>;
  if (!isOrganizer) return <div className="wrap sec"><div className="box"><h2>Organizer area</h2><p className="muted" style={{ margin: 0 }}>Only organizer accounts can create and manage events. Your account is a student account.</p></div></div>;

  const pos = { lat: parseFloat(watch("lat")), lng: parseFloat(watch("lng")) };
  const onSubmit = (d) =>
    dispatch(saveEvent({ ...d, id: editing, capacity: Number(d.capacity) })).unwrap()
      .then(() => { reset(EMPTY); setEditing(null); setGeoMsg(""); })
      .catch(() => {});

  const startEdit = (e) => {
    setEditing(e.id);
    reset({ title: e.title, type: e.type, date: e.date, place: e.place, capacity: e.capacity, skills: e.skills.join(", "), about: e.about || "", lat: e.lat ?? "", lng: e.lng ?? "", external: !!e.external });
    document.getElementById("event-form")?.scrollIntoView({ behavior: "smooth" });
  };
  const cancelEdit = () => { reset(EMPTY); setEditing(null); setGeoMsg(""); };
  const remove = (e) => {
    if (window.confirm(`Delete "${e.title}"? The ${e.signups} registrations for it will be deleted too.`)) dispatch(deleteEvent(e.id));
  };
  const fillMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg("Your browser does not support location.");
    setGeoMsg("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => { setValue("lat", p.coords.latitude.toFixed(5)); setValue("lng", p.coords.longitude.toFixed(5)); setGeoMsg("Filled in. Check the map below."); },
      () => setGeoMsg("Could not get your location. Type the numbers instead."),
      { timeout: 10000 }
    );
  };

  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Organizer</h1><p className="muted">Create events, follow registrations and attendance, and read the feedback.</p></div></div>
      <section className="sec"><div className="wrap">
        {status === "failed" && error && <p className="err" role="alert" style={{ marginBottom: "1rem" }}>{error}</p>}
        <div className="stats">
          <div className="stat"><b>{sum.events}</b><span>Events</span></div>
          <div className="stat"><b>{sum.signups}</b><span>Registrations</span></div>
          <div className="stat"><b>{sum.attendanceRate}%</b><span>Attendance rate</span></div>
          <div className="stat"><b>{sum.avgRating ?? "–"}</b><span>Average rating</span></div>
        </div>

        <h2 style={{ marginBottom: "1rem" }}>Your events</h2>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Event</th><th>Date</th><th>Seats</th><th>Attended</th><th>Rating</th><th /></tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td><b>{e.title}</b><div className="muted">{e.type} · {e.place}</div></td>
                  <td>{e.date}</td>
                  <td>{e.registered} / {e.capacity}</td>
                  <td>{e.attended} of {e.signups}</td>
                  <td>{e.avgRating ?? "–"}{e.ratings > 0 && <span className="muted"> ({e.ratings})</span>}</td>
                  <td><div className="org-actions">
                    <button className="btn ghost sm" onClick={() => startEdit(e)}>Edit</button>
                    <button className="btn ghost sm" onClick={() => remove(e)}>Delete</button>
                  </div></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="muted">No events yet. Create the first one below.</td></tr>}
            </tbody>
          </table>
        </div>

        <h2 id="event-form" style={{ margin: "3rem 0 1rem" }}>{editing ? "Edit event" : "Create an event"}</h2>
        <form className="auth-form" style={{ padding: 0, margin: 0, maxWidth: 760 }} onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field id="title" label="Title" error={errors.title}><input id="title" {...register("title", { required: "Enter a title" })} /></Field>
          <div className="form-grid">
            <Field id="type" label="Type"><select id="type" {...register("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field id="date" label="Date" error={errors.date}><input id="date" type="date" {...register("date", { required: "Choose a date" })} /></Field>
            <Field id="place" label="Place" error={errors.place}><input id="place" placeholder="Building, room or address" {...register("place", { required: "Enter the place" })} /></Field>
            <Field id="capacity" label="Seats" error={errors.capacity}><input id="capacity" type="number" min="1" {...register("capacity", { required: "Enter the number of seats", min: { value: 1, message: "At least 1 seat" } })} /></Field>
          </div>
          <Field id="skills" label="Skills used (separate with commas)"><input id="skills" placeholder="Python, Public Speaking" {...register("skills")} /></Field>
          <Field id="about" label="Description"><textarea id="about" rows={3} {...register("about")} /></Field>
          <label style={{ display: "flex", gap: ".5rem", alignItems: "center", margin: ".9rem 0 0" }}>
            <input type="checkbox" {...register("external")} /> This opportunity is outside the university
          </label>

          <h3 style={{ margin: "1.5rem 0 .3rem" }}>Location (optional)</h3>
          <p className="muted" style={{ margin: "0 0 .5rem" }}>Students see a map and directions. To get the numbers, right-click the place in Google Maps and click the numbers at the top of the menu, or press the button to use where you are now.</p>
          <div className="form-grid">
            <Field id="lat" label="Latitude" error={errors.lat}><input id="lat" inputMode="decimal" placeholder="24.3491" {...register("lat", { validate: (v) => inRange(v, 90) })} /></Field>
            <Field id="lng" label="Longitude" error={errors.lng}><input id="lng" inputMode="decimal" placeholder="56.7047" {...register("lng", { validate: (v) => inRange(v, 180) })} /></Field>
          </div>
          <div className="t-actions" style={{ marginTop: ".6rem", alignItems: "center" }}>
            <button type="button" className="btn ghost sm" onClick={fillMyLocation}>Use my current location</button>
            {geoMsg && <span className="muted" role="status">{geoMsg}</span>}
          </div>
          {hasCoords(pos) && Math.abs(pos.lat) <= 90 && Math.abs(pos.lng) <= 180 && (
            <iframe className="map-frame" style={{ marginTop: "1rem" }} title="Location preview" src={mapEmbedUrl(pos)} loading="lazy" />
          )}

          <div className="t-actions" style={{ marginTop: "1.4rem" }}>
            <button className="btn flame" disabled={status === "saving"}>{status === "saving" ? "Saving…" : editing ? "Save changes" : "Create event"}</button>
            {editing && <button type="button" className="btn ghost" onClick={cancelEdit}>Cancel</button>}
          </div>
        </form>
      </div></section>
    </>
  );
};
export default Organizer;

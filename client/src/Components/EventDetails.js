import { Link, useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleRegistration } from "../redux/registrationsSlice";
import { selectMatches } from "../redux/skillsSlice";
import { locateMe } from "../redux/locationSlice";
import { hasCoords, distanceKm, formatKm, directionsUrl, mapLinkUrl, mapEmbedUrl } from "../utils/geo";

const EventDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const event = useSelector(selectMatches).find((e) => e.id === Number(id));
  const isReg = useSelector((s) => s.registrations.ids.includes(Number(id)));
  const coords = useSelector((s) => s.location.coords);
  const locSource = useSelector((s) => s.location.source);
  if (!event) return <div className="wrap sec"><div className="empty">This event does not exist. <Link to="/events">Back to events</Link></div></div>;
  const left = event.capacity - event.registered, full = left === 0 && !isReg;
  return (
    <div className="wrap detail">
      <div>
        <Link to="/events" className="muted">← All events</Link>
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.4rem)", marginTop: ".8rem" }}>{event.title}</h1>
        <p className="muted">{event.type} · {new Date(event.date).toLocaleDateString("en-GB", { dateStyle: "long" })} · {event.place}</p>
        <p style={{ fontSize: "1.1rem", maxWidth: "58ch" }}>{event.about}</p>
        {hasCoords(event) && (
          <div style={{ margin: "1.5rem 0" }}>
            <iframe className="map-frame" title={`Map: ${event.place}`} src={mapEmbedUrl(event)} loading="lazy" />
            <div className="t-actions" style={{ marginTop: ".7rem", alignItems: "center" }}>
              <a className="btn sm" href={directionsUrl(event)} target="_blank" rel="noreferrer">Get directions</a>
              <a className="btn ghost sm" href={mapLinkUrl(event)} target="_blank" rel="noreferrer">Open larger map</a>
              {coords
                ? <span className="muted">{formatKm(distanceKm(coords, event))} from you{locSource === "ip" ? " (approximate)" : ""}</span>
                : <button className="btn ghost sm" onClick={() => dispatch(locateMe())}>How far is it?</button>}
            </div>
          </div>
        )}
        <h3 style={{ marginTop: "2rem" }}>Skills you will use</h3>
        <div className="t-skills">{event.have.map((k) => <span key={k} className="chip have">{k}</span>)}{event.missing.map((k) => <span key={k} className="chip miss">{k}</span>)}</div>
        <p className="muted">Lime: you have it. Dashed: not in your skills yet. <Link to="/skills">Update your skills</Link></p>
      </div>
      <aside className="box" style={{ alignSelf: "start" }}>
        <h3>{full ? "This event is full" : `${left} seats left`}</h3>
        <div className="bar" aria-label="Seats taken"><i style={{ width: `${(event.registered / event.capacity) * 100}%` }} /></div>
        <p className="muted" style={{ margin: ".6rem 0 1.2rem" }}>{event.registered} of {event.capacity} registered</p>
        <button className={`btn ${isReg ? "done" : "flame"}`} style={{ width: "100%" }} disabled={full} onClick={() => (user ? dispatch(toggleRegistration(event)) : navigate("/login"))}>
          {full ? "Full" : isReg ? "Registered ✓ Cancel" : "Register now"}
        </button>
        <p className="muted" style={{ marginTop: "1rem", fontSize: ".9rem" }}>You match {event.pct}% of the skills for this event.</p>
      </aside>
    </div>
  );
};
export default EventDetails;

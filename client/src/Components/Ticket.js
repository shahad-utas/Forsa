import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleRegistration } from "../redux/registrationsSlice";
import { formatKm } from "../utils/geo";

export const day = (d) => new Date(d).getDate();
export const month = (d) => new Date(d).toLocaleString("en-GB", { month: "short" });

const Ticket = ({ event, className = "" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const mine = useSelector((s) => s.skills.mine);
  const isReg = useSelector((s) => s.registrations.ids.includes(event.id));
  const left = event.capacity - event.registered;
  const full = left === 0 && !isReg;
  return (
    <div className={`ticket-wrap ${className}`}>
      <article className="ticket">
        <div className="t-main">
          <span className="t-type">{event.type}{event.external ? " · outside campus" : ""}</span>
          <h3>{event.title}</h3>
          <p className="t-meta">{event.place}</p>
          {event.distanceKm != null && <p className="t-meta"><b>{formatKm(event.distanceKm)}</b> from you</p>}
          <div className="t-skills">{event.skills.map((k) => <span key={k} className={`chip ${mine.includes(k) ? "have" : ""}`}>{k}</span>)}</div>
          <div className="t-actions">
            <button className={`btn sm ${isReg ? "done" : ""}`} disabled={full} onClick={() => (user ? dispatch(toggleRegistration(event)) : navigate("/login"))}>
              {full ? "Full" : isReg ? "Registered ✓" : "Register"}
            </button>
            <Link to={`/events/${event.id}`} className="btn ghost sm">Details</Link>
          </div>
        </div>
        <div className={`t-stub ${left <= 5 ? "low" : ""}`}>
          <b>{day(event.date)}</b><span>{month(event.date)}</span>
          <small>{full ? "No seats left" : `${left} seats left`}</small>
        </div>
      </article>
    </div>
  );
};
export default Ticket;

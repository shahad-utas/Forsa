import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { checkIn, rateEvent, toggleRegistration } from "../redux/registrationsSlice";

const Dashboard = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { ids, attended: att, ratings } = useSelector((s) => s.registrations);
  const events = useSelector((s) => s.events.list).filter((e) => ids.includes(e.id));
  const mine = useSelector((s) => s.skills.mine);
  const vals = Object.values(ratings);
  const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : "–";
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>{user ? `${user.name}'s dashboard` : "Your dashboard"}</h1>
        {!user && <p className="muted"><Link to="/login">Log in</Link> to keep your progress on your account.</p>}</div></div>
      <section className="sec"><div className="wrap">
        <div className="stats">
          <div className="stat"><b>{events.length}</b><span>Registered</span></div>
          <div className="stat"><b>{att.length}</b><span>Attended</span></div>
          <div className="stat"><b>{mine.length}</b><span>Skills added</span></div>
          <div className="stat"><b>{avg}</b><span>Average rating given</span></div>
        </div>
        <h2>My tickets</h2>
        {events.length === 0 && <div className="empty">You have not registered for anything yet. <Link to="/events">Browse events</Link></div>}
        {events.map((e) => (
          <div className="row" key={e.id}>
            <div><b>{e.title}</b><div className="muted">{new Date(e.date).toLocaleDateString("en-GB", { dateStyle: "medium" })} · {e.place}</div></div>
            <div style={{ display: "flex", gap: ".6rem", alignItems: "center" }}>
              {att.includes(e.id) ? (
                <div className="stars" aria-label="Rate this event">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={n <= (ratings[e.id] || 0) ? "on" : ""} onClick={() => dispatch(rateEvent({ id: e.id, stars: n }))} aria-label={`${n} stars`}>★</button>)}</div>
              ) : <button className="btn sm" onClick={() => dispatch(checkIn(e.id))}>Check in</button>}
              <button className="btn ghost sm" onClick={() => dispatch(toggleRegistration(e))}>Cancel</button>
            </div>
          </div>
        ))}
      </div></section>
    </>
  );
};
export default Dashboard;

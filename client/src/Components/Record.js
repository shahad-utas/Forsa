import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectClubs } from "../redux/clubsSlice";

const BADGES = [
  { key: "first", icon: "🎟️", name: "First Step", desc: "Attend your first event", test: (c) => c.count >= 1 },
  { key: "roll", icon: "🔥", name: "On a Roll", desc: "Attend 3 events", test: (c) => c.count >= 3 },
  { key: "explorer", icon: "🧭", name: "Explorer", desc: "Attend 3 different types of events", test: (c) => c.types >= 3 },
  { key: "skills", icon: "🧠", name: "Skill Collector", desc: "Earn 5 different skills", test: (c) => c.skills.length >= 5 },
  { key: "voice", icon: "⭐", name: "Voice of Students", desc: "Rate an event you attended", test: (c) => c.rated >= 1 },
  { key: "career", icon: "💼", name: "Career Ready", desc: "Attend a Career Fair or an Internship", test: (c) => c.career },
];

const Record = () => {
  const user = useSelector((s) => s.auth.user);
  const events = useSelector((s) => s.events.list);
  const att = useSelector((s) => s.registrations.attended);
  const ratings = useSelector((s) => s.registrations.ratings);
  const clubs = useSelector(selectClubs).filter((c) => c.isMember);

  const done = events.filter((e) => att.includes(e.id)).sort((a, b) => a.date.localeCompare(b.date));
  const skills = [...new Set(done.flatMap((e) => e.skills))].sort();
  const ctx = {
    count: done.length,
    types: new Set(done.map((e) => e.type)).size,
    skills,
    rated: Object.keys(ratings).length,
    career: done.some((e) => e.type === "Career Fair" || e.type === "Internship"),
  };
  const earned = BADGES.filter((b) => b.test(ctx));

  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>Achievement Record</h1>
        <p className="muted">Every event you attend is added here automatically. Use it for job, scholarship and internship applications.</p>
      </div></div>
      <section className="sec"><div className="wrap">
        <div className="print-head">
          <h2>FORSA Achievement Record</h2>
          <p>Issued {new Date().toLocaleDateString("en-GB", { dateStyle: "long" })}</p>
        </div>

        {user ? (
          <div className="cv-card">
            <h2>{user.name}</h2>
            <p className="cv-line">{[user.email, user.phone, user.city].filter(Boolean).join(" · ")}</p>
            {(user.major || user.university) && (
              <p><b>{[user.level, user.major].filter(Boolean).join(" in ")}</b>{user.university ? `, ${user.university}` : ""}{user.graduationYear ? ` · Expected ${user.graduationYear}` : ""}{user.gpa ? ` · GPA ${user.gpa}` : ""}</p>
            )}
            {user.summary && <p>{user.summary}</p>}
            {(user.linkedin || user.portfolio) && <p className="cv-line">{[user.linkedin, user.portfolio].filter(Boolean).join(" · ")}</p>}
            {user.languages?.length > 0 && <p><b>Languages:</b> {user.languages.join(", ")}</p>}
            {clubs.length > 0 && <p><b>Clubs:</b> {clubs.map((c) => c.name).join(", ")}</p>}
            {!(user.phone && user.university && user.major && user.summary) && (
              <p className="no-print muted">Some CV details are missing. <Link to="/profile">Complete your profile</Link></p>
            )}
          </div>
        ) : (
          <div className="empty no-print" style={{ marginBottom: "1.5rem" }}><Link to="/login">Log in</Link> so your name and details appear on the record.</div>
        )}

        <div className="stats">
          <div className="stat"><b>{done.length}</b><span>Events attended</span></div>
          <div className="stat"><b>{skills.length}</b><span>Skills practised</span></div>
          <div className="stat"><b>{earned.length}</b><span>Badges earned</span></div>
          <div className="stat"><b>{ctx.types}</b><span>Event types</span></div>
        </div>

        <div className="sec-head no-print" style={{ marginTop: "2rem" }}>
          <h2 style={{ margin: 0 }}>My badges</h2>
          <button className="btn" onClick={() => window.print()} disabled={done.length === 0}>Download as PDF</button>
        </div>
        <div className="badges">
          {BADGES.map((b) => {
            const on = b.test(ctx);
            return (
              <div key={b.key} className={`badge ${on ? "" : "off"}`}>
                <span className="ic" aria-hidden="true">{b.icon}</span>
                <b>{b.name}</b><span>{on ? "Earned · " : "Locked · "}{b.desc}</span>
              </div>
            );
          })}
        </div>

        <h2>Verified participation</h2>
        {done.length === 0 && (
          <div className="empty">Nothing here yet. Register for an event, then press “Check in” on your <Link to="/dashboard">dashboard</Link> once you attend. <Link to="/events">Browse events</Link></div>
        )}
        {done.map((e) => (
          <div className="row" key={e.id}>
            <div>
              <b>{e.title}</b>
              <div className="muted">{e.type} · {new Date(e.date).toLocaleDateString("en-GB", { dateStyle: "medium" })} · {e.place}</div>
              <div className="t-skills" style={{ margin: ".4rem 0 0" }}>{e.skills.map((k) => <span key={k} className="chip have">{k}</span>)}</div>
            </div>
            <span className="muted">{ratings[e.id] ? `Your rating: ${ratings[e.id]}/5` : "Attended ✓"}</span>
          </div>
        ))}
      </div></section>
    </>
  );
};
export default Record;

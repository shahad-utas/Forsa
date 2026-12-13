import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleSkillSaved, selectAllSkills, selectMatches } from "../redux/skillsSlice";

const Skills = () => {
  const dispatch = useDispatch();
  const all = useSelector(selectAllSkills), mine = useSelector((s) => s.skills.mine), matches = useSelector(selectMatches);
  const gap = {};
  matches.forEach((m) => m.missing.forEach((k) => { gap[k] = (gap[k] || 0) + 1; }));
  const topGap = Object.entries(gap).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>My Skills</h1><p className="muted">Pick what you can already do. Opportunities below re-sort by how well they fit you.</p></div></div>
      <section className="sec"><div className="wrap">
        <div className="skill-pick" role="group" aria-label="Your skills">
          {all.map((k) => <button key={k} className={`pill ${mine.includes(k) ? "on" : ""}`} aria-pressed={mine.includes(k)} onClick={() => dispatch(toggleSkillSaved(k))}>{mine.includes(k) ? "✓ " : "+ "}{k}</button>)}
        </div>
        {topGap.length > 0 && mine.length > 0 && <div className="box" style={{ margin: "2rem 0", background: "var(--lime)" }}><h3>Your skills gap</h3><p style={{ margin: 0 }}>Learning {topGap.map(([k, n]) => `${k} (opens ${n} more)`).join(", ")} would unlock the most opportunities.</p></div>}
        <h2 style={{ margin: "2.5rem 0 1.2rem" }}>Best matches</h2>
        {matches.map((m) => (
          <div className="match" key={m.id}>
            <div><h4><Link to={`/events/${m.id}`}>{m.title}</Link></h4>
              <div className="t-skills" style={{ margin: 0 }}>{m.have.map((k) => <span key={k} className="chip have">{k}</span>)}{m.missing.map((k) => <span key={k} className="chip miss">{k}</span>)}</div></div>
            <div><span className="pct">{m.pct}% match</span><div className="bar"><i style={{ width: `${m.pct}%` }} /></div></div>
          </div>
        ))}
      </div></section>
    </>
  );
};
export default Skills;

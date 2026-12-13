import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setQuery, setCategory } from "../redux/eventsSlice";
import Ticket from "./Ticket";

const steps = [
  ["Find it", "Search events, trainings and external programs."], ["Check the skills", "See which skills you have and which you lack."],
  ["Register", "Reserve a seat before it runs out."], ["Attend", "Your attendance is recorded at the event."],
  ["Grow", "Give feedback and follow your progress."],
];

const Home = () => {
  const dispatch = useDispatch(), navigate = useNavigate();
  const events = useSelector((s) => s.events.list);
  const query = useSelector((s) => s.events.query);
  const next = [...events].filter((e) => e.registered < e.capacity).sort((a, b) => a.date.localeCompare(b.date));
  const go = (e) => { e.preventDefault(); dispatch(setCategory("All")); navigate("/events"); };
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Grab a seat at your next <em>opportunity.</em></h1>
            <p className="lead">Workshops, trainings, career fairs and internships, matched to the skills you have and the ones you want.</p>
            <form className="search" onSubmit={go} role="search">
              <input value={query} onChange={(e) => dispatch(setQuery(e.target.value))} placeholder="Try “Python”, “internship” or “Figma”" aria-label="Search opportunities" />
              <button className="btn flame">Search</button>
            </form>
          </div>
          {next[0] && <Ticket event={next[0]} className="hero-ticket" />}
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><div><h2>Coming up</h2><p>Seats are limited. Tickets with a dark stub are almost gone.</p></div><Link to="/events" className="btn ghost">See all events</Link></div>
          <div className="grid3">{next.slice(1, 4).map((e) => <Ticket key={e.id} event={e} />)}</div>
        </div>
      </section>

      <section className="sec lime">
        <div className="wrap">
          <div className="sec-head"><div><h2>Not sure where to start? Check your skills.</h2><p>Tell us what you can already do. We show which opportunities fit you today and what to learn for the rest.</p></div><Link to="/skills" className="btn">Open My Skills</Link></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><h2>From first search to your own progress</h2></div>
          <div className="path">{steps.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
        </div>
      </section>
    </>
  );
};
export default Home;

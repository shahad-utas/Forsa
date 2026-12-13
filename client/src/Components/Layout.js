import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { fetchEvents } from "../redux/eventsSlice";
import { loadRegistrations, clearRegistrations } from "../redux/registrationsSlice";
import { setSkills } from "../redux/skillsSlice";

const links = [["/events", "Events"], ["/skills", "My Skills"], ["/dashboard", "Dashboard"], ["/record", "Record"], ["/clubs", "Clubs"], ["/about", "About"]];

const Layout = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const offline = useSelector((s) => s.events.offline);
  const uid = user?._id;
  const navLinks = user?.role === "organizer" ? [...links, ["/organizer", "Organizer"]] : links;
  const { pathname } = useLocation();
  useEffect(() => { dispatch(fetchEvents()); }, [dispatch]);
  useEffect(() => {
    if (!uid) return;
    dispatch(loadRegistrations(uid));
    dispatch(setSkills(user.skills || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, dispatch]);
  const signOut = () => { dispatch(logout()); dispatch(clearRegistrations()); dispatch(setSkills([])); };
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <header className="nav">
        <div className="wrap">
          <Link to="/" className="brand"><i />forsa</Link>
          <nav className="nav-links">
            {navLinks.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>)}
          </nav>
          <div className="nav-user">
            {user ? (<><Link to="/profile" className="nav-name">{user.name}</Link><button className="btn ghost sm" onClick={signOut}>Log out</button></>)
              : (<><Link to="/login" className="btn ghost sm">Log in</Link><Link to="/register" className="btn flame sm">Join</Link></>)}
          </div>
        </div>
      </header>
      {offline && <div className="notice">The server is offline, so you are seeing sample data and changes will not be saved. Start the server (npm start in the project root).</div>}
      <main><Outlet /></main>
      <footer className="footer">
        <div className="wrap"><Link to="/" className="brand"><i />forsa</Link><span>Student events, training and opportunities in one place.</span></div>
      </footer>
    </>
  );
};
export default Layout;

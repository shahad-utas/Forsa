import { useDispatch, useSelector } from "react-redux";
import { setQuery, setCategory, setSort, selectCategories, selectFilteredEvents } from "../redux/eventsSlice";
import { locateMe, locateByIp } from "../redux/locationSlice";
import Ticket from "./Ticket";

const Events = () => {
  const dispatch = useDispatch();
  const { query, category, sort } = useSelector((s) => s.events);
  const cats = useSelector(selectCategories);
  const list = useSelector(selectFilteredEvents);
  const { coords, source, label, status: locStatus, error: locError } = useSelector((s) => s.location);
  // "Nearest to me" asks the browser for permission the first time
  const changeSort = (v) => {
    if (v === "near" && !coords) dispatch(locateMe()).unwrap().then(() => dispatch(setSort("near"))).catch(() => {});
    else dispatch(setSort(v));
  };
  // approximate position from the internet connection, through our REST endpoint /location
  const useApprox = () => dispatch(locateByIp()).unwrap().then(() => dispatch(setSort("near"))).catch(() => {});
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Events & opportunities</h1><p className="muted">{list.length} available right now</p></div></div>
      <section className="sec"><div className="wrap">
        <div className="filters">
          <div className="search"><input value={query} onChange={(e) => dispatch(setQuery(e.target.value))} placeholder="Search by title, place or skill" aria-label="Search events" /></div>
          {cats.map((c) => <button key={c} className={`pill ${c === category ? "on" : ""}`} onClick={() => dispatch(setCategory(c))}>{c}</button>)}
          <select className="pill" value={sort} onChange={(e) => changeSort(e.target.value)} aria-label="Sort events">
            <option value="date">Soonest first</option><option value="seats">Most seats left</option><option value="near">Nearest to me</option>
          </select>
        </div>
        {coords && (
          <p className="muted" role="status">
            Distances are measured from {source === "ip" ? `your approximate location${label ? ` (${label})` : ""}, found from your internet connection` : "your current location"}.
            {source !== "ip" && <> <button type="button" className="btn ghost sm" onClick={useApprox}>Use approximate location instead</button></>}
          </p>
        )}
        {!coords && locStatus !== "loading" && <p className="muted"><button type="button" className="btn ghost sm" onClick={useApprox}>Use approximate location (from my internet connection)</button></p>}
        {locStatus === "loading" && <p className="muted" role="status">Finding your location…</p>}
        {locStatus === "failed" && <p className="err" role="alert">{locError}</p>}
        {list.length ? <div className="grid3">{list.map((e) => <Ticket key={e.id} event={e} />)}</div>
          : <div className="empty">No events match “{query}”. Clear the search or pick another category.</div>}
      </div></section>
    </>
  );
};
export default Events;

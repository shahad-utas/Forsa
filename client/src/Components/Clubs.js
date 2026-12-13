import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { CATEGORIES, toggleJoin, submitRequest, withdrawRequest, approveRequest, selectClubs } from "../redux/clubsSlice";

const Clubs = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const clubs = useSelector(selectClubs);
  const requests = useSelector((s) => s.clubs.requests);
  const [tab, setTab] = useState("directory");
  const [cat, setCat] = useState("All");
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: { category: CATEGORIES[0] } });

  const shown = clubs.filter((c) => cat === "All" || c.category === cat);
  const mine = user ? requests.filter((r) => r.founderId === user._id) : [];
  const onSubmit = (d) => {
    dispatch(submitRequest({
      name: d.name.trim(), category: d.category, purpose: d.purpose.trim(), activities: d.activities.trim(),
      advisor: d.advisor.trim(), members: Number(d.members), founder: user.name, founderId: user._id,
    }));
    reset(); setSent(true); setTab("requests");
  };

  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>Clubs</h1>
        <p className="muted">Find a club that fits your interests, or apply to found a new one and get it officially approved.</p>
      </div></div>
      <section className="sec"><div className="wrap">
        <div className="filters">
          {[["directory", "Club directory"], ["found", "Found a club"], ["requests", `My requests${mine.length ? ` (${mine.length})` : ""}`]].map(([k, l]) => (
            <button key={k} className={`pill ${tab === k ? "on" : ""}`} onClick={() => { setTab(k); setSent(false); }}>{l}</button>
          ))}
        </div>

        {tab === "directory" && (
          <>
            <div className="skill-pick" role="group" aria-label="Filter by category" style={{ margin: "1rem 0 1.5rem" }}>
              {["All", ...CATEGORIES].map((c) => <button key={c} className={`pill ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>{c}</button>)}
            </div>
            {shown.length ? (
              <div className="grid3">
                {shown.map((c) => (
                  <article className="box" key={c.id}>
                    <span className="t-type">{c.category}</span>
                    <h3>{c.name}</h3>
                    <p>{c.about}</p>
                    <p className="muted">President: {c.president} · {c.count} members</p>
                    {user
                      ? <button className={`btn sm ${c.isMember ? "done" : ""}`} onClick={() => dispatch(toggleJoin(c.id))}>{c.isMember ? "Member ✓ Leave" : "Join club"}</button>
                      : <Link to="/login" className="btn ghost sm">Log in to join</Link>}
                  </article>
                ))}
              </div>
            ) : <div className="empty">No clubs in this category yet. Be the first to <button className="pill" onClick={() => setTab("found")}>found one</button></div>}
          </>
        )}

        {tab === "found" && (
          user ? (
            <form className="box tm-form" onSubmit={handleSubmit(onSubmit)} noValidate style={{ marginTop: "1.5rem", maxWidth: 680 }}>
              <h3>Apply to found a new club</h3>
              <p className="muted">The student affairs office reviews every request. Once approved, your club appears in the directory.</p>
              <label htmlFor="cl-name">Club name</label>
              <input id="cl-name" {...register("name", { required: "Enter a club name" })} />
              {errors.name && <span className="err">{errors.name.message}</span>}
              <label htmlFor="cl-cat">Category</label>
              <select id="cl-cat" {...register("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
              <label htmlFor="cl-purpose">Purpose and goals</label>
              <textarea id="cl-purpose" rows={3} {...register("purpose", { required: "Describe the purpose of the club", minLength: { value: 20, message: "Please write at least 20 characters" } })} />
              {errors.purpose && <span className="err">{errors.purpose.message}</span>}
              <label htmlFor="cl-act">Planned activities</label>
              <textarea id="cl-act" rows={3} {...register("activities", { required: "List the activities you plan" })} />
              {errors.activities && <span className="err">{errors.activities.message}</span>}
              <label htmlFor="cl-adv">Faculty advisor</label>
              <input id="cl-adv" {...register("advisor", { required: "Enter the name of a faculty advisor" })} />
              {errors.advisor && <span className="err">{errors.advisor.message}</span>}
              <label htmlFor="cl-mem">Founding members (minimum 5)</label>
              <input id="cl-mem" type="number" {...register("members", { required: "Enter the number of founding members", min: { value: 5, message: "A club needs at least 5 founding members" } })} />
              {errors.members && <span className="err">{errors.members.message}</span>}
              <button className="btn flame" style={{ marginTop: "1.2rem" }}>Submit request</button>
            </form>
          ) : <div className="empty" style={{ marginTop: "1.5rem" }}><Link to="/login">Log in</Link> to apply to found a club.</div>
        )}

        {tab === "requests" && (
          <div style={{ marginTop: "1.5rem" }}>
            {sent && <div className="box" style={{ background: "var(--lime)", marginBottom: "1.5rem" }}>Your request was submitted and is waiting for review.</div>}
            {!user && <div className="empty"><Link to="/login">Log in</Link> to see your requests.</div>}
            {user && mine.length === 0 && <div className="empty">You have not applied to found a club yet.</div>}
            {mine.map((r) => (
              <div className="row" key={r.id}>
                <div>
                  <b>{r.name}</b>
                  <div className="muted">{r.category} · advisor {r.advisor} · {r.members} founding members · {new Date(r.submittedAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</div>
                </div>
                <div style={{ display: "flex", gap: ".6rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`chip ${r.status === "Approved" ? "have" : ""}`}>{r.status === "Approved" ? "Approved ✓" : "Pending review"}</span>
                  {r.status === "Pending" && <>
                    <button className="btn ghost sm" onClick={() => dispatch(approveRequest(r.id))}>Approve (admin demo)</button>
                    <button className="btn ghost sm" onClick={() => dispatch(withdrawRequest(r.id))}>Withdraw</button>
                  </>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div></section>
    </>
  );
};
export default Clubs;

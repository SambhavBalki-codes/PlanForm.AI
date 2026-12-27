import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL, useAuth } from "../context/AuthContext";

const url = `${API_URL}/api/analyses`;
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-");

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [savingRename, setSavingRename] = useState(false);

  useEffect(() => {
    axios.get(url, auth())
      .then(({ data }) => setItems(data.analyses))
      .catch(() => setError("Could not load your saved plans."));
  }, []);

  const open = async (id) => {
    try {
      const { data } = await axios.get(`${url}/${id}`, auth());
      const { result, imageUrl } = data.analysis;
      result.parsedLayout.coordinateImagePath = "";
      navigate("/results", { state: { result, image: imageUrl, saved: true, name: data.analysis.name } });
    } catch {
      setError("Could not open this plan.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this plan permanently?")) return;
    try {
      await axios.delete(`${url}/${id}`, auth());
      setItems((list) => list.filter((a) => a._id !== id));
    } catch {
      setError("Could not delete this plan.");
    }
  };

  const rename = async (id) => {
    const name = editName.trim();
    if (!name) {
      setError("Enter a name for this plan.");
      return;
    }

    setSavingRename(true);
    try {
      const { data } = await axios.patch(`${url}/${id}`, { name }, auth());
      setItems((list) => list.map((item) => item._id === id ? { ...item, name: data.analysis.name } : item));
      setEditingId(null);
      setEditName("");
      setError("");
    } catch {
      setError("Could not rename this plan. Please try again.");
    } finally {
      setSavingRename(false);
    }
  };

  const shown = items?.filter((a) => String(a.name || "").toLowerCase().includes(query.trim().toLowerCase()));
  const stats = [
    ["Saved plans", items?.length ?? "-"],
    ["Last saved", day(items?.[0]?.createdAt)],
    ["Member since", day(user.createdAt)],
  ];
  const card = "rounded-2xl border border-slate-700 bg-slate-900/80 shadow-lg shadow-black/10";

  return (
    <div className="mx-auto min-h-screen min-w-0 max-w-7xl px-4 pb-16 pt-28 text-white sm:px-6 sm:pt-32">
      <header className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Account overview</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight">Your workspace</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-400">Manage your account and pick up where you left off with your saved plans.</p>
      </header>

      <section className={`${card} relative overflow-hidden`}>
        <div className="relative h-20 overflow-hidden bg-gradient-to-r from-[#101b45] via-[#142a50] to-[#11182f]">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_110%,rgba(79,70,229,0.32),transparent_55%),radial-gradient(ellipse_at_86%_-20%,rgba(34,211,238,0.16),transparent_50%)]" />
          <div aria-hidden="true" className="absolute -left-10 -top-20 h-44 w-44 rounded-full border border-indigo-300/15" />
          <div aria-hidden="true" className="absolute -left-2 -top-16 h-36 w-36 rounded-full border border-blue-300/10" />
          <div aria-hidden="true" className="absolute -right-12 -top-24 h-56 w-56 rounded-full border border-cyan-300/10" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 p-5 sm:p-7">
          <div className="flex min-w-0 items-center gap-4">
            <img src={user.picture} alt="" referrerPolicy="no-referrer" className="-mt-10 h-16 w-16 shrink-0 rounded-2xl border border-white/10 bg-slate-800 object-cover ring-4 ring-[#0b1220] sm:-mt-12 sm:h-20 sm:w-20" />
            <div className="min-w-0">
              <h2 className="truncate text-xl sm:text-2xl font-semibold">{user.name}</h2>
              <p className="mt-1 break-all text-sm text-slate-400">{user.email}</p>
              <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-indigo-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Signed in with Google
              </p>
            </div>
          </div>
          <button onClick={logout} className="self-start sm:self-center rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-rose-400/50 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
            Sign out
          </button>
        </div>
      </section>

      <section aria-label="Plan statistics" className="mt-5 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className={`${card} p-5 sm:p-6 transition hover:border-indigo-500/40`}>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">{label}</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight">Saved plans</h2>
              {items && <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-200">{items.length}</span>}
            </div>
            <p className="mt-1 text-sm text-slate-400">Your recent floor plan analyses, all in one place.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search saved plans</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-slate-400" strokeWidth="1.8">
                <circle cx="10.8" cy="10.8" r="6.3" />
                <path d="m15.5 15.5 4 4" strokeLinecap="round" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search plans"
                className="h-11 w-full rounded-lg border border-slate-700 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
              />
            </label>
            <Link to="/analyze" className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2.5 text-sm font-semibold shadow-lg shadow-indigo-950/40 transition hover:from-indigo-400 hover:to-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
              New analysis
            </Link>
          </div>
        </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
      {!items && !error && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading saved plans">
          {[0, 1, 2].map((item) => (
            <div key={item} className={`${card} animate-pulse p-4`}>
              <div className="aspect-[4/3] rounded-xl bg-slate-800" />
              <div className="mt-4 h-4 w-2/3 rounded bg-slate-800" />
              <div className="mt-2 h-3 w-1/3 rounded bg-slate-800" />
            </div>
          ))}
        </div>
      )}

      {items?.length === 0 && (
        <div className={`${card} px-6 py-14 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-current" strokeWidth="1.6">
              <path d="M4 5.5h16v13H4zM8 9h8M8 12h5M8 15h3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h3 className="mt-4 text-lg font-semibold">No saved plans yet</h3>
          <p className="mt-1 text-sm text-slate-400">Start an analysis and save it here for quick access later.</p>
          <Link to="/analyze" className="mt-5 inline-flex rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-2.5 text-sm font-semibold transition hover:from-indigo-400 hover:to-blue-400">
            Analyze your first plan
          </Link>
        </div>
      )}
      {items?.length > 0 && shown.length === 0 && (
        <div className={`${card} px-6 py-10 text-center`}>
          <p className="font-medium text-slate-200">No plans match “{query}”</p>
          <p className="mt-1 text-sm text-slate-400">Try a different name or clear your search.</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown?.map((a) => (
          <article key={a._id} className={`${card} group overflow-hidden p-3.5 transition duration-200 hover:-translate-y-1 hover:border-indigo-400/50 hover:shadow-xl hover:shadow-indigo-950/20`}>
            <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#020617]">
              <img src={a.imageUrl} alt={`${a.name} floor plan`} className="aspect-[4/3] w-full object-contain transition duration-300 group-hover:scale-[1.02]" />
            </div>
            <div className="px-1 pt-4">
              {editingId === a._id ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    rename(a._id);
                  }}
                >
                  <label htmlFor={`rename-${a._id}`} className="sr-only">Plan name</label>
                  <input
                    id={`rename-${a._id}`}
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setEditingId(null);
                        setEditName("");
                      }
                    }}
                    maxLength={100}
                    autoFocus
                    className="w-full rounded-lg border border-indigo-400/50 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                  <div className="mt-3 flex gap-2">
                    <button type="submit" disabled={savingRename} className="flex-1 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 py-2 text-sm font-semibold transition hover:from-indigo-400 hover:to-blue-400 disabled:cursor-wait disabled:opacity-60">
                      {savingRename ? "Saving..." : "Save name"}
                    </button>
                    <button type="button" disabled={savingRename} onClick={() => { setEditingId(null); setEditName(""); }} className="rounded-lg border border-slate-700 px-3 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-60">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 truncate font-semibold text-slate-100" title={a.name}>{a.name}</h3>
                    <span className="shrink-0 rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-400">{day(a.createdAt)}</span>
                  </div>
                  <div className="mt-4 flex gap-3 border-t border-slate-700/80 pt-4">
                    <button onClick={() => open(a._id)} className="flex-1 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 py-2.5 text-sm font-semibold transition hover:from-indigo-400 hover:to-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">Open report</button>
                    <button
                      onClick={() => { setEditingId(a._id); setEditName(a.name); setError(""); }}
                      aria-label={`Rename ${a.name}`}
                      title="Rename plan"
                      className="rounded-lg border border-slate-700 px-3 text-slate-300 transition hover:border-indigo-400/50 hover:bg-indigo-500/10 hover:text-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6">
                        <path d="m12.8 3.2 4 4M3 17l3.6-.8L16.4 6.4a1.7 1.7 0 0 0-2.4-2.4L4.2 13.8 3 17Z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button onClick={() => remove(a._id)} className="rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50">Delete</button>
                  </div>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      </section>
    </div>
  );
}

export default ProfilePage;
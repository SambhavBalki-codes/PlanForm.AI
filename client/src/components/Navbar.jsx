import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [["Home", "/"], ["Analyze", "/analyze"], ["About", "/about"], ["Team", "/team"]];

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const closeOnEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-white/10 bg-[#020617]/90 text-white shadow-[0_8px_24px_rgba(0,0,0,0.32)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
        <Link to="/" className="rounded-sm text-xl font-semibold tracking-tight bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
          PlanForm.AI
        </Link>

        <nav aria-label="Primary navigation" className="flex gap-6 text-sm font-medium sm:gap-10">
          {links.map(([name, path]) => (
            <NavLink key={path} to={path} className={({ isActive }) => `border-b-2 pb-1.5 transition-colors focus-visible:outline-none focus-visible:text-white ${isActive ? "border-indigo-400 text-white" : "border-transparent text-zinc-400 hover:text-white"}`}>
              {name}
            </NavLink>
          ))}
        </nav>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="relative" ref={menuRef}>
              <button onClick={() => setOpen(!open)} aria-label="Account menu" aria-expanded={open} aria-controls={open ? "account-menu" : undefined} className="block rounded-full ring-2 ring-indigo-500/50 transition hover:ring-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
                <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full" />
              </button>

              {open && (
                <div id="account-menu" className="absolute right-0 mt-3 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-indigo-400/20 bg-[#0b1120] shadow-2xl shadow-black/50">
                  <div className="h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400" />
                  <div className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-12 w-12 rounded-xl border border-white/10 object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{user.name}</p>
                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>
                    <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      Signed in with Google
                    </p>
                    <Link to="/profile" onClick={() => setOpen(false)} className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm text-slate-200 transition hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">
                      <span>
                        <span className="block font-medium">My profile</span>
                        <span className="mt-0.5 block text-xs text-slate-400">View your account and saved plans</span>
                      </span>
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="ml-2 h-4 w-4 shrink-0 fill-none stroke-current text-indigo-300" strokeWidth="1.7">
                        <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <button onClick={logout} className="rounded-lg border border-rose-400/40 px-4 py-2 text-sm text-rose-300 transition-colors hover:border-rose-400/70 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400">
              Sign out
            </button>
          </div>
        ) : (
          <Link to="/login" className="rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-2 text-sm font-medium shadow-md shadow-indigo-950/40 transition hover:from-indigo-400 hover:to-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
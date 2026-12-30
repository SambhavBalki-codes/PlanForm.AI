import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { motion as Motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import Home from "../assets/Home.webp";

function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState("");

  // Once signed in, go back to the page the user wanted
  if (user) return <Navigate to={location.state?.from || "/analyze"} replace />;

  return (
    <main className="min-h-screen px-5 pb-14 pt-28 text-white sm:px-6 sm:pt-32">
      <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-14">
        <Motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto w-full max-w-lg"
        >
          <p className="text-sm font-medium text-indigo-300">PlanForm.AI workspace</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Sign in to{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              PlanForm.AI
            </span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-zinc-400">
            Sign in to analyze floor plans, explore 3D models, and return to your saved reports.
          </p>

          <Motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="mt-8 rounded-2xl border border-white/10 bg-slate-900/80 p-5 shadow-xl shadow-black/20 sm:p-6"
          >
            <h2 className="text-lg font-semibold">Continue with Google</h2>
            <p className="mt-1 text-sm text-zinc-400">Use your Google account to securely access your workspace.</p>
            <div className="mt-5">
              <GoogleLogin
                onSuccess={({ credential }) => {
                  setError("");
                  login(credential).catch((err) =>
                    setError(
                      err.response
                        ? "Sign-in failed. Please try again."
                        : "Server is waking up. Please try again in a minute.",
                    ),
                  );
                }}
                onError={() => setError("Google sign-in failed.")}
              />
            </div>

            {error && <p role="alert" className="mt-4 text-sm text-rose-400">{error}</p>}
          </Motion.div>
          <p className="mt-4 text-sm text-zinc-500">Your saved plans and reports stay linked to your account.</p>
        </Motion.section>

        <Motion.section
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          aria-label="Floor plan preview"
          className="relative mx-auto w-full max-w-2xl"
        >
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-2xl shadow-indigo-950/30 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-medium text-white">Floor plan visualization</h2>
                <p className="mt-1 text-sm text-zinc-400">Turn a 2D plan into a clearer view of your project.</p>
              </div>
              <span className="ml-3 shrink-0 rounded-md border border-indigo-400/30 px-2.5 py-1 text-xs font-medium text-indigo-200">
                3D preview
              </span>
            </div>
            <Motion.div whileHover={{ scale: 1.025 }} transition={{ duration: 0.25 }} className="relative flex min-h-64 items-center justify-center sm:min-h-80">
              <div aria-hidden="true" className="absolute h-3/4 w-3/4 rounded-full bg-indigo-500/15 blur-3xl" />
              <img
                src={Home}
                alt="3D floor plan visualization"
                className="relative w-full max-w-[520px] object-contain drop-shadow-[0_0_45px_rgba(99,102,241,0.35)]"
              />
            </Motion.div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-sm text-zinc-400">
              <span>Structural analysis</span>
              <span>Material insights</span>
              <span>Saved reports</span>
            </div>
          </div>
        </Motion.section>
      </div>
    </main>
  );
}

export default LoginPage;
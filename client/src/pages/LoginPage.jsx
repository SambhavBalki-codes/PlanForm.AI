import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState("");

  // Once signed in, go back to the page the user wanted
  if (user) return <Navigate to={location.state?.from || "/analyze"} replace />;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 text-white px-6">
      <h1 className="text-4xl font-semibold">Sign in to PlanForm.AI</h1>
      <p className="text-zinc-400">
        Sign in to analyze and save your floor plans
      </p>

      <GoogleLogin
        onSuccess={({ credential }) =>
          login(credential).catch(() =>
            setError("Sign-in failed. Please try again."),
          )
        }
        onError={() => setError("Google sign-in failed.")}
      />

      {error && <p className="text-rose-400">{error}</p>}
    </div>
  );
}

export default LoginPage;

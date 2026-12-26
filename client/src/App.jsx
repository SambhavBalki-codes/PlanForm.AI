import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import Layout from "./layout";
import HomePage from "./pages/HomePage";
import UploadPage from "./pages/UploadPage";
import { lazy, Suspense } from "react";
const ResultsPage = lazy(() => import("./pages/ResultsPage"));
import AboutUs from "./pages/AboutUs";
import LoginPage from "./pages/LoginPage";
import TeamPage from "./pages/TeamPage";
import ProfilePage from "./pages/ProfilePage";
import { useAuth } from "./context/AuthContext";

function RequireLogin() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route element={<RequireLogin />}>
          <Route path="/analyze" element={<UploadPage />} />
          <Route path="/results" element={<Suspense fallback={<p className="pt-32 text-center text-white">Loading report</p>}><ResultsPage /></Suspense>} />
<Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;

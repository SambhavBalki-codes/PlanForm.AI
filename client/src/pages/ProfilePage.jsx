import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL, useAuth } from "../context/AuthContext";

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const config = { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } };
  const url = `${API_URL}/api/analyses`;

  useEffect(() => {
    axios
      .get(url, config)
      .then(({ data }) => setItems(data.analyses))
      .catch(() => setError("Could not load your saved plans."));
  }, []);

  const open = async (id) => {
    const { data } = await axios.get(`${url}/${id}`, config);
    const { result, imageUrl } = data.analysis;
    result.parsedLayout.coordinateImagePath = "";
    navigate("/results", { state: { result, image: imageUrl, saved: true } });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    await axios.delete(`${url}/${id}`, config);
    setItems((list) => list.filter((a) => a._id !== id));
  };

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-6 pt-28 text-white">
      <div className="flex items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-semibold">{user.name}</h1>
          <p className="text-zinc-400">{user.email}</p>
        </div>
        <button onClick={logout} className="rounded-lg border border-rose-400 px-4 py-2 text-rose-300">
          Sign out
        </button>
      </div>

      {error && <p className="text-rose-400">{error}</p>}
      {!items && !error && <p>Loading</p>}
      {items?.length === 0 && <p className="text-zinc-400">No saved plans yet.</p>}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((a) => (
          <div key={a._id} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <img src={a.imageUrl} alt={a.name} className="h-48 w-full rounded-lg bg-white object-contain" />
            <h2 className="mt-3 font-semibold">{a.name}</h2>
            <p className="text-sm text-zinc-400">{new Date(a.createdAt).toLocaleDateString()}</p>
            <div className="mt-3 flex gap-3">
              <button onClick={() => open(a._id)} className="rounded-lg bg-indigo-600 px-4 py-2">Open</button>
              <button onClick={() => remove(a._id)} className="px-4 py-2 text-rose-300">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProfilePage;
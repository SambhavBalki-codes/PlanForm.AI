import { useState } from "react";
import axios from "axios";
import { API_URL } from "../context/AuthContext";

function SaveAnalysis({ result, image }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("idle");

  const save = async () => {
    setStatus("saving");
    try {
      const blob = await (await fetch(image)).blob();
      const form = new FormData();
      form.append("image", blob, "floorplan");
      form.append("name", name);
      form.append("result", JSON.stringify(result));
      await axios.post(`${API_URL}/api/analyses`, form, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="mb-6 flex flex-col items-stretch gap-3 sm:mb-8 sm:flex-row sm:items-center">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name this plan (optional)"
        className="h-11 min-w-0 w-full rounded-lg border border-slate-600 bg-slate-800 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 sm:max-w-sm"
      />
      <button
        onClick={save}
        disabled={status === "saving" || status === "saved"}
        className="h-11 rounded-lg bg-indigo-600 px-5 text-sm font-semibold transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:opacity-60 sm:w-auto"
      >
        {status === "saving" ? "Saving" : status === "saved" ? "Saved" : "Save to profile"}
      </button>
      {status === "error" && <span className="text-rose-400">Could not save. Try again.</span>}
    </div>
  );
}

export default SaveAnalysis;
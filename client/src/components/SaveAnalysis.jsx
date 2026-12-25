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
    <div className="mb-8 flex flex-wrap items-center gap-3">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name this plan (optional)"
        className="rounded-lg bg-slate-800 border border-slate-600 px-4 py-2"
      />
      <button
        onClick={save}
        disabled={status === "saving" || status === "saved"}
        className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold disabled:opacity-60"
      >
        {status === "saving" ? "Saving" : status === "saved" ? "Saved" : "Save to profile"}
      </button>
      {status === "error" && <span className="text-rose-400">Could not save. Try again.</span>}
    </div>
  );
}

export default SaveAnalysis;
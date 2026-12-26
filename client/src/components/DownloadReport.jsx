import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function DownloadReport({ chain, ...props }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const { downloadReport } = await import("../utils/downloadReport");
      await downloadReport({ ...props, author: user?.name, chain: chain.current });
    } catch (error) {
      console.error(error);
      alert("Could not create the PDF. Please try again.");
    }
    setBusy(false);
  };

  return (
    <button onClick={download} disabled={busy} className="fixed bottom-6 left-6 z-50 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-700 disabled:opacity-60">
      {busy ? "Preparing PDF" : "Download PDF"}
    </button>
  );
}

export default DownloadReport;
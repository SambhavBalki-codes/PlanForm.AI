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
    <button onClick={download} disabled={busy} className="fixed bottom-4 left-3 z-50 rounded-full bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-60 sm:bottom-6 sm:left-6 sm:px-5 sm:py-3 sm:text-sm">
      {busy ? "Preparing PDF" : "Download PDF"}
    </button>
  );
}

export default DownloadReport;
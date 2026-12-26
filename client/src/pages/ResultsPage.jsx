import DownloadReport from "../components/DownloadReport";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LayoutViewer from "../components/LayoutViewer";
import ModelViewer from "../components/ModelViewer";
import MaterialPanel from "../components/MaterialPanel";
import ExplanationPanel from "../components/ExplanationPanel";
import TradeOff from "../components/TradeOff";
import { BlueprintRegistry } from "../components/stellar";
import ChatbotWidget from "../components/ChatBotWidget";
import SaveAnalysis from "../components/SaveAnalysis";

const tabs = ["Layout", "3D", "Materials", "Report", "Blockchain"];
const panelClass = "bg-slate-800/60 border border-slate-700 rounded-2xl p-6 shadow-lg";

function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const chainRef = useRef(null);
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const tabRefs = useRef([]);

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  const result = location.state?.result;
  const image = location.state?.image;

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-black text-white pt-24">
        <h2 className="text-2xl font-semibold mb-6">No results found</h2>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-emerald-400 text-black font-semibold rounded-lg hover:scale-105 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  const { parsedLayout, recommendations, aiExplanation } = result;

  const walls = parsedLayout?.wallSegments || [];
  const xs = walls.flatMap((w) => [w.x1, w.x2]);
  const ys = walls.flatMap((w) => [w.y1, w.y2]);
  // Assumes 1 pixel = 0.02 m and 3 m high walls
  const floorM2 = walls.length ? (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) * 0.0004 : 0;
  const totalCost = (recommendations || []).reduce((sum, r) => {
    const rate = r.rankedOptions?.[0]?.cost || 0;
    if (r.element.endsWith("_wall")) return sum + r.span * 3 * rate;
    if (r.element === "slab") return sum + floorM2 * rate;
    return sum;
  }, 0);
  const analysisResults = {
    totalCost: Math.round(totalCost),
    totalArea: Math.round(floorM2 * 10.7639),
    materials: recommendations,
  };
  const panels = {
    Layout: (
      <div className={panelClass}>
        <LayoutViewer
          parsedLayout={parsedLayout}
          image={image}
          coordinateImagePath={parsedLayout.coordinateImagePath}
        />
      </div>
    ),
    "3D": (
      <div className={panelClass}>
        <ModelViewer
          wallSegments={parsedLayout.wallSegments}
          roomPolygons={parsedLayout.roomPolygons}
          doorsData={parsedLayout.doorsData}
          windowsData={parsedLayout.windowsData}
          openingsData={parsedLayout.openingsData}
        />
      </div>
    ),
    Materials: (
      <div className="space-y-8">
        <div className={panelClass}>
          <MaterialPanel recommendations={recommendations} />
        </div>
        <div className={panelClass}>
          <TradeOff recommendations={recommendations} />
        </div>
      </div>
    ),
    Report: (
      <div className={panelClass}>
        <ExplanationPanel aiExplanation={aiExplanation} />
      </div>
    ),
    Blockchain: (
      <div className={panelClass}>
        <BlueprintRegistry onRegistered={(r) => (chainRef.current = r)}
          analysisResults={analysisResults}
          projectName={`Floor Plan - ${new Date().toLocaleDateString()}`}
        />
      </div>
    ),
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    setActiveTab(tabs[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-black text-white pt-24">
      {/* PAGE CONTAINER */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Analysis Results
            </h1>
            <p className="text-gray-400 mt-2">
              Structural intelligence report generated successfully
            </p>
          </div>

          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-emerald-400 text-black font-semibold rounded-xl hover:bg-emerald-300 transition"
          >
            Analyze Another Plan
          </button>
        </div>

        {/* CONTENT */}
        {!location.state?.saved && <SaveAnalysis result={result} image={image} />}
        <div role="tablist" aria-label="Analysis results" className="flex gap-1 overflow-x-auto border-b border-slate-700">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              ref={(element) => { tabRefs.current[index] = element; }}
              id={`results-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`results-panel-${index}`}
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => setActiveTab(tab)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400 ${
                activeTab === tab
                  ? "border-emerald-400 text-emerald-300"
                  : "border-transparent text-gray-400 hover:border-slate-500 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {tabs.map((tab, index) => (
          <div
            key={tab}
            id={`results-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`results-tab-${index}`}
            tabIndex={0}
            hidden={activeTab !== tab}
            className="mt-6 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {activeTab === tab && panels[tab]}
          </div>
        ))}

        <DownloadReport result={result} image={image} analysis={analysisResults} name={location.state?.name} chain={chainRef} />
          <ChatbotWidget
          aiExplanation={aiExplanation}
          recommendations={recommendations}
          parsedLayout={parsedLayout}
        />
      </div>
    </div>
  );
}

export default ResultsPage;

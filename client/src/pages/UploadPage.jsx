import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import { analyzeFloorPlanWithProgress } from "../services/api";

function UploadPage() {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [statusMessage, setStatusMessage] = useState(
    "Waiting for server updates...",
  );
  const [canRetry, setCanRetry] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const abortControllerRef = useRef(null);

  const processingSteps = useMemo(
    () => [
      { key: "preparing_image", label: "Preparing image" },
      { key: "parsing_2d_layout", label: "Parsing 2D layout" },
      {
        key: "detecting_structural_geometry",
        label: "Detecting structural geometry",
      },
      { key: "estimating_materials", label: "Estimating materials" },
      { key: "evaluating_tradeoffs", label: "Evaluating trade-offs" },
      { key: "generating_final_report", label: "Generating final report" },
    ],
    [],
  );

  const stepKeyToIndex = useMemo(
    () =>
      processingSteps.reduce((acc, step, index) => {
        acc[step.key] = index;
        return acc;
      }, {}),
    [processingSteps],
  );
  const progressPercent = Math.round(
    ((completedSteps.length +
      (activeStep >= 0 && !completedSteps.includes(activeStep) ? 0.5 : 0)) /
      processingSteps.length) *
      100,
  );

  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleCancelAnalysis = () => {
    if (!abortControllerRef.current) return;
    setStatusMessage("Canceling analysis...");
    abortControllerRef.current.abort();
  };

  const handleAnalyze = async () => {
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let shouldResetStatus = true;

    try {
      setLoading(true);
      setActiveStep(0);
      setCompletedSteps([]);
      setErrorMessage("");
      setCanRetry(false);
      setStatusMessage("Connecting to analysis pipeline...");

      const data = await analyzeFloorPlanWithProgress(imageFile, {
        signal: controller.signal,
        onEvent: (event) => {
          if (!event) return;

          if (event.message) {
            setStatusMessage(event.message);
          }

          const indexFromKey =
            typeof event.stepKey === "string"
              ? stepKeyToIndex[event.stepKey]
              : undefined;
          const resolvedStepIndex =
            typeof event.stepIndex === "number"
              ? event.stepIndex
              : indexFromKey;

          if (
            event.type === "step_started" &&
            typeof resolvedStepIndex === "number"
          ) {
            setActiveStep(resolvedStepIndex);
          }

          if (
            event.type === "step_completed" &&
            typeof resolvedStepIndex === "number"
          ) {
            setCompletedSteps((prev) =>
              prev.includes(resolvedStepIndex)
                ? prev
                : [...prev, resolvedStepIndex],
            );
            setActiveStep((prev) =>
              prev === resolvedStepIndex &&
              resolvedStepIndex < processingSteps.length - 1
                ? resolvedStepIndex + 1
                : prev,
            );
          }

          if (event.type === "mode_changed" && event.mode === "fallback") {
            setActiveStep(0);
          }

          if (event.type === "completed") {
            setCompletedSteps(processingSteps.map((_, index) => index));
            setActiveStep(processingSteps.length - 1);
            setStatusMessage("Analysis complete. Opening your results...");
          }
        },
      });

      navigate("/results", { state: { result: data, image: await new Promise((done) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsDataURL(imageFile); }) } });
    } catch (error) {
      console.error("Analyze Error:", error);

      if (error?.name === "AbortError" || error?.code === "ERR_CANCELED") {
        shouldResetStatus = false;
        setStatusMessage("Analysis canceled.");
        setErrorMessage("Analysis canceled. You can retry anytime.");
        setCanRetry(Boolean(imageFile));
      } else {
        shouldResetStatus = false;
        setStatusMessage("Analysis failed.");
        setErrorMessage(error.limit ? error.message : "Failed to analyze floor plan. Please retry.");
        setCanRetry(Boolean(imageFile));
      }
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
      setActiveStep(-1);
      setCompletedSteps([]);
      if (shouldResetStatus) {
        setStatusMessage("Waiting for server updates...");
      }
    }
  };

  return (
    <div className="flex min-h-screen justify-center bg-gradient-to-br from-[#0b0f19] via-[#0f172a] to-[#020617] px-4 pb-8 pt-24 sm:px-6 sm:pb-6">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-5 max-w-2xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight bg-gradient-to-r from-indigo-400 to-blue-500 bg-clip-text text-transparent sm:text-4xl">
            Analyze Floor Plan
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-400 sm:text-base">
            Upload your layout and let AI generate structural insights instantly
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur-2xl transition-all duration-300 sm:rounded-3xl sm:p-6">
          <div className={loading ? "grid items-start gap-6 md:grid-cols-2" : "mx-auto max-w-3xl"}>
            <div className="min-w-0">
              <div className={loading ? "pointer-events-none" : ""}><ImageUploader
                image={image}
                setImage={setImage}
                setImageFile={setImageFile}
              /></div>

              {/* Button */}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !imageFile}
                  className={`w-full rounded-xl py-3 text-base font-semibold transition-all duration-300 sm:text-lg
                ${
                  loading || !imageFile
                    ? "bg-zinc-700 text-zinc-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-indigo-500 to-blue-500 text-white hover:from-indigo-600 hover:to-blue-600 shadow-lg hover:scale-[1.02]"
                }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                      Analyzing floor plan...
                    </span>
                  ) : canRetry ? (
                    "Retry Analysis"
                  ) : (
                    "Analyze Floor Plan"
                  )}
                </button>

                <button
                  onClick={handleCancelAnalysis}
                  disabled={!loading}
                  className={`w-full rounded-xl py-3 text-base font-semibold transition-all duration-300 sm:max-w-[210px] sm:text-lg ${
                    loading
                      ? "border border-rose-300/70 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                      : "border border-zinc-700 bg-zinc-800/60 text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  Cancel Analysis
                </button>
              </div>

              {errorMessage && !loading && (
                <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                  {errorMessage}
                </p>
              )}
            </div>

            {loading && (
              <section aria-label="Floor plan analysis progress" className="min-w-0 rounded-2xl border border-slate-700 bg-slate-950/60 p-4 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Analyzing your floor plan</h2>
                  <p role="status" aria-live="polite" className="mt-1 text-sm text-slate-400">{statusMessage}</p><p className="mt-2 text-xs leading-5 text-cyan-300 sm:text-sm">Processing usually takes 40-45 seconds. The first run may take longer while the server wakes up.</p>
                </div>
                <span className="shrink-0 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-2 py-1.5 text-[11px] font-medium text-indigo-200 sm:px-3 sm:text-xs">
                  Step {Math.max(activeStep + 1, 1)} of {processingSteps.length}
                </span>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                  <span>Overall progress</span>
                  <span>{progressPercent}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Analysis progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercent}
                  className="h-2 overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2 xl:grid-cols-2">
                {processingSteps.map((step, index) => {
                  const isCompleted = completedSteps.includes(index);
                  const isActive = index === activeStep;

                  return (
                    <div
                      key={step.key}
                      aria-current={isActive ? "step" : undefined}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-300 ${
                        isCompleted
                          ? "border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-100"
                          : isActive
                            ? "border-cyan-400/40 bg-cyan-400/[0.08] text-white"
                            : "border-slate-800 bg-slate-900/50 text-slate-400"
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          isCompleted
                            ? "bg-emerald-400/15 text-emerald-300"
                            : isActive
                              ? "bg-cyan-400/15 text-cyan-200"
                              : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </span>
                      <p className="min-w-0 flex-1 text-sm font-medium leading-snug">{step.label}</p>
                      {isActive && <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-cyan-300" />}
                    </div>
                  );
                })}
              </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadPage;

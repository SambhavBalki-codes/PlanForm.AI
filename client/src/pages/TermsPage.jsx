const sections = [
  ["Estimates only", "Results, including wall detection, materials, costs, areas and AI explanations, are automated estimates and may be wrong. They are not engineering advice. Have a qualified engineer check them before any construction decision."],
  ["Your uploads", "Upload only floor plans that you have the right to use."],
  ["Fair use", "Do not misuse the app, overload it or try to access other people's data."],
  ["Availability", "This is a student project provided as it is. It may be slow, change or stop working, and saved data may be lost."],
  ["Blockchain", "Records are stored on Stellar testnet for demonstration only. They are public and may be erased when the test network is reset."],
];

function TermsPage() {
  return (
    <main className="min-h-screen px-4 pt-28 pb-16 text-white sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            PlanForm.AI <span className="text-slate-600">/</span> Terms
          </p>
          <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            Terms of Service
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-400">
            Important notes about using PlanForm.AI, its automated estimates,
            and its demonstration features.
          </p>
        </header>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/10">
          {sections.map(([title, text], index) => (
            <section
              key={title}
              className="grid gap-2 border-b border-white/10 px-4 py-5 last:border-b-0 sm:grid-cols-[3rem_1fr] sm:gap-5 sm:px-8"
            >
              <span
                aria-hidden="true"
                className="pt-1 font-mono text-sm text-indigo-300"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="mb-2 text-lg font-semibold">{title}</h2>
                <p className="text-sm leading-6 text-slate-400">{text}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

export default TermsPage;
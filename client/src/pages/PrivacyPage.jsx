const sections = [
  ["What we collect", "Your name, email address and profile picture from Google sign-in, and the floor plan images you upload."],
  ["How we use it", "To sign you in, analyze your floor plans and show your results. We do not sell your data."],
  ["Services we use", "Render and Vercel host the app, MongoDB stores accounts and saved results, Cloudinary stores saved images, and Groq generates AI explanations and chat replies from your analysis."],
  ["Storage and deletion", "Images and results are added to your profile only when you save them, and you can delete them there. Temporary copies of uploads may stay on our server until it restarts."],
  ["Blockchain", "If you choose to store a blueprint on Stellar testnet, that record is public and cannot be deleted by us."],
];

function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 pt-28 pb-16 text-white sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            PlanForm.AI <span className="text-slate-600">/</span> Privacy
          </p>
          <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
            Privacy Policy
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-400">
            A straightforward overview of the information used by PlanForm.AI
            and how it is handled.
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

        <p className="mt-6 text-sm leading-6 text-slate-400">
          To ask a question or delete your account, contact us through{" "}
          <a
            className="text-indigo-300 underline decoration-indigo-300/50 underline-offset-4 transition hover:text-cyan-300"
            href="https://github.com/SambhavBalki-codes/PlanForm.AI/issues"
          >
            GitHub
          </a>
          . Please do not post personal details there.
        </p>
      </div>
    </main>
  );
}

export default PrivacyPage;
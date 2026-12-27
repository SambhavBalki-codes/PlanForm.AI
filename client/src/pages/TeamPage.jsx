import { motion as Motion } from "framer-motion";
import Tilt from "react-parallax-tilt";

const team = [
  { name: "Pranav Savant", github: "Pranav-Savant", linkedin: "pranav-savant-b80b24332", banner: "waves" },
  { name: "Sambhav Balki", github: "SambhavBalki-codes", linkedin: "sambhav-balki-b95528304", banner: "circuits" },
  { name: "Shubh Agrawal", github: "shubhAgrawal666", linkedin: "shubh-agrawal-508087233", banner: "cosmos" },
  { name: "Soumil Soni", github: "SoumilSoni", linkedin: "soumil-soni-9b69b3227", banner: "geometry" },
].sort((a, b) => a.name.localeCompare(b.name));

const button = "flex-1 rounded-lg border py-2 text-sm font-medium transition";

const bannerArt = {
  waves: (
    <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <path d="M-20 69C48 10 110 12 176 55s129 53 244-9" fill="none" stroke="#4338ca" strokeWidth="30" opacity=".45" />
      <path d="M-20 59C48 0 110 2 176 45s129 53 244-9" fill="none" stroke="#2563eb" strokeWidth="12" opacity=".8" />
      <path d="M-20 48C48 -11 110 -9 176 34s129 53 244-9" fill="none" stroke="#818cf8" strokeWidth="3" opacity=".8" />
      <path d="M-20 91C48 32 110 34 176 77s129 53 244-9" fill="none" stroke="#7c3aed" strokeWidth="5" opacity=".65" />
    </svg>
  ),
  circuits: (
    <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <g fill="none" stroke="#4f46e5" strokeWidth="2" opacity=".85">
        <path d="M-10 19h75l14 14h62v-20h54l15 15h42v-18h54l18 18h82" />
        <path d="M-10 54h42l16-16h65l16 16h38v22h44l15-15h68l14 14h102" />
        <path d="M77 100V78l14-14h31M242 0v20l-13 13h-29M332 100V78l-15-15h-27" />
      </g>
      <g fill="#93c5fd">
        <circle cx="65" cy="19" r="3" /><circle cx="195" cy="13" r="3" />
        <circle cx="274" cy="33" r="3" /><circle cx="129" cy="38" r="3" />
        <circle cx="211" cy="76" r="3" /><circle cx="331" cy="77" r="3" />
      </g>
      <path d="M0 0h400v100H0z" fill="url(#circuit-glow)" />
      <defs>
        <linearGradient id="circuit-glow" x1="0" x2="1">
          <stop stopColor="#1d4ed8" stopOpacity=".08" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity=".2" />
        </linearGradient>
      </defs>
    </svg>
  ),
  cosmos: (
    <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <radialGradient id="cosmic-glow" cx="75%" cy="50%" r="70%">
          <stop stopColor="#818cf8" stopOpacity=".75" />
          <stop offset=".32" stopColor="#4f46e5" stopOpacity=".32" />
          <stop offset="1" stopColor="#0b1128" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="100" fill="url(#cosmic-glow)" />
      <circle cx="332" cy="108" r="66" fill="#111b46" stroke="#818cf8" strokeWidth="2" opacity=".9" />
      <circle cx="332" cy="108" r="58" fill="none" stroke="#a5b4fc" strokeWidth="1" opacity=".6" />
      <path d="M0 77c54-32 91 13 146-8s73-45 124-30" fill="none" stroke="#a855f7" strokeWidth="9" opacity=".32" />
      <g fill="#dbeafe">
        <circle cx="28" cy="20" r="1.5" /><circle cx="76" cy="47" r="1" />
        <circle cx="125" cy="17" r="1.5" /><circle cx="184" cy="61" r="1" />
        <circle cx="220" cy="16" r="1.5" /><circle cx="271" cy="45" r="1" />
        <circle cx="367" cy="22" r="1.5" /><circle cx="350" cy="67" r="1" />
      </g>
    </svg>
  ),
  geometry: (
    <svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <path d="M-20 100 92-12h58L38 100Z" fill="#1d4ed8" opacity=".68" />
      <path d="m32 100 112-112h47L79 100Z" fill="#4338ca" opacity=".55" />
      <path d="m122 100 112-112h48L170 100Z" fill="#1e40af" opacity=".72" />
      <path d="m222 100 112-112h48L270 100Z" fill="#6d28d9" opacity=".72" />
      <path d="m323 100 112-112h30L353 100Z" fill="#4f46e5" opacity=".52" />
      <path d="M0 0h400v100H0z" fill="url(#geometry-shade)" />
      <defs>
        <linearGradient id="geometry-shade" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#020617" stopOpacity=".05" />
          <stop offset="1" stopColor="#020617" stopOpacity=".5" />
        </linearGradient>
      </defs>
    </svg>
  ),
};

function TeamPage() {
  return (
    <div className="relative isolate mx-auto min-h-screen max-w-7xl overflow-hidden px-4 pb-16 pt-28 text-white sm:px-6 sm:pt-32">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-72 w-[min(90vw,56rem)] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="mb-10 text-center sm:mb-14">
        <h1 className="bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">Meet the team</h1>
        <div aria-hidden="true" className="mx-auto mt-3 h-1 w-12 rounded-full bg-indigo-400/70" />
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-zinc-400 sm:text-base">
          The people behind the blueprints, bringing smarter structural planning to life.
        </p>
      </div>

      <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {team.map((dev, i) => (
          <Motion.div key={dev.github} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="h-full">
            <Tilt tiltMaxAngleX={4} tiltMaxAngleY={4} className="h-full">
              <div className="group h-full overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#111b32] to-[#0b1120] shadow-[0_12px_35px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-[0_22px_48px_rgba(49,46,129,0.2)]">
                <div className="relative h-20 overflow-hidden border-b border-white/[0.08] bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950">
                  <div aria-hidden="true" className="h-full w-full transition duration-500 group-hover:scale-105">{bannerArt[dev.banner]}</div>
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0b1120]/45 to-transparent" />
                </div>
                <div className="px-4 pb-5 text-center sm:px-5">
                  <img src={`https://github.com/${dev.github}.png?size=200`} alt={dev.name} className="relative z-10 -mt-12 mx-auto h-24 w-24 rounded-full border-4 border-[#0b1120] bg-slate-700 object-cover shadow-[0_0_0_1px_rgba(129,140,248,0.3)]" />
                  <h2 className="mt-3 text-lg font-semibold tracking-tight">{dev.name}</h2>
                  <p className="mt-1 text-sm text-indigo-200/90">@{dev.github}</p>
                  <p className="mt-3 inline-flex rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">CSE · NIT Raipur</p>
                  <div className="mt-4 flex gap-2 border-t border-white/[0.08] pt-4 sm:gap-3">
                    <a href={`https://github.com/${dev.github}`} target="_blank" rel="noopener noreferrer" className={`${button} inline-flex items-center justify-center gap-2 border-white/15 text-zinc-200 hover:border-white/25 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400`}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                        <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.01 0 4.29-2.61 5.23-5.1 5.5.4.35.76 1.03.76 2.08v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                      </svg>
                      GitHub
                    </a>
                    <a href={`https://www.linkedin.com/in/${dev.linkedin}/`} target="_blank" rel="noopener noreferrer" className={`${button} inline-flex items-center justify-center gap-2 border-blue-500/30 text-blue-300 hover:border-blue-400/50 hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400`}>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                        <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.45H4.96V9.02h2.97v9.43ZM6.45 7.73a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12 10.72h-2.96v-4.59c0-1.09-.02-2.49-1.52-2.49-1.53 0-1.77 1.19-1.77 2.41v4.67H9.24V9.02h2.84v1.29h.04c.4-.74 1.36-1.52 2.8-1.52 3 0 3.56 1.97 3.56 4.53v5.13Z" />
                      </svg>
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>
            </Tilt>
          </Motion.div>
        ))}
      </div>
    </div>
  );
}

export default TeamPage;
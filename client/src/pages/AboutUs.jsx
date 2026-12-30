import { motion as Motion } from "framer-motion";
import Tilt from "react-parallax-tilt";

const sections = [
  {
    title: "Problem & Objective",
    content: [
      "A 2D floor plan is hard to picture as a real home",
      "It holds no data that software can work with",
      "Goal: turn a plan image into a 3D model and useful insights",
    ],
  },
  {
    title: "Our Solution",
    content: [
      "Detects walls, rooms, doors and windows from the image",
      "Builds a 3D model you can walk through and furnish",
      "Ranks materials by budget, balance or strength",
      "Explains the results with an AI report and chat",
    ],
  },
  {
    title: "Tech Stack",
    content: [
      "React, Tailwind CSS and React Three Fiber",
      "Node.js, Express and MongoDB",
      "Python, FastAPI and OpenCV",
      "Groq for AI and Stellar Testnet for blockchain records",
    ],
  },
  {
    title: "Good to Know",
    content: [
      "Works best with clean plans and straight walls",
      "Sizes and costs are estimates, not engineering advice",
    ],
  },
];

export default function AboutUs() {
  return (
    <main className="min-h-screen px-4 pb-8 pt-28 text-white sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center sm:mb-14">
          <h1 className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl">
            About Our Project
          </h1>
          <div aria-hidden="true" className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" />
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((section, i) => (
            <Motion.section
              key={section.title}
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <Tilt tiltMaxAngleX={6} tiltMaxAngleY={6} className="h-full">
                <div className="group relative h-full transition duration-300 hover:-translate-y-1">
                  {/* glow behind the card */}
                  <div aria-hidden="true" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 opacity-0 blur-xl transition duration-500 group-hover:opacity-40" />

                  <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 p-5 transition-colors group-hover:border-indigo-400/50 sm:p-7">
                    {/* light sweep */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

                    <span aria-hidden="true" className="pointer-events-none absolute right-4 top-2 select-none font-['Space_Grotesk'] text-8xl font-bold leading-none text-indigo-300/10 transition-colors duration-500 group-hover:text-cyan-300/20 sm:text-9xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <h2 className="relative text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-cyan-300 sm:text-[1.7rem]">{section.title}</h2>
                    <ul className="relative mt-5 space-y-3.5 text-[15px] leading-7 text-slate-300 sm:text-base">
                      {section.content.map((item) => (
                        <Motion.li key={item} whileHover={{ x: 6 }} className="flex items-start gap-3 hover:text-white">
                          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                          {item}
                        </Motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Tilt>
            </Motion.section>
          ))}
        </div>
      </div>
    </main>
  );
}
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { useEffect, useState } from "react";
import Home from "../assets/Home.webp"

const particles = Array.from({ length: 20 }, (_, index) => ({
  top: `${(index * 37) % 100}%`,
  left: `${(index * 61) % 100}%`,
  duration: `${2 + (index % 4) * 0.7}s`,
}));

function HomePage() {
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const steps = [
    {
      title: "Floor Plan Parsing",
      desc: "Extract walls, detect edges, and clean raw geometry for structured analysis.",
    },
    {
      title: "Geometry Reconstruction",
      desc: "Build spatial relationships and align layout into meaningful structures.",
    },
    {
      title: "3D Model Generation",
      desc: "Convert 2D layouts into 3D models with depth and elevation.",
    },
    {
      title: "Material Analysis",
      desc: "Evaluate materials based on strength, durability, and cost trade-offs.",
    },
    {
      title: "Explainability",
      desc: "Provide AI-driven insights explaining decisions and optimizations.",
    },
  ];

  return (
    <div className="min-h-screen text-white relative overflow-hidden">
      {/* PARTICLES */}
      <div className="absolute inset-0 overflow-hidden z-0">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full animate-pulse"
            style={{
              top: particle.top,
              left: particle.left,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      {/* CURSOR GLOW */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: `radial-gradient(400px at ${mousePos.x}px ${mousePos.y}px, rgba(99,102,241,0.15), transparent 80%)`,
        }}
      />

      {/* HERO */}
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-24 sm:px-6 sm:py-28 md:grid-cols-2 md:gap-12 lg:gap-16">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Autonomous Structural
            </span>
            <br />
            Intelligence System
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:mt-6 sm:text-lg">
            Transform floor plans into intelligent structural insights using
            AI-driven systems.
          </p>

          <Motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/analyze")}
            className="mt-7 inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-base font-semibold
            bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 shadow-xl"
          >
            Start Analysis →
          </Motion.button>
        </div>

        <Motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative flex justify-center"
        >
          <div className="absolute h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl sm:h-[350px] sm:w-[350px]"></div>

          <img
            src={Home}
            alt="3D Floorplan"
            className="relative w-full max-w-[480px] drop-shadow-[0_0_60px_rgba(99,102,241,0.6)]
            hover:scale-105 transition duration-500"
          />
        </Motion.div>
      </div>

      {/* HOW IT WORKS */}
      <div className="relative z-10 border-t border-white/10 py-16 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 text-center sm:mb-16 lg:mb-24">
            <h2 className="text-3xl font-semibold bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent sm:text-4xl lg:text-5xl">How It Works</h2>
            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" />
            <p className="mt-5 text-sm text-zinc-400 sm:text-base">A high-performance AI pipeline for structural intelligence</p>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-indigo-500 via-cyan-500 to-transparent shadow-[0_0_18px_rgba(99,102,241,0.8)]" />

            {steps.map((step, i) => {
              const isLeft = i % 2 === 0;
              return (
                <Motion.div key={step.title} initial={{ opacity: 0, x: isLeft ? -60 : 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }} className={`relative mb-8 flex items-center sm:mb-12 md:mb-14 ${isLeft ? "justify-start" : "justify-end"}`}>
                  <div className="group w-full rounded-2xl bg-gradient-to-br from-indigo-500/60 via-white/10 to-cyan-500/60 p-[1px] transition duration-300 hover:-translate-y-1 hover:from-indigo-400 hover:to-cyan-400 hover:shadow-[0_20px_60px_rgba(99,102,241,0.25)] md:w-[44%]">
                    <div className="relative overflow-hidden rounded-2xl bg-[#0b0f19]/95 p-5 sm:p-7 lg:p-8">
                      <span aria-hidden="true" className="absolute right-3 top-3 text-5xl font-bold leading-none text-indigo-200/[0.12] transition sm:right-4 sm:text-7xl group-hover:text-indigo-300/20">0{i + 1}</span>
                      <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs tracking-widest text-indigo-300">STEP 0{i + 1}</span>
                      <h3 className="mt-4 pr-8 text-xl font-semibold transition sm:text-2xl group-hover:text-cyan-300">{step.title}</h3>
                      <p className="mt-3 text-zinc-400 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 font-bold ring-8 ring-indigo-500/15 shadow-[0_0_30px_rgba(99,102,241,0.7)]">
                    {i + 1}
                  </div>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
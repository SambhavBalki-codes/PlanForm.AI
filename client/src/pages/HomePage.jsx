import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Home from "../assets/Home.webp"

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
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDuration: `${2 + Math.random() * 3}s`,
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
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-28 grid md:grid-cols-2 gap-16 items-center">
        <div>
          <h1 className="text-6xl font-bold leading-tight">
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Autonomous Structural
            </span>
            <br />
            Intelligence System
          </h1>

          <p className="mt-6 text-lg text-zinc-400 max-w-xl">
            Transform floor plans into intelligent structural insights using
            AI-driven systems.
          </p>

          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/analyze")}
            className="mt-10 px-10 py-4 rounded-xl text-lg font-semibold
            bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500 shadow-xl"
          >
            Start Analysis →
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative flex justify-center"
        >
          <div className="absolute w-[350px] h-[350px] bg-indigo-500/20 blur-3xl rounded-full"></div>

          <img
            src={Home}
            alt="3D Floorplan"
            className="relative w-[480px] drop-shadow-[0_0_60px_rgba(99,102,241,0.6)]
            hover:scale-105 transition duration-500"
          />
        </motion.div>
      </div>

      {/* HOW IT WORKS */}
      <div className="relative z-10 py-32 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-semibold bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">How It Works</h2>
            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" />
            <p className="text-zinc-400 mt-5">A high-performance AI pipeline for structural intelligence</p>
          </div>

          <div className="relative">
            <div className="hidden md:block absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-indigo-500 via-cyan-500 to-transparent shadow-[0_0_18px_rgba(99,102,241,0.8)]" />

            {steps.map((step, i) => {
              const isLeft = i % 2 === 0;
              return (
                <motion.div key={step.title} initial={{ opacity: 0, x: isLeft ? -60 : 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }} className={`relative flex items-center mb-14 ${isLeft ? "justify-start" : "justify-end"}`}>
                  <div className="group w-full md:w-[44%] rounded-2xl p-[1px] bg-gradient-to-br from-indigo-500/60 via-white/10 to-cyan-500/60 transition duration-300 hover:-translate-y-2 hover:from-indigo-400 hover:to-cyan-400 hover:shadow-[0_20px_60px_rgba(99,102,241,0.35)]">
                    <div className="relative overflow-hidden rounded-2xl bg-[#0b0f19]/95 p-8">
                      <span aria-hidden="true" className="absolute right-4 top-3 text-7xl font-bold leading-none text-indigo-200/[0.12] transition group-hover:text-indigo-300/20">0{i + 1}</span>
                      <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs tracking-widest text-indigo-300">STEP 0{i + 1}</span>
                      <h3 className="mt-4 text-2xl font-semibold transition group-hover:text-cyan-300">{step.title}</h3>
                      <p className="mt-3 text-zinc-400 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>

                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 font-bold ring-8 ring-indigo-500/15 shadow-[0_0_30px_rgba(99,102,241,0.7)]">
                    {i + 1}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
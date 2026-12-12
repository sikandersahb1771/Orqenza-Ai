import { motion, useScroll, useTransform } from "motion/react";
import { Zap, Sparkles, Shield, MousePointer2 } from "lucide-react";
import { useTheme } from "./ThemeContext";
import { cn } from "@/src/lib/utils";
import { useRef } from "react";

export function Hero() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
  };

  const titleWords = "Ultimate Toolkit for Modern Creators.".split(" ");

  return (
    <section ref={containerRef} className={cn(
      "relative pt-40 pb-24 overflow-hidden border-b",
      theme === "midnight" ? "border-white/5" :
      theme === "glass" ? "border-white/20" :
      "border-black border-b-8"
    )}>
      <motion.div style={{ y: y1, opacity }} className="max-w-7xl mx-auto px-4 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          <motion.div
            variants={itemVariants}
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-8",
              theme === "midnight" ? "bg-blue-500/10 border border-blue-500/20 text-blue-400" :
              theme === "glass" ? "bg-pink-500/10 border border-pink-500/20 text-pink-600" :
              "bg-black text-yellow-400 border-2 border-black"
            )}
          >
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>NOW WITH GOOGLE GEMINI AI</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className={cn(
              "text-6xl md:text-[8rem] font-bold tracking-tighter mb-8 leading-[0.85] transition-all",
              theme === "brutalist" ? "text-black font-display uppercase italic" : "text-white"
            )}
          >
            {titleWords.map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-[0.2em]">
                <motion.span
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: 0.2 + (i * 0.05),
                    ease: [0.22, 1, 0.36, 1] 
                  }}
                  className="inline-block"
                >
                  {word === "Modern" || word === "Creators." ? (
                    <span className={cn(
                      "text-transparent bg-clip-text",
                      theme === "midnight" ? "bg-gradient-to-r from-blue-400 to-purple-500" :
                      theme === "glass" ? "bg-gradient-to-r from-pink-500 to-blue-500" :
                      "bg-none text-black underline decoration-black underline-offset-8"
                    )}>
                      {word}
                    </span>
                  ) : word}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className={cn(
              "text-lg md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium",
              theme === "midnight" ? "text-zinc-400" :
              theme === "glass" ? "text-zinc-600" :
              "text-black font-bold uppercase tracking-tight"
            )}
          >
            Fast, private, and powerful tools powered by AI. Image processing, 
            text analysis, and more—all running securely in your browser.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-wrap justify-center gap-6"
          >
            <motion.button 
              onClick={() => {
                const toolsEl = document.getElementById("tools");
                if (toolsEl) {
                  toolsEl.scrollIntoView({ behavior: "smooth" });
                }
              }}
              whileHover={{ scale: 1.05, rotate: -1 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "px-10 py-5 font-bold transition-all flex items-center gap-3 group relative overflow-hidden cursor-pointer",
                theme === "midnight" ? "bg-white text-black rounded-2xl hover:bg-zinc-200" :
                theme === "glass" ? "bg-pink-600 text-white rounded-3xl hover:bg-pink-700 shadow-2xl shadow-pink-500/40" :
                "bg-white text-black border-4 border-black shadow-[12px_12px_0px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-[6px_6px_0px_0px_#000]"
              )}
            >
              Explore All Tools
              <Zap className="w-5 h-5 group-hover:scale-125 transition-transform" />
            </motion.button>
            
            <motion.button 
              onClick={() => {
                window.location.hash = "socialgrow";
              }}
              whileHover={{ scale: 1.05, rotate: 1 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "px-10 py-5 font-black transition-all flex items-center gap-2.5 cursor-pointer",
                theme === "midnight" ? "bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-2xl border border-pink-500/40 hover:brightness-110 shadow-lg shadow-pink-500/20" :
                theme === "glass" ? "bg-white/80 text-pink-600 rounded-3xl border border-pink-200 hover:bg-pink-50 backdrop-blur-md" :
                "bg-yellow-400 text-black border-4 border-black shadow-[12px_12px_0px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-[6px_6px_0px_0px_#000]"
              )}
            >
              <Sparkles className="w-5 h-5 text-pink-400" />
              <span>GrowthLens AI Studio →</span>
            </motion.button>
          </motion.div>

          <motion.div
            variants={containerVariants}
            className={cn(
              "mt-32 grid grid-cols-2 lg:grid-cols-4 gap-12 border-t pt-16 w-full max-w-5xl",
              theme === "midnight" ? "border-white/5" :
              theme === "glass" ? "border-white/20" :
              "border-black border-t-4"
            )}
          >
            {[
              { icon: Shield, text: "End-to-End Privacy" },
              { icon: MousePointer2, text: "Zero Complexity" },
              { icon: Sparkles, text: "GenAI Workflow" },
              { icon: Zap, text: "Instant Execution" }
            ].map((stat, i) => (
              <motion.div 
                key={i}
                variants={itemVariants}
                whileHover={{ y: -10 }}
                className="flex flex-col items-center gap-4 group"
              >
                <div className={cn(
                  "p-4 rounded-2xl transition-all",
                  theme === "midnight" ? "bg-white/5 group-hover:bg-blue-500/20" :
                  theme === "glass" ? "bg-pink-500/10 group-hover:bg-pink-500/20" :
                  "border-2 border-black bg-white group-hover:bg-yellow-400"
                )}>
                  <stat.icon className={cn("w-7 h-7", theme === "brutalist" ? "text-black" : "text-brand")} />
                </div>
                <span className={cn(
                  "text-sm font-bold tracking-tight", 
                  theme === "brutalist" ? "text-black uppercase" : "text-zinc-500 group-hover:text-white transition-colors"
                )}>{stat.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

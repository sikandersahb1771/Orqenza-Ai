import { useState, useEffect } from "react";
import { Navigation } from "./components/Navigation";
import { ApiSettingsModal } from "./components/ApiSettingsModal";
import { Hero } from "./components/Hero";
import { ToolGrid } from "./components/ToolGrid";
import { GrowthLensApp } from "./components/growthlens/GrowthLensApp";
import { Features } from "./components/Features";
import { InteractiveBackground } from "./components/InteractiveBackground";
import { ThemeProvider, useTheme } from "./components/ThemeContext";
import { SoundProvider } from "./components/SoundContext";
import { ToastProvider } from "./components/ToastContext";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Shield, ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { cn } from "@/src/lib/utils";

function AppContent() {
  const { theme } = useTheme();
  const [activePage, setActivePage] = useState<"tools" | "socialgrow">(() => {
    if (typeof window !== "undefined") {
      return window.location.hash.toLowerCase().includes("socialgrow") ? "socialgrow" : "tools";
    }
    return "tools";
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes("socialgrow")) {
        setActivePage("socialgrow");
      } else {
        setActivePage("tools");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateTo = (page: "tools" | "socialgrow", targetHash?: string) => {
    setActivePage(page);
    window.location.hash = targetHash || (page === "socialgrow" ? "socialgrow" : "tools");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-500 overflow-x-hidden relative",
        theme === "midnight" ? "bg-black text-white" :
        theme === "glass" ? "bg-transparent text-slate-900" :
        "bg-white text-black"
      )}
    >
      <div className="relative z-10">
        <InteractiveBackground />
        <Navigation activePage={activePage} onNavigate={navigateTo} />
        <ApiSettingsModal />

        <main className="min-h-screen">
          <AnimatePresence mode="wait">
            {activePage === "tools" ? (
              <motion.div
                key="tools-page"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <Hero />

                {/* GrowthLens AI Spotlight Banner */}
                <section className="max-w-7xl mx-auto px-4 py-8">
                  <div
                    className={cn(
                      "p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden transition-all border shadow-2xl group",
                      theme === "midnight" ? "bg-gradient-to-br from-indigo-950/60 via-purple-950/30 to-zinc-950 border-indigo-500/30" :
                      theme === "glass" ? "bg-gradient-to-br from-pink-500/10 via-purple-500/10 to-blue-500/10 border-white/50 backdrop-blur-2xl" :
                      "bg-yellow-300 border-8 border-black shadow-[16px_16px_0px_0px_#000]"
                    )}
                  >
                    <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                      <div className="max-w-2xl space-y-4">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-400 text-xs font-black tracking-wider uppercase">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AI Doctor for Social Media Growth</span>
                        </div>
                        <h2 className={cn("text-3xl md:text-5xl font-black tracking-tight", theme === "brutalist" ? "text-black uppercase" : "text-white")}>
                          GrowthLens <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400">AI</span>
                        </h2>
                        <p className={cn("text-base md:text-lg leading-relaxed", theme === "brutalist" ? "text-black font-semibold" : "text-zinc-300")}>
                          Enter Your Username. Discover What&apos;s Stopping Your Growth. Automated scanning, Growth Leak detection, and 7-day personalized growth sprints.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {["Instagram", "YouTube", "TikTok", "Facebook"].map((plat) => (
                            <span
                              key={plat}
                              className={cn(
                                "text-xs font-bold px-3 py-1 rounded-lg border",
                                theme === "midnight" ? "bg-black/40 border-white/10 text-zinc-300" :
                                theme === "glass" ? "bg-white/60 border-white/40 text-zinc-800" :
                                "bg-white border-2 border-black text-black"
                              )}
                            >
                              {plat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 w-full lg:w-auto shrink-0">
                        <button
                          onClick={() => navigateTo("socialgrow")}
                          className={cn(
                            "px-8 py-5 rounded-2xl font-black text-base transition-all flex items-center justify-center gap-3 cursor-pointer shadow-xl",
                            theme === "midnight" ? "bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white hover:brightness-110 shadow-pink-500/25" :
                            theme === "glass" ? "bg-pink-600 text-white hover:bg-pink-700 shadow-pink-500/30" :
                            "bg-black text-yellow-400 border-4 border-black shadow-[8px_8px_0px_0px_#000]"
                          )}
                        >
                          <span>Diagnose My Account Now</span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                        <div className="text-center text-xs font-semibold text-zinc-400 flex items-center justify-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          <span>No manual metrics input needed</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <ToolGrid />
                <Features />
              </motion.div>
            ) : (
              <motion.div
                key="socialgrow-page"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="pt-20 pb-20"
              >
                <GrowthLensApp onBackToMainTools={() => navigateTo("tools", "tools")} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer
          id="about"
          className={cn(
            "py-12 border-t",
            theme === "midnight" ? "border-white/5 bg-zinc-950" :
            theme === "glass" ? "border-white/20 bg-white/20 backdrop-blur-xl" :
            "border-t-8 border-black bg-white"
          )}
        >
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  theme === "midnight" ? "bg-blue-600" : theme === "glass" ? "bg-pink-500" : "bg-black"
                )}
              >
                <Zap className={cn("w-5 h-5 fill-current", theme === "brutalist" ? "text-yellow-400" : "text-white")} />
              </div>
              <span className={cn("font-bold text-xl tracking-tight", theme === "brutalist" ? "text-black" : "text-white")}>
                GrowthLens <span className={theme === "brutalist" ? "text-black" : "text-pink-400"}>AI</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <button onClick={() => navigateTo("tools", "tools")} className="text-zinc-400 hover:text-white cursor-pointer">
                Tools
              </button>
              <button onClick={() => navigateTo("socialgrow", "socialgrow")} className="text-pink-400 font-bold hover:underline cursor-pointer">
                AI Growth Doctor
              </button>
              <button onClick={() => navigateTo("tools", "features")} className="text-zinc-400 hover:text-white cursor-pointer">
                Features
              </button>
              <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                <Shield className="w-3 h-3" />
                Server Hardened
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SoundProvider>
      <ThemeProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ThemeProvider>
    </SoundProvider>
  );
}
